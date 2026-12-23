---
paths:
  - 'src/utils/analytics.ts'
  - 'src/components/Analytics.astro'
  - 'src/components/ConsentBanner.astro'
  - 'src/layouts/BaseLayout.astro'
  - '.env'
  - '.env.example'
---

# Analytics — consent-gated GA4

GA4 ships wired up but **disabled by default** until a measurement ID is set. When it's enabled, Google Consent Mode v2 gates all tracking behind an explicit user opt-in.

## Enable analytics

Either:

- Set `PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env`, OR
- Set `analytics.ga4MeasurementId` on `siteData` for a hardcoded override.

`<Analytics />` and `<ConsentBanner />` are already mounted inside `BaseLayout.astro`. They render **only** when a measurement ID is present.

Shared constants (`gaMeasurementId`, `analyticsEnabled`, `CONSENT_STORAGE_KEY`) and the `trackEvent()` helper live in `src/utils/analytics.ts`.

## Consent flow

1. First visit: banner shows. Nothing is requested from Google: the inline script in `Analytics.astro` only queues `gtag('consent','default', …denied)`.
2. Visitor clicks "Accept": `localStorage['cookie-consent'] = 'accepted'`, `window.setAnalyticsConsent(true)` grants consent and adds gtag.js to the page.
3. Later visits: the stored choice is applied by the same script, which then loads gtag.js.
4. Visitor clicks "Decline": `'declined'` is stored, gtag.js stays out (or is switched off with `ga-disable-<id>` if already loaded) and existing `_ga*`/`_gid` cookies are expired.
5. Withdrawing consent: the footer "Cookie settings" button (`data-consent-open`) re-opens the banner at any time — required by GDPR (withdrawal as easy as giving consent).

## Rules

- ✅ **Never remove `<ConsentBanner />`** without replacing it with another GDPR-compliant consent mechanism. GA4 without consent is a compliance violation in EU/UK and may be flagged in other jurisdictions.
- ✅ Any new analytics/tracking script (Plausible, PostHog, Meta Pixel, etc.) must be gated on the same `localStorage['cookie-consent'] === 'accepted'` check. Follow the pattern in `src/components/Analytics.astro`.
- ✅ Server-side/no-cookie analytics (e.g. Plausible's cookieless mode, Vercel Analytics) can run without consent — document why in a comment.
- ❌ Never hardcode a GA ID in a template file. Always read from env or `siteData.analytics`.
- ❌ Never load a tracker's script before the visitor accepts: a denied consent state still sends cookieless hits. `tests/e2e/consent.spec.ts` checks the network.
- ✅ Fire custom events with `trackEvent(name, params)` from `@utils/analytics` — it no-ops without consent.
- ❌ Never call `gtag('event', ...)` directly from components.

## Testing consent

In dev:

- `localStorage.removeItem('cookie-consent')` in the browser console resets the banner.
- `localStorage.setItem('cookie-consent', 'accepted')` simulates accepted state.
- Disable analytics entirely by leaving `PUBLIC_GA_MEASUREMENT_ID` unset in your `.env.local`.
