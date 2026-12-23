import JsonLd from '@components/JsonLd.astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';

describe('<JsonLd>', () => {
  it('keeps a hostile value inside the script without changing it', async () => {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'WebPage', name: '</script><script>alert(1)</script><!--' }],
    } as const;
    const container = await AstroContainer.create();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- `.ts` lint cannot type `.astro` imports
    const html = await container.renderToString(JsonLd, { props: { schema } });

    expect(html.match(/<\/script/g)).toHaveLength(1);
    const body = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'));
    expect(body).not.toContain('<');
    expect(JSON.parse(body)).toEqual(schema);
  });
});
