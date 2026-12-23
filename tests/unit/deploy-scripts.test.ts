import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SITE = 'https://northside-bakery.invalid';
const KEY = 'abcdef1234567890';
const ROBOTS = 'User-agent: *\nAllow: /\nDisallow: /api/\n';
const page = (text: string, robots = 'index, follow') =>
  `<link rel="canonical" href="${SITE}/"><meta name="robots" content="${robots}"><title>T</title><main>${text}</main>`;
const sitemap = (...locations: string[]) =>
  locations.map((location) => `<loc>${location}</loc>`).join('');

/** State of one test: the built output, and a fake live site answering `pages` by path. */
const fake = {
  directory: '',
  origin: '',
  server: createServer(),
  pages: {} as Record<string, string>,
  posted: [] as string[],
};

function build(files: Record<string, string>) {
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(fake.directory, name)), { recursive: true });
    writeFileSync(path.join(fake.directory, name), content);
  }
}

const output = () => ({
  'index.html': page('Home'),
  'about/index.html': page('About'),
  'sitemap-index.xml': sitemap(`${SITE}/sitemap-0.xml`),
  'sitemap-0.xml': sitemap(`${SITE}/`, `${SITE}/about/`),
  'robots.txt': ROBOTS,
  _headers: '/*\n  X-Content-Type-Options: nosniff\n',
});

beforeEach(async () => {
  fake.directory = mkdtempSync(path.join(tmpdir(), 'deploy-scripts-'));
  build(output());
  fake.pages = {
    '/': page('Home'),
    '/about/': page('About'),
    '/robots.txt': ROBOTS,
    '/sitemap-index.xml': output()['sitemap-index.xml'],
    [`/${KEY}.txt`]: KEY,
  };
  fake.posted = [];
  fake.server = createServer((request, response) => {
    if (request.method === 'POST') {
      let body = '';
      request.on('data', (chunk: Buffer) => (body += chunk.toString()));
      request.on('end', () => {
        fake.posted.push(body);
        response.end();
      });
      return;
    }
    const content = fake.pages[request.url ?? ''];
    response.writeHead(content === undefined ? 404 : 200, { 'x-content-type-options': 'nosniff' });
    response.end(content);
  });
  await new Promise<void>((resolve) => fake.server.listen(0, '127.0.0.1', resolve));
  fake.origin = `http://127.0.0.1:${String((fake.server.address() as AddressInfo).port)}`;
});

afterEach(() => {
  fake.server.close();
  rmSync(fake.directory, { recursive: true, force: true });
});

function run(script: string, args: string[], env: Record<string, string> = {}) {
  return new Promise<{ code: number | null; log: string }>((resolve) => {
    const child = spawn(process.execPath, [script, ...args], {
      env: { ...process.env, SEO_DIST_DIRECTORY: fake.directory, GITHUB_ACTIONS: '', ...env },
    });
    let log = '';
    child.stdout.on('data', (chunk: Buffer) => (log += chunk.toString()));
    child.stderr.on('data', (chunk: Buffer) => (log += chunk.toString()));
    child.on('close', (code) => {
      resolve({ code, log });
    });
  });
}

const checkLive = () => run('scripts/check-live.mjs', ['--origin', fake.origin, '--attempts', '1']);

describe('live check', () => {
  it('passes when the live site is the build', async () => {
    const { code, log } = await checkLive();
    expect(log).toContain('Live check passed');
    expect(code).toBe(0);
  });

  it('warns about extra robots rules and fails when search is blocked', async () => {
    fake.pages['/robots.txt'] = `User-agent: GPTBot\nDisallow: /\n\n${ROBOTS}`;
    const warned = await checkLive();
    expect(warned.log).toContain('warning: /robots.txt has rules this build did not write');
    expect(warned.code).toBe(0);

    fake.pages['/robots.txt'] = `User-agent: Googlebot\nDisallow: /\n\n${ROBOTS}`;
    const blocked = await checkLive();
    expect(blocked.log).toContain('blocks googlebot');
    expect(blocked.code).toBe(1);
  });

  it('fails on a missing page and a noindex one', async () => {
    delete fake.pages['/about/'];
    fake.pages['/'] = page('Home', 'noindex, nofollow');
    const { code, log } = await checkLive();
    expect(log).toContain('/about/ answered HTTP 404');
    expect(log).toContain('/ is noindex');
    expect(code).toBe(1);
  });
});

const indexNow = (command: string, env: Record<string, string> = {}) =>
  run('scripts/indexnow.mjs', [command], {
    INDEXNOW_KEY: KEY,
    INDEXNOW_PLAN: path.join(fake.directory, 'plan.json'),
    INDEXNOW_LIVE_ORIGIN: fake.origin,
    INDEXNOW_ENDPOINT: `${fake.origin}/indexnow`,
    ...env,
  });

describe('IndexNow', () => {
  it('submits only what changed since the live manifest', async () => {
    await indexNow('plan');
    fake.pages['/indexnow-manifest.json'] = readFileSync(
      path.join(fake.directory, 'indexnow-manifest.json'),
      'utf8',
    );
    build({ 'about/index.html': page('About, rewritten') });
    await indexNow('plan');
    const { code } = await indexNow('submit');

    expect(code).toBe(0);
    expect(fake.posted.map((body) => JSON.parse(body) as unknown)).toEqual([
      {
        host: 'northside-bakery.invalid',
        key: KEY,
        keyLocation: `${SITE}/${KEY}.txt`,
        urlList: [`${SITE}/about/`],
      },
    ]);
  });

  it('does nothing without a key and refuses a noindex build', async () => {
    const skipped = await indexNow('plan', { INDEXNOW_KEY: '' });
    expect(skipped.log).toContain('skipped');
    build({ 'index.html': page('Home', 'noindex, nofollow') });
    const refused = await indexNow('plan');
    expect(refused.code).toBe(1);
    expect(fake.posted).toEqual([]);
  });
});
