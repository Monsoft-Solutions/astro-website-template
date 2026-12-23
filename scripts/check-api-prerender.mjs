#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const API_DIR = 'src/pages/api';
const REQUIRED = /export\s+const\s+prerender\s*=\s*false/;

if (!existsSync(API_DIR)) {
  process.exit(0);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|js|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

const files = walk(API_DIR);
const offenders = files.filter((f) => !REQUIRED.test(readFileSync(f, 'utf8')));

if (offenders.length > 0) {
  console.error('API routes missing `export const prerender = false`:');
  for (const f of offenders) console.error(`  - ${f}`);
  console.error('\nSee .claude/rules/conventions.md.');
  process.exit(1);
}

console.log(`OK — ${files.length} API route(s) declare prerender = false.`);
