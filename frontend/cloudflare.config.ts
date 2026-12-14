import { defineConfig, triggers } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'exchange-rates-frontend',
    compatibilityDate: '2026-12-14',
    assets: {
      notFoundHandling: '404-page',
      runWorkerFirst: ['/api/*'],
    },
    triggers: [
      triggers.fetch({
        pattern: 'exchange-rates.knyaka.dev/*',
        zone: 'knyaka.dev',
      }),
    ],
  },
});
