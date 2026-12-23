import { existsSync } from 'node:fs';

import { siteData } from '@data/site-data';
import {
  entryPath,
  formatDate,
  getEntryLocaleAlternates,
  getLocalizedPath,
  localeOgPath,
  resolveLocaleAlternates,
  resolveSiteForLocale,
  stripLocalePrefix,
} from '@utils/i18n';
import type { CollectionEntry } from 'astro:content';
import { describe, expect, it, vi } from 'vitest';

import { en, es } from './locales';

const posts = vi.hoisted(() => [
  { id: 'hello', data: {} },
  { id: 'hello-es', data: { locale: 'es', slug: 'hola', translationOf: { id: 'hello' } } },
  { id: 'other', data: {} },
  { id: 'other-es', data: { locale: 'es', draft: true, translationOf: { id: 'other' } } },
  { id: 'third', data: {} },
  { id: 'third-es', data: { locale: 'es', noindex: true, translationOf: { id: 'third' } } },
  { id: 'fourth', data: {} },
  {
    id: 'fourth-es',
    data: {
      locale: 'es',
      canonicalUrl: 'https://example.org/original/',
      translationOf: { id: 'fourth' },
    },
  },
]);

vi.mock('astro:content', () => ({ getCollection: () => Promise.resolve(posts) }));

const post = (id: string) => posts.find((p) => p.id === id) as unknown as CollectionEntry<'blog'>;

describe('localized URLs', () => {
  it('prefixes only non-default locales', () => {
    expect(getLocalizedPath('/about/', en)).toBe('/about/');
    expect(getLocalizedPath('/about/', es)).toBe('/es/about/');
    expect(localeOgPath(en, 'faq')).toBe('/og/faq.png');
    expect(localeOgPath(es, 'faq')).toBe('/og/es/faq.png');
  });

  it('leaves a query and a fragment as they are', () => {
    expect(getLocalizedPath('/contact/#contact-form', en)).toBe('/contact/#contact-form');
    expect(getLocalizedPath('/contact/?topic=quick', es)).toBe('/es/contact/?topic=quick');
    expect(getLocalizedPath('/contact/?a=b#c', es)).toBe('/es/contact/?a=b#c');
  });

  it('strips the prefix without touching look-alike paths', () => {
    expect(stripLocalePrefix('/es/about/')).toBe('/about/');
    expect(stripLocalePrefix('/es/')).toBe('/');
    expect(stripLocalePrefix('/essentials/')).toBe('/essentials/');
  });

  it('builds entry URLs from the entry locale and its slug override', () => {
    expect(entryPath('blog', post('hello'))).toBe('/blog/hello/');
    expect(entryPath('blog', post('hello-es'))).toBe('/es/blog/hola/');
  });
});

describe('language alternates', () => {
  it('links translations in both directions', async () => {
    const expected = [
      { locale: 'en', path: '/blog/hello/' },
      { locale: 'es', path: '/es/blog/hola/' },
    ];
    await expect(getEntryLocaleAlternates('blog', post('hello'))).resolves.toEqual(expected);
    await expect(getEntryLocaleAlternates('blog', post('hello-es'))).resolves.toEqual(
      expect.arrayContaining(expected),
    );
  });

  it('never points at a draft translation', async () => {
    await expect(getEntryLocaleAlternates('blog', post('other'))).resolves.toEqual([
      { locale: 'en', path: '/blog/other/' },
    ]);
  });

  it.each(['third', 'fourth'])(
    'keeps a noindex or republished translation out of hreflang: %s',
    async (id) => {
      await expect(getEntryLocaleAlternates('blog', post(id))).resolves.toEqual([
        { locale: 'en', path: `/blog/${id}/` },
        { locale: 'es', path: `/es/blog/${id}/`, unlisted: true },
      ]);
    },
  );

  const hasSpanishPages = existsSync('src/pages/es/about.astro');

  it.skipIf(!hasSpanishPages)('claims every locale that has a route file', () => {
    const alternates = resolveLocaleAlternates({
      currentLocale: es,
      pathname: '/es/about/',
      routePattern: '/es/about',
    });
    expect(alternates.map((a) => a.path)).toEqual(['/about/', '/es/about/']);
  });

  it('claims only the current locale for dynamic routes', () => {
    const alternates = resolveLocaleAlternates({
      currentLocale: es,
      pathname: '/es/blog/tags/astro/',
      routePattern: '/es/blog/tags/[tag]',
    });
    expect(alternates).toEqual([{ locale: 'es', path: '/es/blog/tags/astro/' }]);
  });
});

describe('resolveSiteForLocale', () => {
  it('overlays localized copy and keeps the entity fields', () => {
    const localized = resolveSiteForLocale(es);
    expect(localized.description).toBe(siteData.i18n?.[es]?.description ?? siteData.description);
    expect(localized.name).toBe(siteData.name);
    expect(localized.language).toBe('es');
  });
});

describe('formatDate', () => {
  it('keeps a frontmatter date on its own day west of UTC', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');
    const date = new Date('2026-12-15');
    expect(formatDate(date, en)).toBe('December 15, 2026');
    expect(formatDate(date, es)).toBe('15 de diciembre de 2026');
    vi.unstubAllEnvs();
  });
});
