import { siteData } from '@data/site-data';
import { addressLines, mapsHref, phoneHref, phoneLabel } from '@utils/contact';
import { creditHref } from '@utils/credits';
import { describe, expect, it } from 'vitest';

describe('contact helpers', () => {
  it('builds a dialable tel: link from a formatted number', () => {
    expect(phoneHref('+1 (555) 123-4567')).toBe('tel:+15551234567');
  });

  it('prefers the display number', () => {
    expect(phoneLabel({ phone: '+15551234567', phoneDisplay: '(555) 123-4567' })).toBe(
      '(555) 123-4567',
    );
    expect(phoneLabel({ phone: '+15551234567' })).toBe('+15551234567');
  });

  it('skips missing address parts without stray separators', () => {
    expect(addressLines({})).toEqual([]);
    expect(addressLines({ address: { state: 'CA', country: 'US' } }, 'ES')).toEqual(['CA', 'US']);
    expect(
      addressLines(
        {
          address: { street: '1 Main St', city: 'Anytown', zip: '90210', country: 'US' },
        },
        'ES',
      ),
    ).toEqual(['1 Main St', 'Anytown, 90210', 'US']);
  });

  it("leaves the site's own country off the displayed address", () => {
    const address = { city: 'Anytown', country: siteData.legal.country };
    expect(addressLines({ address })).toEqual(['Anytown']);
  });

  it('searches the map for the business at its address', () => {
    const url = new URL(mapsHref('Café & Co', { street: '1 Main St', country: 'US' }));
    expect(url.searchParams.get('query')).toBe('Café & Co, 1 Main St, US');
  });
});

describe('creditHref', () => {
  it('attributes the visit to the site hostname without www', () => {
    const url = new URL(
      creditHref({ name: 'Agency', url: 'https://agency.test/' }, 'https://www.example.com'),
    );
    expect(url.origin).toBe('https://agency.test');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      utm_source: 'example.com',
      utm_medium: 'referral',
      utm_campaign: 'footer-credit',
    });
  });
});
