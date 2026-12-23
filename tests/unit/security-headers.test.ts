import type { APIContext } from 'astro';
import { describe, expect, it, vi } from 'vitest';

/** Loads the module, which reads the flag once, as a site with search switched on or off. */
async function load(search: boolean) {
  vi.resetModules();
  const { siteData } = await import('@data/site-data');
  siteData.features.search = search;
  return await import('@utils/security-headers');
}

const { renderHeadersFile, securityHeaders, securityHeadersFor, withSecurityHeaders } =
  await load(true);

const csp = new Map(
  (securityHeaders['Content-Security-Policy'] ?? '').split('; ').map((directive) => {
    const [name = '', ...sources] = directive.split(' ');
    return [name, sources];
  }),
);

describe('security headers', () => {
  it('keeps the CSP locked down while allowing the Turnstile widget', () => {
    expect(csp.get('default-src')).toEqual(["'self'"]);
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('form-action')).toEqual(["'self'"]);
    expect(csp.get('script-src')).toContain('https://challenges.cloudflare.com');
    expect(csp.get('frame-src')).toContain('https://challenges.cloudflare.com');
  });

  it('allows no third-party image host beyond analytics and sends no obsolete policy', () => {
    expect(csp.get('img-src')).toEqual([
      "'self'",
      'data:',
      'blob:',
      'https://*.google-analytics.com',
      'https://www.googletagmanager.com',
    ]);
    expect(securityHeaders['Permissions-Policy']).not.toContain('interest-cohort');
  });

  it('lets Analytics report to its regional hosts', () => {
    // https://developers.google.com/tag-platform/security/guides/csp
    expect(csp.get('connect-src')).toEqual(
      expect.arrayContaining(['https://*.google-analytics.com', 'https://*.google.com']),
    );
  });

  it('promises HTTPS for its own host only', () => {
    expect(securityHeaders['Strict-Transport-Security']).toBe('max-age=31536000');
  });

  it('allows WebAssembly only on the search pages and the Pagefind worker', () => {
    for (const path of ['/search/', '/es/search/', '/pagefind/pagefind-worker.js']) {
      expect(securityHeadersFor(path)['Content-Security-Policy']).toContain("'wasm-unsafe-eval'");
    }
    for (const path of ['/', '/blog/', '/pagefind/pagefind.js']) {
      expect(securityHeadersFor(path)['Content-Security-Policy']).not.toContain('wasm');
    }
  });

  it('adds the headers to a response without losing its status or own headers', async () => {
    const response = withSecurityHeaders(
      new Response('body', {
        status: 404,
        headers: { 'X-Custom': '1', 'X-Frame-Options': 'DENY' },
      }),
    );
    expect(response.status).toBe(404);
    expect(response.headers.get('X-Custom')).toBe('1');
    expect(response.headers.get('X-Frame-Options')).toBe(securityHeaders['X-Frame-Options']);
    await expect(response.text()).resolves.toBe('body');
  });

  it('gives a response the CSP of the requested path', async () => {
    const { onRequest } = await import('src/middleware');
    const policy = async (path: string) => {
      const context = { url: new URL(path, 'https://example.com') } as APIContext;
      const response = await onRequest(context, () => Promise.resolve(new Response()));
      return response?.headers.get('Content-Security-Policy');
    };
    expect(await policy('/search/')).toContain("'wasm-unsafe-eval'");
    expect(await policy('/about/')).toBe(securityHeaders['Content-Security-Policy']);
  });

  it('answers a crash with the error page of the language and status 500', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined);
    const { onRequest } = await import('src/middleware');
    const rewrite = vi.fn(() => Promise.resolve(new Response('sorry', { status: 200 })));
    const url = new URL('/es/contact/', 'https://example.com');
    const context = { url, rewrite } as unknown as APIContext;
    const response = await onRequest(context, () => Promise.reject(new Error('broken')));
    expect(response?.status).toBe(500);
    expect(rewrite).toHaveBeenCalledWith(new URL('/es/500/', url));
    log.mockRestore();
  });

  it('replaces, not appends to, the site-wide CSP in the _headers file', () => {
    const rules = renderHeadersFile().split('\n\n');
    expect(rules).toContain(
      `/search/\n  ! Content-Security-Policy\n  Content-Security-Policy: ${securityHeadersFor('/search/')['Content-Security-Policy'] ?? ''}`,
    );
  });

  it('caches only the content-hashed Pagefind files for good', () => {
    const cached = renderHeadersFile()
      .split('\n\n')
      .filter((rule) => rule.includes('immutable'))
      .map((rule) => rule.split('\n', 1)[0]);
    expect(cached).toEqual([
      '/pagefind/index/*',
      '/pagefind/fragment/*',
      '/pagefind/filter/*',
      '/pagefind/*.pf_meta',
    ]);
  });

  it('writes the same headers to the static-asset _headers file', () => {
    const lines = renderHeadersFile().split('\n');
    expect(lines[0]).toBe('/*');
    for (const [name, value] of Object.entries(securityHeaders)) {
      expect(lines).toContain(`  ${name}: ${value}`);
    }
  });

  it('adds nothing for search on a site without it', async () => {
    const withoutSearch = await load(false);
    expect(withoutSearch.securityHeadersFor('/search/')).toEqual(securityHeaders);
    expect(withoutSearch.renderHeadersFile()).not.toMatch(/wasm|pagefind/);
  });
});
