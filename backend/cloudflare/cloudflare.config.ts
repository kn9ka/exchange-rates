import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "exchange-rates-backend",
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-12-14",
    workersDev: true,
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
});
