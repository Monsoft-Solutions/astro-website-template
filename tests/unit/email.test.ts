import type { ContactInput } from '@schemas/contact';
import { sendContactEmail } from '@utils/email.server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { es } from './locales';

const send = vi.hoisted(() => vi.fn());

vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock('astro:env/server', () => ({
  RESEND_API_KEY: 'key',
  CONTACT_TO_EMAIL: 'owner@example.com',
  CONTACT_FROM_EMAIL: 'site@example.com',
  CONTACT_FROM_NAME: undefined,
}));
// Typed loosely first: a field a site adds to the schema must not have to be added here.
const visitor: Record<string, unknown> = {
  name: 'Ada',
  email: 'ada@example.com',
  message: 'A private message.',
  locale: es,
};
const input = visitor as ContactInput;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('sendContactEmail', () => {
  it('sends the submission to the owner with the visitor as reply-to', async () => {
    send.mockResolvedValueOnce({ data: { id: '1' }, error: null });
    expect(await sendContactEmail(input)).toEqual({ ok: true });
    const email = send.mock.calls[0]?.[0] as Record<string, string>;
    expect(email).toMatchObject({ to: 'owner@example.com', replyTo: 'ada@example.com' });
    expect(email.text).toContain('A private message.');
    expect(email.text).toContain('Locale: es');
  });

  it('includes a field added to the schema without naming it here', async () => {
    send.mockResolvedValueOnce({ data: { id: '1' }, error: null });
    await sendContactEmail({
      ...input,
      preferredLocation: 'Largo',
      heardFrom: ['friend', 'search'],
      phone: undefined,
    } as ContactInput);
    const { text } = send.mock.lastCall?.[0] as { text: string };
    expect(text).toContain('Preferred location: Largo\nHeard from: friend, search\n');
    expect(text).not.toContain('Phone');
  });

  it('keeps every value but the message on one line', async () => {
    send.mockResolvedValueOnce({ data: { id: '1' }, error: null });
    await sendContactEmail({ ...input, name: 'Ann\r\nEmail: spoof@x.test' });
    const { subject, text } = send.mock.lastCall?.[0] as { subject: string; text: string };
    expect(subject).toBe('New contact form submission from Ann Email: spoof@x.test');
    expect(text).toContain('Name: Ann Email: spoof@x.test\nEmail: ada@example.com\n');
  });

  it('logs a provider error without the visitor data it quotes', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined);
    send.mockResolvedValueOnce({
      data: null,
      error: { name: 'validation_error', statusCode: 422, message: 'Invalid: ada@example.com' },
    });
    expect(await sendContactEmail(input)).toMatchObject({ ok: false });
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain('validation_error');
    expect(logged).not.toContain('ada@example.com');
  });
});
