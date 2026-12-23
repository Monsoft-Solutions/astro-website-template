import { globSync, readdirSync, readFileSync } from 'node:fs';

import { faqsByLocale } from '@data/faqs';
import { placeholders } from '@data/placeholders';
import { pricingByLocale } from '@data/pricing';
import { siteData } from '@data/site-data';
import type * as Config from '@i18n/config';
import { describe, expect, it, vi } from 'vitest';

import { es } from './locales';

const { localeSettings } = await vi.importActual<typeof Config>('@i18n/config');
// A site may ship one language, or neither of these two.
const spanishRegister = (localeSettings as Record<string, Config.LocaleSettings>).es?.register;
const isTemplate = siteData.name === placeholders.name;

const read = (file: string) => readFileSync(file, 'utf8');

/** Forms of `tú` that `usted` copy never has. The lookahead spares the weekday `Tu-Th`. */
const INFORMAL =
  /(?<!\p{L})(?:tú|tu|tus|te|ti|contigo|tienes|puedes|quieres|necesitas|estás|eres|buscas|recibes|escríbenos|contáctanos|cuéntanos|ponte|únete|actívalo|inténtalo)(?![\p{L}-])/giu;

/** Informal imperatives that are also third-person verbs, so only fair on the template's copy. */
const AMBIGUOUS =
  /(?<!\p{L})(?:revisa|intenta|escribe|recarga|deja|clona|empieza|elige)(?![\p{L}-])/giu;

const informalIn = (copy: [string, string][], pattern: RegExp) =>
  copy.flatMap(([source, text]) => (text.match(pattern) ?? []).map((word) => `${source}: ${word}`));

/** Every piece of Spanish copy: the catalog, the data files' Spanish parts and the entries. */
function spanishCopy(): [string, string][] {
  const entryFiles = readdirSync('src/data', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('-es.mdx'))
    .map((file) => `src/data/${file}`);
  return [
    ...['src/i18n/es.ts', ...globSync('src/explain/{,notes/*.}es.ts'), ...entryFiles].map(
      (file): [string, string] => [file, read(file)],
    ),
    ['src/data/pricing.ts', JSON.stringify(pricingByLocale[es])],
    ['src/data/faqs.ts', JSON.stringify(faqsByLocale[es])],
    ['src/data/site-data.ts', JSON.stringify(siteData.i18n?.es ?? {})],
  ];
}

describe.skipIf(spanishRegister !== 'usted')('Spanish copy', () => {
  it('addresses the visitor as usted', () => {
    expect(informalIn(spanishCopy(), INFORMAL)).toEqual([]);
  });

  it.skipIf(!isTemplate)('has no informal imperative in what the template ships', () => {
    expect(informalIn(spanishCopy(), AMBIGUOUS)).toEqual([]);
  });
});

// A site deletes or rewrites these, so only the template itself checks them.
describe.skipIf(!isTemplate)('what the template ships', () => {
  it.skipIf(!spanishRegister)('lists launch-check phrases that are still in its copy', () => {
    const copy = [
      'src/i18n/en.ts',
      'src/i18n/es.ts',
      'src/data/pricing.ts',
      'src/data/faqs.ts',
      'src/data/legal-content.ts',
      'src/data/site-data.ts',
      'src/data/placeholders.ts',
    ].map(read);
    const phrases = Object.values(placeholders.featureCopy).flat();
    const missing = [...placeholders.copy, ...phrases].filter(
      // Listed once in placeholders.ts itself, so a shipped phrase appears twice overall.
      (phrase) => copy.join('\n').split(phrase).length < 3,
    );
    expect(missing).toEqual([]);
  });

  it.skipIf(!spanishRegister)('lists a phrase of every sentence about its bikes', () => {
    const phrases = [...placeholders.copy, ...Object.values(placeholders.featureCopy).flat()];
    const trade = {
      en: /bike|repair|mechanic|workshop|counter|worn part|the same part|at the stand|parts\b|battery/i,
      es: /\bbici|repar|mecánic|taller|mostrador|pieza|en el soporte|batería/i,
    };
    const unlisted = Object.entries(trade).flatMap(([locale, words]) =>
      read(`src/i18n/${locale}.ts`)
        .split('\n')
        .filter((line) => words.test(line) && phrases.every((phrase) => !line.includes(phrase))),
    );
    expect(unlisted).toEqual([]);
  });

  it('marks every sample entry, to flag it at launch', () => {
    const files = globSync('src/data/*/*.mdx');
    expect(files.filter((file) => !/^sample: true$/m.test(read(file)))).toEqual([]);
  });

  it('has case studies that survive deleting the sample testimonials', () => {
    for (const file of globSync('src/data/case-studies/*.mdx')) {
      expect(read(file), file).not.toMatch(/^testimonial:/m);
    }
  });

  it('knows its sample images, to flag them at launch', () => {
    const shipped = Object.keys(placeholders.assets);
    const pictures = readdirSync('public', { recursive: true, encoding: 'utf8' }).filter((file) =>
      /\.(?:avif|jpe?g|png|svg|webp)$/.test(file),
    );
    for (const file of pictures) expect(shipped).toContain(`public/${file}`);
  });
});

describe.skipIf(!isTemplate)('the init-project file templates', () => {
  const templates = read('.claude/skills/init-project/reference/templates.md');

  it('list every key of siteData', () => {
    const block = templates.slice(templates.indexOf('export const siteData'));
    const missing = Object.keys(siteData).filter(
      (key) => !new RegExp(`^  (?:// )?${key}:`, 'm').test(block),
    );
    expect(missing).toEqual([]);
  });

  it('keep their placeholders whole', () => {
    expect(templates).not.toContain('{ {');
  });
});
