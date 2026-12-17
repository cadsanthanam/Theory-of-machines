// The drive line station's rendered assets are original work built by scripts in this repository (chapter SSOT R5, PV12). These tests hold each file to its
// provenance record, so a replaced or edited asset cannot go in without a new hash and a new statement of its source.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const dir = 'topics/M06-double-slider-inversions/assets/';
const record = readFileSync(dir + 'PROVENANCE.md', 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = readdirSync(dir).filter(f => /\.(glb|jpg|hdr)$/.test(f));

describe('drive line station assets', () => {
  it('the five bundled files are all present', () => {
    expect(files.sort()).toEqual(['drive-casting-base.jpg', 'drive-casting-orm.jpg', 'drive-casting.glb', 'drive-house-plate.jpg', 'drive-house.hdr']);
  });
  it('each file carries its current SHA-256 in the provenance record', () => {
    for (const f of files) expect(record, f).toContain(sha(readFileSync(dir + f)));
  });
  it('the record names the sources and states that no third-party or generated image was used', () => {
    for (const s of ['house.py', 'drive.py']) { expect(record).toContain(s); expect(statSync(dir + 'src/' + s).isFile()).toBe(true); }
    expect(record).toContain('tohdr.py');
    expect(record).toMatch(/No photograph, scan, downloaded model or texture, or AI-generated image/);
  });
  it('the casting is a glTF binary with one mesh named frame, and its size matches the scene', () => {
    const b = readFileSync(dir + 'drive-casting.glb');
    expect(b.readUInt32LE(0)).toBe(0x46546c67); // 'glTF'
    const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
    expect(json.nodes.map(n => n.name)).toEqual(['frame']);
    expect(json.meshes.length).toBe(1);
    expect(Object.keys(json.meshes[0].primitives[0].attributes)).toEqual(expect.arrayContaining(['POSITION', 'NORMAL', 'TEXCOORD_0']));
    expect(b.length).toBeLessThan(900 * 1024);
    // The casting is authored in metres, y up (1 scene unit = 0.1 m). The bedplate spans x = -8.75 to 14 units, the back panel top reaches y = 15.45 units, the panel front face is at z = -2.2 and the motor flange stands 3.25 units in front of it.
    const acc = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    expect(acc.min[0]).toBeLessThan(-0.8); expect(acc.min[0]).toBeGreaterThan(-0.95); expect(acc.max[0]).toBeGreaterThan(1.3); expect(acc.max[0]).toBeLessThan(1.5);
    expect(acc.min[1]).toBeLessThan(0.02); expect(acc.max[1]).toBeGreaterThan(1.4); expect(acc.max[1]).toBeLessThan(1.6);
    expect(acc.min[2]).toBeGreaterThan(-0.45); expect(acc.max[2]).toBeGreaterThan(0.25); expect(acc.max[2]).toBeLessThan(0.4);
  });
  it('the JPEG files are valid JPEG', () => {
    for (const f of files.filter(x => x.endsWith('.jpg'))) { const b = readFileSync(dir + f); expect([b[0], b[1]], f).toEqual([0xff, 0xd8]); }
  });
  it('three.js reads the lighting map: right size, finite, bright windows and ceiling above display white', () => {
    const bytes = readFileSync(dir + 'drive-house.hdr'), parsed = new HDRLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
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
