-- Contact form submissions, kept only while `siteData.leadStorage.enabled` is true.
-- Written by src/utils/leads.server.ts and purged daily after `retentionDays`.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  locale TEXT NOT NULL,
  -- 'pending' until the notification email is tried, then 'sent' or 'failed'.
  email_status TEXT NOT NULL DEFAULT 'pending'
);

CREATE INDEX IF NOT EXISTS leads_created_at ON leads (created_at);
