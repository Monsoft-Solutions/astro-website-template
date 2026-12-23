/**
 * Stable @id helpers. These IDs let schema nodes cross-reference each other inside a `@graph`,
 * which Google uses to link Organization ↔ WebSite ↔ WebPage ↔ Article ↔ Person.
 * Keep them stable across pages — changing the IDs breaks the connections.
 */
export const schemaIds = {
  organization: (siteUrl: string) => `${stripTrailingSlash(siteUrl)}/#organization`,
  website: (siteUrl: string) => `${stripTrailingSlash(siteUrl)}/#website`,
  webPage: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#webpage`,
  article: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#article`,
  breadcrumb: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#breadcrumb`,
  faq: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#faq`,
  collection: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#collection`,
  person: (profileUrl: string) => `${stripTrailingSlash(profileUrl)}/#person`,
  logo: (siteUrl: string) => `${stripTrailingSlash(siteUrl)}/#logo`,
  location: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#location`,
  service: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#service`,
  product: (pageUrl: string, slug?: string) =>
    slug
      ? `${stripTrailingSlash(pageUrl)}/#product-${slug}`
      : `${stripTrailingSlash(pageUrl)}/#product`,
  jobPosting: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#jobposting`,
  event: (pageUrl: string) => `${stripTrailingSlash(pageUrl)}/#event`,
  video: (pageUrl: string, slug: string) => `${stripTrailingSlash(pageUrl)}/#video-${slug}`,
} as const;

export function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, '');
}

export function ref(id: string): { '@id': string } {
  return { '@id': id };
}
