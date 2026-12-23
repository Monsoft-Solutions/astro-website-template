import { type SiteData, siteData } from '@data/site-data';
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildBusinessSchema,
  buildContactPageSchema,
  buildLocationSchema,
  buildOpeningHoursSpecification,
  buildOrganizationSchema,
  buildProductSchema,
  buildServiceSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
  schemaIds,
  withReviews,
} from '@utils/jsonld';
import { describe, expect, it } from 'vitest';

const site: SiteData = { ...siteData, url: 'https://example.com' };
const page = { title: 'T', description: 'D', url: 'https://example.com/post/', site };

describe('@id helpers', () => {
  it('give the same id with or without a trailing slash', () => {
    expect(schemaIds.webPage('https://example.com/a/')).toBe('https://example.com/a/#webpage');
    expect(schemaIds.webPage('https://example.com/a')).toBe('https://example.com/a/#webpage');
  });
});

describe('graph cross-references', () => {
  it('writes the breadcrumb id of a non-ASCII page as its canonical does', () => {
    const url = 'https://example.com/blog/tag/整備/';
    const breadcrumb = buildBreadcrumbSchema([{ name: 'Home', url: site.url }], url);
    const webPage = buildWebPageSchema({ ...page, url: new URL(url).href, hasBreadcrumb: true });
    expect(webPage.breadcrumb).toEqual({ '@id': breadcrumb['@id'] });
  });

  it('connects page, article and site to the nodes that declare those ids', () => {
    const organization = buildOrganizationSchema(site);
    const website = buildWebSiteSchema(site);
    const breadcrumb = buildBreadcrumbSchema([{ name: 'Home', url: site.url }], page.url);
    const webPage = buildWebPageSchema({ ...page, hasBreadcrumb: true });
    const article = buildBlogPostingSchema({
      ...page,
      datePublished: '2026-01-02',
    });

    expect(website.publisher).toEqual({ '@id': organization['@id'] });
    expect(webPage.isPartOf).toEqual({ '@id': website['@id'] });
    expect(webPage.breadcrumb).toEqual({ '@id': breadcrumb['@id'] });
    expect(article.publisher).toEqual({ '@id': organization['@id'] });
    expect(article.author).toEqual({ '@id': organization['@id'] });
    expect(article.mainEntityOfPage).toEqual({ '@id': webPage['@id'] });
    expect(article.dateModified).toBe('2026-01-02');
  });
});

describe('article credits', () => {
  const ada = { name: 'Ada', role: 'DDS', profileUrl: 'https://example.com/blog/author/ada/' };
  const person = { '@type': 'Person', '@id': schemaIds.person(ada.profileUrl), name: 'Ada' };

  it('ties the author and the reviewer to their profile pages', () => {
    const article = buildBlogPostingSchema({ ...page, datePublished: '2026-01-02', author: ada });
    expect(article.author).toMatchObject(person);
    expect(buildWebPageSchema({ ...page, reviewedBy: ada }).reviewedBy).toMatchObject(person);
    expect(buildWebPageSchema(page)).not.toHaveProperty('reviewedBy');
  });
});

describe('reviews', () => {
  const reviews = [
    { quote: 'Great', name: 'A', ratingValue: 5 },
    { quote: 'Good', name: 'B', ratingValue: 4 },
    { quote: 'No stars given', name: 'C' },
  ];

  it('nests reviews and the average of the rated ones in a product', () => {
    const product = buildProductSchema({
      name: 'Kit',
      description: 'D',
      url: page.url,
      site,
      offers: { price: 10, priceCurrency: 'USD' },
    });
    const rated = withReviews({ item: product, reviews });
    expect(rated['@id']).toBe(product['@id']);
    expect(rated.review).toHaveLength(3);
    expect(rated.aggregateRating).toMatchObject({ ratingValue: 4.5, ratingCount: 2 });
    const unrated = withReviews({ item: product, reviews: reviews.slice(2) });
    expect(unrated).not.toHaveProperty('aggregateRating');
  });

  it.each(['Organization', 'LocalBusiness', 'Dentist', 'MedicalBusiness', 'Service'])(
    'refuses to rate a %s',
    (type) => {
      const location = { '@type': type, '@id': 'https://example.com/miami/#place' };
      expect(() => withReviews({ item: location, reviews })).toThrow(`no review stars for ${type}`);
      const mixed = { '@type': ['Product', type] };
      expect(() => withReviews({ item: mixed, reviews })).toThrow();
    },
  );
});

describe('business node', () => {
  it('omits what the business does not publish', () => {
    const bare: SiteData = { ...site, contact: {}, social: [] };
    const organization = buildOrganizationSchema(bare);
    for (const key of ['email', 'telephone', 'address', 'contactPoint', 'sameAs']) {
      expect(organization).not.toHaveProperty(key);
    }
    expect(buildContactPageSchema({ ...page, site: bare })).not.toHaveProperty('mainEntity');
  });

  it('emits the LocalBusiness subtype under the Organization id', () => {
    const node = buildBusinessSchema({
      ...site,
      businessType: 'Dentist',
      openingHours: ['Mo-Fr 09:00-17:00'],
      priceRange: '$$',
    });
    expect(node['@type']).toBe('Dentist');
    expect(node['@id']).toBe(schemaIds.organization(site.url));
    expect(node.priceRange).toBe('$$');
    expect(node.openingHoursSpecification).toHaveLength(1);
  });

  it('expands day ranges and lists and skips malformed hours', () => {
    expect(
      buildOpeningHoursSpecification(['Mo-We 09:00-17:00', 'Sa,Su 10:00-14:00', 'closed']),
    ).toMatchObject([
      { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday'], opens: '09:00', closes: '17:00' },
      { dayOfWeek: ['Saturday', 'Sunday'], opens: '10:00', closes: '14:00' },
    ]);
  });
});

describe('service', () => {
  const service = {
    name: 'Site care',
    description: 'D',
    url: 'https://example.com/services/site-care/',
    site,
  };

  it('says what a recurring price is charged for', () => {
    const offer = { price: 250, priceCurrency: 'USD' };
    const recurring = buildServiceSchema({ ...service, offer: { ...offer, unit: 'month' } }).offers;
    expect(recurring).toMatchObject({
      '@type': 'Offer',
      priceSpecification: { '@type': 'UnitPriceSpecification', ...offer, unitText: 'month' },
    });
    expect(recurring).not.toHaveProperty('price');
    expect(buildServiceSchema({ ...service, offer }).offers).toMatchObject(offer);
  });

  it('has only properties that schema.org defines for a Service', () => {
    const schema = buildServiceSchema(service);
    expect(schema).not.toHaveProperty('priceRange');
    expect(schema).not.toHaveProperty('inLanguage');
  });
});

describe('location', () => {
  const location = {
    name: 'Downtown',
    description: 'D',
    url: 'https://example.com/locations/downtown/',
    address: { street: '1 Main St', city: 'Anytown', country: 'US' },
  };

  it('is a branch of the organization with its own address, hours and services', () => {
    const schema = buildLocationSchema({
      ...location,
      site: { ...site, businessType: 'Organization' },
      openingHours: ['Mo-Fr 09:00-17:00'],
      services: [{ name: 'Repair', url: 'https://example.com/services/repair/' }],
    });
    expect(schema).toMatchObject({
      '@type': 'LocalBusiness',
      '@id': 'https://example.com/locations/downtown/#location',
      parentOrganization: { '@id': schemaIds.organization(site.url) },
      address: { streetAddress: '1 Main St' },
      openingHoursSpecification: [{ opens: '09:00' }],
      makesOffer: [{ itemOffered: { '@type': 'Service', name: 'Repair' } }],
    });
    expect(schema).not.toHaveProperty('telephone');
  });

  it('takes the business type of the site unless it has its own', () => {
    const dentist: SiteData = { ...site, businessType: 'Dentist' };
    expect(buildLocationSchema({ ...location, site: dentist })['@type']).toBe('Dentist');
    expect(buildLocationSchema({ ...location, site: dentist, type: 'Store' })['@type']).toBe(
      'Store',
    );
  });
});
