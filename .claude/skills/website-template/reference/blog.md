# Blog posts and authors

Requires `features.blog` (routes in `src/features/blog/pages/`). The frontmatter templates and rules are in rule `blog-content.md`, which auto-loads when you touch `src/data/blog/**` or `src/data/authors/**`. This file covers what the rule does not.

## Add a post — `src/data/blog/<slug>.mdx`

- **Required:** `title`, `description` (important words first), `pubDate`, `author`, `category`, `tags`.
- **Optional:** `updatedDate` (only for real changes; becomes the sitemap `lastmod`), `reviewedBy` (author id of a qualified reviewer, for medical, legal or financial posts), `image` (hero; remote hosts must be allow-listed in `image.remotePatterns`), `draft` (default `false`), `canonicalUrl` (cross-posts only), `noindex`, `ogImage`, `ogImageAlt`.
- **i18n:** `locale` (defaults to the default locale), `translationOf: <source-id>` (either direction), `slug` (public URL segment, lowercase kebab-case; defaults to the filename). Name translations `<name>-<locale>.mdx`, e.g. `src/data/blog/welcome-es.mdx`.
- `author` is the **file id** of `src/data/authors/<id>.mdx`, never a name string.
- The URL is `entryPath('blog', post)` → `/blog/<slug>/` or `/<locale>/blog/<slug>/`. Never build it by hand.

Generated automatically, do not re-implement: byline with links to author and reviewer, BlogPosting JSON-LD with Person author `@id`, `reviewedBy` on the WebPage, breadcrumb, article OG tags, `twitter:creator` (parsed from the author's `social.twitter` URL), `/og/blog/<slug>.png`, RSS item (`/rss.xml`, `/<locale>/rss.xml`), sitemap entry, Pagefind index (when `search` is on), `llms.txt` entry. Page markup: `src/components/blog/BlogPostPage.astro` (byline, contents list, share links, related posts); lists of posts everywhere: `PostList.astro`. How each MDX element looks is `.prose` in `src/styles/global.css`: the first paragraph is larger, tables scroll by themselves on phones, code is black on white.

## Add an author — `src/data/authors/<id>.mdx`

- **Required:** `name`, `bio`. **Optional:** `avatar`, `role`, `social.{twitter,github,linkedin,website}` (full URLs), `locale`, `translationOf`.
- Profile page `/blog/author/<id>/` (ProfilePage + Person JSON-LD) is generated **only in locales where the person wrote or reviewed published posts** (`getAuthorsWithPosts(locale)`).
- **Translate the profile** where it is read in another language: `<id>-<locale>.mdx` with `locale`, `translationOf: <id>` and every field written in full. The `role` is a reviewer's credential, so don't leave it in English. Posts keep naming the source id; `getAuthor(reference, locale)` picks the translation for bylines, cards, feeds and JSON-LD, and the URL keeps the source id in every locale, which ties the profiles by hreflang. Without a translation the original is shown.
- Link a team member to their author profile with `authorRef: <author-id>` in `src/data/team/<member>.mdx`.

## Read posts in code

Use `@utils/blog`: `getPublishedPostsForLocale(locale)` (drafts out, newest first), `getPublishedPosts()`, `getAuthor(reference, locale)` (never `getEntry`), `getAuthorProfiles(locale)` (people with the posts they wrote and reviewed), `getAuthorsWithPosts(locale)`, `getAllCategories(posts)`, `getAllTags(posts)`, `getRelatedPosts(...)`, `readingTimeMinutes(body)`, `slugify(text)`. Dates: `formatDate(date, locale)` from `@utils/i18n`.

## Verify

`pnpm build` (Zod validates frontmatter), then `ls .cloudflare/output/v1/workers/default/assets/blog/<slug>/` and `grep '<title>' .cloudflare/output/v1/workers/default/assets/rss.xml`.
