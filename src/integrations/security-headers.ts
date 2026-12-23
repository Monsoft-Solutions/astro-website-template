import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

import { renderHeadersFile } from '@utils/security-headers';
import type { AstroIntegration } from 'astro';

const MARKER = '# security-headers (generated from src/utils/security-headers.ts)';

/**
 * Cloudflare serves prerendered pages straight from the asset store, so the
 * middleware never sees them. This writes the same headers into the asset
 * `_headers` file, prepending to whatever the adapter already emitted
 * (immutable Cache-Control for hashed assets).
 */
export default function securityHeaders(): AstroIntegration {
  return {
    name: 'template:security-headers',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const headersUrl = new URL('_headers', dir);
        const existing = existsSync(headersUrl) ? await readFile(headersUrl, 'utf8') : '';
        if (existing.includes(MARKER)) return;
        const content = [MARKER, renderHeadersFile(), existing.trim()].filter(Boolean).join('\n\n');
        await writeFile(headersUrl, `${content}\n`);
        logger.info(`Wrote security headers to ${headersUrl.pathname}`);
      },
    },
  };
}
