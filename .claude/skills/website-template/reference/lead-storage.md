# Lead storage (optional)

Off by default. On, every accepted contact submission is written to Cloudflare D1 before the email is sent, so a failed email does not lose it. Off, there is no database binding, no cron trigger and no privacy text.

## What happens

- `src/utils/leads.server.ts` inserts the row, sends the email, then records `email_status` (`sent` or `failed`). The visitor sees success if the lead was stored or emailed.
- Stored: name, email, message, language, time, the form's name (`form`) and every other field as JSON (`details`). No IP address.
- Another form stores its leads with `storeThenSend(env.LEADS_DB, input, send, '<form-name>')`; its data needs `name`, `email` and `locale`. Nothing a visitor typed is logged.
- A daily cron (`src/worker.ts`, 03:17 UTC) deletes rows older than `retentionDays`.
- The privacy policy gains a "Form records" section (`src/data/legal-content.ts`). Have it reviewed with the rest.

## Turn it on

1. Create the database: `pnpm exec cf d1 create --name <worker-name>-leads` (add `--jurisdiction eu` if the data must stay in the EU).
2. In `src/data/site-data.ts`:

   ```ts
   leadStorage: { enabled: true, retentionDays: 365, databaseId: '<id>' },
   ```

   The shipped entry reads `enabled` from the build variable `PUBLIC_LEAD_STORAGE=true`, so a repository variable or a line in `.env`, `.env.local`, `.env.production` or `.env.production.local` works too.

3. Create or update the table: `node scripts/migrate-leads.mjs`, also after a template update that adds a migration. The GitHub deploy job does this on every deploy.
4. Deploy. The API token needs D1 edit permission as well as the Workers permissions.

Worker Previews store nothing unless `previewDatabaseId` names a second database. Apply its migrations with `pnpm exec cf d1 migrations apply <preview-id>`. Cron triggers do not run on previews, so delete preview rows by hand (`pnpm exec cf d1 query <preview-id> --sql "DELETE FROM leads"`).

## Read and purge

A visitor whose email failed still sees success and nobody is notified. Run the first query regularly (or watch the logs for `[leads]`): the row is deleted after `retentionDays`.

```sh
# Leads whose email never left
pnpm exec cf d1 query <id> --sql "SELECT created_at, name, email, message FROM leads WHERE email_status != 'sent'"
# One person's request to be deleted
pnpm exec cf d1 query <id> --sql "DELETE FROM leads WHERE email = 'person@domain.tld'"
# Purge by age now instead of waiting for the daily job
pnpm exec cf d1 query <id> --sql "DELETE FROM leads WHERE created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-365 days')"
```

D1 keeps point-in-time backups ([Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)) for a limited period, so a deleted row can be restored within it.

## Turn it off

1. Set `enabled: false` (or drop the variable) and deploy. The binding and the privacy section go.
2. Delete the cron trigger in the dashboard (the Worker → Settings → Triggers → Cron Triggers). A deploy without triggers [leaves it in place](https://developers.cloudflare.com/workers/configuration/cron-triggers/#remove-a-cron-trigger), `cf` cannot send an empty list, and it would fail every day.
3. Stored rows are no longer purged, and the site no longer says they exist. Export what you need, then delete the database (`pnpm exec cf d1 delete <id>`) or its rows.

## Test without an account

`pnpm test:leads` builds with storage on, applies the migration to a local D1, sends the form in the Worker runtime, runs the daily job and checks the privacy text. CI runs it. By hand: `node scripts/migrate-leads.mjs --local`, then `pnpm build && pnpm preview`, all with `PUBLIC_LEAD_STORAGE=true`. `cf d1 query` has no local mode; the local database is a SQLite file under `.cloudflare/state/`.

The production commands above need an account and were not run.
