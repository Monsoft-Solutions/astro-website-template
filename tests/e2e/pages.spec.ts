import { expect, horizontalOverflow, test } from './fixtures';
import { mainPages } from './site';

for (const { locale, path } of mainPages) {
  test(`${path} loads without horizontal overflow`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('h1')).toBeVisible();

    expect(await horizontalOverflow(page), 'pixels of horizontal overflow').toBeLessThanOrEqual(0);
  });
}

test('a long web address in a text does not widen the page', async ({ page }) => {
  await page.goto('/privacy/');
  await page
    .locator('.prose p')
    .first()
    .evaluate((paragraph) => {
      paragraph.textContent = `https://example.com/${'a'.repeat(200)}`;
    });
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
});
