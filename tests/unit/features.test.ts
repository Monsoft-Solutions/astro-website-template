import { siteData, type SiteFeatures } from '@data/site-data';
import { enabledFeaturePageFile, routePatternFromFile, withEnabledFeatures } from '@utils/features';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const original: SiteFeatures = { ...siteData.features };

beforeEach(() => {
  siteData.features = { ...original, blog: true, pricing: false };
});

afterEach(() => {
  siteData.features = original;
});

describe('feature flags', () => {
  it('drops entries of disabled sections and keeps untagged ones', () => {
    const items = [{ id: 'home' }, { id: 'blog', feature: 'blog' as const }];
    const disabled = { id: 'pricing', feature: 'pricing' as const };
    expect(withEnabledFeatures([...items, disabled])).toEqual(items);
  });

  it('exposes page files only for enabled sections', () => {
    expect(enabledFeaturePageFile('/src/features/blog/pages/blog/index.astro')).toBe(
      'blog/index.astro',
    );
    expect(enabledFeaturePageFile('/src/features/pricing/pages/pricing.astro')).toBeUndefined();
    expect(enabledFeaturePageFile('/src/features/unknown/pages/x.astro')).toBeUndefined();
  });

  it('derives route patterns the way Astro file routing does', () => {
    expect(routePatternFromFile('team/index.astro')).toBe('/team');
    expect(routePatternFromFile('blog/[id].astro')).toBe('/blog/[id]');
    expect(routePatternFromFile('rss.xml.ts')).toBe('/rss.xml');
    expect(routePatternFromFile('index.astro')).toBe('/');
  });
});
