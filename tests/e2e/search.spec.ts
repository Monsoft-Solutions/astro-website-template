import { faqsByLocale } from '@data/faqs';
import { siteData } from '@data/site-data';
import { defaultLocale, type Locale } from '@i18n/index';
import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

test.skip(!siteData.features.search || !siteData.features.blog, 'search or blog is switched off');

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * The newest post's title: whatever a site publishes, searching for it has a result. Read from
 * the feed, so markup changes on the listing cannot turn these tests into silent skips.
 */
async function newestPostTitle(page: Page, locale: Locale): Promise<string> {
  const feed = await page.request.get(localePath(locale, '/rss.xml'));
  expect(feed.status()).toBe(200);
  const title = /<item>\s*<title>([^<]*)<\/title>/.exec(await feed.text())?.[1];
  test.skip(title === undefined, `no posts in ${locale}`);
  return (title ?? '').replaceAll(
    /&(amp|lt|gt|quot|apos);/g,
    (_, name: string) => entities[name] ?? '',
  );
}

/** Results load as they are scrolled to; on a small phone the first is already below the fold. */
async function scrollThroughResults(page: Page) {
  const list = page.locator('#site-search pagefind-results');
  await expect(list.locator('li').first()).toBeAttached();
  await expect
    .poll(() =>
      list.locator('li:not([data-search-result])').evaluateAll((waiting) => {
        waiting[0]?.scrollIntoView({ block: 'center' });
        return waiting.length;
      }),
    )
    .toBe(0);
}

for (const locale of locales) {
  const searchPath = localePath(locale, '/search/');

  test(`a typed query finds a result that opens (${locale})`, async ({ page }) => {
    const query = await newestPostTitle(page, locale);
    await page.goto(searchPath);
    await page.locator('#site-search input').fill(query);

    await scrollThroughResults(page);
    const result = page.locator('#site-search [data-search-result] a').first();
    await expect(result).toBeVisible();
    await expect(result).toHaveAttribute('href', new RegExp(`^${localePath(locale, '/')}`));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'pixels of horizontal overflow').toBeLessThanOrEqual(0);

    await result.click();
    await expect(page).not.toHaveURL(new RegExp(`${searchPath}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('h1')).toBeVisible();
  });

  test(`?q= prefills and runs the search (${locale})`, async ({ page }) => {
    const query = await newestPostTitle(page, locale);
    await page.goto(`${searchPath}?q=${encodeURIComponent(query)}`);
    await expect(page.locator('#site-search input')).toHaveValue(query);
    await expect(page.locator('#site-search')).toHaveAttribute('style', /min-height: 60vh/);
    await scrollThroughResults(page);
    await expect(page.locator('#site-search [data-search-result] a').first()).toBeVisible();
  });

  test(`the feed's channel links to the ${locale} home page`, async ({ request }) => {
    const response = await request.get(localePath(locale, '/rss.xml'));
    const feed = await response.text();
    const [channel = ''] = feed.split('<item>', 1);
    expect(/<link>([^<]*)<\/link>/.exec(channel)?.[1]).toMatch(
      new RegExp(`^https?://[^/]+${localePath(locale, '/')}$`),
    );
  });

  test(`a search without results offers a way on (${locale})`, async ({ page }) => {
    const { nothing, askUs } = useTranslations(locale).pages.search;
    await page.goto(searchPath);
    await expect(page.getByText(nothing)).toBeHidden();
    await page.locator('#site-search input').fill('qzxwvkjq');
    await expect(page.getByText(nothing)).toBeVisible();
    await expect(page.getByRole('link', { name: askUs })).toBeVisible();
  });

  test(`a visitor is told when search cannot load (${locale})`, async ({ page }) => {
    await page.route('**/pagefind/pagefind-component-ui.js', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: 'throw new Error("unavailable")' }),
    );
    await page.goto(searchPath);
    await expect(page.getByText(useTranslations(locale).pages.search.unavailable)).toBeVisible();
    await expect(page.locator('#site-search')).toBeHidden();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test(`the search page says what it needs (${locale})`, async ({ page }) => {
      await page.goto(searchPath);
      // `getByText` never looks inside `<noscript>`.
      const note = page.locator('main noscript p');
      await expect(note).toBeVisible();
      await expect(note).toHaveText(useTranslations(locale).pages.search.noScript);
    });
  });
}

test('Pagefind hashed files are cached for good, its entry point is not', async ({ request }) => {
  const entry = await request.get('/pagefind/pagefind-entry.json');
  expect(entry.headers()['cache-control']).not.toContain('immutable');

  const { languages } = (await entry.json()) as { languages: Record<string, { hash: string }> };
  const meta = await request.get(
    `/pagefind/pagefind.${languages[defaultLocale]?.hash ?? ''}.pf_meta`,
  );
  expect(meta.status()).toBe(200);
  expect(meta.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
});

test('static pages are searchable, without the logo as their picture', async ({ page }) => {
  const question = faqsByLocale[defaultLocale][0]?.question ?? '';
  await page.goto(`${localePath(defaultLocale, '/search/')}?q=${encodeURIComponent(question)}`);
  await scrollThroughResults(page);
  const faq = page.locator(
    `#site-search [data-search-result] a[href="${localePath(defaultLocale, '/faq/')}"]`,
  );
  await expect(faq).toBeVisible();
  const logo = siteData.logo.header?.src ?? siteData.logo.light;
  await expect(page.locator(`#site-search img[src$="${logo}"]`)).toHaveCount(0);
});
