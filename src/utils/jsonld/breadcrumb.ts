import { schemaIds } from './ids';
import type { SchemaObject } from './types';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[], pageUrl?: string): SchemaObject {
  const schema: SchemaObject = {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
  if (pageUrl) {
    // Percent-encoded, as the canonical that WebPage refers to it by.
    schema['@id'] = schemaIds.breadcrumb(new URL(pageUrl).href);
  }
  return schema;
}
