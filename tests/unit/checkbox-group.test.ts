import CheckboxGroup from '@components/forms/CheckboxGroup.astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { describe, expect, it } from 'vitest';

describe('CheckboxGroup', () => {
  it('names the group once and gives its error one home', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(CheckboxGroup as AstroComponentFactory, {
      props: {
        form: 'contact-form',
        name: 'contactBy',
        label: 'Contact me by',
        options: [
          { value: 'email', label: 'Email' },
          { value: 'phone', label: 'Phone' },
        ],
      },
    });
    expect(html).toContain('<legend');
    expect(html.match(/name="contactBy"/g)).toHaveLength(2);
    expect(html).toContain('id="contact-form-contactBy"');
    expect(html).toContain('id="contact-form-contactBy-2"');
    expect(html.match(/id="contact-form-contactBy-error"/g)).toHaveLength(1);
    expect(html).not.toMatch(/<input[^>]* required/);
  });
});
