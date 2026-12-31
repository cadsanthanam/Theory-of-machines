// F01 science: a block on a plane with Coulomb friction. The state, the friction force, the efforts at the point of slipping and the
// slide from rest. Equations, domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in radians. Along the plane up
// the slope is positive; across it, away from the surface. No React, no drawing.
import type { Diagnostic, Failure, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'F01';
export const MODEL_ID = 'f01-block-on-plane';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

/** Inclusive ranges of SSOT 2.2. muKinetic runs from 0 to muStatic. */
export const F01_LIMITS = {
  massKg: { min: 0.1, max: 1000 },
  slopeRad: { min: 0, max: Math.PI / 3 },
  muStatic: { min: 0, max: 1.5 },
  effortN: { min: -100_000, max: 100_000 },
  effortAngleRad: { min: -Math.PI / 2, max: Math.PI / 2 },
  gravityMPerS2: { min: 9.78, max: 9.84 },
  runLengthM: { min: 0.1, max: 10 },
} as const;
/** The classification band is this number times (W + |F|), in newtons. */
export const CLASSIFICATION_BAND = 1e-12;
export const ANGLE_TOLERANCE_RAD = 1e-12;
export const QUERY_CAP_S = 60;

export type EffortMode = 'given' | 'start-up' | 'limit-down';
export interface F01Input {
  readonly massKg: number;
  readonly slopeRad: number;
  readonly muStatic: number;
  readonly muKinetic: number;
  readonly effortMode: EffortMode;
  /** Signed along its line. Present in mode `given` only. */
  readonly effortN?: number;
  readonly effortAngleRad: number;
  readonly gravityMPerS2: number;
  readonly runLengthM: number;
}
/** The Experiment entry. */
export const F01_DEFAULT_INPUT: F01Input = Object.freeze({
  massKg: 40, slopeRad: Math.PI / 12, muStatic: 0.3, muKinetic: 0.25, effortMode: 'given', effortN: 0, effortAngleRad: 0, gravityMPerS2: 9.81, runLengthM: 2,
});

export type BlockState = 'held' | 'impending-up' | 'impending-down' | 'sliding-up' | 'sliding-down';
export type NoPushState = 'held' | 'impending-down' | 'sliding-down';
/** The contract's Numeric; a quantity that is not valid also names its diagnostic code. */
export type Quantity = Extract<Numeric, { status: 'valid' }> | (Extract<Numeric, { valueSI: null }> & { code: string });
export interface RunEvent { readonly event: 'end-of-run'; readonly atTimeS: number }

export interface F01Data {
  readonly weightN: number;
  /** atan of muStatic: also the steepest slope a block stays on. */
  readonly frictionAngleRad: number;
  /** tan of the run's slope: the coefficient at rest of a pair whose block, with no push, starts to slide at this slope. */
  readonly steepestSlopeCoefficient: number;
  readonly effortStartUpN: Quantity;
  readonly normalAtStartUpN: Quantity;
  readonly effortLimitDownN: Quantity;
  readonly normalAtLimitDownN: Quantity;
  readonly leastEffortStartUpN: Quantity;
  readonly leastEffortAngleRad: Quantity;
  readonly normalAtLeastEffortN: Quantity;
  readonly horizontalStartUpN: Quantity;
  readonly horizontalLimitDownN: Quantity;
  /** Everything below is omitted when it does not apply. A run whose chosen effort is not valid has none of it. */
  readonly appliedForceN?: number;
  readonly state?: BlockState;
  /** Present only in the state `held`. */
  readonly frictionNeededNone?: boolean;
  readonly normalForceN?: number;
  readonly frictionNeededN?: number;
  readonly frictionLimitN?: number;
  readonly frictionN?: number;
  readonly frictionOnRampN?: number;
  readonly reactionN?: number;
  readonly reactionTiltRad?: number;
  readonly accelerationMPerS2?: number;
  /** Sliding only, like the speed at that time. */
  readonly timeToRunEndS?: number;
  readonly speedAtRunEndMPerS?: number;
  /** The last time that `query` answers, from 0 s. */
  readonly queryEndS?: number;
  readonly events?: readonly RunEvent[];
}
export interface F01Sample {
  readonly timeS: number;
  readonly displacementM: number;
  readonly velocityMPerS: number;
}
export interface F01PerWeightData {
  readonly frictionAngleRad: number;
  readonly effortStartUpPerWeight: Quantity;
  readonly normalAtStartUpPerWeight: Quantity;
  readonly effortLimitDownPerWeight: Quantity;
  readonly normalAtLimitDownPerWeight: Quantity;
  readonly leastEffortPerWeight: Quantity;
  readonly leastEffortAngleRad: Quantity;
  readonly normalAtLeastEffortPerWeight: Quantity;
  readonly horizontalStartUpPerWeight: Quantity;
  readonly horizontalLimitDownPerWeight: Quantity;
  readonly noPushState: NoPushState;
  readonly frictionNeededNone: boolean;
}

type Refusal = { readonly status: Failure; readonly code: string; readonly message: string };
const PUSH_INTO_SURFACE: Refusal = { status: 'singular', code: 'f01.push-into-surface', message: 'No push in this direction can start it up the slope. Pushing harder only presses it down harder.' };
const PUSH_CANNOT_HOLD: Refusal = { status: 'singular', code: 'f01.push-into-surface', message: 'No push in this direction can hold it on a smooth ramp. It only presses the crate onto the ramp.' };
const LIFTS_BEFORE_UP: Refusal = { status: 'infeasible', code: 'f01.lifts-before-moving-up', message: 'Pulled this steeply, the crate lifts off the ramp before it starts up.' };
const HOLD_NOT_GIVEN: Refusal = { status: 'unsupported', code: 'f01.steep-pull-hold-not-given', message: 'For a pull this steep the holding force is not given here.' };
const LIFTS_BEFORE_HOLDING: Refusal = { status: 'infeasible', code: 'f01.lifts-before-holding', message: 'Pulled this steeply, the crate lifts off the ramp.' };
const LEAST_PULL_LIFTS: Refusal = { status: 'infeasible', code: 'f01.least-pull-lifts', message: 'The easiest direction would lift the crate off this ramp, so no least pull is given.' };

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });

/**
 * SSOT 2.4 (4) to (6) and the special directions, for a weight `w` in newtons (unit N) or for unit weight (unit 1).
 * Each quantity has its own domain; the angle tolerance falls on the side of the status that is not valid.
 */
function efforts(alpha: number, mu: number, theta: number, w: number, unit: 'N' | '1') {
  const phi = Math.atan(mu), half = Math.PI / 2, tol = ANGLE_TOLERANCE_RAD;
  const ok = (value: number, unitSI: string = unit): Quantity => ({ valueSI: value + 0, unitSI, status: 'valid' }); // + 0 turns -0 into 0
  const no = (r: Refusal, unitSI: string = unit): Quantity => ({ valueSI: null, unitSI, status: r.status, reason: r.message, code: r.code });
  const pair = (r: Refusal) => [no(r), no(r)] as const;
  const atLimit = (sine: number, cosine: number) => [ok((w * Math.sin(sine)) / Math.cos(cosine)), ok((w * Math.cos(phi) * Math.cos(alpha + theta)) / Math.cos(cosine))] as const;

  const [startUp, startUpNormal] = theta <= phi - half + tol ? pair(PUSH_INTO_SURFACE)
    : theta >= half - alpha - tol ? pair(LIFTS_BEFORE_UP)
    : atLimit(alpha + phi, theta - phi);
  const [limitDown, limitDownNormal] = theta >= half - phi - tol ? pair(HOLD_NOT_GIVEN)
    : theta >= half - alpha - tol ? pair(LIFTS_BEFORE_HOLDING)
    : theta <= -half - phi + tol ? pair(PUSH_CANNOT_HOLD) // only muStatic = 0 with the push straight into the ramp: (5) divides by 0
    : theta <= -half - alpha + tol ? pair(LIFTS_BEFORE_HOLDING) // only a level ramp with a pull straight off it: (6) gives N = 0
    : atLimit(alpha - phi, theta + phi);
  const lifts = alpha + phi >= half - tol;
  return {
    startUp, startUpNormal, limitDown, limitDownNormal,
    least: lifts ? no(LEAST_PULL_LIFTS) : ok(w * Math.sin(alpha + phi)),
    leastAngle: lifts ? no(LEAST_PULL_LIFTS, 'rad') : ok(phi, 'rad'),
    leastNormal: lifts ? no(LEAST_PULL_LIFTS) : ok(w * Math.cos(alpha + phi) * Math.cos(phi)),
    horizontalUp: lifts ? no(PUSH_INTO_SURFACE) : ok(w * Math.tan(alpha + phi)),
    horizontalDown: ok(w * Math.tan(alpha - phi)),
  };
}

/** SSOT 2.6 (v). `need` is the friction that balance needs, positive up the slope. */
function classify(need: number, limit: number, band: number): { state: BlockState; noneNeeded: boolean } {
  if (Math.abs(need) <= band) return { state: 'held', noneNeeded: true };
  if (Math.abs(need) < limit - band) return { state: 'held', noneNeeded: false };
  const way = need > 0 ? 'down' : 'up';
  return { state: Math.abs(need) <= limit + band ? `impending-${way}` : `sliding-${way}`, noneNeeded: false };
}

type NumberKey = keyof typeof F01_LIMITS;
const FIELDS = ['massKg', 'slopeRad', 'muStatic', 'muKinetic', 'effortMode', 'effortN', 'effortAngleRad', 'gravityMPerS2', 'runLengthM'] as const;
/** Words for the sentences: the quantity, and its range as a learner reads it. */
const WORDS: Record<NumberKey | 'muKinetic', readonly [quantity: string, range: string]> = {
  massKg: ['mass', 'a mass from 0.1 to 1000 kg'],
  slopeRad: ['slope', 'a slope from 0 to 60 degrees'],
  muStatic: ['coefficient of friction at rest', 'a coefficient of friction at rest from 0 to 1.5'],
  muKinetic: ['coefficient of friction while sliding', 'a coefficient of friction while sliding from 0 to the one at rest'],
  effortN: ['push or pull', 'a push or pull from -100000 to 100000 N'],
  effortAngleRad: ['direction', 'a direction from -90 to 90 degrees'],
  gravityMPerS2: ['value of g', 'a value of g from 9.78 to 9.84 m/s²'],
  runLengthM: ['run length', 'a run length from 0.1 to 10 m'],
};
const outOfRange = (key: NumberKey) => note('f01.out-of-range', `Choose ${WORDS[key][1]}.`, key);
const outside = (key: NumberKey, x: number) => x < F01_LIMITS[key].min || x > F01_LIMITS[key].max;
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

/** One code is returned, taken in the order of SSOT 2.6. */
export function validate(rawSI: unknown): { ok: true; value: F01Input } | { ok: false; diagnostics: Diagnostic[] } {
  const refuse = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
  if (!isRecord(rawSI)) return refuse(note('f01.not-valid', 'This file has a value the lab cannot use: parametersSI.', 'parametersSI'));
  const mode = rawSI.effortMode, has = (k: string) => Object.hasOwn(rawSI, k), num = (k: string) => Number.isFinite(rawSI[k]);
  const bad: string[] = FIELDS.filter((k) => {
    if (k === 'effortMode') return mode !== 'given' && mode !== 'start-up' && mode !== 'limit-down';
    if (k === 'effortN') {
      if (mode === 'start-up' || mode === 'limit-down') return has(k);
      return mode === 'given' ? !has(k) || !num(k) : has(k) && !num(k);
    }
    return !has(k) || !num(k);
  });
  bad.push(...Object.keys(rawSI).filter((k) => !(FIELDS as readonly string[]).includes(k)));
  const first = bad[0];
  if (first !== undefined) {
    const unusable = !Object.hasOwn(WORDS, first) || (first === 'effortN' && mode !== 'given');
    const message = unusable ? `This file has a value the lab cannot use: ${first}.` : `Enter a number for ${WORDS[first as keyof typeof WORDS][0]}.`;
    return refuse(note('f01.not-valid', message, ...bad));
  }
  const p = rawSI as unknown as F01Input;
  if (p.massKg <= 0) return refuse(note('f01.mass-not-positive', 'The mass must be more than zero.', 'massKg'));
  const negative = (['muStatic', 'muKinetic'] as const).filter((k) => p[k] < 0);
  if (negative.length) return refuse(note('f01.mu-negative', 'A coefficient of friction cannot be negative.', ...negative));
  if (p.muKinetic > p.muStatic) return refuse(note('f01.kinetic-above-static', 'The coefficient while sliding cannot be larger than the coefficient at rest.', 'muKinetic', 'muStatic'));
  for (const key of FIELDS) if (key !== 'effortMode' && key !== 'muKinetic' && p[key] !== undefined && outside(key, p[key])) return refuse(outOfRange(key));
  // A copy in the order of SSOT 2.2, with no -0.
  const value: F01Input = {
    massKg: p.massKg, slopeRad: p.slopeRad + 0, muStatic: p.muStatic + 0, muKinetic: p.muKinetic + 0, effortMode: p.effortMode,
    ...(p.effortMode === 'given' ? { effortN: p.effortN! + 0 } : {}),
    effortAngleRad: p.effortAngleRad + 0, gravityMPerS2: p.gravityMPerS2, runLengthM: p.runLengthM,
  };
  return { ok: true, value };
}

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveBlock(input: F01Input): Outcome<F01Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const { massKg: m, slopeRad: alpha, muStatic, muKinetic, effortMode, effortN, effortAngleRad: theta, gravityMPerS2: g, runLengthM } = checked.value;
  const weightN = m * g, e = efforts(alpha, muStatic, theta, weightN, 'N');
  const always: F01Data = {
    weightN, frictionAngleRad: Math.atan(muStatic), steepestSlopeCoefficient: Math.tan(alpha),
    effortStartUpN: e.startUp, normalAtStartUpN: e.startUpNormal, effortLimitDownN: e.limitDown, normalAtLimitDownN: e.limitDownNormal,
    leastEffortStartUpN: e.least, leastEffortAngleRad: e.leastAngle, normalAtLeastEffortN: e.leastNormal,
    horizontalStartUpN: e.horizontalUp, horizontalLimitDownN: e.horizontalDown,
  };

  let force: number;
  if (effortMode === 'given') force = effortN!;
  else {
    const chosen = effortMode === 'start-up' ? e.startUp : e.limitDown;
    if (chosen.status !== 'valid') return { status: chosen.status, data: always, diagnostics: [note(chosen.code, chosen.reason, 'effortAngleRad')] };
    force = chosen.valueSI;
  }

  const normal = weightN * Math.cos(alpha) - force * Math.sin(theta), band = CLASSIFICATION_BAND * (weightN + Math.abs(force));
  if (normal <= band) return { status: 'infeasible', data: { ...always, appliedForceN: force }, diagnostics: [note('f01.contact-lost', 'The pull lifts the crate off the ramp.', 'effortN', 'effortAngleRad')] };
  const need = weightN * Math.sin(alpha) - force * Math.cos(theta), limit = muStatic * normal;
  const { state, noneNeeded } = effortMode === 'given' ? classify(need, limit, band)
    : muStatic === 0 ? { state: 'held' as const, noneNeeded: true }
    : { state: effortMode === 'start-up' ? ('impending-up' as const) : ('impending-down' as const), noneNeeded: false };

  const needed = noneNeeded ? 0 : need; // inside the band the difference from 0 is rounding
  const sliding = state === 'sliding-up' || state === 'sliding-down';
  const friction = (sliding ? Math.sign(need) * muKinetic * normal : state === 'held' ? needed : state === 'impending-down' ? limit : -limit) + 0;
  const acceleration = sliding ? (force * Math.cos(theta) - weightN * Math.sin(alpha) + friction) / m : 0;
  const end = sliding ? Math.sqrt((2 * runLengthM) / Math.abs(acceleration)) : null;
  const reached = end !== null && end <= QUERY_CAP_S;
  return {
    status: reached ? 'event-limited' : 'valid', diagnostics: [],
    data: {
      ...always, appliedForceN: force, state, ...(state === 'held' ? { frictionNeededNone: noneNeeded } : {}),
      normalForceN: normal, frictionNeededN: needed + 0, frictionLimitN: limit + 0, frictionN: friction, frictionOnRampN: 0 - friction,
      reactionN: Math.hypot(normal, friction), reactionTiltRad: Math.atan(Math.abs(friction) / normal),
      accelerationMPerS2: acceleration,
      ...(end === null ? {} : { timeToRunEndS: end, speedAtRunEndMPerS: acceleration * end }),
      queryEndS: reached ? end : QUERY_CAP_S,
      events: reached ? [{ event: 'end-of-run', atTimeS: end }] : [],
    },
  };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F01Input>): Outcome<F01Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).length === 0;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f01.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveBlock(input.parametersSI);
}

/** Position and velocity along the plane at time t after release, up the slope positive. A closed form: nothing is stepped. */
export function query(run: Run<F01Input, F01Data>, tSI: number): Outcome<F01Sample> {
  const { result } = run;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(tSI)) return { status: 'invalid-input', diagnostics: [note('f01.not-valid', 'Enter a number for time.', 'tSI')] };
  const end = result.data.queryEndS!, a = result.data.accelerationMPerS2!;
  // The end time may be missed by rounding (i * (end / 100) is not always end at i = 100).
  if (tSI < 0 || tSI > end + 8 * Number.EPSILON * Math.max(1, end))
    return { status: 'unsupported', diagnostics: [note('f01.time-out-of-range', `Time must be from 0 s to ${end.toFixed(2)} s.`, 'tSI')] };
  const t = Math.min(tSI, end) + 0;
  return { status: 'valid', diagnostics: [], data: { timeS: t, displacementM: 0.5 * a * t * t + 0, velocityMPerS: a * t + 0 } };
}

/**
 * SSOT 2.7: the efforts and the no-push state per unit weight, for consumers. It uses muStatic only. A consumer multiplies each
 * ratio by its own weight or load.
 */
export function perWeight(slopeRad: number, muStatic: number, effortAngleRad: number): Outcome<F01PerWeightData> {
  const args = { slopeRad, muStatic, effortAngleRad }, keys = ['slopeRad', 'muStatic', 'effortAngleRad'] as const;
  const refuse = (d: Diagnostic): Outcome<F01PerWeightData> => ({ status: 'invalid-input', diagnostics: [d] });
  const missing = keys.filter((k) => !Number.isFinite(args[k]));
  if (missing[0]) return refuse(note('f01.not-valid', `Enter a number for ${WORDS[missing[0]][0]}.`, ...missing));
  if (muStatic < 0) return refuse(note('f01.mu-negative', 'A coefficient of friction cannot be negative.', 'muStatic'));
  const wrong = keys.find((k) => outside(k, args[k]));
  if (wrong) return refuse(outOfRange(wrong));

  const e = efforts(slopeRad + 0, muStatic + 0, effortAngleRad + 0, 1, '1');
  // No push: W = 1 and F = 0, so N = cos(slope) and the friction needed is sin(slope).
  const { state, noneNeeded } = classify(Math.sin(slopeRad), muStatic * Math.cos(slopeRad), CLASSIFICATION_BAND);
  return {
    status: 'valid', diagnostics: [],
    data: {
      frictionAngleRad: Math.atan(muStatic),
      effortStartUpPerWeight: e.startUp, normalAtStartUpPerWeight: e.startUpNormal,
      effortLimitDownPerWeight: e.limitDown, normalAtLimitDownPerWeight: e.limitDownNormal,
      leastEffortPerWeight: e.least, leastEffortAngleRad: e.leastAngle, normalAtLeastEffortPerWeight: e.leastNormal,
      horizontalStartUpPerWeight: e.horizontalUp, horizontalLimitDownPerWeight: e.horizontalDown,
      noPushState: state as NoPushState, frictionNeededNone: noneNeeded,
    },
  };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F01Input, F01Data, F01Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
