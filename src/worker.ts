/**
 * Worker entry used only while lead storage is on (see `cloudflare.config.ts`): Astro's own
 * request handler plus the daily purge of old submissions.
 */
import { handle } from '@astrojs/cloudflare/handler';
import { siteData } from '@data/site-data';
import { purgeOldLeads } from '@utils/leads.server';
import { env } from 'cloudflare:workers';

export default {
  fetch: handle,
  async scheduled() {
    if (env.LEADS_DB) await purgeOldLeads(env.LEADS_DB, siteData.leadStorage?.retentionDays ?? 365);
  },
};
