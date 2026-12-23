import { defaultLocale, type Locale } from '@i18n/index';
import { describeError } from '@utils/describe-error';
import {
  FORM_FIELD_PARAM,
  formFragment,
  formLocale,
  honeypotOk,
  redirectWithStatus,
  TURNSTILE_FIELD,
  validateFormData,
} from '@utils/forms';
import { verifyTurnstile } from '@utils/turnstile.server';
import type { APIRoute } from 'astro';
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { ZodType } from 'zod';

interface FormHandlerOptions<T> {
  /** Page that hosts the form, without locale prefix (e.g. `/contact/`). */
  page: string;
  schema: ZodType<T>;
  /** The business action; `ok: false` sends the visitor back with `reason=send`. */
  submit: (input: T) => Promise<{ ok: boolean }>;
  /** Largest post accepted, in bytes. Raise it for a form with a file field. */
  maxBytes?: number;
}

/** The longest message the contact form takes fits in this several times. */
const DEFAULT_MAX_BYTES = 100_000;

/** The posted fields, or `undefined` as soon as the body turns out larger than `maxBytes`. */
async function readFormData(request: Request, maxBytes: number): Promise<FormData | undefined> {
  if (Number(request.headers.get('content-length')) > maxBytes) return undefined;
  // A post without that header is counted while it arrives.
  let size = 0;
  const counted = request.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > maxBytes) controller.terminate();
        else controller.enqueue(chunk);
      },
    }),
  );
  const body = await new Response(counted).arrayBuffer();
  if (size > maxBytes) return undefined;
  const contentType = request.headers.get('content-type') ?? '';
  return await new Response(body, { headers: { 'Content-Type': contentType } }).formData();
}

/** `POST` and `GET` for a form route: spam checks, validation, action, localized 303 redirect. */
export function createFormHandler<T>({
  page,
  schema,
  submit,
  maxBytes = DEFAULT_MAX_BYTES,
}: FormHandlerOptions<T>): {
  GET: APIRoute;
  POST: APIRoute;
} {
  const pagePath = (locale: Locale) => getRelativeLocaleUrl(locale, page);

  return {
    GET: () => new Response(null, { status: 303, headers: { Location: pagePath(defaultLocale) } }),

    POST: async ({ request }) => {
      let path = pagePath(defaultLocale);
      try {
        const formData = await readFormData(request, maxBytes);
        if (!formData) return new Response('Content Too Large', { status: 413 });
        path = `${pagePath(formLocale(formData))}${formFragment(formData)}`;

        if (!honeypotOk(formData)) return new Response('Bad Request', { status: 400 });

        const token = formData.get(TURNSTILE_FIELD);
        if (!(await verifyTurnstile(token, request.headers.get('cf-connecting-ip')))) {
          return redirectWithStatus(path, 'error', { reason: 'captcha' });
        }

        const parsed = validateFormData(formData, schema);
        if (!parsed.ok) {
          return redirectWithStatus(path, 'error', {
            reason: 'validation',
            [FORM_FIELD_PARAM]: Object.entries(parsed.fieldErrors).map((entry) => entry.join('.')),
          });
        }

        const { ok } = await submit(parsed.data);
        return ok
          ? redirectWithStatus(path, 'success')
          : redirectWithStatus(path, 'error', { reason: 'send' });
      } catch (error) {
        console.error(`[form ${page}]`, describeError(error));
        return redirectWithStatus(path, 'error', { reason: 'server' });
      }
    },
  };
}
