import PlanComparison from '@components/sections/PlanComparison.astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { expect, it } from 'vitest';

it('names every column and row of the comparison', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(PlanComparison as AstroComponentFactory, {
    props: {
      plans: ['Small', 'Large'],
      rows: [{ feature: 'Test ride', values: ['No', 'Yes'] }],
    },
  });
  expect(html.match(/<th scope="col"/g)).toHaveLength(3);
  expect(html).toMatch(/<th scope="row"[^>]*>\s*Test ride/);
  expect(html.match(/<td/g)).toHaveLength(2);
});
