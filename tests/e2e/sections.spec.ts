import { pricingByLocale } from '@data/pricing';
import { siteData } from '@data/site-data';
import type { Page } from '@playwright/test';

import { expect, horizontalOverflow, test } from './fixtures';
import { features, localePath, locales, useTranslations } from './site';

interface SchemaNode {
  '@type': string;
  '@id'?: string;
  [key: string]: unknown;
}

async function schemaNodes(page: Page): Promise<SchemaNode[]> {
  const json = await page.locator('script[type="application/ld+json"]').first().textContent();
  return (JSON.parse(json ?? '{}') as { '@graph'?: SchemaNode[] })['@graph'] ?? [];
}

for (const locale of locales) {
  const t = useTranslations(locale);

  test(`only a plan with an amount has Product data (${locale})`, async ({ page }) => {
    test.skip(!features.pricing, 'pricing is switched off');
    await page.goto(localePath(locale, '/pricing/'));
    const nodes = await schemaNodes(page);
    const products = nodes.filter((node) => node['@type'] === 'Product');
    const priced = pricingByLocale[locale].plans.filter((plan) => plan.amount !== undefined);
    expect(products.map((node) => node.name)).toEqual(
      priced.map((plan) => `${siteData.name} ${plan.name}`),
    );
  });

  for (const section of ['services', 'locations'] as const) {
    test(`${section} listing leads to a complete detail page (${locale})`, async ({ page }) => {
      test.skip(!features[section], `${section} are switched off`);
      const listing = localePath(locale, `/${section}/`);
      await page.goto(listing);
      const link = page.locator(`main [data-entry] h2 a[href^="${listing}"]`).first();
      test.skip((await link.count()) === 0, `no ${section} in this language`);
      const name = await link.textContent();
      await link.click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
        (name ?? '').trim(),
      );
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

      const nodes = await schemaNodes(page);
      const node = nodes.find((candidate) =>
        candidate['@id']?.endsWith(section === 'services' ? '/#service' : '/#location'),
      );
      const owner = section === 'services' ? node?.provider : node?.parentOrganization;
      expect(nodes.map((candidate) => candidate['@id'])).toContain(
        (owner as SchemaNode | undefined)?.['@id'],
      );
      if (section !== 'locations') {
        return;
      }

      expect(node?.address).toBeTruthy();
      const directions = page.getByRole('link', {
        name: `${t.pages.locations.directions} ${t.a11y.newTab}`,
      });
      await expect(directions).toHaveAttribute('href', /^https:/);
      await expect(directions).toHaveAttribute('target', '_blank');
      const offCenter = await directions.evaluate((link) => {
        const box = link.getBoundingClientRect();
        const range = document.createRange();
        range.setStartBefore(link.firstChild ?? link);
        range.setEndBefore(link.querySelector('.sr-only') ?? link);
        const content = range.getBoundingClientRect();
        return Math.abs(content.left - box.left - (box.right - content.right));
      });
      expect(offCenter, 'pixels the label is off center').toBeLessThanOrEqual(1);
    });
  }

  test(`homepage shows a section only when it has entries (${locale})`, async ({ page }) => {
    const sections = [
      { feature: 'services', path: '/services/' },
      // One case study is told on the spot instead of listed.
      { feature: 'caseStudies', path: '/case-studies/' },
      { feature: 'blog', path: '/blog/' },
      { feature: 'locations', path: '/locations/' },
    ] as const;
    for (const { feature, path } of sections) {
      const listing = localePath(locale, path);
      // Exact, because a team member may link to their page below `/blog/`.
      const link = feature === 'caseStudies' ? `a[href^="${listing}"]` : `a[href="${listing}"]`;
      let entries = 0;
      if (features[feature]) {
        await page.goto(listing);
        const entry = feature === 'caseStudies' ? `main [data-area] ${link}` : 'main [data-entry]';
        entries = await page.locator(entry).filter({ visible: true }).count();
      }
      await page.goto(localePath(locale, '/'));
      const area = page.locator('main [data-area]').filter({
        has: page.locator(link),
      });
      await expect(area).toHaveCount(entries > 0 ? 1 : 0);
      if (entries === 0) continue;
      await expect(area.getByRole('heading', { level: 2 })).toBeVisible();
      if (feature === 'caseStudies') continue;
      // Every branch is shown; the other sections show three.
      const shown = feature === 'locations' ? entries : Math.min(entries, 3);
      await expect(area.locator('[data-entry]')).toHaveCount(shown);
      await expect(area.locator(`a[href="${listing}"]`)).toBeVisible();
    }
  });
}

for (const locale of locales) {
  test(`every team member is a heading (${locale})`, async ({ page }) => {
    test.skip(!features.team, 'the team page is switched off');
    await page.goto(localePath(locale, '/team/'));
    const cards = await page.locator('main article').count();
    await expect(page.locator('main article h2')).toHaveCount(cards);
  });
}
