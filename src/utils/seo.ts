import type { LocaleAlternate } from '@utils/i18n';

/** LCP image to preload. Pass the optimized URL (e.g. from `getImage()`), not the source asset. */
export interface PreloadImage {
  src: string;
  srcset?: string;
  sizes?: string;
  /** MIME type, e.g. `image/webp`. Lets browsers skip unsupported formats. */
  type?: string;
}

/** The `<title>` of a page that is not titled verbatim. */
export function brandedTitle(title: string, site: { name: string; shortName?: string }): string {
  return `${title} | ${site.shortName ?? site.name}`;
}

/** Trim prose to a meta-description length at a word boundary. */
export function toMetaDescription(text: string, max = 160): string {
  const clean = text.replaceAll(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:]$/, '')}…`;
}

export interface SEOProps {
  title: string;
  description: string;
  /** Render `title` verbatim instead of `"<title> | <brand>"` (e.g. the homepage). */
  rawTitle?: boolean;
  /**
   * The page's URL in every locale it exists in — drives hreflang,
   * `og:locale:alternate` and the language switcher. Required for collection
   * detail pages (`getEntryLocaleAlternates`) and locale-specific pages
   * (`singleLocaleAlternates`). When omitted, BaseLayout derives it from the
   * route files that exist per locale (see `resolveLocaleAlternates`).
   */
  localeAlternates?: LocaleAlternate[];
  /** Preloads the hero/LCP image with `fetchpriority="high"`. */
  heroPreload?: string | PreloadImage;
  /** Override canonical URL path (defaults to `Astro.url.pathname`). */
  canonicalPath?: string;
  /** Fully-qualified canonical URL — overrides both `canonicalPath` and siteData.url derivation. Use for cross-posts. */
  canonicalUrl?: string;
  ogImage?: string;
  /** Alt text for og:image / twitter:image. Falls back to siteData.defaultOgImageAlt. */
  ogImageAlt?: string;
  /** Pixel width of the OG image. Known for the generated cards; pass it for your own picture. */
  ogImageWidth?: number;
  /** Pixel height of the OG image, as `ogImageWidth`. */
  ogImageHeight?: number;
  ogType?: string;
  /** Shortcut for `robots: 'noindex, nofollow'`. */
  noindex?: boolean;
  /** Explicit robots directive. Overrides `noindex` when set. */
  robots?: string;
  /** ISO 8601 date string. Renders as `<meta property="article:published_time">` when ogType='article'. */
  publishedTime?: string;
  /** ISO 8601 date string. Renders as `<meta property="article:modified_time">` when ogType='article'. */
  modifiedTime?: string;
  /** Author name — feeds `article:author` OG tag and `twitter:creator` fallback when ogType='article'. */
  articleAuthor?: string;
  /** Article section (category). Renders as `article:section`. */
  articleSection?: string;
  /** Article tags. Render as repeated `article:tag` meta tags. */
  articleTags?: string[];
  /** Per-page twitter:creator handle (with or without `@`). Used on blog posts with guest authors. */
  twitterCreator?: string;
}

export function buildCanonicalUrl(path: string, siteUrl: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(cleanPath, siteUrl);
  return url.href;
}

export function buildOgImageUrl(imagePath: string, siteUrl: string): string {
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${siteUrl.replace(/\/$/, '')}${cleanPath}`;
}

/** Normalizes a Twitter/X handle to `@handle` form. Accepts with or without the `@`. */
export function formatTwitterHandle(handle: string | undefined): string | undefined {
  if (!handle) return undefined;
  return handle.startsWith('@') ? handle : `@${handle}`;
}

/** The handle in the address of an X or Twitter profile; any other address has none. */
export function twitterHandleFromUrl(url = ''): string | undefined {
  return /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/@?(\w+)\/?(?:[?#]|$)/i.exec(url)?.[1];
}
