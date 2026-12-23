import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { placeholders } from '@data/placeholders';
import { siteData } from '@data/site-data';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// CI runs both on every site, also on one with nothing left to drop or switch off. The test
// rewrites the site's own source, so only the template's is known to take it.
describe.skipIf(siteData.name !== placeholders.name)('the scripts CI rewrites a site with', () => {
  const copy = { directory: '' };
  beforeEach(() => {
    copy.directory = mkdtempSync(path.join(tmpdir(), 'throwaway-scripts-'));
    cpSync('src', path.join(copy.directory, 'src'), { recursive: true });
  });
  afterEach(() => {
    rmSync(copy.directory, { recursive: true, force: true });
  });

  const run = (script: string) =>
    execFileSync(process.execPath, [path.resolve('scripts', script)], {
      cwd: copy.directory,
      encoding: 'utf8',
    });
  const read = (file: string) => readFileSync(path.join(copy.directory, file), 'utf8');

  it('drops the other languages, and accepts a site with one', () => {
    run('drop-locales.mjs');
    expect(read('src/i18n/config.ts')).toMatch(/locales = \['[\w-]+'\] as const/);
    expect(run('drop-locales.mjs')).toContain('Nothing to drop');
  });

  it.skipIf(!existsSync('src/i18n/es.ts'))(
    'drops English pages but keeps the catalog the others are merged over',
    () => {
      const config = read('src/i18n/config.ts');
      writeFileSync(
        path.join(copy.directory, 'src/i18n/config.ts'),
        config.replace("defaultLocale: Locale = 'en'", "defaultLocale: Locale = 'es'"),
      );
      mkdirSync(path.join(copy.directory, 'src/pages/en'));
      run('drop-locales.mjs');
      expect(read('src/i18n/config.ts')).toContain("locales = ['es'] as const");
      expect(read('src/i18n/index.ts')).toMatch(
        /= \{\n {2}es: deepMerge<Translations>\(en, es\),\n\}/,
      );
      expect(read('src/i18n/en.ts')).not.toBe('');
    },
  );

  it('switches every section off, and accepts a site without any', () => {
    run('features-off.mjs');
    const once = read('src/data/site-data.ts');
    expect(/\n {2}features: \{([^}]*)\}/.exec(once)?.[1]).not.toContain('true');
    run('features-off.mjs');
    expect(read('src/data/site-data.ts')).toBe(once);
  });
});
