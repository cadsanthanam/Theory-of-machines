// K04 instantaneous-centre layer (topic SSOT 2.1, 2.3, 2.4): closed form, intersection of two lines. Positions come from M03 (four-bar), M04
// (slider-crank) and M07 (toggle clamp); nothing is stepped or searched. Frames as the owner models (KV6): the four-bar has O2 at the origin and O4 at (g, 0); the
// slider-crank has the crank shaft at the origin and the stroke along x. Lengths in mm, speeds in m/s, angular speeds in rad/s.
import { queryAt as queryFourBar } from '../M03-four-bar/model';
import { queryAt as querySlider } from '../M04-single-slider-crank-inversions/model';
import { toggleAt } from '../M07-special-linkages/model';
import type { ToggleDims } from '../M07-special-linkages/model';

export type Vec = readonly [number, number];
export type CentreStatus = 'singular' | 'valid' | 'at-infinity' | 'infeasible' | 'invalid-input';
/** Below this relative size of the cross product the coupler and the rocker are taken as one line (KV9): the same threshold as the four-bar velocity layer, held here
 * because K04 consumes K01 in tests only (topic SSOT 2.1). */
export const SINGULAR_RELATIVE = 1e-6;

const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
const cross = (p: Vec, q: Vec): number => p[0] * q[1] - p[1] * q[0];
/** Intersection of the line through p along d with the line through q along e, or null when they are parallel (within 1e-9 of unit directions). */
export function meet(p: Vec, d: Vec, q: Vec, e: Vec): Vec | null {
  const nd = Math.hypot(d[0], d[1]), ne = Math.hypot(e[0], e[1]), den = cross(d, e);
  if (!(nd > 0) || !(ne > 0) || Math.abs(den) <= 1e-9 * nd * ne) return null;
  const s = cross(sub(q, p), e) / den;
  return [p[0] + s * d[0], p[1] + s * d[1]];
}

/** Number of centres of a mechanism of n links: n (n - 1) / 2. */
export const centreCount = (n: number): number => { if (!Number.isInteger(n) || n < 2) throw new RangeError('a mechanism has at least two links'); return (n * (n - 1)) / 2; };

/* ---------- wheel (activity 1): rolling without slip; the contact point is the instantaneous centre ---------- */
export interface WheelPoint { readonly distance: number; readonly speed: number }
export interface Wheel { readonly omega: number; readonly centre: number; readonly side: WheelPoint; readonly top: WheelPoint; readonly contact: WheelPoint }
/** Wheel of radius R (m) whose centre moves at vc (m/s): turning speed vc / R; each point's speed is that times its distance from the contact point. */
export function wheelAt(R: number, vc: number): Wheel | null {
  if (!(R > 0 && vc > 0) || !Number.isFinite(vc / R) || !Number.isFinite(2 * R) || !Number.isFinite(2 * vc)) return null;
  const omega = Math.abs(vc) / R, d = (p: Vec) => Math.hypot(p[0], p[1]);
  const mk = (rel: Vec): WheelPoint => ({ distance: d(rel), speed: omega * d(rel) });
  return { omega, centre: omega * R, contact: mk([0, 0]), side: mk([R, R]), top: mk([0, 2 * R]) };
}
/** Velocity (m/s, y up) of the point at the offset rel (m) from the contact point, for a wheel rolling to the right: omega is clockwise, v = omega x rel. */
export function wheelVelocity(R: number, vc: number, rel: Vec): Vec {
  if (!wheelAt(R, vc) || !rel.every(Number.isFinite)) throw new RangeError('Use a positive radius and rightward speed with a finite point.');
  const w = -vc / R;
  return [-w * rel[1], w * rel[0]];
 }

/* ---------- slider-crank (activity 2) ---------- */
export interface EngineCentres {
  readonly status: CentreStatus;
  /** Positions in mm from the crank shaft (y up). */
  readonly A?: Vec; readonly B?: Vec;
  /** Centre I13 of the rod (crossing of the line through A at right angles to v_A and the line through B at right angles to v_B); absent when at infinity. */
  readonly I13?: Vec; readonly distA?: number;
  /** Rod turning speed from the centre, rad/s (magnitude); 0 when the centre is at infinity. */
  readonly omega3?: number;
  /** Centre I24 on the line through the crank shaft at right angles to the stroke: its height in mm, signed (positive above the stroke line). The piston speed it gives, m/s:
   * a size, never negative (|omega| times the distance of I24 from the crank shaft). The signed piston velocity is engineVelocities(...).vB[0]. */
  readonly I24y?: number; readonly pistonSpeed?: number;
  readonly message?: string;
}
export function engineCentres(rMm: number, lMm: number, theta: number, omega: number): EngineCentres {
  if (!Number.isFinite(omega) || omega === 0 || Math.abs(omega) > 1000) return { status: 'invalid-input', message: 'The crank speed must be a steady non-zero value of at most 1000 rad/s.' };
  if (!(lMm > rMm)) return { status: 'invalid-input', message: 'This topic offers a rod longer than the crank.' };
  const q = querySlider({ r: rMm / 1000, l: lMm / 1000, e: 0, branch: 1 }, theta);
  if (q.status === 'invalid-input') return { status: 'invalid-input', message: 'Crank from 20 to 120 mm, rod from 40 to 300 mm.' };
  if (q.status !== 'valid' || !q.A || !q.B) return { status: 'infeasible' };
  const A: Vec = [q.A[0] * 1000, q.A[1] * 1000], B: Vec = [q.B[0] * 1000, q.B[1] * 1000];
  // v_A is at right angles to the crank, so the line through A at right angles to v_A is the line O-A; v_B is along the stroke, so the line through B at right angles to it is vertical.
  const I = meet(A, A, B, [0, 1]);
  const I24y = (A[1] * B[0]) / (B[0] - A[0]), vA = (rMm / 1000) * Math.abs(omega);
  const base = { A, B, I24y, pistonSpeed: Math.abs(omega) * Math.abs(I24y / 1000) };
  if (!I) return { status: 'at-infinity', ...base, omega3: 0 };
  const distA = Math.hypot(I[0] - A[0], I[1] - A[1]);
  return { status: 'valid', ...base, I13: I, distA, omega3: vA / (distA / 1000) };
}

/** The two velocities the centres give for the engine (m/s), for crank speed omega (rad/s). The pin turns about the crank shaft: v_A = omega k x OA. The piston moves
 * with the point of the crank at I24: v_B = omega k x (0, I24y), along the stroke. Null where the centres are not found.
 * Signs (KV6): x along the stroke away from the crank shaft, y up, omega anticlockwise positive. So vB[0] is negative while the piston moves toward the crank shaft
 * (crank angle 0 to 180 degrees for a positive omega) and vB[1] is 0. Pass the signed omega: engineCentres uses only its size, so the sense of the turn enters here. */
export function engineVelocities(c: EngineCentres, omega: number): { readonly vA: Vec; readonly vB: Vec } | null {
  if ((c.status !== 'valid' && c.status !== 'at-infinity') || !c.A || c.I24y === undefined) return null;
  return { vA: [(-omega * c.A[1]) / 1000, (omega * c.A[0]) / 1000], vB: [(-omega * c.I24y) / 1000, 0] };
}

/* ---------- four-bar (activity 3) ---------- */
export interface FourBarCentres {
  readonly status: CentreStatus;
  readonly A?: Vec; readonly B?: Vec;
  /** Centre I24 on the frame line (x, mm from O2); absent when the rod's line is parallel to the frame line. */
  readonly I24?: number;
  /** Distances from I24 to O2 and to O4 (mm), the ratio omega4 / omega2 in size, and whether the two turn the same way. */
  readonly d12?: number; readonly d14?: number; readonly ratio?: number; readonly sameSense?: boolean;
  /** Centre I13 of the coupler (mm) and its turning speed (rad/s) at the declared crank speed. */
  readonly I13?: Vec; readonly omega3?: number; readonly omega4?: number;
  readonly message?: string;
}
export function fourBarCentres(lengthsMm: readonly [number, number, number, number], theta: number, omega2: number): FourBarCentres {
  if (!Number.isFinite(omega2) || omega2 === 0 || Math.abs(omega2) > 1000) return { status: 'invalid-input', message: 'The crank speed must be a steady non-zero value of at most 1000 rad/s.' };
  const q = queryFourBar({ lengthsMm, groundIndex: 4, inputIndex: 1, branch: 1, couplerU: 0.5, couplerV: 0 }, theta);
  if (q.status === 'invalid-input') return { status: 'invalid-input', message: 'The lengths or the crank angle are outside the range of the four-bar.' };
  if (q.status === 'infeasible') return { status: 'infeasible' };
  const singular = { status: 'singular', message: 'The links are aligned. This position does not determine a unique turning speed.' } as const;
  if (!q.A || !q.B) return singular;
  const A: Vec = q.A, B: Vec = q.B, g = lengthsMm[3], a = Math.abs(omega2) * (lengthsMm[0] / 1000);
  // Distinguish dependent closure constraints from distinct parallel centre lines.
  const d = sub(B, A), rocker = sub(B, [g, 0]);
  if (Math.abs(cross(d, rocker)) <= SINGULAR_RELATIVE * Math.hypot(...d) * Math.hypot(...rocker)) return singular;
  const I13 = meet(A, A, B, rocker), base = { A, B, ...(I13 ? { I13, omega3: a / (Math.hypot(I13[0] - A[0], I13[1] - A[1]) / 1000) } : {}) };
  if (Math.abs(d[1]) <= 1e-9 * Math.hypot(d[0], d[1])) return { status: 'at-infinity', ...base, ratio: 1, sameSense: true, omega4: Math.abs(omega2) };
  const t = -A[1] / d[1], x = A[0] + t * d[0], d12 = Math.abs(x), d14 = Math.abs(x - g), between = x > 0 && x < g;
  return { status: 'valid', ...base, I24: x, d12, d14, ratio: d12 / d14, sameSense: !between, omega4: Math.abs(omega2) * (d12 / d14) };
}

/* ---------- toggle clamp (Concepts C7) ---------- */
/** The one clamp of this topic, in metres: arm pivot O4 at the origin, handle pivot O2 at A. The same sizes as the clamp of the M07 station, held here because a topic
 * may import only another topic's model (master A3); tests compare the ratio with M07's own. No other sizes are offered: for some of them M07 can return the mirror assembly. */
export const CLAMP: ToggleDims = { A: [0.083, 0.02], a: 0.032, b: 0.081, c: [0.03, -0.02], jaw: 0.105 };
/** Handle angle (rad, counted from the stop) at which the three pins are in one line, and at which the clamp is fully open. */
export const CLAMP_IN_LINE = (5 * Math.PI) / 180, CLAMP_OPEN = (105 * Math.PI) / 180;
export interface ClampCentres {
  readonly status: CentreStatus;
  /** Positions in mm from the arm pivot (y up): pin B joins the handle and the link, pin C joins the link and the arm, J is the jaw. */
  readonly B?: Vec; readonly C?: Vec; readonly J?: Vec;
  /** Centre I24 of the handle (link 2) and the arm (link 4), mm: the line of the link BC meets the line through the two pivots. d12 is its distance from the handle pivot O2, d14 from the arm pivot O4. */
  readonly I24?: Vec; readonly d12?: number; readonly d14?: number;
  /** Arm speed over handle speed, a size. `sameSense` is left out where the ratio is zero, because an arm at rest has no sense of turning. */
  readonly ratio?: number; readonly sameSense?: boolean;
  /** Travel of the jaw along its path for one degree of the handle at this instant, mm (a size). */
  readonly jawPerDegree?: number;
  readonly message?: string;
}
export function clampCentres(handle: number): ClampCentres {
  if (!(handle >= CLAMP_IN_LINE - 1e-12 && handle <= CLAMP_OPEN + 1e-12)) return { status: 'invalid-input', message: 'The handle angle must be from 5 to 105 degrees.' };
  const q = toggleAt(CLAMP, handle - CLAMP_IN_LINE);
  if (q.status === 'invalid-input') return { status: 'invalid-input', message: 'The clamp is outside the range of its model.' };
  if (q.status !== 'valid' || !q.B || !q.C || !q.J) return { status: 'infeasible' };
  const mm = (p: Vec): Vec => [p[0] * 1000, p[1] * 1000], A = mm(CLAMP.A), B = mm(q.B), C = mm(q.C), J = mm(q.J), link = sub(C, B);
  if (Math.abs(cross(link, C)) <= SINGULAR_RELATIVE * Math.hypot(...link) * Math.hypot(...C)) return { status: 'singular', message: 'The links are aligned. This position does not determine a unique turning speed.' };
  const I24 = meet(B, link, [0, 0], A), travel = (ratio: number) => (ratio * CLAMP.jaw * 1000 * Math.PI) / 180;
  if (!I24) return { status: 'at-infinity', B, C, J, ratio: 1, sameSense: true, jawPerDegree: travel(1) };
  const d12 = Math.hypot(...sub(I24, A)), d14 = Math.hypot(...I24), ratio = d12 / d14, span = Math.hypot(...A);
  const between = d12 < span && d14 < span;
  return { status: 'valid', B, C, J, I24, d12, d14, ratio, ...(d12 > 1e-9 * span ? { sameSense: !between } : {}), jawPerDegree: travel(ratio) };
}
