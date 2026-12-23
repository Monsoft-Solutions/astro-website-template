import { parseEnv } from 'node:util';

/** Server secrets typed in `env.schema` (`astro.config.mjs`). Add new ones here. */
export const serverSecretNames = [
  'RESEND_API_KEY',
  'CONTACT_TO_EMAIL',
  'CONTACT_FROM_EMAIL',
  'CONTACT_FROM_NAME',
  'TURNSTILE_SECRET_KEY',
] as const;

/**
 * Names `cloudflare.config.ts` declares, from the files the local Worker takes values from:
 * `.dev.vars`, or without one `.env` then `.env.local`. The `.env` files also hold build-time
 * variables, so only server secrets count there.
 */
export function localSecretNames(read: (file: string) => string | undefined): string[] {
  const devVars = read('.dev.vars');
  const values =
    devVars === undefined
      ? { ...parseEnv(read('.env') ?? ''), ...parseEnv(read('.env.local') ?? '') }
      : parseEnv(devVars);
  const known = new Set<string>(serverSecretNames);

  return Object.entries(values)
    .filter(([name, value]) => Boolean(value) && (devVars !== undefined || known.has(name)))
    .map(([name]) => name);
}
