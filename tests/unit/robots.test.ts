import { buildRobotsTxt } from '@utils/robots';
import { describe, expect, it } from 'vitest';

const sitemapUrl = 'https://example.com/sitemap-index.xml';

function values(block: string, pattern: RegExp) {
  return block
    .matchAll(pattern)
    .map((match) => match[1])
    .toArray();
}

function groups(body: string) {
  return body
    .split('\n\n')
    .filter((block) => /^User-agent:/im.test(block))
    .map((block) => ({
      agents: values(block, /^User-agent: (.+)$/gm),
      rules: values(block, /^((?:Allow|Disallow): .+)$/gm),
    }));
}

const everyone = { agents: ['*'], rules: ['Allow: /', 'Disallow: /api/'] };

describe('robots.txt', () => {
  it('has one group for every crawler when AI training is allowed', () => {
    const body = buildRobotsTxt({ indexable: true, aiTraining: 'allow' }, sitemapUrl);
    expect(groups(body)).toEqual([everyone]);
    expect(body).toContain(`Sitemap: ${sitemapUrl}`);
  });

  it('blocks only the training tokens when AI training is disallowed', () => {
    const body = buildRobotsTxt({ indexable: true, aiTraining: 'disallow' }, sitemapUrl);
    const [training, rest] = groups(body);
    expect(training?.rules).toEqual(['Disallow: /']);
    expect(training?.agents).toEqual(
      expect.arrayContaining(['__usage_ai-training', 'GPTBot', 'ClaudeBot', 'Google-Extended']),
    );
    expect(rest).toEqual(everyone);
    for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot']) {
      expect(training?.agents).not.toContain(bot);
    }
  });

  it('blocks everything on a non-indexable deployment', () => {
    const body = buildRobotsTxt({ indexable: false, aiTraining: 'allow' }, sitemapUrl);
    expect(groups(body)).toEqual([{ agents: ['*'], rules: ['Disallow: /'] }]);
    expect(body).not.toContain('Sitemap:');
  });
});
