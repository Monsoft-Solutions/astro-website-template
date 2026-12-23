#!/usr/bin/env node
/**
 * Post-build SEO gate. Reads the static output (no network, no browser) and
 * fails on regressions that type-checking can't see: head tags, hreflang,
 * JSON-LD graph integrity, broken internal links, sitemap/robots/llms.txt.
 *
 * Google sets no length limit for titles or descriptions; it cuts what doesn't fit.
 * Long ones are only a warning, and nothing here fails on length.
 *
 * Usage: `pnpm build && pnpm check:seo` (wired into `pnpm verify`).
 * Override the output dir with `SEO_DIST_DIRECTORY=...`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';

import { reviewableTypes } from '../src/utils/jsonld/reviewable-types.ts';
import { BUILD_OUTPUT_DIRECTORY } from './build-output.mjs';

const DIST = process.env.SEO_DIST_DIRECTORY ?? BUILD_OUTPUT_DIRECTORY;
/** Error pages: rendered, but never canonical/indexable destinations. */
const ERROR_ROUTE = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:404|500)\/$/i;
const TITLE_MAX = 70;
const DESCRIPTION_MAX = 170;
const PAGE_NODE_TYPES = new Set([
  'WebPage',
  'AboutPage',
  'ContactPage',
  'ProfilePage',
  'CollectionPage',
  'FAQPage',
  'SearchResultsPage',
]);

const errors = [];
const fail = (scope, message) => errors.push(`${scope}: ${message}`);
/** Copy that search results may cut is reported but doesn't fail the build. */
const warnings = [];
const warn = (scope, message) => warnings.push(`${scope}: ${message}`);

if (!existsSync(DIST)) {
  console.error(`SEO check: build output not found at ${DIST}/ — run the build first.`);
  process.exit(1);
}

function walk(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const decode = (value) =>
  value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');

/** Attribute map of the first tag matching `selector` (a regex fragment inside `<...>`). */
function tags(html, tagName) {
  return [...html.matchAll(new RegExp(`<${tagName}\\b([^>]*)>`, 'gi'))].map((m) => {
    const attributes = {};
    for (const a of m[1].matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      attributes[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '');
    }
    return attributes;
  });
}

const meta = (html, key, value) => tags(html, 'meta').find((t) => t[key] === value)?.content;

const files = new Set(walk(DIST).map((p) => relative(DIST, p).split(sep).join('/')));
const routeOf = (file) =>
  file === 'index.html'
    ? '/'
    : file.endsWith('/index.html')
      ? `/${file.slice(0, -'index.html'.length)}`
      : `/${file.slice(0, -'.html'.length)}/`;
const htmlByRoute = new Map(
  [...files]
    .filter((f) => f.endsWith('.html') && !f.startsWith('pagefind/'))
    .map((f) => [routeOf(f), readFileSync(join(DIST, f), 'utf8')]),
);

function exists(pathname) {
  const path = decodeURIComponent(pathname);
  if (path === '/' || path.endsWith('/')) return htmlByRoute.has(path);
  if (extname(path)) return files.has(path.slice(1));
  return htmlByRoute.has(`${path}/`);
}

const homeHtml = htmlByRoute.get('/');
if (!homeHtml) {
  console.error('SEO check: no homepage (index.html) in the build output.');
  process.exit(1);
}
const homeCanonical = tags(homeHtml, 'link').find((l) => l.rel === 'canonical')?.href;
if (!homeCanonical) {
  console.error('SEO check: homepage has no canonical link; cannot determine the site origin.');
  process.exit(1);
}
const ORIGIN = new URL(homeCanonical).origin;

const robotsTxt = files.has('robots.txt') ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
/** Paths disallowed for every crawler. Groups for named bots (AI training) are left out. */
const disallowedPaths = [];
{
  let agents = [];
  let inRules = false;
  for (const line of robotsTxt.split('\n')) {
    const [, field, value] = line.match(/^\s*(user-agent|allow|disallow)\s*:\s*(\S*)/i) ?? [];
    if (!field) continue;
    if (field.toLowerCase() === 'user-agent') {
      agents = inRules ? [value] : [...agents, value];
      inRules = false;
    } else {
      inRules = true;
      if (field.toLowerCase() === 'disallow' && value && agents.includes('*')) {
        disallowedPaths.push(value);
      }
    }
  }
}
const indexable = !disallowedPaths.includes('/');

/** Every `id` in a page's HTML, in order. */
const idsIn = (html) =>
  [...html.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/gi)].map(([, id]) => decode(id));
const idsByRoute = new Map([...htmlByRoute].map(([route, html]) => [route, new Set(idsIn(html))]));

const titles = new Map();
const indexableRoutes = new Set();
const noindexRoutes = new Set();
/** Route → its hreflang links, `hreflang → href`. */
const hreflangByRoute = new Map();
/** Route → the date its own WebPage node states. */
const dateByRoute = new Map();

for (const [route, html] of htmlByRoute) {
  const scope = route;
  const robots = meta(html, 'name', 'robots');
  if (!robots) fail(scope, 'missing <meta name="robots">');
  if (ERROR_ROUTE.test(route)) {
    noindexRoutes.add(route);
    continue;
  }
  // Redirect stubs emitted for `redirects` in astro.config.mjs.
  if (/<meta\s+http-equiv="refresh"/i.test(html)) continue;

  const isNoindex = /noindex/i.test(robots ?? '');
  if (!indexable && !isNoindex) fail(scope, 'non-indexable deployment but page lacks noindex');
  (isNoindex ? noindexRoutes : indexableRoutes).add(route);

  // The route is a file path; a URL encodes letters outside ASCII.
  const canonical = new URL(route, ORIGIN).href;
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const description = meta(html, 'name', 'description');
  const canonicalHref = tags(html, 'link').find((l) => l.rel === 'canonical')?.href;

  if (!/<html\s[^>]*lang="[a-z]{2}(?:-[A-Za-z]{2})?"/i.test(html))
    fail(scope, 'missing <html lang>');
  const h1Count = html.match(/<h1\b/gi)?.length ?? 0;
  if (h1Count !== 1) fail(scope, `has ${h1Count} <h1> elements; expected exactly one`);

  if (title) {
    const decoded = decode(title);
    if (decoded.length > TITLE_MAX)
      warn(scope, `title is ${decoded.length} chars; results may cut it after about ${TITLE_MAX}`);
    if (!isNoindex) {
      // Translations may legitimately share a title (e.g. a person's name), so compare per language.
      const key = `${html.match(/<html\s[^>]*lang="([^"]+)"/i)?.[1] ?? ''}|${decoded}`;
      if (titles.has(key)) fail(scope, `duplicate title (also on ${titles.get(key)})`);
      titles.set(key, route);
    }
  } else {
    fail(scope, 'missing <title>');
  }
  if (description) {
    if (description.length > DESCRIPTION_MAX) {
      warn(
        scope,
        `description is ${description.length} chars; results may cut it after about ${DESCRIPTION_MAX}`,
      );
    }
  } else {
    fail(scope, 'missing meta description');
  }
  // Cross-posted content may canonicalize elsewhere; same-origin canonicals must be self-referential.
  if (!canonicalHref) fail(scope, 'missing canonical');
  else if (canonicalHref.startsWith(ORIGIN) && canonicalHref !== canonical) {
    fail(scope, `canonical ${canonicalHref} ≠ ${canonical}`);
  }

  const og = (p) => meta(html, 'property', `og:${p}`);
  for (const p of ['type', 'title', 'description', 'url', 'image', 'image:alt', 'locale']) {
    if (!og(p)) fail(scope, `missing og:${p}`);
  }
  if (og('url') && og('url') !== canonicalHref) fail(scope, 'og:url does not match canonical');
  if (title && og('title') !== decode(title)) fail(scope, 'og:title does not match <title>');
  if (og('description') !== description) fail(scope, 'og:description does not match description');
  const ogImage = og('image');
  if (ogImage?.startsWith(ORIGIN) && !exists(new URL(ogImage).pathname)) {
    fail(scope, `og:image not in build: ${new URL(ogImage).pathname}`);
  }
  for (const n of ['card', 'title', 'description', 'image']) {
    if (!meta(html, 'name', `twitter:${n}`)) fail(scope, `missing twitter:${n}`);
  }

  // Feed links must point at a built feed (a disabled blog emits none).
  for (const feed of tags(html, 'link').filter((l) => l.rel === 'alternate' && l.type)) {
    const url = new URL(feed.href ?? '', ORIGIN);
    if (url.origin === ORIGIN && !exists(url.pathname)) {
      fail(scope, `${feed.type} alternate → missing ${url.pathname}`);
    }
  }

  const alternates = tags(html, 'link').filter((l) => l.rel === 'alternate' && l.hreflang);
  hreflangByRoute.set(route, new Map(alternates.map((a) => [a.hreflang, a.href])));
  const localeAlternates = alternates.filter((a) => a.hreflang !== 'x-default');
  for (const a of alternates) {
    const url = new URL(a.href);
    if (a.hreflang !== 'x-default' && !/^[a-z]{2,3}$/.test(a.hreflang)) {
      fail(scope, `hreflang ${a.hreflang} is not a bare language code`);
    }
    if (url.origin !== ORIGIN) fail(scope, `hreflang ${a.hreflang} points off-site: ${a.href}`);
    else if (!exists(url.pathname))
      fail(scope, `hreflang ${a.hreflang} → missing page ${url.pathname}`);
  }
  if (localeAlternates.length === 1) fail(scope, 'a lone hreflang alternate (needs ≥2 or none)');
  if (localeAlternates.length > 1) {
    if (!isNoindex && !localeAlternates.some((a) => a.href === canonicalHref)) {
      fail(scope, 'hreflang set does not include the page itself');
    }
    if (alternates.filter((a) => a.hreflang === 'x-default').length > 1) {
      fail(scope, 'multiple x-default alternates');
    }
  }

  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (jsonLd.length !== 1) {
    fail(scope, `${jsonLd.length} JSON-LD blocks; expected one @graph`);
  } else {
    try {
      const graph = JSON.parse(jsonLd[0][1]);
      const nodes = Array.isArray(graph['@graph']) ? graph['@graph'] : [];
      if (graph['@context'] !== 'https://schema.org' || nodes.length === 0) {
        fail(scope, 'JSON-LD is not a schema.org @graph');
      }
      /** Every object in the graph, however deep. */
      const objects = [];
      (function collect(value) {
        if (!value || typeof value !== 'object') return;
        if (!Array.isArray(value)) objects.push(value);
        Object.values(value).forEach(collect);
      })(nodes);
      const isReference = (o) => '@id' in o && Object.keys(o).length === 1;
      const byId = new Map(
        objects.filter((o) => o['@id'] && !isReference(o)).map((o) => [o['@id'], o]),
      );
      for (const o of objects) {
        if (isReference(o) && !byId.has(o['@id'])) {
          fail(scope, `JSON-LD @id reference does not resolve: ${o['@id']}`);
        }
      }
      const orgId = `${ORIGIN}/#organization`;
      const org = nodes.find((n) => n['@id'] === orgId);
      if (!org?.name) fail(scope, 'JSON-LD missing the Organization node (or its name)');
      const reviewed = objects.flatMap((o) => {
        const isReview = /^(?:Review|AggregateRating)$/.test(o['@type']);
        return [...(o.review || o.aggregateRating ? [o] : []), (isReview && o.itemReviewed) || []];
      });
      for (const item of reviewed.flat()) {
        const types = [item['@type'] ?? byId.get(item['@id'])?.['@type']].flat();
        if (item['@id'] === orgId || !types.every((type) => reviewableTypes.includes(type))) {
          fail(
            scope,
            `JSON-LD reviews or rates a ${types}; only products and similar may be rated`,
          );
        }
      }
      for (const job of nodes.filter((n) => n['@type'] === 'JobPosting')) {
        if (new Date(job.validThrough) < new Date()) {
          fail(scope, `job closed on ${job.validThrough}; rebuild to remove its page`);
        }
      }
      if (!nodes.some((n) => n['@type'] === 'WebSite')) fail(scope, 'JSON-LD missing WebSite');
      const pageNode = nodes.find(
        (n) => PAGE_NODE_TYPES.has(n['@type']) && n['@id']?.endsWith('/#webpage'),
      );
      dateByRoute.set(route, pageNode?.dateModified ?? pageNode?.datePublished);
      if (!pageNode) fail(scope, 'JSON-LD missing the page node');
      else if (canonicalHref?.startsWith(ORIGIN) && pageNode.url !== canonicalHref) {
        fail(scope, `JSON-LD page url ${pageNode.url} ≠ canonical`);
      }
    } catch (error) {
      fail(scope, `JSON-LD does not parse: ${error.message}`);
    }
  }

  const ids = idsIn(html);
  for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) {
    fail(scope, `id "${id}" is used more than once`);
  }

  for (const img of tags(html, 'img')) {
    if (!('alt' in img)) fail(scope, `<img> without alt: ${img.src ?? ''}`);
  }

  for (const a of tags(html, 'a')) {
    const href = a.href;
    if (!/^(?:#|\/(?!\/))/.test(href ?? '')) continue;
    const { pathname, hash } = new URL(href, `${ORIGIN}${route}`);
    if (!extname(pathname) && !pathname.endsWith('/')) {
      fail(scope, `internal link without trailing slash: ${href}`);
    }
    if (!exists(pathname)) fail(scope, `broken internal link: ${href}`);
    const target = idsByRoute.get(decodeURIComponent(pathname));
    if (hash && target && !target.has(decodeURIComponent(hash.slice(1)))) {
      fail(scope, `link to a missing place on the page: ${href}`);
    }
  }
}

// hreflang must be mutual: Google ignores a link the other page doesn't return.
for (const [route, links] of hreflangByRoute) {
  for (const [language, href] of links) {
    const pathname = decodeURIComponent(new URL(href).pathname);
    if (indexable && noindexRoutes.has(pathname)) {
      fail(route, `hreflang ${language} points at a noindex page: ${pathname}`);
      continue;
    }
    const target = hreflangByRoute.get(pathname);
    if (!target) continue;
    for (const [code, url] of links) {
      if (target.get(code) !== url) {
        fail(route, `hreflang ${language} → ${href} doesn't link back with the same set`);
        break;
      }
    }
  }
}

// Sitemap ↔ indexable pages, both directions.
const sitemapFiles = [...files].filter((f) => /^sitemap-\d+\.xml$/.test(f));
if (sitemapFiles.length === 0) fail('sitemap', 'no sitemap-N.xml in build');
const sitemapEntries = new Map(
  sitemapFiles.flatMap((f) =>
    [...readFileSync(join(DIST, f), 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, xml]) => [
      decodeURIComponent(new URL(xml.match(/<loc>([^<]+)<\/loc>/)[1]).pathname),
      {
        lastmod: xml.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
        hreflang: new Map(tags(xml, 'xhtml:link').map((l) => [l.hreflang, l.href])),
      },
    ]),
  ),
);
const sitemapRoutes = new Set(sitemapEntries.keys());
for (const route of indexableRoutes) {
  if (!sitemapRoutes.has(route)) fail('sitemap', `indexable page missing: ${route}`);
}
for (const route of sitemapRoutes) {
  // On a non-indexable deployment every page is noindex and robots blocks all; parity is moot.
  if (noindexRoutes.has(route)) {
    if (indexable) fail('sitemap', `lists a noindex page: ${route}`);
  } else if (!indexableRoutes.has(route))
    fail('sitemap', `lists a page not in the build: ${route}`);
}

if (indexable) {
  // The build writes its first page moments after it starts and the sitemap at the end.
  const written = (file) => statSync(join(DIST, file)).mtimeMs;
  const buildStart =
    Math.min(...[...files].filter((f) => f.endsWith('.html')).map(written)) - 60_000;
  const buildEnd = Math.max(...sitemapFiles.map(written));
  /** A plain frontmatter date is UTC midnight, so it never counts as a build time. */
  const isBuildTime = (time) => time % 86_400_000 !== 0 && time >= buildStart && time <= buildEnd;

  for (const [route, { lastmod, hreflang }] of sitemapEntries) {
    const pageDate = dateByRoute.get(route);
    if (isBuildTime(Date.parse(lastmod))) {
      fail('sitemap', `lastmod ${lastmod} is the build time, not an edit date: ${route}`);
    }
    if (lastmod && !pageDate) fail('sitemap', `lastmod on a page without a date: ${route}`);
    else if (new Date(lastmod ?? 0).valueOf() !== new Date(pageDate ?? 0).valueOf()) {
      fail('sitemap', `lastmod ${lastmod ?? '(none)'} ≠ page date ${pageDate}: ${route}`);
    }
    const inHead = hreflangByRoute.get(route) ?? new Map();
    const matches =
      hreflang.size === inHead.size &&
      [...inHead].every(([language, href]) => hreflang.get(language) === href);
    if (!matches) fail('sitemap', `hreflang differs from the page's own: ${route}`);
  }
  // Most pages have no date of their own, so one day on most of them was filled in by code.
  const pagesByDay = Map.groupBy(sitemapEntries.values(), ({ lastmod }) => lastmod?.slice(0, 10));
  for (const [day, { length }] of pagesByDay) {
    if (day && length > 1 && length > sitemapEntries.size / 2) {
      fail(
        'sitemap',
        `${length} of ${sitemapEntries.size} pages have lastmod ${day}; use real edit dates`,
      );
    }
  }
}

// robots.txt
if (!robotsTxt) fail('robots.txt', 'missing');
else if (indexable) {
  if (!robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap-index.xml`)) {
    fail('robots.txt', 'missing the Sitemap line for this origin');
  }
  for (const path of disallowedPaths) {
    const blocked = [...noindexRoutes].find((r) => r.startsWith(path));
    if (blocked) fail('robots.txt', `Disallow ${path} hides the noindex on ${blocked}`);
  }
}

// llms.txt
if (files.has('llms.txt')) {
  const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  if (!llms.startsWith('# ')) fail('llms.txt', 'must start with an H1 (# Site name)');
  for (const m of llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
    const url = new URL(m[1]);
    if (url.origin !== ORIGIN) continue;
    if (!exists(url.pathname)) fail('llms.txt', `links to a missing page: ${url.pathname}`);
    else if (indexable && noindexRoutes.has(url.pathname)) {
      fail('llms.txt', `links to a noindex page: ${url.pathname}`);
    }
  }
} else {
  fail('llms.txt', 'missing');
}

if (warnings.length > 0) {
  console.warn(`SEO output warnings (${warnings.length}, non-blocking):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(
    `SEO output check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`,
  );
  for (const e of new Set(errors)) console.error(`  - ${e}`);
  process.exit(1);
}
console.warn(
  `SEO output check passed: ${indexableRoutes.size} indexable + ${noindexRoutes.size} noindex pages in ${DIST}/${indexable ? '' : ' (non-indexable deployment)'}.`,
);
