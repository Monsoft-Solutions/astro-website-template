import { defaultLocale, type Locale } from '@i18n/index';
import { isEnabled } from '@utils/features';
import { getCollectionForLocale, getEntryTranslations } from '@utils/i18n';
import type { CollectionEntry } from 'astro:content';
import { getCollection, getEntry } from 'astro:content';

const WORDS_PER_MINUTE = 238;

/** Estimated reading time in minutes (always at least 1). Format the suffix from the i18n catalog. */
export function readingTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export async function getPublishedPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Locale-filtered, draft-filtered, newest-first. */
export async function getPublishedPostsForLocale(
  locale: Locale = defaultLocale,
): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollectionForLocale('blog', locale, ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

type Author = CollectionEntry<'authors'>;

/**
 * The person an entry refers to, in the page's language when their profile is translated.
 * The `id` is always the source entry's, so a person has the same profile URL in every
 * locale, whichever of their entries the content names.
 */
export async function getAuthor(
  reference: CollectionEntry<'blog'>['data']['author'],
  locale: Locale,
): Promise<Author> {
  const entry = await getEntry(reference);
  const translations = await getEntryTranslations('authors', entry);
  const wanted: string = locale;
  const localized = translations.find((translation) => translation.locale === wanted);
  return { ...(localized?.entry ?? entry), id: entry.data.translationOf?.id ?? entry.id };
}

export interface AuthorProfile {
  author: Author;
  written: CollectionEntry<'blog'>[];
  reviewed: CollectionEntry<'blog'>[];
}

/**
 * People who wrote or reviewed at least one published post in `locale`, with those posts.
 * Author profile pages (and links to them) exist only for these — an author page with no
 * posts in its locale is a thin, indexable page.
 */
export async function getAuthorProfiles(locale: Locale = defaultLocale): Promise<AuthorProfile[]> {
  const profiles = new Map<string, AuthorProfile>();
  const profileOf = async (reference: Parameters<typeof getAuthor>[0]) => {
    const author = await getAuthor(reference, locale);
    const profile = profiles.get(author.id) ?? { author, written: [], reviewed: [] };
    profiles.set(author.id, profile);
    return profile;
  };
  const posts = await getPublishedPostsForLocale(locale);
  for (const post of posts) {
    const { written } = await profileOf(post.data.author);
    written.push(post);
    if (!post.data.reviewedBy) continue;
    const { reviewed } = await profileOf(post.data.reviewedBy);
    reviewed.push(post);
  }
  return profiles.values().toArray();
}

/** The people of `getAuthorProfiles(locale)`, without their posts. */
export async function getAuthorsWithPosts(locale: Locale = defaultLocale): Promise<Author[]> {
  const profiles = await getAuthorProfiles(locale);
  return profiles.map(({ author }) => author);
}

/**
 * Ids of `getAuthorsWithPosts(locale)` — for "does this author have a profile here?" checks.
 * Empty when the blog is disabled, since author profiles live under `/blog/author/`.
 */
export async function getAuthorIdsWithPosts(locale: Locale = defaultLocale): Promise<Set<string>> {
  if (!isEnabled('blog')) return new Set();
  const authors = await getAuthorsWithPosts(locale);
  return new Set(authors.map((a) => a.id));
}

type BlogPost = CollectionEntry<'blog'>;

/** A category or tag: its page's URL segment, the name shown, and its posts in the given order. */
export interface BlogTerm {
  slug: string;
  name: string;
  posts: BlogPost[];
}

/**
 * Groups posts by the URL their labels lead to, the fullest first. `Chain` and `chain` are one
 * page; two names that only their URL confuses (`C++`, `C#`) stop the build, because one page
 * would hide the other's posts.
 */
function groupByTerm(posts: BlogPost[], labelsOf: (post: BlogPost) => string[]): BlogTerm[] {
  const terms = new Map<string, BlogTerm>();
  for (const post of posts) {
    for (const name of labelsOf(post)) {
      const slug = slugify(name);
      if (!slug) throw new Error(`"${name}" (in ${post.id}) has no letter or digit for its URL.`);
      const term = terms.get(slug) ?? { slug, name, posts: [] };
      terms.set(slug, term);
      if (term.name.toLowerCase() !== name.toLowerCase()) {
        throw new Error(
          `"${term.name}" and "${name}" (in ${post.id}) share the URL "${slug}". Use one of them.`,
        );
      }
      if (term.posts.at(-1) !== post) term.posts.push(post);
    }
  }
  return terms
    .values()
    .toArray()
    .sort((a, b) => b.posts.length - a.posts.length);
}

export function getAllCategories(posts: BlogPost[]): BlogTerm[] {
  return groupByTerm(posts, ({ data }) => [data.category]);
}

export function getAllTags(posts: BlogPost[]): BlogTerm[] {
  return groupByTerm(posts, ({ data }) => data.tags);
}

export function getRelatedPosts(
  current: CollectionEntry<'blog'>,
  allPosts: CollectionEntry<'blog'>[],
  limit = 3,
): CollectionEntry<'blog'>[] {
  const category = slugify(current.data.category);
  const tags = new Set(current.data.tags.map((tag) => slugify(tag)));
  const scored = allPosts
    .filter((p) => p.id !== current.id)
    .map((post) => {
      let score = 0;
      if (slugify(post.data.category) === category) score += 2;
      for (const tag of post.data.tags) if (tags.has(slugify(tag))) score += 1;
      return { post, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ post }) => post);
}

/**
 * URL slug for tags, categories and headings, in any script. Accents fold on Latin letters only
 * (`mitigación` → `mitigacion`): elsewhere the mark makes another letter (`ガ`, `हि`).
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC')
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replaceAll(/^-|-$/g, '');
}

interface ArticleWords {
  postCountSingular: string;
  postCountPlural: string;
}

/** `1 article` or `2 articles`. */
export function articleCount(count: number, t: ArticleWords): string {
  return `${String(count)} ${count === 1 ? t.postCountSingular : t.postCountPlural}`;
}

/** `2 posts`, `2 posts · 1 reviewed` or `3 reviewed`: reviewing a post is not writing it. */
export function authorCountLabel(
  { written, reviewed }: Pick<AuthorProfile, 'written' | 'reviewed'>,
  t: ArticleWords & { reviewedCount: (n: number) => string },
): string {
  const wrote = new Set(written.map(({ id }) => id));
  const checked = reviewed.filter(({ id }) => !wrote.has(id)).length;
  return [
    written.length > 0 && articleCount(written.length, t),
    checked > 0 && t.reviewedCount(checked),
  ]
    .filter(Boolean)
    .join(', ');
}
