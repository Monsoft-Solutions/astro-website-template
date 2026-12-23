import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

const script = './scripts/e2e-teardown.mjs';

describe('browser test teardown', () => {
  it('leaves no fixture build behind to be previewed or deployed', async () => {
    expect(readFileSync('playwright.config.ts', 'utf8')).toContain(`globalTeardown: '${script}'`);
    const output = path.join(mkdtempSync(path.join(tmpdir(), 'output-')), 'output');
    mkdirSync(output);
    writeFileSync(path.join(output, 'index.html'), '');
    const teardown = (await import(pathToFileURL(path.resolve(script)).href)) as {
      default: (directory: string) => void;
    };
    teardown.default(output);
    expect(existsSync(output)).toBe(false);
  });
});
