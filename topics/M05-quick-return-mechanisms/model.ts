// M05 crank and slotted lever (CSL): the shaper drive. Pure model, no rendering, no clock.
// Source: draft topic SSOT section 2 (branch authoring/m05, commit 1470d2a), status DRAFT:
// not faculty-approved, rights open. Convention M05-xy-ccw-v1: origin O at the slot pivot,
// +x right along the horizontal ram guide, +y up, driver angle theta CCW from +x, SI units.

export interface CslParams {
  readonly d: number; // pivot separation O to C, m
  readonly r: number; // driver crank radius, m
  readonly L: number; // slot pivot O to rod pin P, m
  readonly rodLength: number; // connecting rod PR, m
  readonly omega: number; // constant driver speed, rad/s
}

export type CslReject = { readonly ok: false; readonly reason: string };

/** Domain from the draft SSOT parameter table (inclusive). */
const DOMAIN = { d: [0.02, 0.5], r: [0, 0.4], L: [0.02, 0.3], rodLength: [0.022, 0.9], omega: [Math.PI / 3, 4 * Math.PI] } as const;

/** Plain names for the messages below. Learners meet them in the topics that read this model. */
const NAME = { d: 'The distance between the fixed pivots', r: 'The crank radius', L: 'The lever length', rodLength: 'The rod length', omega: 'The crank speed' } as const;
// The speed limits are rounded here, in the message only: the check itself uses DOMAIN. The rev/min beside them are exact.
const limits = (key: keyof typeof DOMAIN): string => {
  const [lo, hi] = DOMAIN[key];
  return key === 'omega' ? `${lo.toPrecision(3)} and ${hi.toPrecision(3)} rad/s, which is ${Math.round((lo * 30) / Math.PI)} to ${Math.round((hi * 30) / Math.PI)} rev/min` : `${Math.round(lo * 1000)} and ${Math.round(hi * 1000)} mm`;
};

export function validateCsl(p: CslParams): CslReject | { readonly ok: true } {
  for (const key of ['d', 'r', 'L', 'rodLength', 'omega'] as const) {
    const v = p[key];
    if (typeof v !== 'number' || !Number.isFinite(v)) return { ok: false, reason: `${NAME[key]} must be a number.` };
    const [lo, hi] = DOMAIN[key];
    if (v < lo || v > hi) return { ok: false, reason: `${NAME[key]} must be between ${limits(key)}.` };
  }
  const k = p.r / p.d;
  if (p.r > 0 && (k < 0.01 || k > 0.8)) return { ok: false, reason: 'The crank radius must be zero, or between 1 and 80 percent of the distance between the fixed pivots.' };
  if (p.rodLength < 1.1 * p.L || p.rodLength > 3 * p.L) return { ok: false, reason: 'The rod must be between 1.1 and 3 times as long as the lever.' };
  return { ok: true };
}

export interface CslTiming {
  readonly cutAngle: number; // rad, driver angle during the cutting stroke
  readonly returnAngle: number; // rad
  readonly cutTime: number; // s
  readonly returnTime: number; // s
  readonly ratio: number; // cutting time / return time
  readonly meanCutVelocity: number; // m/s, signed (cutting moves toward -x)
  readonly meanReturnVelocity: number; // m/s
}

export interface CslRun {
  readonly params: CslParams;
  readonly k: number; // r/d
  readonly alpha: number; // slot tangent half-angle asin(k), rad
  readonly ramMin: number; // m
  readonly ramMax: number; // m
  readonly stroke: number; // m, 2 L k
  readonly period: number; // s
  /** Driver angles of the two ram reversals (rad in [0, 2 pi)); null when the crank radius is zero. */
  readonly thetaMax: number | null; // reversal at the cutting start (ram at ramMax)
  readonly thetaMin: number | null; // reversal at the return start (ram at ramMin)
  /** null with a reason when there are no distinct strokes (r = 0). */
  readonly timing: CslTiming | { readonly none: 'No distinct strokes at zero crank radius' };
}

const TWO_PI = 2 * Math.PI;
const mod2pi = (a: number) => ((a % TWO_PI) + TWO_PI) % TWO_PI;

/** Analytic run: extrema, reversal angles and timing, computed once (O(1), no root search). */
export function cslRun(p: CslParams): CslRun {
  const v = validateCsl(p);
  if (!v.ok) throw new RangeError(v.reason);
  const k = p.r / p.d;
  const alpha = Math.asin(k);
  const period = TWO_PI / p.omega;
  // Maximum transverse rod gap, written to avoid cancellation (SSOT 2.2).
  const gmax = (p.L * k * k) / (1 + Math.sqrt(1 - k * k));
  const H = Math.sqrt((p.rodLength - gmax) * (p.rodLength + gmax));
  const stroke = 2 * p.L * k;
  const base = { params: p, k, alpha, ramMin: H - p.L * k, ramMax: H + p.L * k, stroke, period };
  if (p.r === 0) return { ...base, thetaMax: null, thetaMin: null, timing: { none: 'No distinct strokes at zero crank radius' } };
  const cutAngle = Math.PI + 2 * alpha;
  const returnAngle = Math.PI - 2 * alpha;
  const cutTime = cutAngle / p.omega;
  const returnTime = returnAngle / p.omega;
  return {
    ...base,
    thetaMax: mod2pi(-alpha),
    thetaMin: Math.PI + alpha,
    timing: { cutAngle, returnAngle, cutTime, returnTime, ratio: cutTime / returnTime, meanCutVelocity: -stroke / cutTime, meanReturnVelocity: stroke / returnTime },
  };
}

export type Phase = 'cutting' | 'returning' | 'reversal-max' | 'reversal-min' | 'stationary';
export interface Point { readonly x: number; readonly y: number }
export interface CslPose {
  readonly theta: number;
  readonly O: Point; readonly C: Point; readonly B: Point; readonly P: Point; readonly R: Point;
  readonly slotDistance: number; // rho = |OB|, m
  readonly slotAngle: number; // bearing of OB, rad in [-pi, pi)
  readonly ramX: number; // m
  readonly displacement: number; // ramX - ramMin, m, never negative
  readonly elapsed: number; // s from theta = 0 at constant speed
  readonly phase: Phase;
}

/** Pose for a driver angle in [0, 2 pi]. Out-of-range queries are rejected, not wrapped. */
export function cslPose(run: CslRun, theta: number): CslPose {
  if (!Number.isFinite(theta) || theta < 0 || theta > TWO_PI) throw new RangeError('theta must be in [0, 2 pi]');
  const { d, r, L, rodLength: ell, omega } = run.params;
  const C = { x: 0, y: d };
  const B = { x: r * Math.cos(theta), y: d + r * Math.sin(theta) };
  const rho = Math.hypot(B.x, B.y);
  const P = { x: (L * B.x) / rho, y: (L * B.y) / rho };
  // Rod closure with the explicitly selected right-hand assembly.
  const gap = Math.abs(L - P.y);
  const x = P.x + Math.sqrt((ell - gap) * (ell + gap));
  const R = { x, y: L };
  return {
    theta, O: { x: 0, y: 0 }, C, B, P, R,
    slotDistance: rho,
    slotAngle: Math.atan2(B.y, B.x),
    ramX: x,
    displacement: Math.max(0, x - run.ramMin),
    elapsed: theta / omega,
    phase: phaseAt(run, theta),
  };
}

const NEAR = 1e-12;
function phaseAt(run: CslRun, theta: number): Phase {
  if (run.thetaMax === null || run.thetaMin === null) return 'stationary';
  const t = mod2pi(theta);
  if (Math.abs(t - run.thetaMax) < NEAR) return 'reversal-max';
  if (Math.abs(t - run.thetaMin) < NEAR) return 'reversal-min';
  // Cutting runs from thetaMax across the seam to thetaMin; return runs from thetaMin to thetaMax.
  return t > run.thetaMin && t < run.thetaMax ? 'returning' : 'cutting';
}

/**
 * Inverse design: crank radius that gives a target time ratio Q >= 1 for a given pivot separation.
 * a = (pi/2)(Q-1)/(Q+1), k = sin a, r = d k. The result must still be validated against the domain.
 */
export function crankRadiusForRatio(d: number, Q: number): number {
  if (!Number.isFinite(Q) || Q < 1) throw new RangeError('Q must be at least 1');
  return d * Math.sin((Math.PI / 2) * ((Q - 1) / (Q + 1)));
}
