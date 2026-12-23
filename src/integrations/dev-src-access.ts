import { fileURLToPath } from 'node:url';

import type { ViteUserConfig } from 'astro';

/**
 * The Cloudflare Vite plugin adds `cloudflare.config.ts` and every file it imports to
 * `server.fs.deny`. Some of those, `site-data.ts` first, are also modules the Worker loads,
 * so in `astro dev` every on-demand route fails. Source files are taken off the list; the
 * env and secret patterns and the config file itself stay.
 */
type Plugin = Extract<NonNullable<ViteUserConfig['plugins']>[number], { name: string }>;

export default function devSrcAccess(): Plugin {
  // Vite writes paths with forward slashes on every system.
  const source = fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/');

  return {
    name: 'template:dev-src-access',
    apply: 'serve',
    config: {
      order: 'post',
      handler(config) {
        const fs = config.server?.fs;
        if (fs?.deny) fs.deny = fs.deny.filter((pattern) => !pattern.startsWith(source));
      },
    },
  };
}
