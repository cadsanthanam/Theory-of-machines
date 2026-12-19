// K05 acceleration layer for the four-bar linkage (topic SSOT 2.1, 2.3, 2.4): closed form over the K01 velocities and the M03 positions.
// Frame K-xy-ccw-v1 (KV6): O2 at the origin, O4 at (g, 0), x right, y up, counter-clockwise positive. No root search and no time stepping.
import { velocitiesFromPose, rigInput, rockerStopAngles, SINGULAR_RELATIVE } from '../K01-relative-velocity-four-bar/model';
import type { Pose } from '../K01-relative-velocity-four-bar/model';
import { queryAt, validateInput } from '../M03-four-bar/model';

export type Vec = readonly [number, number];
export type AccelStatus = 'valid' | 'singular' | 'infeasible' | 'invalid-input';
export { rockerStopAngles, rigInput };

export interface Accelerations {
  readonly status: AccelStatus;
  readonly message?: string;
  /** Crank pin: toward the crank shaft (-omega2^2 O2A), along its path (alpha2 k x O2A) and the sum, m/s^2. */
  readonly aAn?: Vec; readonly aAt?: Vec; readonly aA?: Vec;
  /** B as seen from A: toward A along the coupler (-omega3^2 AB) and across the coupler (alpha3 k x AB). */
  readonly aBAn?: Vec; readonly aBAt?: Vec;
  /** B on the rocker: toward the pivot O4 (-omega4^2 O4B), along its path (alpha4 k x O4B) and the sum. */
  readonly aBn?: Vec; readonly aBt?: Vec; readonly aB?: Vec;
  /** rad/s and rad/s^2, counter-clockwise positive. */
  readonly omega3?: number; readonly omega4?: number; readonly alpha3?: number; readonly alpha4?: number;
}

const kx = (v: Vec): Vec => [-v[1], v[0]];
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
const scale = (s: number, v: Vec): Vec => [s * v[0], s * v[1]];
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]];
/** Greatest |alpha2| accepted; a test bound only (SSOT 2.2). */
export const ALPHA_LIMIT = 1e5;

/**
 * Accelerations from a pose. Differentiating the velocity relation of K01 once more gives, with the same 2 x 2 matrix,
 * alpha3 (k x r_BA) - alpha4 (k x r_BO4) = omega3^2 r_BA - omega4^2 r_BO4 - a_A, solved by Cramer's rule.
 */
export function accelerationsFromPose(pose: Pose, omega2: number, alpha2 = 0): Accelerations {
  if (!Number.isFinite(alpha2) || Math.abs(alpha2) > ALPHA_LIMIT) return { status: 'invalid-input', message: `alpha2 must be finite and at most ${ALPHA_LIMIT} rad/s² in size` };
  const v = velocitiesFromPose(pose, omega2);
  if (v.status !== 'valid') return v.message === undefined ? { status: v.status } : { status: v.status, message: v.message };
  const w3 = v.omega3!, w4 = v.omega4!, rA = sub(pose.A, pose.O2), rBA = sub(pose.B, pose.A), rBO = sub(pose.B, pose.O4);
  const aAn = scale(-omega2 * omega2, rA), aAt = scale(alpha2, kx(rA)), aA = add(aAn, aAt);
  const p = kx(rBA), q = kx(rBO), c2: Vec = [-q[0], -q[1]];
  const rhs = sub(sub(scale(w3 * w3, rBA), scale(w4 * w4, rBO)), aA);
  const det = p[0] * c2[1] - c2[0] * p[1];
  const size = Math.hypot(rBA[0], rBA[1]) * Math.hypot(rBO[0], rBO[1]);
  if (!(size > 0) || Math.abs(det) <= SINGULAR_RELATIVE * size) return { status: 'singular' };
  const alpha3 = (rhs[0] * c2[1] - c2[0] * rhs[1]) / det, alpha4 = (p[0] * rhs[1] - rhs[0] * p[1]) / det;
  const aBn = scale(-w4 * w4, rBO), aBt = scale(alpha4, q);
  return { status: 'valid', aAn, aAt, aA, aBAn: scale(-w3 * w3, rBA), aBAt: scale(alpha3, p), aBn, aBt, aB: add(aBn, aBt), omega3: w3, omega4: w4, alpha3, alpha4 };
}

const toMetres = (p: readonly [number, number]): Vec => [p[0] / 1000, p[1] / 1000];

/** Accelerations of the rig at crank angle theta (rad, 0 to 2 pi), crank speed omega2 (rad/s) and crank angular acceleration alpha2 (rad/s², default 0). */
export function accelerationsAt(lengthsMm: readonly [number, number, number, number], theta: number, omega2: number, alpha2 = 0, branch: 1 | -1 = 1): Accelerations {
  const x = rigInput(lengthsMm, branch), message = validateInput(x);
  if (message) return { status: 'invalid-input', message };
  const pose = queryAt(x, theta);
  if (pose.status === 'invalid-input') return { status: 'invalid-input', message: 'crank angle must be from 0 to 2 pi' };
  if (pose.status === 'infeasible') return { status: 'infeasible' };
  if (!pose.A || !pose.B) return { status: 'singular' };
  return accelerationsFromPose({ O2: [0, 0], A: toMetres(pose.A), B: toMetres(pose.B), O4: [lengthsMm[3] / 1000, 0] }, omega2, alpha2);
}
