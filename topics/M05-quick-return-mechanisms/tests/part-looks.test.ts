import { describe, expect, it } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { applyPartLooks, resetLook } from '../plantPicking';
import type { PartId } from '../parts';

// A part with one mesh, tagged the way <Part> tags its group.
function part(id: PartId) {
  const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  const group = new Group(); group.userData.part = id; group.add(mesh);
  return { group, material: mesh.material as MeshStandardMaterial };
}

describe('part display state', () => {
  it('reaches a part wrapped in an untagged group (the mechanism offset) as well as a direct child', () => {
    const root = new Group(), wrapper = new Group(); // the wrapper carries no part tag
    const frame = part('frame'), crank = part('crank'), ram = part('ram');
    root.add(frame.group, wrapper); wrapper.add(crank.group, ram.group);
    applyPartLooks(root, 'crank', null, false);
    expect(crank.material.emissiveIntensity).toBeGreaterThan(0);   // selected: highlighted
    expect(crank.material.opacity).toBe(1);
    expect(ram.material.opacity).toBeCloseTo(0.4, 6);              // not selected: faded, even though it is nested
    expect(ram.material.transparent).toBe(true);
    expect(frame.material.opacity).toBeCloseTo(0.4, 6);
  });
});

describe('replacing a material', () => {
  it('draws the selection again on the new material once the cached state is reset', () => {
    const { group, material } = part('frame');
    const mesh = group.children[0] as Mesh;
    applyPartLooks(group, 'frame', null, false);
    expect(material.emissiveIntensity).toBeGreaterThan(0);
    const next = new MeshStandardMaterial(); mesh.material = next;       // e.g. the quality rung changed and the casting got a new material
    applyPartLooks(group, 'frame', null, false);
    expect(next.emissiveIntensity).toBe(1);                             // skipped: the cache still says "drawn" (the bug)
    resetLook(group);
    applyPartLooks(group, 'frame', null, false);
    expect(next.emissiveIntensity).toBeGreaterThan(0);
  });
});
