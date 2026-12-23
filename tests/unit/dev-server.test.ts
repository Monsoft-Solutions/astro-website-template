import { type ChildProcess, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
const astro = fileURLToPath(new URL('../../node_modules/astro/bin/astro.mjs', import.meta.url));

function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => {
        resolve(typeof address === 'object' && address ? address.port : 0);
      });
    });
  });
}

// Vitest's own variables would make the child something other than a plain `astro dev`.
const env = Object.fromEntries(
  Object.entries(process.env).filter(
    ([name]) => !/^(?:VITEST|NODE_ENV$|MODE$|DEV$|PROD$|SSR$|BASE_URL$|TEST$)/.test(name),
  ),
);

/** Only a running `astro dev` shows what the Worker can load there; builds and previews do not. */
describe('astro dev', () => {
  let server: ChildProcess;
  let origin: string;
  let output = '';

  beforeAll(async () => {
    const port = String(await freePort());
    origin = `http://127.0.0.1:${port}`;
    // `--ignore-lock` leaves a dev server that is already running alone.
    server = spawn(
      process.execPath,
      [astro, 'dev', '--host', '127.0.0.1', '--port', port, '--ignore-lock'],
      { cwd: root, env },
    );
    for (const stream of [server.stdout, server.stderr]) {
      stream?.on('data', (chunk: Buffer) => (output += chunk.toString()));
    }
    await vi.waitFor(
      async () => {
        const response = await fetch(`${origin}/favicon.svg`);
        if (!response.ok) throw new Error(output);
      },
      { timeout: 60_000, interval: 500 },
    );
  }, 70_000);

  afterAll(async () => {
    if (server.exitCode !== null) return;
    const exited = new Promise((resolve) => server.once('exit', resolve));
    server.kill();
    await exited;
  });

  it('answers an unknown URL with the 404 page', async () => {
    const response = await fetch(`${origin}/no-such-page/`);
    expect(response.status, output).toBe(404);
  }, 60_000);

  it('redirects a contact form post back to the form', async () => {
    // An empty post fails validation, so a filled-in `.dev.vars` cannot send mail from here.
    const response = await fetch(`${origin}/api/contact/`, {
      method: 'POST',
      headers: { origin },
      body: new URLSearchParams(),
      redirect: 'manual',
    });
    expect(response.status, output).toBe(303);
  }, 60_000);
});
