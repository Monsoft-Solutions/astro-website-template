import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

test.use({ allowedErrors: /status of 404/ });

for (const locale of locales) {
  const t = useTranslations(locale);

  test(`an unknown address gets the ${locale} 404 page`, async ({ page }) => {
    const response = await page.goto(localePath(locale, '/nope/'));
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      t.pages.notFound.pageNotFound,
    );
  });
}
