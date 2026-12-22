// K03 velocity layer for the shaper drive (crank and slotted lever with a rod to the ram), topic SSOT 2.1 to 2.4. Closed form (KM2) over the M05 positions,
// which M05 owns: this file owns only the velocity equations. Frame of M05 (convention M05-xy-ccw-v1, the same as the chapter's KV6): the lever pivot O is at the
// origin, the crank centre C at (0, d), the horizontal ram guide is the line y = L, x to the right, y up, anticlockwise positive. The cutting stroke is toward -x.
import { cslPose, cslRun, validateCsl } from '../M05-quick-return-mechanisms/model';
import type { CslParams } from '../M05-quick-return-mechanisms/model';

export type Vec = readonly [number, number];
export type Status = 'valid' | 'invalid-input';

/** Lengths in mm, crank speed in rad/s (steady). */
export interface Shaper { readonly dMm: number; readonly rMm: number; readonly LMm: number; readonly rodMm: number }
/** The shaper of station 5 (M05) and of the Chapter 1 start case: d 200, r 100, L 180, rod 270 mm. */
export const PRESET: Shaper = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
export const PRESET_OMEGA = Math.PI; // 30 rev/min

export interface Velocities {
  readonly status: Status;
  readonly message?: string;
  /** Positions in metres (M05 frame): crank pin B, rod pin P (on the slot, L from O), ram pin R. */
  readonly B?: Vec; readonly P?: Vec; readonly R?: Vec;
  /** Unit vector from O to B (along the slot) and its quarter turn t = k x e. */
  readonly e?: Vec; readonly t?: Vec;
  /** Velocity of the crank pin and its two parts: along the slot (positive away from O) and across it (positive anticlockwise about O), m/s. */
  readonly vB?: Vec; readonly along?: number; readonly across?: number;
  /** Lever angular velocity (rad/s, anticlockwise positive), lever-top velocity, ram velocity (x component; negative is the cutting direction), rod angular velocity. */
  readonly omegaL?: number; readonly vP?: Vec; readonly vR?: number; readonly omegaRod?: number;
}

export const toParams = (s: Shaper, omega: number): CslParams => ({ d: s.dMm / 1000, r: s.rMm / 1000, L: s.LMm / 1000, rodLength: s.rodMm / 1000, omega });

/** Velocities at crank angle theta (rad, 0 to 2 pi) in the M05 frame, crank speed omega (rad/s, anticlockwise positive). M05 states its range for the size of the speed
 * and gives the positions, which do not depend on the sense. The sign is the crank's sense: a reversed motor (a what-if, SSOT 2.2) changes the sign of every velocity and of
 * nothing else. Invalid input carries the M05 message. */
export function velocitiesAt(s: Shaper, theta: number, omega: number): Velocities {
  const p = toParams(s, Math.abs(omega)), v = validateCsl(p);
  if (!v.ok) return { status: 'invalid-input', message: v.reason };
  if (!Number.isFinite(theta) || theta < 0 || theta > 2 * Math.PI) return { status: 'invalid-input', message: 'crank angle must be from 0 to 2 pi' };
  const run = cslRun(p), pose = cslPose(run, theta), { d, r } = { d: p.d, r: p.r };
  const B: Vec = [pose.B.x, pose.B.y], rho = pose.slotDistance;
  const e: Vec = [B[0] / rho, B[1] / rho], t: Vec = [-e[1], e[0]];
  const vB: Vec = [-r * omega * Math.sin(theta), r * omega * Math.cos(theta)];
  const along = vB[0] * e[0] + vB[1] * e[1], across = vB[0] * t[0] + vB[1] * t[1];
  const omegaL = across / rho;
  const P: Vec = [pose.P.x, pose.P.y], R: Vec = [pose.R.x, pose.R.y], vP: Vec = [p.L * omegaL * t[0], p.L * omegaL * t[1]];
  // the ram pin moves along y = L: its y velocity is zero. v_R = v_P + omega_rod k x (R - P), with (R - P) = (a, b), k x (a, b) = (-b, a).
  const a = R[0] - P[0], b = R[1] - P[1];
  const omegaRod = -vP[1] / a, vR = vP[0] - omegaRod * b;
  void d;
  return { status: 'valid', B, P, R, e, t, vB, along, across, omegaL, vP, vR, omegaRod };
}

/** Greatest cutting speed (most negative ram velocity) and greatest return speed over a turn, in m/s as sizes, with the crank angles (rad). Grid of 3600, then golden section on each.
 * `cut` is always the stroke toward -x. With a reversed motor that is the quick stroke, so the two sizes change places. */
export interface Peaks { readonly cut: { speed: number; theta: number }; readonly back: { speed: number; theta: number } }
export function peakRamSpeeds(s: Shaper, omega: number): Peaks | null {
  const f = (t: number) => { const v = velocitiesAt(s, t, omega); return v.status === 'valid' ? v.vR! : NaN; };
  const N = 3600, tw = 2 * Math.PI;
  let hi = -Infinity, lo = Infinity, th = 0, tl = 0;
  for (let i = 0; i < N; i++) { const t = (tw * i) / N, y = f(t); if (!Number.isFinite(y)) return null; if (y > hi) { hi = y; th = t; } if (y < lo) { lo = y; tl = t; } }
  const refine = (g: (t: number) => number, c: number): number => {
    let a = c - tw / N, b = c + tw / N; const k = (Math.sqrt(5) - 1) / 2;
    let x1 = b - k * (b - a), x2 = a + k * (b - a), f1 = g(x1), f2 = g(x2);
    for (let i = 0; i < 200 && b - a > 1e-14; i++) { if (f1 > f2) { b = x2; x2 = x1; f2 = f1; x1 = b - k * (b - a); f1 = g(x1); } else { a = x1; x1 = x2; f1 = f2; x2 = a + k * (b - a); f2 = g(x2); } }
    return (a + b) / 2;
  };
  const tBack = refine((t) => f(Math.min(Math.max(t, 0), tw)), th), tCut = refine((t) => -f(Math.min(Math.max(t, 0), tw)), tl);
  return { back: { speed: f(Math.min(Math.max(tBack, 0), tw)), theta: tBack }, cut: { speed: -f(Math.min(Math.max(tCut, 0), tw)), theta: tCut } };
}

/** Ratio of the greatest return speed to the greatest cutting speed in closed form, (d + r) / (d - r) where the rod is not turning at those angles (SSOT 2.4). */
export const topSpeedRatio = (s: Shaper): number => (s.dMm + s.rMm) / (s.dMm - s.rMm);
