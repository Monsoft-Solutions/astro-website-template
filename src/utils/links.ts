/** A full URL. The site's own pages are always linked by path. */
export function isExternalHref(href: string): boolean {
  return /^https?:\/\//.test(href);
}
