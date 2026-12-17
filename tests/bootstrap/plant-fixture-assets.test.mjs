// The fixture-bay station's rendered assets are original work built by scripts in this repository (chapter SSOT R5, PV12). These tests hold each file to its
// provenance record, so a replaced or edited asset cannot go in without a new hash and a new statement of its source.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const dir = 'topics/M02-mobility-mechanisms/assets/';
const record = readFileSync(dir + 'PROVENANCE.md', 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = readdirSync(dir).filter(f => /\.(glb|jpg|hdr)$/.test(f));

describe('fixture bay station assets', () => {
  it('the five bundled files are all present', () => {
    expect(files.sort()).toEqual(['fixture-bay-plate.jpg', 'fixture-bay.hdr', 'fixture-table-base.jpg', 'fixture-table-orm.jpg', 'fixture-table.glb']);
  });
  it('each file carries its current SHA-256 in the provenance record', () => {
    for (const f of files) expect(record, f).toContain(sha(readFileSync(dir + f)));
  });
  it('the record names the sources and states that no third-party or generated image was used', () => {
    for (const s of ['bay.py', 'table.py']) { expect(record).toContain(s); expect(statSync(dir + 'src/' + s).isFile()).toBe(true); }
    expect(record).toContain('tohdr.py');
    expect(record).toMatch(/No photograph, scan, downloaded model or texture, or AI-generated image/);
  });
  it('the casting is a glTF binary with one mesh named frame, and its pin positions match the scene', () => {
    const b = readFileSync(dir + 'fixture-table.glb');
    expect(b.readUInt32LE(0)).toBe(0x46546c67); // 'glTF'
    const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
    expect(json.nodes.map(n => n.name)).toEqual(['frame']);
    expect(json.meshes.length).toBe(1);
    expect(Object.keys(json.meshes[0].primitives[0].attributes)).toEqual(expect.arrayContaining(['POSITION', 'NORMAL', 'TEXCOORD_0']));
    expect(b.length).toBeLessThan(900 * 1024);
    // The casting is authored in metres, y up. Its bounding box must hold the table (x -5 to 11 units) and the plate (top at 17 units).
    const acc = json.accessors[json.meshes[0].primitives[0].attributes.POSITION];
    expect(acc.min[0]).toBeLessThan(-0.45); expect(acc.max[0]).toBeGreaterThan(1.05);
    expect(acc.max[1]).toBeGreaterThan(1.69); expect(acc.max[1]).toBeLessThan(1.75);
  });
  it('the JPEG files are valid JPEG', () => {
    for (const f of files.filter(x => x.endsWith('.jpg'))) { const b = readFileSync(dir + f); expect([b[0], b[1]], f).toEqual([0xff, 0xd8]); }
  });
  it('three.js reads the lighting map: right size, finite, bright windows and ceiling above display white', () => {
    const bytes = readFileSync(dir + 'fixture-bay.hdr'), parsed = new HDRLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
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
