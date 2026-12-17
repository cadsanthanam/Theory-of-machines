// Part shapes of the fixture-bay rig, built in code from the bar lengths (chapter SSOT R3): flat bars with rounded ends and pin holes,
// brass bushings, hex-head pins and a hand knob. Units: 1 unit = 100 mm. Bars lie along x, centred between their pins, flat in the xy plane,
// centred on z = 0. Pure geometry builders; the scene positions and disposes them.
import { CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, TorusGeometry, Vector2 } from 'three';
import type { BufferGeometry } from 'three';

export const BAR = { width: 0.7, thick: 0.3, hole: 0.16 } as const;

/** A flat bar of the given centre-to-centre length: a stadium with a hole at each end, bevelled, thick along z and centred on it. */
export function barGeometry(length: number): ExtrudeGeometry {
  const r = BAR.width / 2, h = length / 2, shape = new Shape();
  shape.moveTo(-h, -r); shape.lineTo(h, -r);
  shape.absarc(h, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-h, r);
  shape.absarc(-h, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  for (const x of [-h, h]) { const hole = new Path(); hole.absarc(x, 0, BAR.hole, 0, Math.PI * 2, true); shape.holes.push(hole); }
  const bevel = 0.03, g = new ExtrudeGeometry(shape, { depth: BAR.thick - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -(BAR.thick - 2 * bevel) / 2);
  return g;
}

/** A bushing: a short ring that lines a pin hole, a little proud of the bar on both faces. */
export function bushingGeometry(): ExtrudeGeometry {
  const ring = new Shape(); ring.absarc(0, 0, 0.29, 0, Math.PI * 2, false);
  const hole = new Path(); hole.absarc(0, 0, BAR.hole, 0, Math.PI * 2, true); ring.holes.push(hole);
  const depth = BAR.thick + 0.05, g = new ExtrudeGeometry(ring, { depth, bevelEnabled: false, curveSegments: 32 });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** A pin shaft along z from z0 to z1 (centred on x = y = 0). */
export function shaftGeometry(z0: number, z1: number, radius = BAR.hole - 0.005): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, Math.max(z1 - z0, 0.01), 24);
  g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
  return g;
}
/** A hex head along z, its back face at z0. */
export function headGeometry(z0: number, thick = 0.14, radius = 0.3): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, thick, 6);
  g.rotateX(Math.PI / 2); g.translate(0, 0, z0 + thick / 2);
  return g;
}
/** A spacer tube along z between two faces (a standoff that carries a bar clear of the pedestal or of the bar below it). */
export function spacerGeometry(z0: number, z1: number, radius = 0.28): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, Math.max(z1 - z0, 0.01), 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
  return g;
}
/** The hand knob: a round grip on a short stem, along z from its back face at z0. */
export function knobGeometry(z0: number): LatheGeometry {
  const profile = [[0, 0], [0.16, 0], [0.16, 0.12], [0.36, 0.14], [0.4, 0.2], [0.4, 0.46], [0.34, 0.52], [0, 0.54]].map(([x, y]) => new Vector2(x, y));
  const g = new LatheGeometry(profile, 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, z0);
  return g;
}
/** The ring that marks a pin joining three bars while Count it is open. */
export function markRingGeometry(): TorusGeometry { return new TorusGeometry(0.5, 0.05, 12, 40); }

/** Disposes every geometry of a list. */
export const disposeAll = (list: readonly BufferGeometry[]) => list.forEach(g => g.dispose());
