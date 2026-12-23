# `siteData` is the single source of truth

Brand and SEO settings live in `src/data/site-data.ts`. Never write the production URL, brand name, social handles or URLs, contact details or legal data anywhere else: import `siteData` (URLs are `${siteData.url}/path/`). `astro.config.mjs`, JSON-LD, `Head.astro`, `robots.txt`, RSS and `llms.txt` already derive from it. A new brand-level field extends the `SiteData` interface there.

Optional sections (blog, search, pricing, careers, case studies, team, changelog, services, locations) are switched only in `siteData.features`. Read a flag with `isEnabled('<flag>')` from `@utils/features`, or tag list entries with `feature` and filter with `withEnabledFeatures()`. Never read `siteData.features.x` inline, delete route files, or `noindex` a section to hide it.
