/* eslint-disable no-restricted-syntax -- the fixtures must contain the colors the check rejects */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const guard = (file_path: string) =>
  spawnSync('node', ['.claude/hooks/guard.mjs'], {
    input: JSON.stringify({ tool_input: { file_path, content: '' } }),
  }).status;

describe('write guard', () => {
  it('blocks protected files in any letter case', () => {
    for (const file of ['/x/.env', '/x/.ENV', '/x/.Dev.Vars', '/x/Tailwind.Config.ts']) {
      expect(guard(file), file).toBe(2);
    }
    expect(guard('/x/.ENV.EXAMPLE')).toBe(0);
  });
});

describe('stylesheet color check', () => {
  it('reports default colors in .css files and style blocks only', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'css-colors-'));
    mkdirSync(path.join(root, 'src'));
    writeFileSync(path.join(root, 'src/a.css'), '.a {\n  @apply border-t-red-500;\n}\n');
    writeFileSync(
      path.join(root, 'src/b.astro'),
      '<p>gray-200</p>\n<style>\n  p { color: var(--color-blue-500); }\n</style>\n',
    );
    writeFileSync(path.join(root, 'src/c.css'), '.c { @apply bg-primary-500 text-neutral-900; }\n');

    const script = path.resolve('scripts/check-css-colors.mjs');
    const { status, stderr } = spawnSync('node', [script], { cwd: root, encoding: 'utf8' });
    rmSync(root, { recursive: true, force: true });

    expect(status).toBe(1);
    expect(stderr).toContain('src/a.css:2 red-500');
    expect(stderr).toContain('src/b.astro:3 blue-500');
    expect(stderr).not.toContain('gray-200');
    expect(stderr).not.toContain('c.css');
  });
});
