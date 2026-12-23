import { isDefaultLocale, locales } from '@i18n/index';
import { withSecurityHeaders } from '@utils/security-headers';
import { defineMiddleware } from 'astro/middleware';

const nonDefaultLocales = new Set<string>(locales.filter((l) => !isDefaultLocale(l)));

export const onRequest = defineMiddleware(async (context, next) => {
  try {
    return withSecurityHeaders(await next(), context.url.pathname);
  } catch (error) {
    /** Let OG image generation failures (and similar) surface during build. */
    if (context.url.pathname.startsWith('/og/')) {
      throw error;
    }
    console.error('[middleware]', error);

    /** Preserve the locale prefix when rewriting to /500/ so visitors stay in their locale. */
    const firstSeg = context.url.pathname.split('/').find(Boolean) ?? '';
    const localePrefix = nonDefaultLocales.has(firstSeg) ? `/${firstSeg}` : '';
    const res = await context.rewrite(new URL(`${localePrefix}/500/`, context.url));
    return withSecurityHeaders(
      new Response(res.body, { status: 500, statusText: res.statusText, headers: res.headers }),
    );
  }
});
