/** Optional copy of contact submissions in D1, so a failed email does not lose a lead. */
import { describeError } from '@utils/describe-error';

/** What every stored form sends; any other field is kept with it. */
export interface Lead {
  name: string;
  email: string;
  locale: string;
  message?: string;
}

/** The part of D1's API used here. */
export interface LeadDatabase {
  prepare(sql: string): {
    bind(...values: string[]): { run(): Promise<unknown> };
  };
}

async function attempt(step: string, run: () => Promise<unknown>): Promise<boolean> {
  try {
    await run();
    return true;
  } catch (error) {
    console.error(`[leads] ${step} failed`, describeError(error));
    return false;
  }
}

/**
 * Stores the submission, then emails it. The visitor sees success if either worked:
 * sending it again would only duplicate a stored lead. Nobody is told about one whose
 * email failed, so the owner has to query for `email_status != 'sent'`.
 * `form` tells the leads of a site with several forms apart.
 */
export async function storeThenSend<T extends Lead>(
  database: LeadDatabase | undefined,
  input: T,
  send: (input: T) => Promise<{ ok: boolean }>,
  form = 'contact',
): Promise<{ ok: boolean }> {
  const id = crypto.randomUUID();
  const { name, email, message = '', locale, ...details } = input;
  const stored = await attempt('insert', async () => {
    if (!database) throw new TypeError('LEADS_DB is not bound');
    await database
      .prepare(
        'INSERT INTO leads (id, name, email, message, locale, form, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .bind(id, name, email, message, locale, form, JSON.stringify(details))
      .run();
  });

  const outcome = { sent: false };
  await attempt('email', async () => {
    const { ok } = await send(input);
    outcome.sent = ok;
  });
  const { sent } = outcome;
  if (!sent) console.error('[leads] email not sent for lead', stored ? id : '(not stored)');

  if (stored) {
    await attempt('status update', async () => {
      await database
        ?.prepare('UPDATE leads SET email_status = ? WHERE id = ?')
        .bind(sent ? 'sent' : 'failed', id)
        .run();
    });
  }
  return { ok: stored || sent };
}

/** Deletes submissions older than the retention period. Runs daily. */
export async function purgeOldLeads(database: LeadDatabase, retentionDays: number): Promise<void> {
  await database
    .prepare("DELETE FROM leads WHERE created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?)")
    .bind(`-${String(retentionDays)} days`)
    .run();
}
