import { findLaunchProblems, type LaunchInput } from '@data/launch-checks';
import { placeholders } from '@data/placeholders';
import { siteData } from '@data/site-data';
import { describe, expect, it } from 'vitest';

/** A finished site, whatever this repo's own `siteData` says. */
const ready: LaunchInput = {
  site: {
    ...siteData,
    name: 'Northside Bakery',
    url: 'https://northside-bakery.invalid',
    indexable: true,
    tagline: 'Bread, baked daily',
    description: 'A family bakery.',
    author: 'Northside Bakery',
    twitterHandle: undefined,
    defaultOgImageAlt: 'Northside Bakery',
    organizationDescription: 'A family bakery.',
    contact: {
      email: 'hello@northside-bakery.invalid',
      phone: '+13121440199',
      address: { city: 'Chicago', state: 'IL', zip: '60601', country: 'US' },
    },
    social: [],
    legal: { company: 'Northside Bakery LLC', year: 2026, country: 'US' },
    credits: undefined,
    analytics: undefined,
    i18n: undefined,
    explain: false,
    features: {
      ...siteData.features,
      careers: true,
      pricing: true,
      team: true,
      blog: true,
    },
  },
  sources: { 'src/data/legal-content.ts': "lastUpdated: '2026-02-01'" },
  assetHashes: { 'public/favicon.svg': 'own' },
  entries: { 'src/data/team/ana.mdx': '---\nname: Ana\n---\n' },
  sampleFaqs: false,
  samplePricing: false,
  workerName: 'northside-bakery',
  buildEnv: {},
  secretNames: new Set(['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL']),
  secretSource: 'on the Worker',
};

const entry = (frontmatter: string, text: string) => `---\n${frontmatter}\n---\n${text}\n`;
const problems = (change: Partial<LaunchInput>) =>
  findLaunchProblems({ ...ready, ...change })
    .filter(({ warning }) => !warning)
    .map(({ area, problem }) => `${area}: ${problem}`);
const site = (change: Partial<LaunchInput['site']>) =>
  problems({ site: { ...ready.site, ...change } });
const secretFix = (secretSource: LaunchInput['secretSource']) =>
  findLaunchProblems({ ...ready, secretNames: new Set(), secretSource })[0]?.fix;

describe('launch check', () => {
  it('passes a finished site', () => {
    expect(problems({})).toEqual([]);
  });

  it('only warns about forms without Turnstile', () => {
    const warnings = findLaunchProblems(ready).map(({ area, warning }) => [area, warning]);
    expect(warnings).toEqual([['Turnstile', true]]);
    const withTurnstile: LaunchInput = {
      ...ready,
      buildEnv: { PUBLIC_TURNSTILE_SITE_KEY: '0xAAAA' },
      secretNames: new Set([...ready.secretNames, 'TURNSTILE_SECRET_KEY']),
    };
    expect(findLaunchProblems(withTurnstile)).toEqual([]);
  });

  it('rejects a site that still explains itself', () => {
    expect(site({ explain: true })).toEqual([
      'explain: every area of the homepage still explains itself',
    ]);
  });

  it('finds placeholder values anywhere in the site data', () => {
    expect(site({ name: placeholders.name })).toEqual([
      'placeholder: siteData.name is still a template value',
    ]);
    expect(
      site({
        contact: { email: 'team@example.com', phone: placeholders.phone },
        social: [{ platform: 'GitHub', url: placeholders.githubUrl, label: 'Code' }],
        i18n: { es: { tagline: placeholders.taglineEs } },
      }),
    ).toEqual([
      'placeholder: siteData.contact.email is still a template value',
      'placeholder: siteData.contact.phone is still a template value',
      'placeholder: siteData.social.0.url is still a template value',
      'placeholder: siteData.i18n.es.tagline is still a template value',
    ]);
    expect(site({ contact: { phone: '+15555550110' } })).toEqual([
      'placeholder: siteData.contact.phone is a fictional 555 number',
    ]);
  });

  it('rejects an example domain and a noindex build', () => {
    expect(site({ url: placeholders.url })).toEqual(['domain: the site URL points at example.com']);
    expect(site({ indexable: false })).toEqual([
      'indexing: this build would be noindex and disallow all crawlers',
    ]);
  });

  it('finds template text, legal dates and shipped images', () => {
    const found = problems({
      sources: {
        'src/data/legal-content.ts': `lastUpdated: '${placeholders.legalDate}'; Replace this paragraph`,
        'src/data/placeholders.ts': 'A bike to borrow',
      },
      assetHashes: { 'public/favicon.svg': placeholders.assets['public/favicon.svg'] },
    });
    expect(found.map((line) => line.split(':', 1)[0])).toEqual(['copy', 'legal', 'brand image']);
  });

  it('finds catalog copy of sections that ship', () => {
    const [phrase] = placeholders.featureCopy.careers;
    const sources = { 'src/i18n/en.ts': phrase };
    expect(problems({ sources })).toEqual([`copy: template text "${phrase}…" in src/i18n/en.ts`]);
    const features = { ...ready.site.features, careers: false };
    expect(problems({ sources, site: { ...ready.site, features } })).toEqual([]);
  });

  it('reports sample entries only for sections that ship', () => {
    const entries = {
      'src/data/jobs/role.mdx': '---\nsample: True\n---\n',
      'src/data/team/draft.mdx': '---\nsample: true\ndraft: TRUE\n---\n',
    };
    expect(problems({ entries })).toEqual([
      'sample content: src/data/jobs/role.mdx is a shipped example',
    ]);
    const features = { ...ready.site.features, careers: false, pricing: false };
    expect(problems({ entries, samplePricing: true, site: { ...ready.site, features } })).toEqual(
      [],
    );
  });

  it('finds template text in published entries, outside code', () => {
    const body = `Replace this paragraph. Write to hello@example.com or ${placeholders.phoneDisplay}.`;
    expect(problems({ entries: { 'src/data/blog/hola.mdx': entry('title: Hola', body) } })).toEqual(
      [
        'copy: template text "Replace this paragraph…" in src/data/blog/hola.mdx',
        'copy: an example.com address in src/data/blog/hola.mdx',
        'copy: a 555 phone number in src/data/blog/hola.mdx',
      ],
    );
    expect(
      problems({
        entries: {
          'src/data/blog/draft.mdx': entry('draft: true', body),
          'src/data/blog/code.mdx': entry(
            'title: Code',
            '```\nfetch("https://example.com")\n```\nUse `hello@example.com`. Call (312) 144-0199.',
          ),
        },
      }),
    ).toEqual([]);
  });

  it('flags the shipped address and legal facts only as a set', () => {
    const { facts } = placeholders;
    const address = { city: 'Chicago', state: facts.state, zip: facts.zip, country: 'US' };
    const legal = { ...ready.site.legal, ...facts };
    expect(site({ contact: { address }, legal })).toEqual([
      'placeholder: siteData.contact.address has the template state and zip',
      'placeholder: siteData.legal has the template jurisdiction, entity type and founding year',
    ]);
    expect(
      site({
        contact: { address: { ...address, zip: '94103' } },
        legal: { ...legal, foundedYear: 2011 },
      }),
    ).toEqual([]);
  });

  it('says how to set a missing secret where the check looks for it', () => {
    expect(secretFix('on the Worker')).toBe(
      'pnpm exec cf workers secrets update RESEND_API_KEY --worker northside-bakery',
    );
    expect(secretFix('in the local env files')).toContain('.dev.vars');
  });

  it('wants the required secrets and complete optional services', () => {
    expect(problems({ secretNames: new Set() })).toHaveLength(3);
    expect(problems({ buildEnv: { PUBLIC_TURNSTILE_SITE_KEY: '0xAAAA' } })).toEqual([
      'Turnstile: PUBLIC_TURNSTILE_SITE_KEY is set but TURNSTILE_SECRET_KEY is not (on the Worker)',
    ]);
    expect(
      problems({ secretNames: new Set([...ready.secretNames, 'TURNSTILE_SECRET_KEY']) }),
    ).toHaveLength(1);
    expect(problems({ buildEnv: { PUBLIC_GA_MEASUREMENT_ID: 'G-XXXXXXXXXX' } })).toHaveLength(1);
    expect(problems({ buildEnv: { PUBLIC_GA_MEASUREMENT_ID: 'G-AB12CD34EF' } })).toEqual([]);
    expect(problems({ workerName: placeholders.workerName, leadStorage: {} })).toHaveLength(2);
  });
});
