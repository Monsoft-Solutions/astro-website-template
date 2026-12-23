import { expect, horizontalOverflow, test } from './fixtures';
import { localePath, locales, useTranslations } from './site';

const isDesktop = (viewport: { width: number } | null) => (viewport?.width ?? 0) >= 1024;

for (const locale of locales) {
  const t = useTranslations(locale);

  test(`action bar stays in reach and covers nothing (${locale})`, async ({ page, viewport }) => {
    await page.goto(localePath(locale, '/e2e/action-bar/'));
    const bar = page.getByRole('navigation', { name: t.a11y.quickActions });
    if (isDesktop(viewport)) {
      await expect(bar).toBeHidden();
      return;
    }
    await expect(bar).toBeInViewport();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    await page.evaluate(() => {
      scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    });
    const footer = await page.locator('footer').last().boundingBox();
    const box = await bar.boundingBox();
    if (!footer || !box) throw new Error('nothing to compare');
    expect(footer.y + footer.height).toBeLessThanOrEqual(box.y + 1);
  });
}

for (const locale of locales) {
  const { actionBar, a11y } = useTranslations(locale);
  const labels = Object.values(actionBar);

  for (const path of ['/e2e/action-bar/', '/e2e/action-bar-chat/']) {
    test(`every label fits its button (${locale}, ${path})`, async ({ page, viewport }) => {
      test.skip(isDesktop(viewport), 'the bar is for small screens');
      await page.goto(localePath(locale, path));
      const buttons = page.getByRole('navigation', { name: a11y.quickActions }).getByRole('link');
      await expect(buttons).toHaveCount(3);
      const all = await buttons.all();
      for (const button of all) {
        for (const label of labels) {
          const space = await button.evaluate(async (element, text) => {
            await document.fonts.ready;
            const span = element.querySelector('span');
            if (!span) throw new Error('the button has no label');
            span.textContent = text;
            const range = document.createRange();
            range.selectNodeContents(span);
            const [inner, outer] = [range.getBoundingClientRect(), element.getBoundingClientRect()];
            return Math.min(
              inner.left - outer.left,
              outer.right - inner.right,
              outer.bottom - inner.bottom,
            );
          }, label);
          expect(space, `pixels around "${label}"`).toBeGreaterThanOrEqual(3);
        }
      }
    });
  }
}

test('action bar leaves the corner to a chat button', async ({ page, viewport }) => {
  test.skip(isDesktop(viewport), 'the bar is for small screens');
  await page.goto('/e2e/action-bar-chat/');
  const buttons = await page.locator('nav.fixed').getByRole('link').all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const link of buttons) {
    const box = await link.boundingBox();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((viewport?.width ?? 0) - 72);
  }
});

test.describe('undecided visitor', () => {
  test.use({ consent: null });

  test('the consent banner sits above the action bar', async ({ page, viewport }) => {
    test.skip(isDesktop(viewport), 'the bar is for small screens');
    await page.goto('/e2e/action-bar/');
    const banner = await page.locator('#cookie-consent').boundingBox();
    const bar = await page.locator('nav.fixed').boundingBox();
    if (!banner || !bar) throw new Error('nothing to compare');
    expect(banner.y + banner.height).toBeLessThanOrEqual(bar.y);
  });
});

test('pages without the bar keep no room for it', async ({ page }) => {
  await page.goto('/e2e/forms/');
  await expect(page.locator('html')).not.toHaveAttribute('data-action-bar');
  await expect(page.locator('body')).toHaveCSS('padding-bottom', '0px');
});
