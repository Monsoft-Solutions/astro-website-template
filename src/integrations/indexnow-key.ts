import { writeFileSync } from 'node:fs';

import type { AstroIntegration } from 'astro';

/** Writes `/<key>.txt`, which proves to IndexNow who may submit URLs. Never on a preview. */
export default function indexNowKey({
  indexNowKey: key,
  indexable,
}: {
  indexNowKey?: string;
  indexable: boolean;
}): AstroIntegration {
  return {
    name: 'template:indexnow-key',
    hooks: {
      'astro:build:done': ({ dir }) => {
        if (!key || !indexable) return;
        if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
          throw new Error('indexNowKey must be 8 to 128 letters, digits or dashes.');
        }
        writeFileSync(new URL(`${key}.txt`, dir), key);
      },
    },
  };
}
