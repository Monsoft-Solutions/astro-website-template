import { createFormHandler } from '@utils/form-handler.server';
import { blankToUndefined, localeField } from '@utils/forms';
import { z } from 'zod';

export const prerender = false;

/** The `outcome` field picks how the submit action ends. */
export const { GET, POST } = createFormHandler({
  page: '/e2e/forms/',
  schema: z.object({
    email: z.email(),
    outcome: z.enum(['send', 'fail', 'crash']),
    terms: z.literal('on'),
    details: blankToUndefined(z.string().trim().min(10).optional()),
    locale: localeField,
  }),
  submit: ({ outcome }) => {
    if (outcome === 'crash') throw new Error('fixture crash');
    return Promise.resolve({ ok: outcome === 'send' });
  },
});
