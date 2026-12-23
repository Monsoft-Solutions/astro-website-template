---
name: seo-audit
description: Pre-launch SEO audit — automated check:seo gate plus the manual checks it can't do
---

Run a pre-launch SEO QA pass on the built site. Read `.claude/rules/seo.md` first; `scripts/check-seo-output.mjs` automates most of it.

**Workflow:**

1. Build as production: `pnpm typecheck && pnpm build` with `PUBLIC_SITE_INDEXABLE` **unset** (`false` makes every page noindex) and `PUBLIC_SITE_URL` unset or equal to the production origin (it rewrites canonicals, hreflang and the sitemap).
2. Run `pnpm check:seo`. What it fails on is listed in `.claude/rules/seo.md` under "Output gate"; titles over 70 and descriptions over 170 characters only warn, so check that the important words come first.
3. Manual checks the gate can't do:
   - **Copy quality:** titles and descriptions unique, matching the page intent, important words first; `<h1>` matches the title intent.
   - **Schema semantics:** Organization vs the intended LocalBusiness subtype (`siteData.businessType`), E.164 `telephone`, `address`/`areaServed`, `sameAs` = real profiles only; ContactPage/AboutPage/ProfilePage on those pages; BlogPosting/JobPosting/Product where expected. Validate one page per type at https://validator.schema.org/ and the Rich Results Test.
   - **Content:** real cases, prices and photos of the business; no near-identical city or service pages; key answers in visible text near the top, not in a closed accordion (rule `seo.md`).
   - **Optional sections:** for each `false` flag in `siteData.features`, `ls .cloudflare/output/v1/workers/default/assets/<section>/` must fail and nothing links to it.
   - **Robots:** `cat .cloudflare/output/v1/workers/default/assets/robots.txt` — only `/api/` disallowed, a training group only when `siteData.aiTraining` is `'disallow'`, `Sitemap:` on the production origin.
   - **Feeds and search:** `.cloudflare/output/v1/workers/default/assets/rss.xml` items have title/link/pubDate/description (blog on); `.cloudflare/output/v1/workers/default/assets/pagefind/` exists (search on); `/search/` is noindex and absent from `sitemap-0.xml`.
   - **OG images:** open a few `.cloudflare/output/v1/workers/default/assets/og/*.png` and check text fits and brand colors are right.
   - **Preview safety:** a build with `PUBLIC_SITE_INDEXABLE=false` must produce `noindex, nofollow` everywhere and `Disallow: /` (rerun `pnpm check:seo` on it).
4. Report a table `| Route | Check | Status | Detail |`. Anything red blocks the launch.
