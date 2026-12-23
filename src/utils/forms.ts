import { defaultLocale, type Locale, locales } from '@i18n/index';
import {
  type FieldErrorCode,
  type FieldErrors,
  type FORM_ERROR,
  FORM_ID_FIELD,
  FORM_STATUS_PARAM,
  type FORM_SUCCESS,
  type FormErrorReason,
  HONEYPOT_FIELD,
  LOCALE_FIELD,
  TURNSTILE_FIELD,
} from '@utils/form-status';
import { z, type ZodType } from 'zod';

export * from '@utils/form-status';

export type ParseResult<T> = { ok: true; data: T } | { ok: false; fieldErrors: FieldErrors };

const INTERNAL_FIELDS = new Set([HONEYPOT_FIELD, TURNSTILE_FIELD, FORM_ID_FIELD]);

function fieldErrorCode(issue: z.core.$ZodIssue, value: unknown): FieldErrorCode {
  if (value === undefined || (typeof value === 'string' && value.trim() === '')) return 'required';
  if (issue.code === 'invalid_format' && issue.format === 'email') return 'email';
  if (issue.code === 'too_small' && issue.origin === 'string') return 'tooShort';
  if (issue.code === 'too_big' && issue.origin === 'string') return 'tooLong';
  return 'invalid';
}

/**
 * Validate `FormData` entries against a Zod schema. A name sent more than once (a checkbox
 * group) becomes an array; read it with `checkboxGroup()`. Rejected fields are reported as
 * codes, never as values or Zod messages; `<Form>` shows the localized text for each.
 * Form posts send every line break as CRLF; it is turned back into the single
 * character the visitor typed so length limits count it once.
 */
export function validateFormData<T>(formData: FormData, schema: ZodType<T>): ParseResult<T> {
  // One pass that only appends: copying a list, or `getAll()` per name, would let one post with
  // many fields keep the Worker busy for seconds.
  const submitted = new Map<string, FormDataEntryValue[]>();
  for (const [key, entry] of formData) {
    if (INTERNAL_FIELDS.has(key)) continue;
    const value = typeof entry === 'string' ? entry.replaceAll('\r\n', '\n') : entry;
    const values = submitted.get(key);
    if (values) values.push(value);
    else submitted.set(key, [value]);
  }
  const input = Object.fromEntries(
    [...submitted].map(([key, values]) => [key, values.length === 1 ? values[0] : values]),
  );
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const [name] = issue.path;
    if (typeof name === 'string') fieldErrors[name] ??= fieldErrorCode(issue, input[name]);
  }
  return { ok: false, fieldErrors };
}

/** Returns true when the honeypot field is empty (i.e., the submission looks human). */
export function honeypotOk(formData: FormData): boolean {
  const honeypot = formData.get(HONEYPOT_FIELD);
  return honeypot === null || (typeof honeypot === 'string' && honeypot.trim() === '');
}

function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/**
 * Locale submitted via the hidden `locale` field, validated against the
 * configured locales so it can never steer a redirect off-site.
 */
export function formLocale(formData: FormData): Locale {
  const value = formData.get(LOCALE_FIELD);
  return isLocale(value) ? value : defaultLocale;
}

/**
 * `#fragment` of the submitting `<Form>`, or an empty string when the submitted id is not a
 * plain HTML id. It only ever picks a spot on the handler's own page.
 */
export function formFragment(formData: FormData): string {
  const id = formData.get(FORM_ID_FIELD);
  return typeof id === 'string' && /^[a-z][\w-]{0,63}$/i.test(id) ? `#${id}` : '';
}

/** Zod field for the hidden locale input; unknown values fall back to the default locale. */
export const localeField = z.enum(locales).catch(defaultLocale);

/**
 * Text of one line: `singleLine().min(1).max(100)`. An `<input>` cannot send a line break, but a
 * script can, and in the notification email it would read as a field of its own.
 */
export function singleLine() {
  return z
    .string()
    .trim()
    .regex(/^(?:[^\p{Cc}\p{Zl}\p{Zp}]|\t)*$/u);
}

/**
 * Wrap an optional field so an empty input (`''`) is treated as missing
 * instead of failing `.email()`, `.url()`, `.min()`, etc.
 */
export function blankToUndefined<T extends ZodType>(schema: T) {
  return z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema,
  );
}

/**
 * Field for checkboxes that share a name. The browser sends nothing for none ticked, one value
 * for one and several for more; the schema always gets an array:
 * `checkboxGroup(z.array(z.enum(['email', 'phone'])).min(1))`.
 */
export function checkboxGroup<T extends ZodType>(schema: T) {
  return z.preprocess((value) => (value === undefined ? [] : [value].flat()), schema);
}

/**
 * Redirect helper for form POST handlers. Uses 303 (See Other) so the browser
 * performs a GET on the destination — the correct pattern for post/redirect/get.
 * Query params are inserted before any `#fragment` in `path`; an array repeats its param.
 * Never pass submitted values: URLs end up in logs, history and analytics.
 */
export function redirectWithStatus(
  path: string,
  status: typeof FORM_SUCCESS | typeof FORM_ERROR,
  extra?: { reason?: FormErrorReason; [param: string]: string | string[] | undefined },
): Response {
  const hashIndex = path.indexOf('#');
  const base = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : path.slice(hashIndex);

  const params = new URLSearchParams({ [FORM_STATUS_PARAM]: status });
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value === undefined) continue;
      for (const item of [value].flat()) params.append(key, item);
    }
  }
  const location = `${base}${base.includes('?') ? '&' : '?'}${params.toString()}${hash}`;
  return new Response(null, {
    status: 303,
    headers: { Location: location },
  });
}

export { z };
