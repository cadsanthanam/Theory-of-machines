import { describe, expect, it } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { applyPartLooks } from '../plantPicking';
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
