// C01 science: a round disc cam turning off-centre under one sliding follower, and the words that classify a follower.
// SI in, SI out, anticlockwise positive. Equations (1) to (9), inputs and states: topic SSOT section 2. Closed form only. No React, no drawing.
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';

export const MODEL_ID = 'c01-disc-cam';
export const MODEL_VERSION = '0.1.0-draft';
export const CONVENTION_ID = 'C-xy-ccw-v1';

/** Inclusive limits of SSOT 2.4, in metres. Every value is a whole number of millimetres. */
export const LIMITS = {
  R: { min: 0.02, max: 0.08 },
  q: { min: 0, max: 0.03 },
  Rr: { min: 0.002, max: 0.02 },
  e: { min: -0.02, max: 0.02 },
} as const;

export type Tip = 'knife' | 'roller' | 'flat';

/** Snapshot parameters, under the key names of SSOT 2.4. */
export interface DiscCamInput {
  readonly tip: Tip;
  /** Disc radius. */
  readonly R: number;
  /** Distance of the turning centre from the disc centre. */
  readonly q: number;
  /** How far the follower's line misses the turning centre, plus to the right. */
  readonly e: number;
  /** Roller radius: present with a roller, absent otherwise. */
  readonly Rr?: number;
}

export const PRESET: DiscCamInput = Object.freeze({ tip: 'roller', R: 0.04, q: 0.01, e: 0, Rr: 0.01 });

export type Vec = readonly [number, number];
export type LineLabel = { readonly kind: 'in-line' } | { readonly kind: 'offset'; readonly side: 'right' | 'left'; readonly size_m: number };
export interface CamEvent { readonly kind: 'lowest' | 'highest'; readonly theta_rad: number }

export interface DiscCamData {
  readonly baseRadius: number;
  /** The farthest the disc reaches from the turning centre, R + q. */
  readonly largestRadius: number;
  /** Knife edge and roller: the nearest and farthest the trace point comes to the turning centre. */
  readonly traceDistance?: readonly [number, number];
  /** Absent for a flat face. */
  readonly primeRadius?: number;
  /** The path of the trace point as seen from the cam. Absent for a flat face. */
  readonly pitchCurve?: { readonly centreCamFrame: Vec; readonly radius: number };
  /** Gap between the pitch circle and the disc. Roller only. */
  readonly pitchGap?: { readonly squareToCircles: number; readonly smallestAlongRay: number; readonly largestAlongRay: number };
  readonly lowestHeight: number;
  readonly highestHeight: number;
  readonly lift: number;
  /** The four angles are absent when the disc turns about its own centre: the follower never moves. */
  readonly lowestAngle?: number;
  readonly highestAngle?: number;
  readonly riseAngle?: number;
  readonly returnAngle?: number;
  readonly lineLabel: LineLabel;
  readonly events: readonly CamEvent[];
  /** Flat face only: the two ends of the range that `faceTouchOffset` covers in one turn, leftmost first. */
  readonly faceTouchRange?: readonly [number, number];
  /** In line only: the most by which a flat face stands above a knife edge on the same disc, and the cam angles where it does. */
  readonly flatKnifeGap?: { readonly gap: number; readonly theta_rad: readonly [number, number] };
}

export interface DiscCamPosition {
  readonly discCentre: Vec;
  readonly traceHeight: number;
  /** Measured up from the follower's lowest position over the whole turn. */
  readonly displacement: number;
  readonly tracePoint: Vec;
  readonly contactPoint: Vec;
  /** Flat face only: the touching point measured from the follower's line, plus to the right. */
  readonly faceTouchOffset?: number;
  readonly event?: 'lowest' | 'highest';
}

const TWO_PI = 2 * Math.PI;
/** A cursor this close to an event angle is at the event (SSOT 2.5). */
const EVENT_TOLERANCE_RAD = 1e-12;
const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const mm2 = (m: number) => (1000 * m).toFixed(2);
const wrap = (theta: number) => {
  const t = theta % TWO_PI;
  return (t < 0 ? t + TWO_PI : t) % TWO_PI + 0; // the second remainder catches a sum that rounds up to 2 pi, and + 0 turns -0 into 0
};

// Equations. Each takes checked numbers; the solvers below do the checking. `reach` is R for a knife edge and R + Rr for a roller.
export const discCentre = (q: number, theta: number): Vec => [q * Math.sin(theta), -q * Math.cos(theta)];
/** Equations (2) and (3): the trace point's height above the turning centre, knife edge or roller. */
export const traceHeight = (reach: number, q: number, e: number, theta: number): number => -q * Math.cos(theta) + Math.sqrt(reach * reach - (e - q * Math.sin(theta)) ** 2);
/** Equation (5): the height of a flat face, which does not depend on the follower's line. */
export const flatHeight = (R: number, q: number, theta: number): number => -q * Math.cos(theta) + R;

const LABEL = { R: 'Disc radius', q: 'Off-centre distance', Rr: 'Roller radius' } as const;
const rangeMessage = (key: keyof typeof LIMITS) =>
  key === 'e'
    ? 'Follower line must be a whole number of millimetres from 20 to the left to 20 to the right.'
    : `${LABEL[key]} must be a whole number of millimetres from ${Math.round(LIMITS[key].min * 1000)} to ${Math.round(LIMITS[key].max * 1000)}.`;

/** The value in whole millimetres, or the diagnostic that refuses it. */
function millimetres(value: unknown, key: keyof typeof LIMITS): number | Diagnostic {
  if (typeof value !== 'number' || !Number.isFinite(value)) return note('not-a-number', 'Enter a number.', key);
  const mm = Math.round(1000 * value), { min, max } = LIMITS[key];
  if (Math.abs(1000 * value - mm) > 1e-9 || mm < Math.round(1000 * min) || mm > Math.round(1000 * max)) return note(`${key}-range`, rangeMessage(key), key);
  return mm + 0;
}

interface Checked { readonly tip: Tip; readonly R: number; readonly q: number; readonly e: number; /** 0 unless the tip is a roller. */ readonly Rr: number }
type Validation = { ok: true; value: DiscCamInput } | { ok: false; diagnostics: Diagnostic[] };

function check(raw: unknown): { ok: true; value: Checked; params: DiscCamInput } | { ok: false; diagnostics: Diagnostic[] } {
  const unopenable = (code: string, ...fields: string[]) => ({ ok: false as const, diagnostics: [note(code, 'This case cannot be opened. The preset is shown instead.', ...fields)] });
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return unopenable('unknown-key', 'parameters');
  const given = raw as Record<string, unknown>;
  const unknown = Object.keys(given).filter((k) => !['tip', 'R', 'q', 'e', 'Rr'].includes(k));
  if (unknown.length) return unopenable('unknown-key', ...unknown);
  const tip = given.tip;
  if (tip !== 'knife' && tip !== 'roller' && tip !== 'flat') return unopenable('tip-unknown', 'tip');
  if ((tip === 'roller') !== (given.Rr !== undefined)) return unopenable('roller-key', 'Rr');

  const bad: Diagnostic[] = [], mm = { R: 0, q: 0, e: 0, Rr: 0 };
  for (const key of ['R', 'q', 'e', ...(tip === 'roller' ? (['Rr'] as const) : [])] as const) {
    const v = millimetres(given[key], key);
    if (typeof v === 'number') mm[key] = v;
    else bad.push(v);
  }
  if (bad.length) return { ok: false, diagnostics: bad };

  // The two cross-field rules are compared in whole millimetres, so that a line exactly on the limit is always refused.
  if (mm.q >= mm.R) return { ok: false, diagnostics: [note('q-not-inside', 'The turning point must be inside the disc. Make its distance from the disc centre smaller than the disc radius.', 'q', 'R')] };
  const limit = mm.R - mm.q + mm.Rr;
  if (tip !== 'flat' && Math.abs(mm.e) >= limit) {
    const what = tip === 'knife' ? 'knife edge' : 'roller';
    return { ok: false, diagnostics: [note('line-misses', `On this line the ${what} would lose the cam for part of the turn. Keep the line less than ${mm2(limit / 1000)} mm from the centre.`, 'e')] };
  }
  const value: Checked = { tip, R: mm.R / 1000, q: mm.q / 1000, e: mm.e / 1000, Rr: mm.Rr / 1000 };
  const params: DiscCamInput = { tip, R: value.R, q: value.q, e: value.e, ...(tip === 'roller' ? { Rr: value.Rr } : {}) };
  return { ok: true, value, params };
}

/** Rejects missing, non-finite, unknown and out-of-range input. The accepted value is rounded to whole millimetres. */
export function validate(raw: unknown): Validation {
  const c = check(raw);
  return c.ok ? { ok: true, value: c.params } : c;
}

/** Equations (6) to (8), and (5) for a flat face. */
function extremes({ tip, R, q, e, Rr }: Checked) {
  const reach = R + Rr;
  if (tip === 'flat') return { low: R - q, high: R + q, thetaLow: 0, thetaHigh: Math.PI, rise: Math.PI };
  const near = Math.asin(e / (reach - q)), far = Math.asin(e / (reach + q));
  return {
    low: Math.sqrt((reach - q) ** 2 - e * e), high: Math.sqrt((reach + q) ** 2 - e * e),
    thetaLow: wrap(-near), thetaHigh: wrap(Math.PI - far), rise: Math.PI + near - far,
  };
}

export function solve(input: DiscCamInput): Outcome<DiscCamData> {
  const c = check(input);
  if (!c.ok) return { status: 'invalid-input', diagnostics: c.diagnostics };
  const v = c.value, { tip, R, q, e, Rr } = v, x = extremes(v), moves = q > 0, roller = tip === 'roller';
  const data: DiscCamData = {
    baseRadius: R - q,
    largestRadius: R + q,
    ...(tip === 'flat' ? {} : { traceDistance: [R + Rr - q, R + Rr + q] as const, primeRadius: R - q + Rr, pitchCurve: { centreCamFrame: [0, -q + 0] as const, radius: R + Rr } }),
    // Along a line from the turning centre the gap is smallest on the line through both centres and largest square to it.
    ...(roller ? { pitchGap: { squareToCircles: Rr, smallestAlongRay: Rr, largestAlongRay: Math.sqrt((R + Rr) ** 2 - q * q) - Math.sqrt(R * R - q * q) } } : {}),
    lowestHeight: x.low, highestHeight: x.high, lift: x.high - x.low,
    ...(moves ? { lowestAngle: x.thetaLow, highestAngle: x.thetaHigh, riseAngle: x.rise, returnAngle: TWO_PI - x.rise } : {}),
    lineLabel: e === 0 ? { kind: 'in-line' } : { kind: 'offset', side: e > 0 ? 'right' : 'left', size_m: Math.abs(e) },
    events: moves ? [{ kind: 'lowest', theta_rad: x.thetaLow }, { kind: 'highest', theta_rad: x.thetaHigh }] : [],
    // q sin(theta) - e runs between these two values: the disc centre goes q to each side of the turning centre.
    ...(tip === 'flat' ? { faceTouchRange: [-q - e + 0, q - e + 0] as const } : {}),
    // In line the flat face's height less the knife edge's is R - sqrt(R^2 - q^2 sin^2 theta): most where sin theta is 1 or -1.
    ...(moves && e === 0 ? { flatKnifeGap: { gap: R - Math.sqrt(R * R - q * q), theta_rad: [Math.PI / 2, (3 * Math.PI) / 2] as const } } : {}),
  };
  return { status: 'valid', data, diagnostics: moves ? [] : [note('no-lift', 'This disc turns about its own centre, so the follower does not move.', 'q')] };
}

/** The follower at one cam angle. Any finite angle is accepted: one whole turn brings the same position. */
export function query(input: DiscCamInput, theta_rad: number): Outcome<DiscCamPosition> {
  const c = check(input);
  if (!c.ok) return { status: 'invalid-input', diagnostics: c.diagnostics };
  if (!Number.isFinite(theta_rad)) return { status: 'invalid-input', diagnostics: [note('not-a-number', 'Enter a number.', 'theta')] };
  const v = c.value, { tip, R, q, e, Rr } = v, theta = wrap(theta_rad), x = extremes(v), centre = discCentre(q, theta);
  const y = tip === 'flat' ? flatHeight(R, q, theta) : traceHeight(R + Rr, q, e, theta);
  const contact: Vec =
    tip === 'flat' ? [centre[0] + 0, y]
    : tip === 'knife' ? [e, y]
    : [centre[0] + (R * (e - centre[0])) / (R + Rr), centre[1] + (R * (y - centre[1])) / (R + Rr)];
  const at = (angle: number) => q > 0 && Math.min(wrap(theta - angle), wrap(angle - theta)) <= EVENT_TOLERANCE_RAD;
  const event = at(x.thetaLow) ? 'lowest' : at(x.thetaHigh) ? 'highest' : undefined;
  return {
    status: 'valid', diagnostics: [],
    data: {
      discCentre: centre, traceHeight: y,
      displacement: Math.max(0, y - x.low), // never negative; a rounding error at the lowest position must not read as -0.00
      tracePoint: [e, y], contactPoint: contact,
      ...(tip === 'flat' ? { faceTouchOffset: centre[0] - e } : {}),
      ...(event ? { event } : {}),
    },
  };
}

// The classification model `c01-follower-class` (SSOT 2.8): words only, no quantities are made up.
export type Motion = 'slides' | 'swings';
export interface ClassifyInput {
  readonly motion: Motion;
  readonly tip: Tip;
  /** Sliding followers only, in metres, plus to the right. */
  readonly e?: number;
}
export interface FollowerClass {
  readonly moves: Motion;
  readonly touches: 'knife edge' | 'roller' | 'flat face';
  /** 'not used' for a swinging follower. */
  readonly line: string;
  readonly lineLabel?: LineLabel;
}
const TOUCHES = { knife: 'knife edge', roller: 'roller', flat: 'flat face' } as const;

export function classifyFollower(input: ClassifyInput): Outcome<FollowerClass> {
  const refuse = (code: string, message: string, field: string): Outcome<FollowerClass> => ({ status: 'invalid-input', diagnostics: [note(code, message, field)] });
  const unknown = Object.keys(input).filter((k) => !['motion', 'tip', 'e'].includes(k));
  if (unknown.length) return refuse('unknown-key', 'This case cannot be opened. The preset is shown instead.', unknown[0]!);
  const { motion, tip, e } = input;
  if (motion !== 'slides' && motion !== 'swings') return refuse('motion-unknown', 'Say whether the follower slides or swings.', 'motion');
  if (!Object.hasOwn(TOUCHES, tip)) return refuse('tip-unknown', 'Say what touches the cam: a knife edge, a roller or a flat face.', 'tip');
  if (motion === 'swings') {
    if (e !== undefined) return refuse('line-given-for-swinging', 'A swinging follower has no line of sliding, so leave the line out.', 'e');
    return { status: 'valid', diagnostics: [], data: { moves: motion, touches: TOUCHES[tip], line: 'not used' } };
  }
  if (typeof e !== 'number' || !Number.isFinite(e)) return refuse('not-a-number', 'Enter a number.', 'e');
  const size = Number((1000 * Math.abs(e)).toFixed(2));
  const lineLabel: LineLabel = e === 0 ? { kind: 'in-line' } : { kind: 'offset', side: e > 0 ? 'right' : 'left', size_m: Math.abs(e) };
  const line = lineLabel.kind === 'in-line' ? 'in line' : `offset ${size} mm to the ${lineLabel.side}`;
  return { status: 'valid', diagnostics: [], data: { moves: motion, touches: TOUCHES[tip], line, lineLabel } };
}
