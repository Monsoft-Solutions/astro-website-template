// Cloudflare Workers deploy config. Astro's Cloudflare adapter builds the Worker
// and static assets into `.cloudflare/output/v1/`; deploy with `pnpm run deploy`.
// Docs: https://docs.astro.build/en/guides/integrations-guide/cloudflare/
import { existsSync, readFileSync } from 'node:fs';

import { bindings, defineConfig, triggers } from 'cf/config';

import { readEnvFiles } from './src/data/env-files.ts';
import { localSecretNames } from './src/data/local-secrets.ts';
import { LOCAL_DATABASE_ID, siteData } from './src/data/site-data.ts';

// Rename per site (lowercase, dashes). Becomes <name>.<account>.workers.dev.
const name = 'astro-website-template';

const read = (file: string) => {
  const url = new URL(file, import.meta.url);
  return existsSync(url) ? readFileSync(url, 'utf8') : undefined;
};

const { leadStorage } = siteData;
// The build also reads this switch from `.env` files, which `process.env` does not hold.
const buildEnv = { ...readEnvFiles(read), ...process.env };
const storesLeads = Boolean(leadStorage?.enabled) || buildEnv.PUBLIC_LEAD_STORAGE === 'true';

/**
 * `astro dev` and `astro preview` hand the Worker only the secrets declared below, and
 * `cf deploy` refuses to deploy while a declared secret is unset in production. So
 * declare exactly what the local files fill in: empty or absent entries stay optional.
 */
const secrets = Object.fromEntries(
  localSecretNames(read).map((secret) => [secret, bindings.secret()]),
);

export default defineConfig(({ isPreview }) => {
  // A preview never writes to the production database.
  const databaseId = isPreview ? leadStorage?.previewDatabaseId : leadStorage?.databaseId;
  const bindsLeads = storesLeads && (!isPreview || Boolean(databaseId));

  return {
    worker: {
      name,
      // The default entry, unless the daily purge of stored leads has to run too.
      entrypoint: bindsLeads ? './src/worker.ts' : '@astrojs/cloudflare/entrypoints/server',
      // Cron triggers never run on previews. An empty list is dropped by `cf`, so turning
      // storage off leaves a deployed cron in place (reference/lead-storage.md).
      ...(bindsLeads &&
        !isPreview && { triggers: [triggers.scheduled({ schedule: '17 3 * * *' })] }),
      compatibilityDate: '2026-10-01',
      compatibilityFlags: ['nodejs_compat', 'global_fetch_strictly_public'],
      assets: {
        notFoundHandling: '404-page',
        // Browser form POSTs are navigation requests; without this the asset router
        // can answer them itself (405) instead of invoking the Worker.
        runWorkerFirst: ['/api/*'],
      },
      observability: {
        enabled: true,
      },
      env: {
        ...secrets,
        // Makes form posts require Turnstile (`src/utils/turnstile.server.ts`).
        ...(isPreview && { PREVIEW_DEPLOYMENT: bindings.text('true') }),
        ...(bindsLeads && {
          LEADS_DB: bindings.d1({ name: `${name}-leads`, id: databaseId ?? LOCAL_DATABASE_ID }),
        }),
        ASSETS: bindings.assets(),
      },
    },
  };
});
