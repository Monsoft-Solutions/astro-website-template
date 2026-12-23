import {
  legalDocument,
  legalTranslations,
  privacyContent,
  termsContent,
} from '@data/legal-content';
import type * as SiteDataModule from '@data/site-data';
import { describe, expect, it, vi } from 'vitest';

import { en, es } from './locales';

vi.mock('@data/site-data', async (importOriginal) => {
  const { siteData, ...rest } = await importOriginal<typeof SiteDataModule>();
  return {
    ...rest,
    siteData: {
      ...siteData,
      legal: { ...siteData.legal, company: 'Acme, Inc.', jurisdiction: 'the State of Delaware' },
      leadStorage: { enabled: true, retentionDays: 30 },
    },
  };
});

// Mocked before the documents are built, like the site data.
vi.mock('astro:env/client', () => ({ PUBLIC_TURNSTILE_SITE_KEY: 'key' }));

const text = JSON.stringify([privacyContent, termsContent]);

describe('legal text', () => {
  it('reads well for a company name that ends in a full stop', () => {
    expect(text).toContain('Acme, Inc.');
    expect(text).not.toContain('Inc..');
    expect(text).toContain('Acme, Inc., registered in the State of Delaware.');
  });

  it('claims no analytics that run without consent', () => {
    expect(text).not.toContain('privacy-respecting analytics');
  });

  it('marks the stored-forms section by id, for any form', () => {
    const section = privacyContent.sections.find(({ id }) => id === 'form-records');
    expect(section?.paragraphs.join(' ')).toContain('When you send a form');
  });

  it('promises no storage time that nothing enforces', () => {
    expect(text).not.toMatch(/\d+ months/);
    expect(text).toContain('deleted after 30 days');
  });

  it('says that Turnstile receives the address of the visitor', () => {
    const section = privacyContent.sections.find(({ id }) => id === 'form-protection');
    expect(section?.paragraphs.join(' ')).toMatch(/Cloudflare receives your IP address/);
  });

  it('falls back to the written language until a locale has a translation', () => {
    expect(legalDocument('privacy', es)).toEqual({ content: privacyContent, language: en });
    legalTranslations[es] = { terms: { ...termsContent, intro: 'Estos términos' } };
    expect(legalDocument('terms', es)).toMatchObject({
      content: { intro: 'Estos términos' },
      language: es,
    });
    expect(legalDocument('privacy', es).language).toBe(en);
    legalTranslations[es] = {};
  });
});
