import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import type { SchemaObject } from './types';

export function buildWebSiteSchema(site: SiteData): SchemaObject {
  return {
    '@type': 'WebSite',
    '@id': schemaIds.website(site.url),
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: site.language,
    publisher: ref(schemaIds.organization(site.url)),
  };
}
