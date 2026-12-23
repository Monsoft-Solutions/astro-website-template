---
paths:
  - 'src/data/blog/**'
  - 'src/data/authors/**'
  - 'src/content.config.ts'
  - 'src/features/blog/pages/blog/**'
---

# Blog content — posts, authors, content collections

Blog and author content uses Astro's Content Layer (defined in `src/content.config.ts`). Schemas are enforced by Zod — build fails on missing/invalid frontmatter.

## Add a blog post

File: `src/data/blog/<slug>.mdx` (slug becomes the URL: `/blog/<slug>/`)

```mdx
---
title: Post Title Here
description: What the reader gets, important words first (shown in search and social previews).
pubDate: 2025-01-15
updatedDate: 2025-01-16
author: jane-doe
reviewedBy: john-smith # optional
category: Tutorials
tags:
  - Astro
  - Web Development
image: /images/blog/my-post.jpg # a file in public/
draft: false
# Optional SEO overrides:
canonicalUrl: https://original-publisher.com/post-slug/
noindex: false
ogImage: /custom-og-for-this-post.png
ogImageAlt: Descriptive alt text for the OG image
---

Post content in Markdown/MDX here.
```

**Required:** `title`, `description`, `pubDate`, `author`, `category`, `tags`
**Optional content:** `updatedDate`, `reviewedBy`, `image`, `draft` (defaults to `false`)
**Optional SEO** (handled automatically by `src/features/blog/pages/blog/[id].astro`): `canonicalUrl`, `noindex`, `ogImage`, `ogImageAlt`

### Rules

- `author` is a **reference by file ID** — the filename (no extension) in `src/data/authors/`. Example: `author: jane-doe` → `src/data/authors/jane-doe.mdx`. **Never use a string literal name.**
- `reviewedBy` is the same kind of reference: a qualified person who checked the content (medical, legal, financial topics). Their `role` is shown as the credential (`role: DDS, orthodontist`). Never name someone who didn't do the review.
- `updatedDate`: set it only when the content really changed. It is shown on the page and becomes `dateModified` and the sitemap `lastmod`.
- `draft: true` filters the post from `getPublishedPosts()` — it won't appear in the blog index, RSS, or sitemap, and gets no static route. Useful for unpublished drafts committed to main.
- Use `canonicalUrl` only for cross-posted content (original published elsewhere). Leaving it unset uses the auto-derived canonical.
- `image` is the hero image. Social previews use the card generated for the post; `ogImage` replaces it.
- Date fields auto-coerce from strings.

The byline under the title links to the author's and reviewer's profile pages; reviewers get one even without posts of their own. BlogPosting JSON-LD is generated automatically on the detail page with: `publisher`, `mainEntityOfPage`, inline Person author (`@id` pointing to the author's profile page; the reviewer is `reviewedBy` on the WebPage node), word count, `articleSection` from category, article OG tags.

### Social sharing on posts

`src/components/blog/ShareLinks.astro` is auto-included at the end of every post. It renders X / LinkedIn / Facebook as plain links plus a Copy-link button. The copy-link button is the **only** client-side JS in the blog (an inline `<script>` calling `navigator.clipboard.writeText`); no framework, no `is:client`. Don't add additional sharing widgets — they bloat the page and bypass the consent gate.

### What to write

- First-hand material: the business's real cases, prices, photos, numbers and mistakes. Skip topics where the post would repeat what every other site says.
- One post per topic. No series of near-identical posts that only swap the city, the service or the keyword.
- Answer the title's question in visible text in the first paragraph, then explain. Don't hide key answers in a closed accordion.
- Write for the reader. Rewriting text for AI, splitting it into chunks or repeating keywords does nothing in Google.

## Add an author

File: `src/data/authors/<slug>.mdx` (slug becomes the URL: `/blog/author/<slug>/`)

```mdx
---
name: Author Name
avatar: /avatars/author-name.png # local file in public/; external hosts need a CSP entry
bio: A short bio about the author.
role: Job Title
social:
  twitter: https://twitter.com/handle
  github: https://github.com/handle
  linkedin: https://linkedin.com/in/handle
  website: https://example.com
---

Optional extended bio content in Markdown here.
```

**Required:** `name`, `bio`
**Optional:** `avatar`, `role`, `social.{twitter, github, linkedin, website}` (all optional)

### Rules

- `twitter:creator` meta on blog posts is auto-derived by parsing the handle from `social.twitter` — so provide the full URL (e.g. `https://twitter.com/janedoe`), not just `@janedoe`.
- All non-empty `social.*` values flow into the Person schema's `sameAs` array.
- Person + ProfilePage JSON-LD is emitted automatically on `/blog/author/<id>/`.
- Translate the profile for each other locale: `<id>-<locale>.mdx` with `locale`, `translationOf: <id>` and every field in full (`role` is what readers see as the credential). Posts in any language name the source `<id>`, and the profile URL uses it too.

## Add a new content collection

Follow the pattern in `src/content.config.ts`:

```typescript
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection, reference } from 'astro:content';

const newCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/data/collection-name', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    // ... more fields
  }),
});

// Add to the exports
export const collections = { authors, blog, newCollection };
```

Use `reference('otherCollection')` for cross-collection links (like blog → authors). Keep `generateId: fileId` and spread `localeFields` / `slugField` for translatable content (see the `website-template` skill, `reference/collections.md`).

## Reading content in pages

Always use helpers from `@utils/blog` instead of calling `getCollection` directly — they filter drafts, sort by date, and compute stats:

- `getPublishedPostsForLocale(locale)` / `getPublishedPosts()` — drafts filtered, newest first
- `getAuthor(reference, locale)` — the author or reviewer in the page's language; never `getEntry(post.data.author)`
- `getAllCategories(posts)` / `getAllTags(posts)` — each with its `slug`, `name` and `posts`. Spell a tag the same way everywhere: names that differ only in capitals share a page, and other names with the same URL (`C++`, `C#`) stop the build
- `getRelatedPosts(current, allPosts, limit)` — score-based related
- `readingTimeMinutes(body)` — minutes; the text around it comes from the catalog
- `slugify(text)` — URL segments for tags/categories; dates via `formatDate(date, locale)` from `@utils/i18n`
