import type { ContactInfo, SiteFeatures } from '@data/site-data';

/** Things that ship switched off or empty but are tested anyway, merged into `siteData`. */
export const siteOverrides = {
  features: { locations: true } satisfies Partial<SiteFeatures>,
  contact: { whatsapp: '+15555550100' } satisfies ContactInfo,
};
