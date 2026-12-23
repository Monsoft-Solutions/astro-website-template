/**
 * The browser tests build the fixture site (test pages, sample branches) into the real output
 * folder. Removing it afterwards makes `astro preview` and `cf deploy --prebuilt` fail
 * instead of serving that build.
 */
import { rmSync } from 'node:fs';

export default function removeFixtureBuild(directory = '.cloudflare/output') {
  rmSync(typeof directory === 'string' ? directory : '.cloudflare/output', {
    recursive: true,
    force: true,
  });
}
