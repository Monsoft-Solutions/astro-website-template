import { sitemapEntry } from '@utils/sitemap';
import { describe, expect, it } from 'vitest';

const item = { url: 'https://example.com/a/' };

function html(page: object, head = '') {
  const graph = { '@graph': [{ '@id': 'https://example.com/a/#webpage', ...page }] };
  return `<meta name="robots" content="index, follow">${head}<script type="application/ld+json">${JSON.stringify(graph)}</script>`;
}

function link(lang: string, url: string) {
  return `<link rel="alternate" hreflang="${lang}" href="${url}">`;
}

describe('sitemap entries', () => {
  it('take lastmod from the date on the page, or have none', () => {
    const published = { datePublished: '2026-01-02' };
    expect(sitemapEntry(item, html(published))?.lastmod).toBe('2026-01-02');
    expect(sitemapEntry(item, html({ ...published, dateModified: '2026-03-04' }))?.lastmod).toBe(
      '2026-03-04',
    );
    expect(sitemapEntry(item, html({}))).toEqual(item);
  });

  it('leave out noindex pages', () => {
    expect(sitemapEntry(item, '<meta name="robots" content="noindex, nofollow">')).toBeUndefined();
  });

  it('copy the hreflang links of the page', () => {
    const head = link('en', item.url) + link('es', 'https://example.com/es/a/');
    expect(sitemapEntry(item, html({}, head))?.links).toEqual([
      { lang: 'en', url: item.url },
      { lang: 'es', url: 'https://example.com/es/a/' },
    ]);
  });
});
