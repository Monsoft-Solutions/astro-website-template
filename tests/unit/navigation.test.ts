import { enabledNavigation, type NavItem } from '@data/navigation';
import { siteData, type SiteFeatures } from '@data/site-data';
import { resolveHeaderNavigation } from '@utils/navigation';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { en, es } from './locales';

const services = vi.hoisted(() =>
  [
    { id: 'repair', data: { name: 'Repair', order: 2 } },
    { id: 'advice', data: { name: 'Advice', order: 1 } },
    { id: 'soon', data: { name: 'Soon', draft: true } },
    { id: 'repair-es', data: { name: 'Reparación', locale: 'es', slug: 'reparacion' } },
  ].map((entry) => ({ ...entry, collection: 'services' })),
);

vi.mock('astro:content', () => ({ getCollection: () => Promise.resolve([...services]) }));

const original: SiteFeatures = { ...siteData.features };

beforeEach(() => {
  siteData.features = { ...original, services: true, blog: true, search: false, team: false };
});

afterEach(() => {
  siteData.features = original;
});

const faq = { key: 'faq', href: '/faq/' } as const;
const blog = { key: 'blog', href: '/blog/', feature: 'blog' } as const;
const search = { key: 'search', href: '/search/', feature: 'search' } as const;
const team = { key: 'team', href: '/team/', feature: 'team' } as const;

describe('enabledNavigation', () => {
  it('drops disabled links, unwraps a group of one and drops an empty group', () => {
    const items: NavItem[] = [
      search,
      { key: 'services', links: [blog, faq, search] },
      { key: 'more', links: [faq, team] },
      { key: 'more', links: [team, search] },
    ];
    expect(enabledNavigation(items)).toEqual([{ key: 'services', links: [blog, faq] }, faq]);
  });

  it('ignores the entries of a disabled collection', () => {
    siteData.features.services = false;
    const group: NavItem = { key: 'services', links: [blog, faq], entries: 'services' };
    expect(enabledNavigation([group])).toEqual([{ key: 'services', links: [blog, faq] }]);
  });
});

describe('resolveHeaderNavigation', () => {
  const group: NavItem = {
    key: 'services',
    links: [{ key: 'services', href: '/services/' }],
    entries: 'services',
  };

  it('lists published entries in their own order and marks the page being viewed', async () => {
    const [item] = await resolveHeaderNavigation(en, '/services/repair/', [group]);
    expect(item).toEqual({
      label: 'Services',
      current: true,
      links: [
        { label: 'Services', href: '/services/', external: false, current: false },
        { label: 'Advice', href: '/services/advice/', external: false, current: false },
        { label: 'Repair', href: '/services/repair/', external: false, current: true },
      ],
    });
  });

  it('localizes labels, paths and entries but leaves external links alone', async () => {
    const external: NavItem = { key: 'blog', href: 'https://blog.test/', external: true };
    const [item, link] = await resolveHeaderNavigation(es, '/es/', [group, external]);
    expect(item).toMatchObject({
      links: [{ href: '/es/services/' }, { label: 'Reparación', href: '/es/services/reparacion/' }],
    });
    expect(link).toMatchObject({ href: 'https://blog.test/', external: true });
  });
});
