import { siteData } from '@data/site-data';
import { buildRobotsTxt } from '@utils/robots';
import type { APIRoute } from 'astro';

export const GET: APIRoute = (context) => {
  const sitemapUrl = new URL('/sitemap-index.xml', context.site).href;
  return new Response(buildRobotsTxt(siteData, sitemapUrl), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
