const PALETTES = [
  'slate|gray|zinc|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald',
  'teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose',
].join('|');

// Matched whatever comes before the palette name, so no utility prefix or side variant is missed.
export const DEFAULT_COLOR = new RegExp(String.raw`\b(?:${PALETTES})-(?:50|[1-9]00|950)\b`);
