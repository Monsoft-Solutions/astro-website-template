# Website template (Astro)

A base for business websites: Astro 7 on Cloudflare Workers (static pages plus Worker API routes), Tailwind CSS v4, content collections, i18n (en + es), pnpm 12, Node 24, strict TypeScript.

**This repository is the template.** Keep it brand-neutral (placeholder brand `SiteTemplate`, `example.com`) and add no client-specific content. A fix that every site needs belongs here, not only in the site that found it.

## Commands

- `pnpm dev`: dev server with HMR on http://localhost:4321
- `pnpm build`: production build. It does not type-check; `pnpm typecheck` does.
- `pnpm preview`: the built Worker in `workerd`. Needed for forms, API routes and search.
- `pnpm test`: unit tests. One file: `pnpm test tests/unit/forms.test.ts`
- `pnpm test:e2e`: browser tests on a production build. One file: `pnpm test:e2e tests/e2e/contact.spec.ts`. `E2E_PORT` changes the port (4322).
- `pnpm verify`: lint, format check, typecheck, custom rules, unit tests, build, `check:seo`. **Must pass before work counts as done.** Browser tests are separate.
- `pnpm lint:fix`, `pnpm format`: auto-fix
- `pnpm check:launch`: template leftovers and missing settings, before a site goes live. Fails on the template itself.
- `pnpm run deploy`: build and `cf deploy`. Write `run`: bare `pnpm deploy` is a pnpm built-in. Deploy only when asked.

## Decisions the code does not explain

- The deploy tool is the `cf` CLI, configured in `cloudflare.config.ts`. There is no Wrangler config.
- The build lands in `.cloudflare/output/v1/workers/default/assets/`, not `dist/`.
- `src/data/site-data.ts` is the only home for brand data.
- Optional sections are switched by `siteData.features`, never by deleting or hiding routes.
- Every page explains itself: `src/explain/` holds notes shown instead of the sample content, switched by `siteData.explain`. A real site sets it to `false` (`website-template` skill, `reference/explain.md`).
- A page is a thin route file per locale plus one body component (`src/components/pages/*PageBody.astro`). All visible text comes from the typed catalog in `src/i18n/`.
- Components use the semantic tokens in `src/styles/global.css`, so a rebrand does not touch them.
- Secrets live in `.dev.vars` or `.env`, which you cannot read or write: tell the user what to put there.

## Where the guidance is

`.claude/rules/` loads by itself; most files there load only when you touch matching paths. Before adding or restructuring something (page, section, collection, form, schema, locale, redirect, theme, deploy), use the `website-template` skill: it points to one reference file per task. A new brand starts with the `init-project` skill. Browser checks use `test-ui`.
