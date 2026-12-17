// Part shapes of the wiper design station's moving parts, built in code (chapter SSOT R3): the blade (an aluminium holder with a rubber strip), the arm, the peg, the marks, outlines,
// rings and the lines drawn on request. Units: 1 unit = 100 mm in the scene (the board is drawn at BOARD.k units per drawing millimetre, six times life size).
// Everything lies in the board's own frame: x right, y up the board, z off the paper; the scene turns and places the board. Sizes are given in drawing mm and scaled here.
import { BoxGeometry, BufferGeometry, CylinderGeometry, RingGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOARD } from './pivotView';

const k = BOARD.k;
const U = (mm: number) => mm * k;
/** Where the blade's holder runs: from this far before mark A to this far past mark B (mm). */
export const BLADE = { before: 4, past: 4, width: 4, holderH: 2.6, rubberH: 1.6 } as const;

/** A box of the given size (mm) whose lower face stands at height h0 (mm) and whose x range runs from x0 to x1, centred across. */
const slab = (x0: number, x1: number, w: number, h0: number, h1: number): BoxGeometry => {
  const g = new BoxGeometry(U(x1 - x0), U(w), U(h1 - h0)); g.translate(U((x0 + x1) / 2), 0, U((h0 + h1) / 2)); return g;
};
/** The blade seen along its length from mark A (origin) to mark B at (len, 0): holder on top, rubber under it. Two meshes so each takes its own material. */
export const bladeGeometry = (len: number): { holder: BoxGeometry; rubber: BoxGeometry } => ({
  holder: slab(-BLADE.before, len + BLADE.past, BLADE.width, BLADE.rubberH, BLADE.rubberH + BLADE.holderH),
  rubber: slab(-BLADE.before + 1, len + BLADE.past - 1, BLADE.width * 0.5, 0.2, BLADE.rubberH),
});
/** A bar of unit length along +x (scaled to length in scene units by the mesh), `w` mm wide and `t` mm thick, its lower face at height h0 mm. */
export const barGeometry = (w: number, t: number, h0: number): BoxGeometry => { const g = new BoxGeometry(1, U(w), U(t)); g.translate(0.5, 0, U(h0 + t / 2)); return g; };
/** The wiper arm: a unit bar, 3.2 mm wide, 1.8 mm thick, on top of the blade's holder. */
export const armGeometry = (): BoxGeometry => barGeometry(3.2, 1.8, BLADE.rubberH + BLADE.holderH);
/** A flat disc at height h0, radius r (mm): a mark. */
export const markGeometry = (r: number, h0: number): CylinderGeometry => { const g = new CylinderGeometry(U(r), U(r), U(0.8), 28); g.rotateX(Math.PI / 2); g.translate(0, 0, U(h0 + 0.4)); return g; };
/** The peg: a round pin standing on the paper with a flat head above the arm, and a ring at its foot. Brass. */
export const pegGeometry = (): { pin: CylinderGeometry; head: CylinderGeometry } => {
  const pin = new CylinderGeometry(U(2.6), U(2.6), U(9), 24); pin.rotateX(Math.PI / 2); pin.translate(0, 0, U(4.5));
  const head = new CylinderGeometry(U(4.6), U(4.2), U(1.8), 28); head.rotateX(Math.PI / 2); head.translate(0, 0, U(9.9));
  return { pin, head };
};
/** The outline of the blade's holder as four thin strips, in the blade's frame (mark A at the origin, mark B at (len, 0)), at height h0 mm. `t` is the strip width in mm. */
export function outlineGeometry(len: number, t: number, h0: number): BufferGeometry {
  const x0 = -BLADE.before - 0.4, x1 = len + BLADE.past + 0.4, hw = BLADE.width / 2 + 0.4, th = 0.5;
  const side = (y: number) => { const g = new BoxGeometry(U(x1 - x0), U(t), U(th)); g.translate(U((x0 + x1) / 2), U(y), U(h0 + th / 2)); return g; };
  const end = (x: number) => { const g = new BoxGeometry(U(t), U(2 * hw), U(th)); g.translate(U(x), 0, U(h0 + th / 2)); return g; };
  return mergeGeometries([side(hw), side(-hw), end(x0), end(x1)], false)!;
}
/** A flat ring about the origin between radii r0 and r1 (mm), at height h0 mm: the target rings. */
export const ringGeometry = (r0: number, r1: number, h0: number): RingGeometry => { const g = new RingGeometry(U(r0), U(r1), 40, 1); g.translate(0, 0, U(h0)); return g; };
export const dotGeometry = (rMm = 3): SphereGeometry => new SphereGeometry(U(rMm), 20, 14);

/** The squared paper: lines every 10 mm, heavier every 50 mm, and the two axes through the drawing origin. Returned as three geometries so each takes its own colour. */
export function gridGeometry(): { minor: BufferGeometry; major: BufferGeometry; axes: BufferGeometry } {
  const [x0, x1] = BOARD.paper.x, [y0, y1] = BOARD.paper.y, h = 0.1;
  const vline = (x: number, w: number) => { const g = new BoxGeometry(U(w), U(y1 - y0), U(0.2)); g.translate(U(x), U((y0 + y1) / 2), U(h)); return g; };
  const hline = (y: number, w: number) => { const g = new BoxGeometry(U(x1 - x0), U(w), U(0.2)); g.translate(U((x0 + x1) / 2), U(y), U(h)); return g; };
  const minor: BufferGeometry[] = [], major: BufferGeometry[] = [];
  for (let x = Math.ceil(x0 / 10) * 10; x <= x1; x += 10) if (x !== 0) (x % 50 === 0 ? major : minor).push(vline(x, x % 50 === 0 ? 0.5 : 0.25));
  for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) if (y !== 0) (y % 50 === 0 ? major : minor).push(hline(y, y % 50 === 0 ? 0.5 : 0.25));
  return { minor: mergeGeometries(minor, false)!, major: mergeGeometries(major, false)!, axes: mergeGeometries([vline(0, 0.7), hline(0, 0.7)], false)! };
}
