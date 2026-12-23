import { defaultLocale } from '@i18n/index';
import { buildBlogFeed } from '@utils/rss';
import type { APIContext } from 'astro';

export function GET(context: APIContext): Promise<Response> {
  return buildBlogFeed(defaultLocale, context.site);
}
