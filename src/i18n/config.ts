/**
 * Single source of truth for the locale set. Routing, `<html lang>`, hreflang
 * (head, sitemap, switcher), `og:locale`, `Intl` formatting and the language
 * switcher all derive from this file — keep it free of path-alias imports so the
 * Astro config can load it.
 *
 * A locale is a bare language code: it is emitted as is in the URL prefix,
 * `<html lang>` and hreflang, so a page reaches everyone who reads the language,
 * not one country. The region lives only in `bcp47`.
 *
 * Add a locale: append it to `locales`, add its `localeSettings` entry,
 * create `src/i18n/<locale>.ts`, and mirror routes under `src/pages/<locale>/`.
 * See `.claude/skills/website-template/reference/i18n-add-locale.md`.
 */
export const locales = ['en', 'es'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** Takes any string: on a one-language site TypeScript calls `locale === defaultLocale` always true. */
export function isDefaultLocale(locale: string): boolean {
  return locale === defaultLocale;
}

export interface LocaleSettings {
  /** Native-language name shown in the language switcher. */
  label: string;
  /** Language and region for `og:locale` and `Intl` dates, numbers and prices (e.g. `en-US`). */
  bcp47: string;
  /** How a language with two second persons addresses the visitor, in all its copy. */
  register?: 'tu' | 'usted';
}

export const localeSettings = {
  en: { label: 'English', bcp47: 'en-US' },
  es: { label: 'Español', bcp47: 'es-US', register: 'usted' },
} as const satisfies Record<Locale, LocaleSettings>;
