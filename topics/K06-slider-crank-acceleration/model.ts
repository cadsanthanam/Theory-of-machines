// K06 slider-crank acceleration layer (topic SSOT 2.1, 2.4): closed form over the K02 velocities and the M04 positions.
// Frame and signs as K02 (KV6): crank shaft O at the origin, stroke line the x axis, y up, angle counter-clockwise from the extended stop.
// Acceleration along the stroke is negative toward the crank shaft. The crank turns at a declared speed; alpha (default 0) is its angular acceleration.
import { velocitiesAt } from '../K02-slider-crank-velocity/model';
import type { Status, Vec } from '../K02-slider-crank-velocity/model';
export type { Status, Vec };

export interface Accelerations {
  readonly status: Status;
  readonly xMm?: number;
  /** Crank pin: the part toward the crank shaft (a_A normal, -omega^2 OA) and the part along its path (alpha OA turned a quarter), m/s^2. */
  readonly aAn?: Vec; readonly aAt?: Vec; readonly aA?: Vec;
  /** B relative to A: the part along the rod toward A (normal, -omega3^2 AB) and the part at right angles to the rod (tangential, alpha3 AB turned a quarter). */
  readonly aBAn?: Vec; readonly aBAt?: Vec;
  /** Piston acceleration (along x) and the rod's angular acceleration (rad/s^2, counter-clockwise positive); omega3 is the rod's angular speed. */
  readonly aB?: Vec; readonly alpha3?: number; readonly omega3?: number;
  readonly message?: string;
}

/** Accelerations at crank angle theta (radians, 0 to 2 pi), crank speed omega (rad/s, steady unless alpha is given). alpha is limited to 1e5 rad/s^2 in size. */
export function accelerationsAt(rMm: number, lMm: number, theta: number, omega: number, alpha = 0): Accelerations {
  if (!Number.isFinite(alpha) || Math.abs(alpha) > 1e5) return { status: 'invalid-input', message: 'The crank acceleration must be a finite value of at most 100000 rad/s².' };
  const v = velocitiesAt(rMm, lMm, theta, omega);
  if (v.status !== 'valid') return v.message === undefined ? { status: v.status, ...(v.xMm === undefined ? {} : { xMm: v.xMm }) } : { status: v.status, message: v.message };
  const r = rMm / 1000, sin = Math.sin(theta), cos = Math.cos(theta), s = v.xMm! / 1000 - r * cos, w3 = v.omega3!;
  const A: Vec = [r * cos, r * sin], BA: Vec = [s, -r * sin];
  const aAn: Vec = [-omega * omega * A[0], -omega * omega * A[1]], aAt: Vec = [-alpha * A[1], alpha * A[0]], aA: Vec = [aAn[0] + aAt[0], aAn[1] + aAt[1]];
  const aBAn: Vec = [-w3 * w3 * BA[0], -w3 * w3 * BA[1]];
  // B stays on the stroke line: its y acceleration is zero, which gives the rod's angular acceleration.
  const alpha3 = -(aA[1] + aBAn[1]) / s;
  const aBAt: Vec = [-alpha3 * BA[1], alpha3 * BA[0]];
  const aB: Vec = [aA[0] + aBAn[0] + aBAt[0], 0];
  return { status: 'valid', xMm: v.xMm!, aAn, aAt, aA, aBAn, aBAt, aB, alpha3, omega3: w3 };
}

/** The short formula, labelled approximate wherever it is shown (2.3): a = -r omega^2 (cos theta + cos 2 theta / n). */
export const shortFormulaAccel = (rMm: number, lMm: number, theta: number, omega: number): number =>
  -(rMm / 1000) * omega * omega * (Math.cos(theta) + Math.cos(2 * theta) / (lMm / rMm));

/** The crank angle in [0, pi] where the piston's acceleration is zero: sign change on a grid of 3600, then bisection (at most 200 steps). Null if there is none. */
export function zeroAcceleration(rMm: number, lMm: number, omega: number): number | null {
  const f = (t: number) => { const a = accelerationsAt(rMm, lMm, t, omega); return a.status === 'valid' ? a.aB![0] : NaN; };
  const N = 3600;
  let prev = f(0);
  for (let i = 1; i <= N; i++) {
    const t1 = (Math.PI * i) / N, y = f(t1);
    if (Number.isFinite(prev) && Number.isFinite(y) && prev * y <= 0 && prev !== y) {
      let a = (Math.PI * (i - 1)) / N, b = t1, fa = prev;
      for (let k = 0; k < 200 && b - a > 1e-15; k++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
      return (a + b) / 2;
    }
    prev = y;
  }
  return null;
}

/** Largest difference between the short formula and the exact acceleration over a turn, as a share of r omega^2, on a grid of 7200 positions (F12 to F14). */
export function worstShortFormulaError(rMm: number, lMm: number, omega: number): { share: number; theta: number } {
  const natural = (rMm / 1000) * omega * omega;
  let share = 0, theta = 0;
  for (let i = 0; i < 7200; i++) {
    const t = (2 * Math.PI * i) / 7200, a = accelerationsAt(rMm, lMm, t, omega);
    if (a.status !== 'valid') continue;
    const d = Math.abs(shortFormulaAccel(rMm, lMm, t, omega) - a.aB![0]) / natural;
    if (d > share) { share = d; theta = t; }
  }
  return { share, theta };
}
