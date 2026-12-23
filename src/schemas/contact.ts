import { localeField, singleLine } from '@utils/forms';
import { z } from 'zod';

/** Shared with the page so the limits and the messages that name them match the server's. */
export const contactLimits = {
  name: { max: 100 },
  email: { max: 200 },
  message: { min: 10, max: 5000 },
};

/**
 * Schema for the contact form. Mirrors the fields rendered in
 * `src/components/forms/ContactForm.astro`. Error text is not set here: the
 * form shows `t.forms.fieldErrors` for the field and kind of error.
 * Wrap optional inputs in `blankToUndefined()` from `@utils/forms`.
 */
export const contactSchema = z.object({
  name: singleLine().min(1).max(contactLimits.name.max),
  email: z.email().max(contactLimits.email.max),
  message: z.string().trim().min(contactLimits.message.min).max(contactLimits.message.max),
  locale: localeField,
});

export type ContactInput = z.infer<typeof contactSchema>;
