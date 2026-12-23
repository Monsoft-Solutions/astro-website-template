import type * as I18n from '@i18n/index';
import { vi } from 'vitest';

// Locale logic is tested with two fixed languages, whichever ones the site ships.
vi.mock('@i18n/config', () => ({
  locales: ['en', 'es'],
  defaultLocale: 'en',
  isDefaultLocale: (locale: string) => locale === 'en',
  localeSettings: {
    en: { label: 'English', bcp47: 'en-US' },
    es: { label: 'Español', bcp47: 'es-US' },
  },
}));

// `en.ts` is the base of every other catalog, so it is there even on a site without English pages.
vi.mock('@i18n/index', async (importOriginal) => {
  const original = await importOriginal<typeof I18n>();
  const { default: en } = await import('@i18n/en');
  const useTranslations = (locale: I18n.Locale) =>
    (original.useTranslations(locale) as I18n.Translations | undefined) ?? en;
  return { ...original, useTranslations };
});
