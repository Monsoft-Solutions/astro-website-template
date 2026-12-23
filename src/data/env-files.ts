/** The env files of a production build, for the tools that run outside Vite. */
import { parseEnv } from 'node:util';

/** Vite's order: a later file wins, and `process.env` wins over all of them. */
const PRODUCTION_ENV_FILES = ['.env', '.env.local', '.env.production', '.env.production.local'];

type ReadFile = (file: string) => string | undefined;

export function readEnvFiles(read: ReadFile): Record<string, string | undefined> {
  return Object.assign(
    {},
    ...PRODUCTION_ENV_FILES.map((file) => parseEnv(read(file) ?? '')),
  ) as Record<string, string | undefined>;
}

/** Fills `process.env` with the build settings `site-data.ts` reads, so import it afterwards. */
export function loadBuildSettings(read: ReadFile): void {
  const values = readEnvFiles(read);
  for (const [name, value] of Object.entries(values)) {
    if (name === 'INDEXNOW_KEY' || name.startsWith('PUBLIC_')) process.env[name] ??= value;
  }
}
