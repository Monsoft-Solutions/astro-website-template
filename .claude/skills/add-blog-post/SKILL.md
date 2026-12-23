---
name: add-blog-post
description: Add a new MDX blog post with validated frontmatter
---

Add a blog post. Needs `features.blog`. Frontmatter fields and writing rules: `.claude/rules/blog-content.md`; more in `.claude/skills/website-template/reference/blog.md`.

1. Ask for title, description, publication date (default today), author, category, tags, and optionally a hero image, reviewer, draft status, SEO overrides or locale.
2. `author` is the file id of `src/data/authors/<id>.mdx`. If that author does not exist yet, create it first with the `add-author` skill.
3. Create `src/data/blog/<slug>.mdx`. Never invent facts, quotes or a reviewer.
4. Run `pnpm build && pnpm check:seo`, then confirm `.cloudflare/output/v1/workers/default/assets/blog/<slug>/index.html` and `.cloudflare/output/v1/workers/default/assets/og/blog/<slug>.png` exist.
