import { getAuthor, getAuthorProfiles } from '@utils/blog';
import type { CollectionEntry } from 'astro:content';
import { describe, expect, it, vi } from 'vitest';

import { en, es } from './locales';

const collections = vi.hoisted(() => {
  const ref = (id: string) => ({ collection: 'authors', id });
  const post = (id: string, data: object) => ({
    id,
    data: { draft: false, pubDate: new Date('2026-01-01'), ...data },
  });
  return {
    authors: [
      { id: 'ada', data: { name: 'Ada', role: 'Dentist' } },
      {
        id: 'ada-es',
        data: { name: 'Ada', role: 'Dentista', locale: 'es', translationOf: ref('ada') },
      },
      { id: 'bob', data: { name: 'Bob', role: 'Editor' } },
    ],
    blog: [
      post('one', { author: ref('bob'), reviewedBy: ref('ada') }),
      post('uno', { author: ref('bob'), reviewedBy: ref('ada-es'), locale: 'es' }),
      post('dos', { author: ref('ada'), locale: 'es' }),
    ],
  };
});

vi.mock('astro:content', () => ({
  getCollection: (
    name: keyof typeof collections,
    filter: (entry: object) => boolean = () => true,
  ) => Promise.resolve(collections[name].filter((entry) => filter(entry))),
  getEntry: ({ id }: { id: string }) =>
    Promise.resolve(collections.authors.find((author) => author.id === id)),
}));

const ids = (entries: CollectionEntry<'blog'>[]) => entries.map(({ id }) => id);
const reference = (id: string) => ({ collection: 'authors', id }) as const;

describe('getAuthor', () => {
  it.each(['ada', 'ada-es'])('gives %s in the page language under one id', async (id) => {
    expect(await getAuthor(reference(id), en)).toMatchObject({
      id: 'ada',
      data: { role: 'Dentist' },
    });
    expect(await getAuthor(reference(id), es)).toMatchObject({
      id: 'ada',
      data: { role: 'Dentista' },
    });
  });

  it('keeps the original when there is no translation', async () => {
    expect(await getAuthor(reference('bob'), es)).toMatchObject({
      id: 'bob',
      data: { role: 'Editor' },
    });
  });
});

describe('getAuthorProfiles', () => {
  it('collects what each person wrote and reviewed, whichever entry the posts name', async () => {
    const profiles = await getAuthorProfiles(es);
    expect(profiles.map((p) => [p.author.id, ids(p.written), ids(p.reviewed)])).toEqual([
      ['bob', ['uno'], []],
      ['ada', ['dos'], ['uno']],
    ]);
  });
});
