# Exchange rates frontend

SvelteKit 3, Svelte 5, Tailwind CSS and Vite+. Production:
https://exchange-rates.knyaka.dev/.

Use Node **26.13.0** (see `.node-version` and `package.json`). The Cloudflare CLI
requires a newer runtime than the previous Node 22.18.0 pin.

## Development

```sh
vp install
vp dev
```

Set the public, build-time `PUBLIC_API_URL` in your local environment to the
backend base URL. The local backend normally listens on port 3000. Environment
files are ignored by Git. The `vp` package is also installed locally; package
scripts work through `npm run` when the global Vite+ launcher is unavailable.

## Cloudflare architecture

`@sveltejs/adapter-cloudflare` produces Cloudflare Build Output in
`.cloudflare/output/v1/`. The homepage remains prerendered: `/exchanges` is fetched
at build time, and the browser refreshes each service's rates every 60 seconds.

Production uses a **Workers Route**, `exchange-rates.knyaka.dev/*`, in front of
the existing proxied DNS origin. `/api/*` uses native Workers `fetch` to reach that
origin. SvelteKit's internal `event.fetch` must not be used for this passthrough,
because it would dispatch back to the same API handler.

**Keep the existing DNS record and backend running. Do not attach a Workers
Custom Domain to this hostname.** A Custom Domain would replace the origin used
by the API passthrough. This migration moves frontend hosting; the existing
server still provides the API.

Production browser requests continue to use
`https://exchange-rates.knyaka.dev/api`. No new API hostname or CORS configuration
is required. A single Worker and production route are configured. Use `vp preview`
to check the production build locally.

## Validation

```sh
vp run check
vp check
vp run knip
vp test --passWithNoTests
PUBLIC_API_URL=https://exchange-rates.knyaka.dev/api vp run deploy:check
vp preview
```

There are currently no test files. `vp run check` runs SvelteKit sync and
`svelte-check`; it must run before `vp check` on a fresh checkout to generate the
SvelteKit TypeScript configuration. The build requires access to the API for
prerendering. Preview runs the built application in the local Workers runtime.

Check `/`, `/api/exchanges`, `/api/exchanges/cbr/rates`, an unknown URL, and browser
rate refreshes before switching traffic.

## Deployment and cutover

1. Authenticate the project's `cf` CLI, or configure `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID` in the deployment environment. The ChatGPT Cloudflare
   connection and CLI authentication are separate.
2. Grant the deployment token Workers Scripts Write for the configured account,
   Workers Routes Write and Zone Read for `knyaka.dev`.
3. To publish production and attach its Workers Route:

   ```sh
   PUBLIC_API_URL=https://exchange-rates.knyaka.dev/api vp run deploy
   ```

4. Verify the production canonical URL, assets, API responses and rate refreshes.
   Keep the old frontend files available until the migration is confirmed.

`deploy:check` builds and validates without uploading. `deploy` builds and then
publishes that exact Build Output. The Worker name is recorded in
`cloudflare.config.ts`. The CLI selects the account from the authenticated session
or `CLOUDFLARE_ACCOUNT_ID`.

Deployment runs directly from this directory with the commands above.

For the first cutover, rollback means removing the
`exchange-rates.knyaka.dev/*` route from this Worker so that the existing DNS origin
serves the previous frontend again. The next production deploy restores the
configured route. Subsequent code releases can also roll back to a previous
Worker version.

## Migration status

- SvelteKit 3 configuration is in `vite.config.ts`.
- Cloudflare adapter, CLI and build validation are configured.
- Canonical URL points to the production application hostname.
- Production DNS and backend must stay in place.
- Publication requires CLI credentials and Workers Scripts Write, Workers Routes
  Write and Zone Read permissions.
