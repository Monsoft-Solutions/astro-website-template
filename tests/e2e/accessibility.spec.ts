/** Automated WCAG 2.2 AA checks (axe) on one page of each type, in every language. */
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import { expect, firstEntry, test } from './fixtures';
import { features, localePath, locales, mainPages, useTranslations } from './site';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.beforeEach(({ viewport }) => {
  test.skip(viewport?.width === 320, 'axe runs on one phone and one desktop width');
});

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  // Not a WCAG rule, but screen reader users move by heading: no level may be skipped.
  const outline = await new AxeBuilder({ page }).withRules(['heading-order']).analyze();
  expect(
    [...violations, ...outline.violations].map(({ id, help, nodes }) => ({
      id,
      help,
      nodes: nodes.map((node) => `${node.target.join(' ')}: ${node.failureSummary ?? ''}`),
    })),
  ).toEqual([]);
}

for (const { locale, path } of mainPages) {
  test(`no violations on ${path} (${locale})`, async ({ page }) => {
    await page.goto(path);
    await expectNoViolations(page);
  });
}

/** Sections whose entry pages have their own template. */
const sections = [
  { prefix: '/blog/author/', feature: features.blog },
  { prefix: '/blog/category/', feature: features.blog },
  { prefix: '/blog/tag/', feature: features.blog },
  { prefix: '/blog/', feature: features.blog, skip: /\/blog\/(?:author|category|tag|page)\// },
  { prefix: '/services/', feature: features.services },
  { prefix: '/locations/', feature: features.locations },
  { prefix: '/case-studies/', feature: features.caseStudies },
  { prefix: '/careers/', feature: features.careers },
];

for (const locale of locales) {
  const t = useTranslations(locale);

  for (const { prefix, feature, skip } of sections) {
    if (!feature) continue;
    const listing = localePath(locale, prefix);
    test(`no violations on an entry of ${listing}`, async ({ page, request }) => {
      // The sitemap names real entries, whatever content the site has.
      const sitemap = await request.get('/sitemap-0.xml');
      const xml = await sitemap.text();
      const entry = xml
        .matchAll(/<loc>([^<]+)<\/loc>/g)
        .map((match) => new URL(match[1] ?? '').pathname)
        .find((path) => path.startsWith(listing) && path !== listing && !skip?.test(path));
      test.skip(!entry, 'no entry in this language');
      await page.goto(entry ?? listing);
      await expectNoViolations(page);
    });
  }

  test(`no violations on the not-found page (${locale})`, async ({ page }) => {
    await page.goto(localePath(locale, '/404/'));
    await expectNoViolations(page);
  });

  test(`no violations with the mobile menu open (${locale})`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
    await page.goto(localePath(locale, '/'));
    await page.locator('[data-mobile-menu] > summary').click();
    await expect(page.getByRole('navigation', { name: t.a11y.mobileNavigation })).toBeVisible();
    await expectNoViolations(page);
  });

  test(`no violations on the contact form with errors (${locale})`, async ({ page }) => {
    const path = localePath(locale, '/contact/');
    await page.goto(
      `${path}?status=error&reason=validation&field=name.required&field=email.email&field=message.tooShort#contact-form`,
    );
    await expect(page.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
    await expectNoViolations(page);
  });

  test.describe('first visit', () => {
    test.use({ consent: null });

    test(`no violations with the consent banner (${locale})`, async ({ page }) => {
      await page.goto(localePath(locale, '/'));
      await expect(page.getByRole('button', { name: t.consent.accept })).toBeVisible();
      await expectNoViolations(page);
    });
  });
}

test.describe('explaining itself', () => {
  test.use({ explain: 'explain' });

  for (const { path } of mainPages) {
    test(`no violations on the notes of ${path} and of its first entry`, async ({ page }) => {
      await page.goto(path);
      test.skip((await page.locator('main [data-explain]').count()) === 0, 'no notes here');
      await expectNoViolations(page);
      const entry = await firstEntry(page, path);
      if (!entry?.startsWith(path)) return;
      await page.goto(entry);
      await expectNoViolations(page);
    });
  }
});
