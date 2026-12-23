import { describeError } from '@utils/describe-error';
import { createFormHandler } from '@utils/form-handler.server';
import {
  blankToUndefined,
  FORM_ID_FIELD,
  HONEYPOT_FIELD,
  LOCALE_FIELD,
  localeField,
  z,
} from '@utils/forms';
import { verifyTurnstile } from '@utils/turnstile.server';
import type { APIContext } from 'astro';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@utils/turnstile.server', () => ({ verifyTurnstile: vi.fn(() => Promise.resolve(true)) }));

const submit = vi.fn(() => Promise.resolve({ ok: true }));
const { GET, POST } = createFormHandler({
  page: '/contact/',
  schema: z.object({
    email: z.email(),
    note: blankToUndefined(z.string().min(5).optional()),
    locale: localeField,
  }),
  submit,
});

async function post(fields: Record<string, string>): Promise<Response> {
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.set(name, value);
  const request = new Request('https://example.com/api/contact', { method: 'POST', body });
  return await POST({ request } as APIContext);
}

async function postLocation(fields: Record<string, string>): Promise<string | null> {
  const { headers } = await post(fields);
  return headers.get('Location');
}

const valid = { email: 'ada@example.com', [LOCALE_FIELD]: 'es', [FORM_ID_FIELD]: 'footer-form' };

afterEach(() => {
  vi.restoreAllMocks();
  submit.mockClear();
});

describe('createFormHandler', () => {
  it('sends valid data to the action and returns to the localized form', async () => {
    const response = await post(valid);
    expect(submit).toHaveBeenCalledWith({ email: 'ada@example.com', locale: 'es' });
    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe('/es/contact/?status=success#footer-form');
  });

  it('names the rejected fields without echoing what was typed', async () => {
    const location = await postLocation({ ...valid, email: 'ada-secret', note: 'hey' });
    expect(submit).not.toHaveBeenCalled();
    expect(location).toBe(
      '/es/contact/?status=error&reason=validation&field=email.email&field=note.tooShort#footer-form',
    );
  });

  it('reports a failed captcha and a failed action', async () => {
    vi.mocked(verifyTurnstile).mockResolvedValueOnce(false);
    expect(await postLocation(valid)).toContain('reason=captcha');
    submit.mockResolvedValueOnce({ ok: false });
    expect(await postLocation(valid)).toContain('reason=send');
  });

  it('rejects a filled honeypot', async () => {
    const response = await post({ ...valid, [HONEYPOT_FIELD]: 'spam' });
    expect(response.status).toBe(400);
    expect(submit).not.toHaveBeenCalled();
  });

  it('refuses a body that is too large, with or without a declared size', async () => {
    const body = new URLSearchParams({ ...valid, note: 'x'.repeat(200_000) }).toString();
    const send = (init: RequestInit) =>
      POST({
        request: new Request('https://example.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          ...init,
        }),
      } as APIContext);
    const chunked = { body: new Blob([body]).stream(), duplex: 'half' } as RequestInit;
    const declared = {
      body: '',
      headers: { 'Content-Length': String(body.length) },
    };
    for (const init of [{ body }, chunked, declared]) {
      const response = await send(init);
      expect(response.status).toBe(413);
    }
    expect(submit).not.toHaveBeenCalled();
  });

  it('survives a crash in the action and keeps typed values out of the log', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined);
    submit.mockRejectedValueOnce(new TypeError('cannot send to ada@example.com'));
    expect(await postLocation(valid)).toBe('/es/contact/?status=error&reason=server#footer-form');
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain('TypeError');
    expect(logged).toContain('form-handler.test');
    expect(logged).not.toContain('ada@example.com');
  });

  it('sends a plain visit back to the page', async () => {
    const response = await GET({} as APIContext);
    expect(response.headers.get('Location')).toBe('/contact/');
  });
});

describe('describeError', () => {
  it('drops messages of any shape', () => {
    expect(describeError(new Error('line one\n    at typed by visitor'))).not.toContain('typed');
    expect(describeError('typed text')).toBe('non-error value of type string');
  });
});
