import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import type { SchemaObject } from './types';

export interface AuthorInput {
  /** URL-safe ID (e.g. filename without extension). Used to derive @id when profileUrl is not explicit. */
  id?: string;
  name: string;
  bio?: string;
  avatar?: string;
  role?: string;
  social?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    website?: string;
  };
}

export interface PersonReference {
  name: string;
  /** Fully-qualified profile URL. Ties this mention to the Person on that page. */
  profileUrl?: string;
  role?: string;
}

/** A person named on a page that is not their profile (an article's author or reviewer). */
export function buildPersonReference({ name, profileUrl, role }: PersonReference): SchemaObject {
  return {
    '@type': 'Person',
    ...(profileUrl && { '@id': schemaIds.person(profileUrl) }),
    name,
    ...(profileUrl && { url: profileUrl }),
    ...(role && { jobTitle: role }),
  };
}

export interface PersonSchemaOptions {
  author: AuthorInput;
  site: SiteData;
  /** Fully-qualified profile URL (e.g. `https://site.com/blog/author/jane/`). */
  profileUrl: string;
  /** Absolute avatar URL when `author.avatar` is relative. */
  avatarUrl?: string;
}

export function buildPersonSchema(options: PersonSchemaOptions): SchemaObject {
  const { author, site, profileUrl } = options;
  const sameAs = author.social
    ? [
        author.social.twitter,
        author.social.github,
        author.social.linkedin,
        author.social.website,
      ].filter((v): v is string => typeof v === 'string' && v.length > 0)
    : [];

  const schema: SchemaObject = {
    '@type': 'Person',
    '@id': schemaIds.person(profileUrl),
    name: author.name,
    url: profileUrl,
    worksFor: ref(schemaIds.organization(site.url)),
  };

  if (author.bio) schema.description = author.bio;
  if (author.role) schema.jobTitle = author.role;
  if (options.avatarUrl) {
    schema.image = {
      '@type': 'ImageObject',
      url: options.avatarUrl,
    };
  }
  if (sameAs.length > 0) schema.sameAs = sameAs;

  return schema;
}
