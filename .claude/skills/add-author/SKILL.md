---
name: add-author
description: Add a new author profile (referenced by blog posts)
---

Add an author. Needs `features.blog`. Fields, translations and when the profile page exists: `.claude/skills/website-template/reference/blog.md`.

1. Ask for `name` and `bio` (short, used in cards and meta); optionally `role`, `avatar`, social links as full URLs (`twitter:creator` is parsed from the Twitter URL) and a longer bio. Ask for `role` and `bio` in the site's other languages too.
2. Create `src/data/authors/<id>.mdx`, plus `<id>-<locale>.mdx` per translation.
3. Run `pnpm build`. The profile route exists only once a published post references the author.
