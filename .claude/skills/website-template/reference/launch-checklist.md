# Launch checklist

In this order.

1. **`pnpm check:launch`** passes: the Explain layer is off, no template values, text, images or sample entries, the required secrets have values, and analytics and Turnstile are complete. `--remote` checks the secrets on the deployed Worker. Sample entries carry `sample: true`; delete the entry, or remove the line once the content is real.
2. **Domain**: attached to the Worker in the Cloudflare dashboard and equal to `siteData.url`.
3. **Cloudflare zone AI settings** (domain → Security → Settings): Training must never be **Block**. Since September 15, 2026, Block also stops Googlebot, Bingbot and Applebot, which takes the site out of search. To refuse training and keep search, choose **Disallow AI Training**. Source: [Cloudflare](https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers).
4. **Live robots.txt**: run `pnpm check:live` against a build of the deployed commit, and open `/robots.txt`. Rules Cloudflare adds appear above the site's own; nothing may disallow `/` for `*`, Googlebot, Bingbot or Applebot.
5. **Search Console and Bing Webmaster Tools**: verify the domain and submit `/sitemap-index.xml` in both.
6. **Form protection**: set both Turnstile keys (`check:launch` warns without them), and add a [rate limiting rule](https://developers.cloudflare.com/waf/rate-limiting-rules/) for paths that start with `/api/`, by IP address, action Block (domain → Security → Security rules). The Free plan has one rule, which counts over 10 seconds and blocks for 10; 5 requests per 10 seconds is enough for people. Pro counts over up to a minute and blocks for up to an hour.
7. **IndexNow**: set `siteData.indexNowKey` (or `INDEXNOW_KEY`); the GitHub deploy submits changed pages. See [deploy-cloudflare.md](deploy-cloudflare.md).
8. **Google Business Profile** (local businesses): name, address, phone, hours and website are the same as on the site.

**HSTS** covers only the site's own host, for a year. Add `includeSubDomains` in `src/utils/security-headers.ts` once every subdomain (mail, shop, old tools) answers on HTTPS, and `preload` only after that: browsers keep both for months, so a mistake cannot be taken back quickly.

Also before launch: send the contact form once and confirm the email arrives, and have the privacy policy and terms reviewed.
