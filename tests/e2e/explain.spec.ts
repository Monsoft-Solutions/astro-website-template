import { siteData, type SiteFeatures } from '@data/site-data';
import { explainIn } from '@explain/index';
import type { ExplainNotes } from '@explain/types';
import type { Page } from '@playwright/test';

import { expect, firstEntry, horizontalOverflow, test } from './fixtures';
import { features, localePath, locales } from './site';

test.skip(!siteData.explain, 'the site does not explain itself');
test.use({ explain: null });

/** Where each area ends and how tall the page is, in pixels. */
const layout = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    const areas = [...document.querySelectorAll('main [data-area]:not([data-example] *)')];
    return [document.documentElement, ...areas].map((element) =>
      Math.round(element.getBoundingClientRect().bottom + scrollY),
    );
  });

/** How far down the button under the headline stands, or `undefined` on a page without one. */
async function buttonTop(page: Page, version: 'data-explain' | 'data-example') {
  const button = page.locator(`h1 + div [${version}] .btn-primary`);
  if ((await button.count()) === 0) return;
  const box = await button.boundingBox();
  return Math.round((box?.y ?? NaN) + (await page.evaluate(() => scrollY)));
}

interface ExplainedPage {
  path: string;
  /** The note that takes the place of the headline. */
  title: keyof ExplainNotes;
  /** The same for the first page the list leads to, whose address depends on the content. */
  entry?: keyof ExplainNotes;
  feature?: keyof SiteFeatures;
}

const pages: ExplainedPage[] = [
  { path: '/services/', title: 'servicesTitle', entry: 'serviceTitle', feature: 'services' },
  { path: '/locations/', title: 'locationsTitle', entry: 'locationTitle', feature: 'locations' },
  { path: '/pricing/', title: 'pricingTitle', feature: 'pricing' },
  {
    path: '/case-studies/',
    title: 'caseStudiesTitle',
    entry: 'caseStudyTitle',
    feature: 'caseStudies',
  },
  { path: '/about/', title: 'aboutTitle' },
  { path: '/team/', title: 'teamTitle', feature: 'team' },
  { path: '/careers/', title: 'careersTitle', entry: 'jobTitle', feature: 'careers' },
  { path: '/changelog/', title: 'changelogTitle', feature: 'changelog' },
  { path: '/contact/', title: 'contactTitle' },
  { path: '/faq/', title: 'faqTitle' },
  { path: '/blog/', title: 'blogTitle', entry: 'articleTitle', feature: 'blog' },
  {
    path: '/blog/categories/',
    title: 'categoriesTitle',
    entry: 'categoryTitle',
    feature: 'blog',
  },
  { path: '/blog/tags/', title: 'tagsTitle', entry: 'tagTitle', feature: 'blog' },
  { path: '/blog/authors/', title: 'authorsTitle', entry: 'authorTitle', feature: 'blog' },
  { path: '/search/', title: 'searchTitle', feature: 'search' },
  { path: '/privacy/', title: 'privacyTitle' },
  { path: '/terms/', title: 'termsTitle' },
  { path: '/nope/', title: 'notFoundTitle' },
  { path: '/500/', title: 'serverErrorTitle' },
];

/** By its accessible name, which leaves out the version that is hidden. */
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });

for (const locale of locales) {
  const { switch: labels, notes } = explainIn(locale);
  const home = localePath(locale, '/');

  test(`the switch replaces every note and moves nothing (${locale})`, async ({ page }) => {
    await page.goto(home);
    await expect(h1(page)).toHaveAccessibleName(notes.heroTitle);
    const before = await layout(page);

    await page.getByRole('radio', { name: labels.example }).check();
    await expect(h1(page)).toHaveAccessibleName(
      siteData.i18n?.[locale]?.tagline ?? siteData.tagline,
    );
    await expect(page.locator('[data-explain]').filter({ visible: true })).toHaveCount(0);
    expect(await layout(page)).toEqual(before);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page.getByRole('radio', { name: labels.explain }).check();
    await expect(h1(page)).toHaveAccessibleName(notes.heroTitle);
    await expect(page.locator('[data-example]').filter({ visible: true })).toHaveCount(0);
  });

  // The first load lays the page out before every style is known, which once shifted some areas.
  test(`every headline starts at the edge of the page on every load (${locale})`, async ({
    page,
  }) => {
    for (let load = 0; load < 6; load += 1) {
      await page.goto(home);
      const edges = await page.evaluate(async () => {
        await document.fonts.ready;
        const page = document.querySelector('h1')?.parentElement?.getBoundingClientRect().left;
        return [...document.querySelectorAll('[data-explain] [data-area] > div')].map((area) =>
          Math.round(area.getBoundingClientRect().left - (page ?? 0)),
        );
      });
      expect(edges.length).toBeGreaterThan(0);
      expect(new Set(edges), 'pixels from the edge').toEqual(new Set([0]));
    }
  });

  test(`the hero's button stays where it is (${locale})`, async ({ page }) => {
    await page.goto(home);
    const explained = await buttonTop(page, 'data-explain');
    expect(explained).toBeGreaterThan(0);
    expect(await buttonTop(page, 'data-example')).toBe(explained);
  });

  test(`the homepage explains the areas that ship empty too (${locale})`, async ({ page }) => {
    await page.goto(home);
    for (const { title } of [notes.homeTeam, notes.homePlaces]) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
  });

  test(`the choice survives moving between pages (${locale})`, async ({ page }) => {
    await page.goto(home);
    await page.getByRole('button', { name: notes.heroIntro.example }).click();
    await expect(page.getByRole('radio', { name: labels.example })).toBeChecked();
    await page.goto(localePath(locale, '/about/'));
    await expect(page.getByRole('radio', { name: labels.example })).toBeChecked();
    // A page without notes is the site as it is.
    await page.goto(localePath(locale, '/e2e/forms/'));
    await expect(page.locator('.explain-mode, [data-explain]')).toHaveCount(0);
    await page.goto(home);
    await expect(page.getByRole('radio', { name: labels.example })).toBeChecked();
    // Set before the first paint: nothing may still be on its way.
    await expect(page.locator('#main-content [data-explain]').first()).toBeHidden({ timeout: 1 });
  });

  async function expectBothVersions(page: Page, title: keyof ExplainNotes) {
    await expect(h1(page)).toHaveAccessibleName(notes[title] as string);
    await expect(page.locator('main [data-example]').filter({ visible: true })).toHaveCount(0);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    const before = await layout(page);

    const button = await buttonTop(page, 'data-explain');

    await page.getByRole('radio', { name: labels.example }).check();
    await expect(h1(page)).not.toHaveAccessibleName(notes[title] as string);
    expect(await buttonTop(page, 'data-example'), "the height of the page's button").toBe(button);
    await expect(page.locator('main [data-explain]').filter({ visible: true })).toHaveCount(0);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await layout(page)).toEqual(before);
  }

  test.describe('page by page', () => {
    test.use({ allowedErrors: /status of 404/ });

    for (const { path, title, entry, feature } of pages) {
      if (feature && !features[feature]) continue;
      const address = localePath(locale, path);

      test(`${address} explains itself and moves nothing`, async ({ page }) => {
        await page.goto(address);
        await expectBothVersions(page, title);
      });

      if (!entry) continue;
      test(`a page under ${address} explains itself and moves nothing`, async ({ page }) => {
        await page.goto(address);
        const first = await firstEntry(page, address);
        test.skip(!first, 'no entry in this language');
        await page.goto(first ?? address);
        await expectBothVersions(page, entry);
      });
    }
  });

  test.describe('coming back to the example', () => {
    test.use({ explain: 'example' });

    // Chromium once kept showing the example in areas parsed after the choice was restored.
    for (const path of ['/', '/about/']) {
      const address = localePath(locale, path);
      test(`${address} can still be switched to its notes, and back`, async ({ page }) => {
        const shown = (version: string) =>
          page.locator(`main [${version}]`).filter({ visible: true });
        await page.goto(address);
        const swaps = await page.locator('main [data-explain]').count();
        expect(swaps).toBeGreaterThan(0);
        await expect(shown('data-explain')).toHaveCount(0);
        await expect(shown('data-example')).toHaveCount(swaps);

        await page.getByRole('radio', { name: labels.explain }).check();
        await expect(shown('data-example')).toHaveCount(0);
        await expect(shown('data-explain')).toHaveCount(swaps);

        await page.getByRole('radio', { name: labels.example }).check();
        await expect(shown('data-explain')).toHaveCount(0);
        await expect(shown('data-example')).toHaveCount(swaps);
      });
    }
  });

  test.describe('after the form is sent', () => {
    test.use({ explain: 'explain' });

    test(`the answer shows even to someone reading the notes (${locale})`, async ({ page }) => {
      const contact = localePath(locale, '/contact/');
      await page.goto(`${contact}?status=error&reason=send#contact-form`);
      await expect(page.getByRole('alert')).toBeVisible();
      await page.goto(contact);
      await expect(h1(page)).toHaveAccessibleName(notes.contactTitle);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test(`the switch still works (${locale})`, async ({ page }) => {
      await page.goto(home);
      await expect(h1(page)).toHaveAccessibleName(notes.heroTitle);
      await expect(page.locator('[data-explain-show]').first()).toBeHidden();
      await page.getByRole('radio', { name: labels.example }).check();
      await expect(page.locator('#contact-form')).toBeVisible();
      await expect(h1(page)).not.toHaveAccessibleName(notes.heroTitle);
    });
  });
}

test('the arrow keys move the switch and focus is visible', async ({ page }) => {
  await page.goto('/');
  const radios = page.getByRole('radio');
  await radios.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(radios.last()).toBeChecked();
  await expect(page.locator('.explain-mode')).not.toHaveCSS('outline-style', 'none');
});

test('copied text holds only the version on screen', async ({ page }) => {
  await page.goto('/');
  const text = await page.evaluate(() => {
    getSelection()?.selectAllChildren(document.querySelector('main') ?? document.body);
    return getSelection()?.toString();
  });
  expect(text).toContain(explainIn().notes.heroTitle);
  expect(text).not.toContain(siteData.tagline);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('swaps at once', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio').last().check();
    const longest = await page.evaluate(() =>
      Math.max(
        0,
        ...document
          .getAnimations()
          .map(({ effect }) => Number(effect?.getComputedTiming().endTime ?? 0)),
      ),
    );
    expect(longest, 'milliseconds of motion').toBeLessThan(1);
    await expect(page.locator('main [data-explain]').first()).toBeHidden({ timeout: 1 });
  });
});
