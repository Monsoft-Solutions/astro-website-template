---
name: add-form
description: Scaffold a Zod-validated form (schema + Worker handler + Turnstile + page wiring)
---

Add a form. The code patterns and safety rules are in `.claude/rules/forms.md` (read it now) and the file checklist in `.claude/skills/website-template/reference/forms.md`.

1. Ask for the form name (kebab-case), its fields with validation, what happens on success (email through Resend by default, or a webhook or CRM), and which page hosts it.
2. Work through the checklist, using the contact form as the model.
3. Verify with `pnpm build && pnpm preview`: submit in a browser (`test-ui` skill) and check the redirect and the messages.
