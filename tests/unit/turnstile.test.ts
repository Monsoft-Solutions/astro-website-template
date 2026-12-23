import { afterEach, describe, expect, it, vi } from 'vitest';

interface Setup {
  secret?: string;
  siteKey?: string;
  indexable?: boolean;
  preview?: boolean;
}

async function load({ secret, siteKey, indexable = true, preview }: Setup) {
  vi.resetModules();
  vi.doMock('astro:env/server', () => ({ TURNSTILE_SECRET_KEY: secret }));
  vi.doMock('astro:env/client', () => ({ PUBLIC_TURNSTILE_SITE_KEY: siteKey }));
  vi.doMock('cloudflare:workers', () => ({
    env: preview ? { PREVIEW_DEPLOYMENT: 'true' } : {},
  }));
  vi.doMock('@data/site-data', () => ({ siteData: { indexable } }));
  const { verifyTurnstile } = await import('@utils/turnstile.server');
  return verifyTurnstile;
}

async function accepts(setup: Setup): Promise<boolean> {
  const verifyTurnstile = await load(setup);
  return await verifyTurnstile(null);
}

afterEach(() => {
  vi.doUnmock('@data/site-data');
  vi.unstubAllGlobals();
});

describe('Turnstile without a token', () => {
  it('keeps the leads of a half-configured production site', async () => {
    expect(await accepts({})).toBe(true);
    expect(await accepts({ secret: 's' })).toBe(true);
    expect(await accepts({ siteKey: 'k' })).toBe(true);
    expect(await accepts({ secret: 's', siteKey: 'k' })).toBe(false);
  });

  it('rejects a noindex build that has the secret but no site key', async () => {
    expect(await accepts({ secret: 's', indexable: false })).toBe(false);
    expect(await accepts({ indexable: false })).toBe(true);
  });

  it('rejects every unverified post on a Worker Preview', async () => {
    expect(await accepts({ preview: true })).toBe(false);
    expect(await accepts({ preview: true, secret: 's' })).toBe(false);
    expect(await accepts({ preview: true, siteKey: 'k' })).toBe(false);
  });
});

/** Verifies a token while Cloudflare gives `response`, and returns what it was asked. */
async function verifyWith(response: Response) {
  const fetchMock = vi.fn((_url: string, _init: { body: URLSearchParams }) =>
    Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  const verifyTurnstile = await load({ secret: 's', siteKey: 'k' });
  const accepted = await verifyTurnstile('token', '203.0.113.7');
  return { accepted, sent: Object.fromEntries(fetchMock.mock.calls[0]?.[1].body ?? []) };
}

describe('Turnstile with a token', () => {
  it('asks Cloudflare about the token and the address it came from', async () => {
    const { accepted, sent } = await verifyWith(Response.json({ success: true }));
    expect(accepted).toBe(true);
    expect(sent).toEqual({ secret: 's', response: 'token', remoteip: '203.0.113.7' });
  });

  it('accepts nothing but a clear yes', async () => {
    const refused = [
      Response.json({ success: false }),
      Response.json({ success: 'true' }),
      Response.json(null),
      Response.json({ success: true }, { status: 500 }),
    ];
    for (const response of refused) {
      const { accepted } = await verifyWith(response);
      expect(accepted).toBe(false);
    }
  });
});
