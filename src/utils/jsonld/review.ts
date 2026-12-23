import { reviewableTypes } from './reviewable-types';
import type { SchemaObject } from './types';

export interface ReviewInput {
  quote: string;
  name: string;
  /** 1–5 integer. When set, the review gets a `reviewRating`. */
  ratingValue?: number;
}

export interface ItemReviewsOptions {
  /** The node being reviewed, straight from its builder (Product, Event…). Never a business. */
  item: SchemaObject;
  reviews: ReviewInput[];
}

/**
 * Returns `item` with its reviews and their average nested inside. Pass it to
 * `extraSchemas` in place of the original node.
 *
 * Throws for any type outside `reviewableTypes`. That covers every kind of business, since
 * Google's review snippet policy rules out ratings a business publishes about itself,
 * including embedded review widgets.
 */
export function withReviews({ item, reviews }: ItemReviewsOptions): SchemaObject {
  const refused = [item['@type']].flat().find((type) => !reviewableTypes.includes(type));
  if (refused !== undefined) {
    throw new Error(
      `withReviews: Google shows no review stars for ${refused}, and a business can't rate itself. Show testimonials as text, without schema.`,
    );
  }
  if (reviews.length === 0) return item;

  const ratings = reviews.map((r) => r.ratingValue).filter((v) => v !== undefined);
  const average = ratings.reduce((sum, value) => sum + value, 0) / ratings.length;

  return {
    ...item,
    review: reviews.map(({ quote, name, ratingValue }) => ({
      '@type': 'Review',
      reviewBody: quote,
      author: { '@type': 'Person', name },
      ...(ratingValue !== undefined && {
        reviewRating: { '@type': 'Rating', ratingValue, bestRating: 5, worstRating: 1 },
      }),
    })),
    ...(ratings.length > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: Number(average.toFixed(2)),
        ratingCount: ratings.length,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };
}
