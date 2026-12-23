import type { SiteData } from '@data/site-data';
import { useTranslations } from '@i18n/index';
import { primaryActionLink, resolveActionBar } from '@utils/actions';
import { describe, expect, it } from 'vitest';

import { en, es } from './locales';

const all = ['call', 'book', 'message'] as const;
const phone = '+15555550100';
const booking = { label: 'book', href: 'https://booking.test/clinic' } as const;

const hrefs = (site: Pick<SiteData, 'contact' | 'primaryAction'>, locale = en) =>
  resolveActionBar(all, locale, site).map(({ href }) => href);

describe('resolveActionBar', () => {
  it('drops the actions a site has no data for', () => {
    expect(hrefs({ contact: {} })).toEqual(['/contact/']);
    expect(resolveActionBar(['call', 'book'], en, { contact: {} })).toEqual([]);
  });

  it('messages over WhatsApp first, then SMS, then the contact page', () => {
    expect(hrefs({ contact: { whatsapp: '+1 555-555-0100', sms: phone } })).toEqual([
      'https://wa.me/15555550100',
    ]);
    expect(hrefs({ contact: { sms: phone } })).toEqual([`sms:${phone}`]);
    expect(hrefs({ contact: {} }, es)).toEqual(['/es/contact/']);
  });

  it('keeps the configured order and names the number that is called', () => {
    const links = resolveActionBar(['book', 'call'], en, {
      contact: { phone, phoneDisplay: '(555) 555-0100' },
      primaryAction: booking,
    });
    expect(links).toMatchObject([
      { href: booking.href, label: useTranslations(en).actionBar.book },
      { href: `tel:${phone}`, ariaLabel: useTranslations(en).a11y.callUs('(555) 555-0100') },
    ]);
  });

  it('uses the short label of the primary action in the bar only', () => {
    const site = { contact: {}, primaryAction: { label: 'contact', href: '/contact/' } } as const;
    const t = useTranslations(en);
    expect(primaryActionLink(en, site)?.label).toBe(t.actions.contact);
    expect(resolveActionBar(['book'], en, site)[0]?.label).toBe(t.actionBar.contact);
  });

  it('shows one button when booking and messaging lead to the same page', () => {
    const primaryAction = { label: 'contact', href: '/contact/' } as const;
    expect(hrefs({ contact: {}, primaryAction })).toEqual(['/contact/']);
  });
});
