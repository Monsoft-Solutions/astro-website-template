import { schemaIds } from './ids';
import type { SchemaObject } from './types';

export interface VideoObjectSchemaOptions {
  name: string;
  description: string;
  thumbnailUrl: string;
  /** ISO 8601 date string. */
  uploadDate: string;
  /** ISO 8601 duration (e.g. 'PT2M30S'). */
  duration?: string;
  /** URL of the actual video file. At least one of `contentUrl` / `embedUrl` is required by Google. */
  contentUrl?: string;
  /** URL of an embeddable player (e.g. YouTube embed URL). */
  embedUrl?: string;
  /** Page URL the video lives on. */
  pageUrl: string;
  /** Stable slug used to disambiguate multiple videos on the same page. */
  slug: string;
}

export function buildVideoObjectSchema(options: VideoObjectSchemaOptions): SchemaObject {
  const schema: SchemaObject = {
    '@type': 'VideoObject',
    '@id': schemaIds.video(options.pageUrl, options.slug),
    name: options.name,
    description: options.description,
    thumbnailUrl: options.thumbnailUrl,
    uploadDate: options.uploadDate,
  };
  if (options.duration) schema.duration = options.duration;
  if (options.contentUrl) schema.contentUrl = options.contentUrl;
  if (options.embedUrl) schema.embedUrl = options.embedUrl;
  return schema;
}
