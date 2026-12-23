#!/usr/bin/env node
/**
 * Runs lead storage in the real Worker runtime with a local D1, no account needed: builds
 * with it on, sends the contact form and runs the daily purge.
 *
 *   pnpm test:leads            port 4324, or LEADS_PORT
 *
 * It refuses to run with email secrets at hand, so it never sends a message. The build it
 * leaves behind has lead storage on: build again before deploying from this machine.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { parseEnv } from 'node:util';

const port = process.env.LEADS_PORT ?? '4324';
const origin = `http://127.0.0.1:${port}`;
const env = { ...process.env, PUBLIC_LEAD_STORAGE: 'true', PUBLIC_TURNSTILE_SITE_KEY: '' };
const marker = `lead-check-${String(Date.now())}`;

function assert(condition, message) {
  if (!condition) throw new Error(message);
  console.log(`ok: ${message}`);
}

const hasEmailKey = ['.dev.vars', '.env', '.env.local'].some(
  (file) => existsSync(file) && parseEnv(readFileSync(file, 'utf8')).RESEND_API_KEY,
);
assert(!hasEmailKey && !process.env.RESEND_API_KEY, 'no email key is set, so nothing is sent');

function run(...args) {
  const { status } = spawnSync('pnpm', args, { env, stdio: ['ignore', 'ignore', 'inherit'] });
  if (status !== 0) throw new Error(`pnpm ${args.join(' ')} failed`);
}

const reachable = () =>
  fetch(origin).then(
    () => true,
    () => false,
  );

/** Values for the required controls a site added, so that does not mean editing this script. */
function requiredFields(page) {
  const form = /<form[^>]*action="\/api\/contact"[\s\S]*?<\/form>/.exec(page)?.[0];
  if (!form) throw new Error('no contact form on /contact/');
  const attribute = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
  const required = (tag) => /\srequired(?=[\s=/>])/.test(tag);
  const groups = form.matchAll(/<fieldset[^>]*\sdata-required[\s\S]*?(<input[^>]*>)/g);
  const inputs = [...form.matchAll(/<(?:input|textarea)[^>]*>/g)].filter(([tag]) => required(tag));
  const fields = {};
  for (const tag of [...inputs.map(([tag]) => tag), ...[...groups].map(([, tag]) => tag)]) {
    const type = attribute(tag, 'type');
    fields[attribute(tag, 'name')] =
      type === 'checkbox' || type === 'radio'
        ? (attribute(tag, 'value') ?? 'on')
        : ({ tel: '+15555550100', date: '2026-01-15', number: '1' }[type] ?? 'Test');
  }
  for (const [, tag, options] of form.matchAll(/(<select[^>]*>)([\s\S]*?)<\/select>/g)) {
    if (!required(tag)) continue;
    fields[attribute(tag, 'name')] = [...options.matchAll(/\svalue="([^"]*)"/g)].at(-1)?.[1] ?? '';
  }
  return fields;
}

/** Miniflare keeps each local D1 database in a SQLite file. */
function openLeads() {
  const root = '.cloudflare/state';
  for (const file of readdirSync(root, { recursive: true })) {
    if (!file.includes('d1') || !file.endsWith('.sqlite')) continue;
    const database = new DatabaseSync(join(root, file));
    if (database.prepare("SELECT 1 FROM sqlite_master WHERE name = 'leads'").get()) return database;
    database.close();
  }
  throw new Error('no local lead database found');
}

assert(!(await reachable()), `port ${port} is free`);
run('build');
run('exec', 'node', 'scripts/migrate-leads.mjs', '--local');
const server = spawn(
  'pnpm',
  ['exec', 'astro', 'preview', '--ignore-lock', '--host', '127.0.0.1', '--port', port],
  { env, stdio: 'ignore', detached: true },
);

let database;
try {
  for (let attempt = 0; !(await reachable()); attempt++) {
    if (attempt === 60) throw new Error('astro preview did not start');
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const contact = await fetch(`${origin}/contact/`).then((page) => page.text());
  const response = await fetch(`${origin}/api/contact`, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: origin },
    body: new URLSearchParams({
      ...requiredFields(contact),
      name: marker,
      email: 'visitor@example.org',
      message: 'A message long enough to be accepted.',
      locale: 'en',
    }),
  });
  assert(
    response.headers.get('location')?.includes('status=success'),
    'the visitor sees success although the email could not be sent',
  );

  database = openLeads();
  const row = database.prepare('SELECT email_status FROM leads WHERE name = ?').get(marker);
  assert(row?.email_status === 'failed', 'the lead is stored and marked as not emailed');

  database
    .prepare(
      "INSERT INTO leads (id, created_at, name, email, message, locale) VALUES (?, '2000-01-01T00:00:00Z', ?, '-', '-', 'en')",
    )
    .run(`${marker}-old`, marker);
  await fetch(`${origin}/cdn-cgi/local/scheduled`, { method: 'POST' });
  const left = database.prepare('SELECT id FROM leads WHERE name = ?').all(marker);
  assert(
    left.length === 1 && left[0].id !== `${marker}-old`,
    'the daily job deletes only expired leads',
  );

  const privacy = await fetch(`${origin}/privacy/`).then((page) => page.text());
  assert(privacy.includes('id="form-records"'), 'the privacy policy says leads are kept');
} finally {
  database?.prepare('DELETE FROM leads WHERE name = ?').run(marker);
  database?.close();
  process.kill(-server.pid);
}
