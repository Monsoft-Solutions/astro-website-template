#!/usr/bin/env node
// PreToolUse guard for Edit and Write: exit code 2 blocks the call. Only what lint and
// `pnpm verify` cannot catch, or must never reach the disk, belongs here.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8')).tool_input ?? {};
const path = String(input.file_path ?? '').replaceAll('\\', '/');
// Lowercased: on a case-insensitive disk, `.ENV` is the same file as `.env`.
const name = path.slice(path.lastIndexOf('/') + 1).toLowerCase();
const text = String(input.content ?? input.new_string ?? '');

function block(reason) {
  console.error(reason);
  process.exit(2);
}

if (/^tailwind\.config\.[cm]?[jt]s$/.test(name)) {
  block(
    'Blocked: this template has no tailwind.config. The theme is the @theme block in src/styles/global.css.',
  );
}

if (/^\.(env|dev\.vars)(\..+)?$/.test(name) && !name.endsWith('.example')) {
  block(`Blocked: ${name} holds secrets. Tell the user which variables to set in it.`);
}

if (
  /\/src\/.*\.astro$/.test(path) &&
  !path.endsWith('/src/components/JsonLd.astro') &&
  /<script\b[^>]*\btype=\{?["'`]application\/ld\+json/.test(text)
) {
  block(
    "Blocked: don't hand-write JSON-LD. Use the builders in @utils/jsonld and pass them to BaseLayout (extraSchemas or webPageOverride).",
  );
}
