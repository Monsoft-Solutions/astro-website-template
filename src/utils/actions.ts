import { type ActionBarAction, type PrimaryAction, siteData } from '@data/site-data';
import { type Locale, useTranslations } from '@i18n/index';
import { phoneHref, phoneLabel } from '@utils/contact';
import { getLocalizedPath } from '@utils/i18n';
import { isExternalHref } from '@utils/links';

export interface ActionLink {
  label: string;
  href: string;
  /** Iconify name. */
  icon: string;
  /** Set when the label alone doesn't say enough, e.g. which number is called. */
  ariaLabel?: string;
}

type ActionSite = Pick<typeof siteData, 'contact' | 'primaryAction' | 'secondaryAction'>;

export function callAction(locale: Locale, site: ActionSite = siteData): ActionLink | undefined {
  const { phone } = site.contact;
  if (!phone) return;
  const t = useTranslations(locale);
  return {
    label: t.actionBar.call,
    href: phoneHref(phone),
    icon: 'lucide:phone',
    ariaLabel: t.a11y.callUs(phoneLabel(site.contact) ?? phone),
  };
}

const actionIcons: Record<PrimaryAction['label'], string> = {
  book: 'lucide:calendar-check',
  quote: 'lucide:mail',
  start: 'lucide:rocket',
  demo: 'lucide:presentation',
  contact: 'lucide:mail',
};

function actionLink(locale: Locale, action: PrimaryAction | undefined): ActionLink | undefined {
  if (!action) return;
  const { label, href } = action;
  return {
    label: useTranslations(locale).actions[label],
    href: isExternalHref(href) ? href : getLocalizedPath(href, locale),
    icon: actionIcons[label],
  };
}

export function primaryActionLink(
  locale: Locale,
  site: ActionSite = siteData,
): ActionLink | undefined {
  return actionLink(locale, site.primaryAction);
}

/** The primary action with a label short enough for the bar. */
function bookAction(locale: Locale, site: ActionSite): ActionLink | undefined {
  const link = primaryActionLink(locale, site);
  if (!link || !site.primaryAction) return;
  return { ...link, label: useTranslations(locale).actionBar[site.primaryAction.label] };
}

function messageAction(locale: Locale, site: ActionSite): ActionLink {
  const { whatsapp, sms } = site.contact;
  const base = {
    label: useTranslations(locale).actionBar.message,
    icon: 'lucide:message-circle',
  };
  if (whatsapp) {
    return { ...base, href: `https://wa.me/${whatsapp.replace(/\D/g, '')}` };
  }
  if (sms) return { ...base, href: `sms:${sms}` };
  return { ...base, href: getLocalizedPath('/contact/', locale) };
}

/** Links for the mobile action bar, without the ones this site has no data for. */
export function resolveActionBar(
  actions: readonly ActionBarAction[],
  locale: Locale,
  site: ActionSite = siteData,
): ActionLink[] {
  const links: ActionLink[] = [];
  for (const action of actions) {
    let link: ActionLink | undefined;
    if (action === 'call') link = callAction(locale, site);
    else if (action === 'book') link = bookAction(locale, site);
    else link = messageAction(locale, site);
    // "Message" and "Get in touch" can both lead to the contact page.
    if (link && links.every(({ href }) => href !== link.href)) links.push(link);
  }
  return links;
}

export function contactLink(locale: Locale): ActionLink {
  return {
    label: useTranslations(locale).actions.contact,
    href: getLocalizedPath('/contact/', locale),
    icon: actionIcons.contact,
  };
}

/** The primary action, or the contact page on a site without one. */
export function mainAction(locale: Locale, site: ActionSite = siteData): ActionLink {
  return primaryActionLink(locale, site) ?? contactLink(locale);
}

/** `siteData.secondaryAction`, unless it only repeats the button it would sit next to. */
function secondaryActionLink(
  locale: Locale,
  site: ActionSite,
  primary: ActionLink,
): ActionLink | undefined {
  const link = actionLink(locale, site.secondaryAction);
  return link?.href === primary.href ? undefined : link;
}

/** The two buttons of the home page's hero. */
export function heroActions(locale: Locale, pricing: boolean, site: ActionSite = siteData) {
  const t = useTranslations(locale);
  const primary = mainAction(locale, site);
  let fallback = { href: getLocalizedPath('/contact/', locale), label: t.actions.contact };
  if (primary.href === fallback.href) {
    fallback = { href: getLocalizedPath('/about/', locale), label: t.nav.about };
  }
  if (pricing) {
    fallback = { href: getLocalizedPath('/pricing/', locale), label: t.pages.home.seePricing };
  }
  return { primary, secondary: secondaryActionLink(locale, site, primary) ?? fallback };
}

/** The primary action beside the home page's form, unless it only leads to that same form. */
export function closingAction(locale: Locale, site: ActionSite = siteData): ActionLink | undefined {
  const primary = primaryActionLink(locale, site);
  return primary?.href === contactLink(locale).href ? undefined : primary;
}

/** The button under the plans. */
export function pricingBandAction(locale: Locale, site: ActionSite = siteData) {
  return (
    actionLink(locale, site.secondaryAction) ?? {
      href: getLocalizedPath('/contact/', locale),
      label: useTranslations(locale).pages.pricing.talkToSales,
    }
  );
}

/**
 * Where a plan's button leads: the plan's own `href`; else the primary action for a plan with
 * its own `ctaLabel`; else the contact page, which is what "Talk to sales" promises.
 * `?plan=<slug>` is added to whatever query the URL has.
 */
export function planHref(
  plan: { slug: string; href?: string; ctaLabel?: string },
  locale: Locale,
  site: Pick<typeof siteData, 'primaryAction' | 'url'> = siteData,
): string {
  const followed = plan.ctaLabel ? site.primaryAction?.href : undefined;
  const target = plan.href ?? followed ?? '/contact/';
  const external = isExternalHref(target);
  const url = new URL(external ? target : getLocalizedPath(target, locale), site.url);
  url.searchParams.set('plan', plan.slug);
  return external ? url.href : `${url.pathname}${url.search}${url.hash}`;
}
