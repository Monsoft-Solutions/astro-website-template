import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { isEnabled, isFeature, routePatternFromFile } from '@utils/features';
import type { AstroIntegration } from 'astro';

const ROUTE_FILE = /\.(astro|md|mdx|ts|js)$/;

/**
 * Optional sections keep their routes in `src/features/<feature>/pages/`
 * (same layout as `src/pages/`, `es/` mirrors included) and are injected only
 * when `siteData.features[<feature>]` is on. A disabled section has no route,
 * so nothing is built, indexed, or listed in the sitemap.
 */
export default function featureRoutes(): AstroIntegration {
  return {
    name: 'template:feature-routes',
    hooks: {
      'astro:config:setup': ({ config, injectRoute, logger }) => {
        const featuresDir = new URL('src/features/', config.root);
        const skipped: string[] = [];
        const dirs = readdirSync(featuresDir, { withFileTypes: true }).filter((d) =>
          d.isDirectory(),
        );
        for (const { name: feature } of dirs) {
          if (!isFeature(feature)) {
            throw new Error(
              `src/features/${feature}/ is not a key of SiteFeatures in src/data/site-data.ts.`,
            );
          }
          if (!isEnabled(feature)) {
            skipped.push(feature);
            continue;
          }
          const pagesDir = new URL(`${feature}/pages/`, featuresDir);
          const files = readdirSync(fileURLToPath(pagesDir), { recursive: true, encoding: 'utf8' });
          const routeFiles = files
            .filter((f) => ROUTE_FILE.test(f))
            .map((f) => f.split('\\').join('/'))
            .sort((a, b) => a.localeCompare(b));
          for (const relative of routeFiles) {
            injectRoute({
              pattern: routePatternFromFile(relative),
              entrypoint: new URL(relative, pagesDir),
            });
          }
        }
        if (skipped.length > 0) logger.info(`Disabled sections: ${skipped.join(', ')}`);
      },
    },
  };
}
