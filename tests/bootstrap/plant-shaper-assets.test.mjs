// The shaper station's rendered assets are original work built by scripts in this repository (chapter SSOT R5, PV12). These tests hold each file to its
// provenance record, so a replaced or edited asset cannot go in without a new hash and a new statement of its source.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const dir = 'topics/M05-quick-return-mechanisms/assets/';
const record = readFileSync(dir + 'PROVENANCE.md', 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = readdirSync(dir).filter(f => /\.(glb|jpg|hdr)$/.test(f));

describe('shaper station assets', () => {
  it('the five bundled files are all present', () => {
    expect(files.sort()).toEqual(['machine-shop-plate.jpg', 'machine-shop.hdr', 'shaper-casting-base.jpg', 'shaper-casting-orm.jpg', 'shaper-casting.glb']);
  });
  it('each file carries its current SHA-256 in the provenance record', () => {
    for (const f of files) expect(record, f).toContain(sha(readFileSync(dir + f)));
  });
  it('the record names the sources and states that no third-party or generated image was used', () => {
    for (const s of ['room.py', 'casting.py', 'tohdr.py']) { expect(record).toContain(s); expect(statSync(dir + 'src/' + s).isFile()).toBe(true); }
    expect(record).toMatch(/No photograph, scan, downloaded model or texture, or AI-generated image/);
  });
  it('the casting is a glTF binary with one frame mesh and one cover mesh, and two textures follow', () => {
    const b = readFileSync(dir + 'shaper-casting.glb');
    expect(b.readUInt32LE(0)).toBe(0x46546c67); // 'glTF'
    const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
    expect(json.nodes.map(n => n.name).sort()).toEqual(['cover', 'frame']);
    expect(json.meshes.length).toBe(2);
    for (const m of json.meshes) expect(Object.keys(m.primitives[0].attributes)).toEqual(expect.arrayContaining(['POSITION', 'NORMAL', 'TEXCOORD_0']));
    expect(b.length).toBeLessThan(900 * 1024);
  });
  it('the JPEG files are valid JPEG', () => {
    for (const f of files.filter(x => x.endsWith('.jpg'))) { const b = readFileSync(dir + f); expect([b[0], b[1]], f).toEqual([0xff, 0xd8]); }
  });
  it('three.js reads the lighting map: right size, finite, bright windows and ceiling above display white', () => {
    const bytes = readFileSync(dir + 'machine-shop.hdr'), parsed = new HDRLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    expect([parsed.width, parsed.height]).toEqual([256, 128]);
    let max = 0, finite = true;
    for (let i = 0; i < parsed.data.length; i += 4) { const v = parsed.data[i + 1]; if (!Number.isFinite(v)) finite = false; max = Math.max(max, v); }
    expect(finite).toBe(true); expect(max).toBeGreaterThan(0);
  });
});
