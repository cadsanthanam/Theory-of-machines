import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fetchInflated, inflate, isGzip } from '../../src/shared/plant/inflate';

// Castings and light maps are shipped gzipped and inflated in the browser (plan item P1-1). Both ways of inflating must give back the file exactly.
const exact = (b: Buffer): ArrayBuffer => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
const same = (a: ArrayBuffer, b: Buffer) => Buffer.from(a).equals(b);
const casting = readFileSync('topics/M04-single-slider-crank-inversions/assets/engine-casting.glb');
const lightMap = readFileSync('topics/M04-single-slider-crank-inversions/assets/engine-house.hdr');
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

// A gzipped file handed to three.js's own loaders would fail in a build and work on the dev server (which serves the plain file), so the mistake
// would be easy to miss. Every casting and light map therefore goes through the inflating loaders, and none is imported as a plain URL.
describe('every casting and light map goes through the inflating loaders', () => {
  const sources = ['src/shared/plant', ...readdirSync('topics').filter(d => /^M0\d-/.test(d)).map(d => `topics/${d}`)]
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
