import { useTranslations } from '@i18n/index';
import {
  closingAction,
  heroActions,
  planHref,
  pricingBandAction,
  primaryActionLink,
} from '@utils/actions';
import { describe, expect, it } from 'vitest';

import { en, es } from './locales';

const url = 'https://site.test';
const booking = { label: 'book', href: 'https://booking.test/new?src=site' } as const;
const contact = { label: 'contact', href: '/contact/' } as const;

describe('home page buttons', () => {
  it('lead with the primary action and keep contact at hand', () => {
    const site = { contact: {}, primaryAction: booking };
    expect(heroActions(en, false, site).primary.href).toBe(booking.href);
    expect(heroActions(en, false, site).secondary.href).toBe('/contact/');
    expect(heroActions(es, true, site).secondary.href).toBe('/es/pricing/');
    expect(closingAction(en, site)?.href).toBe(booking.href);
  });

  it('never show the contact page twice', () => {
    for (const primaryAction of [contact, undefined]) {
      const site = { contact: {}, primaryAction };
      expect(heroActions(en, false, site).primary.href).toBe('/contact/');
      expect(heroActions(en, false, site).secondary.href).toBe('/about/');
      expect(closingAction(en, site)).toBeUndefined();
    }
  });
});

describe('a secondary action', () => {
  const demo = { label: 'demo', href: '/demo/' } as const;
  const site = { contact: {}, primaryAction: booking, secondaryAction: demo };

  it('takes the second button of the hero and the button of the pricing band', () => {
    expect(heroActions(en, false, site).secondary.href).toBe('/demo/');
    expect(heroActions(en, true, site).secondary.href).toBe('/demo/');
    expect(pricingBandAction(en, site)).toMatchObject({
      href: '/demo/',
      label: useTranslations(en).actions.demo,
    });
  });

  it('is not shown next to the same link', () => {
    const same = { ...site, secondaryAction: booking };
    expect(heroActions(en, false, same).secondary.href).toBe('/contact/');
    expect(heroActions(en, true, same).secondary.href).toBe('/pricing/');
  });

  it('leaves the pricing band on the contact page when unset', () => {
    expect(pricingBandAction(en, { contact: {} }).href).toBe('/contact/');
  });
});

describe('a signup action', () => {
  it('has its own label and icon', () => {
    const link = primaryActionLink(en, {
      contact: {},
      primaryAction: { label: 'start', href: '/contact/' },
    });
    expect(link?.label).toBe(useTranslations(en).actions.start);
    expect(link?.icon).toBe('lucide:rocket');
  });
});

describe('plan buttons', () => {
  it('follow the primary action unless the plan says otherwise', () => {
    const site = { url, primaryAction: booking };
    const pro = { slug: 'pro', ctaLabel: 'Start with Pro' };
    expect(planHref(pro, en, site)).toBe('https://booking.test/new?src=site&plan=pro');
    expect(planHref({ slug: 'pro', href: '/contact/' }, es, site)).toBe('/es/contact/?plan=pro');
    expect(planHref(pro, en, { url })).toBe('/contact/?plan=pro');
    expect(new URL(planHref(pro, en, site), url).href).toBe(
      'https://booking.test/new?src=site&plan=pro',
    );
  });

  it('keep "Talk to sales" on the contact page, whatever the primary action is', () => {
    const site = { url, primaryAction: booking };
    expect(planHref({ slug: 'scale' }, en, site)).toBe('/contact/?plan=scale');
  });
});
