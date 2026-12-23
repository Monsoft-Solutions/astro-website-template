---
name: add-page
description: Scaffold a new static page with breadcrumb, SEO, OG image, translations and nav entry
---

Add a static page by following `.claude/skills/website-template/reference/pages.md`. For landing content also read `reference/sections.md` there, and `reference/design.md` before writing markup.

1. Ask for the title and slug, a short meta description, which locales get the page (default: all), whether it belongs to an optional section, and where it appears in the navigation.
2. Follow the reference: catalog strings, body component, route files, page-type schema, OG image, navigation.
3. Run `pnpm build && pnpm check:seo` and inspect the page and its OG image in the build output.
