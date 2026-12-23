---
name: test-ui
description: Browser QA for this Astro site via Claude in Chrome (or the Playwright MCP) — navigation and the mobile <details> menu, contact form + status alerts, consent banner and Cookie settings, language switcher/hreflang, FAQ accordion, search, 375px overflow, console errors. Use when the user asks to "test the page", "verify X works in the browser", "check responsive/mobile layout", "QA the navigation or form", or before launch.
argument-hint: <url-path> <what-to-verify>
---

# Test UI

Drive a real browser against the running site and report evidence, not impressions. Pick only the checklists that match `$ARGUMENTS`; this is not an end-to-end suite.

## 1. Pick the server

| Testing                                                        | Run                                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Forms / `/api/*`, Pagefind search, security headers, redirects | `pnpm build && pnpm preview` (the built Worker in `workerd`, like production; reads `.dev.vars`) |
| Layout, styling, navigation, copy, consent banner              | `pnpm dev` (HMR)                                                                                 |

Probe before testing: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/` (`200` = ready). If nothing answers, ask the user to start the right command; don't start a long-running server yourself unless asked. Always navigate with trailing slashes (`/about/`).

## 2. Pick the browser driver

- **Claude in Chrome** (`mcp__claude-in-chrome__*`): the user's real Chrome. The tools are deferred; load them in one call, e.g. `ToolSearch("select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__find,mcp__claude-in-chrome__form_input,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__read_console_messages,mcp__claude-in-chrome__read_network_requests,mcp__claude-in-chrome__resize_window")`. Start with `tabs_context_mcp`, work in a new tab (`tabs_create_mcp`), never reuse tab IDs from an earlier session.
- **Playwright MCP** (`mcp__plugin_playwright_playwright__browser_*`; add the server or its plugin to your own Claude Code setup): headless-friendly alternative when the extension isn't connected. Equivalents: `browser_navigate`, `browser_snapshot` (read the page), `browser_click`, `browser_fill_form`, `browser_resize`, `browser_evaluate`, `browser_console_messages`, `browser_network_requests`.

Use the accessibility snapshot (`read_page` / `browser_snapshot`) as the source of truth; screenshots only for visual questions.

## 3. Checklists

### Every page tested

- **Console:** no `error` entries (`read_console_messages` / `browser_console_messages`). A page that looks fine but logs an error is a regression.
- **375px:** resize to 375×812 **before** navigating; `document.documentElement.scrollWidth <= window.innerWidth` must be true (no horizontal overflow). Cards, hero and form fields stack.
- One visible `<h1>`; skip link appears on first `Tab` and moves focus to `#main-content`.

### Navigation

- Desktop: every `mainNavigation` entry renders and resolves; links into disabled sections (`siteData.features`) are absent.
- Desktop dropdowns are `<details>`: one open at a time; Escape closes and returns focus; a click outside closes.
- Mobile (375px): the header menu is a `<details>` element. Tapping its `<summary>` sets `open`; the page behind doesn't scroll or take focus; Escape closes it; links inside navigate; the language switcher inside it works.
- Action bar (when `siteData.actionBar` is set, below 1024px): stays at the bottom, doesn't cover the footer at the end of the page, and the consent banner sits above it.
- Footer: columns match `footerNavigation`, social links match `siteData.social`, when `siteData.credits` is set, the "Website by <name>" credit links with `utm_source=<host>&utm_medium=referral&utm_campaign=footer-credit` (absent by default).

### Contact form (`/contact/`, use `pnpm preview`)

- Honeypot (`#contact-form-contact_reference_2`) is off-screen and not focusable by `Tab`.
- Turnstile widget renders only when `PUBLIC_TURNSTILE_SITE_KEY` is set.
- Submit valid data → 303 to `/contact/?status=success#contact-form` (or `/<locale>/contact/…` when submitted from a localized page); the success alert is visible and scrolled into view.
- Without `RESEND_API_KEY` in `.dev.vars` the handler must still redirect, with `status=error&reason=send`; report that as expected config, not success.
- Submit with `name@localhost` as the email (the browser accepts it, the server does not) → `status=error&reason=validation&field=email.email`; the other fields keep their text, the email field is focused, marked `aria-invalid` and explained under it.
- Submit empty → no request; each required field shows its message in the page's language and the first one is focused.
- Status alerts without submitting (the page is static, so they are revealed client-side): open `/contact/?status=success#contact-form`, `/contact/?status=error&reason=validation#contact-form` (also `captcha`, `send`, `server`) and confirm the matching localized message appears and the others stay hidden. Without the `#fragment` nothing shows.

### Consent banner (only when a GA4 ID is set)

- First visit (`localStorage.removeItem('cookie-consent')`, reload): banner visible.
- Accept → `localStorage['cookie-consent'] === 'accepted'`, banner hides, requests to `google-analytics.com` / `googletagmanager.com` appear.
- Decline → `'declined'`, banner hides, no GA collect requests, `_ga*` cookies cleared.
- Reload → banner stays hidden.
- Footer "Cookie settings" button is visible and re-opens the banner with focus on its first button.
- No GA ID → no banner and no "Cookie settings" button at all.

### Languages and hreflang

- The switcher shows one link per locale. On a page with a real translation it points at that translation; otherwise at that locale's homepage, never a 404.
- `<link rel="alternate" hreflang>` tags in the head list only URLs that exist (follow each one; expect 200). A page without translations has no hreflang tags.
- `<html lang>` and visible UI strings match the URL's locale.

### FAQ (`/faq/`)

- Each question is a `<details>`; clicking toggles `open`, several can be open at once, works without JS.

### Blog (when `features.blog` is on)

- `/blog/` lists cards; pagination appears past 9 posts and `/blog/2/` titles end with "(Page 2)".
- `/blog/<slug>/`: `<h1>` = title, breadcrumb trail, TOC for posts with headings, author card, related posts, share links; "Copy link" changes its label.

### Search (`/search/`, `pnpm preview` only)

- Typing a known term shows results; clicking one navigates. `/search/?q=term` prefills and runs the search. If the Pagefind files do not load, the page says search is unavailable (in dev they come from the last `pnpm build`). The page carries `noindex`.

### 404

- `/does-not-exist/` renders the branded 404 (and `/es/does-not-exist/` the Spanish one under `pnpm preview`).

### Screenshots and phone previews

- Scroll the whole page before a full-page capture, or lazy images come out blank; wait for entrance animations to finish.
- Phone widths need Playwright or CDP device emulation: headless Chrome's `--window-size=390` lays out at about 500px.
- On the user's phone: build with `PUBLIC_SITE_INDEXABLE=false`, run `pnpm exec astro preview --port <p> --host 127.0.0.1 --allowed-hosts .ngrok-free.app,.ngrok-free.dev,.ngrok.app`, then `ngrok http 127.0.0.1:<p>`. The free ngrok plan has one domain per account: if another tunnel holds it (`ERR_NGROK_334`), ask before stopping it, and never run a second tunnel on the same domain (it load-balances between the two sites). Rebuild the indexable version before deploying.

## 4. Anti-patterns

- Don't trigger `alert()` / `confirm()` / `prompt()`; they block the browser session.
- Don't retry a failing tool call more than 2–3 times; report what you tried.
- Don't claim success without evidence: quote the snapshot text, the final URL, or the console output.

## 5. Report

| Check                | Status | Evidence                                                         |
| -------------------- | ------ | ---------------------------------------------------------------- |
| Contact form submits | ✅     | Landed on `/contact/?status=success#contact-form`, alert visible |
| Mobile menu          | ✅     | `<details open>` after tapping the summary at 375px              |
| No overflow at 375px | ❌     | `scrollWidth` 412 on `/example/` (wide table)                    |

Then list each regression with its URL and reproduction steps.
