import type { Locale } from '@i18n/config';

// The two languages `setup.ts` fixes. A site may ship others, so literals would not type-check there.
const locale = (code: string) => code as Locale;

export const en = locale('en');
export const es = locale('es');
