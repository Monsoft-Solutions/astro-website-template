import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import { buildPersonReference, type PersonReference } from './person';
import type { SchemaObject } from './types';

export interface BlogPostingSchemaOptions {
  title: string;
  description: string;
  url: string;
  site: SiteData;
  datePublished: string;
  dateModified?: string;
  /** The person who wrote it. Without one, the article is credited to the site's organization. */
  author?: PersonReference;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  articleSection?: string;
  wordCount?: number;
}

export function buildBlogPostingSchema(options: BlogPostingSchemaOptions): SchemaObject {
  const { site } = options;
  const organization = ref(schemaIds.organization(site.url));
  const image: SchemaObject | undefined = options.image
    ? {
        '@type': 'ImageObject',
        url: options.image,
        ...(options.imageWidth && { width: options.imageWidth }),
        ...(options.imageHeight && { height: options.imageHeight }),
      }
    : undefined;

  const schema: SchemaObject = {
    '@type': 'BlogPosting',
    '@id': schemaIds.article(options.url),
    headline: options.title,
    description: options.description,
    url: options.url,
    inLanguage: site.language,
    datePublished: options.datePublished,
    dateModified: options.dateModified ?? options.datePublished,
    author: options.author ? buildPersonReference(options.author) : organization,
    publisher: organization,
    isPartOf: ref(schemaIds.website(site.url)),
    mainEntityOfPage: ref(schemaIds.webPage(options.url)),
  };

  if (image) schema.image = image;
  if (options.articleSection) schema.articleSection = options.articleSection;
  if (options.wordCount) schema.wordCount = options.wordCount;

  return schema;
}
