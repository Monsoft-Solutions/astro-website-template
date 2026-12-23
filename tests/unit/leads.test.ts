import { storeThenSend } from '@utils/leads.server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const input = {
  name: 'Ada Lovelace',
  email: 'ada@example.org',
  message: 'Please call me about the quote.',
  locale: 'en' as const,
};

function database(failing = false) {
  const statements: { sql: string; values: string[] }[] = [];
  return {
    statements,
    prepare: (sql: string) => ({
      bind: (...values: string[]) => ({
        run: () => {
          if (failing) return Promise.reject(new Error(`no table for ${values.join(' ')}`));
          statements.push({ sql, values });
          return Promise.resolve();
        },
      }),
    }),
  };
}

const delivered = () => Promise.resolve({ ok: true });
const refused = () => Promise.reject(new Error(`rejected ${input.email}`));

const silence = () => vi.spyOn(console, 'error').mockImplementation(() => undefined);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('lead storage', () => {
  it('stores before it emails and records the outcome', async () => {
    const db = database();
    const send = vi.fn(() => {
      expect(db.statements).toHaveLength(1);
      return delivered();
    });
    expect(await storeThenSend(db, input, send)).toEqual({ ok: true });
    expect(send).toHaveBeenCalledOnce();
    expect(db.statements.at(-1)?.values[0]).toBe('sent');
  });

  it('keeps every field and the form it came from', async () => {
    const db = database();
    await storeThenSend(db, { ...input, company: 'Acme' }, delivered, 'demo');
    expect(db.statements[0]?.values.slice(-2)).toEqual(['demo', '{"company":"Acme"}']);
    await storeThenSend(db, { ...input, message: undefined }, delivered);
    expect(db.statements[2]?.values.slice(3)).toEqual(['', 'en', 'contact', '{}']);
  });

  it('keeps the lead when the email fails, without logging what was typed', async () => {
    const log = silence();
    const db = database();
    expect(await storeThenSend(db, input, refused)).toEqual({ ok: true });
    expect(db.statements.at(-1)?.values[0]).toBe('failed');
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/ada@|lovelace|quote/i);
  });

  it('still emails when the database fails, and fails only when both do', async () => {
    const log = silence();
    expect(await storeThenSend(database(true), input, delivered)).toEqual({ ok: true });
    expect(await storeThenSend(undefined, input, delivered)).toEqual({ ok: true });
    expect(await storeThenSend(database(true), input, refused)).toEqual({ ok: false });
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/ada@|lovelace|quote/i);
  });
});
