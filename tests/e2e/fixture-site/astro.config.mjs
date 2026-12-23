// @ts-check
import siteConfig from '../../../astro.config.mjs';
import { siteData } from '../../../src/data/site-data.ts';
import { isDefaultLocale, locales } from '../../../src/i18n/config.ts';
import { siteOverrides } from './overrides.ts';

Object.assign(siteData.features, siteOverrides.features);
Object.assign(siteData.contact, siteOverrides.contact);

/**
 * The bundled pages get their own copy of `siteData`, so it needs the same change. No sample team
 * member is `featured`, so the homepage shows them all here, or nothing would test that area.
 */
const siteDataOverrides = {
  name: 'e2e-site-data-overrides',
  /** Before Astro compiles the component. @type {'pre'} */
  enforce: /** @type {const} */ ('pre'),
  /**
   * @param {string} code
   * @param {string} id
   */
  transform(code, id) {
    if (id.endsWith('/src/components/home/TeamSection.astro')) {
      return code.replace('({ data }) => data.featured', '() => true');
    }
    if (!id.endsWith('/src/data/site-data.ts')) return;
    const { features, contact } = siteOverrides;
    return `${code}
Object.assign(siteData.features, ${JSON.stringify(features)});
Object.assign(siteData.contact, ${JSON.stringify(contact)});`;
  },
};

/**
 * The site plus routes that only exist for browser tests: pages with several forms and with the
 * mobile action bar, and endpoints that never send email.
 * @type {import('astro').AstroIntegration}
 */
const fixtureRoutes = {
  name: 'e2e-fixture-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute, updateConfig }) => {
      updateConfig({ vite: { plugins: [siteDataOverrides] } });
      for (const locale of locales) {
        const prefix = isDefaultLocale(locale) ? '' : `/${locale}`;
        /** @type {[pattern: string, file: string][]} */
        const pages = [
          ['/e2e/forms/', 'forms.astro'],
          ['/e2e/action-bar/', 'action-bar.astro'],
          ['/e2e/action-bar-chat/', 'action-bar.astro'],
        ];
        for (const [path, file] of pages) {
          injectRoute({ pattern: `${prefix}${path}`, entrypoint: new URL(file, import.meta.url) });
        }
      }
      /** @type {[pattern: string, file: string][]} */
      const endpoints = [
        ['/api/e2e-request', 'api-request.ts'],
        ['/api/e2e-signup', 'api-signup.ts'],
      ];
      for (const [pattern, file] of endpoints) {
        injectRoute({ pattern, entrypoint: new URL(file, import.meta.url) });
      }
    },
  },
};

export default {
  ...siteConfig,
  integrations: [fixtureRoutes, ...(siteConfig.integrations ?? [])],
};
