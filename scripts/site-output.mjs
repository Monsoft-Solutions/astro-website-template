/** What the deploy scripts read from a build and from the live site. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { BUILD_OUTPUT_DIRECTORY } from './build-output.mjs';

export const DIST = process.env.SEO_DIST_DIRECTORY ?? BUILD_OUTPUT_DIRECTORY;

export const built = (file) => readFileSync(join(DIST, file), 'utf8');

const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

/** Every page URL the built sitemap lists. */
export function sitemapUrls() {
  return locations(built('sitemap-index.xml')).flatMap((sitemap) =>
    locations(built(new URL(sitemap).pathname.slice(1))),
  );
}

export const htmlFileFor = (url) =>
  `${decodeURIComponent(new URL(url).pathname).slice(1)}index.html`;

export const robotsMeta = (html) => /<meta name="robots" content="([^"]*)"/.exec(html)?.[1];

export async function fetchWithRetry(url, options = {}, { attempts = 3, delayMs = 3000 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000), ...options });
      if ((response.status < 500 && response.status !== 429) || attempt === attempts) {
        return response;
      }
    } catch (error) {
      if (attempt === attempts) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}
