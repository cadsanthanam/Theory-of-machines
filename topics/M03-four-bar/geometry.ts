// Part shapes of the beam engine's moving parts, built in code from the model's lengths (chapter SSOT R3): a crank arm with its crank pin and hand knob, a connecting rod
// with two eyes, and the beam with its pivot boss, its eye at B and a counterweight on the short arm. Units: 1 unit = 100 mm in the scene.
// Parts lie along +x, centred where the scene needs them. Pure geometry builders; the scene positions and disposes them.
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, RingGeometry, Shape, Vector2 } from 'three';
import { BEAM } from './beamView';

const T = BEAM.thick, bevelOf = (depth: number) => Math.min(0.03, depth / 6);
function extrude(shape: Shape, depth: number): ExtrudeGeometry {
  const b = bevelOf(depth), g = new ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 32 });
  g.translate(0, 0, -(depth - 2 * b) / 2); // centred on z = 0
  return g;
}
const disc = (r: number, hole = 0): Shape => { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); if (hole > 0) { const h = new Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); } return s; };

/** The crank arm: a stadium from the shaft to the crank pin, `length` scene units long, with the shaft end a little fuller. */
export function armGeometry(length: number): ExtrudeGeometry {
  const r = BEAM.arm / 2, s = new Shape();
  s.moveTo(0, -r); s.lineTo(length, -r); s.absarc(length, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, r); s.absarc(0, 0, r * 1.25, Math.PI / 2, (3 * Math.PI) / 2, false);
  return extrude(s, T);
}
/** The crank's counter-disc on the shaft: a plain round hub the arm grows out of. */
export const hubGeometry = (): ExtrudeGeometry => extrude(disc(0.85), T * 1.4);
/** A shaft along z from z0 to z1 (centred on x = y = 0). */
export function shaftGeometry(z0: number, z1: number, radius: number): CylinderGeometry {
  const g = new CylinderGeometry(radius, radius, Math.max(z1 - z0, 0.01), 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2);
  return g;
}
/** The hand knob on the crank pin: a round grip on a short stem, along z from its back face at z0. */
export function knobGeometry(z0: number): LatheGeometry {
  const profile = [[0, 0], [0.14, 0], [0.14, 0.1], [0.3, 0.12], [0.34, 0.18], [0.34, 0.4], [0.29, 0.45], [0, 0.46]].map(([x, y]) => new Vector2(x, y));
  const g = new LatheGeometry(profile, 32);
  g.rotateX(Math.PI / 2); g.translate(0, 0, z0);
  return g;
}

export const ROD = { eyeR: 0.5, hole: 0.25 } as const;
/** The connecting rod: eye at x = -length/2 (crank pin A), eye at x = +length/2 (beam pin B), a tapered web between them, flat in the xy plane. */
export function rodWebGeometry(length: number): ExtrudeGeometry {
  const h = length / 2, s = new Shape();
  s.moveTo(-h, -0.3); s.lineTo(h, -0.24); s.lineTo(h, 0.24); s.lineTo(-h, 0.3);
  return extrude(s, T * 0.8);
}
export const eyeGeometry = (radius: number, hole: number): ExtrudeGeometry => extrude(disc(radius, hole), T);
/** A bushing ring that lines an eye, a little proud on both faces. */
export const bushingGeometry = (radius: number, hole: number): ExtrudeGeometry => extrude(disc(radius, hole), T + 0.06);

/** The beam: pivot D at the origin, the working arm `arm` long along +x ending at the eye for pin B, the short arm `tail` long along -x. Flat in the xy plane, thick along z. */
export function beamGeometry(arm: number, tail: number): ExtrudeGeometry {
  const h = BEAM.beamHalf, s = new Shape();
  s.moveTo(-tail, -h * 0.55); s.lineTo(0, -h * 1.35); s.lineTo(arm, -h * 0.55); s.lineTo(arm, h * 0.55); s.lineTo(0, h * 1.35); s.lineTo(-tail, h * 0.55); s.closePath();
  return extrude(s, T);
}
/** The round boss at the beam's pivot and the eye at pin B. */
export const beamBossGeometry = (): ExtrudeGeometry => extrude(disc(0.9, 0.3), T * 1.2);
export const beamEyeGeometry = (): ExtrudeGeometry => extrude(disc(0.62, 0.25), T * 1.2);
/** The counterweight on the short arm: a thick round weight. */
export const weightGeometry = (): ExtrudeGeometry => extrude(disc(BEAM.weightR), T * 2.2);

/** The path of the crank pin, shown on request: a flat arc of radius `radius` about the shaft from angle a0 to a1 (radians), or the whole ring. */
export function arcGeometry(radius: number, a0: number, a1: number): RingGeometry {
  return new RingGeometry(radius - 0.07, radius + 0.07, 160, 1, a0, a1 - a0);
}
/** A thin upright stop bar that marks where the crank pin stops, shown with the arc: a small box standing across the path. */
export const stopGeometry = (): BoxGeometry => new BoxGeometry(0.16, 0.9, 0.16);
