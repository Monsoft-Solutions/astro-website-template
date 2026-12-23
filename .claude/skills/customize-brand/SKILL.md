---
name: customize-brand
description: Change the brand of a site that is already set up (name, copy, colors, fonts, logos, contact, social, legal, navigation, sections)
---

Edit an initialized site's brand. A first-time setup is the `init-project` skill instead.

1. Ask which parts to change, unless the request already says.
2. `.claude/skills/website-template/reference/new-brand.md` lists every touch point; `reference/theming.md` covers colors and fonts, `reference/design.md` the look, `reference/local-business.md` the business fields.
3. Page text is in `src/i18n/en.ts` and the other catalogs. Social card colors are set in `src/data/og-theme.ts`, not read from CSS.
4. Run `pnpm verify`, then check title, canonical and the Organization node in `.cloudflare/output/v1/workers/default/assets/index.html`.
