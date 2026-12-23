import { existsSync } from 'node:fs';
import { copyFile } from 'node:fs/promises';

import { isDefaultLocale, locales } from '@i18n/config';
import type { AstroIntegration } from 'astro';

/**
 * Cloudflare answers a missing URL with the nearest `404.html` up the tree, but
 * Astro writes a locale's 404 as `<locale>/404/index.html`, which that lookup
 * never finds. The copy gives `/<locale>/…` its own language.
 */
export default function localeErrorPages(): AstroIntegration {
  return {
    name: 'template:locale-error-pages',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        for (const locale of locales) {
          if (isDefaultLocale(locale)) continue;
          const built = new URL(`${locale}/404/index.html`, dir);
          if (!existsSync(built)) continue;
          await copyFile(built, new URL(`${locale}/404.html`, dir));
          logger.info(`Wrote ${locale}/404.html`);
        }
      },
    },
  };
}
