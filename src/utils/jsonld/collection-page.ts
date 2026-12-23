import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import type { SchemaObject } from './types';

export interface CollectionPageOptions {
  title: string;
  description: string;
  url: string;
  site: SiteData;
  items: { name: string; url: string }[];
}

export function buildCollectionPageSchema(options: CollectionPageOptions): SchemaObject {
  const { site } = options;
  return {
    '@type': 'CollectionPage',
    '@id': schemaIds.collection(options.url),
    name: options.title,
    description: options.description,
    url: options.url,
    inLanguage: site.language,
    isPartOf: ref(schemaIds.website(site.url)),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: options.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  };
}
