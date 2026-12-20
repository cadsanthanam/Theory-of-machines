// K02 slider-crank velocity layer (topic SSOT 2.1, 2.4): closed form over the M04 positions. No solver beyond the three expressions of 2.4.
// Frame (KV6): crank shaft O at the origin, the stroke line is the x axis, y up. The crank angle is measured counter-clockwise from the
// extended stop (crank and rod in one line, piston farthest from O), which is 0. Piston speed is negative toward the crank shaft.
import { queryAt } from '../M04-single-slider-crank-inversions/model';
import type { SliderCrankInput } from '../M04-single-slider-crank-inversions/model';

export type Vec = readonly [number, number];
export type Status = 'valid' | 'singular' | 'infeasible' | 'invalid-input';
export interface Velocities {
  readonly status: Status;
  /** Piston pin position along the stroke from O, in mm. */
  readonly xMm?: number;
  /** Crank pin velocity, piston velocity (along x) and the velocity of B relative to A, in m/s. */
  readonly vA?: Vec; readonly vB?: Vec; readonly vBA?: Vec;
  /** Rod angular velocity, rad/s, counter-clockwise positive. */
  readonly omega3?: number;
  readonly message?: string;
}

/** M04 input for the in-line case (e = 0) with the piston at x > 0 (branch +1); lengths in mm. */
export const rigInput = (rMm: number, lMm: number): SliderCrankInput => ({ r: rMm / 1000, l: lMm / 1000, e: 0, branch: 1 });
const MESSAGES = { 'invalid-input': 'Crank from 20 to 120 mm, rod from 40 to 300 mm.' } as const;

/** Velocities at crank angle theta (radians, 0 to 2 pi) for crank speed omega (rad/s, counter-clockwise). omega of zero, not finite, or over 1000 in size is invalid input. */
export function velocitiesAt(rMm: number, lMm: number, theta: number, omega: number): Velocities {
  if (!Number.isFinite(omega) || omega === 0 || Math.abs(omega) > 1000) return { status: 'invalid-input', message: 'The crank speed must be a steady non-zero value of at most 1000 rad/s.' };
  if (!(lMm > rMm)) return { status: 'invalid-input', message: 'This topic offers a rod longer than the crank.' };
  const q = queryAt(rigInput(rMm, lMm), theta);
  if (q.status === 'invalid-input') return { status: 'invalid-input', message: MESSAGES['invalid-input'] };
  if (q.status === 'infeasible') return { status: 'infeasible' };
  if (q.status === 'tangent') return { status: 'singular', xMm: (q.x ?? 0) * 1000 };
  const r = rMm / 1000, s = q.p!, // s = sqrt(l^2 - r^2 sin^2 theta) on branch +1: the signed projection of the rod on the stroke line
    sin = Math.sin(theta), cos = Math.cos(theta);
  if (Math.abs(s) < 1e-12) return { status: 'singular', xMm: q.x! * 1000 };
  const vA: Vec = [-omega * r * sin, omega * r * cos];
  const vx = -omega * r * sin - (omega * r * r * sin * cos) / s;
  const vB: Vec = [vx, 0];
  return { status: 'valid', xMm: q.x! * 1000, vA, vB, vBA: [vB[0] - vA[0], vB[1] - vA[1]], omega3: (-omega * r * cos) / s };
}

/**
 * Interior peak on the inward stroke for a steady inline crank. Put n = l/r,
 * h² = n² - 1 + cos²θ and u = cosθ/h. Setting d²x/dθ² = 0 gives
 * u³ - u² - u + 1/n² = 0. The middle real root lies between 0 and 1/n.
 */
export function stationaryAngle(rMm: number, lMm: number, omega: number): number | null {
  if (!(lMm > rMm) || velocitiesAt(rMm, lMm, 0, omega).status !== 'valid') return null;
  const n = lMm / rMm;
  const phi = Math.acos((11 - 27 / (n * n)) / 16) / 3;
  const u = (1 + 4 * Math.cos(phi - (2 * Math.PI) / 3)) / 3;
  return Math.acos(u * Math.sqrt((n * n - 1) / (1 - u * u)));
}

const peaks = new Map<string, Readonly<{speed:number;theta:number}>>();
/** Greatest piston speed over a turn, and a crank angle in [0, pi] where it occurs: grid of 3600 then golden section (at most 200 steps). */
export function peakPistonSpeed(rMm: number, lMm: number, omega: number): { speed: number; theta: number } | null {
  const key = [rMm,lMm,omega].join('/');
  const cached = peaks.get(key);
  if (cached) return cached;
  const f = (t: number) => { const v = velocitiesAt(rMm, lMm, t, omega); return v.status === 'valid' ? Math.abs(v.vB![0]) : -Infinity; };
  let best = 0, bv = -Infinity;
  for (let i = 0; i <= 1800; i++) { const t = (Math.PI * i) / 1800, y = f(t); if (y > bv) { bv = y; best = t; } }
  if (!Number.isFinite(bv)) return null;
  let a = Math.max(0, best - Math.PI / 1800), b = Math.min(Math.PI, best + Math.PI / 1800);
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 200 && b - a > 1e-14; i++) {
    if (fc > fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
  }
  // Equal rounded speeds on the flat peak leave a tiny ambiguity in its angle.
  // Use the analytic stationary angle only inside the winning grid cell.
  const exact = stationaryAngle(rMm,lMm,omega);
  const theta = exact !== null && Math.abs(exact-best) <= Math.PI/1800 ? exact : (a+b)/2;
  const result = Object.freeze({ speed: f(theta), theta });
  peaks.set(key,result);
  return result;
}

/** The short formula, labelled approximate wherever it is shown (2.3, 2.4): v = -r omega (sin theta + sin 2 theta / 2 n). */
export const shortFormulaSpeed = (rMm: number, lMm: number, theta: number, omega: number): number => -(rMm / 1000) * omega * (Math.sin(theta) + Math.sin(2 * theta) / (2 * (lMm / rMm)));
