import type { SitemapItem } from '@astrojs/sitemap';

interface GraphNode {
  '@id'?: string;
  dateModified?: string;
  datePublished?: string;
}

/** The date an editor set on the page, as its own WebPage JSON-LD states it. */
function pageDate(html: string): string | undefined {
  const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!json) return undefined;
  const graph = (JSON.parse(json) as { '@graph'?: GraphNode[] })['@graph'] ?? [];
  const page = graph.find((node) => node['@id']?.endsWith('/#webpage'));
  return page?.dateModified ?? page?.datePublished;
}

/**
 * Completes a sitemap entry from the page's own HTML, so the sitemap can't disagree
 * with the head. Returns undefined for a page that asks not to be indexed.
 */
export function sitemapEntry(item: SitemapItem, html: string): SitemapItem | undefined {
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) return undefined;
  const lastmod = pageDate(html);
  const links = html
    .matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)
    .map(([, lang = '', url = '']) => ({ lang, url }))
    .toArray();
  return { ...item, ...(lastmod && { lastmod }), ...(links.length > 0 && { links }) };
}
