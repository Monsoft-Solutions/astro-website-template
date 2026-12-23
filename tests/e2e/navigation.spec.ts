import { expect, horizontalOverflow, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

for (const locale of locales) {
  const t = useTranslations(locale);

  test(`mobile menu opens, closes and navigates (${locale})`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
    await page.goto(localePath(locale, '/'));
    const toggle = page.locator('[data-mobile-menu] > summary');
    const menu = page.getByRole('navigation', { name: t.a11y.mobileNavigation });
    await expect(menu).toBeHidden();

    await toggle.click();
    await expect(menu).toBeVisible();
    await toggle.click();
    await expect(menu).toBeHidden();

    await toggle.click();
    await menu.getByRole('link', { name: t.nav.about, exact: true }).click();
    await expect(page).toHaveURL(localePath(locale, '/about/'));
    await expect(menu).toBeHidden();
  });
}

test('the first Tab shows the skip link above the header', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const link = page.locator('a[href="#main-content"]');
  await expect(link).toBeFocused();
  const isOnTop = await link.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === element;
  });
  expect(isOnTop, 'nothing covers the skip link').toBe(true);
});

test('mobile menu holds the page still and Escape closes it', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
  await page.goto('/');
  const toggle = page.locator('[data-mobile-menu] > summary');
  await toggle.focus();
  await page.keyboard.press('Enter');
  const menu = page.locator('[data-mobile-menu] nav').first();
  await expect(menu).toBeVisible();
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  await page.mouse.move(100, 300);
  await page.mouse.wheel(0, 600);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test('mobile menu opened while the page loads stays open', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
  const slowImage = Promise.withResolvers<undefined>();
  await page.route('**/slow.png', async (route) => {
    await slowImage.promise;
    await route.fulfill({ contentType: 'image/svg+xml', body: '<svg/>' });
  });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const image = new Image();
      image.src = '/slow.png';
      document.body.append(image);
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const menu = page.locator('[data-mobile-menu] nav').first();
  await page.locator('[data-mobile-menu] > summary').click();
  await expect(menu).toBeVisible();
  expect(await page.evaluate(() => document.readyState)).toBe('interactive');

  slowImage.resolve(undefined);
  await page.waitForLoadState('load');
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await expect(menu).toBeVisible();
  await expect(page.locator('main')).toHaveJSProperty('inert', true);

  // What the browser sends when it brings the page back from its cache.
  await page.evaluate(() =>
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  await expect(menu).toBeHidden();
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
});

test('widening the window with the menu open leaves the page usable', async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
  await page.goto('/');
  await page.locator('[data-mobile-menu] > summary').click();
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  await page.setViewportSize({ width: 1400, height: 800 });
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
});

test('dropdowns open one at a time and close with Escape or a click outside', async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) < 1280, 'dropdowns are for the desktop layout');
  await page.goto('/');
  const dropdowns = page.locator('[data-dropdown]');
  test.skip((await dropdowns.count()) === 0, 'this navigation has no groups');
  const summary = dropdowns.first().locator('summary');
  const link = dropdowns.first().getByRole('link').first();

  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(link).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
  await expect(summary).toBeFocused();

  await summary.click();
  await expect(link).toBeVisible();
  await page.mouse.click(640, 700);
  await expect(link).toBeHidden();
});

for (const locale of locales) {
  test(`header fits a long brand name (${locale})`, async ({ page, viewport }) => {
    // A page without the template's own switch, as every page of a real site.
    await page.goto(localePath(locale, '/e2e/forms/'));
    const { actions } = useTranslations(locale);
    const longestAction = Object.values(actions).sort((a, b) => b.length - a.length)[0] ?? '';
    const buttons = await page
      .locator('[data-header-action], [data-mobile-menu] .btn-primary')
      .all();
    for (const button of buttons) {
      await button.evaluate((link, label) => {
        link.textContent = label;
      }, longestAction);
    }
    const brand = page.locator('[data-site-header] a').first();
    const name = await brand.evaluate(async (link) => {
      await document.fonts.ready;
      const element = [...link.querySelectorAll('span')].at(-1);
      if (!element) throw new Error('the header shows no name');
      const text = new Text('Northwestern Family Orthodontics & Associates');
      element.replaceChildren(text);
      const brokenWords = text.data
        .matchAll(/\S+/g)
        .filter(({ 0: word, index }) => {
          const range = document.createRange();
          range.setStart(text, index);
          range.setEnd(text, index + word.length);
          return range.getClientRects().length > 1;
        })
        .map(([word]) => word)
        .toArray();
      const range = document.createRange();
      range.selectNodeContents(text);
      const lineHeight = Number(getComputedStyle(element).lineHeight.replace('px', ''));
      return {
        brokenWords,
        lines: Math.round(range.getBoundingClientRect().height / lineHeight),
      };
    });
    expect(name.brokenWords, 'words of the name split over two lines').toEqual([]);
    if ((viewport?.width ?? 0) >= 1280) {
      expect(name.lines, 'lines of the name, of which two show').toBeLessThanOrEqual(2);
    }
    expect(await horizontalOverflow(page), 'pixels of horizontal overflow').toBeLessThanOrEqual(0);

    const header = await page.locator('[data-site-header]').boundingBox();
    const controls = page.locator('[data-site-header] :is(a, summary)').filter({ visible: true });
    let previousEnd = 0;
    const all = await controls.all();
    for (const control of all) {
      const box = await control.boundingBox();
      if (!box || !header) throw new Error('the header is not rendered');
      expect(box.x, 'controls do not overlap').toBeGreaterThanOrEqual(previousEnd - 1);
      expect(box.y + box.height).toBeLessThanOrEqual(header.y + header.height + 1);
      previousEnd = box.x + box.width;
    }
    expect(previousEnd).toBeLessThanOrEqual(viewport?.width ?? 0);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the mobile menu still opens and navigates', async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) >= 1280, 'the desktop layout has no menu');
    await page.goto('/');
    await page.locator('[data-mobile-menu] > summary').click();
    const menu = page.locator('[data-mobile-menu] nav').first();
    await menu.locator('a[href="/about/"]').click();
    await expect(page).toHaveURL('/about/');
  });
});

// Every other language, there and back; nothing on a one-language site.
const switches = locales.slice(1).flatMap((locale) => [
  { from: locales[0], to: locale },
  { from: locale, to: locales[0] },
]);

for (const { from, to } of switches) {
  test(`language switch keeps the page (${from} to ${to})`, async ({ page, viewport }) => {
    await page.goto(localePath(from, '/about/'));
    if ((viewport?.width ?? 0) < 1280) await page.locator('[data-mobile-menu] > summary').click();
    await page
      .locator('header')
      .getByRole('navigation', { name: useTranslations(from).a11y.languageSwitcher })
      .filter({ visible: true })
      .locator(`a[lang="${to}"]`)
      .click();
    await expect(page).toHaveURL(localePath(to, '/about/'));
    await expect(page.locator('html')).toHaveAttribute('lang', to);
  });
}
