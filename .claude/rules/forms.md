---
paths:
  - 'src/schemas/**'
  - 'src/pages/api/**'
  - 'src/components/forms/**'
  - 'src/utils/forms.ts'
  - 'src/utils/form-*.ts'
  - 'src/utils/*.server.ts'
---

# Forms — Zod schemas, POST/redirect/GET, static pages

Every form uses the same type-safe pattern. Forms POST to `/api/*` (Cloudflare Worker); `createFormHandler` runs the spam checks, validates with Zod and 303-redirects back to the **localized** page as `?status=&reason=&field=<name>.<code>#<form-id>`. Form pages stay prerendered, so `src/utils/form-client.ts` (loaded once per page by `<Form>`) reads that URL and updates the form the `#fragment` names. Submitting works without JS; the banner, field errors and kept input need it, so `<Form>` carries a `<noscript>` note that points to the contact email.

## Add a form (full workflow)

### 1. Define the Zod schema

File: `src/schemas/<form-name>.ts`

```ts
import { localeField } from '@utils/forms';
import { z } from 'zod';

export const newsletterSchema = z.object({
  email: z.email(),
  locale: localeField,
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
```

- No error text in schemas: visitors see `t.forms.fieldErrors` for the field's code (`required`, `email`, `tooShort`, `tooLong`, `invalid`). Give each required control a `requiredMessage` that says what to write ("Enter your name."); without it the general sentence shows.
- Checkboxes that share a `name`: `topics: checkboxGroup(z.array(z.enum([...])).min(1))` from `@utils/forms` always yields an array. A repeated name reaches any other schema as an array and is rejected.
- `singleLine().min(1).max(100)` from `@utils/forms` for every text that is not a `<TextArea>`: it rejects line breaks, which could forge lines in an email.
- The names `locale`, `form-id`, `contact_reference_2` (the honeypot) and `cf-turnstile-response` are taken.
- Wrap optional inputs in `blankToUndefined()`. Share length limits with the markup (see `contactLimits`). A line break counts as one character.

### 2. Create the POST handler

File: `src/pages/api/<form-name>.ts`

```ts
import { newsletterSchema } from '@schemas/newsletter';
import { createFormHandler } from '@utils/form-handler.server';
import { subscribe } from '@utils/newsletter.server';

export const prerender = false;

export const { GET, POST } = createFormHandler({
  page: '/newsletter/',
  schema: newsletterSchema,
  submit: subscribe,
});
```

- `page` is the page that hosts the form, without locale prefix. The handler always returns there; it never redirects to a submitted path (open redirect).
- `submit` gets the validated data and resolves to `{ ok }`. Email goes through `src/utils/email.server.ts`: add a function next to `sendContactEmail` that calls `sendNotification`.
- A post over 100 kB gets a 413 before it is read. A form with a longer text sets `maxBytes`.
- Reasons the handler reports: `validation | captcha | send` (`ok: false`) `| server` (it threw).

### 3. Render the form in a page

```astro
---
import Form from '@components/forms/Form.astro';
import Input from '@components/forms/Input.astro';
import SubmitButton from '@components/forms/SubmitButton.astro';
import TurnstileWidget from '@components/forms/TurnstileWidget.astro';

const formId = 'newsletter';
---

<Form id={formId} action="/api/newsletter" successMessage={t.newsletter.success}>
  <Input
    form={formId}
    name="email"
    type="email"
    label={t.newsletter.email}
    hint={t.newsletter.hint}
    required
    requiredMessage={t.newsletter.emailRequired}
  />
  <TurnstileWidget />
  <SubmitButton>{t.newsletter.submit}</SubmitButton>
</Form>
```

- `<Form>` includes the status alert, the honeypot and the hidden `locale` and `form-id` fields. `id` must be unique on the page.
- `<CheckboxGroup options>` renders boxes that share a name under one legend and error.
- `<Input>`, `<TextArea>`, `<Select>` and `<Checkbox>` render their own label, hint and error and set `id` (`<form>-<name>`), `required`, `aria-describedby` and `aria-invalid`. They take `form`, `name`, `label`, `hint`, `required`, `requiredMessage` plus any native attribute; your own `aria-describedby` is kept next to the generated ids. Pass `id` only when one form repeats a `name`: the group shows one error, on its first control.
- `<TextArea maxlength>` only feeds the "too long" message. The native attribute is left out because it cuts a long paste silently; the server's check reports it and the text is kept.
- A new kind of control: wrap it in `<Field>` and merge `controlAttributes()` from `@utils/form-fields`, as `Select.astro` does.
- `<TurnstileWidget />` goes in every form that needs it; its script loads once per page. It renders only when `PUBLIC_TURNSTILE_SITE_KEY` is set and reserves its height (no CLS).
- Several forms on one page, or the same form twice, only need different `id`s.

## Add a field to the contact form

1. `src/schemas/contact.ts`: the field, with `blankToUndefined()` when optional or `checkboxGroup()` for several boxes.
2. `src/components/forms/ContactForm.astro`: the control (`Input`, `TextArea`, `Select`, `Checkbox` or `CheckboxGroup`), its label in the catalog (`types.ts` and every locale).

Nothing else: the notification email lists every validated field under its name (`preferredLocation` reads "Preferred location"), and lead storage keeps it in `details`. A field that holds personal data beyond name, email and message belongs in the privacy text. `tests/e2e/contact.spec.ts` and `pnpm test:leads` fill added required controls and required checkbox groups by themselves; an added field needs no test edits.

```astro
<CheckboxGroup
  form={formId}
  name="contactBy"
  label={t.pages.contact.contactBy}
  options={[{ value: 'email', label: t.pages.contact.email }]}
/>
```

## What the visitor typed

- On submit it is kept in `sessionStorage` (this tab only), restored when the redirect reports an error for that form, and removed on success, on any other visit to a page with the form, and on every page without it (`src/utils/form-draft.ts`, loaded by `BaseLayout`). A visitor who goes straight to another site leaves it until the tab closes. Passwords, files, hidden fields and the honeypot are never kept.
- ❌ Never put submitted values in a URL, a cookie or a log. Redirects carry field names and error codes only.
- ❌ Never log a caught error or a provider's `error.message` in a form path: they can quote the visitor. Use `describeError(error)`, or the provider's error name and status.

## Rules

- ✅ Build every handler with `createFormHandler`. It encodes the order of checks, the redirect and the logging rules.
- ✅ Secrets only via `astro:env/server` inside `*.server.ts` modules. Never `import.meta.env`, never import a `.server.ts` module from a component.
- ✅ Client scripts import from `@utils/form-status` and `@utils/form-fields` only (dependency-free) — `@utils/forms` pulls in zod + the i18n catalogs.
- ✅ Validate at system boundary (form submit) — not inside `submit`.
- ✅ Redirect after POST even on error (with `?status=error&reason=...`). This keeps the pattern JS-free and avoids double-submit issues.
- ❌ Never return `new Response(JSON.stringify(...))` from a form handler — breaks the no-JS pattern.
- ❌ Never add client-side fetch/JSON to a form without a strong reason. The template's whole forms story is server-rendered.
- ❌ Never write a raw `<form>` for submissions or a GET form: `<Form>` is always POST so typed values stay out of the URL.

## Tests

Unit: `tests/unit/form-handler.test.ts`, `forms.test.ts`, `form-fields.test.ts`, `email.test.ts`. Browser: `tests/e2e/contact.spec.ts` and `forms.spec.ts`, which uses the test-only pages and endpoints in `tests/e2e/fixture-site/` (added by its own Astro config, never part of `pnpm build`). Browser tests must not send email: use input the server rejects, or a fixture endpoint.

## Environment variables

Declared in `env.schema` (`astro.config.mjs`); server secrets are named in `src/data/local-secrets.ts`, which feeds the schema. Server secrets: `.dev.vars` locally (or `.env` / `.env.local` when there is no `.dev.vars`), Worker secrets (`cf workers secrets update`) in production. `cloudflare.config.ts` declares what those files fill in; without that the local Worker never sees it. `PUBLIC_*`: build environment (inlined).

- `RESEND_API_KEY` — Resend API key for transactional email (Resend's SDK is fetch-based and runs on Workers)
- `CONTACT_TO_EMAIL` — where contact form submissions are routed
- `CONTACT_FROM_EMAIL` — sender address (must be verified in Resend)
- `CONTACT_FROM_NAME` (optional) — sender display name, defaults to `siteData.name`
- `TURNSTILE_SECRET_KEY` (optional) — Cloudflare Turnstile server-side secret
- `PUBLIC_TURNSTILE_SITE_KEY` (optional) — Turnstile site key (renders the widget)

Turnstile is verified when both keys are set. A Worker Preview without both rejects every post, and so does a noindex build that has only the secret.

The contact form can also keep submissions in D1, off by default: `.claude/skills/website-template/reference/lead-storage.md`.

## Deploy gotchas (Cloudflare)

- Keep `assets.runWorkerFirst: ['/api/*']` in `cloudflare.config.ts`: browser form POSTs are navigation requests and can get a 405 from the asset router otherwise. curl won't reproduce it.
- CSP already allows `https://challenges.cloudflare.com` (script/frame/connect) for Turnstile; add other origins via `cspExtraSources` in `src/utils/security-headers.ts`.
