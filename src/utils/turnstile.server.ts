import { siteData } from '@data/site-data';
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { env } from 'cloudflare:workers';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verify a Cloudflare Turnstile token. The site key renders the widget, the secret
 * verifies its token. A half-configured production site accepts posts rather than lose
 * every lead (`check:launch` stops that deploy). Previews are public and unwatched: a
 * Worker Preview needs both keys, and so does any noindex build that has the secret.
 */
export async function verifyTurnstile(
  token: FormDataEntryValue | null,
  remoteIp?: string | null,
): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY || !PUBLIC_TURNSTILE_SITE_KEY) {
    return !env.PREVIEW_DEPLOYMENT && (siteData.indexable || !TURNSTILE_SECRET_KEY);
  }
  if (!token || typeof token !== 'string') return false;

  const body = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: token });
  if (remoteIp) body.set('remoteip', remoteIp);

  const response = await fetch(VERIFY_URL, { method: 'POST', body });
  if (!response.ok) return false;
  const result: unknown = await response.json();
  return (
    typeof result === 'object' && result !== null && 'success' in result && result.success === true
  );
}
