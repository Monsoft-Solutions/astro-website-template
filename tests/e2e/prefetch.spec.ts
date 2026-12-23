import { expect, test } from './fixtures';

test('the next page is prefetched on hover, one-off URLs never', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1280', 'hover needs a mouse');

  const candidates = new Set<string>();
  const devtools = await page.context().newCDPSession(page);
  devtools.on('Preload.preloadingAttemptSourcesUpdated', ({ preloadingAttemptSources }) => {
    for (const { key } of preloadingAttemptSources) {
      const { pathname, search } = new URL(key.url);
      candidates.add(`${key.action} ${pathname}${search}`);
    }
  });
  const prefetched: string[] = [];
  devtools.on('Preload.prefetchStatusUpdated', ({ key, status }) => {
    if (status === 'Ready') prefetched.push(new URL(key.url).pathname);
  });
  await devtools.send('Preload.enable');

  await page.goto('/');
  await page.evaluate(() => {
    for (const href of ['/about/', '/contact/?plan=pro', '/api/contact', '/robots.txt']) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = `Go to ${href}`;
      document.querySelector('main')?.prepend(link);
    }
  });
  await expect.poll(() => [...candidates]).toContain('Prefetch /about/');
  const oneOff = [...candidates].filter((url) => /[?.]|\/api\//.test(url));
  expect(oneOff).toEqual([]);
  expect([...candidates].filter((url) => url.startsWith('Prerender'))).toEqual([]);

  await page.getByText('Go to /about/').hover();
  await expect.poll(() => prefetched).toEqual(['/about/']);
});
