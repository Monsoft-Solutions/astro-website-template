import {
  getAllCategories,
  getAllTags,
  getPublishedPostsForLocale,
  getRelatedPosts,
  slugify,
} from '@utils/blog';
import type { CollectionEntry } from 'astro:content';
import { describe, expect, it, vi } from 'vitest';

import { en } from './locales';

type Post = CollectionEntry<'blog'>;

const collection = vi.hoisted(() => ({ blog: [] as unknown[] }));
vi.mock('astro:content', () => ({ getCollection: () => Promise.resolve(collection.blog) }));

const post = (id: string, data: object) =>
  ({
    id,
    data: { category: 'Care', tags: [], pubDate: new Date('2026-01-01'), draft: false, ...data },
  }) as unknown as Post;
const ids = (posts: Post[]) => posts.map(({ id }) => id);

describe('slugify', () => {
  it.each([
    ['Mitigación & más', 'mitigacion-mas'],
    ['Straße', 'straße'],
    ['整備', '整備'],
    ['ガイド', 'ガイド'],
    ['हिन्दी', 'हिन्दी'],
    ['  C++ ', 'c'],
    ['+++', ''],
  ])('turns %s into %s', (text, slug) => {
    expect(slugify(text)).toBe(slug);
  });
});

describe('tags and categories', () => {
  it('keeps every post of a tag that is spelled with and without a capital', () => {
    const posts = [post('a', { tags: ['Chain'] }), post('b', { tags: ['chain', 'oil'] })];
    const terms = getAllTags(posts).map((term) => ({ ...term, posts: ids(term.posts) }));
    expect(terms).toEqual([
      { slug: 'chain', name: 'Chain', posts: ['a', 'b'] },
      { slug: 'oil', name: 'oil', posts: ['b'] },
    ]);
  });

  it('refuses names that would hide each other, or that have no URL', () => {
    const posts = [post('a', { tags: ['C++'] }), post('b', { tags: ['C#'] })];
    expect(() => getAllTags(posts)).toThrow('"C++" and "C#" (in b) share the URL "c"');
    expect(() => getAllCategories([post('a', { category: '!' })])).toThrow('"!" (in a)');
  });
});

describe('order of posts', () => {
  it('lists published posts, the newest first', async () => {
    collection.blog = [
      post('old', { pubDate: new Date('2025-01-01') }),
      post('new', { pubDate: new Date('2026-03-01') }),
      post('draft', { draft: true }),
      post('middle', { pubDate: new Date('2025-06-01') }),
    ];
    expect(ids(await getPublishedPostsForLocale(en))).toEqual(['new', 'middle', 'old']);
  });

  it('ranks related posts by category, then by shared tags, and drops the rest', () => {
    const current = post('current', { tags: ['chain', 'oil', 'rain'] });
    const others = [
      post('one-tag', { category: 'Shop', tags: ['oil'] }),
      post('unrelated', { category: 'Shop', tags: ['price'] }),
      post('category', { tags: [] }),
      post('three-tags', { category: 'Shop', tags: ['Chain', 'oil', 'rain'] }),
      post('category-and-tags', { tags: ['chain', 'rain'] }),
    ];
    expect(ids(getRelatedPosts(current, [current, ...others], 9))).toEqual([
      'category-and-tags',
      'three-tags',
      'category',
      'one-tag',
    ]);
    expect(getRelatedPosts(current, others, 1)).toHaveLength(1);
  });
});
