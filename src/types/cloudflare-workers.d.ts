/** The generated Workers types clash with the DOM types, so the bindings read in `src/` are named here. */
declare module 'cloudflare:workers' {
  import type { LeadDatabase } from '@utils/leads.server';

  export const env: { LEADS_DB?: LeadDatabase; PREVIEW_DEPLOYMENT?: string };
}
