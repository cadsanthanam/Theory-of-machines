// K07 acceleration layer for the shaper drive (crank and slotted lever with a rod to the ram) and for the plain turning arm, topic SSOT 2.1 to 2.4.
// Closed form (KM2) over the K03 velocity layer, which is over the M05 positions: this file owns only the acceleration equations, the Coriolis part included.
// Frame of M05 / K03: lever pivot O at the origin, crank centre C at (0, d), ram guide y = L, counter-clockwise positive. Steady crank speed.
import { velocitiesAt as velocities } from '../K03-compound-linkage-velocity/model';
import type { Shaper, Velocities } from '../K03-compound-linkage-velocity/model';

export type { Shaper };
export type Vec = readonly [number, number];
export type Status = 'valid' | 'invalid-input';

export interface Accelerations {
  readonly status: Status;
  readonly message?: string;
  /** Positions in metres (M05 frame): pin B, lever top P, ram pin R; unit vector e from O to B and its quarter turn t. */
  readonly B?: Vec; readonly P?: Vec; readonly R?: Vec; readonly e?: Vec; readonly t?: Vec;
  /** Sliding speed of the block along the slot (positive away from O) and the lever's angular velocity (counter-clockwise positive), for the crank sense chosen. */
  readonly s?: number; readonly omegaL?: number;
  /** The pin's acceleration, r w^2 toward the crank centre. */
  readonly aB?: Vec;
  /** The parts of the pin's acceleration. toward O: rho wL^2 (a size, along -e). path: rho alphaL along t (signed). slide: rho'' along e (signed, positive away from O). coriolis: 2 s wL along t (signed). */
  readonly towardO?: number; readonly path?: number; readonly slide?: number; readonly coriolis?: number;
  /** Lever angular acceleration (rad/s^2), lever-top acceleration, ram acceleration (x component; negative is the cutting direction), rod angular velocity and acceleration. */
  readonly alphaL?: number; readonly aP?: Vec; readonly aR?: number;
  /** The four parts added up, minus the pin's acceleration (tests only; zero to rounding). */
  readonly residual?: number;
}

/** Accelerations at crank angle theta (rad, 0 to 2 pi) for crank speed omega (rad/s). The sign of omega is the crank's sense: reversing it is a what-if (SSOT 2.2) that changes s and wL together. */
export function accelerationsAt(sh: Shaper, theta: number, omega: number): Accelerations {
  const v: Velocities = velocities(sh, theta, Math.abs(omega));
  if (v.status !== 'valid') return { status: 'invalid-input', message: v.message ?? 'The values are not valid.' };
  const sign = omega < 0 ? -1 : 1, r = sh.rMm / 1000, L = sh.LMm / 1000, w = Math.abs(omega);
  const B = v.B!, P = v.P!, R = v.R!, e = v.e!, t = v.t!, rho = Math.hypot(B[0], B[1]);
  const s = sign * v.along!, omegaL = sign * v.omegaL!, omegaRod = sign * v.omegaRod!;
  const aB: Vec = [-r * w * w * Math.cos(theta), -r * w * w * Math.sin(theta)];
  const aBe = aB[0] * e[0] + aB[1] * e[1], aBt = aB[0] * t[0] + aB[1] * t[1];
  const slide = aBe + rho * omegaL * omegaL, alphaL = (aBt - 2 * s * omegaL) / rho;
  const towardO = rho * omegaL * omegaL, path = rho * alphaL, coriolis = 2 * s * omegaL;
  // lever top: a = L (alpha t - w_L^2 e). Rod loop: the ram pin stays on y = L, so its acceleration has no y part.
  const aP: Vec = [L * (alphaL * t[0] - omegaL * omegaL * e[0]), L * (alphaL * t[1] - omegaL * omegaL * e[1])];
  const a = R[0] - P[0], b = R[1] - P[1];
  const alphaRod = (omegaRod * omegaRod * b - aP[1]) / a;
  const aR = aP[0] - alphaRod * b - omegaRod * omegaRod * a;
  const sumE = -towardO + slide, sumT = path + coriolis;
  const residual = Math.hypot(sumE * e[0] + sumT * t[0] - aB[0], sumE * e[1] + sumT * t[1] - aB[1]);
  return { status: 'valid', B, P, R, e, t, s, omegaL, aB, towardO, path, slide, coriolis, alphaL, aP, aR, residual };
}

/** Crank angles (degrees) in [0, 360) at which the Coriolis part is zero, found by sign change on a grid of 3600 and refined by bisection. For the preset: 90, 210, 270 and 330. */
export function coriolisZeros(sh: Shaper, omega: number): number[] {
  const f = (deg: number) => { const a = accelerationsAt(sh, (deg * Math.PI) / 180, omega); return a.status === 'valid' ? a.coriolis! : NaN; };
  const out: number[] = [], N = 3600;
  let prev = f(0), prevDeg = 0;
  for (let i = 1; i <= N; i++) {
    const deg = (360 * i) / N, y = f(Math.min(deg, 360));
    if (Number.isFinite(prev) && Number.isFinite(y) && prev !== 0 && prev * y < 0) {
      let lo = prevDeg, hi = deg, flo = prev;
      for (let k = 0; k < 80 && hi - lo > 1e-12; k++) { const mid = (lo + hi) / 2, fm = f(mid); if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; } }
      out.push((lo + hi) / 2);
    } else if (y === 0 && deg < 360) out.push(deg);
    prev = y; prevDeg = deg;
  }
  return out;
}

/** Greatest size of the Coriolis part over a turn, with the crank angle (degrees): grid of 3600 then golden section. Used for the scale of the arrows and the figures of More. */
export function peakCoriolis(sh: Shaper, omega: number, fromDeg: number, toDeg: number): { size: number; deg: number } | null {
  const f = (deg: number) => { const a = accelerationsAt(sh, (deg * Math.PI) / 180, omega); return a.status === 'valid' ? Math.abs(a.coriolis!) : NaN; };
  let best = -Infinity, at = fromDeg; const step = (toDeg - fromDeg) / 3600;
  for (let i = 0; i <= 3600; i++) { const d = fromDeg + step * i, y = f(d); if (!Number.isFinite(y)) return null; if (y > best) { best = y; at = d; } }
  let a = Math.max(fromDeg, at - step), b = Math.min(toDeg, at + step); const k = (Math.sqrt(5) - 1) / 2;
  let x1 = b - k * (b - a), x2 = a + k * (b - a), f1 = f(x1), f2 = f(x2);
  for (let i = 0; i < 200 && b - a > 1e-12; i++) { if (f1 > f2) { b = x2; x2 = x1; f2 = f1; x1 = b - k * (b - a); f1 = f(x1); } else { a = x1; x1 = x2; f1 = f2; x2 = a + k * (b - a); f2 = f(x2); } }
  const d = (a + b) / 2; return { size: f(d), deg: d };
}

/** The plain turning arm (activity 1 and 2): a block rho metres out on an arm turning at omega (counter-clockwise positive), sliding at s (positive outward). */
export interface ArmCase { readonly omega: number; readonly rho: number; readonly s: number }
export const ARM_PRESET: ArmCase = { omega: 2, rho: 0.3, s: 0.5 };
export interface ArmAccel {
  /** Coriolis part 2 omega s along t (the arm's counter-clockwise normal): signed; its size and its side of the arm. */
  readonly coriolis: number; readonly size: number; readonly side: 'counter-clockwise' | 'clockwise' | 'none';
  /** The part toward the pivot, omega^2 rho (a size). */
  readonly towardPivot: number;
  /** The two halves of the Coriolis part (activity 2): the slide arrow turned with the arm, and the extra carried speed. Each is omega s along t. */
  readonly half: number;
}
export function armAccel(c: ArmCase): ArmAccel {
  const coriolis = 2 * c.omega * c.s;
  return { coriolis, size: Math.abs(coriolis), side: coriolis > 0 ? 'counter-clockwise' : coriolis < 0 ? 'clockwise' : 'none', towardPivot: c.omega * c.omega * c.rho, half: c.omega * c.s };
}
/** The four cases of activity 1, in order: outward and inward, counter-clockwise and clockwise. */
export const ARM_CASES: readonly ArmCase[] = [
  { omega: 2, rho: 0.3, s: 0.5 }, { omega: 2, rho: 0.3, s: -0.5 }, { omega: -2, rho: 0.3, s: 0.5 }, { omega: -2, rho: 0.3, s: -0.5 }
];
