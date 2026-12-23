import { createFormHandler } from '@utils/form-handler.server';
import { localeField } from '@utils/forms';
import { z } from 'zod';

export const prerender = false;

export const { GET, POST } = createFormHandler({
  page: '/e2e/forms/',
  schema: z.object({ email: z.email(), locale: localeField }),
  submit: () => Promise.resolve({ ok: true }),
});
