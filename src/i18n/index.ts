import { localeSettings } from './config';
import en from './en';
import es from './es';
import type { DeepPartial, Locale, Translations } from './types';

export type { LocaleSettings } from './config';
export { defaultLocale, isDefaultLocale, locales, localeSettings } from './config';
export type { DeepPartial, Locale, Translations } from './types';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Recursive object merge that preserves function-valued leaves and treats
 * arrays as primitives (override replaces base). Used to fold partial locale
 * catalogs over the English source of truth so missing keys fall back to en.
 */
function deepMerge<T>(base: T, override: DeepPartial<T> | undefined): T {
  if (override === undefined) return base;
  if (
    base === null ||
    override === null ||
    typeof base !== 'object' ||
    typeof override !== 'object' ||
    Array.isArray(base)
  ) {
    return override as T;
  }

  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, overVal] of Object.entries(override)) {
    const baseVal = (base as Record<string, unknown>)[key];
    if (isPlainObject(baseVal) && isPlainObject(overVal)) {
      result[key] = deepMerge(baseVal, overVal);
    } else if (overVal !== undefined) {
      result[key] = overVal;
    }
  }
  return result as T;
}

const catalogs: Record<Locale, Translations> = {
  en,
  es: deepMerge<Translations>(en, es),
};

export function useTranslations(locale: Locale): Translations {
  return catalogs[locale];
}

export function localeLabel(locale: Locale): string {
  return localeSettings[locale].label;
}
