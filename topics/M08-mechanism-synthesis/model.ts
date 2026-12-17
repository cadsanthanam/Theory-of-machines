// M08 model: two-position guidance of a rigid blade by one pivot, SI units (metres, radians). Positions only: no time, no forces (chapter SSOT PV14).
// A rigid blade carries two marks A and B. It must go from position 1 (A1, B1) to position 2 (A2, B2). A pivot P turns it there only if P is as far from A1 as from A2
// (P is on the perpendicular bisector, the "centre line", of A1A2) and as far from B1 as from B2. Two such lines cross in one point unless they are parallel.
// Draft model written for the Plant visit station 8 from standard kinematics, tested against an independent exact (rational) calculation (tests/reference.json).
// The cases and every dimension except the first are PROPOSALS (chapter SSOT OI-04, OI-06): not faculty-approved.
export type Pt = readonly [number, number];
/** The two set positions of the blade: marks A and B at position 1 and position 2. */
export interface Blade { readonly A1: Pt; readonly B1: Pt; readonly A2: Pt; readonly B2: Pt }
const TOL = 1e-9;
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const len = (p: Pt) => Math.hypot(p[0], p[1]);

/** A rigid blade keeps the distance between its marks: the two set positions must show the same distance AB, and A must really move. */
export function validBlade(b: Blade): boolean {
  const all = [...b.A1, ...b.B1, ...b.A2, ...b.B2].every(Number.isFinite);
  if (!all) return false;
  const l1 = len(sub(b.B1, b.A1)), l2 = len(sub(b.B2, b.A2));
  return l1 > TOL && Math.abs(l1 - l2) < 1e-9 * Math.max(1, l1) && len(sub(b.A2, b.A1)) > TOL && len(sub(b.B2, b.B1)) > TOL;
}
/** The turn from the blade's direction at position 1 to its direction at position 2, counter-clockwise, in (-pi, pi]. */
export function turnAngle(b: Blade): number {
  const d1 = sub(b.B1, b.A1), d2 = sub(b.B2, b.A2);
  return Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]);
}
/** The centre line of a move P to Q: all points equally far from P and Q. Described by a point on it (the midpoint) and the unit direction n from P toward Q. */
export interface CentreLine { readonly mid: Pt; readonly n: Pt }
export function centreLine(P: Pt, Q: Pt): CentreLine {
  const d = sub(Q, P), l = len(d);
  return { mid: [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], n: [d[0] / l, d[1] / l] };
}
/** Signed distance of X from the centre line (zero on it): n . (X - mid). */
export const offLine = (L: CentreLine, X: Pt): number => L.n[0] * (X[0] - L.mid[0]) + L.n[1] * (X[1] - L.mid[1]);
/** Where the two centre lines cross: the one pivot. Null when the blade is invalid or it only slides (no turn, so no pivot at a finite distance). Coincident centre lines (both marks on one line through the pivot) are solved from the turn. */
export function pivotOf(b: Blade): Pt | null {
  if (!validBlade(b)) return null;
  const La = centreLine(b.A1, b.A2), Lb = centreLine(b.B1, b.B2);
  const ca = La.n[0] * La.mid[0] + La.n[1] * La.mid[1], cb = Lb.n[0] * Lb.mid[0] + Lb.n[1] * Lb.mid[1];
  const det = La.n[0] * Lb.n[1] - La.n[1] * Lb.n[0];
  if (Math.abs(det) < 1e-12) {
    // Parallel centre lines: either a pure slide (no turn, no pivot) or the two lines coincide because both marks lie on one line through the pivot.
    // A real turn then still has one pivot: from A2 = P + e^(i theta)(A1 - P), P = (A2 - e^(i theta) A1) / (1 - e^(i theta)).
    const th = turnAngle(b), c = Math.cos(th), s = Math.sin(th), dr = 1 - c, di = -s, den = dr * dr + di * di;
    if (Math.sqrt(den) < 1e-9) return null;
    const nr = b.A2[0] - (c * b.A1[0] - s * b.A1[1]), ni = b.A2[1] - (s * b.A1[0] + c * b.A1[1]);
    return [(nr * dr + ni * di) / den, (ni * dr - nr * di) / den];
  }
  return [(ca * Lb.n[1] - La.n[1] * cb) / det, (La.n[0] * cb - ca * Lb.n[0]) / det];
}
/** A point X carried round pivot P through psi radians counter-clockwise. */
export function rotateAbout(P: Pt, X: Pt, psi: number): Pt {
  const c = Math.cos(psi), s = Math.sin(psi), dx = X[0] - P[0], dy = X[1] - P[1];
  return [P[0] + c * dx - s * dy, P[1] + s * dx + c * dy];
}
/** Where the marks are when the blade, carried on a peg at P, has turned psi radians. */
export const landing = (b: Blade, P: Pt, psi: number): { A: Pt; B: Pt } => ({ A: rotateAbout(P, b.A1, psi), B: rotateAbout(P, b.B1, psi) });
/** After the full turn the blade points the right way. How far each mark lands from its target mark (m). */
export function miss(b: Blade, P: Pt): { A: number; B: number } {
  const L = landing(b, P, turnAngle(b));
  return { A: len(sub(L.A, b.A2)), B: len(sub(L.B, b.B2)) };
}
/** After the full turn every mark misses by the same distance, 2 sin(theta/2) times the peg's distance from the true pivot. */
export function missFormula(b: Blade, P: Pt): number | null {
  const C = pivotOf(b);
  return C === null ? null : 2 * Math.abs(Math.sin(turnAngle(b) / 2)) * len(sub(P, C));
}
