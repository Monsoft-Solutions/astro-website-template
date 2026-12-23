import type { PrimaryAction } from '@data/site-data';
import type { EmploymentType, SalaryUnit } from '@utils/jsonld';
import type { PointItem } from '@utils/section-types';

export type { Locale } from './config';
export { defaultLocale, locales } from './config';

/** Recursive Partial that preserves function-valued and Date leaves. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any` is required to match all function shapes; preserved structurally
export type DeepPartial<T> = T extends (...args: any[]) => any
  ? T
  : T extends Date
    ? T
    : T extends object
      ? { [P in keyof T]?: DeepPartial<T[P]> }
      : T;

export interface Translations {
  nav: {
    home: string;
    pricing: string;
    caseStudies: string;
    blog: string;
    about: string;
    faq: string;
    contact: string;
    search: string;
    team: string;
    careers: string;
    changelog: string;
    services: string;
    locations: string;
  };
  /** Labels of `siteData.primaryAction`, by its `label`. */
  actions: Record<PrimaryAction['label'], string>;
  /** The same and the other actions in the mobile action bar: up to 11 letters to a word. */
  actionBar: Record<PrimaryAction['label'] | 'call' | 'message', string>;
  footer: {
    /** Under the last area: opening hours, or what else people scroll down for. */
    note: string;
    site: string;
    more: string;
    visit: string;
    /** A line at the very end, such as a license number. Empty for none. */
    notice: string;
    legal: string;
    privacy: string;
    terms: string;
    allRightsReserved: string;
    builtBy: string;
  };
  /** Puts quotation marks around what a customer said. */
  quote: (text: string) => string;
  blog: {
    pagination: {
      prev: string;
      next: string;
      pageOf: (current: number, last: number) => string;
    };
    related: string;
    share: string;
    copyLink: string;
    /** Names of the lines under an article. */
    writtenBy: string;
    subjects: string;
    copied: string;
    tableOfContents: string;
    postsBy: (name: string) => string;
    loadingMore: string;
    authors: string;
    categories: string;
    tags: string;
    rss: string;
    pageSuffix: (n: number) => string;
    minRead: (n: number) => string;
    updatedOn: (date: string) => string;
    /** Precedes the author's linked name. */
    by: string;
    /** Precedes the reviewer's linked name. */
    reviewedBy: string;
    postsReviewedBy: (name: string) => string;
    shareOnX: string;
    shareOnLinkedIn: string;
    shareOnFacebook: string;
    postCountSingular: string;
    postCountPlural: string;
    reviewedCount: (n: number) => string;
  };
  forms: {
    /** After the label of a field that may stay empty. */
    optional: string;
    honeypot: string;
    noScript: string;
    /** Followed by the contact email. */
    noScriptEmail: string;
    fieldErrors: {
      /** For a field without a `requiredMessage` of its own. */
      required: string;
      email: string;
      tooShort: (min: number) => string;
      tooLong: (max: number) => string;
      invalid: string;
    };
    success: string;
    error: string;
    reasons: {
      validation: string;
      captcha: string;
      send: string;
      server: string;
    };
  };
  consent: {
    title: string;
    description: string;
    privacyLinkLabel: string;
    accept: string;
    decline: string;
    settings: string;
  };
  social: {
    twitter: string;
    github: string;
    linkedin: string;
    website: string;
    email: string;
  };
  auth: {
    menu: string;
    close: string;
    skipToContent: string;
  };
  /** Accessible names for landmarks and icon-only controls. */
  a11y: {
    mainNavigation: string;
    mobileNavigation: string;
    languageSwitcher: string;
    breadcrumb: string;
    pagination: string;
    blogSections: string;
    callUs: (phone: string) => string;
    /** Name of the mobile action bar. */
    quickActions: string;
    /** Read after the label of a link that leaves in a new tab. */
    newTab: string;
  };
  pages: {
    home: {
      features: { heading: string; note: string; items: PointItem[] };
      services: { heading: string; note: string; all: string };
      caseStudies: {
        /** Above the list, when no case study has a `story`. */
        heading: string;
        all: string;
        read: string;
        steps: { before: string; work: string; after: string };
      };
      /** Read by screen readers only. */
      testimonials: { heading: string };
      pricing: { heading: string };
      questions: { heading: string; note: string; all: string };
      posts: { heading: string; note: string; all: string };
      team: { heading: string; all: string };
      locations: { heading: string; all: string };
      contact: { heading: string; note: string };
      seePricing: string;
      seeIncluded: string;
    };
    about: {
      heading: string;
      intro: (siteName: string) => string;
      story: { heading: string; steps: { name: string; text: string }[] };
      ourValues: string;
      valuesNote: string;
      values: { title: string; desc: string }[];
      closing: { heading: string; note: string };
    };
    contact: {
      heading: string;
      description: (siteName: string) => string;
      email: string;
      phone: string;
      address: string;
      name: string;
      nameHint: string;
      /** Says what to write when the field is empty. */
      nameRequired: string;
      emailHint: string;
      emailRequired: string;
      message: string;
      messageHint: string;
      sendMessage: string;
      sendButton: string;
      intro: string;
    };
    faq: {
      heading: string;
      description: (siteName: string) => string;
      intro: string;
      cantFind: string;
      getInTouch: string;
      generalCategory: string;
    };
    pricing: {
      heading: string;
      subheading: string;
      needCustom: string;
      customDescription: string;
      talkToSales: string;
      /** The table that compares the plans, when `pricing.ts` has one. */
      featureComparison: string;
      comparisonNote: string;
      feature: string;
      questions: string;
    };
    search: {
      heading: string;
      description: string;
      intro: string;
      /** Under “No results”: what to try, and the link to the contact page. */
      nothing: string;
      askUs: string;
      unavailable: string;
      noScript: string;
    };
    privacy: {
      heading: string;
      description: (siteName: string) => string;
      lastUpdated: (date: string) => string;
    };
    terms: {
      heading: string;
      description: (siteName: string) => string;
      lastUpdated: (date: string) => string;
    };
    notFound: {
      title: string;
      description: string;
      pageNotFound: string;
      copy: string;
      backHome: string;
      search: string;
    };
    serverError: {
      title: string;
      description: string;
      heading: string;
      copy: string;
      backHome: string;
      contactSupport: string;
    };
    changelog: {
      heading: string;
      description: (siteName: string) => string;
      note: string;
      empty: string;
      breaking: string;
      types: Record<'added' | 'changed' | 'fixed' | 'removed' | 'deprecated' | 'security', string>;
    };
    team: {
      heading: string;
      description: (siteName: string) => string;
      note: string;
      empty: string;
    };
    careers: {
      heading: string;
      description: (siteName: string) => string;
      openRoles: string;
      openRolesNote: string;
      empty: string;
      dontSeeRole: string;
      alwaysInterested: string;
      reachOut: string;
      /** Headline of the facts, and the name of each. */
      facts: {
        heading: string;
        team: string;
        place: string;
        contract: string;
        pay: string;
      };
      whatYoullDo: string;
      whatWereLooking: string;
      moreAboutRole: string;
      applyForRole: string;
      applyClosing: { heading: string; note: string };
      remote: string;
      employmentTypes: Record<EmploymentType, string>;
      /** Read after a slash: `$25 / hour`. */
      salaryUnits: Record<SalaryUnit, string>;
      salaryFrom: (amount: string) => string;
    };
    caseStudies: {
      heading: string;
      description: (siteName: string) => string;
      empty: string;
      closing: string;
    };
    services: {
      heading: string;
      description: (siteName: string) => string;
      empty: string;
      included: string;
      price: string;
      priceFrom: (price: string) => string;
      area: string;
      availableAt: string;
      others: string;
      closing: string;
      ctaDescription: string;
    };
    locations: {
      heading: string;
      description: (siteName: string) => string;
      empty: string;
      visit: string;
      hours: string;
      closed: string;
      directions: string;
      services: string;
      others: string;
    };
    blogIndex: {
      heading: string;
      description: (siteName: string) => string;
      pageDescription: (siteName: string, page: number) => string;
    };
    blogCategory: {
      /** For the browser tab and search results; the page's headline is the category itself. */
      heading: (cat: string) => string;
      intro: string;
      description: (cat: string, siteName: string) => string;
    };
    blogTag: {
      heading: (tag: string) => string;
      intro: string;
      description: (tag: string, siteName: string) => string;
    };
    blogAuthors: {
      heading: string;
      description: (siteName: string) => string;
      meet: (siteName: string) => string;
    };
    blogCategories: {
      heading: string;
      description: (siteName: string) => string;
      browse: string;
    };
    blogTags: {
      heading: string;
      description: (siteName: string) => string;
      browse: string;
    };
  };
}
