import { siteData } from '@data/site-data';
import { type ContactInput, contactSchema } from '@schemas/contact';
import { sendContactEmail } from '@utils/email.server';
import { createFormHandler } from '@utils/form-handler.server';
import { storeThenSend } from '@utils/leads.server';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const { GET, POST } = createFormHandler({
  page: '/contact/',
  schema: contactSchema,
  submit: siteData.leadStorage?.enabled
    ? (input: ContactInput) => storeThenSend(env.LEADS_DB, input, sendContactEmail)
    : sendContactEmail,
});
