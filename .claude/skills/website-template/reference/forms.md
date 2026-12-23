# Add a form

The full step-by-step (schema, handler, markup, rules) is rule `forms.md`, which auto-loads when you touch `src/schemas/**`, `src/pages/api/**`, `src/components/forms/**` or `src/utils/form*.ts`. The working reference is the contact form: `src/schemas/contact.ts` → `src/pages/api/contact.ts` → `src/components/forms/ContactForm.astro`.

## Flow

1. Visitor submits a `<Form id="<form-id>" action="/api/<name>">` on a **prerendered** page. `<Form>` adds the hidden `locale` and `form-id` fields, the honeypot and the status alert. Native validation errors show next to the field in the page's language. What was typed is kept in this tab's `sessionStorage`.
2. The Worker route (`export const prerender = false`) is a `createFormHandler({ page, schema, submit })` from `@utils/form-handler.server`: size (413 over `maxBytes`, 100 kB by default) → honeypot (400 on failure) → Turnstile → Zod → `submit`.
3. It always answers with a 303 to the localized `page`: `?status=success#<form-id>` or `?status=error&reason=<reason>&field=<name>.<code>#<form-id>` (`field` repeats, only for `validation`). Reasons: `validation | captcha | send | server`. Codes: `required | email | tooShort | tooLong | invalid`. Submitted values never go into the URL or the logs.
4. `src/utils/form-client.ts` handles the form named by the fragment: reveals the alert, restores the input after an error, shows each field error, and focuses the first rejected field (or the alert). Any other visit, or any page without the form, drops the stored input.

## Files

| File                                            | Role                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| `src/utils/form-handler.server.ts`              | `createFormHandler`, `describeError` (log-safe error text)            |
| `src/utils/forms.ts`                            | Server helpers: validation, honeypot, locale, redirect, `localeField` |
| `src/utils/form-status.ts`                      | Field names, URL params, reasons, error codes (safe for the browser)  |
| `src/utils/form-fields.ts`                      | `FieldProps`, `controlAttributes()` for control components            |
| `src/utils/form-client.ts`                      | Browser script                                                        |
| `src/utils/form-draft.ts`                       | Stored input: write, read, drop; every page drops leftovers           |
| `src/components/forms/Form.astro`               | Form shell with alert, honeypot, hidden fields                        |
| `Input`, `TextArea`, `Select`, `Checkbox.astro` | Control with its label, hint and error                                |
| `CheckboxGroup.astro`                           | Several boxes under one legend and error                              |

To add a field to the contact form, see "Add a field to the contact form" in rule `forms.md`: it takes the schema and the page only.

## Checklist for a new form

- [ ] `src/schemas/<name>.ts`: Zod schema with `locale: localeField` and no error text; `singleLine()` for one-line texts; optional inputs wrapped in `blankToUndefined()`, checkbox groups in `checkboxGroup()`; export `<Name>Input`.
- [ ] `src/pages/api/<name>.ts`: `prerender = false` and `createFormHandler`.
- [ ] `submit`: a `src/utils/*.server.ts` function returning `{ ok }`. For email, add one next to `sendContactEmail` that calls `sendNotification`.
- [ ] Page body: `<Form id>`, controls with `form={formId}`, `<TurnstileWidget />`, `<SubmitButton>`. Labels and hints from the catalog; `successMessage` when "your message has been sent" does not fit.
- [ ] The form is on the page the handler's `page` names, with the same `id`. A form shown on several pages always returns to that one page.
- [ ] New secrets: add the name to `serverSecretNames` (`src/data/local-secrets.ts`, which declares it in `env.schema`), read them only via `astro:env/server` inside a `src/utils/*.server.ts` module, add them to `.dev.vars.example`, and set them in production with `pnpm exec cf workers secrets update <NAME> --worker <worker-name>`. Public values: `context: 'client', access: 'public'`, `PUBLIC_` prefix, in `.env.example`.
- [ ] New third-party origins (webhook, CRM script): add to `cspExtraSources` in `src/utils/security-headers.ts`.
- [ ] Shared copy (success, error, reasons, field errors) lives in `src/i18n/*` under `forms`.

## Verify

`pnpm build && pnpm preview` (the Worker runs in `workerd` and reads `.dev.vars`; rebuild after editing it), submit in a browser, and check the redirect carries the right `status`, `reason`, `field`, locale prefix and `#fragment`, and that a rejected submission keeps what you typed. The `test-ui` skill covers this flow.
