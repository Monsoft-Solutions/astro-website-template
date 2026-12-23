/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Loads the site's Astro config, so `astro:*` virtual modules and path aliases resolve.
export default getViteConfig(
  {
    test: {
      include: ['tests/unit/**/*.test.ts'],
      setupFiles: ['tests/unit/setup.ts'],
      environment: 'node',
    },
  },
  { configFile: './tests/unit/astro.config.mjs' },
);
