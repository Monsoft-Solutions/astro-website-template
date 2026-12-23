import type { SiteData } from '@data/site-data';

/**
 * Tokens that only govern AI training. `__usage_ai-training` is the shared signal
 * (IETF draft-kelley-aipref-training-preference-signal), which not every vendor reads
 * yet; the rest are the vendors' own. Search and user-fetch bots (OAI-SearchBot,
 * Claude-SearchBot, PerplexityBot, Applebot…) must never be added here.
 */
const aiTrainingTokens = [
  '__usage_ai-training',
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'meta-externalagent',
];

/**
 * `noindex` pages (e.g. `/search/`) are deliberately NOT disallowed: a crawler
 * blocked by robots.txt never sees the `noindex` and may index the bare URL.
 * Only non-HTML endpoints are disallowed.
 */
export function buildRobotsTxt(
  site: Pick<SiteData, 'indexable' | 'aiTraining'>,
  sitemapUrl: string,
): string {
  if (!site.indexable) {
    return [
      '# Non-production deployment: nothing here should be indexed.',
      'User-agent: *',
      'Disallow: /',
      '',
    ].join('\n');
  }

  const trainingGroup =
    site.aiTraining === 'disallow'
      ? [...aiTrainingTokens.map((token) => `User-agent: ${token}`), 'Disallow: /', '']
      : [];

  return [
    ...trainingGroup,
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');
}
