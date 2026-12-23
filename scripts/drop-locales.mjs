/**
 * Leaves the site with its default language only, so CI can prove a one-language site passes:
 * the "Drop a locale" steps of `i18n-add-locale.md`. Rewrites and deletes files: for a
 * throwaway checkout only. A site that ships one language already is left as it is.
 */
import { existsSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const config = readFileSync('src/i18n/config.ts', 'utf8');
const kept = /defaultLocale: Locale = '([^']+)'/.exec(config)?.[1];
const all = /locales = \[([^\]]*)\]/.exec(config)?.[1];
if (!kept || !all) throw new Error('cannot read the locales from src/i18n/config.ts');
const dropped = [...all.matchAll(/'([^']+)'/g)]
  .map(([, locale]) => locale)
  .filter((l) => l !== kept);

/** The other catalogs are merged over the English one, so it stays even without English pages. */
const base = 'en';

if (dropped.length === 0) {
  console.log(`Nothing to drop: the site only has '${kept}'.`);
  process.exit();
}

function edit(file, pattern, replacement) {
  const source = readFileSync(file, 'utf8');
  const changed = source.replace(pattern, replacement);
  if (changed === source) throw new Error(`nothing matched ${String(pattern)} in ${file}`);
  writeFileSync(file, changed);
}

/** For what a language may lack: its overlay on the site data, or its notes. */
function editIfThere(file, pattern, replacement) {
  if (pattern.test(readFileSync(file, 'utf8'))) edit(file, pattern, replacement);
}

/** A `  <locale>: …` entry of an object written the way Prettier writes it. */
const block = (locale, indent) =>
  new RegExp(`\\n {${indent}}${locale}: (\\{[^\\n]*\\},|[[{]\\n[\\s\\S]*?\\n {${indent}}[\\]}],)`);

edit('src/i18n/config.ts', /locales = \[[^\]]*\]/, `locales = ['${kept}']`);
for (const locale of dropped) {
  edit('src/i18n/config.ts', block(locale, 2), '');
  if (locale === base) {
    edit('src/i18n/index.ts', `\n  ${base},`, '');
  } else {
    edit('src/i18n/index.ts', new RegExp(`import ${locale} from './${locale}';\\n`), '');
    edit('src/i18n/index.ts', new RegExp(`\\n  ${locale}: deepMerge.*`), '');
  }
  edit('src/data/faqs.ts', block(locale, 2), '');
  edit('src/data/pricing.ts', block(locale, 2), '');
  editIfThere('src/data/site-data.ts', block(locale, 4), '');
  if (existsSync('src/explain')) {
    editIfThere('src/explain/index.ts', new RegExp(`import ${locale} from './${locale}';\\n`), '');
    editIfThere('src/explain/index.ts', new RegExp(`\\n  ${locale}: ${locale}\\(.*`), '');
    for (const file of globSync(`src/explain/{,notes/*.}${locale}.ts`)) rmSync(file);
  }
  for (const path of [
    ...(locale === base ? [] : [`src/i18n/${locale}.ts`]),
    `src/pages/${locale}`,
    ...globSync(`src/features/*/pages/${locale}`),
    ...globSync(`src/data/**/*-${locale}.mdx`),
  ]) {
    rmSync(path, { recursive: true });
  }
}
// Prettier's shape for an overlay left with no locale, which lint rejects.
const overlays = readFileSync('src/data/site-data.ts', 'utf8');
writeFileSync('src/data/site-data.ts', overlays.replace(/i18n: \{\s+\}/, 'i18n: {}'));
// The helpers that merged the other catalogs over the English one are now unused.
if (kept === base) {
  edit('src/i18n/index.ts', /function isPlainObject[\s\S]*?(?=const catalogs)/, '');
  edit(
    'src/i18n/index.ts',
    /DeepPartial, (?=Locale, Translations \} from '\.\/types';\n\nexport)/,
    '',
  );
}
