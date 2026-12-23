#!/usr/bin/env node
/**
 * Applies `migrations/` to the lead database. Does nothing while lead storage is off.
 *
 *   node scripts/migrate-leads.mjs            the production database
 *   node scripts/migrate-leads.mjs --local    the one `astro preview` and `astro dev` use
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

import { loadBuildSettings } from '../src/data/env-files.ts';

loadBuildSettings((file) => (existsSync(file) ? readFileSync(file, 'utf8') : undefined));
const { LOCAL_DATABASE_ID, siteData } = await import('../src/data/site-data.ts');

const { enabled, databaseId } = siteData.leadStorage ?? {};
const local = process.argv.includes('--local');

if (!enabled) {
  console.log('Lead storage is off, no migrations to apply.');
} else if (!databaseId && !local) {
  console.error('Set siteData.leadStorage.databaseId (src/data/site-data.ts).');
  process.exit(1);
} else {
  const { status } = spawnSync(
    'pnpm',
    ['exec', 'cf', 'd1', 'migrations', 'apply', databaseId || LOCAL_DATABASE_ID].concat(
      local ? ['--local'] : [],
    ),
    { stdio: 'inherit' },
  );
  process.exit(status ?? 1);
}
