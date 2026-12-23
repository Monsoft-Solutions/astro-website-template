import {
  buildCanonicalUrl,
  buildOgImageUrl,
  formatTwitterHandle,
  toMetaDescription,
  twitterHandleFromUrl,
} from '@utils/seo';
import { describe, expect, it } from 'vitest';

describe('URL builders', () => {
  it('joins paths to the site origin with or without a leading slash', () => {
    expect(buildCanonicalUrl('about/', 'https://example.com')).toBe('https://example.com/about/');
    expect(buildCanonicalUrl('/about/', 'https://example.com')).toBe('https://example.com/about/');
    expect(buildOgImageUrl('og/a.png', 'https://example.com/')).toBe(
      'https://example.com/og/a.png',
    );
  });

  it('leaves absolute image URLs alone', () => {
    expect(buildOgImageUrl('https://cdn.test/a.png', 'https://example.com')).toBe(
      'https://cdn.test/a.png',
    );
  });
});

describe('toMetaDescription', () => {
  it('collapses whitespace and keeps short text', () => {
    expect(toMetaDescription('  Short\n  text. ')).toBe('Short text.');
  });

  it('cuts long text at a word boundary within the limit', () => {
    expect(toMetaDescription('alpha beta, gamma delta', 16)).toBe('alpha beta…');
  });
});

describe('formatTwitterHandle', () => {
  it('normalizes to a single @', () => {
    expect(formatTwitterHandle('example')).toBe('@example');
    expect(formatTwitterHandle('@example')).toBe('@example');
    expect(formatTwitterHandle('')).toBeUndefined();
  });
});

describe('twitterHandleFromUrl', () => {
  it('reads a handle only from a profile on X or Twitter', () => {
    expect(twitterHandleFromUrl('https://x.com/example')).toBe('example');
    expect(twitterHandleFromUrl('https://www.twitter.com/example/')).toBe('example');
    expect(twitterHandleFromUrl('https://example.com/jane-doe/twitter')).toBeUndefined();
    expect(twitterHandleFromUrl(undefined)).toBeUndefined();
  });
});
