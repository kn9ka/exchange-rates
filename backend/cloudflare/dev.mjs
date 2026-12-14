import { Miniflare } from "miniflare";
import { buildWorker } from "./build.mjs";
import { readWorkerOptions } from "./runtime.mjs";

await buildWorker();
const runtime = new Miniflare({
  host: "127.0.0.1",
  port: 8787,
  cf: false,
  telemetry: { enabled: false },
  enableDevRegistry: false,
  workers: [await readWorkerOptions()],
});
console.log(`Worker listening at ${await runtime.ready}`);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, async () => {
    await runtime.dispose();
    process.exit(0);
  });
}
