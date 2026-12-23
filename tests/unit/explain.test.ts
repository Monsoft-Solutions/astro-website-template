import { existsSync, globSync, readFileSync } from 'node:fs';

import { siteData } from '@data/site-data';
import Explain from '@explain/Explain.astro';
import ExplainHead from '@explain/ExplainHead.astro';
import ExplainSwitch from '@explain/ExplainSwitch.astro';
import { explainIn } from '@explain/index';
import { explainsPage } from '@explain/pages';
import type * as Config from '@i18n/config';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { locales } = await vi.importActual<typeof Config>('@i18n/config');

const original = siteData.explain;
afterEach(() => {
  siteData.explain = original;
});

function stringsIn(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  return value && typeof value === 'object' ? Object.values(value).flatMap(stringsIn) : [];
}

const read = (pattern: string, ...exclude: string[]) =>
  globSync(pattern, { exclude })
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
const words = (text: string) => new Set(text.split(/[\s"'`{}<>=]+/));

const explains = (path: string) => explainsPage({ url: new URL(path, 'https://site.test') });

const render = async (component: unknown, options = {}) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(component as AstroComponentFactory, options);
  return html.trim();
};

describe.each(locales)('the notes in %s', (locale) => {
  const strings = stringsIn(explainIn(locale));

  // Without the layer nobody reads them, and a site may delete the sample folders they name.
  it.skipIf(!original)('name files that exist', () => {
    const paths = strings.flatMap((text) => text.match(/\b(?:src|public)\/[\w./-]*[\w/]/g) ?? []);
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.filter((path) => !existsSync(path))).toEqual([]);
  });

  it('leave nothing empty', () => {
    expect(strings.filter((text) => !text.trim())).toEqual([]);
  });
});

// Tailwind does not read `src/explain/`, so a class used only there would have no style.
it('uses only classes the site or explain.css has', () => {
  const known = words(read('src/**/*.{astro,ts}', 'src/explain/**'));
  const own = `${read('src/explain/*.css')}\n${read('src/styles/*.css')}`;
  const used = read('src/explain/*.astro')
    .matchAll(/\bclass="([^"]+)"/g)
    .flatMap(([, list = '']) => list.split(/\s+/))
    .toArray();
  expect(used.length).toBeGreaterThan(0);
  expect(used.filter((name) => !known.has(name) && !own.includes(`.${name}`))).toEqual([]);
});

describe('switched off', () => {
  it('leaves only the content', async () => {
    siteData.explain = false;
    const options = { props: { note: 'address' }, slots: { default: '<b>Main Street</b>' } };
    expect(await render(Explain, options)).toBe('<b>Main Street</b>');
    expect(await render(ExplainSwitch)).toBe('');
    expect(await render(ExplainHead)).toBe('');
  });

  it('leaves a page without notes alone', async () => {
    siteData.explain = true;
    const options = {
      props: { note: 'address' },
      slots: { default: 'Main Street' },
      request: new Request('https://site.test/no-notes/'),
    };
    expect(await render(Explain, options)).toBe('Main Street');
    expect(await render(ExplainSwitch, options)).toBe('');
    expect(await render(ExplainHead, options)).toBe('');
    const home = { ...options, request: new Request('https://site.test/') };
    expect(await render(Explain, home)).toContain('data-explain');
  });

  it('knows the pages with notes, and every page below a path that ends in a star', () => {
    siteData.explain = true;
    expect(explains('/about/')).toBe(true);
    expect(explains('/about/history/')).toBe(false);
    expect(explains('/careers/')).toBe(true);
    expect(explains('/careers/bike-mechanic/')).toBe(true);
    expect(explains('/careers-day/')).toBe(false);
    expect(explains('/services/full-service/')).toBe(true);
    expect(explains('/pricing/old/')).toBe(false);
    siteData.explain = false;
    expect(explains('/about/')).toBe(false);
  });

  it('has no note for an area without content', async () => {
    siteData.explain = true;
    expect(await render(Explain, { props: { note: 'services' }, slots: { default: ' ' } })).toBe(
      '',
    );
  });
});
