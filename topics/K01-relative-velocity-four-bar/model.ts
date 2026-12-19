// K01 velocity layer for the four-bar linkage. Closed form only (chapter rule KM2): positions come from M03, which
// owns them; this file owns the velocity equations (topic SSOT 2.1 and 2.3). No root search and no time stepping run
// here. Frame K-xy-ccw-v1 (KV6): O2 at the origin, O4 at (g, 0), x right, y up, counter-clockwise positive.
import { queryAt, validateInput } from '../M03-four-bar/model';
import type { FourBarInput } from '../M03-four-bar/model';

export type Vec = readonly [number, number];
export type VelocityStatus = 'valid' | 'singular' | 'infeasible' | 'invalid-input';

/** Positions in metres. */
export interface Pose { readonly O2: Vec; readonly A: Vec; readonly B: Vec; readonly O4: Vec }

export interface Velocities {
  readonly status: VelocityStatus;
  /** Set only when status is 'invalid-input': the M03 message, shown as is. */
  readonly message?: string;
  readonly vA?: Vec; readonly vB?: Vec; readonly vBA?: Vec; readonly vP?: Vec;
  /** rad/s, counter-clockwise positive. */
  readonly omega3?: number; readonly omega4?: number;
}

/** Below this relative size of the determinant the coupler and rocker are taken as parallel (KV9, SSOT 5.1 K01-F18). */
export const SINGULAR_RELATIVE = 1e-6;
/** Greatest |omega2| accepted; a test bound only (SSOT 2.2). */
export const OMEGA_LIMIT = 1000;

/** k x (x, y) = (-y, x): the unit vector out of the plane crossed with a plane vector. */
const kx = (v: Vec): Vec => [-v[1], v[0]];
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
const scale = (s: number, v: Vec): Vec => [s * v[0], s * v[1]];
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]];

/**
 * Velocities from a pose. v_A + w3 k x r_BA = w4 k x r_BO4, solved by Cramer's rule; the determinant is the cross
 * product of r_BA and r_BO4 (zero when the coupler and the rocker are parallel).
 * u places a coupler point P at the fraction u from A: v_P = v_A + u v_BA (the velocity image).
 */
export function velocitiesFromPose(pose: Pose, omega2: number, u = 0.5): Velocities {
  if (!Number.isFinite(omega2) || omega2 === 0 || Math.abs(omega2) > OMEGA_LIMIT) return { status: 'invalid-input', message: `omega2 must be non-zero, finite and at most ${OMEGA_LIMIT} rad/s in size` };
  const rBA = sub(pose.B, pose.A), rBO = sub(pose.B, pose.O4);
  const vA = scale(omega2, kx(sub(pose.A, pose.O2)));
  const p = kx(rBA), q = kx(rBO);
  // columns of the 2 x 2 system: c1 = k x r_BA (for w3), c2 = -(k x r_BO4) (for w4); right side -v_A
  const c2: Vec = [-q[0], -q[1]], rhs: Vec = [-vA[0], -vA[1]];
  const det = p[0] * c2[1] - c2[0] * p[1];
  const size = Math.hypot(rBA[0], rBA[1]) * Math.hypot(rBO[0], rBO[1]);
  if (!(size > 0) || Math.abs(det) <= SINGULAR_RELATIVE * size) return { status: 'singular', vA };
  const omega3 = (rhs[0] * c2[1] - c2[0] * rhs[1]) / det;
  const omega4 = (p[0] * rhs[1] - rhs[0] * p[1]) / det;
  const vBA = scale(omega3, p), vB = scale(omega4, q);
  return { status: 'valid', vA, vB, vBA, vP: add(vA, scale(u, vBA)), omega3, omega4 };
}

/** The M03 input of a K01 rig: lengths a (crank), b (coupler), c (rocker), g (frame) in whole mm, open assembly by default. */
export function rigInput(lengthsMm: readonly [number, number, number, number], branch: 1 | -1 = 1): FourBarInput {
  return { lengthsMm: [lengthsMm[0], lengthsMm[1], lengthsMm[2], lengthsMm[3]], groundIndex: 4, inputIndex: 1, branch, couplerU: 0.5, couplerV: 0 };
}

const toMetres = (p: readonly [number, number]): Vec => [p[0] / 1000, p[1] / 1000];

/** Velocities of the rig at crank angle theta (rad, 0 to 2 pi) and crank speed omega2 (rad/s). */
export function velocitiesAt(lengthsMm: readonly [number, number, number, number], theta: number, omega2: number, u = 0.5, branch: 1 | -1 = 1): Velocities {
  const x = rigInput(lengthsMm, branch);
  const message = validateInput(x);
  if (message) return { status: 'invalid-input', message };
  const pose = queryAt(x, theta);
  if (pose.status === 'invalid-input') return { status: 'invalid-input', message: 'crank angle must be from 0 to 2 pi' };
  if (pose.status === 'infeasible') return { status: 'infeasible' };
  // M03 'singular' (inside its guard of a tangent event) and 'underdetermined' (coincident links) have no pose to differentiate.
  if (!pose.A || !pose.B) return { status: 'singular' };
  return velocitiesFromPose({ O2: [0, 0], A: toMetres(pose.A), B: toMetres(pose.B), O4: [lengthsMm[3] / 1000, 0] }, omega2, u);
}

/**
 * Crank angles (rad, 0 to 2 pi, ascending) at which the rocker end is at rest: B on the line O2A, at distance
 * rho = a + b (extended) or a - b (folded) from O2, where cos(theta) = (rho^2 + g^2 - c^2) / (2 rho g). Each candidate
 * is kept only if the pose M03 reports for the chosen assembly equals the one the formula describes.
 */
export function rockerStopAngles(lengthsMm: readonly [number, number, number, number], branch: 1 | -1 = 1): number[] {
  const [a, b, c, g] = lengthsMm;
  const found: number[] = [];
  for (const rho of [a + b, a - b]) {
    if (rho === 0) continue;
    const cos = (rho * rho + g * g - c * c) / (2 * rho * g);
    if (cos < -1 || cos > 1) continue;
    const t = Math.acos(cos);
    for (const theta of t === 0 || t === Math.PI ? [t] : [t, 2 * Math.PI - t]) {
      const pose = queryAt(rigInput(lengthsMm, branch), theta);
      if (!pose.A || !pose.B) continue;
      // B must lie on the line through O2 and A (cross product zero within M03's lattice).
      const cross = pose.A[0] * pose.B[1] - pose.A[1] * pose.B[0];
      if (Math.abs(cross) < 1e-6 * Math.hypot(pose.A[0], pose.A[1]) * Math.hypot(pose.B[0], pose.B[1])) found.push(theta);
    }
  }
  return found.sort((x, y) => x - y);
}

export interface Peak { readonly theta: number; readonly speed: number }

/**
 * Greatest rocker-end speed |w4| c over one turn: a grid of 3600 crank positions, then golden-section refinement
 * of at most 200 iterations about the best grid point (KM2). Positions with no assembly are skipped.
 * The bench can restrict the search to one sense of rocker rotation to show a peak so far.
 */
export function peakRockerEndSpeed(lengthsMm: readonly [number, number, number, number], omega2: number, grid = 3600, sense: -1 | 0 | 1 = 0): Peak | null {
  const c = lengthsMm[2] / 1000;
  const f = (theta: number): number => {
    const v = velocitiesAt(lengthsMm, theta, omega2);
    return v.status === 'valid' && (!sense || sense * v.omega4! > 0) ? Math.abs(v.omega4!) * c : -Infinity;
  };
  const step = (2 * Math.PI) / grid;
  let best = -Infinity, at = 0;
  for (let i = 0; i < grid; i++) { const s = f(i * step); if (s > best) { best = s; at = i * step; } }
  if (best === -Infinity) return null;
  const G = (Math.sqrt(5) - 1) / 2;
  // keep inside [0, 2 pi] because M03 answers only there
  let lo = Math.max(0, at - 0.01), hi = Math.min(2 * Math.PI, at + 0.01);
  let x1 = hi - G * (hi - lo), x2 = lo + G * (hi - lo), f1 = f(x1), f2 = f(x2);
  for (let k = 0; k < 200; k++) {
    if (f1 > f2) { hi = x2; x2 = x1; f2 = f1; x1 = hi - G * (hi - lo); f1 = f(x1); }
    else { lo = x1; x1 = x2; f1 = f2; x2 = lo + G * (hi - lo); f2 = f(x2); }
  }
  const theta = 0.5 * (lo + hi), speed = f(theta);
  return speed >= best ? { theta, speed } : { theta: at, speed: best };
}
