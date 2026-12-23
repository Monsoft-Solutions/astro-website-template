import Input from '@components/forms/Input.astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

describe('form controls', () => {
  it('keep a description passed by the page next to the hint and error', async () => {
    const container = await AstroContainer.create();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- `.ts` lint cannot type `.astro` imports
    const html = await container.renderToString(Input, {
      props: {
        form: 'signup',
        name: 'email',
        label: 'Email',
        hint: 'Work address',
        autocomplete: 'email',
        'aria-describedby': 'terms',
      },
    });
    const input = /<input[^>]*>/.exec(html)?.[0] ?? '';
    expect(input.match(/aria-describedby="[^"]*"/g)).toEqual([
      'aria-describedby="terms signup-email-hint signup-email-error"',
    ]);
    expect(input).toContain('autocomplete="email"');
  });
});
