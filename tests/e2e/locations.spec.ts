import { siteData } from '@data/site-data';
import type { Locator, Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { features, localePath, locales, useTranslations } from './site';

test.skip(!features.locations, 'locations are switched off');

/** Opens the first branch from the listing and returns the `tel:` link its card shows. */
async function openFirstBranch(page: Page, listing: string): Promise<string | null> {
  await page.goto(listing);
  const card = page.locator('main [data-entry]:has(h2 a)').first();
  test.skip((await card.count()) === 0, 'no locations in this language');
  const phone = card.locator('a[href^="tel:"]');
  test.skip((await phone.count()) === 0, 'the first branch has no phone');
  const href = await phone.getAttribute('href');
  const link = card.locator('h2 a');
  const branch = await link.getAttribute('href');
  await link.click();
  await page.waitForURL(`**${branch ?? ''}`);
  return href;
}

const fontSize = (text: Locator) =>
  text.evaluate((element) => Number(getComputedStyle(element).fontSize.replace('px', '')));

for (const locale of locales) {
  const t = useTranslations(locale);
  const listing = localePath(locale, '/locations/');

  test(`a branch page calls that branch, not the main number (${locale})`, async ({ page }) => {
    const tel = await openFirstBranch(page, listing);
    await expect(page.locator('main article a[href^="tel:"]')).toHaveAttribute('href', tel ?? '');
    const callLinks = await page.locator('header a[href^="tel:"], nav.fixed a[href^="tel:"]').all();
    for (const link of callLinks) {
      await expect(link).toHaveAttribute('href', tel ?? '');
    }
    if (siteData.header.showPhone) {
      expect(await page.locator('header a[href^="tel:"]').count()).toBeGreaterThan(0);
    }
  });

  test(`the contact page lists every branch with a callable phone (${locale})`, async ({
    page,
  }) => {
    await page.goto(listing);
    const branches = await page.locator('main [data-entry]').filter({ visible: true }).count();
    test.skip(branches === 0, 'no locations in this language');
    await page.goto(localePath(locale, '/contact/'));
    const band = page.locator('main section').filter({
      has: page.getByRole('heading', { level: 2, name: t.pages.home.locations.heading }),
    });
    await expect(band.locator('[data-entry]')).toHaveCount(branches);

    // The card is one big link, but its phone must still take the click.
    const phone = band.locator('a[href^="tel:"]').first();
    await phone.scrollIntoViewIfNeeded();
    const reachable = await phone.evaluate((link) => {
      const box = link.getBoundingClientRect();
      return link.contains(
        document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
      );
    });
    expect(reachable).toBe(true);
  });

  test(`headings in a branch's own text stand below the page's (${locale})`, async ({ page }) => {
    await openFirstBranch(page, listing);
    const written = page.locator('main .prose h2').first();
    test.skip((await written.count()) === 0, 'the entry has no headings');
    const own = page.locator('main article [data-area] h2').filter({ visible: true }).first();
    test.skip((await own.count()) === 0, 'the page adds no heading beside it');
    // Both are 2rem on a phone, where nothing stands beside them.
    expect(await fontSize(written)).toBeLessThanOrEqual(await fontSize(own));
    const body = page.locator('main .prose p').first();
    expect(await fontSize(written)).toBeGreaterThan(await fontSize(body));
  });
}
