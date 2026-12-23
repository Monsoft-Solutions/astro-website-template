import { expect, test } from './fixtures';
import { localePath, locales } from './site';

for (const locale of locales) {
  test(`FAQ accordion opens and closes (${locale})`, async ({ page }) => {
    await page.goto(localePath(locale, '/faq/'));
    const item = page.locator('main details').filter({ visible: true }).first();
    const answer = item.locator('summary + div');
    // The first one is open, to show that the rows do.
    await expect(answer).toBeVisible();
    await expect(page.locator('main details[open]').filter({ visible: true })).toHaveCount(1);

    await item.locator('summary').click();
    await expect(answer).toBeHidden();
    await item.locator('summary').click();
    await expect(answer).toBeVisible();
  });
}
