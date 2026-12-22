// M07 reading models: Watt's straight-line linkage and the ideal steering condition. Pure functions, no React and no DOM.
// They are NOT part of the Experiment or the Plant station and nothing here is marked: they draw the two figures and supply the
// few numbers of the reading text "Two more special linkages" (lesson.ts). The toggle clamp, which is marked, is in model.ts.
// Lengths are in any one unit (the lesson uses millimetres for Watt and metres for steering); angles are in degrees.
// DRAFT written without an approved source (chapter SSOT OI-04); every size used with these functions is a proposal (OI-06).
// tests/content.test.ts checks them against tests/content-reference.mjs, which reaches the same values by another route.
export type Pt = readonly [number, number];
const DEG = Math.PI / 180;

/** Watt's linkage: two equal bars and the short link that joins their free ends. */
export interface WattDims { readonly bar: number; readonly link: number }
export interface WattPose {
  /** Free end of the left bar, free end of the right bar, and the tracing point P at the middle of the short link. */
  readonly A: Pt; readonly B: Pt; readonly P: Pt;
  /** How far P has moved up the upright line through its middle position (negative below it). */
  readonly along: number;
  /** How far P is to the right of that line (negative to the left). Zero would be a perfect straight line. */
  readonly stray: number;
}
/** The two fixed pivots: O for the left bar at the origin, Q for the right bar. */
export const wattPivots = (d: WattDims): { O: Pt; Q: Pt } => ({ O: [0, 0], Q: [2 * d.bar, -d.link] });
/**
 * One pose. Frame: x right, y up. The left bar OA turns about O = (0, 0); the right bar QB, of the same length, turns about
 * Q = (2 bar, -link). In the middle position (q = 0) both bars are level and the short link is upright: A = (bar, 0), B = (bar, -link).
 * q is the angle of the left bar above level. B is where the circle about A (radius link) crosses the circle about Q (radius bar),
 * on the side that has B straight below A at q = 0. Returns null where the linkage cannot be assembled or the input is not valid.
 */
export function wattAt(d: WattDims, qDeg: number): WattPose | null {
  if (![d.bar, d.link, qDeg].every(Number.isFinite) || d.bar <= 0 || d.link <= 0) return null;
  const q = qDeg * DEG, A: Pt = [d.bar * Math.cos(q), d.bar * Math.sin(q)], { Q } = wattPivots(d);
  const dx = Q[0] - A[0], dy = Q[1] - A[1], dist = Math.hypot(dx, dy);
  if (dist < 1e-12) return null;
  const along = (d.link * d.link - d.bar * d.bar + dist * dist) / (2 * dist), h2 = d.link * d.link - along * along;
  if (h2 < 0) return null;
  const h = Math.sqrt(h2), B: Pt = [A[0] + (along * dx + h * dy) / dist, A[1] + (along * dy - h * dx) / dist];
  const P: Pt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return { A, B, P, along: P[1] + d.link / 2, stray: P[0] - d.bar };
}

export interface Steering {
  /** The angle the outer front wheel needs, in degrees, so that the lines of all the wheel axles meet at one point. */
  readonly outer: number;
  /** Distance from the inner front pivot's place on the rear-axle line to that meeting point (the turn centre), in the unit of the inputs. */
  readonly centre: number;
}
/**
 * Ideal steering (the Ackermann condition): cot(outer) - cot(inner) = pivots / wheelbase.
 * pivots: the distance between the two front-wheel pivots; wheelbase: front axle to rear axle; inner: the inner front wheel's steering angle in degrees.
 * Whether a course uses the pivot distance or the wheel track here is an open faculty item (audit A-18); this function takes whichever length it is given.
 */
export function steerFor(pivots: number, wheelbase: number, innerDeg: number): Steering | null {
  if (![pivots, wheelbase, innerDeg].every(Number.isFinite) || pivots <= 0 || wheelbase <= 0 || innerDeg <= 0 || innerDeg >= 90) return null;
  const cotInner = 1 / Math.tan(innerDeg * DEG);
  return { outer: Math.atan(1 / (cotInner + pivots / wheelbase)) / DEG, centre: wheelbase * cotInner };
}
