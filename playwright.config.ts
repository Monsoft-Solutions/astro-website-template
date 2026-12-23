import { defineConfig } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 4322);
const baseURL = `http://127.0.0.1:${String(port)}`;
const fixtureConfig = '--config tests/e2e/fixture-site/astro.config.mjs';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'tests/e2e',
  globalTeardown: './scripts/e2e-teardown.mjs',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? '100%' : undefined,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, browserName: 'chromium', trace: 'retain-on-failure' },
  projects: [
    { name: 'mobile-320', use: { viewport: { width: 320, height: 640 } } },
    { name: 'mobile-375', use: { viewport: { width: 375, height: 812 } } },
    { name: 'desktop-1280', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    // The fixture config adds test-only routes to the site's own config.
    // `--ignore-lock` keeps preview in the foreground; Astro daemonizes it when an AI agent runs it.
    command: `pnpm build ${fixtureConfig} && pnpm exec astro preview ${fixtureConfig} --ignore-lock --host 127.0.0.1 --port ${String(port)}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      // A dummy GA4 id turns the consent banner on; the site key stays empty so no captcha is required.
      PUBLIC_GA_MEASUREMENT_ID: 'G-E2ETEST000',
      PUBLIC_TURNSTILE_SITE_KEY: '',
    },
  },
});
