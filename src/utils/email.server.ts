import { siteData } from '@data/site-data';
import type { ContactInput } from '@schemas/contact';
import {
  CONTACT_FROM_EMAIL,
  CONTACT_FROM_NAME,
  CONTACT_TO_EMAIL,
  RESEND_API_KEY,
} from 'astro:env/server';
import { Resend } from 'resend';

interface Notification {
  subject: string;
  /** The visitor's address, so the reader can answer directly. */
  replyTo: string;
  lines: string[];
}

/**
 * Email a form submission to the site owner via Resend (fetch-based, runs on Workers).
 * Requires `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL`;
 * `CONTACT_FROM_NAME` defaults to `siteData.name`.
 */
async function sendNotification({
  subject,
  replyTo,
  lines,
}: Notification): Promise<{ ok: boolean }> {
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error('[email] RESEND_API_KEY, CONTACT_TO_EMAIL or CONTACT_FROM_EMAIL is not set.');
    return { ok: false };
  }

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: `${CONTACT_FROM_NAME ?? siteData.name} <${CONTACT_FROM_EMAIL}>`,
    to: CONTACT_TO_EMAIL,
    replyTo,
    subject,
    text: [...lines, '', '—', `Sent from ${siteData.name} (${siteData.url})`].join('\n'),
  });

  // Not `error.message`: Resend quotes rejected values, such as the visitor's address, in it.
  if (error) console.error('[email] Resend error:', error.name, error.statusCode);
  return { ok: !error };
}

const oneLine = (text: string) => text.replaceAll(/[\r\n]+/g, ' ');

/**
 * One line per submitted field, so a field added to a schema cannot be left out of the
 * email. `message` goes last, as a block.
 */
export function submissionLines(input: Record<string, unknown>): string[] {
  const { message, ...fields } = input;
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([name, value]) => {
      // `preferredLocation` reads "Preferred location".
      const words = name.replaceAll(/([a-z\d])([A-Z])/g, '$1 $2').replaceAll(/[_-]/g, ' ');
      const label = words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
      return `${label}: ${oneLine([value].flat().join(', '))}`;
    });
  return typeof message === 'string' ? [...lines, '', 'Message:', message] : lines;
}

export function sendContactEmail(input: ContactInput): Promise<{ ok: boolean }> {
  return sendNotification({
    subject: `New contact form submission from ${oneLine(input.name)}`,
    replyTo: input.email,
    lines: submissionLines(input),
  });
}
