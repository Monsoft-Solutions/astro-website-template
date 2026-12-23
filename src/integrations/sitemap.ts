import { existsSync, readFileSync } from 'node:fs';

import sitemap from '@astrojs/sitemap';
import { siteData } from '@data/site-data';
import { sitemapEntry } from '@utils/sitemap';
import type { AstroIntegration } from 'astro';

/**
 * `@astrojs/sitemap` knows only URLs. This wraps it to leave out `noindex` pages, add
 * `lastmod` where a page has a real date (never the build time, which teaches Google to
 * ignore the field) and copy the page's hreflang set.
 */
export default function siteSitemap(): AstroIntegration {
  let outputDirectory: URL | undefined;

  const base = sitemap({
    serialize(item) {
      const page = new URL(`.${new URL(item.url).pathname}index.html`, outputDirectory);
      // On a non-indexable deployment every page is noindex and robots.txt blocks them all.
      return siteData.indexable && existsSync(page)
        ? sitemapEntry(item, readFileSync(page, 'utf8'))
        : item;
    },
  });

  return {
    ...base,
    hooks: {
      ...base.hooks,
      'astro:build:done': async (options) => {
        outputDirectory = options.dir;
        await base.hooks['astro:build:done']?.(options);
      },
    },
  };
}
