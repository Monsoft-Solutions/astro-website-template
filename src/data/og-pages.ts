import { type Locale, useTranslations } from '@i18n/index';
import { type Feature, withEnabledFeatures } from '@utils/features';
import { resolveSiteForLocale } from '@utils/i18n';

export interface OgPage {
  slug: string;
  title: string;
  description: string;
  /** Optional section the page belongs to; no image is emitted when it is disabled. */
  feature?: Feature;
}

/**
 * Marketing pages that receive a static `/og/<slug>.png` image (default locale)
 * or `/og/<locale>/<slug>.png` (non-default locales). When you add a key static
 * page, extend the catalog under `t.pages.<page>.heading`/`description` and
 * register it here so the OG generator emits one PNG per locale.
 */
export function getOgPages(locale: Locale): OgPage[] {
  const t = useTranslations(locale);
  const s = resolveSiteForLocale(locale);
  return withEnabledFeatures<OgPage>([
    { slug: 'index', title: s.tagline, description: s.description },
    { slug: 'about', title: t.nav.about, description: t.pages.about.intro(s.name) },
    { slug: 'contact', title: t.nav.contact, description: t.pages.contact.description(s.name) },
    {
      slug: 'faq',
      title: t.pages.faq.heading,
      description: t.pages.faq.description(s.name),
    },
    {
      slug: 'pricing',
      title: t.nav.pricing,
      description: t.pages.pricing.subheading,
      feature: 'pricing',
    },
    {
      slug: 'careers',
      title: t.nav.careers,
      description: t.pages.careers.description(s.name),
      feature: 'careers',
    },
    {
      slug: 'case-studies',
      title: t.nav.caseStudies,
      description: t.pages.caseStudies.description(s.name),
      feature: 'caseStudies',
    },
    {
      slug: 'services',
      title: t.nav.services,
      description: t.pages.services.description(s.name),
      feature: 'services',
    },
    {
      slug: 'locations',
      title: t.nav.locations,
      description: t.pages.locations.description(s.name),
      feature: 'locations',
    },
    {
      slug: 'team',
      title: t.nav.team,
      description: t.pages.team.description(s.name),
      feature: 'team',
    },
    {
      slug: 'changelog',
      title: t.pages.changelog.heading,
      description: t.pages.changelog.description(s.name),
      feature: 'changelog',
    },
  ]);
}
