import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

const ORIGIN = 'https://example.com';
const organization = { '@type': 'Dentist', '@id': `${ORIGIN}/#organization`, name: 'Site' };

interface Page {
  date?: string;
  nodes?: object[];
  /** HTML under the title. */
  body?: string;
  noindex?: boolean;
  /** Paths of the page's versions by language. */
  hreflang?: Record<string, string>;
}

/** The smallest page the gate accepts. */
function html(
  route: string,
  { date, nodes = [], body = '', noindex, hreflang = {} }: Page,
): string {
  const url = ORIGIN + encodeURI(route);
  const webPage = { '@type': 'WebPage', '@id': `${url}#webpage`, url, dateModified: date };
  const graph = [organization, { '@type': 'WebSite', name: 'Site' }, webPage, ...nodes];
  const text = { title: `Page ${route}`, description: 'About', image: 'https://cdn.test/a.png' };
  const og = { ...text, type: 'website', url, 'image:alt': 'Site', locale: 'en_US' };
  return [
    `<html lang="en"><title>${text.title}</title><link rel="canonical" href="${url}">`,
    `<meta name="robots" content="${noindex ? 'noindex' : 'index, follow'}"><meta name="description" content="About">`,
    ...Object.entries(hreflang).map(
      ([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${ORIGIN}${path}">`,
    ),
    ...Object.entries(og).map(([key, value]) => `<meta property="og:${key}" content="${value}">`),
    ...Object.entries({ ...text, card: 'summary' }).map(
      ([key, value]) => `<meta name="twitter:${key}" content="${value}">`,
    ),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`,
    `<h1>Page</h1>${body}</html>`,
  ].join('');
}

const directories: string[] = [];

/** Writes a four-page site, with `pages` over its defaults, and returns what the gate says. */
function check(pages: Record<string, Page> = {}): string {
  const dist = mkdtempSync(path.join(tmpdir(), 'check-seo-'));
  directories.push(dist);
  const site: Record<string, Page> = { '/': {}, '/a/': {}, '/b/': {}, '/c/': {}, ...pages };
  for (const [route, page] of Object.entries(site)) {
    mkdirSync(path.join(dist, route), { recursive: true });
    writeFileSync(path.join(dist, route, 'index.html'), html(route, page));
  }
  const entries = Object.entries(site)
    .filter(([, { noindex }]) => !noindex)
    .map(
      ([route, { date }]) =>
        `<url><loc>${ORIGIN}${encodeURI(route)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`,
    );
  writeFileSync(path.join(dist, 'sitemap-0.xml'), entries.join(''));
  writeFileSync(path.join(dist, 'robots.txt'), `Sitemap: ${ORIGIN}/sitemap-index.xml`);
  writeFileSync(path.join(dist, 'llms.txt'), '# Site');

  const { stderr } = spawnSync(process.execPath, ['scripts/check-seo-output.mjs'], {
    env: { ...process.env, SEO_DIST_DIRECTORY: dist },
    encoding: 'utf8',
  });
  return stderr;
}

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true });
});

const review = (itemReviewed: object) =>
  check({ '/a/': { nodes: [{ '@type': 'Review', itemReviewed }] } });

const passed = 'SEO output check passed';
const today = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;

describe('links and ids', () => {
  it('finds a link to a place the page does not have', () => {
    const body = '<a href="/b/#form">A</a><a href="#here">B</a><p id="here"></p>';
    expect(check({ '/a/': { body }, '/b/': { body: '<form id="form"></form>' } })).toContain(
      passed,
    );
    const broken = check({ '/a/': { body: '<a href="/b/#form/">A</a><a href="#gone">B</a>' } });
    expect(broken).toContain('missing place on the page: /b/#form/');
    expect(broken).toContain('missing place on the page: #gone');
  });

  it('refuses an id used twice', () => {
    expect(check({ '/a/': { body: '<p id="x"></p><p id="x"></p>' } })).toContain('id "x" is used');
  });

  it('accepts addresses in any script', () => {
    const body = '<a href="/tag/整備/">整備</a>';
    expect(check({ '/tag/整備/': {}, '/a/': { body } })).toContain(passed);
  });

  it('refuses hreflang to a page that search engines may not show', () => {
    const hreflang = { en: '/a/', es: '/b/' };
    expect(check({ '/a/': { hreflang }, '/b/': { noindex: true } })).toContain(
      'hreflang es points at a noindex page: /b/',
    );
  });
});

describe('sitemap lastmod', () => {
  it('accepts edit dates, today included', () => {
    expect(check()).toContain(passed);
    const edited = '2026-01-02T15:30:00.000Z';
    expect(check({ '/a/': { date: today }, '/b/': { date: edited } })).toContain(passed);
  });

  it('refuses the build time, even when it differs on every page', () => {
    const now = Date.now();
    const at = (ms: number) => new Date(now - ms).toISOString();
    const output = check({ '/a/': { date: at(900) }, '/b/': { date: at(850) } });
    expect(output).toContain('is the build time, not an edit date: /a/');
    expect(output).toContain('is the build time, not an edit date: /b/');
  });

  it('refuses one day on most pages', () => {
    const date = today;
    const output = check({ '/': { date }, '/a/': { date }, '/b/': { date } });
    expect(output).toContain('3 of 4 pages have lastmod');
  });
});

describe('ratings', () => {
  const aggregateRating = { '@type': 'AggregateRating', ratingValue: 5, ratingCount: 2 };
  const rate = (type: string) =>
    check({
      '/a/': {
        nodes: [{ '@type': type, '@id': `${ORIGIN}/a/#item`, name: 'Item', aggregateRating }],
      },
    });

  it('accepts a rated product', () => {
    expect(rate('Product')).toContain(passed);
  });

  it.each(['Dentist', 'LocalBusiness', 'Service'])('refuses a rated %s', (type) => {
    expect(rate(type)).toContain(`rates a ${type}`);
  });

  it('refuses a review that names the business, inline or by id', () => {
    expect(review({ '@id': organization['@id'] })).toContain('rates a Dentist');
    expect(review({ '@type': 'Hotel', name: 'Item' })).toContain('rates a Hotel');
  });
});
