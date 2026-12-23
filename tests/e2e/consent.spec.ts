import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

test.use({ consent: null });

for (const locale of locales) {
  const t = useTranslations(locale);

  test(`consent banner remembers the choice and can be reopened (${locale})`, async ({ page }) => {
    await page.goto(localePath(locale, '/'));
    const banner = page.getByRole('region', { name: t.consent.title });
    await expect(banner).toBeVisible();

    await banner.getByRole('button', { name: t.consent.decline }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await expect(banner).toBeHidden();

    await page.locator('footer [data-consent-open]').click();
    await banner.getByRole('button', { name: t.consent.accept }).click();
    await expect(banner).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('cookie-consent'))).toBe('accepted');
  });
}

test('nothing is asked of Google until the visitor accepts', async ({ page }) => {
  const google: string[] = [];
  page.on('request', (request) => {
    if (/googletagmanager\.com|google-analytics\.com/.test(request.url()))
      google.push(request.url());
  });
  const t = useTranslations(locales[0]);
  const banner = page.getByRole('region', { name: t.consent.title });

  await page.goto('/');
  await expect(banner).toBeVisible();
  await page.waitForLoadState('load');
  expect(google).toEqual([]);

  await banner.getByRole('button', { name: t.consent.decline }).click();
  await page.reload();
  expect(google).toEqual([]);

  await page.locator('footer [data-consent-open]').click();
  await banner.getByRole('button', { name: t.consent.accept }).click();
  await expect.poll(() => google.length).toBe(1);
  await page.reload();
  await expect.poll(() => google.length).toBe(2);
});
