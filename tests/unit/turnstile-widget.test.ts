import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { describe, expect, it, vi } from 'vitest';

import TwoTurnstileWidgets from './fixtures/TwoTurnstileWidgets.astro';

vi.mock('astro:env/client', () => ({ PUBLIC_TURNSTILE_SITE_KEY: 'site-key' }));

describe('TurnstileWidget', () => {
  it('loads its script once for several widgets on a page', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(TwoTurnstileWidgets as AstroComponentFactory);
    expect(html.match(/data-sitekey="site-key"/g)).toHaveLength(2);
    expect(html.match(/<script/g)).toHaveLength(1);
  });
});
