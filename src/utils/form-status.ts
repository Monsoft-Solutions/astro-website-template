/**
 * Dependency-free constants shared by form handlers (server), the form components
 * and `form-client` (browser). Keep this module import-free so the client bundle
 * never pulls in zod or the i18n catalogs.
 */

/**
 * Hidden field that only bots fill in; a post that has it is refused. Reserved, and named so that
 * no real field shares it.
 */
export const HONEYPOT_FIELD = 'contact_reference_2';

/** Hidden field `<Form>` renders with the page locale so handlers redirect back to it. */
export const LOCALE_FIELD = 'locale';

/** Hidden field `<Form>` renders with its own id so the redirect lands on that form. */
export const FORM_ID_FIELD = 'form-id';

/** Field the Turnstile widget injects its token into. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

export const FORM_STATUS_PARAM = 'status';
export const FORM_REASON_PARAM = 'reason';
/** Repeated once per rejected field as `<name>.<code>`; never carries the submitted value. */
export const FORM_FIELD_PARAM = 'field';
export const FORM_SUCCESS = 'success';
export const FORM_ERROR = 'error';

export const FORM_ERROR_REASONS = ['validation', 'captcha', 'send', 'server'] as const;
export type FormErrorReason = (typeof FORM_ERROR_REASONS)[number];

export type FieldErrorCode = 'required' | 'email' | 'tooShort' | 'tooLong' | 'invalid';
export type FieldErrors = Record<string, FieldErrorCode>;
