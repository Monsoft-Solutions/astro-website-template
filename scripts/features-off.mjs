/**
 * Switches every optional section off in `siteData.features`, and the Explain layer with them,
 * so CI can prove the site still passes without them. Rewrites the file: for a throwaway checkout only.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'src/data/site-data.ts';
const source = readFileSync(file, 'utf8');
const features = /\n {2}features: \{[^}]*\}/;
if (!features.test(source)) throw new Error(`cannot read the features from ${file}`);
const changed = source.replace(features, (block) => block.replaceAll(': true', ': false'));
writeFileSync(file, changed.replace(/\n {2}explain: true,/, '\n  explain: false,'));
