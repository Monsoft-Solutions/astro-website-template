/**
 * What Google shows review stars for, minus Organization and LocalBusiness: those are for
 * sites that review other businesses, and a business can't rate itself. Google accepts the
 * subtypes too, so add the one a page needs. Also read by `scripts/check-seo-output.mjs`.
 * https://developers.google.com/search/docs/appearance/structured-data/review-snippet
 */
export const reviewableTypes: readonly string[] = [
  'Book',
  'Course',
  'CreativeWorkSeason',
  'CreativeWorkSeries',
  'Episode',
  'Event',
  'Game',
  'HowTo',
  'MediaObject',
  'MobileApplication',
  'Movie',
  'MusicPlaylist',
  'MusicRecording',
  'Product',
  'ProductGroup',
  'Recipe',
  'SoftwareApplication',
  'VideoGame',
  'WebApplication',
];
