import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// The hosting lines of the review preview (cards OW-06 and OW-27). The two real scripts run on a very small site in a temporary folder:
// scripts/verify-dist.mjs writes dist/_headers there, and scripts/serve-build.mjs serves that folder.
const repo = resolve('.'), sha = b => createHash('sha256').update(b).digest('hex');
const sites = [];
function site(mode) {
  const root = mkdtempSync(join(tmpdir(), 'tomm-headers-'));
  sites.push(root);
  const put = (path, text) => { mkdirSync(resolve(root, path, '..'), { recursive: true }); writeFileSync(resolve(root, path), text); };
  const lock = '{"packages":{}}', catalogue = readFileSync('TOPICS.md');
  const registry = mode === 'preview' ? '// topics/M01-links-joints/topic\n' : '// no topics\n';
  put('package-lock.json', lock); put('TOPICS.md', catalogue); put('src/topic-registry.ts', registry);
  mkdirSync(resolve(root, 'topics'));
  cpSync('preview', resolve(root, 'preview'), { recursive: true });
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const ids = { commit, lockSha256: sha(lock), catalogueSha256: sha(catalogue), registrySha256: sha(registry), mode };
  put('dist/build-info.json', JSON.stringify({ ...ids, buildId: sha(JSON.stringify(ids)) }));
  put('dist/index.html', '<script type="module" src="./assets/index-AAAAAAAA.js"></script>');
  put('dist/assets/index-AAAAAAAA.js', 'export {};\n');
  const gitDir = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { encoding: 'utf8' }).trim();
  execFileSync(process.execPath, [resolve(repo, 'scripts/verify-dist.mjs')], { cwd: root, env: { ...process.env, TOMM_BUILD_MODE: mode, GIT_DIR: gitDir }, stdio: 'pipe' });
  return root;
}
/** The file's rules: path pattern to header lines. */
function rules(text) {
  const out = {};
  let current;
  for (const line of text.split('\n').filter(Boolean)) {
    if (line.startsWith('/')) current = out[line] = {};
    else { const at = line.indexOf(':'); current[line.slice(0, at).trim()] = line.slice(at + 1).trim(); }
  }
  return out;
}
const directives = policy => Object.fromEntries(policy.split(';').map(d => { const [name, ...values] = d.trim().split(' '); return [name, values.join(' ')]; }));
const freePort = () => new Promise((done, fail) => { const s = createServer(); s.on('error', fail); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)); }); });
/** Serves the site's dist with the real local server while `use` runs. */
async function served(root, use) {
  const port = await freePort();
  const server = spawn(process.execPath, [resolve(repo, 'scripts/serve-build.mjs')], { cwd: root, env: { ...process.env, TOMM_E2E_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((done, fail) => { server.stdout.once('data', done); server.once('exit', code => fail(new Error('The server stopped with code ' + code))); });
    return await use(path => globalThis.fetch(`http://127.0.0.1:${port}${path}`));
  } finally { server.kill(); }
}

let preview, production;
beforeAll(() => { preview = site('preview'); production = site('production'); }, 60000);
afterAll(() => { for (const root of sites) rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });

describe('hosting lines of the review preview', () => {
  it('the preview build writes the rules of master D2 as a report-only policy, for every path', () => {
    const all = rules(readFileSync(resolve(preview, 'dist/_headers'), 'utf8'))['/*'];
    expect(directives(all['Content-Security-Policy-Report-Only'])).toEqual({
      'default-src': "'self'", 'script-src': "'self'", 'style-src': "'self'", 'object-src': "'none'",
      'base-uri': "'self'", 'frame-ancestors': "'none'", 'connect-src': "'self'",
    });
    expect(all).not.toHaveProperty('Content-Security-Policy'); // nothing is enforced yet
    expect(all).toMatchObject({ 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'X-Frame-Options': 'DENY' });
  });
  it('the preview build lets browsers keep the files in assets for a year, and no others', () => {
    const file = rules(readFileSync(resolve(preview, 'dist/_headers'), 'utf8'));
    expect(Object.keys(file)).toEqual(['/*', '/assets/*']);
    expect(file['/assets/*']).toEqual({ 'Cache-Control': 'public, max-age=31556952, immutable' });
    expect(file['/*']).not.toHaveProperty('Cache-Control');
  });
  it('the production build writes no such file', () => {
    expect(existsSync(resolve(production, 'dist/robots.txt'))).toBe(true); // the script did run
    expect(existsSync(resolve(production, 'dist/_headers'))).toBe(false);
  });
  it('the local server sends the lines of the preview build, at the root and under the repository path', async () => {
    const file = rules(readFileSync(resolve(preview, 'dist/_headers'), 'utf8'));
    await served(preview, async get => {
      for (const base of ['/', '/Theory-of-machines/']) {
        const page = await get(base), asset = await get(base + 'assets/index-AAAAAAAA.js');
        expect([page.status, asset.status]).toEqual([200, 200]);
        for (const [name, value] of Object.entries(file['/*'])) { expect(page.headers.get(name)).toBe(value); expect(asset.headers.get(name)).toBe(value); }
        expect(asset.headers.get('cache-control')).toBe(file['/assets/*']['Cache-Control']);
        expect(page.headers.get('cache-control')).toBe('no-store');
        expect((await get(base + 'build-info.json')).headers.get('cache-control')).toBe('no-store');
      }
      expect((await get('/_headers')).status).toBe(404);
    });
  });
  it('the local server adds nothing for a production build', async () => {
    await served(production, async get => {
      const asset = await get('/assets/index-AAAAAAAA.js');
      expect(asset.status).toBe(200);
      expect(asset.headers.get('content-security-policy-report-only')).toBeNull();
      expect(asset.headers.get('cache-control')).toBe('no-store');
    });
  });
});
