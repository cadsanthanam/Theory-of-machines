// Part shapes of the toggle clamp's moving parts, built in code (chapter SSOT R3): handle plates with a ribbed rubber grip, link plates, the clamp arm with its pad and spindle,
// pins with bushings, and the guide arcs drawn on request. Units: 1 unit = 100 mm in the scene (the clamp is drawn at CLAMP.k units per mm of the model, six times life size).
// Plates lie in the xy plane and are thick along z; the scene turns and places them. Every outline is given in the part's own frame, in model millimetres, and scaled here.
import { BoxGeometry, BufferGeometry, CylinderGeometry, ExtrudeGeometry, RingGeometry, Shape, SphereGeometry, TorusGeometry, Path } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CLAMP } from './clampView';
import { DIMS, MM } from './station';

const k = CLAMP.k;
const U = (mm: number) => mm * k;

/** A flat plate of the given outline (mm) with round holes (centres in mm, radius in mm), thick along z by `thickMm`, centred on z = 0, with softened edges. */
function plate(outline: Shape, holes: ReadonlyArray<readonly [number, number, number]>, thickMm: number): ExtrudeGeometry {
  for (const [hx, hy, hr] of holes) { const h = new Path(); h.absarc(U(hx), U(hy), U(hr), 0, Math.PI * 2, true); outline.holes.push(h); }
  const t = U(thickMm), b = Math.min(0.03, t / 6);
  const g = new ExtrudeGeometry(outline, { depth: t - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 28 });
  g.translate(0, 0, -(t - 2 * b) / 2);
  return g;
}
/** A stadium: a bar from (x0, 0) to (x1, 0) with half-round ends of radius r (mm), as a fresh shape (a shape is never reused: three appends to what one already holds). */
function stadium(x0: number, x1: number, r: number): Shape {
  const s = new Shape();
  s.moveTo(U(x0), U(-r)); s.lineTo(U(x1), U(-r)); s.absarc(U(x1), 0, U(r), -Math.PI / 2, Math.PI / 2, false); s.lineTo(U(x0), U(r)); s.absarc(U(x0), 0, U(r), Math.PI / 2, (3 * Math.PI) / 2, false);
  return s;
}
/** A bar between two points (mm) with half-round ends of radius r, as a polygon hull (the points need not lie on the x axis). */
function slot(p: readonly [number, number], q: readonly [number, number], r: number): Shape {
  const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), n = 18, s = new Shape(), pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const t = ang - Math.PI / 2 + (Math.PI * i) / n; pts.push([q[0] + r * Math.cos(t), q[1] + r * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = ang + Math.PI / 2 + (Math.PI * i) / n; pts.push([p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]); }
  s.moveTo(U(pts[0]![0]), U(pts[0]![1])); for (const pt of pts.slice(1)) s.lineTo(U(pt[0]), U(pt[1])); s.closePath();
  return s;
}
const cylZ = (rMm: number, lenMm: number, seg = 28) => { const g = new CylinderGeometry(U(rMm), U(rMm), U(lenMm), seg); g.rotateX(Math.PI / 2); return g; };

// ---- the handle: its frame has the crank pin B at (a, 0) and the pivot A at the origin; the grip points along -x ----
export const HANDLE = { plateTo: -56, gripTo: -112, gripR: 7.6, plateR: 8.5 } as const;
/** One handle plate: pivot hole at A (origin) and pin hole at B (a, 0), running back along -x to the yoke. */
export const handlePlate = (): ExtrudeGeometry => plate(stadium(HANDLE.plateTo, DIMS.a * MM, HANDLE.plateR), [[0, 0, 4.1], [DIMS.a * MM, 0, 4.1]], CLAMP.layers.handle[1] - CLAMP.layers.handle[0]);
/** The yoke that joins the two plates, and the rubber grip with ribs, both along -x. */
export const yokeGeometry = (): BoxGeometry => new BoxGeometry(U(9), U(HANDLE.plateR * 2 - 1), U(2 * CLAMP.layers.handle[1]));
export function gripGeometry(): ReturnType<typeof mergeGeometries> {
  const len = HANDLE.plateTo - HANDLE.gripTo - 6, tube = new CylinderGeometry(U(HANDLE.gripR), U(HANDLE.gripR), U(len), 32); tube.rotateZ(Math.PI / 2); tube.translate(U(HANDLE.plateTo - 6 - len / 2), 0, 0);
  const cap = new SphereGeometry(U(HANDLE.gripR), 24, 12); cap.translate(U(HANDLE.gripTo), 0, 0);
  const parts: BufferGeometry[] = [tube, cap];
  for (let i = 0; i < 6; i++) { const rib = new TorusGeometry(U(HANDLE.gripR + 0.7), U(0.9), 8, 32); rib.rotateY(Math.PI / 2); rib.translate(U(HANDLE.plateTo - 12 - i * 7.5), 0, 0); parts.push(rib); }
  return mergeGeometries(parts, false)!;
}

// ---- the link: its frame has B at the origin and C at (b, 0) ----
export const linkPlate = (): ExtrudeGeometry => plate(stadium(0, DIMS.b * MM, 7), [[0, 0, 4.1], [DIMS.b * MM, 0, 4.1]], CLAMP.layers.link[1] - CLAMP.layers.link[0]);

// ---- the arm: its frame has D at the origin and the jaw along +x; the link pin C is at (cx, cy) ----
const C = DIMS.c;
/** The arm: a flat bar out to the jaw, a hub around the pivot D and an ear that reaches the link pin C. One merged geometry. */
export function armGeometry(): ReturnType<typeof mergeGeometries> {
  const t = CLAMP.layers.arm[1] * 2, jaw = DIMS.jaw * MM;
  const bar = plate(stadium(0, jaw + 7, 8.2), [[jaw, 0, 5]], t);        // the long bar with a hole for the spindle
  const ear = plate(slot([0, 0], [C[0] * MM, C[1] * MM], 10), [[C[0] * MM, C[1] * MM, 4.1]], t);
  const hub = plate((() => { const s = new Shape(); s.absarc(0, 0, U(14), 0, Math.PI * 2, false); return s; })(), [[0, 0, 4.1]], t);
  return mergeGeometries([bar, ear, hub], false)!;
}
/** The spindle: a rod across the arm at the jaw, from above the arm down to the pad, plus a hex lock nut and the pad. Frame as the arm. */
export const spindleGeometry = (): CylinderGeometry => new CylinderGeometry(U(4.2), U(4.2), U(CLAMP.spindle + 20), 20);
export const nutGeometry = (): CylinderGeometry => new CylinderGeometry(U(8.2), U(8.2), U(6.5), 6);
export const padGeometry = (): CylinderGeometry => new CylinderGeometry(U(CLAMP.padR), U(CLAMP.padR * 0.92), U(7), 36);

// ---- pins and bushings ----
export const pinGeometry = (lengthMm: number): CylinderGeometry => cylZ(3.5, lengthMm, 20);
export const pinHeadGeometry = (): CylinderGeometry => cylZ(5.4, 2.4, 24);
export const bushingGeometry = (lengthMm: number): CylinderGeometry => cylZ(5.8, lengthMm, 24);

// ---- shown on request: guide arcs and the line of the links ----
/** A flat ring segment about the origin between radii r0 and r1 (mm), covering the SHORT way from angle a0 to a1 (radians from +x). The angles may come from atan2 on either side of its branch cut
 * (for example 10 deg and 360 deg), so the difference is wrapped into (-pi, pi] first: that arc is 10 deg, not 350 (Codex P2 on PR 58). */
export const arcGeometry = (r0: number, r1: number, a0: number, a1: number): RingGeometry => {
  const d = a1 - a0, wrapped = d - 2 * Math.PI * Math.floor((d + Math.PI) / (2 * Math.PI)); // in [-pi, pi)
  const start = wrapped >= 0 ? a0 : a0 + wrapped, len = Math.max(Math.abs(wrapped), 1e-3);
  return new RingGeometry(U(r0), U(r1), 48, 1, start, len);
};
export const dotGeometry = (rMm = 4.2): SphereGeometry => new SphereGeometry(U(rMm), 20, 14);
export const stripGeometry = (lengthMm: number, widthMm = 1.1): BoxGeometry => new BoxGeometry(U(lengthMm), U(widthMm), U(widthMm));
