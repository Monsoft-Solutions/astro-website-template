import { localSecretNames } from '@data/local-secrets';
import { describe, expect, it } from 'vitest';

const declared = (files: Record<string, string>) =>
  localSecretNames((file) => files[file]).toSorted((a, b) => a.localeCompare(b));

describe('localSecretNames', () => {
  it('declares every filled .dev.vars entry and then ignores the .env files', () => {
    expect(
      declared({
        '.dev.vars': 'RESEND_API_KEY=a\nEXTRA=b\nCONTACT_FROM_NAME=\n',
        '.env': 'TURNSTILE_SECRET_KEY=c',
      }),
    ).toEqual(['EXTRA', 'RESEND_API_KEY']);
  });

  it('falls back to the server secrets in .env and .env.local', () => {
    expect(
      declared({
        '.env': 'RESEND_API_KEY=a\nPUBLIC_GA_MEASUREMENT_ID=G-1\nCONTACT_FROM_NAME=Name\n',
        '.env.local': 'TURNSTILE_SECRET_KEY=b\nOTHER_TOKEN=c\nCONTACT_FROM_NAME=\n',
      }),
    ).toEqual(['RESEND_API_KEY', 'TURNSTILE_SECRET_KEY']);
  });

  it('declares nothing without any file', () => {
    expect(declared({})).toEqual([]);
  });
});
