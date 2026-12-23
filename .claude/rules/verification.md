# Verify before claiming done

Done means it ran and you saw the result, not that it type-checks or reads right.

1. `pnpm verify` passes. While iterating, `pnpm typecheck && pnpm build` is the quick loop.
2. Look at what you changed in the built output: `.cloudflare/output/v1/workers/default/assets/<route>/index.html`, `robots.txt`, `sitemap-0.xml`, `rss.xml`.
3. Styling or layout: view it in a browser. No check sees a visual regression.
4. Forms and API routes: submit in `pnpm build && pnpm preview` and check the redirect's `status`, `reason` and locale.
5. Pages, components, forms or headers: run `pnpm test:e2e` too. It builds with extra test-only routes, so run `pnpm build` again before inspecting output or previewing.

`astro preview` keeps serving the build that existed when it started: after a rebuild, run `pnpm exec astro preview stop` and start it again.

## Tests

- Unit tests (`tests/unit/`): add or update one when changing logic in `src/utils/`. They run on every site built from this template, so don't depend on its flags or languages: set `siteData.features` in the test and take `en`/`es` from `./locales`.
- Browser tests (`tests/e2e/`): import `test` and `expect` from `./fixtures` (it fails on console and page errors; `test.use({ allowedErrors })` for expected ones), use `localePath` and `useTranslations` from `./site` instead of literal URLs or copy, and add new main pages to `tests/e2e/site.ts`. Routes that only tests need go in `tests/e2e/fixture-site/`. No fixed sleeps.
