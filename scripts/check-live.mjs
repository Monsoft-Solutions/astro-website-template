#!/usr/bin/env node
/**
 * Post-deploy check of the live site against the build it came from: every sitemap URL
 * answers 200 and is indexable, robots.txt and the sitemap are the built ones, the security
 * headers are sent and unknown paths are a 404.
 *
 *   pnpm check:live                          the origin of the built canonical
 *   pnpm check:live --origin <url>           another host serving the same build
 *   pnpm check:live --attempts 1             no waiting for the new version to appear
 */
import { parseArgs } from 'node:util';

import { built, fetchWithRetry, robotsMeta, sitemapUrls } from './site-output.mjs';

const { values } = parseArgs({
  options: {
    origin: { type: 'string' },
    attempts: { type: 'string', default: '6' },
    delay: { type: 'string', default: '10000' },
  },
});

const canonical = /<link rel="canonical" href="([^"]+)"/.exec(built('index.html'))?.[1];
const origin = new URL(values.origin ?? canonical).origin;

/** Crawlers that bring visitors. Blocking them takes the site out of search. */
const searchAgents = new Set(['*', 'googlebot', 'bingbot', 'applebot']);

function blockedAgents(robots) {
  const blocked = [];
  let agents = [];
  let inRules = false;
  for (const line of robots.split('\n')) {
    const [field, ...rest] = line.replace(/#.*/, '').split(':');
    const value = rest.join(':').trim();
    if (/^\s*user-agent\s*$/i.test(field)) {
      if (inRules) agents = [];
      inRules = false;
      agents.push(value.toLowerCase());
    } else if (value) {
      inRules = true;
      if (/^\s*disallow\s*$/i.test(field) && value === '/') blocked.push(...agents);
    }
  }
  return [...new Set(blocked.filter((agent) => searchAgents.has(agent)))];
}

/** The headers the build asks Cloudflare to send on every path. */
function expectedHeaders() {
  const block = /^\/\*\n((?:[ \t]+.*\n?)+)/m.exec(built('_headers'))?.[1] ?? '';
  return [...block.matchAll(/^\s+([\w-]+):/gm)].map((match) => match[1]);
}

async function check() {
  const errors = [];
  const warnings = [];
  const get = (path) =>
    fetchWithRetry(`${origin}${path}`, { redirect: 'manual', cache: 'no-store' });

  async function text(path) {
    const response = await get(path);
    if (response.status === 200) return { body: await response.text(), headers: response.headers };
    errors.push(`${path} answered HTTP ${response.status}`);
  }

  if (robotsMeta(built('index.html'))?.includes('noindex')) {
    errors.push('this build is noindex, so it is not a production build');
  }

  const home = await text('/');
  if (home) {
    for (const name of expectedHeaders()) {
      if (!home.headers.has(name)) errors.push(`/ is served without the ${name} header`);
    }
  }

  const paths = sitemapUrls().map((url) => new URL(url).pathname);
  for (let start = 0; start < paths.length; start += 8) {
    await Promise.all(
      paths.slice(start, start + 8).map(async (path) => {
        const page = await text(path);
        if (!page) return;
        const directives = `${robotsMeta(page.body)},${page.headers.get('x-robots-tag')}`;
        if (directives.includes('noindex')) errors.push(`${path} is noindex`);
      }),
    );
  }

  const robots = await text('/robots.txt');
  if (robots) {
    const ours = built('robots.txt').trim();
    const live = robots.body.replaceAll('\r\n', '\n').trim();
    const blocked = blockedAgents(live);
    if (blocked.length > 0) errors.push(`/robots.txt blocks ${blocked.join(', ')} from the site`);
    if (!live.includes(ours)) errors.push('/robots.txt is not the one this build wrote');
    else if (live !== ours) {
      warnings.push(
        '/robots.txt has rules this build did not write, probably from the AI settings of the Cloudflare zone',
      );
    }
  }

  const sitemap = await text('/sitemap-index.xml');
  if (sitemap && sitemap.body.trim() !== built('sitemap-index.xml').trim()) {
    errors.push('/sitemap-index.xml is not the one this build wrote');
  }

  const missing = await get('/check-live-no-such-page/');
  if (missing.status !== 404)
    errors.push(`an unknown path answered HTTP ${missing.status}, not 404`);

  return { errors, warnings, pages: paths.length };
}

const attempts = Number(values.attempts);
let result;
for (let attempt = 1; attempt <= attempts; attempt++) {
  try {
    result = await check();
  } catch (error) {
    result = { errors: [`${origin} could not be reached (${error.message})`], warnings: [] };
  }
  if (result.errors.length === 0 || attempt === attempts) break;
  // A deploy takes a moment to reach every edge location.
  await new Promise((resolve) => setTimeout(resolve, Number(values.delay)));
}

const annotation = (level, message) =>
  process.env.GITHUB_ACTIONS ? `::${level}::${message}` : `${level}: ${message}`;
for (const warning of result.warnings) console.warn(annotation('warning', warning));
for (const error of result.errors) console.error(annotation('error', error));
if (result.errors.length > 0) process.exit(1);
console.log(`Live check passed for ${origin}: ${result.pages} sitemap pages.`);
