# Analytics (GA4 + Consent Mode v2)

Rule `analytics.md` has the full consent flow and rules; it auto-loads with the analytics files.

## Enable

Set `PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env` / the build environment (it is inlined at build), or hardcode `siteData.analytics.ga4MeasurementId`, which wins. Nothing else: `<Analytics />` (head) and `<ConsentBanner />` (end of body) are mounted in `BaseLayout` and render only when an ID is set (`analyticsEnabled` in `src/utils/analytics.ts`). The footer's "Cookie settings" button (`data-consent-open`) also appears only then.

## Behaviour

- Nothing is requested from Google until the visitor accepts; then consent is granted and gtag.js is added to the page.
- Accept stores `localStorage['cookie-consent'] = 'accepted'` and grants; Decline stores `'declined'`, keeps gtag.js out and expires existing `_ga*` cookies.
- The stored choice is applied on later visits; the banner stays hidden.
- "Cookie settings" in the footer re-opens the banner so consent can be withdrawn.
- CSP already allows the GA origins; any other tracker needs its origins in `cspExtraSources` (`src/utils/security-headers.ts`) and must be gated on `'accepted'`.

## Custom events

```ts
import { trackEvent } from '@utils/analytics';

trackEvent('generate_lead', { form: 'contact' });
```

`trackEvent` no-ops without consent or before gtag loads, so call it unconditionally. Never call `gtag('event', …)` directly.

## Verify

`pnpm dev` with an ID set: banner shows on first visit; `localStorage.removeItem('cookie-consent')` resets it. The `test-ui` skill covers accept/decline/Cookie settings.
