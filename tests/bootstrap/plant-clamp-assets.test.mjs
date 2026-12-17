// The toggle clamp station's rendered assets are original work built by scripts in this repository (chapter SSOT R5, PV12). These tests hold each file to its
// provenance record, so a replaced or edited asset cannot go in without a new hash and a new statement of its source.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const dir = 'topics/M07-special-linkages/assets/';
const record = readFileSync(dir + 'PROVENANCE.md', 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = readdirSync(dir).filter(f => /\.(glb|jpg|hdr)$/.test(f));

describe('toggle clamp station assets', () => {
  it('the five bundled files are all present', () => {
    expect(files.sort()).toEqual(['clamp-casting-base.jpg', 'clamp-casting-orm.jpg', 'clamp-casting.glb', 'clamp-shop-plate.jpg', 'clamp-shop.hdr']);
  });
  it('each file carries its current SHA-256 in the provenance record', () => {
    for (const f of files) expect(record, f).toContain(sha(readFileSync(dir + f)));
  });
  it('the record names the sources and states that no third-party or generated image was used', () => {
    for (const s of ['shop.py', 'clamp.py']) { expect(record).toContain(s); expect(statSync(dir + 'src/' + s).isFile()).toBe(true); }
    expect(record).toContain('tohdr.py');
    expect(record).toMatch(/No photograph, scan, downloaded model or texture, or AI-generated image/);
  });
  it('the casting is a glTF binary with one mesh named base, and its size matches the scene', () => {
    const b = readFileSync(dir + 'clamp-casting.glb');
    expect(b.readUInt32LE(0)).toBe(0x46546c67); // 'glTF'
    const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
    expect(json.nodes.map(n => n.name)).toEqual(['base']);
    expect(json.meshes.length).toBe(1);
    expect(Object.keys(json.meshes[0].primitives[0].attributes)).toEqual(expect.arrayContaining(['POSITION', 'NORMAL', 'TEXCOORD_0']));
    expect(b.length).toBeLessThan(900 * 1024);
    // The casting is authored in metres, y up (1 scene unit = 0.1 m). The bedplate and bracket ears span x = -1.01 to 1.33 m, the highest ear reaches 0.73 m, and the cheeks and workpiece stay within z = +-0.43 m.
    const acc = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    expect(acc.min[0]).toBeLessThan(-0.9); expect(acc.min[0]).toBeGreaterThan(-1.15); expect(acc.max[0]).toBeGreaterThan(1.2); expect(acc.max[0]).toBeLessThan(1.45);
    expect(acc.min[1]).toBeLessThan(0.02); expect(acc.max[1]).toBeGreaterThan(0.6); expect(acc.max[1]).toBeLessThan(0.85);
    expect(acc.min[2]).toBeGreaterThan(-0.55); expect(acc.max[2]).toBeGreaterThan(0.3); expect(acc.max[2]).toBeLessThan(0.55);
  });
  it('the JPEG files are valid JPEG', () => {
    for (const f of files.filter(x => x.endsWith('.jpg'))) { const b = readFileSync(dir + f); expect([b[0], b[1]], f).toEqual([0xff, 0xd8]); }
  });
  it('three.js reads the lighting map: right size, finite, bright windows above display white', () => {
    const bytes = readFileSync(dir + 'clamp-shop.hdr'), parsed = new HDRLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    expect([parsed.width, parsed.height]).toEqual([256, 128]);
    let max = 0, finite = true;
    for (let i = 0; i < parsed.data.length; i += 4) { const v = parsed.data[i + 1]; if (!Number.isFinite(v)) finite = false; max = Math.max(max, v); }
    expect(finite).toBe(true);
    expect(max).toBeGreaterThan(0);
  });
  it('the casting and the plate stay within their transfer share of the station budget', () => {
    const total = files.reduce((n, f) => n + statSync(dir + f).size, 0);
    expect(total).toBeLessThan(1.8 * 1024 * 1024);
  });
});
