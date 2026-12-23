import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildPersonReference, type PersonReference } from './person';
import { buildContactPoint } from './primitives';
import type { SchemaObject } from './types';

export interface WebPageSchemaOptions {
  title: string;
  description: string;
  url: string;
  site: SiteData;
  datePublished?: string;
  dateModified?: string;
  /** Qualified person who checked the content. schema.org defines `reviewedBy` on the page, not the article. */
  reviewedBy?: PersonReference;
  /** Optional absolute URL of the primary image on the page. */
  image?: string;
  /** When true, declares a reference to `${url}/#breadcrumb`. Callers must also emit a BreadcrumbList with that @id. */
  hasBreadcrumb?: boolean;
  /**
   * When the page's main entity is something other than an Article/CollectionPage already declared by its own builder,
   * pass its @id here and it will be attached via `mainEntity`.
   */
  mainEntityId?: string;
}

type WebPageType = 'WebPage' | 'ContactPage' | 'AboutPage' | 'ProfilePage';

interface WebPageNodeInput extends Omit<WebPageSchemaOptions, 'mainEntityId'> {
  type: WebPageType;
  /** Inline node or `@id` reference for `mainEntity`. */
  mainEntity?: SchemaObject | { '@id': string };
}

function buildWebPageNode(input: WebPageNodeInput): SchemaObject {
  const { site, url } = input;
  const schema: SchemaObject = {
    '@type': input.type,
    '@id': schemaIds.webPage(url),
    name: input.title,
    description: input.description,
    url,
    inLanguage: site.language,
    isPartOf: ref(schemaIds.website(site.url)),
    about: ref(schemaIds.organization(site.url)),
  };

  if (input.datePublished) schema.datePublished = input.datePublished;
  if (input.dateModified) schema.dateModified = input.dateModified;
  if (input.reviewedBy) schema.reviewedBy = buildPersonReference(input.reviewedBy);
  if (input.image) {
    schema.primaryImageOfPage = { '@type': 'ImageObject', url: input.image };
  }
  if (input.hasBreadcrumb) {
    schema.breadcrumb = ref(schemaIds.breadcrumb(url));
  }
  if (input.mainEntity) schema.mainEntity = input.mainEntity;

  return schema;
}

export function buildWebPageSchema(options: WebPageSchemaOptions): SchemaObject {
  const { mainEntityId, ...rest } = options;
  return buildWebPageNode({
    ...rest,
    type: 'WebPage',
    ...(mainEntityId && { mainEntity: ref(mainEntityId) }),
  });
}

/**
 * Shared options for the WebPage variants. `hasBreadcrumb`, dates and image
 * behave exactly like on `buildWebPageSchema`; BaseLayout also adds the
 * breadcrumb reference to any `webPageOverride` when its `hasBreadcrumb` is set.
 */
export type WebPageVariantOptions = Omit<WebPageSchemaOptions, 'mainEntityId'>;

export type ContactPageOptions = WebPageVariantOptions;

export function buildContactPageSchema(options: ContactPageOptions): SchemaObject {
  const contactPoint = buildContactPoint(options.site);
  return buildWebPageNode({
    ...options,
    type: 'ContactPage',
    ...(contactPoint && { mainEntity: contactPoint }),
  });
}

export type AboutPageOptions = WebPageVariantOptions;

export function buildAboutPageSchema(options: AboutPageOptions): SchemaObject {
  return buildWebPageNode({
    ...options,
    type: 'AboutPage',
    mainEntity: ref(schemaIds.organization(options.site.url)),
  });
}

export interface ProfilePageOptions extends WebPageVariantOptions {
  /** `@id` of the Person node this page is about. */
  personId: string;
}

export function buildProfilePageSchema(options: ProfilePageOptions): SchemaObject {
  const { personId, ...rest } = options;
  return buildWebPageNode({ ...rest, type: 'ProfilePage', mainEntity: ref(personId) });
}
