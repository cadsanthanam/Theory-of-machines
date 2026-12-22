// Part shapes of the engine's moving parts, built in code from the model's lengths (chapter SSOT R3): a spoked flywheel with its crank arm, a crank pin with
// a hand knob, a connecting rod with a big end and a small end, and a piston cut away like the cylinder. Units: 1 unit = 100 mm in the scene.
// Parts lie along +x (rod, arm) or around the x axis (piston), centred where the scene needs them. Pure geometry builders; the scene positions and disposes them.
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, PlaneGeometry, Shape, Vector2 } from 'three';
import { ENGINE } from './engineView';

const T = ENGINE.thick, bevelOf = (depth: number) => Math.min(0.03, depth / 6);
function extrude(shape: Shape, depth: number): ExtrudeGeometry {
  const b = bevelOf(depth), g = new ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 32 });
  g.translate(0, 0, -(depth - 2 * b) / 2); // centred on z = 0
  return g;
}
const disc = (r: number, hole = 0): Shape => { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); if (hole > 0) { const h = new Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; };

/** The flywheel's rim: a flat ring, thick along z, centred on the crank pivot. */
export const rimGeometry = (): ExtrudeGeometry => extrude(disc(ENGINE.flywheel, ENGINE.flywheel - 0.45), T);
/** One spoke: a bar from the hub to the rim along +x. */
export const spokeGeometry = (): BoxGeometry => { const g = new BoxGeometry(ENGINE.flywheel - 0.5, 0.42, T * 0.8); g.translate((ENGINE.flywheel - 0.5) / 2 + 0.3, 0, 0); return g; };
/** The hub: a short drum on the crank shaft. */
export function hubGeometry(): CylinderGeometry { const g = new CylinderGeometry(0.75, 0.75, T * 1.5, 40); g.rotateX(Math.PI / 2); return g; }
/** The crank arm: a stadium from the pivot to the crank pin, `length` scene units long, with a hole at the pin end. */
export function armGeometry(length: number): ExtrudeGeometry {
  const r = ENGINE.arm / 2, s = new Shape();
  s.moveTo(0, -r); s.lineTo(length, -r); s.absarc(length, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, r); s.absarc(0, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  return extrude(s, T);
}
/** A shaft along z from z0 to z1 (centred on x = y = 0). */
export function shaftGeometry(z0: number, z1: number, radius: number): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, Math.max(z1 - z0, 0.01), 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
  return g;
}
/** The hand knob on the crank pin: a round grip on a short stem, along z from its back face at z0 (the same grip as the fixture bay's hand pins). */
export function knobGeometry(z0: number): LatheGeometry {
  const profile = [[0, 0], [0.16, 0], [0.16, 0.12], [0.36, 0.14], [0.4, 0.2], [0.4, 0.46], [0.34, 0.52], [0, 0.54]].map(([x, y]) => new Vector2(x, y));
  const g = new LatheGeometry(profile, 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, z0);
  return g;
}

export const ROD = { bigR: 0.62, bigHole: 0.34, smallR: 0.42, smallHole: 0.2 } as const;
/** The connecting rod: big end at x = -length/2 (crank pin), small end at x = +length/2 (piston pin), a tapered beam between them, flat in the xy plane. */
export function rodBeamGeometry(length: number): ExtrudeGeometry {
  const h = length / 2, s = new Shape();
  s.moveTo(-h, -0.4); s.lineTo(h, -0.26); s.lineTo(h, 0.26); s.lineTo(-h, 0.4);
  return extrude(s, T * 0.8);
}
export const rodEndGeometry = (radius: number, hole: number): ExtrudeGeometry => extrude(disc(radius, hole), T);
/** A bushing ring that lines a rod eye, a little proud of the rod on both faces. */
export function bushingGeometry(radius: number, hole: number): ExtrudeGeometry { return extrude(disc(radius, hole), T + 0.06); }

/** The back half of a ring (z < 0 when placed), `length` along +x from x0, a piston half shell. Local shape in (u, v), extruded along local z, then turned so z runs along x and +u runs to -z. */
export function halfRingGeometry(outer: number, inner: number, length: number, x0: number): ExtrudeGeometry {
  const s = new Shape(), n = 24;
  for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (Math.PI * k) / n; s[k === 0 ? 'moveTo' : 'lineTo'](outer * Math.cos(a), outer * Math.sin(a)); }
  if (inner > 0) for (let k = n; k >= 0; k--) { const a = -Math.PI / 2 + (Math.PI * k) / n; s.lineTo(inner * Math.cos(a), inner * Math.sin(a)); }
  const g = new ExtrudeGeometry(s, { depth: length, bevelEnabled: false, curveSegments: 1 });
  g.rotateY(Math.PI / 2); g.translate(x0, 0, 0);
  return g;
}
/** The piston: skirt (a half ring behind the pin), crown (a half disc ahead of it), three grooves and the pin, as separate pieces sharing one frame with the pin at the origin. */
export function pistonParts() {
  const { crown, skirt, pistonR } = ENGINE, crownThick = 0.7;
  const pin = shaftGeometry(-0.85, 0.3, 0.2);
  // The cut faces: thin planes on the cutting plane z = 0, painted the cutaway colour like the cylinder's.
  const wall = (w: number, h: number, x: number, y: number) => { const g = new PlaneGeometry(w, h); g.translate(x, y, 0.004); return g; };
  return {
    skirt: halfRingGeometry(pistonR, pistonR - 0.23, crown - crownThick + skirt, -skirt),
    crown: halfRingGeometry(pistonR, 0, crownThick, crown - crownThick),
    rings: [0.12, 0.3, 0.48].map(o => halfRingGeometry(pistonR + 0.035, pistonR - 0.02, 0.09, crown - crownThick + o)),
    pin,
    cut: [wall(crown - crownThick + skirt, 0.23, (crown - crownThick - skirt) / 2, pistonR - 0.115), wall(crown - crownThick + skirt, 0.23, (crown - crownThick - skirt) / 2, -pistonR + 0.115), wall(crownThick, pistonR * 2, crown - crownThick / 2, 0)],
  };
}
/** The marker that stands at a dead centre while the stroke is shown: a thin upright bar. */
export const markGeometry = (): BoxGeometry => new BoxGeometry(0.08, 3.6, 0.08);
/** The stroke gauge: a flat bar between the two dead centres, `length` long. */
export const gaugeGeometry = (length: number): BoxGeometry => new BoxGeometry(length, 0.16, 0.16);
/** A tick on the stroke gauge: a short upright bar, for the piston pin at one step of crank angle. */
export const tickGeometry = (): BoxGeometry => new BoxGeometry(0.05, 0.5, 0.05);
