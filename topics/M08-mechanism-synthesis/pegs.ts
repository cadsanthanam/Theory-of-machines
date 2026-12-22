// M08 written sections: a few pure functions about pegs that the lesson asks about and model.ts does not export.
// Positions only, like the model (chapter SSOT PV14). Each function is built on model.ts where the model already has the
// geometry, so there is still one owner of the centre lines, the pivot and the miss. model.ts itself is unchanged.
// DRAFT (chapter SSOT OI-04): written for the preview lesson, checked by tests/pegs.test.ts and tests/content.test.ts against
// tests/content-reference.mjs, which uses none of this. Unit-free geometry: pass metres or millimetres, and get the same back.
import { centreLine, miss, missFormula, offLine, pivotOf, validBlade } from './model';
import type { Blade, Pt } from './model';

/** Straight distance between two points. */
export const reach = (P: Pt, X: Pt): number => Math.hypot(X[0] - P[0], X[1] - P[1]);

/** Whether a peg is on the centre line of the move `from` to `to`: equally far from both places. `tol` is a distance in the units of the points. */
export const onCentreLine = (peg: Pt, from: Pt, to: Pt, tol = 1e-9): boolean => Math.abs(offLine(centreLine(from, to), peg)) < tol;

export type Carries = 'both' | 'A' | 'B' | 'neither' | 'each';
/**
 * Which marks a peg can carry to their targets. A mark turning about a peg keeps its distance from it, so it reaches its second
 * place only from a peg on its centre line. `both` means the blade really lands: after the full turn about this peg both marks are
 * within `tol` of their targets, which only the pivot does. `each` is the one odd case: the two centre lines are the same line
 * (both marks lie on one line through the pivot) and the peg is on it but is not the pivot, so either mark alone could swing to its
 * target from this peg, each by its own angle, yet the blade as a whole cannot.
 */
export function carries(b: Blade, peg: Pt, tol = 1e-9): Carries {
  const a = onCentreLine(peg, b.A1, b.A2, tol), bb = onCentreLine(peg, b.B1, b.B2, tol);
  if (!(a && bb)) return a ? 'A' : bb ? 'B' : 'neither';
  const m = miss(b, peg);
  return Math.max(m.A, m.B) <= tol ? 'both' : 'each';
}

/** A point of the centre line of the move `from` to `to`: `t` from the middle of the move, positive to the left of the move. */
export function pegOnLine(from: Pt, to: Pt, t: number): Pt {
  const L = centreLine(from, to);
  return [L.mid[0] - t * L.n[1], L.mid[1] + t * L.n[0]];
}

/** The centre line of a move as a x + b y = c, from "as far from the first place as from the second" written with squared distances: 2(x2 - x1) x + 2(y2 - y1) y = x2^2 + y2^2 - x1^2 - y1^2. Whole-number places give whole-number coefficients. */
export function equalReachLine(from: Pt, to: Pt): { readonly a: number; readonly b: number; readonly c: number } {
  return { a: 2 * (to[0] - from[0]), b: 2 * (to[1] - from[1]), c: to[0] ** 2 + to[1] ** 2 - from[0] ** 2 - from[1] ** 2 };
}

/** How many peg positions carry the blade from position 1 to position 2: one when it turns, none when it only slides. */
export function pegCount(b: Blade): 'one' | 'none' | 'invalid' {
  return !validBlade(b) ? 'invalid' : pivotOf(b) === null ? 'none' : 'one';
}

/** Miss at each mark for each unit the peg is off the pivot, after the full turn: the model's miss for a peg one unit away. Null when there is no pivot. */
export function missRate(b: Blade): number | null {
  const C = pivotOf(b);
  return C === null ? null : missFormula(b, [C[0] + 1, C[1]]);
}
