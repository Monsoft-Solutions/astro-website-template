import { expect, type Page, test as base } from '@playwright/test';
import type { ConsentChoice } from '@utils/analytics';

interface Options {
  /** Consent stored before the first page load; `null` keeps the visitor undecided. */
  consent: ConsentChoice | null;
  /** The version of a page that explains itself; `null` is a first visit. */
  explain: 'explain' | 'example' | null;
  /** Console errors a test expects, such as the browser's own log of a 404 page. */
  allowedErrors: RegExp | null;
}

interface Fixtures {
  externalRequests: undefined;
  browserErrors: undefined;
}

// Mirrors CONSENT_STORAGE_KEY in `@utils/analytics`, which imports `astro:env` and can't load here.
const CONSENT_STORAGE_KEY = 'cookie-consent';

// Read by `src/explain/ExplainMemory.astro`. Most tests are about the site's own content.
const EXPLAIN_STORAGE_KEY = 'explain-mode';

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

export const test = base.extend<Options & Fixtures>({
  consent: ['declined', { option: true }],
  explain: ['example', { option: true }],
  allowedErrors: [null, { option: true }],

  page: async ({ page, consent, explain }, use) => {
    if (consent) {
      await page.addInitScript(
        ([key, value]) => {
          localStorage.setItem(key, value);
        },
        [CONSENT_STORAGE_KEY, consent] as const,
      );
    }
    if (explain) {
      await page.addInitScript(
        ([key, value]) => {
          localStorage[key] ??= value;
        },
        [EXPLAIN_STORAGE_KEY, explain] as const,
      );
    }
    await use(page);
  },

  // Third parties are stubbed so tests are offline-safe. CSP still applies before this runs.
  externalRequests: [
    async ({ context, baseURL }, use) => {
      await context.route(
        (url) => url.origin !== baseURL,
        (route) => {
          const type = route.request().resourceType();
          if (type === 'image') return route.fulfill({ contentType: 'image/png', body: PIXEL });
          if (type === 'script') return route.fulfill({ contentType: 'text/javascript', body: '' });
          return route.fulfill({ status: 204 });
        },
      );
      await use(undefined);
    },
    { auto: true },
  ],

  browserErrors: [
    async ({ page, allowedErrors }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' && !allowedErrors?.test(message.text())) {
          errors.push(`console: ${message.text()} (${message.location().url})`);
        }
      });
      page.on('pageerror', (error) => {
        errors.push(`pageerror: ${error.message}`);
      });
      await use(undefined);
      expect(errors, 'console and page errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** The first page a listing leads to: a linked headline, else any link below the listing's path. */
export async function firstEntry(page: Page, listing: string): Promise<string | undefined> {
  const headline = page.locator('main :is(h2, h3) a');
  const links = (await headline.count()) > 0 ? headline : page.locator('main [data-area] a');
  const hrefs = await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  return (
    hrefs.find((href) => href?.startsWith(listing) && href !== listing) ?? hrefs[0] ?? undefined
  );
}

/** Pixels the page can be scrolled sideways. */
export function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
}
