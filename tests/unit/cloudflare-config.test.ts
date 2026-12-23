import { siteData } from '@data/site-data';
import { afterAll, describe, expect, it, vi } from 'vitest';

interface Resolved {
  worker: { triggers?: unknown[]; env: Record<string, unknown> };
}

const original = siteData.leadStorage;

async function resolveConfig(isPreview: boolean): Promise<Resolved['worker']> {
  siteData.leadStorage = { enabled: true, retentionDays: 30, previewDatabaseId: 'preview-db' };
  const module: { default: unknown } = await import('../../cloudflare.config');
  const config = module.default as (context: { isPreview: boolean }) => Resolved;
  return config({ isPreview }).worker;
}

afterAll(() => {
  siteData.leadStorage = original;
  vi.resetModules();
});

describe('cloudflare.config', () => {
  it('runs the purge cron in production only', async () => {
    const production = await resolveConfig(false);
    expect(production.triggers).toHaveLength(1);
    expect(production.env).not.toHaveProperty('PREVIEW_DEPLOYMENT');

    const preview = await resolveConfig(true);
    expect(preview.triggers).toBeUndefined();
    expect(preview.env).toHaveProperty('PREVIEW_DEPLOYMENT');
    expect(preview.env).toHaveProperty('LEADS_DB');
  });
});
