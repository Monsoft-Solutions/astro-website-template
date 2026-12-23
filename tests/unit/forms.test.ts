import {
  blankToUndefined,
  checkboxGroup,
  FORM_ID_FIELD,
  formFragment,
  formLocale,
  HONEYPOT_FIELD,
  honeypotOk,
  LOCALE_FIELD,
  localeField,
  redirectWithStatus,
  singleLine,
  TURNSTILE_FIELD,
  validateFormData,
  z,
} from '@utils/forms';
import { describe, expect, it } from 'vitest';

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe('validateFormData', () => {
  const schema = z.strictObject({ name: z.string().min(3).max(9), email: z.email() });

  it('keeps the anti-spam fields away from the schema', () => {
    const data = formData({
      name: 'Ada',
      email: 'ada@example.com',
      [HONEYPOT_FIELD]: '',
      [TURNSTILE_FIELD]: 'token',
      [FORM_ID_FIELD]: 'contact-form',
    });
    expect(validateFormData(data, schema)).toEqual({
      ok: true,
      data: { name: 'Ada', email: 'ada@example.com' },
    });
  });

  it('counts a line break once, as the visitor typed it', () => {
    const text = z.object({ text: z.string().max(5) });
    expect(validateFormData(formData({ text: 'a\r\nb\r\nc' }), text)).toEqual({
      ok: true,
      data: { text: 'a\nb\nc' },
    });
    expect(validateFormData(formData({ text: 'a\r\nb\r\ncd' }), text)).toEqual({
      ok: false,
      fieldErrors: { text: 'tooLong' },
    });
  });

  it.each([
    [
      { name: ' ', email: 'nope' },
      { name: 'required', email: 'email' },
    ],
    [{ name: 'Al' }, { name: 'tooShort', email: 'required' }],
    [{ name: 'Ada Lovelace', email: 'ada@example.com' }, { name: 'tooLong' }],
  ])('reports one code per invalid field: %o', (input, fieldErrors) => {
    expect(validateFormData(formData(input), schema)).toEqual({ ok: false, fieldErrors });
  });
});

describe('a post with a great many fields', () => {
  // Quadratic work took tens of seconds here; appending takes milliseconds.
  it.each([
    ['one name repeated', () => 'a'],
    ['every name different', (index: number) => `a${String(index)}`],
  ])('is read in one pass: %s', (_case, name) => {
    const data = new FormData();
    for (let index = 0; index < 60_000; index++) data.append(name(index), '1');
    const start = performance.now();
    validateFormData(data, z.looseObject({}));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});

describe('singleLine', () => {
  it('rejects a line break that would fake another line of the email', () => {
    const schema = z.object({ name: singleLine().min(1).max(100) });
    const parse = (name: string) => validateFormData(formData({ name }), schema);
    expect(parse(' José\tO’Neil ')).toEqual({ ok: true, data: { name: 'José\tO’Neil' } });
    const lineSeparator = String.fromCodePoint(0x20_28);
    for (const breaks of ['\r\n', '\n', '\r', lineSeparator, '\0']) {
      expect(parse(`Ann${breaks}Email: spoof@x.test`)).toMatchObject({ ok: false });
    }
    expect(parse(' ')).toEqual({ ok: false, fieldErrors: { name: 'required' } });
  });
});

describe('checkbox groups', () => {
  const schema = z.object({ topic: checkboxGroup(z.array(z.enum(['a', 'b', 'c'])).min(1)) });
  const parse = (...topics: string[]) => {
    const data = new FormData();
    for (const topic of topics) data.append('topic', topic);
    return validateFormData(data, schema);
  };

  it('keeps every ticked value and always yields an array', () => {
    expect(parse('a', 'c')).toEqual({ ok: true, data: { topic: ['a', 'c'] } });
    expect(parse('b')).toEqual({ ok: true, data: { topic: ['b'] } });
  });

  it('reports nothing ticked as required and an unknown value as invalid', () => {
    expect(parse()).toEqual({ ok: false, fieldErrors: { topic: 'required' } });
    expect(parse('a', 'x')).toEqual({ ok: false, fieldErrors: { topic: 'invalid' } });
  });

  it('rejects a repeated name where the schema expects one value', () => {
    const data = new FormData();
    data.append('name', 'Ada');
    data.append('name', 'Eve');
    expect(validateFormData(data, z.object({ name: z.string() }))).toEqual({
      ok: false,
      fieldErrors: { name: 'invalid' },
    });
  });
});

describe('honeypotOk', () => {
  it('accepts a missing or blank trap field and rejects a filled one', () => {
    expect(honeypotOk(formData({}))).toBe(true);
    expect(honeypotOk(formData({ [HONEYPOT_FIELD]: ' ' }))).toBe(true);
    expect(honeypotOk(formData({ [HONEYPOT_FIELD]: 'https://spam.test' }))).toBe(false);
  });
});

describe('submitted locale', () => {
  it('only accepts configured locales, so it cannot steer a redirect off-site', () => {
    expect(formLocale(formData({ [LOCALE_FIELD]: 'es' }))).toBe('es');
    expect(formLocale(formData({ [LOCALE_FIELD]: '//evil.test' }))).toBe('en');
    expect(formLocale(formData({}))).toBe('en');
    expect(localeField.parse('xx')).toBe('en');
  });
});

describe('formFragment', () => {
  it('only accepts a plain id', () => {
    expect(formFragment(formData({ [FORM_ID_FIELD]: 'footer-form' }))).toBe('#footer-form');
    expect(formFragment(formData({ [FORM_ID_FIELD]: 'x\r\nSet-Cookie: a=b' }))).toBe('');
    expect(formFragment(formData({}))).toBe('');
  });
});

describe('blankToUndefined', () => {
  it('treats an empty optional input as missing', () => {
    const schema = blankToUndefined(z.email().optional());
    expect(schema.parse('  ')).toBeUndefined();
    expect(schema.safeParse('nope').success).toBe(false);
  });
});

describe('redirectWithStatus', () => {
  it('redirects with 303 and puts the query before the fragment', () => {
    const response = redirectWithStatus('/es/contact/#contact-form', 'error', {
      reason: 'validation',
    });
    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe(
      '/es/contact/?status=error&reason=validation#contact-form',
    );
  });

  it('repeats a param for each item of an array', () => {
    const response = redirectWithStatus('/contact/', 'error', { field: ['name.required', 'b.x'] });
    expect(response.headers.get('Location')).toBe(
      '/contact/?status=error&field=name.required&field=b.x',
    );
  });

  it('appends to an existing query and drops undefined params', () => {
    const response = redirectWithStatus('/contact/?plan=pro', 'success', { ref: undefined });
    expect(response.headers.get('Location')).toBe('/contact/?plan=pro&status=success');
  });
});
