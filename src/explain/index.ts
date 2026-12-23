import { defaultLocale, type Locale } from '@i18n/index';

import en from './en';
import es from './es';
import type { ExplainCatalog } from './types';

/** Where “Get the template” leads. */
export const templateUrl = 'https://github.com/Monsoft-Solutions/astro-website-template';

const catalogs: Partial<Record<Locale, ExplainCatalog>> = {
  en: en(templateUrl),
  es: es(templateUrl),
};

/** The notes in a language, or while they are not translated, in the default or any other one. */
export function explainIn(locale: string = defaultLocale): ExplainCatalog {
  const catalog =
    catalogs[locale as Locale] ?? catalogs[defaultLocale] ?? Object.values(catalogs)[0];
  if (!catalog) throw new Error('src/explain has no notes in any language');
  return catalog;
}
