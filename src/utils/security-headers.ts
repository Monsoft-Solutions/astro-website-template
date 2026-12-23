import { isDefaultLocale, locales } from '@i18n/config';
import { isEnabled } from '@utils/features';

type CspDirective =
  'script-src' | 'style-src' | 'font-src' | 'img-src' | 'connect-src' | 'frame-src';

/**
 * Per-site CSP allow-list additions. Edit this object when a site adds a
 * third-party script, font, image CDN, embed, or API — never edit the base
 * policy below. Values are merged into the matching directive.
 */
export const cspExtraSources: Readonly<Record<CspDirective, readonly string[]>> = {
  'script-src': [],
  'style-src': [],
  'font-src': [],
  'img-src': [],
  'connect-src': [],
  'frame-src': [],
};

/** Pagefind runs WebAssembly. Only the search pages and its worker may compile it. */
const wasmPaths: readonly string[] = isEnabled('search')
  ? [
      ...locales.map((locale) => (isDefaultLocale(locale) ? '' : `/${locale}`) + '/search/'),
      // A worker is governed by the CSP of its own script response, not the page's.
      '/pagefind/pagefind-worker.js',
    ]
  : [];

/** Pagefind names these by content hash. Its scripts and wasm keep fixed names. */
const hashedPagefindPaths: readonly string[] = isEnabled('search')
  ? ['/pagefind/index/*', '/pagefind/fragment/*', '/pagefind/filter/*', '/pagefind/*.pf_meta']
  : [];

const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

const baseCsp: Readonly<Record<string, readonly string[]>> = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", 'https://www.googletagmanager.com', TURNSTILE_ORIGIN],
  'style-src': ["'self'", "'unsafe-inline'"],
  'font-src': ["'self'"],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    'https://*.google-analytics.com',
    'https://www.googletagmanager.com',
  ],
  'connect-src': [
    "'self'",
    // Analytics also reports to regional hosts and to google.com itself.
    'https://*.google-analytics.com',
    'https://*.google.com',
    'https://www.googletagmanager.com',
    TURNSTILE_ORIGIN,
  ],
  'frame-src': ["'self'", TURNSTILE_ORIGIN],
  'frame-ancestors': ["'self'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'object-src': ["'none'"],
};

function buildCsp(scriptSources: readonly string[] = []): string {
  return Object.entries(baseCsp)
    .map(([directive, sources]) => {
      const extra = [
        ...((cspExtraSources as Readonly<Record<string, readonly string[]>>)[directive] ?? []),
        ...(directive === 'script-src' ? scriptSources : []),
      ];
      return [directive, ...new Set([...sources, ...extra])].join(' ');
    })
    .join('; ');
}

/**
 * Baseline security headers for every HTTP response. Single source of truth for
 * both the middleware (Worker-rendered responses) and the build-time `_headers`
 * file (static assets served by Cloudflare without invoking the Worker).
 */
export const securityHeaders: Readonly<Record<string, string>> = {
  // This host only: `includeSubDomains` and `preload` lock out a subdomain without HTTPS for as
  // long as browsers remember them. See `reference/launch-checklist.md` before adding either.
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': buildCsp(),
};

const wasmCsp = buildCsp(["'wasm-unsafe-eval'"]);

/** `securityHeaders`, with the CSP widened for the paths that run WebAssembly. */
export function securityHeadersFor(pathname: string): Readonly<Record<string, string>> {
  return wasmPaths.includes(pathname)
    ? { ...securityHeaders, 'Content-Security-Policy': wasmCsp }
    : securityHeaders;
}

/** Returns a new `Response` with the headers for `pathname` merged in (overwriting same keys). */
export function withSecurityHeaders(res: Response, pathname = '/'): Response {
  const headers = new Headers(res.headers);
  const forPath = securityHeadersFor(pathname);
  for (const [key, value] of Object.entries(forPath)) {
    headers.set(key, value);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

/**
 * Cloudflare `_headers` rules: `securityHeaders` on every static asset, the wider CSP
 * on the WebAssembly paths and long-lived caching for Pagefind's hashed files.
 */
export function renderHeadersFile(): string {
  const lines = Object.entries(securityHeaders).map(([key, value]) => `  ${key}: ${value}`);
  // Matching rules are cumulative and two CSPs both apply, so `!` drops the site-wide one first.
  const wasmRules = wasmPaths.map(
    (path) => `${path}\n  ! Content-Security-Policy\n  Content-Security-Policy: ${wasmCsp}`,
  );
  const cacheRules = hashedPagefindPaths.map(
    (path) => `${path}\n  Cache-Control: public, max-age=31536000, immutable`,
  );
  return [['/*', ...lines].join('\n'), ...wasmRules, ...cacheRules].join('\n\n');
}
