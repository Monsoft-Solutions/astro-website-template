import Pagination from '@components/blog/Pagination.astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

async function links(currentPage: number, url: { prev?: string; next?: string }) {
  const container = await AstroContainer.create();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- `.ts` lint cannot type `.astro` imports
  const html = await container.renderToString(Pagination, {
    props: { page: { currentPage, lastPage: 3, url } },
  });
  return html
    .matchAll(/href="([^"]*)"/g)
    .map((match) => match[1])
    .toArray();
}

describe('<Pagination>', () => {
  // The URLs below are shaped like the ones `paginate()` returns.
  it('ends previous and next links with a slash', async () => {
    await expect(links(2, { prev: '/blog', next: '/blog/3' })).resolves.toEqual([
      '/blog/',
      '/blog/3/',
    ]);
    await expect(links(2, { prev: '/es/blog', next: '/es/blog/3' })).resolves.toEqual([
      '/es/blog/',
      '/es/blog/3/',
    ]);
  });

  it('does not double an existing slash or link past the ends', async () => {
    await expect(links(1, { next: '/blog/2/' })).resolves.toEqual(['/blog/2/']);
  });
});
