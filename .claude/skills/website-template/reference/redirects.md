# Redirects

`astro.config.mjs` ships an empty `redirects: {}`. Fill it when migrating from an old URL scheme.

```js
redirects: {
  '/old-about/': '/about/',
  '/legacy/[id]': { status: 301, destination: '/blog/[id]' },
},
```

How it builds on Cloudflare (verified with Astro 7.5 + `@astrojs/cloudflare` 14):

- The adapter writes the rules to `.cloudflare/output/v1/workers/default/assets/_redirects`, which Workers static assets serve as real HTTP redirects (no meta-refresh pages). `'/old-about/'` produces rules for both `/old-about/` and `/old-about`.
- A plain string destination is a **301**. Use `{ status: 302, destination }` only for temporary moves.
- Dynamic redirects must use the **destination route's param name** and no trailing slash: the blog detail route is `blog/[id]`, so `'/blog/[slug]/'` or `'/blog/[id]/'` fail the build with `InvalidRedirectDestination`.
- A dynamic rule is emitted as `/legacy/:id /blog/:id 301`, without the trailing slash, so visitors take a second hop to `/blog/<id>/`. For URLs that matter for SEO, list explicit static pairs instead.
- `trailingSlash` stays unset in `astro.config.mjs`. With `'always'` the adapter writes only the `/old-about/` rule, so old links without the slash answer 404, and a form that posts to `/api/x` takes an extra redirect. Slashless page URLs already redirect to the canonical one, and `check:seo` rejects slashless links.
- Keep source and destination trailing-slashed for static pairs (project convention, and `check:seo` rejects slashless internal links).

Don't use redirects for locales: `/es/...` is served natively by i18n routing. Don't use them to hide a disabled optional section either ([feature-flags.md](feature-flags.md)).

Verify: `pnpm build && cat .cloudflare/output/v1/workers/default/assets/_redirects`, then `pnpm preview` and `curl -sI http://localhost:4321/old-about/` (expect `301` + `location: /about/`).
