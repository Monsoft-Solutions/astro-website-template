#!/usr/bin/env node
/**
 * Lighthouse on a phone profile for the home page, one service page and contact, held to
 * `performance-budget.json`. Serves the last build itself: run `pnpm build` first.
 *
 *   pnpm check:speed            port 4323, or LIGHTHOUSE_PORT
 *
 * With `"mode": "warn"` in the budget file a miss is only reported; `"block"` fails the run.
 * Total blocking time stands in for Interaction to Next Paint, which a lab cannot measure.
 */
import { spawn } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';

import { sitemapUrls } from './site-output.mjs';

const budget = JSON.parse(readFileSync('performance-budget.json', 'utf8'));
const port = process.env.LIGHTHOUSE_PORT ?? '4323';
const origin = `http://127.0.0.1:${port}`;

const paths = sitemapUrls().map((url) => new URL(url).pathname);
const service = paths.find((path) => /^\/services\/[^/]+\/$/.test(path));
const pages = ['/', service, '/contact/'].filter(Boolean);

const reachable = () =>
  fetch(origin).then(
    () => true,
    () => false,
  );

if (await reachable()) {
  console.error(`Something already serves ${origin}. Set LIGHTHOUSE_PORT to a free port.`);
  process.exit(1);
}
// Its own process group, so stopping it also stops what `pnpm` started.
const server = spawn(
  'pnpm',
  ['exec', 'astro', 'preview', '--ignore-lock', '--host', '127.0.0.1', '--port', port],
  { stdio: 'ignore', detached: true },
);

const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];

function measure({ audits }) {
  const bytes = (type) =>
    audits['network-requests'].details.items
      // The site's own files; what third parties cost shows up in the blocking time.
      .filter((item) => item.resourceType === type && item.url.startsWith(`${origin}/`))
      .reduce((total, item) => total + item.transferSize, 0);
  return {
    lcpMs: audits['largest-contentful-paint'].numericValue,
    cls: audits['cumulative-layout-shift'].numericValue,
    totalBlockingTimeMs: audits['total-blocking-time'].numericValue,
    scriptBytes: bytes('Script'),
    styleBytes: bytes('Stylesheet'),
    fontBytes: bytes('Font'),
  };
}

const misses = [];
const rows = [];
let chrome;
try {
  for (let attempt = 0; !(await reachable()); attempt++) {
    if (attempt === 60) throw new Error('astro preview did not start');
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    // Ubuntu runners refuse the downloaded Chromium's sandbox; only the local build is loaded.
    chromeFlags: ['--headless=new', ...(process.env.CI ? ['--no-sandbox'] : [])],
  });
  for (const path of pages) {
    const runs = [];
    for (let run = 0; run < budget.runs; run++) {
      const { lhr } = await lighthouse(`${origin}${path}`, {
        port: chrome.port,
        onlyCategories: ['performance'],
        logLevel: 'error',
      });
      if (lhr.runtimeError) throw new Error(`${path}: ${lhr.runtimeError.message}`);
      runs.push(measure(lhr));
    }
    for (const [metric, limit] of Object.entries(budget.limits)) {
      const value = median(runs.map((run) => run[metric]));
      const shown = metric === 'cls' ? value.toFixed(3) : String(Math.round(value));
      const over = !(value <= limit);
      rows.push(`| ${path} | ${metric} | ${shown} | ${limit} | ${over ? 'over' : 'ok'} |`);
      if (over) misses.push(`${path}: ${metric} is ${shown}, the budget is ${limit}`);
    }
  }
} finally {
  chrome?.kill();
  process.kill(-server.pid);
}

const table = ['| Page | Metric | Median | Budget | |', '| --- | --- | --- | --- | --- |', ...rows];
console.log(table.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table.join('\n')}\n`);
}
const level = budget.mode === 'block' ? 'error' : 'warning';
for (const miss of misses) {
  console.log(process.env.GITHUB_ACTIONS ? `::${level}::${miss}` : `${level}: ${miss}`);
}
if (misses.length > 0 && budget.mode === 'block') process.exitCode = 1;
