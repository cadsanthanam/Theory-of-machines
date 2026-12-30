// C05 science: judging a cam against a pressure-angle limit and against undercutting, and finding the least change that meets the rule.
// Every cam quantity is asked of its owner: C02 (the motion laws), C03 (translating follower) and C04 (swinging follower). Nothing of theirs
// is derived again here. C05 owns the limit check, the sweeps, the searches of topic SSOT 2.4, the costs and the curvature rules of 2.2 and
// 2.3. SI in, SI out. No React, no drawing.
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { LAWS, solve as solveMotion } from '../C02-follower-motion-laws/model';
import type { LawKey, MotionInput, StrokePeaks } from '../C02-follower-motion-laws/model';
import * as translating from '../C03-translating-cam-profiles/model';
import type { Cam, CamData, CamInput, CamPosition, PressurePeak, Verdict } from '../C03-translating-cam-profiles/model';
import * as swinging from '../C04-oscillating-roller-cam/model';
import type { SwingCamData, SwingCamInput, SwingPosition } from '../C04-oscillating-roller-cam/model';

export const MODEL_ID = 'c05-cam-design';
export const MODEL_VERSION = '0.1.0-draft';
export const CONVENTION_ID = 'C-xy-ccw-v1';

const TWO_PI = 2 * Math.PI;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const degreesOf = (angle: number) => (angle * 180) / Math.PI;

export const CAM_MODELS = ['c03-translating-cam', 'c04-swinging-roller-cam'] as const;
export const CHANGES = ['base-radius', 'roller-radius', 'offset', 'stroke-angle', 'law'] as const;
export type Change = (typeof CHANGES)[number];
/** The model's range for the limit (SSOT 2.6). The learner's field is narrower. */
export const LIMITS = { limit: { min: rad(10), max: rad(60) } } as const;
/** The search of each change: the grid step, and the range used when none is given. */
export const SEARCH_STEP = { 'base-radius': 0.001, 'roller-radius': 0.001, offset: 0.0005, 'stroke-angle': rad(1) } as const;
/** The rows of the fixed tables (SSOT 2.7). */
export const SWEEPS = {
  'base-radius': [0.02, 0.03, 0.04, 0.05, 0.06],
  'roller-radius': [0.005, 0.01, 0.012, 0.013, 0.015, 0.02, 0.03],
  offset: [-0.015, -0.01, -0.005, 0, 0.005, 0.01, 0.015],
  'stroke-angle': [90, 60, 45, 40, 35, 30].map(rad),
} as const;
/** The owners' verdicts in this topic's words (SSOT 2.3). */
export const VERDICT_NAMES: Record<Verdict, string> = { follows: 'not undercut', 'sharp-point': 'pointed', 'turns-back': 'undercut' };

// The curvature rules this topic teaches (SSOT 2.2, 2.3). Convex is positive.
/** (1): the pitch curve's curvature for a translating follower. `d` is the start height, `e` the offset. */
export const pitchCurvature = (d: number, e: number, s: number, s1: number, s2: number): number => {
  const r = d + s;
  return (r * (r - s2) + (s1 - e) * (2 * s1 - e)) / (r * r + (s1 - e) ** 2) ** 1.5;
};
/** The nose formula: the radius of curvature where the displacement is level, `r` being the pitch radius there. */
export const noseRadius = (r: number, s2: number): number => (r * r) / (r - s2);
/** The pitch radius at which the nose formula gives the roller radius, the pointed case. Needs s'' < 0. */
export const pointedNoseReach = (rollerRadius: number, s2: number): number => (rollerRadius + Math.sqrt(rollerRadius * rollerRadius - 4 * rollerRadius * s2)) / 2;
/** The cam's own radius where the pitch curve is convex with radius `rho`. */
export const camRadius = (rho: number, rollerRadius: number): number => rho - rollerRadius;
/** The least base circle of an in-line cam that only just comes to a point at its tip: the pointed radius less the lift and the roller. */
export const pointedBaseRadius = (rollerRadius: number, lift: number, s2: number): number => pointedNoseReach(rollerRadius, s2) - lift - rollerRadius;
/** Whether a pressure angle is over the limit. An angle at the limit, to rounding, meets it. */
export const overLimit = (angle: number, limit: number): boolean => Math.abs(angle) > limit + 1e-12;
/** The cam's curvature from the pitch curve's. */
export const camCurvature = (kappa: number, rollerRadius: number): number => kappa / (1 - rollerRadius * kappa);

interface Common {
  readonly limit: number;
  readonly change: Change;
  /** The search range, in the change's own unit. For the offset it is a distance from the centre line, toward the side that helps. */
  readonly searchFrom?: number;
  readonly searchTo?: number;
}
export type DesignInput =
  | (Common & { readonly camModel: 'c03-translating-cam'; readonly cam: CamInput })
  | (Common & { readonly camModel: 'c04-swinging-roller-cam'; readonly cam: SwingCamInput });

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const UNOPENABLE = 'This case cannot be opened. The preset is shown instead.';
const KEYS = ['camModel', 'cam', 'limit', 'change', 'searchFrom', 'searchTo'];
const within = (x: number, { min, max }: { min: number; max: number }) => x >= min - 1e-12 && x <= max + 1e-12;

type Refusal = { ok: false; status: 'invalid-input' | 'unsupported'; diagnostics: Diagnostic[] };
const bad = (...diagnostics: Diagnostic[]): Refusal => ({ ok: false, status: 'invalid-input', diagnostics });
/** An owner's refusal keeps its code and sentence; its fields are named inside `cam`. */
const fromOwner = (r: { status: 'invalid-input' | 'unsupported'; diagnostics: Diagnostic[] }): Refusal =>
  ({ ok: false, status: r.status, diagnostics: r.diagnostics.map((d) => ({ ...d, fields: d.fields.map((f) => `cam.${f}`) })) });

/** The values a search range may take: the owner's own domain (SSOT 2.6). */
const SEARCH_DOMAIN = {
  'base-radius': { ...translating.LIMITS.baseRadius, code: 'base-range' },
  'roller-radius': { ...translating.LIMITS.rollerRadius, code: 'roller-range' },
  offset: { min: 0, max: translating.LIMITS.offset.max, code: 'offset-range' },
  'stroke-angle': { min: rad(10), max: rad(340), code: 'rise-range' },
} as const;

export function validate(raw: unknown): { ok: true; value: DesignInput } | Refusal {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return bad(note('missing-key', UNOPENABLE, 'camModel', 'cam', 'limit', 'change'));
  const given = raw as Record<string, unknown>;
  const unknown = Object.keys(given).filter((k) => !KEYS.includes(k));
  if (unknown.length) return bad(note('unknown-key', UNOPENABLE, ...unknown));
  const missing = ['camModel', 'cam', 'limit', 'change'].filter((k) => given[k] === undefined);
  if (missing.length) return bad(note('missing-key', UNOPENABLE, ...missing));
  const { camModel, change } = given;
  if (!(CAM_MODELS as readonly unknown[]).includes(camModel)) return bad(note('unknown-cam-model', UNOPENABLE, 'camModel'));
  const nan = ['limit', 'searchFrom', 'searchTo'].filter((k) => given[k] !== undefined && !(typeof given[k] === 'number' && Number.isFinite(given[k])));
  if (nan.length) return bad(note('not-a-number', 'Enter a number.', ...nan));
  if (!within(given.limit as number, LIMITS.limit)) return bad(note('limit-range', 'The limit must be from 10° to 60°.', 'limit'));
  if (!(CHANGES as readonly unknown[]).includes(change)) return bad(note('unknown-change', UNOPENABLE, 'change'));
  if (camModel === 'c04-swinging-roller-cam' && change !== 'law')
    return bad(note('search-needs-translating', 'For a swinging follower, try the offered changes one by one; this lab does not search them.', 'change'));

  const from = given.searchFrom as number | undefined, to = given.searchTo as number | undefined;
  if (from !== undefined && to !== undefined && !(from < to)) return bad(note('range-order', 'The search must start below where it ends.', 'searchFrom', 'searchTo'));

  const owned = camModel === 'c03-translating-cam' ? translating.validate(given.cam) : swinging.validate(given.cam);
  if (!owned.ok) return fromOwner(owned);
  if (camModel === 'c03-translating-cam') {
    // A change that the follower does not have is not offered for it.
    const follower = (owned.value as CamInput).follower;
    if ((change === 'roller-radius' && follower !== 'roller') || (change === 'offset' && follower === 'flat-face'))
      return bad(note('unknown-change', UNOPENABLE, 'change'));
  }
  if (change !== 'law') {
    const domain = SEARCH_DOMAIN[change as Exclude<Change, 'law'>];
    const outside = ([['searchFrom', from], ['searchTo', to]] as const).filter(([, x]) => x !== undefined && !within(x, domain)).map(([k]) => k);
    if (outside.length) return bad(note(domain.code, 'The search must stay inside the range the cam allows.', ...outside));
  }
  const value = {
    camModel, cam: owned.value, limit: given.limit as number, change: change as Change,
    ...(from !== undefined ? { searchFrom: from } : {}), ...(to !== undefined ? { searchTo: to } : {}),
  } as DesignInput;
  return { ok: true, value };
}

export interface LimitRow {
  readonly stroke: 'rise' | 'return';
  /** The largest size of the pressure angle on the stroke, and where. */
  readonly size: number; readonly camAngle: number; readonly signed: number;
  readonly margin: number; readonly meets: boolean;
}
export interface FlatFaceCheck {
  readonly faceRight: number; readonly faceLeft: number; readonly faceWidth: number;
  /** The least value of Rb + s + s″ and where. */
  readonly leastRadius: number; readonly leastRadiusAt: number;
  readonly baseRadiusMustExceed: number;
}
export interface Curvature {
  readonly verdict: Verdict; readonly name: string;
  readonly leastTravelRate: number; readonly leastTravelRateAt: number;
  readonly turnBackIntervals: readonly (readonly [number, number])[];
  /** Knife edge and roller, unless the pitch curve has corners. */
  readonly leastPitchCurveRadius?: { readonly radius: number; readonly camAngle: number; readonly camRadiusThere: number };
  readonly flatFace?: FlatFaceCheck;
}
export interface SweepRow {
  /** The value of the changed variable. */
  readonly value: number;
  /** The owner's code, when it refuses this value. */
  readonly refused?: string;
  readonly rise?: number; readonly return?: number;
  readonly leastPitchCurveRadius?: number; readonly camRadiusThere?: number;
  readonly flatFaceBaseLimit?: number;
  readonly verdict?: Verdict;
}
export interface SearchResult {
  readonly state: 'found' | 'already-meets' | 'not-in-range' | 'non-monotone';
  readonly value: number | null;
  /** The next whole millimetre (or degree) at or above the value found, as a size. */
  readonly leastWhole?: number;
  readonly from: number; readonly to: number;
  readonly gridPoints: number; readonly crossings: number;
  /** The rule at each grid point: met where the margin is zero or more. */
  readonly grid: readonly { readonly x: number; readonly margin: number }[];
  /** Non-monotone only: the grid points at which the rule changes. */
  readonly crossingsAt?: readonly number[];
}
export interface Search {
  readonly forLimit?: SearchResult;
  /** Base radius only. */
  readonly noUndercut?: SearchResult;
  /** Base radius only: the larger of the two, when both have a value. */
  readonly combined?: { readonly value: number; readonly leastWhole: number; readonly governs: 'limit' | 'undercut' };
  /** Offset only: -1 is to the left of the cam centre. */
  readonly side?: -1 | 1;
  /** The stroke the rule is applied to (offset and stroke angle). */
  readonly stroke?: 'rise' | 'return';
}
export interface Costs {
  /** The cam that the search arrives at. */
  readonly value: number;
  readonly rise: number; readonly return: number;
  readonly camRadiusThere?: number;
  readonly verdict: Verdict;
  /** Base and roller: how much larger the prime circle is. */
  readonly sizeChange?: number;
  /** Stroke angle: how much of the bottom dwell it takes, and what is left. */
  readonly dwellLost?: number; readonly bottomDwell?: number;
}
export interface LawStroke {
  readonly stroke: 'rise' | 'return';
  /** Largest sizes: m/s, m/s² and m/s³ for a sliding follower; rad/s and rad/s² for a swinging one, which has no jerk figure. */
  readonly velocity: number; readonly acceleration: number; readonly jerk?: number;
  readonly pressureAngle?: number; readonly camAngle?: number;
  /** The smallest convex radius of the pitch curve on this stroke alone (knife edge and roller, no corners). */
  readonly leastPitchCurveRadius?: number;
}
export interface LawRow {
  readonly law: LawKey;
  readonly refused?: string;
  readonly strokes?: readonly LawStroke[];
  /** The step in acceleration at each join, after minus before. */
  readonly stepsInAcceleration?: readonly { readonly angle: number; readonly step: number }[];
  readonly leastPitchCurveRadius?: number; readonly camRadiusThere?: number;
  readonly flatFaceBaseLimit?: number;
  readonly verdict?: Verdict;
}
export interface DesignData {
  readonly camModel: DesignInput['camModel'];
  readonly change: Change;
  readonly limit: number;
  /** Empty for a flat face, whose pressure angle is zero by its shape. */
  readonly limitCheck: readonly LimitRow[];
  readonly curvature: Curvature;
  readonly sweep?: readonly SweepRow[];
  readonly search?: Search;
  readonly costs?: Costs;
  readonly laws?: readonly LawRow[];
}

const sizeOn = (peaks: readonly { stroke: string; size: number }[], stroke: 'rise' | 'return') => peaks.find((p) => p.stroke === stroke)!.size;
const largest = (peaks: readonly PressurePeak[]) => Math.max(0, ...peaks.map((p) => p.size));
const corners = (cam: Cam) => cam.motion.joins.some((j) => j.class === 'velocity-step');

/** The cam with one variable changed. A longer or shorter stroke takes its angle from the bottom dwell. */
function changed(cam: CamInput, change: Exclude<Change, 'law'>, x: number, stroke: 'rise' | 'return'): CamInput {
  if (change === 'base-radius') return { ...cam, baseRadius: x };
  if (change === 'roller-radius') return { ...cam, rollerRadius: x };
  if (change === 'offset') return { ...cam, offset: x };
  const key = stroke === 'rise' ? 'riseAngle' : 'returnAngle', p = cam.program;
  const bottomDwell = p.bottomDwell - (x - p[key]);
  return { ...cam, program: { ...p, [key]: x, bottomDwell: Math.abs(bottomDwell) < 1e-9 ? 0 : bottomDwell } };
}

/** Grid, one crossing, bisection (SSOT 2.4). A value the owner refuses does not meet the rule. */
function searchFor(rule: (x: number) => number, from: number, to: number, step: number, whole: number): SearchResult {
  const count = Math.max(1, Math.ceil((to - from) / step - 1e-9));
  const xs = Array.from({ length: count + 1 }, (_, i) => (i === count ? to : from + i * step));
  const grid = xs.map((x) => ({ x, margin: rule(x) }));
  const meets = grid.map((g) => g.margin >= 0);
  const flips = meets.flatMap((m, i) => (i > 0 && m !== meets[i - 1] ? [i] : []));
  const shared = { from, to, gridPoints: grid.length, crossings: flips.length, grid };
  const rounded = (x: number) => Math.ceil(Math.abs(x) / whole - 1e-6);
  if (meets.every(Boolean)) return { ...shared, state: 'already-meets', value: from };
  if (!meets.some(Boolean)) return { ...shared, state: 'not-in-range', value: null };
  if (flips.length !== 1 || !meets.at(-1)) return { ...shared, state: 'non-monotone', value: null, crossingsAt: flips.map((i) => xs[i]!) };
  let lo = xs[flips[0]! - 1]!, hi = xs[flips[0]!]!;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (mid <= lo || mid >= hi) break;
    if (rule(mid) >= 0) hi = mid;
    else lo = mid;
  }
  return { ...shared, state: 'found', value: hi, leastWhole: rounded(hi) };
}

const built = (cam: CamInput): Cam | null => {
  const made = translating.prepare(cam);
  return made.ok ? made.cam : null;
};

/** The rows of the fixed table for one change. */
function sweepOf(cam: CamInput, change: Exclude<Change, 'law'>, stroke: 'rise' | 'return'): SweepRow[] {
  return SWEEPS[change].map((value): SweepRow => {
    const made = translating.prepare(changed(cam, change, value, stroke));
    if (!made.ok) return { value, refused: made.diagnostics[0]!.code };
    const verdict = translating.profileVerdict(made.cam);
    if (made.cam.input.follower === 'flat-face')
      return { value, verdict: verdict.verdict, flatFaceBaseLimit: Math.max(0, made.cam.input.baseRadius - verdict.leastTravelRate) + 0 };
    const peaks = translating.pressurePeaks(made.cam), least = corners(made.cam) ? undefined : translating.leastPitchCurveRadius(made.cam);
    return {
      value, rise: sizeOn(peaks, 'rise'), return: sizeOn(peaks, 'return'), verdict: verdict.verdict,
      ...(least ? { leastPitchCurveRadius: least.radius, camRadiusThere: least.camRadiusThere } : {}),
    };
  });
}

/** The strokes a search or a stroke change acts on: the one whose largest pressure angle is larger. */
export const strokeActedOn = (peaks: readonly PressurePeak[]): 'rise' | 'return' => (peaks.length && sizeOn(peaks, 'return') > sizeOn(peaks, 'rise') ? 'return' : 'rise');

function searchOf(input: CamInput, change: Exclude<Change, 'law'>, limit: number, givenFrom: number | undefined, givenTo: number | undefined, peaks: readonly PressurePeak[]): Search {
  const stroke = strokeActedOn(peaks), step = SEARCH_STEP[change];
  const margin = (cam: CamInput, on?: 'rise' | 'return') => {
    const made = built(cam);
    if (!made) return -Math.PI;
    const found = translating.pressurePeaks(made);
    return limit - (on ? sizeOn(found, on) : largest(found));
  };
  if (change === 'base-radius') {
    const from = givenFrom ?? 0.005, to = givenTo ?? 0.2;
    const forLimit = searchFor((x) => margin(changed(input, change, x, stroke)), from, to, step, 0.001);
    const noUndercut = searchFor((x) => {
      const made = built(changed(input, change, x, stroke));
      return made ? translating.leastTravelRate(made).value : -1;
    }, from, to, step, 0.001);
    if (forLimit.value === null || noUndercut.value === null) return { forLimit, noUndercut };
    const governs = forLimit.value >= noUndercut.value ? 'limit' : 'undercut', value = Math.max(forLimit.value, noUndercut.value);
    return { forLimit, noUndercut, combined: { value, leastWhole: Math.ceil(value * 1000 - 1e-6), governs } };
  }
  if (change === 'roller-radius')
    return { forLimit: searchFor((x) => margin(changed(input, change, x, stroke)), givenFrom ?? 0.001, givenTo ?? 0.1, step, 0.001) };
  if (change === 'offset') {
    // From the centre line, toward whichever side lowers the larger stroke.
    const centred = built({ ...input, offset: 0 });
    const on = centred ? strokeActedOn(translating.pressurePeaks(centred)) : stroke;
    const side: -1 | 1 = margin({ ...input, offset: -step }, on) >= margin({ ...input, offset: step }, on) ? -1 : 1;
    const found = searchFor((x) => margin({ ...input, offset: side * x + 0 }, on), givenFrom ?? 0, givenTo ?? 0.015, step, 0.001);
    return { forLimit: found.value === null ? found : { ...found, value: side * found.value + 0 }, side, stroke: on };
  }
  const p = input.program, now = stroke === 'rise' ? p.riseAngle : p.returnAngle;
  const from = givenFrom ?? now, to = givenTo ?? Math.min(now + p.bottomDwell, rad(340));
  if (!(from < to)) {
    const at = margin(input, stroke);
    return { forLimit: { state: at >= 0 ? 'already-meets' : 'not-in-range', value: at >= 0 ? from : null, from, to: from, gridPoints: 1, crossings: 0, grid: [{ x: from, margin: at }] }, stroke };
  }
  return { forLimit: searchFor((x) => margin(changed(input, change, x, stroke), stroke), from, to, step, rad(1)), stroke };
}

/**
 * The offset at which the rise and the return reach the same largest pressure angle, found between the two ends of the search range by
 * bisection; null where the range holds no such offset.
 */
export function equalStrokesOffset(input: CamInput): { readonly offset: number; readonly pressureAngle: number } | null {
  const sizes = (offset: number) => {
    const made = built({ ...input, offset });
    return made ? translating.pressurePeaks(made) : null;
  };
  const gap = (offset: number) => {
    const peaks = sizes(offset);
    return peaks ? sizeOn(peaks, 'rise') - sizeOn(peaks, 'return') : NaN;
  };
  let lo = -0.015, hi = 0.015;
  if (!(gap(lo) > 0 && gap(hi) < 0) && !(gap(lo) < 0 && gap(hi) > 0)) return null;
  const below = gap(lo) < 0;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (gap(mid) < 0 === below) lo = mid;
    else hi = mid;
  }
  return { offset: hi, pressureAngle: sizeOn(sizes(hi)!, 'rise') };
}

/** The stroke angle, shorter than the one given, at which the cam comes to a point; null where no stroke from 10° up does. */
export function pointedStrokeAngle(input: CamInput, stroke: 'rise' | 'return'): number | null {
  const now = stroke === 'rise' ? input.program.riseAngle : input.program.returnAngle;
  const found = searchFor((x) => {
    const made = built(changed(input, 'stroke-angle', x, stroke));
    return made ? translating.leastTravelRate(made).value : -1;
  }, rad(10), now, SEARCH_STEP['stroke-angle'], rad(1));
  return found.state === 'found' ? found.value : null;
}

function costsOf(input: CamInput, change: Exclude<Change, 'law'>, search: Search): Costs | undefined {
  const value = change === 'base-radius' ? search.combined?.value : search.forLimit?.value;
  if (value === undefined || value === null) return undefined;
  const stroke = search.stroke ?? 'return', made = built(changed(input, change, value, stroke));
  if (!made) return undefined;
  const peaks = translating.pressurePeaks(made), least = corners(made) ? undefined : translating.leastPitchCurveRadius(made);
  const p = input.program, q = made.input.program;
  return {
    value, rise: sizeOn(peaks, 'rise'), return: sizeOn(peaks, 'return'), verdict: translating.profileVerdict(made).verdict,
    ...(least ? { camRadiusThere: least.camRadiusThere } : {}),
    ...(change === 'base-radius' ? { sizeChange: value - input.baseRadius } : change === 'roller-radius' ? { sizeChange: value - input.rollerRadius! } : {}),
    ...(change === 'stroke-angle' ? { dwellLost: stroke === 'rise' ? q.riseAngle - p.riseAngle : q.returnAngle - p.returnAngle, bottomDwell: q.bottomDwell } : {}),
  };
}

const peaksOfMotion = (input: MotionInput): readonly StrokePeaks[] => {
  const run = solveMotion(input);
  if (run.status !== 'valid' && run.status !== 'event-limited') throw new Error('C02 refused a program it had accepted');
  return run.data.strokePeaks;
};

/** Every law of C02 on both strokes of a sliding follower's cam, as far as C03 offers it. */
function slidingLaws(input: CamInput): LawRow[] {
  return LAWS.map((law): LawRow => {
    const made = translating.prepare({ ...input, program: { ...input.program, riseLaw: law, returnLaw: law } });
    if (!made.ok) return { law, refused: made.diagnostics[0]!.code };
    const cam = made.cam, flat = cam.input.follower === 'flat-face';
    const peaks = flat ? [] : translating.pressurePeaks(cam), verdict = translating.profileVerdict(cam);
    const least = flat || corners(cam) ? undefined : translating.leastPitchCurveRadius(cam);
    return {
      law,
      strokes: peaksOfMotion(cam.motion.input).map((m) => {
        const phi = peaks.find((p) => p.stroke === m.stroke);
        const own = flat || corners(cam) ? null : translating.leastPitchCurveRadiusOn(cam, m.stroke);
        return { stroke: m.stroke, velocity: m.velocity, acceleration: m.acceleration, jerk: m.jerk, ...(phi ? { pressureAngle: phi.size, camAngle: phi.camAngle } : {}), ...(own ? { leastPitchCurveRadius: own.radius } : {}) };
      }),
      stepsInAcceleration: cam.motion.joins.map((j) => ({ angle: j.angle, step: j.steps.a })),
      ...(least ? { leastPitchCurveRadius: least.radius, camRadiusThere: least.camRadiusThere } : {}),
      ...(flat ? { flatFaceBaseLimit: Math.max(0, cam.input.baseRadius - verdict.leastTravelRate) + 0 } : {}),
      verdict: verdict.verdict,
    };
  });
}

/** The same for a swinging follower, from C04. */
function swingingLaws(input: SwingCamInput): LawRow[] {
  return LAWS.map((law): LawRow => {
    const next: SwingCamInput = { ...input, program: { ...input.program, riseLaw: law, returnLaw: law } };
    const made = swinging.prepare(next), run = swinging.solve(next);
    if (!made.ok) return { law, refused: made.diagnostics[0]!.code };
    if (run.status !== 'valid' && run.status !== 'event-limited') return { law, refused: run.diagnostics[0]!.code };
    const data = run.data, scale = next.program.swing / swinging.NOMINAL_LIFT_M;
    return {
      law,
      strokes: data.rates.map((r) => {
        const phi = data.pressurePeaks.find((p) => p.stroke === r.stroke)!;
        return { stroke: r.stroke, velocity: r.angularVelocity, acceleration: r.angularAcceleration, pressureAngle: phi.size, camAngle: phi.camAngle };
      }),
      stepsInAcceleration: made.cam.motion.joins.map((j) => ({ angle: j.angle, step: scale * j.steps.a })),
      leastPitchCurveRadius: data.leastPitchCurveRadius.radius, camRadiusThere: data.leastPitchCurveRadius.camRadiusThere,
      verdict: data.profileVerdict.verdict,
    };
  });
}

const oneDecimal = (angle: number) => degreesOf(angle).toFixed(1);
const mm = (length: number) => (1000 * length).toFixed(2);

/** The sentences of SSOT 2.8 for the limit and the cam's shape. */
function judgement(limit: number, rows: readonly LimitRow[], curvature: Curvature, rollerRadius: number | undefined, ownNotes: readonly Diagnostic[]): Diagnostic[] {
  const notes: Diagnostic[] = [];
  const top = [...rows].sort((a, b) => b.size - a.size)[0];
  if (top) {
    notes.push(rows.every((r) => r.meets)
      ? note('meets-limit', `Both strokes stay under ${oneDecimal(limit).replace(/\.0$/, '')}°: the largest is ${oneDecimal(top.size)}° on the ${top.stroke}.`, 'limit')
      : note('over-limit', `The ${top.stroke} reaches ${oneDecimal(top.size)}°, over the ${oneDecimal(limit).replace(/\.0$/, '')}° line. Choose one change to bring it under.`, 'limit'));
  }
  const least = curvature.leastPitchCurveRadius;
  if (curvature.flatFace) notes.push(...ownNotes);
  else if (curvature.verdict === 'turns-back' && least && rollerRadius !== undefined)
    notes.push(note('turns-back', `This cam is undercut. Near ${oneDecimal(least.camAngle)}° the pitch curve bends round more tightly (${mm(least.radius)} mm) than the roller (${mm(rollerRadius)} mm), so the cam the roller needs turns back on itself and cannot be cut.`, 'cam.rollerRadius', 'cam.baseRadius'));
  else if (curvature.verdict === 'sharp-point')
    notes.push(note('sharp-point', `The cam comes to a point at ${oneDecimal(curvature.leastTravelRateAt)}°: the roller can still follow it, but only just.`, 'cam.baseRadius'));
  return notes;
}

const VARIABLE: Record<Exclude<Change, 'law'>, string> = { 'base-radius': 'base circle radius', 'roller-radius': 'roller radius', offset: 'offset', 'stroke-angle': 'stroke angle' };

/** The sentences of SSOT 2.8 for a search. */
function searchNote(change: Exclude<Change, 'law'>, result: SearchResult, rule: 'forLimit' | 'noUndercut'): Diagnostic {
  const angle = change === 'stroke-angle';
  const show = (x: number) => (angle ? `${oneDecimal(x)}°` : `${mm(Math.abs(x))} mm`);
  const name = VARIABLE[change], field = `search.${rule}`;
  if (result.state === 'found')
    return note('search-found', `The least ${name} that meets the rule is ${show(result.value!)}; in whole ${angle ? `degrees, ${result.leastWhole}°` : `millimetres, ${result.leastWhole} mm`}.`, field);
  if (result.state === 'already-meets') return note('already-meets', `The cam already meets the rule at ${show(result.from)}.`, field);
  if (result.state === 'not-in-range') return note('not-in-range', `No ${name} up to ${show(result.to)} meets the rule. Try another change.`, field);
  const met = result.grid.filter((g) => g.margin >= 0);
  return note('non-monotone', `Here the angle rises and falls as ${name} changes, so there is no single least value. The rule is met between ${show(met[0]!.x)} and ${show(met.at(-1)!.x)}.`, field);
}

const limitRows = (peaks: readonly { stroke: 'rise' | 'return'; size: number; camAngle: number; signed: number }[], limit: number): LimitRow[] =>
  peaks.map((p) => ({ stroke: p.stroke, size: p.size, camAngle: p.camAngle, signed: p.signed, margin: limit - p.size, meets: p.size <= limit + 1e-12 }));

function curvatureOf(data: CamData | SwingCamData, baseRadius: number): Curvature {
  const v = data.profileVerdict;
  const face = 'flatFace' in data ? data.flatFace : undefined;
  return {
    verdict: v.verdict, name: VERDICT_NAMES[v.verdict], leastTravelRate: v.leastTravelRate, leastTravelRateAt: v.leastTravelRateAt, turnBackIntervals: v.turnBackIntervals,
    ...(data.leastPitchCurveRadius ? { leastPitchCurveRadius: data.leastPitchCurveRadius } : {}),
    ...(face ? {
      flatFace: {
        faceRight: face.furthestRight.offset, faceLeft: -face.furthestLeft.offset + 0, faceWidth: face.faceWidth,
        leastRadius: face.leastRadius, leastRadiusAt: face.leastRadiusAt,
        baseRadiusMustExceed: Math.max(0, baseRadius - face.leastRadius),
      },
    } : {}),
  };
}

/** A cam over the limit or undercut is still a valid calculation: the judgement is data (SSOT 2.8). */
export function solve(input: DesignInput): Outcome<DesignData> {
  return evaluate(input, true);
}

/** `solve` without what the change asks for (the law comparison, or the sweep, search and costs): the limit check, the curvature and the
 *  judgement, which do not depend on the change. A reader that wants only those is spared solving the cam many times over. */
export function judge(input: DesignInput): Outcome<DesignData> {
  return evaluate(input, false);
}

function evaluate(input: DesignInput, asked: boolean): Outcome<DesignData> {
  const checked = validate(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const design = checked.value, { limit, change } = design;
  const shared = { camModel: design.camModel, change, limit };

  if (design.camModel === 'c04-swinging-roller-cam') {
    const run = swinging.solve(design.cam);
    if (run.status !== 'valid' && run.status !== 'event-limited') return { status: run.status, diagnostics: run.diagnostics };
    const rows = limitRows(run.data.pressurePeaks, limit), curvature = curvatureOf(run.data, design.cam.baseRadius);
    return {
      status: 'valid',
      diagnostics: judgement(limit, rows, curvature, design.cam.rollerRadius, run.diagnostics),
      data: { ...shared, limitCheck: rows, curvature, ...(asked ? { laws: swingingLaws(design.cam) } : {}) },
    };
  }

  const cam = design.cam, run = translating.solve(cam);
  if (run.status !== 'valid' && run.status !== 'event-limited') return { status: run.status, diagnostics: run.diagnostics };
  const flat = cam.follower === 'flat-face';
  const peaks = run.data.pressurePeaks ?? [];
  const rows = limitRows(peaks, limit), curvature = curvatureOf(run.data, cam.baseRadius);
  const notes = judgement(limit, rows, curvature, cam.rollerRadius, run.diagnostics);
  if (!asked) return { status: 'valid', diagnostics: notes, data: { ...shared, limitCheck: rows, curvature } };
  if (change === 'law') return { status: 'valid', diagnostics: notes, data: { ...shared, limitCheck: rows, curvature, laws: slidingLaws(cam) } };

  const sweep = sweepOf(cam, change, strokeActedOn(peaks));
  // A flat face has no pressure angle to search on: its base circle rule is the limit read from C03.
  const search = flat ? undefined : searchOf(cam, change, limit, design.searchFrom, design.searchTo, peaks);
  const costs = search ? costsOf(cam, change, search) : undefined;
  if (search?.forLimit) notes.push(searchNote(change, search.forLimit, 'forLimit'));
  if (search?.noUndercut) notes.push(searchNote(change, search.noUndercut, 'noUndercut'));
  return {
    status: 'valid', diagnostics: notes,
    data: { ...shared, limitCheck: rows, curvature, sweep, ...(search ? { search } : {}), ...(costs ? { costs } : {}) },
  };
}

export interface DesignPosition {
  /** The owner's answer at this cam angle. */
  readonly cam: CamPosition | SwingPosition;
  /** For drawing: the pressure angle here is over the limit. */
  readonly overLimit: boolean;
}

export function query(input: DesignInput, theta: number): Outcome<DesignPosition> {
  const checked = validate(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const design = checked.value;
  if (!(theta >= 0 && theta <= TWO_PI)) return { status: 'unsupported', diagnostics: [note('angle-out-of-range', 'The cam angle must be from 0° to 360°.', 'theta')] };
  const run = design.camModel === 'c03-translating-cam' ? translating.query(design.cam, theta) : swinging.query(design.cam, theta);
  if (run.status !== 'valid' && run.status !== 'event-limited') return { status: run.status, diagnostics: run.diagnostics };
  const phi = run.data.pressureAngle.valueSI;
  return { status: 'valid', diagnostics: [], data: { cam: run.data, overLimit: phi !== null && overLimit(phi, design.limit) } };
}
