import { siteData } from '@data/site-data';
import type { Locale } from '@i18n/index';
import { PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client';

export interface LegalSection {
  /** Anchor, also what `pnpm test:leads` looks for. */
  id?: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  /** ISO date the document was last reviewed (YYYY-MM-DD). Update when content changes. */
  lastUpdated: string;
  /** Short intro shown above the section list. */
  intro: string;
  sections: LegalSection[];
}

const company = siteData.legal.company;
const siteName = siteData.name;
const siteUrl = siteData.url;
const { leadStorage } = siteData;
const contactEmail = siteData.contact.email ?? siteData.legal.dataController?.email ?? siteUrl;
const dataControllerEmail = siteData.legal.dataController?.email ?? contactEmail;
const jurisdiction = siteData.legal.jurisdiction ?? siteData.legal.country;

/**
 * Privacy policy content — branded template copy. REVIEW WITH LEGAL COUNSEL
 * before publishing. Customize specifics (subprocessors, retention periods,
 * cookie categories) for your operation.
 */
export const privacyContent: LegalDocument = {
  lastUpdated: '2025-01-01',
  intro: `This Privacy Policy describes how ${company} ("we", "us", "our") collects, uses, and shares personal information when you visit ${siteUrl} or interact with ${siteName}.`,
  sections: [
    {
      heading: 'Information we collect',
      paragraphs: [
        'We collect information you provide directly — for example, when you contact us through the website or request support. This typically includes your name, email address, and the content of your message.',
        'When you visit the site, our hosting provider processes technical data such as your IP address, browser type, the page requested and the referring URL, to deliver and protect it. If the site offers analytics, they run only after you accept them in the consent banner.',
      ],
    },
    {
      heading: 'How we use information',
      paragraphs: [
        'We use the information we collect to respond to your inquiries, improve the website, keep it secure, and comply with legal obligations. We do not sell personal information.',
      ],
    },
    {
      heading: 'Cookies and analytics',
      paragraphs: [
        'The site may use cookies or similar technologies to remember your preferences and to measure usage. You can control cookie behavior through your browser and, when applicable, via the consent banner shown on your first visit.',
      ],
    },
    {
      heading: 'Data retention',
      paragraphs: [
        'We retain personal information only as long as necessary to fulfill the purposes described in this policy, or as required by law. That includes the email that a form on this site sends us.',
      ],
    },
    ...(leadStorage?.enabled
      ? [
          {
            id: 'form-records',
            heading: 'Form records',
            paragraphs: [
              `When you send a form on this site, besides that email we keep a copy of it (what you filled in, such as your name, email address and message, with the language and the time) in a database hosted by Cloudflare, so your request is not lost if the email fails. That copy is deleted after ${String(leadStorage.retentionDays)} days. To have it deleted sooner, write to ${dataControllerEmail}.`,
            ],
          },
        ]
      : []),
    ...(PUBLIC_TURNSTILE_SITE_KEY
      ? [
          {
            id: 'form-protection',
            heading: 'Protection against automated messages',
            paragraphs: [
              'Our forms use Cloudflare Turnstile to check that a person is sending them. For that check, Cloudflare receives your IP address and technical data about your browser and device when you open a page with a form and when you send it.',
            ],
          },
        ]
      : []),
    {
      heading: 'Your rights',
      paragraphs: [
        `Depending on your jurisdiction, you may have rights to access, correct, delete, or port your personal information, and to object to or restrict certain processing. To exercise any of these rights, contact us at ${dataControllerEmail}.`,
      ],
    },
    {
      heading: 'Third-party services',
      paragraphs: [
        'We may use third-party service providers (for example, for email delivery and analytics) who process information on our behalf under contractual obligations. Replace this paragraph with the list of subprocessors your site uses.',
      ],
    },
    {
      heading: 'Contact',
      paragraphs: [
        `Questions about this Privacy Policy can be sent to ${dataControllerEmail}. We are the data controller for the purposes of this policy. Our registered entity is ${company}, registered in ${jurisdiction}.`,
      ],
    },
  ],
};

/**
 * Terms of service — branded template copy. REVIEW WITH LEGAL COUNSEL before
 * publishing. Replace jurisdiction-specific clauses and service-specific terms.
 */
export const termsContent: LegalDocument = {
  lastUpdated: '2025-01-01',
  intro: `These Terms of Service ("Terms") govern your access to and use of ${siteUrl} and any services that ${company} offers through it.`,
  sections: [
    {
      heading: 'Acceptance of terms',
      paragraphs: [
        `By accessing or using ${siteName}, you agree to be bound by these Terms. If you do not agree, do not use the site.`,
      ],
    },
    {
      heading: 'Use of the site',
      paragraphs: [
        'You agree to use the site only for lawful purposes and in a way that does not infringe the rights of others or restrict their use and enjoyment of the site. You must not attempt to gain unauthorized access, disrupt service, or misuse any feature.',
      ],
    },
    {
      heading: 'Intellectual property',
      paragraphs: [
        `All content on ${siteName}, including text, graphics, logos, and software, is the property of ${company} or its licensors and is protected by applicable intellectual property laws.`,
      ],
    },
    {
      heading: 'Disclaimers',
      paragraphs: [
        'The site is provided "as is" without warranties of any kind, express or implied. We do not warrant that the site will be uninterrupted, error-free, or free of harmful components.',
      ],
    },
    {
      heading: 'Limitation of liability',
      paragraphs: [
        `To the maximum extent permitted by law, ${company} shall not be liable for any indirect, incidental, consequential, or punitive damages arising out of or related to your use of the site.`,
      ],
    },
    {
      heading: 'Changes to these terms',
      paragraphs: [
        'We may update these Terms from time to time. Material changes will be indicated by updating the "Last updated" date at the top of this page. Continued use of the site constitutes acceptance of the revised Terms.',
      ],
    },
    {
      heading: 'Governing law',
      paragraphs: [
        `These Terms are governed by the laws of ${jurisdiction}, without regard to its conflict of laws principles. Exclusive jurisdiction and venue for any dispute shall lie in the courts located in ${jurisdiction}.`,
      ],
    },
    {
      heading: 'Contact',
      paragraphs: [`Questions about these Terms can be sent to ${contactEmail}.`],
    },
  ],
};

/**
 * Reviewed translations, by locale. A locale without one shows the documents above, marked
 * with their language. Keep the same section `id`s in a translation.
 */
export const legalTranslations: Partial<
  Record<Locale, Partial<Record<'privacy' | 'terms', LegalDocument>>>
> = {};

export function legalDocument(
  kind: 'privacy' | 'terms',
  locale: Locale,
): { content: LegalDocument; language: string } {
  const translated = legalTranslations[locale]?.[kind];
  if (translated) return { content: translated, language: locale };
  const content = kind === 'privacy' ? privacyContent : termsContent;
  // The language the documents above are written in, which a site may not ship.
  return { content, language: 'en' };
}
