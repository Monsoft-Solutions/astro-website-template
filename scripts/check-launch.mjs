#!/usr/bin/env node
/**
 * Fails while the site still carries template leftovers or is missing production settings.
 * Not part of `pnpm verify`: the template itself has to build. The deploy job runs it.
 *
 *   pnpm check:launch            secrets are looked up in the local env files
 *   pnpm check:launch --remote   secrets are the ones set on the deployed Worker (names only)
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

import { loadBuildSettings, readEnvFiles } from '../src/data/env-files.ts';
import { faqsByLocale } from '../src/data/faqs.ts';
import { findLaunchProblems } from '../src/data/launch-checks.ts';
import { serverSecretNames } from '../src/data/local-secrets.ts';
import { placeholders } from '../src/data/placeholders.ts';
import { pricingByLocale } from '../src/data/pricing.ts';

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const files = (directory, pattern) =>
  readdirSync(directory, { recursive: true })
    .filter((file) => pattern.test(file))
    .map((file) => join(directory, file));

const localEnv = readEnvFiles(read);
const buildEnv = { ...localEnv, ...process.env };
loadBuildSettings(read);
const { siteData } = await import('../src/data/site-data.ts');

const workerName = /^(?:const name = |\s*name: )'([^']+)'/m.exec(read('cloudflare.config.ts'))?.[1];

function remoteSecretNames() {
  const output = execFileSync(
    'pnpm',
    ['exec', 'cf', 'workers', 'secrets', 'list', '--worker', workerName],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  );
  // Only the names are read, whatever envelope the CLI puts around the list.
  return serverSecretNames.filter((name) => output.includes(`"${name}"`));
}

function localSecretNames() {
  // Without `--remote` there is no way to see the Worker, so this is what a deploy from here has.
  const values = { ...localEnv, ...parseEnv(read('.dev.vars')), ...process.env };
  return serverSecretNames.filter((name) => values[name]);
}

const remote = process.argv.includes('--remote');
let secretNames;
try {
  secretNames = new Set(remote ? remoteSecretNames() : localSecretNames());
} catch {
  console.error(
    `Could not list the secrets of the Worker "${workerName}". The Worker must exist and CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must be set.`,
  );
  process.exit(1);
}

const found = findLaunchProblems({
  site: siteData,
  sources: Object.fromEntries(files('src', /\.(?:astro|ts)$/).map((file) => [file, read(file)])),
  assetHashes: Object.fromEntries(
    Object.keys(placeholders.assets)
      .filter((file) => existsSync(file))
      .map((file) => [file, createHash('sha256').update(readFileSync(file)).digest('hex')]),
  ),
  entries: Object.fromEntries(files('src/data', /\.mdx?$/).map((file) => [file, read(file)])),
  sampleFaqs: Object.values(faqsByLocale).some((items) => items.some((item) => item.sample)),
  samplePricing: Object.values(pricingByLocale).some((content) => content.sample),
  workerName,
  buildEnv,
  secretNames,
  secretSource: remote ? 'on the Worker' : 'in the local env files',
  leadStorage: siteData.leadStorage?.enabled ? siteData.leadStorage : undefined,
});

const problems = found.filter(({ warning }) => !warning);
for (const { area, problem, fix } of found.filter(({ warning }) => warning)) {
  console.warn(`Warning: [${area}] ${problem}\n      Fix: ${fix}\n`);
}

if (problems.length === 0) {
  console.log('Launch check passed.');
} else {
  console.error(`Launch check: ${problems.length} problem(s) to fix before going live.\n`);
  for (const { area, problem, fix } of problems) {
    console.error(`  [${area}] ${problem}\n      Fix: ${fix}`);
  }
  if (!remote) {
    console.error('\nSecrets were read from local files. `--remote` checks the deployed Worker.');
  }
  process.exit(1);
}
