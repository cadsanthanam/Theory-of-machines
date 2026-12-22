import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fetchInflated, inflate, isGzip } from '../../src/shared/plant/inflate';
import { InflatingGLTFLoader } from '../../src/shared/plant/stageParts';
// These tests read the whole repository or load large modules. On a machine busy with other work they have
// overrun the default 5 s limit and passed on a re-run, so the limit here is 30 s. It bounds a hang; it is not a speed check.
vi.setConfig({testTimeout:30_000});

// Castings and light maps are shipped gzipped and inflated in the browser (plan item P1-1). Both ways of inflating must give back the file exactly.
const exact = (b: Buffer): ArrayBuffer => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const same = (a: ArrayBuffer, b: Buffer) => Buffer.from(a).equals(b);
const casting = readFileSync('src/shared/plant/engine/assets/engine-casting.glb');
const lightMap = readFileSync('src/shared/plant/engine/assets/engine-house.hdr');
afterEach(() => { vi.unstubAllGlobals(); });

describe('plant assets shipped gzipped', () => {
  it('tells gzip data from a casting and a light map by the first bytes', () => {
    expect(isGzip(new Uint8Array(gzipSync(casting)))).toBe(true);
    expect(isGzip(new Uint8Array(casting))).toBe(false); // "glTF"
    expect(isGzip(new Uint8Array(lightMap))).toBe(false); // "#?"
    expect(isGzip(new Uint8Array([0x1f, 0x8b]))).toBe(false); // too short to be a file
    expect(isGzip(new Uint8Array())).toBe(false);
  });
  it('the browser route (DecompressionStream) gives back the file byte for byte', async () => {
    expect(typeof DecompressionStream).toBe('function');
    for (const source of [casting, lightMap]) expect(same(await inflate(exact(gzipSync(source, { level: 9 }))), source)).toBe(true);
  });
  it('the fallback route (no DecompressionStream) gives back the same bytes', async () => {
    vi.stubGlobal('DecompressionStream', undefined);
    expect(typeof DecompressionStream).toBe('undefined');
    for (const source of [casting, lightMap]) expect(same(await inflate(exact(gzipSync(source, { level: 9 }))), source)).toBe(true);
  });
  it('data that is not gzip comes back as it is (the dev server, or a host that already inflated it)', async () => {
    const plain = exact(casting);
    expect(await inflate(plain)).toBe(plain);
  });
  it('fetchInflated inflates what it fetched, and a missing file is an error', async () => {
    const zipped = exact(gzipSync(lightMap));
    vi.stubGlobal('fetch', async (url: string) => (url === '/a.gz' ? new Response(zipped) : new Response('no', { status: 404 })));
    expect(same(await fetchInflated('/a.gz'), lightMap)).toBe(true);
    await expect(fetchInflated('/missing.gz')).rejects.toThrow('HTTP 404');
  });
});

// A file that arrives but cannot be read (a host's error page sent with status 200, a cut-off download) must end as a load error, once,
// so that the station falls back to its still images. Without that the loader never answers and the station stays on "Loading 3D view".
describe('a casting that arrives but cannot be read is a load error', () => {
  const load = (body: BodyInit) => new Promise<{ loaded: number; errors: unknown[] }>(resolve => {
    vi.stubGlobal('fetch', async () => new Response(body));
    const seen = { loaded: 0, errors: [] as unknown[] };
    new InflatingGLTFLoader().load('/assets/casting.glb-abcdefgh.gz', () => { seen.loaded += 1; }, undefined, error => { seen.errors.push(error); });
    setTimeout(() => resolve(seen), 200);
  });
  it('a web page sent in place of the casting', async () => {
    const seen = await load('<!doctype html><title>Not found</title>');
    expect(seen.loaded).toBe(0);
    expect(seen.errors).toHaveLength(1);
  });
  it('the same page, gzipped', async () => {
    const seen = await load(exact(gzipSync(Buffer.from('<!doctype html><title>Not found</title>'))));
    expect(seen.loaded).toBe(0);
    expect(seen.errors).toHaveLength(1);
  });
  it('a casting cut off after its first bytes', async () => {
    const seen = await load(exact(casting.subarray(0, 16)));
    expect(seen.loaded).toBe(0);
    expect(seen.errors).toHaveLength(1);
  });
  it('gzip data cut off part way', async () => {
    const zipped = gzipSync(casting);
    const seen = await load(exact(zipped.subarray(0, zipped.length >> 1)));
    expect(seen.loaded).toBe(0);
    expect(seen.errors).toHaveLength(1);
  });
});

// A gzipped file handed to three.js's own loaders would fail in a build and work on the dev server (which serves the plain file), so the mistake
// would be easy to miss. Every casting and light map therefore goes through the inflating loaders, and none is imported as a plain URL.
describe('every casting and light map goes through the inflating loaders', () => {
  const sources = ['src/shared/plant', 'src/shared/plant/engine', ...readdirSync('topics').filter(d => /^M0\d-/.test(d)).map(d => `topics/${d}`)]
    .flatMap(dir => readdirSync(dir).filter(f => /\.tsx?$/.test(f) && !f.endsWith('.d.ts')).map(f => `${dir}/${f}`));
  const text = (file: string) => readFileSync(file, 'utf8');
  it('no .glb or .hdr is imported as a plain URL, and at least one of each is imported gzipped', () => {
    for (const file of sources) expect(text(file), file).not.toMatch(/\.(?:glb|hdr)\?url/);
    expect(sources.filter(f => /\.glb\?gz'/.test(text(f))).length).toBeGreaterThanOrEqual(7);
    expect(sources.filter(f => /\.hdr\?gz'/.test(text(f))).length).toBeGreaterThanOrEqual(8);
  });
  it('three.js\'s own loaders never fetch one: GLTFLoader only parses inside the inflating loader, HDRLoader only reads inflated bytes', () => {
    for (const file of sources) {
      expect(text(file), file).not.toMatch(/useLoader\(\s*GLTFLoader/);
      expect(text(file), file).not.toMatch(/HDRLoader\(\)\s*\.\s*load/);
    }
    expect(text('src/shared/plant/stageParts.tsx')).toContain('new GLTFLoader(this.manager).parse(');
    expect(text('src/shared/plant/PlantStage.tsx')).toContain('new HDRLoader().createDataTexture(buffer)');
  });
});
