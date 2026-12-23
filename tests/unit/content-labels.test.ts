import { globSync, readFileSync } from 'node:fs';

import Testimonials from '@components/sections/Testimonials.astro';
import { siteData } from '@data/site-data';
import { defaultLocale, useTranslations } from '@i18n/index';
import { authorCountLabel } from '@utils/blog';
import { servicePriceLabel } from '@utils/collections';
import { entrySlug, formatPrice } from '@utils/i18n';
import { jobAddress, jobDescriptionHtml } from '@utils/jobs';
import { buildJobPostingSchema, buildServiceSchema } from '@utils/jsonld';
import { brandedTitle } from '@utils/seo';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import type { CollectionEntry } from 'astro:content';
import { describe, expect, it, vi } from 'vitest';

import { es } from './locales';

vi.mock('astro:content', () => ({ getCollection: () => Promise.resolve([]) }));

describe('a translation without a slug', () => {
  it("takes the original's file name, not its own", () => {
    const data = { locale: es, translationOf: { id: 'largo' } };
    expect(entrySlug({ id: 'largo-es', data })).toBe('largo');
    expect(entrySlug({ id: 'largo-es', data: { ...data, slug: 'centro' } })).toBe('centro');
    // Linked the other way round, the default-locale entry keeps its own name.
    expect(entrySlug({ id: 'largo', data: { translationOf: { id: 'largo-es' } } })).toBe('largo');
  });
});

describe('page titles', () => {
  it('end in the short name when a site has one', () => {
    expect(brandedTitle('FAQ', { name: 'Northside Sports Therapy' })).toBe(
      'FAQ | Northside Sports Therapy',
    );
    expect(brandedTitle('FAQ', { name: 'Northside Sports Therapy', shortName: 'Northside' })).toBe(
      'FAQ | Northside',
    );
  });
});

const price = { amount: 140, currency: 'USD', from: true } as const;

const service = () =>
  ({
    data: { price },
  }) as unknown as CollectionEntry<'services'>;

describe('a starting price', () => {
  it('reads "from"', () => {
    // The catalog's wording is content, so only that it is used is checked.
    const { priceFrom } = useTranslations(defaultLocale).pages.services;
    expect(servicePriceLabel(service())).toBe(priceFrom(formatPrice(price, defaultLocale)));
  });

  it('is a minimum price in the structured data', () => {
    const schema = buildServiceSchema({
      name: 'Therapy',
      description: 'Therapy.',
      url: 'https://example.com/services/therapy/',
      site: siteData,
      offer: { price: 140, priceCurrency: 'USD', from: true },
    });
    expect(schema.offers).toMatchObject({
      priceSpecification: { '@type': 'PriceSpecification', minPrice: 140 },
    });
    expect(schema.offers).not.toHaveProperty('price');
  });
});

describe('job posting', () => {
  const office = { city: 'Portland', country: 'US' };
  const own = { city: 'Austin', country: 'US' };

  it("uses the job's own address, and none for a remote job without one", () => {
    expect(jobAddress({ remote: false, address: own }, office)).toEqual(own);
    expect(jobAddress({ remote: false }, office)).toEqual(office);
    expect(jobAddress({ remote: true }, office)).toBeUndefined();
    const schema = buildJobPostingSchema({
      title: 'Developer',
      description: 'Build.',
      url: 'https://example.com/careers/developer/',
      site: siteData,
      datePosted: '2026-04-15T00:00:00.000Z',
      employmentType: 'FULL_TIME',
      remote: true,
      applicantLocationCountries: ['US'],
    });
    expect(schema).not.toHaveProperty('jobLocation');
  });

  it('describes everything the page says', () => {
    const html = jobDescriptionHtml(
      { description: 'Ship <things>.', responsibilities: ['Lead'], qualifications: ['TypeScript'] },
      '## About the role\n\nSmall **team**, see [our site](/about/).\n\n- Remote\n- Flat\n',
      { responsibilities: 'You will', qualifications: 'You have' },
    );
    expect(html).toBe(
      '<p>Ship &lt;things&gt;.</p><p>About the role</p><p>Small team, see our site.</p>' +
        '<ul><li>Remote</li><li>Flat</li></ul><p>You will</p><ul><li>Lead</li></ul>' +
        '<p>You have</p><ul><li>TypeScript</li></ul>',
    );
  });
});

const posts = (...ids: string[]) => ids.map((id) => ({ id }) as CollectionEntry<'blog'>);

describe('author counts', () => {
  const t = {
    postCountSingular: 'post',
    postCountPlural: 'posts',
    reviewedCount: (n: number) => `${String(n)} reviewed`,
  };

  it('do not count reviewing as writing', () => {
    expect(authorCountLabel({ written: [], reviewed: posts('a', 'b') }, t)).toBe('2 reviewed');
    expect(authorCountLabel({ written: posts('a'), reviewed: posts('a', 'b') }, t)).toBe(
      '1 post, 1 reviewed',
    );
  });
});

describe('testimonials', () => {
  it('put the first quote in front and every other one below it', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Testimonials as AstroComponentFactory, {
      props: {
        testimonials: [
          { quote: 'Fast.', name: 'Ada' },
          { quote: 'Fair.', name: 'Grace' },
        ],
      },
    });
    const [front, below] = html.split('<ul', 2);
    expect(front).toContain('Fast.');
    expect(front).not.toContain('Fair.');
    expect(below).toContain('Fair.');
  });
});

describe('corner radius', () => {
  it('comes from the tokens in the blog', () => {
    for (const file of globSync('src/components/blog/*.astro')) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/\brounded-(?:xs|sm|md|lg|\dxl|xl|\[)/);
    }
  });
});
