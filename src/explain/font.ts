import type { BrandFont } from '@data/fonts';

/** For the file names in the notes. Loaded only while `siteData.explain` is on. */
export const explainFont = {
  name: 'Atkinson Hyperlegible Mono',
  cssVariable: '--font-explain-code',
  weights: ['200 800'],
  styles: ['normal'],
  fallbacks: ['ui-monospace', 'monospace'],
  preload: false,
} as const satisfies BrandFont;
