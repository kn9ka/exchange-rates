# Exchange rates backend

Fastify API for Avosend, CBR, CONTACT, KoronaPay and Multitransfer.

Use Node.js **24.22 or later in the 24.x line**, or **26.12 or later in the 26.x
line**. These versions satisfy the Cloudflare CLI requirements.

```sh
npm ci
```

## Node.js development and deployment

```sh
npm start          # TypeScript server with automatic restart, port 3000
npm run build
npm run start:prod # Compiled Node.js server
```

Node.js reads local configuration from `.env`. Do not commit environment files.

## Cloudflare Workers

```sh
npm run dev:worker   # Local Workers runtime at http://127.0.0.1:8787, with restart
npm run check:worker # Type check, build and validate deployment without uploading
npm run test:worker  # Run the built Worker with isolated upstream API fixtures
```

Worker configuration lives in `cloudflare/cloudflare.config.ts`. This directory
is a separate ESM package so that the existing Node.js application remains
CommonJS. The configuration uses the standard Workers runtime without paid
bindings or Containers.

`cloudflare/worker.ts` initializes Fastify at Worker startup with
`pluginTimeout: 0`, then forwards requests through Cloudflare's Node HTTP adapter.
The existing `app.ts`, plugins, routes and exchange implementations are reused.
Startup initialization matters: the router generates code, which Workers permits
at startup rather than while handling a request.

The build discovers TypeScript files in `plugins/` and `routes/` recursively and
packages them as CommonJS modules in the Workers `/bundle` filesystem. This keeps
`@fastify/autoload` working. A shared `fastify-plugin` module preserves unique
generated plugin names. Build Output v1 is written under
`cloudflare/.cloudflare/output/v1/`; tests and deployment use that same output.
Environment files are not included in the bundle.

### Deployment

Authenticate the local CLI against the intended Cloudflare account:

```sh
cd cloudflare
../node_modules/.bin/cf auth login
cd ..
npm run check:worker
npm run deploy:worker
```

For CI, supply `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` through the CI
secret store. The token needs Workers Scripts Write for that account. CLI
authentication is separate from any connected Cloudflare integration.

Deployment creates or updates `exchange-rates-backend` on the account's
`workers.dev` subdomain. No production domain routes are configured here. The
frontend Worker forwards `/api/*` to this Worker through its `BACKEND` service
binding, removing the `/api` prefix. Frontend API requests no longer use the
previous Node.js origin.

Published backend: <https://exchange-rates-backend.kn9kaa.workers.dev>.
Health check: <https://exchange-rates-backend.kn9kaa.workers.dev/ping>.

Check `/ping`, `/exchanges`, and `/exchanges/:serviceName/rates` after deployment.
Local tests mock upstream APIs; real API reachability and the Workers Free CPU
limit must also be checked on Cloudflare. The existing in-memory cache is local
to each isolate and resets when that isolate is replaced.

## Validation

```sh
npm run build
npm run lint
npm run format
npm run knip
npm run check:worker
npm run test:worker
```
