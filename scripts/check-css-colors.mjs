#!/usr/bin/env node
// ESLint does not read stylesheets, neither .css files nor the <style> blocks of components.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DEFAULT_COLOR } from './default-colors.mjs';

const SOURCE_DIR = 'src';
const STYLE_BLOCK = /<style\b[^>]*>[\s\S]*?<\/style>/g;

if (!existsSync(SOURCE_DIR)) {
  process.exit(0);
}

const files = readdirSync(SOURCE_DIR, { recursive: true })
  .filter((file) => /\.(astro|css)$/.test(file))
  .map((file) => join(SOURCE_DIR, file));

const offenders = files.flatMap((file) => {
  const source = readFileSync(file, 'utf8');
  const blocks = file.endsWith('.css')
    ? [{ 0: source, index: 0 }]
    : [...source.matchAll(STYLE_BLOCK)];
  return blocks.flatMap(({ 0: css, index }) => {
    const firstLine = source.slice(0, index).split('\n').length;
    return css.split('\n').flatMap((line, offset) => {
      const color = DEFAULT_COLOR.exec(line)?.[0];
      return color ? [`${file}:${firstLine + offset} ${color}`] : [];
    });
  });
});

if (offenders.length > 0) {
  console.error('Default Tailwind colors in stylesheets:');
  for (const offender of offenders) console.error(`  - ${offender}`);
  console.error('\nUse the design tokens. See .claude/rules/styling.md.');
  process.exit(1);
}

console.log(`OK — no default Tailwind colors in ${files.length} stylesheet source(s).`);
