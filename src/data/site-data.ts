import { placeholders } from './placeholders.ts';

export interface SocialLink {
  platform: string;
  url: string;
  label: string;
}

export interface PostalAddressData {
  street?: string;
  city?: string;
  /** State / region / province. */
  state?: string;
  zip?: string;
  /** ISO 3166-1 alpha-2 country code (e.g. `US`). */
  country: string;
}

/**
 * Every field is optional: service-area businesses often publish no street
 * address, and some brands are email-only. Empty fields are omitted from the
 * UI and the JSON-LD graph rather than emitted blank.
 */
export interface ContactInfo {
  email?: string;
  /** E.164 (e.g. `+15551234567`). Used for `tel:` links and JSON-LD `telephone`. */
  phone?: string;
  /** Human-formatted phone shown in the UI (e.g. `+1 (555) 123-4567`). Defaults to `phone`. */
  phoneDisplay?: string;
  /** E.164 number that takes WhatsApp messages. The "message" action opens a chat with it. */
  whatsapp?: string;
  /** E.164 number that takes text messages; used by the "message" action when there is no WhatsApp. */
  sms?: string;
  address?: PostalAddressData;
}

/** A named place for `areaServed`. Plain strings are emitted as schema.org `Text`. */
export interface AreaServedPlace {
  type: 'City' | 'State' | 'Country' | 'AdministrativeArea' | 'Place';
  name: string;
}

export type AreaServed = string | AreaServedPlace;

/** A logo file under `public/`, with its own pixel size so the browser can reserve the space. */
export interface LogoImage {
  src: string;
  /** Version for `inverse` surfaces. Defaults to `src`. */
  srcInverse?: string;
  width: number;
  height: number;
}

export interface LogoSet {
  /** Primary logo — shown on light backgrounds. */
  light: string;
  /** Logo variant for dark backgrounds. Defaults to `light`. */
  dark?: string;
  /** Square mark (e.g. favicon source). Defaults to `light`. */
  mark?: string;
  /**
   * Picture in the header and footer. Leave it out to show `siteData.name` as text.
   * `includesName`: the picture spells the name, so the text is not repeated next to it.
   */
  header?: LogoImage & { includesName: boolean };
}

export interface LegalInfo {
  /** Registered legal entity name (may differ from `siteData.name`). */
  company: string;
  /** Current copyright year — usually `new Date().getFullYear()`. */
  year: number;
  /** ISO country code of the entity (e.g. `US`, `ES`). */
  country: string;
  /** Year the company/project was founded. Shown on About and in schema. */
  foundedYear?: number;
  /** Entity type: `LLC`, `Inc.`, `S.L.`, etc. */
  entityType?: string;
  /** Jurisdiction where the entity is registered (e.g. `Delaware, USA`). */
  jurisdiction?: string;
  /** Company registration number, if applicable. */
  registrationNumber?: string;
  /** Tax / VAT ID, if applicable. */
  taxId?: string;
  /** GDPR Art. 13 data controller details. */
  dataController?: {
    name: string;
    email: string;
  };
}

/** "Website by …" footer credit for whoever built the site. UTM params come from `creditHref()`. */
export interface SiteCredits {
  name: string;
  /** Bare URL, no query string. */
  url: string;
}

export interface AnalyticsConfig {
  /** GA4 Measurement ID (e.g. `G-XXXXXXXXXX`). Overrides `PUBLIC_GA_MEASUREMENT_ID` env var when set. */
  ga4MeasurementId?: string;
}

/** Stands in for `leadStorage.databaseId` on a machine; `cf` accepts only an ID there. */
export const LOCAL_DATABASE_ID = '11111111-1111-4111-8111-111111111111';

export interface LeadStorageConfig {
  /**
   * Keep a copy of every contact submission in Cloudflare D1, so a failed email does not
   * lose it. Adds the privacy text that says so. Off: no database binding at all.
   */
  enabled: boolean;
  /** Copies older than this are deleted by a daily job. */
  retentionDays: number;
  /** ID of the D1 database (`cf d1 create`). Not a secret. */
  databaseId?: string;
  /** A second database for Worker Previews. Without it previews store nothing. */
  previewDatabaseId?: string;
}

/**
 * Common schema.org `LocalBusiness` subtypes. Any other subtype from
 * https://schema.org/LocalBusiness#subtypes is accepted as a plain string.
 */
export type LocalBusinessSubtype =
  | 'LocalBusiness'
  | 'ProfessionalService'
  | 'HomeAndConstructionBusiness'
  | 'Dentist'
  | 'MedicalBusiness'
  | 'LegalService'
  | 'FinancialService'
  | 'InsuranceAgency'
  | 'RealEstateAgent'
  | 'HealthAndBeautyBusiness'
  | 'FoodEstablishment'
  | 'Store'
  | 'AutomotiveBusiness'
  | (string & {});

/** `Organization` for brands without a public location; anything else emits a LocalBusiness node of that type. */
export type BusinessType = 'Organization' | LocalBusinessSubtype;

export interface FounderInfo {
  name: string;
  url?: string;
}

/** `inverse` = dark background, light text. The colors are in `src/styles/global.css`. */
export type Surface = 'default' | 'inverse';

export interface HeaderConfig {
  surface: Surface;
  /** Show `contact.phone`: the number on wide screens, a call button on phones. */
  showPhone: boolean;
  /** Show the `primaryAction` button. */
  showAction: boolean;
}

export interface FooterConfig {
  surface: Surface;
}

/** The label is `t.actions[label]` in the UI catalog, and `t.actionBar[label]` in the action bar. */
export interface PrimaryAction {
  label: 'book' | 'quote' | 'start' | 'demo' | 'contact';
  /** Path without locale prefix (`/contact/`), or the full URL of a booking tool. */
  href: string;
}

export type ActionBarAction = 'call' | 'book' | 'message';

/** Bar fixed to the bottom of phone and tablet screens. */
export interface ActionBarConfig {
  /**
   * Shown in this order. `call` needs `contact.phone` and `book` needs `primaryAction`; they are
   * dropped without it. `message` opens WhatsApp or SMS when set, else the contact page.
   */
  actions: ActionBarAction[];
  /** Keep the bottom right corner free for a chat widget's button. */
  chatLauncher?: boolean;
}

/**
 * Optional site sections. A disabled section is removed everywhere at build
 * time: its routes are not generated (`src/features/<key>/pages/`), and nav,
 * footer, RSS, OG images, llms.txt, sitemap and search drop it too. Check a
 * flag with `isEnabled()` from `@utils/features`, never by reading this object.
 */
export interface SiteFeatures {
  /** `/blog/**`, author/tag/category archives, `/rss.xml` + per-locale feeds. */
  blog: boolean;
  /** `/search/` and the Pagefind index. */
  search: boolean;
  pricing: boolean;
  careers: boolean;
  caseStudies: boolean;
  team: boolean;
  changelog: boolean;
  /** `/services/` and one page per entry of the `services` collection. */
  services: boolean;
  /** `/locations/` and one page per entry of the `locations` collection. For two or more real branches. */
  locations: boolean;
}

/**
 * Marketing fields that may legitimately differ per locale. Org-level fields
 * (`name`, `url`, `contact`, `legal`, `social`) stay single-source — they
 * describe the entity, not its language.
 */
export type SiteDataOverridable = Pick<
  SiteData,
  'tagline' | 'description' | 'defaultOgImageAlt' | 'organizationDescription'
>;

export interface SiteData {
  /** Public brand name. Emitted as Organization `name`; `legal.company` becomes `legalName`. */
  name: string;
  /** Stands in for a long `name` in the header and in page titles (`Services | <shortName>`). */
  shortName?: string;
  /** Canonical origin, no trailing slash. Overridable per deployment via `PUBLIC_SITE_URL`. */
  url: string;
  /**
   * When false, every page is `noindex, nofollow` and robots.txt disallows
   * everything. Driven by `PUBLIC_SITE_INDEXABLE`; see `deployment` below.
   */
  indexable: boolean;
  /**
   * Whether AI vendors may train on the content. `'disallow'` adds the training
   * tokens to robots.txt; search and assistant bots stay allowed either way. It also
   * takes the site out of Gemini Apps answers, which Google ties to the same token.
   */
  aiTraining: 'allow' | 'disallow';
  tagline: string;
  description: string;
  /** Short language code (e.g. `en`). Default site language; per-request locale comes from `Astro.currentLocale`. */
  language: string;
  author: string;
  /** Twitter/X handle WITHOUT the `@` (e.g. `yourbrand`). Drives `twitter:site` + default `twitter:creator`. */
  twitterHandle?: string;
  defaultOgImage: string;
  /** Alt text for `defaultOgImage`. Falls back to `tagline`. */
  defaultOgImageAlt?: string;
  /** OG image dimensions (recommended: 1200). */
  defaultOgImageWidth?: number;
  /** OG image dimensions (recommended: 630). */
  defaultOgImageHeight?: number;
  /** Optional — overrides the `<meta name="theme-color">` default. */
  themeColor?: string;
  logo: LogoSet;
  /** Logo square dimensions (px) — required by Google Article/Organization rich result. Recommended: 512. */
  logoWidth?: number;
  logoHeight?: number;
  /**
   * Drives the business node in the JSON-LD graph. `'Organization'` emits an
   * Organization; any LocalBusiness subtype (e.g. `'Dentist'`) emits that type
   * with opening hours and price range.
   */
  businessType: BusinessType;
  /** Compact opening hours, e.g. `['Mo-Fr 09:00-17:00', 'Sa 10:00-14:00']`. LocalBusiness only. */
  openingHours?: string[];
  /** Free-text price band (e.g. `'$$'`). LocalBusiness only. */
  priceRange?: string;
  /** Regions the business serves. Use for service-area businesses that publish no street address. */
  areaServed?: AreaServed[];
  /** Optional founder, surfaced in Organization JSON-LD. */
  founder?: FounderInfo;
  /** Parent company, surfaced as `parentOrganization` in Organization JSON-LD. */
  parentOrganization?: { name: string; url?: string };
  /**
   * One-line description of the organization (distinct from the site tagline). Used in `Organization` JSON-LD.
   * Falls back to `description` when omitted.
   */
  organizationDescription?: string;
  contact: ContactInfo;
  social: SocialLink[];
  legal: LegalInfo;
  /** What the site most wants a visitor to do. Header button and the action bar's `book`. */
  primaryAction?: PrimaryAction;
  /**
   * The other button of the home hero and the pricing page's closing band, such as a demo page.
   * Left out, they lead to the prices and the contact page.
   */
  secondaryAction?: PrimaryAction;
  header: HeaderConfig;
  footer: FooterConfig;
  /** Leave out for no bar. A page can override it with BaseLayout's `actionBar` prop. */
  actionBar?: ActionBarConfig;
  /** Footer "Website by …" credit. Off when `undefined`. */
  credits?: SiteCredits;
  analytics?: AnalyticsConfig;
  /**
   * Turns on IndexNow: the deploy tells Bing and others which pages changed. Any 8 to 128
   * letters, digits or dashes; it is public, served at `/<key>.txt`.
   */
  indexNowKey?: string;
  leadStorage?: LeadStorageConfig;
  /**
   * The notes that say what each area of the template is for, and the switch in the header
   * between them and the site's own content. Only for the template itself: off, nothing of
   * `src/explain/` reaches the site. `pnpm check:launch` fails while it is on.
   */
  explain: boolean;
  /** Optional sections to ship. See `SiteFeatures`. */
  features: SiteFeatures;
  /**
   * Per-locale overrides for marketing fields. The `language` field
   * resolves from `Astro.currentLocale`; this overlay localizes the prose that
   * cannot be expressed via the UI catalog (taglines, descriptions, OG alt).
   */
  i18n?: Record<string, Partial<SiteDataOverridable>>;
}

/**
 * Reads a build-time variable from Vite (`import.meta.env`, includes `.env`
 * files) and falls back to `process.env`, because `astro.config.mjs` imports
 * this module before Vite's env is populated. `process` is probed through
 * `globalThis` so the module stays safe in a client bundle.
 */
function readBuildEnv(key: string): string | undefined {
  const viteValue = (import.meta.env as Record<string, string | undefined> | undefined)?.[key];
  if (viteValue !== undefined && viteValue !== '') return viteValue;
  const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
    ?.env;
  const nodeValue = nodeEnv?.[key];
  return nodeValue === '' ? undefined : nodeValue;
}

const indexableFlag = readBuildEnv('PUBLIC_SITE_INDEXABLE');
const isProductionBuild = (import.meta.env as { PROD?: boolean } | undefined)?.PROD !== false;

/**
 * Per-deployment overrides so preview/staging builds never emit production
 * canonicals or get indexed. Production: leave both unset. Preview: set
 * `PUBLIC_SITE_URL` to the preview origin and `PUBLIC_SITE_INDEXABLE=false`.
 * Without the flag, only production builds (`astro build`) are indexable.
 */
export const deployment = {
  siteUrl: (readBuildEnv('PUBLIC_SITE_URL') ?? placeholders.url).replace(/\/$/, ''),
  indexable: indexableFlag === undefined ? isProductionBuild : indexableFlag !== 'false',
} as const;

// Used twice each: here and in the social image's alt text.
const name = placeholders.name;
const tagline = placeholders.tagline;

export const siteData: SiteData = {
  name,
  url: deployment.siteUrl,
  indexable: deployment.indexable,
  aiTraining: 'allow',
  tagline,
  description: placeholders.description,
  language: 'en',
  author: placeholders.author,
  twitterHandle: placeholders.twitterHandle,
  /** Default when a page has no custom `/og/…` asset (e.g. utility routes). */
  defaultOgImage: '/og/index.png',
  defaultOgImageAlt: `${name} — ${tagline}`,
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
  themeColor: '#ffffff',
  logo: {
    light: '/favicon.svg',
    dark: '/favicon.svg',
    mark: '/favicon.svg',
  },
  logoWidth: 512,
  logoHeight: 512,
  businessType: 'Organization',
  organizationDescription: placeholders.organizationDescription,
  contact: {
    email: placeholders.email,
    phone: placeholders.phone,
    phoneDisplay: placeholders.phoneDisplay,
    address: {
      street: placeholders.street,
      city: placeholders.city,
      state: placeholders.facts.state,
      zip: placeholders.facts.zip,
      country: 'US',
    },
  },
  social: [
    { platform: 'Twitter', url: placeholders.twitterUrl, label: 'Follow us on Twitter' },
    { platform: 'GitHub', url: placeholders.githubUrl, label: 'View our GitHub' },
    {
      platform: 'LinkedIn',
      url: placeholders.linkedinUrl,
      label: 'Connect on LinkedIn',
    },
  ],
  legal: {
    company: placeholders.company,
    year: new Date().getFullYear(),
    country: 'US',
    foundedYear: placeholders.facts.foundedYear,
    entityType: placeholders.facts.entityType,
    jurisdiction: placeholders.facts.jurisdiction,
    dataController: {
      name: placeholders.company,
      email: placeholders.privacyEmail,
    },
  },
  primaryAction: { label: 'book', href: '/contact/' },
  header: { surface: 'default', showPhone: false, showAction: true },
  footer: { surface: 'default' },
  explain: true,
  // Off. `{ name: 'Your studio', url: 'https://your-studio.example' }` adds "Website by …".
  credits: undefined,
  indexNowKey: readBuildEnv('INDEXNOW_KEY'),
  leadStorage: {
    enabled: readBuildEnv('PUBLIC_LEAD_STORAGE') === 'true',
    retentionDays: 365,
  },
  features: {
    blog: true,
    search: true,
    pricing: true,
    careers: true,
    caseStudies: true,
    team: true,
    changelog: true,
    services: true,
    locations: false,
  },
  i18n: {
    es: {
      tagline: placeholders.taglineEs,
      description: placeholders.descriptionEs,
      defaultOgImageAlt: `${name} — ${placeholders.taglineEs}`,
      organizationDescription: placeholders.organizationDescriptionEs,
    },
  },
};
