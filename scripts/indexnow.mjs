#!/usr/bin/env node
/**
 * Tells IndexNow search engines (Bing and others, not Google) which pages a deploy changed.
 * Does nothing without `siteData.indexNowKey` (or INDEXNOW_KEY).
 *
 *   node scripts/indexnow.mjs plan     after the build, before the deploy
 *   node scripts/indexnow.mjs submit   after the deploy
 *
 * `plan` fingerprints every sitemap page into `indexnow-manifest.json`, which deploys with
 * the site, and compares it with the manifest of the live one. Only new, changed and removed
 * pages are sent. Preview and other noindex builds are refused.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { loadBuildSettings } from '../src/data/env-files.ts';
import {
  built,
  DIST,
  fetchWithRetry,
  htmlFileFor,
  robotsMeta,
  sitemapUrls,
} from './site-output.mjs';

loadBuildSettings((file) => (existsSync(file) ? readFileSync(file, 'utf8') : undefined));
const { siteData } = await import('../src/data/site-data.ts');

const ENDPOINT = process.env.INDEXNOW_ENDPOINT ?? 'https://api.indexnow.org/indexnow';
const MANIFEST = 'indexnow-manifest.json';
const PLAN = process.env.INDEXNOW_PLAN ?? '.cloudflare/indexnow-plan.json';
const key = siteData.indexNowKey;

function fail(message) {
  console.error(`IndexNow: ${message}`);
  process.exit(1);
}

/** Hash of what a search engine reads on a page, so new asset names alone change nothing. */
function fingerprint(html) {
  const head = html.match(
    /<title>[\s\S]*?<\/title>|<meta\s[^>]*name="(?:description|robots)"[^>]*>|<link\s[^>]*rel="(?:canonical|alternate)"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
  );
  const main = /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? html;
  const content = main
    .replaceAll(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/g, ' ')
    .replaceAll(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/g, ' $1 ')
    .replaceAll(/<[^>]+>/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
  return createHash('sha256')
    .update([...(head ?? []), content].join('\n'))
    .digest('hex')
    .slice(0, 16);
}

async function livePages(origin) {
  try {
    const response = await fetchWithRetry(`${origin}/${MANIFEST}`);
    if (response.ok) return (await response.json()).pages ?? {};
    if (response.status !== 404) console.warn(`IndexNow: manifest answered ${response.status}.`);
  } catch (error) {
    console.warn(`IndexNow: could not read the live manifest (${error.message}).`);
  }
  console.log('IndexNow: no live manifest, so every page counts as new.');
  return {};
}

async function plan() {
  if (robotsMeta(built('index.html'))?.includes('noindex')) {
    fail('this build is noindex. Only production builds are submitted.');
  }
  const urls = sitemapUrls();
  const origin = new URL(urls[0]).origin;
  const pages = Object.fromEntries(urls.map((url) => [url, fingerprint(built(htmlFileFor(url)))]));
  writeFileSync(join(DIST, MANIFEST), `${JSON.stringify({ pages })}\n`);

  const previous = await livePages(process.env.INDEXNOW_LIVE_ORIGIN ?? origin);
  const changed = urls.filter((url) => previous[url] !== pages[url]);
  const removed = Object.keys(previous).filter(
    (url) => !(url in pages) && url.startsWith(`${origin}/`),
  );
  mkdirSync(dirname(PLAN), { recursive: true });
  writeFileSync(PLAN, JSON.stringify({ origin, urls: [...changed, ...removed] }));
  console.log(`IndexNow: ${changed.length} new or changed, ${removed.length} removed.`);
}

async function submit() {
  if (!existsSync(PLAN)) fail(`${PLAN} not found. Run \`plan\` before the deploy.`);
  const { origin, urls } = JSON.parse(readFileSync(PLAN, 'utf8'));
  if (urls.length === 0) {
    console.log('IndexNow: nothing changed.');
    return;
  }
  const keyLocation = `${origin}/${key}.txt`;
  // The engines fetch the key file to verify the request, so it must be live first.
  const keyFile = await fetchWithRetry(
    process.env.INDEXNOW_LIVE_ORIGIN
      ? `${process.env.INDEXNOW_LIVE_ORIGIN}/${key}.txt`
      : keyLocation,
  );
  if (!keyFile.ok || (await keyFile.text()).trim() !== key) {
    fail(`${keyLocation} does not return the key.`);
  }
  for (let start = 0; start < urls.length; start += 10_000) {
    const response = await fetchWithRetry(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(origin).host,
        key,
        keyLocation,
        urlList: urls.slice(start, start + 10_000),
      }),
    });
    // 202: received, the key check is still pending.
    if (response.status !== 200 && response.status !== 202) {
      fail(`the endpoint answered HTTP ${response.status}.`);
    }
  }
  console.log(`IndexNow: submitted ${urls.length} URL(s).`);
}

const command = { plan, submit }[process.argv[2]];
if (!command) fail('usage: node scripts/indexnow.mjs plan | submit');
if (key) await command();
else console.log('IndexNow: no key set, skipped.');
