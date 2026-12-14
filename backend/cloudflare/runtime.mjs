import { readFile } from "node:fs/promises";
import path from "node:path";
import { readBuildOutput } from "@cloudflare/build-output-utils";
import { workerRoot } from "./build.mjs";

export async function readWorkerOptions() {
  const output = await readBuildOutput(workerRoot);
  const { config, bundleDir } = output.workers.default;
  const { manifest, ...worker } = config;
  const modules = Object.fromEntries(
    await Promise.all(
      Object.entries(manifest.modules).map(async ([name, module]) => [
        name,
        {
          ...module,
          contents: await readFile(path.join(bundleDir, name), "utf8"),
        },
      ]),
    ),
  );
  return {
    config: {
      ...worker,
      manifest: { mainModule: manifest.mainModule, modulesRoot: bundleDir, modules },
    },
    dev: { rootPath: workerRoot, unsafeRegisterWorker: false },
  };
}
