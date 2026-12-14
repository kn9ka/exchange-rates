import { mkdir, readdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { loadAndParseConfig } from "@cloudflare/config";
import {
  cleanBuildOutputDir,
  getWorkerBundleDir,
  writeRootConfig,
  writeWorkerConfig,
} from "@cloudflare/build-output-utils";

export const workerRoot = fileURLToPath(new URL(".", import.meta.url));
const backendRoot = path.dirname(workerRoot);
const require = createRequire(import.meta.url);

export async function buildWorker() {
  const buildContext = { isPreview: false, mode: "production" };
  const { config } = await loadAndParseConfig(
    path.join(workerRoot, "cloudflare.config.ts"),
    buildContext,
  );
  await cleanBuildOutputDir(workerRoot);
  const bundleDir = getWorkerBundleDir(workerRoot);
  await mkdir(bundleDir, { recursive: true });

  const common = { bundle: true, platform: "node", target: "es2022", logLevel: "silent" };
  const modules = { "worker.mjs": { type: "esm" }, "package.json": { type: "json" } };
  await build({
    ...common,
    entryPoints: [path.resolve(workerRoot, config.worker.entrypoint)],
    outfile: path.join(bundleDir, "worker.mjs"),
    format: "esm",
    external: ["cloudflare:*"],
    banner: {
      js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url); const __dirname = '/bundle';",
    },
  });
  await writeFile(path.join(bundleDir, "package.json"), '{"type":"commonjs"}\n');

  // Autoload keys plugins by their generated names. A single shared copy keeps
  // fastify-plugin's name counter unique across separately bundled modules.
  const sharedPlugin = "shared/fastify-plugin.cjs";
  await build({
    ...common,
    entryPoints: [require.resolve("fastify-plugin")],
    outfile: path.join(bundleDir, sharedPlugin),
    format: "cjs",
  });
  modules[sharedPlugin] = { type: "cjs" };

  for (const directory of ["plugins", "routes"]) {
    const entries = await readdir(path.join(backendRoot, directory), {
      recursive: true,
      withFileTypes: true,
    });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".ts") || entry.name.endsWith(".d.ts")) {
        continue;
      }
      const source = path.join(entry.parentPath, entry.name);
      const modulePath = path
        .relative(backendRoot, source)
        .split(path.sep)
        .join("/")
        .replace(/\.ts$/, ".cjs");
      await build({
        ...common,
        entryPoints: [source],
        outfile: path.join(bundleDir, modulePath),
        format: "cjs",
        plugins: [
          {
            name: "shared-fastify-plugin",
            setup(builder) {
              builder.onResolve({ filter: /^fastify-plugin$/ }, () => ({
                path: `/bundle/${sharedPlugin}`,
                external: true,
              }));
            },
          },
        ],
      });
      modules[modulePath] = { type: "cjs" };
    }
  }

  await writeWorkerConfig({
    root: workerRoot,
    config: config.worker,
    manifest: { type: "complete", mainModule: "worker.mjs", modules },
  });
  await writeRootConfig({
    root: workerRoot,
    settings: config.settings,
    buildContext,
    producer: { name: "exchange-rates-backend", version: "1.0.0" },
  });
  console.log(`Built ${Object.keys(modules).length} Worker modules`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildWorker();
}
