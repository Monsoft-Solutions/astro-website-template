import { schemaIds } from './ids';
import type { SchemaObject } from './types';

export interface FAQItem {
  question: string;
  answer: string;
}

export function buildFAQSchema(items: FAQItem[], pageUrl?: string): SchemaObject {
  const schema: SchemaObject = {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
  if (pageUrl) {
    schema['@id'] = schemaIds.faq(pageUrl);
  }
  return schema;
}
