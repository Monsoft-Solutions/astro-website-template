import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { readEnvFiles } from '@data/env-files';
import { describe, expect, it } from 'vitest';

describe('production env files', () => {
  it('lets the later file win', () => {
    const files: Record<string, string> = {
      '.env': 'A=1\nB=1\nC=1\nD=1',
      '.env.local': 'B=2\nC=2\nD=2',
      '.env.production': 'C=3\nD=3',
      '.env.production.local': 'D=4',
    };
    expect(readEnvFiles((file) => files[file])).toEqual({ A: '1', B: '2', C: '3', D: '4' });
  });

  it.each(['.env', '.env.production'])('migrates when %s turns lead storage on', (file) => {
    const directory = mkdtempSync(path.join(tmpdir(), 'leads-'));
    try {
      // Stands in for `pnpm exec cf`, so nothing is migrated.
      writeFileSync(path.join(directory, 'pnpm'), '#!/bin/sh\necho "$@"\n');
      chmodSync(path.join(directory, 'pnpm'), 0o755);
      writeFileSync(path.join(directory, file), 'PUBLIC_LEAD_STORAGE=true\n');
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        PATH: `${directory}${path.delimiter}${process.env.PATH ?? ''}`,
      };
      delete env.PUBLIC_LEAD_STORAGE;
      const output = execFileSync(
        process.execPath,
        [path.resolve('scripts/migrate-leads.mjs'), '--local'],
        { cwd: directory, env, encoding: 'utf8' },
      );
      expect(output).toContain('exec cf d1 migrations apply');
    } finally {
      rmSync(directory, { recursive: true });
    }
  });
});
