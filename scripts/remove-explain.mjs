/**
 * Deletes the Explain layer for good: `src/explain/`, its tests and every mention of it. A site
 * can also just keep `explain: false`. Run `pnpm lint:fix && pnpm format && pnpm verify` after it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

// The way back from this is git, so nothing uncommitted may be in it.
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) {
  console.error('Commit your changes first: `git restore .` could not bring them back after this.');
  process.exit(1);
}

/** What each file will say. Written at the end, so a pattern that no longer fits changes nothing. */
const edited = new Map();
const read = (file) => edited.get(file) ?? readFileSync(file, 'utf8');

/** A file that is gone has nothing left to remove. */
function edit(file, ...changes) {
  if (!existsSync(file)) return;
  let source = read(file);
  for (const [pattern, replacement] of changes) {
    const changed = source.replace(pattern, replacement);
    if (changed === source) throw new Error(`nothing matched ${String(pattern)} in ${file}`);
    source = changed;
  }
  edited.set(file, source);
}

/** For words and tests that a site may have rewritten already. */
function tidy(file, ...changes) {
  for (const change of changes) {
    try {
      edit(file, change);
    } catch (error) {
      console.warn(`${error.message}: check it by hand`);
    }
  }
}

for (const file of globSync('src/**/*.astro', { exclude: ['src/explain/**'] })) {
  const source = read(file);
  if (!source.includes('@explain/')) continue;
  const changed = source
    .replaceAll(/import .* from '@explain\/.*';\n/g, '')
    .replaceAll(/\n *<Explain(?:Switch|Head|Memory) \/>/g, '')
    .replaceAll(/<Explain (slot="\w+")[^>]*>([\s\S]*?)<\/Explain>/g, '<Fragment $1>$2</Fragment>')
    .replaceAll(/<Explain\b[^>]*>([\s\S]*?)<\/Explain>/g, '$1');
  edited.set(file, changed);
}

edit(
  'src/data/site-data.ts',
  [/\n {2}\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n {2}explain: boolean;/, ''],
  [/\n {2}explain: \w+,/, ''],
);
edit('src/data/launch-checks.ts', [/\n {2}if \(site\.explain\) \{[\s\S]*?\n {2}\}/, '']);
edit('src/styles/global.css', [/\/\*[^/]*\*\/\n@source not '\.\.\/explain';\n/, '']);
edit(
  'astro.config.mjs',
  [/import \{ explainFont \}.*\n/, ''],
  [/\[\.\.\.brandFonts, \.\.\.\(siteData\.explain .*?\)\]/, 'brandFonts'],
);
edit('tsconfig.json', [/,\n *"@explain\/\*": \[[^\]]*\]/, '']);
edit('eslint.config.mjs', [', @explain', '']);
edit('src/components/MobileActionBar.astro', [/\n *data-quick-actions/, '']);

tidy(
  'tests/unit/launch.test.ts',
  [/\n {4}explain: false,/, ''],
  [/\n {2}it\('rejects a site that still explains itself'[\s\S]*?\n {2}\}\);\n/, ''],
);
tidy('tests/unit/shipped-content.test.ts', [/ \.\.\.globSync\('src\/explain\/.*?'\),/, '']);
tidy(
  'tests/e2e/fixtures.ts',
  [/\n {2}\/\*\* The version of a page that explains itself.*\n.*/, ''],
  [/\n\/\/ Read by `src\/explain\/.*\n.*\n/, ''],
  [/\n {2}explain: \['example'.*/, ''],
  [/consent, explain \}/, 'consent }'],
  [/\n {4}if \(explain\) \{[\s\S]*?\n {4}\}/, ''],
  [/\n\/\*\* The first page a listing leads to[\s\S]*?\n\}\n/, ''],
);
tidy('tests/e2e/contact.spec.ts', [
  /\n *\/\/ The template opens on its notes.*\n.*\n.*example\.check\(\);/,
  '',
]);
tidy('tests/e2e/navigation.spec.ts', [/\n *\/\/ A page without the template's own switch.*/, '']);
tidy(
  'tests/e2e/accessibility.spec.ts',
  [/\ntest\.describe\('explaining itself'[\s\S]*?\n\}\);\n/, ''],
  [/firstEntry, /, ''],
);
tidy(
  'scripts/features-off.mjs',
  [/, and the Explain layer with them/, ''],
  [/changed\.replace\(.*'\)/, 'changed'],
);
tidy(
  'scripts/drop-locales.mjs',
  [/\n {2}if \(existsSync\('src\/explain'\)\) \{[\s\S]*?\n {2}\}/, ''],
  [/existsSync, /, ''],
);
tidy(
  '.github/workflows/ci.yml',
  [/, and\n *# nothing of the Explain layer may stay behind/, ''],
  [/\n *! grep -rlE 'explain-.*/, ''],
  [
    /\n {2}# A site may delete the Explain layer[\s\S]*?\n(?= {2}# A site may ship one language)/,
    '\n',
  ],
);
tidy('CLAUDE.md', [/\n- Every page explains itself: .*/, '']);
tidy(
  'README.md',
  [/ A switch in the header shows either what each area is for or an example business\./, ''],
  [/\nEvery page explains itself: .*\n/, ''],
  [/`explain: false` to hide the template's notes, then /, ''],
  [/\n├── explain\/.*/, ''],
);
const skills = '.claude/skills';
tidy(`${skills}/website-template/SKILL.md`, [/\n\|.*reference\/explain\.md.*/, '']);
tidy(`${skills}/website-template/reference/sections.md`, [/\n- `<Explain>` around .*/, '']);
tidy(`${skills}/website-template/reference/new-brand.md`, [/\n *- \*\*Explain:\*\* .*/, '']);
tidy(`${skills}/website-template/reference/launch-checklist.md`, [
  / the Explain layer is off,/,
  '',
]);
tidy(
  `${skills}/init-project/SKILL.md`,
  [/ set `explain: false`,/, ''],
  [/ The notes in `src\/explain\/`.*? if the user prefers\./, ''],
);
tidy(`${skills}/init-project/reference/templates.md`, [
  /\n *\/\/ The notes that explain the template.*\n *explain: false,/,
  '',
]);
tidy(
  `${skills}/website-template/reference/i18n-add-locale.md`,
  [/\nThe template's notes on each page .*\n/, ''],
  [/ In `src\/explain\/`, delete .*? in `index\.ts`\./, ''],
);

for (const [file, source] of edited) writeFileSync(file, source);
for (const path of [
  'src/explain',
  'tests/unit/explain.test.ts',
  'tests/e2e/explain.spec.ts',
  `${skills}/website-template/reference/explain.md`,
  'scripts/remove-explain.mjs',
]) {
  rmSync(path, { recursive: true, force: true });
}
