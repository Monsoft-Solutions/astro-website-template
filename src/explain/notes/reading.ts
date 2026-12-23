import type { AreaNote, ListNote, PageNote } from '@explain/types';

/** Paths explained by the notes below. */
export const readingPaths = ['/blog/*', '/search/', '/privacy/', '/terms/', '/404/', '/500/'];

/** The blog, search, the legal pages and the error pages. */
export interface ReadingNotes {
  blogTitle: string;
  blogIntro: PageNote;
  blogList: ListNote;
  categoryTitle: string;
  categoryIntro: PageNote;
  categoriesTitle: string;
  categoriesIntro: PageNote;
  tagTitle: string;
  tagIntro: PageNote;
  tagsTitle: string;
  tagsIntro: PageNote;
  authorsTitle: string;
  authorsIntro: PageNote;
  authorTitle: string;
  authorIntro: PageNote;
  authorWritten: AreaNote;
  authorReviewed: AreaNote;
  articleTitle: string;
  articleByline: PageNote;
  relatedPosts: AreaNote;
  searchTitle: string;
  searchIntro: PageNote;
  privacyTitle: string;
  privacyIntro: PageNote;
  termsTitle: string;
  termsIntro: PageNote;
  notFoundTitle: string;
  notFoundIntro: PageNote;
  serverErrorTitle: string;
  serverErrorIntro: PageNote;
}
