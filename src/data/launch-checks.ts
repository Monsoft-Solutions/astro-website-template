/**
 * Finds what still ties a build to the template, or would break it in production.
 * Pure: `scripts/check-launch.mjs` gathers the input. Reports never contain secret values.
 */
import { placeholders } from './placeholders.ts';
import type { SiteData, SiteFeatures } from './site-data.ts';

export interface Problem {
  area: string;
  problem: string;
  fix: string;
  /** Worth knowing, but no reason to stop a deploy. */
  warning?: true;
}

export interface LaunchInput {
  site: SiteData;
  /** Source files under `src/`, by repo path. */
  sources: Record<string, string>;
  /** SHA-256 of the files in `public/` that have a shipped version. */
  assetHashes: Record<string, string>;
  /** Whole collection entry files, by repo path. */
  entries: Record<string, string>;
  sampleFaqs: boolean;
  samplePricing: boolean;
  workerName: string | undefined;
  /** Build-time variables the deploy will use. */
  buildEnv: Record<string, string | undefined>;
  /** Names of the server secrets that have a value. */
  secretNames: ReadonlySet<string>;
  /** Where `secretNames` were read from, for the report. */
  secretSource: 'on the Worker' | 'in the local env files';
  leadStorage?: { databaseId?: string };
}

const collectionFeatures: Record<string, keyof SiteFeatures | undefined> = {
  authors: 'blog',
  blog: 'blog',
  'case-studies': 'caseStudies',
  changelog: 'changelog',
  jobs: 'careers',
  locations: 'locations',
  services: 'services',
  team: 'team',
  testimonials: undefined,
};

const SITE_DATA = 'src/data/site-data.ts';
const requiredSecrets = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'];

/** 555 is the area code and exchange reserved for examples. */
const FICTIONAL_PHONE = /^\+1(?:555\d{7}|\d{3}55501\d{2})$/;

const placeholderStrings = new Set<string>(
  Object.values(placeholders as Record<string, unknown>).filter(
    (value): value is string => typeof value === 'string',
  ),
);

const EXAMPLE_ADDRESS = /(?:@|\/\/|\.)example\.(?:com|org|net)\b/i;

const isFictionalPhone = (value: string) => FICTIONAL_PHONE.test(value.replaceAll(/[\s().-]/g, ''));

/** North American numbers as prose writes them, with or without the `+1`. */
const PHONE_IN_TEXT = /(?:\+1[\s.-]*)?(?:\(\d{3}\)|\b\d{3})[\s.-]*\d{3}[\s.-]*\d{4}\b/g;

const hasFictionalPhone = (text: string) =>
  (text.match(PHONE_IN_TEXT) ?? []).some((found) =>
    isFictionalPhone(`+1${found.replace(/^\+1/, '')}`),
  );

function isPlaceholderText(value: string): boolean {
  return (
    placeholderStrings.has(value) ||
    EXAMPLE_ADDRESS.test(value) ||
    value.toLowerCase().includes(placeholders.name.toLowerCase()) ||
    isFictionalPhone(value)
  );
}

function stringsIn(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    stringsIn(child, path ? `${path}.${key}` : key),
  );
}

function siteProblems(site: SiteData): Problem[] {
  const problems: Problem[] = [];
  const host = new URL(site.url).hostname;
  if (/(?:^|\.)(?:example\.(?:com|org|net)|example|test|localhost)$/.test(host)) {
    problems.push({
      area: 'domain',
      problem: `the site URL points at ${host}`,
      fix: `set the production origin in \`deployment\` (${SITE_DATA}) or PUBLIC_SITE_URL`,
    });
  }
  if (!site.indexable) {
    problems.push({
      area: 'indexing',
      problem: 'this build would be noindex and disallow all crawlers',
      fix: 'unset PUBLIC_SITE_INDEXABLE for production',
    });
  }
  if (site.explain) {
    problems.push({
      area: 'explain',
      problem: 'every area of the homepage still explains itself',
      fix: `set \`explain: false\` in ${SITE_DATA}`,
    });
  }
  for (const [path, value] of stringsIn(site, '')) {
    if (path === 'url' || !isPlaceholderText(value)) continue;
    // A number of the site's own can still be one that nobody answers.
    const fictional = !placeholderStrings.has(value) && isFictionalPhone(value);
    problems.push({
      area: 'placeholder',
      problem: `siteData.${path} ${fictional ? 'is a fictional 555 number' : 'is still a template value'}`,
      fix: `replace it in ${SITE_DATA}, or remove it if the field is optional`,
    });
  }
  return problems;
}

/** Shipped values a real business can share, so only the whole untouched set counts. */
function factProblems({ contact, legal }: SiteData): Problem[] {
  const { facts } = placeholders;
  const problems: Problem[] = [];
  const { state, zip, city } = contact.address ?? {};
  if (city !== 'Beverly Hills' && state === facts.state && zip === facts.zip) {
    problems.push({
      area: 'placeholder',
      problem: 'siteData.contact.address has the template state and zip',
      fix: `replace them in ${SITE_DATA}, or remove the fields`,
    });
  }
  if (
    legal.jurisdiction === facts.jurisdiction &&
    legal.entityType === facts.entityType &&
    legal.foundedYear === facts.foundedYear
  ) {
    problems.push({
      area: 'placeholder',
      problem: 'siteData.legal has the template jurisdiction, entity type and founding year',
      fix: `replace them in ${SITE_DATA}; if all three are yours, write the jurisdiction in your own words`,
    });
  }
  return problems;
}

/** Entries that the build publishes: not a draft, and in a section that is on. */
function publishedEntries({ site, entries }: LaunchInput) {
  return Object.entries(entries)
    .map(([file, text]) => ({
      file,
      text,
      frontmatter: text.split(/^---\r?$/m, 2)[1] ?? '',
      feature: collectionFeatures[file.split('/', 3)[2] ?? ''],
    }))
    .filter(
      ({ feature, frontmatter }) =>
        (!feature || site.features[feature]) && !/^draft:\s*true\b/im.test(frontmatter),
    );
}

function entryTextProblems(input: LaunchInput): Problem[] {
  return publishedEntries(input).flatMap(({ file, text }) => {
    // Code samples may name example.com or a 555 number on purpose.
    const prose = text.replaceAll(/```[\s\S]*?```|`[^`\n]*`/g, ' ');
    const found = [
      ...placeholders.copy
        .filter((phrase) => prose.includes(phrase))
        .map((p) => `template text "${p}…"`),
      ...(EXAMPLE_ADDRESS.test(prose) ? ['an example.com address'] : []),
      ...(hasFictionalPhone(prose) ? ['a 555 phone number'] : []),
    ];
    return found.map((what) => ({
      area: 'copy',
      problem: `${what} in ${file}`,
      fix: 'write your own text',
    }));
  });
}

function fileProblems({ site, sources, assetHashes }: LaunchInput): Problem[] {
  const problems: Problem[] = [];
  const phrases = [
    ...placeholders.copy,
    ...Object.entries(placeholders.featureCopy).flatMap(([feature, copy]) =>
      site.features[feature as keyof SiteFeatures] ? copy : [],
    ),
  ];
  for (const [file, text] of Object.entries(sources)) {
    if (file === 'src/data/placeholders.ts') continue;
    for (const phrase of phrases) {
      if (!text.includes(phrase)) continue;
      problems.push({
        area: 'copy',
        problem: `template text "${phrase}…" in ${file}`,
        fix: 'write your own text',
      });
    }
  }
  const legal = 'src/data/legal-content.ts';
  if (sources[legal]?.includes(`'${placeholders.legalDate}'`)) {
    problems.push({
      area: 'legal',
      problem: `a legal page is still dated ${placeholders.legalDate}`,
      fix: `have the privacy policy and terms reviewed, then set \`lastUpdated\` in ${legal}`,
    });
  }
  const shipped: Record<string, string> = placeholders.assets;
  for (const [file, hash] of Object.entries(assetHashes)) {
    if (shipped[file] !== hash) continue;
    problems.push({
      area: 'brand image',
      problem: `${file} is the template's own`,
      fix: /favicon|apple-touch/.test(file)
        ? 'replace it with your icon'
        : 'replace it, or delete it with what uses it',
    });
  }
  return problems;
}

function sampleProblems(input: LaunchInput): Problem[] {
  const { site, sampleFaqs, samplePricing } = input;
  const problems: Problem[] = [];
  for (const { file, frontmatter, feature } of publishedEntries(input)) {
    if (!/^sample:\s*true\b/im.test(frontmatter)) continue;
    problems.push({
      area: 'sample content',
      problem: `${file} is a shipped example`,
      fix: `replace or delete it${feature ? `, or turn off features.${feature}` : ''}`,
    });
  }
  if (sampleFaqs) {
    problems.push({
      area: 'sample content',
      problem: 'the FAQ page has example questions',
      fix: 'write your own in src/data/faqs.ts and drop `sample`',
    });
  }
  if (samplePricing && site.features.pricing) {
    problems.push({
      area: 'sample content',
      problem: 'the pricing page has example plans',
      fix: 'write your own in src/data/pricing.ts and drop `sample`, or turn off features.pricing',
    });
  }
  return problems;
}

function serviceProblems(input: LaunchInput): Problem[] {
  const { site, buildEnv, secretNames, secretSource } = input;
  const problems: Problem[] = [];
  if (input.workerName === placeholders.workerName) {
    problems.push({
      area: 'deploy',
      problem: 'the Worker still has the template name',
      fix: 'rename `worker.name` in cloudflare.config.ts',
    });
  }
  const setSecret = (name: string) =>
    secretSource === 'on the Worker'
      ? `pnpm exec cf workers secrets update ${name} --worker ${input.workerName ?? '<worker-name>'}`
      : 'set it in .dev.vars, or run this check with --remote if the Worker already has it';
  for (const name of requiredSecrets) {
    if (secretNames.has(name)) continue;
    problems.push({
      area: 'secret',
      problem: `${name} is not set (${secretSource})`,
      fix: setSecret(name),
    });
  }

  const siteKey = buildEnv.PUBLIC_TURNSTILE_SITE_KEY;
  const hasSecret = secretNames.has('TURNSTILE_SECRET_KEY');
  if (Boolean(siteKey) !== hasSecret) {
    problems.push({
      area: 'Turnstile',
      problem: siteKey
        ? `PUBLIC_TURNSTILE_SITE_KEY is set but TURNSTILE_SECRET_KEY is not (${secretSource})`
        : 'TURNSTILE_SECRET_KEY is set but PUBLIC_TURNSTILE_SITE_KEY is not in the build',
      fix: 'set both keys, or neither',
    });
  }
  if (!siteKey && !hasSecret) {
    problems.push({
      area: 'Turnstile',
      problem: 'the forms have no protection against automated messages',
      fix: 'create a Turnstile widget and set both keys, and limit the rate of `/api/*` (reference/launch-checklist.md)',
      warning: true,
    });
  }
  if (siteKey && /^[123]x0{8}/.test(siteKey)) {
    problems.push({
      area: 'Turnstile',
      problem: 'PUBLIC_TURNSTILE_SITE_KEY is a Cloudflare test key',
      fix: 'use the key of your own widget',
    });
  }

  const measurementId = site.analytics?.ga4MeasurementId ?? buildEnv.PUBLIC_GA_MEASUREMENT_ID;
  if (measurementId && (!/^G-[A-Z0-9]{6,}$/.test(measurementId) || /^G-X+$/.test(measurementId))) {
    problems.push({
      area: 'analytics',
      problem: 'the GA4 measurement ID is not a real one',
      fix: 'set PUBLIC_GA_MEASUREMENT_ID to the G-… ID of the data stream, or leave it empty',
    });
  }

  if (site.indexNowKey && !/^[a-zA-Z0-9-]{8,128}$/.test(site.indexNowKey)) {
    problems.push({
      area: 'IndexNow',
      problem: 'indexNowKey is not 8 to 128 letters, digits or dashes',
      fix: `correct siteData.indexNowKey or INDEXNOW_KEY (${SITE_DATA})`,
    });
  }

  if (input.leadStorage && !input.leadStorage.databaseId) {
    problems.push({
      area: 'lead storage',
      problem: 'lead storage is on without a D1 database ID',
      fix: `set leadStorage.databaseId in ${SITE_DATA}`,
    });
  }
  return problems;
}

export function findLaunchProblems(input: LaunchInput): Problem[] {
  return [
    ...siteProblems(input.site),
    ...factProblems(input.site),
    ...fileProblems(input),
    ...entryTextProblems(input),
    ...sampleProblems(input),
    ...serviceProblems(input),
  ];
}
