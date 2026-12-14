import assert from "node:assert/strict";
import test from "node:test";
import { Log, LogLevel, Miniflare } from "miniflare";
import { readWorkerOptions } from "./runtime.mjs";

async function createRuntime(t, failCorona = false) {
  const calls = new Map();
  const worker = await readWorkerOptions();
  worker.dev.outboundService = {
    type: "fetcher",
    async handler(request) {
      const url = new URL(request.url);
      calls.set(url.hostname, (calls.get(url.hostname) ?? 0) + 1);
      const json = (value) =>
        new Response(JSON.stringify(value), {
          headers: { "content-type": "application/json" },
        });
      switch (url.hostname) {
        case "www.cbr.ru":
          return new Response(
            "<ValCurs><Valute><CharCode>USD</CharCode><Value>92,34</Value></Valute><Valute><CharCode>EUR</CharCode><Value>101,23</Value></Valute><Valute><CharCode>GEL</CharCode><Value>33,45</Value></Valute></ValCurs>",
          );
        case "koronapay.com":
          return failCorona
            ? new Response("Fixture unavailable", { status: 503 })
            : json([{ exchangeRate: 92.34 }]);
        case "avosend.com":
          return json({ fromScale: 2, code: 0, convertRate: 0.01 });
        case "api.multitransfer.ru":
          return json({
            error: { code: 0 },
            fees: [
              { deliveryType: "to_account", commissions: [{ money: { rate: "33.45" } }] },
              { deliveryType: "to_card", commissions: [{ money: { rate: "92.34" } }] },
            ],
          });
        case "online.contact-sys.com":
          if (url.pathname.endsWith("/auth/token")) {
            return json({ accessToken: "fixture-access", refreshToken: "fixture-refresh" });
          }
          if (url.pathname.endsWith("/trns/bank")) return json({ id: "fixture-form" });
          if (url.pathname.endsWith("/fees")) return json({ rate: "92.34" });
          return json({});
        default:
          throw new Error("Unexpected upstream in isolated Worker test");
      }
    },
  };
  const runtime = new Miniflare({
    port: 0,
    cf: false,
    log: new Log(LogLevel.NONE),
    handleStructuredLogs: () => {},
    enableDevRegistry: false,
    telemetry: { enabled: false },
    workers: [worker],
  });
  t.after(() => runtime.dispose());
  await runtime.ready;
  return { runtime, calls };
}

test("the deployed bundle preserves Fastify autoload, routes, validation, CORS and caching", async (t) => {
  const { runtime, calls } = await createRuntime(t);
  const ping = await runtime.dispatchFetch("https://worker.test/ping");
  assert.equal(ping.status, 200);
  assert.equal(await ping.text(), "pong");

  const list = await runtime.dispatchFetch("https://worker.test/exchanges", {
    headers: { origin: "https://frontend.test" },
  });
  assert.equal(list.status, 200);
  assert.equal(list.headers.get("access-control-allow-origin"), "*");
  const services = await list.json();
  const expected = {
    avosend: { USD: 100 },
    corona: { GEL: 92.34, USD: 92.34, EUR: 92.34 },
    cbr: { GEL: 33.45, USD: 92.34, EUR: 101.23 },
    contact: { GEL: 92.34, USD: 92.34 },
    multitransfer: { GEL: 33.45, USD: 92.34 },
  };
  assert.deepEqual(Object.keys(services).sort(), Object.keys(expected).sort());
  for (const [name, rates] of Object.entries(expected)) {
    const response = await runtime.dispatchFetch(`https://worker.test/exchanges/${name}/rates`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), rates);
  }

  const before = [...calls];
  for (const [name, rates] of Object.entries(expected)) {
    const response = await runtime.dispatchFetch(`https://worker.test/exchanges/${name}/rates`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), rates);
  }
  assert.deepEqual([...calls], before, "successful responses must use the existing cache");

  for (const name of ["invalid", "constructor", "__proto__"]) {
    const response = await runtime.dispatchFetch(`https://worker.test/exchanges/${name}/rates`);
    assert.equal(response.status, 400);
    await response.text();
  }
  const preflight = await runtime.dispatchFetch("https://worker.test/exchanges", {
    method: "OPTIONS",
    headers: { origin: "https://frontend.test", "access-control-request-method": "GET" },
  });
  assert.equal(preflight.status, 204);
  await preflight.text();
  const missing = await runtime.dispatchFetch("https://worker.test/missing");
  assert.equal(missing.status, 404);
  await missing.text();
});

test("upstream failures return nullable rates and retry on the next request", async (t) => {
  const { runtime, calls } = await createRuntime(t, true);
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await runtime.dispatchFetch("https://worker.test/exchanges/corona/rates");
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { GEL: null, USD: null, EUR: null });
  }
  assert.equal(calls.get("koronapay.com"), 6);
});
