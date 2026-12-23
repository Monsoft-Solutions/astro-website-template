import { siteData, type SiteFeatures } from '@data/site-data';

export type Feature = keyof SiteFeatures;

/** Whether an optional section ships. Flags live in `siteData.features`. */
export function isEnabled(feature: Feature): boolean {
  return siteData.features[feature];
}

export function isFeature(value: string): value is Feature {
  return Object.hasOwn(siteData.features, value);
}

/** Drops entries tagged with a disabled `feature`; untagged entries always stay. */
export function withEnabledFeatures<T extends { feature?: Feature }>(items: readonly T[]): T[] {
  return items.filter((item) => item.feature === undefined || isEnabled(item.feature));
}

/**
 * Route pattern for a page file path relative to its pages root, using
 * Astro's file-routing rules: `blog/[id].astro` → `/blog/[id]`,
 * `team/index.astro` → `/team`, `rss.xml.ts` → `/rss.xml`.
 */
export function routePatternFromFile(file: string): string {
  const route = file.replace(/\.(astro|md|mdx|ts|js)$/, '').replace(/(^|\/)index$/, '');
  return `/${route}`;
}

/**
 * For `/src/features/<feature>/pages/<file>`, the `<file>` part when that
 * feature is enabled; `undefined` for a disabled feature or any other path.
 */
export function enabledFeaturePageFile(path: string): string | undefined {
  const [, feature, file] = /^\/?src\/features\/([^/]+)\/pages\/(.+)$/.exec(path) ?? [];
  return feature && file && isFeature(feature) && isEnabled(feature) ? file : undefined;
}
