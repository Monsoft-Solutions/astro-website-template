import { siteData } from '@data/site-data';

import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

for (const locale of locales) {
  const { pages } = useTranslations(locale);
  const href = siteData.primaryAction?.href ?? '/contact/';
  const expected = href.startsWith('/') ? localePath(locale, href) : href;

  test(`home page leads with the primary action (${locale})`, async ({ page }) => {
    await page.goto(localePath(locale, '/'));
    const button = page.locator('main a.btn-primary').filter({ visible: true }).first();
    await expect(button).toHaveAttribute('href', expected);
    await expect(page.locator('#contact-form button[type="submit"]')).toBeVisible();
  });

  test(`home page shows every feature in the catalog (${locale})`, async ({ page }) => {
    await page.goto(localePath(locale, '/'));
    for (const { title } of pages.home.features.items) {
      await expect(page.getByRole('heading', { level: 3, name: title })).toBeVisible();
    }
  });
}
