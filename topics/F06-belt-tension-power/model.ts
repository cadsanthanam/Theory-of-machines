// F06 science: the tensions and the power of a flat belt or V-belt on the pulley that slips first. The limiting tension ratio, the V-belt's
// effective coefficient, the centrifugal tension, the four ways to fix the tensions and their state, the power at a tension limit, the
// best and no-power speeds, the initial tension, the slip power, the budget of initial tension and the tension round the wrap. Equations,
// domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in radians.
// The limiting ratio is written once, in `wrapRatio`, which `solve` also uses (F07 takes it from here). The wraps and the belt speed of
// F05's drive come in as numbers, so there is no import from another topic; F01's friction law enters only as one step of the derivation.
// Closed forms only: nothing is iterated or searched; the power curve is the closed form on a fixed grid. No React, no drawing.
import type { Diagnostic, Failure, Model, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'F06';
export const MODEL_ID = 'f06-belt-tension';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

/** Inclusive ranges of SSOT 2.2, except that the two tensions of a pair are above `min`. */
export const F06_LIMITS = {
  grooveAngleRad: { min: Math.PI / 9, max: Math.PI / 2 },
  frictionCoefficient: { min: 0, max: 1 },
  wrapDriverRad: { min: 0, max: 20 * Math.PI },
  wrapDrivenRad: { min: 0, max: 20 * Math.PI },
  beltMassPerMetre: { min: 0, max: 5 },
  beltSpeedMPerS: { min: 0, max: 100 },
  tensionLimitN: { min: 1, max: 100_000 },
  initialTensionN: { min: 0, max: 100_000 },
  loadPowerW: { min: 0, max: 2_000_000 },
  tightTensionN: { min: 0, max: 100_000 },
  slackTensionN: { min: 0, max: 100_000 },
} as const;
/** Inclusive ranges of `wrapRatio`, SSOT 2.7: the coefficient holds the effective one of the narrowest groove, the wrap ten turns. */
export const WRAP_RATIO_LIMITS = {
  frictionCoefficient: { min: 0, max: 6 },
  wrapRad: { min: 0, max: 20 * Math.PI },
} as const;
/** Relative: on the ratio of the gripping tensions, on T_c against T_max, on T_0 against T_c and on T_1 against T_max. */
export const STATE_BAND = 1e-9;
/** The power curve has this many equal intervals of speed, from rest to the no-power speed. */
export const POWER_CURVE_INTERVALS = 100;
/** A query this little (as a fraction of the wrap) past the tight end is at it: rounding only. */
export const EDGE_ROUNDING = 8 * Number.EPSILON;

export type Section = 'flat' | 'v-belt';
export type Given = 'tension-limit' | 'initial-tension' | 'tension-pair' | 'power-required';
export type GoverningPulley = 'driver' | 'driven' | 'equal' | 'driver-only';
export type SlipState = 'holding' | 'on-the-point-of-slipping' | 'slipping' | 'no-grip';
export type SpeedState = 'below-best' | 'at-best' | 'above-best' | 'no-power-speed';

export type F06Input = {
  readonly section: Section;
  /** The included angle of the V groove. Present with `v-belt` only. */
  readonly grooveAngleRad?: number;
  readonly frictionCoefficient: number;
  readonly wrapDriverRad: number;
  /** Absent when a problem gives one wrap only. */
  readonly wrapDrivenRad?: number;
  readonly beltMassPerMetre: number;
  /** Thin-belt basis, F05's `beltSpeedMPerS`. */
  readonly beltSpeedMPerS: number;
} & (
  | { readonly given: 'tension-limit'; readonly tensionLimitN: number }
  | { readonly given: 'initial-tension'; readonly initialTensionN: number; readonly loadPowerW: number; readonly tensionLimitN?: number }
  | { readonly given: 'tension-pair'; readonly tightTensionN: number; readonly slackTensionN: number }
  | { readonly given: 'power-required'; readonly loadPowerW: number; readonly tensionLimitN?: number }
);
/** The Experiment preset: F05's open drive, its wraps and belt speed, at the tension limit. */
export const F06_DEFAULT_INPUT: F06Input = Object.freeze({
  section: 'flat', frictionCoefficient: 0.3, wrapDriverRad: 2.89093699125366, wrapDrivenRad: 3.39224831592592, beltMassPerMetre: 0.35,
  beltSpeedMPerS: 9.42477796076938, given: 'tension-limit', tensionLimitN: 900,
});

export interface PowerCurvePoint { readonly beltSpeedMPerS: number; readonly powerW: number }
/** Outputs of SSOT 2.5. A quantity that does not apply is absent, never zero. */
export interface F06Data {
  /** mu / sin(half the groove angle); mu for a flat belt. */
  readonly effectiveCoefficient: number;
  readonly governingWrapRad: number;
  readonly governingPulley: GoverningPulley;
  readonly limitingRatio: number;
  readonly centrifugalTensionN: number;
  /** Absent in a run that is not valid. */
  readonly slipState?: SlipState;
  /**
   * The next five are the tensions of SSOT 2.5 and what follows from them. With `initial-tension` and state `slipping` they are what the
   * load would need, not what the belt carries. Absent in `no-grip` and when the load asks for a slack side at or below T_c.
   */
  readonly tightTensionN?: number;
  readonly slackTensionN?: number;
  /** Absent also when the slack side is not above T_c. */
  readonly grippingRatio?: number;
  /** T - T_c of the two sides, present with the gripping ratio. */
  readonly tightGrippingTensionN?: number;
  readonly slackGrippingTensionN?: number;
  readonly rimPullN?: number;
  /** Half the rim pull: what the load adds to T_0 on the tight side and takes from it on the slack side. */
  readonly halfRimPullN?: number;
  readonly powerW?: number;
  /** (T_1 + T_2) / 2: approximate. */
  readonly initialTensionN?: number;
  /** With a tension limit above T_c. */
  readonly powerAtLimitW?: number;
  /** `tension-limit` only: the power with the belt's mass left out, a comparison, and how much too high it is. */
  readonly powerMassIgnoredW?: number;
  readonly massErrorPercent?: number;
  /** `initial-tension` only. */
  readonly slipPowerW?: number;
  readonly tightWithinLimit?: boolean;
  /** The next three: `power-required` with a tension limit. */
  readonly leastInitialTensionN?: number;
  readonly mostInitialTensionN?: number;
  readonly budgetFeasible?: boolean;
  readonly beltsNeededExact?: number;
  readonly beltsNeeded?: number;
  /** The least wrap that would hold these tensions, while they hold and power is sent. */
  readonly wrapNeededRad?: number;
  /** The next five: with a tension limit and a belt that has mass. */
  readonly bestSpeedMPerS?: number;
  readonly bestPowerW?: number;
  readonly noPowerSpeedMPerS?: number;
  readonly speedState?: SpeedState;
  readonly powerCurve?: readonly PowerCurvePoint[];
}
export interface F06Sample {
  /** The angle round the governing pulley's arc from the slack end. */
  readonly psiRad: number;
  readonly tensionN: number;
  /** tensionN - T_c. */
  readonly grippingTensionN: number;
}
export interface WrapRatioInput {
  readonly frictionCoefficient: number;
  readonly wrapRad: number;
}
export type WrapRatioResult =
  | { readonly status: 'valid'; readonly code: null; readonly diagnostics: Diagnostic[]; readonly limitingRatio: number }
  | { readonly status: 'invalid-input'; readonly code: string; readonly diagnostics: Diagnostic[] };

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

type SizedField = keyof typeof F06_LIMITS | 'wrapRad';
/** Words for the sentences: the quantity, and its range as a learner reads it (display units). */
const WORDS: Readonly<Record<SizedField, readonly [quantity: string, range: string]>> = {
  grooveAngleRad: ['the groove angle', 'a groove angle from 20 to 90 degrees'],
  frictionCoefficient: ['the coefficient of friction', 'a coefficient of friction from 0 to 1'],
  wrapDriverRad: ['the angle of wrap on the driving pulley', 'an angle of wrap on the driving pulley from 0 to 3600 degrees'],
  wrapDrivenRad: ['the angle of wrap on the driven pulley', 'an angle of wrap on the driven pulley from 0 to 3600 degrees'],
  beltMassPerMetre: ["the belt's mass per metre", "a belt's mass per metre from 0 to 5 kg/m"],
  beltSpeedMPerS: ['the belt speed', 'a belt speed from 0 to 100 m/s'],
  tensionLimitN: ['the tension limit', 'a tension limit from 1 to 100000 N'],
  initialTensionN: ['the initial tension', 'an initial tension from 0 to 100000 N'],
  loadPowerW: ["the load's power", "a load's power from 0 to 2000 kW"],
  tightTensionN: ['the tight-side tension', 'a tight-side tension above 0, up to 100000 N'],
  slackTensionN: ['the slack-side tension', 'a slack-side tension above 0, up to 100000 N'],
  wrapRad: ['the angle of wrap', 'an angle of wrap from 0 to 3600 degrees'],
};
const enterNumber = (field: SizedField) => note('f06.not-valid', `Enter a number for ${WORDS[field][0]}.`, field);
const unusable = (field: string) => note('f06.not-valid', `This file has a value the lab cannot use: ${field}.`, field);
const outOfRange = (field: SizedField, range = WORDS[field][1]) => note('f06.out-of-range', `Choose ${range}.`, field);

/**
 * e^(coefficient x wrap), the ratio of the gripping tensions of a belt, band or rope at the point of slipping, or while it slips steadily
 * (SSOT 2.4 (3), 2.7). With no centrifugal tension it is the ratio of the tensions themselves, and T_2 times `wrapRatio` at psi is the
 * tension psi from the slack end. For a V-belt give the effective coefficient. No belt input is needed.
 */
export function wrapRatio(input: WrapRatioInput): WrapRatioResult {
  const refuse = (d: Diagnostic): WrapRatioResult => ({ status: 'invalid-input', code: d.code, diagnostics: [d] });
  const raw: unknown = input;
  if (!isRecord(raw)) return refuse(unusable('parametersSI'));
  const keys = ['frictionCoefficient', 'wrapRad'] as const;
  for (const k of keys) if (!Object.hasOwn(raw, k) || !Number.isFinite(raw[k])) return refuse(enterNumber(k));
  const unknown = Object.keys(raw).find((k) => !(keys as readonly string[]).includes(k));
  if (unknown !== undefined) return refuse(unusable(unknown));
  for (const k of keys) {
    const x = raw[k] as number, { min, max } = WRAP_RATIO_LIMITS[k];
    if (!(x >= min && x <= max))
      return refuse(k === 'wrapRad' ? outOfRange(k) : outOfRange(k, `a coefficient of friction from ${min} to ${max}`));
  }
  return { status: 'valid', code: null, diagnostics: [], limitingRatio: Math.exp(input.frictionCoefficient * input.wrapRad) };
}

const COMMON = ['section', 'frictionCoefficient', 'wrapDriverRad', 'wrapDrivenRad', 'beltMassPerMetre', 'beltSpeedMPerS', 'given'] as const;
/** The keys that go with each `given`, and whether each must be there (SSOT 2.2). */
const BY_GIVEN: Readonly<Record<Given, Readonly<Partial<Record<keyof typeof F06_LIMITS, 'required' | 'optional'>>>>> = {
  'tension-limit': { tensionLimitN: 'required' },
  'initial-tension': { initialTensionN: 'required', loadPowerW: 'required', tensionLimitN: 'optional' },
  'tension-pair': { tightTensionN: 'required', slackTensionN: 'required' },
  'power-required': { loadPowerW: 'required', tensionLimitN: 'optional' },
};
const isGiven = (x: unknown): x is Given => typeof x === 'string' && Object.hasOwn(BY_GIVEN, x);

/** One code is returned, in this order: not a usable value, outside its range, tight side below slack side. */
export function validate(rawSI: unknown): { ok: true; value: F06Input } | { ok: false; diagnostics: Diagnostic[] } {
  const refused = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
  if (!isRecord(rawSI)) return refused(unusable('parametersSI'));
  const raw = rawSI, has = (k: string) => Object.hasOwn(raw, k), bad: Diagnostic[] = [];
  const need = (k: keyof typeof F06_LIMITS) => { if (!has(k) || !Number.isFinite(raw[k])) bad.push(enterNumber(k)); };
  const section = raw.section, given = raw.given;

  if (!has('section') || (section !== 'flat' && section !== 'v-belt')) bad.push(unusable('section'));
  if (section === 'v-belt') need('grooveAngleRad');
  else if (section === 'flat' && has('grooveAngleRad')) bad.push(unusable('grooveAngleRad'));
  need('frictionCoefficient');
  need('wrapDriverRad');
  if (has('wrapDrivenRad')) need('wrapDrivenRad');
  need('beltMassPerMetre');
  need('beltSpeedMPerS');
  // With an unknown `given`, the keys that go with it cannot be judged.
  if (!has('given') || !isGiven(given)) bad.push(unusable('given'));
  else {
    const wanted = BY_GIVEN[given];
    for (const k of ['tensionLimitN', 'initialTensionN', 'loadPowerW', 'tightTensionN', 'slackTensionN'] as const) {
      if (wanted[k] === 'required' || (wanted[k] === 'optional' && has(k))) need(k);
      else if (wanted[k] === undefined && has(k)) bad.push(unusable(k));
    }
  }
  const known: readonly string[] = [...COMMON, ...Object.keys(F06_LIMITS)];
  for (const k of Object.keys(raw)) if (!known.includes(k)) bad.push(unusable(k));
  if (bad.length > 0) return refused(bad[0]!);

  for (const key of Object.keys(F06_LIMITS) as (keyof typeof F06_LIMITS)[]) {
    if (!has(key)) continue;
    const x = raw[key] as number, { min, max } = F06_LIMITS[key], above = key === 'tightTensionN' || key === 'slackTensionN';
    if (!((above ? x > min : x >= min) && x <= max)) return refused(outOfRange(key));
  }
  if (given === 'tension-pair' && (raw.tightTensionN as number) < (raw.slackTensionN as number))
    return refused(note('f06.tight-below-slack', 'The tight side is the larger tension. Swap the two values.', 'tightTensionN', 'slackTensionN'));

  // A copy in the order of SSOT 2.2, with no -0 and no absent key written as undefined.
  const order = [
    'section', 'grooveAngleRad', 'frictionCoefficient', 'wrapDriverRad', 'wrapDrivenRad', 'beltMassPerMetre', 'beltSpeedMPerS', 'given',
    'tensionLimitN', 'initialTensionN', 'loadPowerW', 'tightTensionN', 'slackTensionN',
  ];
  const value = Object.fromEntries(order.filter(has).map((k) => [k, typeof raw[k] === 'number' ? (raw[k] as number) + 0 : raw[k]]));
  return { ok: true, value: value as unknown as F06Input };
}

const within = (x: number, target: number): boolean => Math.abs(x - target) <= STATE_BAND * target;
/** FM4 roundings, for the sentences that carry a number. */
const newtons = (n: number) => (n < 1000 ? n.toFixed(1) : n.toFixed(0));
const watts = (w: number) => (w < 1000 ? `${w.toFixed(0)} W` : `${(w / 1000).toFixed(2)} kW`);
/** Turns -0 into 0 in every number of a result. */
const clean = (data: F06Data): F06Data =>
  Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'number' ? v + 0 : v])) as unknown as F06Data;

/** (7): the power with the tight side at the limit; `grip` is 1 - e^(-mu_e theta). */
const limitPower = (limitN: number, massPerMetre: number, speed: number, grip: number): number =>
  (limitN - massPerMetre * speed * speed) * grip * speed + 0;

/** The part of the outputs that needs a tension limit: the power it allows and, with a belt that has mass, the speeds and the curve. */
function atLimit(limitN: number, massPerMetre: number, speed: number, tc: number, grip: number): Partial<F06Data> {
  const room = tc < limitN && !within(tc, limitN);
  const power = room ? { powerAtLimitW: limitPower(limitN, massPerMetre, speed, grip) } : {};
  const noPowerSpeed = Math.sqrt(limitN / massPerMetre);
  if (!Number.isFinite(noPowerSpeed)) return power; // no mass, or so little that no speed is a finite number
  const bestSpeed = Math.sqrt(limitN / (3 * massPerMetre));
  const speedState: SpeedState = within(tc, limitN) ? 'no-power-speed' : within(tc, limitN / 3) ? 'at-best' : tc < limitN / 3 ? 'below-best' : 'above-best';
  const powerCurve = Array.from({ length: POWER_CURVE_INTERVALS + 1 }, (_, i): PowerCurvePoint => {
    // The last point is the no-power speed itself, where nothing is carried: the arithmetic would leave rounding remainders.
    if (i === POWER_CURVE_INTERVALS) return { beltSpeedMPerS: noPowerSpeed, powerW: 0 };
    const v = (noPowerSpeed * i) / POWER_CURVE_INTERVALS;
    return { beltSpeedMPerS: v, powerW: limitPower(limitN, massPerMetre, v, grip) };
  });
  return {
    ...power,
    bestSpeedMPerS: bestSpeed,
    bestPowerW: limitPower(limitN, massPerMetre, bestSpeed, grip),
    noPowerSpeedMPerS: noPowerSpeed,
    speedState,
    powerCurve,
  };
}

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveBeltTension(input: F06Input): Outcome<F06Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, { frictionCoefficient: mu, wrapDriverRad: theta1, wrapDrivenRad: theta2, beltMassPerMetre: m, beltSpeedMPerS: v } = p;

  const muE = p.section === 'v-belt' ? mu / Math.sin(p.grooveAngleRad! / 2) : mu;
  const governingPulley: GoverningPulley = theta2 === undefined ? 'driver-only' : theta1 === theta2 ? 'equal' : theta1 < theta2 ? 'driver' : 'driven';
  const theta = theta2 === undefined ? theta1 : Math.min(theta1, theta2);
  const ratio = wrapRatio({ frictionCoefficient: muE, wrapRad: theta });
  if (ratio.status !== 'valid') return { status: ratio.status, diagnostics: ratio.diagnostics }; // unreachable inside the domains of 2.2
  const L = ratio.limitingRatio, x = muE * theta;
  /** 1 - e^(-x): the part of the tight side's gripping tension that becomes rim pull at the point of slipping. */
  const grip = -Math.expm1(-x);
  const tc = m * v * v;
  const limit = p.given === 'tension-pair' ? undefined : p.tensionLimitN;

  const base = { effectiveCoefficient: muE, governingWrapRad: theta, governingPulley, limitingRatio: L, centrifugalTensionN: tc };
  const extra: Partial<F06Data> = limit === undefined ? {} : atLimit(limit, m, v, tc, grip);
  const diagnostics: Diagnostic[] = limit !== undefined && m === 0
    ? [note('f06.massless-belt', 'With no belt mass there is no best speed: the power rises with the speed.', 'beltMassPerMetre')]
    : [];
  const fail = (status: Failure, d: Diagnostic): Outcome<F06Data> => ({ status, data: clean({ ...base, ...extra }), diagnostics: [d] });
  const done = (more: Partial<F06Data>, ...also: Diagnostic[]): Outcome<F06Data> =>
    ({ status: 'valid', data: clean({ ...base, ...extra, ...more }), diagnostics: [...also, ...diagnostics] });

  /** The tensions and what follows from them. `gripping` is the ratio, where the slack side is above T_c. */
  const tensions = (tight: number, slack: number, pull: number, power: number, initial: number, gripping: number | undefined): Partial<F06Data> => ({
    tightTensionN: tight + 0,
    slackTensionN: slack + 0,
    ...(gripping === undefined ? {} : { grippingRatio: gripping, tightGrippingTensionN: tight - tc, slackGrippingTensionN: slack - tc }),
    rimPullN: pull + 0,
    halfRimPullN: pull / 2 + 0,
    powerW: power + 0,
    initialTensionN: initial + 0,
  });
  /** (12). At the point of slipping the whole wrap is needed. */
  const needed = (state: SlipState, gripping: number | undefined, power: number): Partial<F06Data> => {
    if (!(power > 0) || gripping === undefined) return {};
    if (state === 'on-the-point-of-slipping') return { wrapNeededRad: theta };
    return state === 'holding' ? { wrapNeededRad: Math.log(gripping) / muE } : {};
  };
  const stateOf = (gripping: number): SlipState => (within(gripping, L) ? 'on-the-point-of-slipping' : gripping < L ? 'holding' : 'slipping');

  if (p.given === 'tension-limit') {
    if (tc > limit! && !within(tc, limit!))
      return fail('infeasible', note('f06.centrifugal-over-limit',
        `At ${v.toFixed(2)} m/s the belt's own mass would need ${newtons(tc)} N, more than the ${newtons(limit!)} N allowed. Run it slower.`, 'beltSpeedMPerS'));
    /** The gripping tension of the tight side; 0 at the no-power speed. */
    const g1 = within(tc, limit!) ? 0 : limit! - tc;
    const pull = g1 * grip, slack = g1 === 0 ? limit! : tc + g1 / L;
    const power = pull * v;
    const gripping = g1 > 0 ? L : undefined;
    const ignored: Partial<F06Data> = g1 > 0 && x > 0
      ? { powerMassIgnoredW: limitPower(limit!, 0, v, grip), massErrorPercent: (100 * tc) / g1 }
      : {};
    const state: SlipState = 'on-the-point-of-slipping';
    return done({ slipState: state, ...tensions(limit!, slack, pull, power, (limit! + slack) / 2, gripping), ...ignored, ...needed(state, gripping, power) });
  }

  if (p.given === 'tension-pair') {
    const { tightTensionN: t1, slackTensionN: t2 } = p, pull = t1 - t2, initial = (t1 + t2) / 2, power = pull * v;
    if (t2 <= tc) {
      if (pull === 0) return done({ slipState: 'no-grip', initialTensionN: initial });
      return done({ slipState: 'slipping', ...tensions(t1, t2, pull, power, initial, undefined) });
    }
    const gripping = (t1 - tc) / (t2 - tc), state = stateOf(gripping);
    return done({ slipState: state, ...tensions(t1, t2, pull, power, initial, gripping), ...needed(state, gripping, power) });
  }

  // `initial-tension` and `power-required`: the load fixes the rim pull.
  const load = p.loadPowerW;
  const pull = load === 0 ? 0 : load / v;
  if (!Number.isFinite(pull))
    return fail('unsupported', note('f06.at-rest', 'A belt that is not moving carries no power. Give it a speed.', 'beltSpeedMPerS', 'loadPowerW'));

  if (p.given === 'initial-tension') {
    const t0 = p.initialTensionN, g0 = t0 - tc;
    if (g0 <= STATE_BAND * tc || (x === 0 && load > 0)) return done({ slipState: 'no-grip', initialTensionN: t0, slipPowerW: 0 });
    // (10), with (e^x - 1) / (e^x + 1) = tanh(x / 2).
    const slipPowerW = 2 * g0 * Math.tanh(x / 2) * v;
    const g1 = g0 + pull / 2, g2 = g0 - pull / 2;
    if (g2 <= 0)
      return done({ slipState: 'slipping', initialTensionN: t0, slipPowerW },
        note('f06.slack-below-centrifugal', `The belt slips. At this initial tension it can carry only ${watts(slipPowerW)}.`, 'loadPowerW', 'initialTensionN'));
    const t1 = t0 + pull / 2, t2 = t0 - pull / 2, gripping = g1 / g2, state = stateOf(gripping);
    const checkedLimit: Partial<F06Data> = limit !== undefined && state !== 'slipping'
      ? { tightWithinLimit: t1 <= limit || within(t1, limit) }
      : {};
    return done({ slipState: state, ...tensions(t1, t2, pull, load, t0, gripping), slipPowerW, ...checkedLimit, ...needed(state, gripping, load) });
  }

  // `power-required`: the least tensions, (11). The belt is just at the point of slipping.
  const noGrip = () => fail('infeasible', note('f06.no-grip', 'With no friction or no wrap no tension can carry a load.', 'frictionCoefficient', 'wrapDriverRad'));
  if (x === 0 && load > 0) return noGrip();
  const g2 = pull === 0 ? 0 : pull / Math.expm1(x);
  const slack = tc + g2, tight = slack + pull;
  if (!Number.isFinite(tight)) return noGrip(); // a grip so slight that the tension it needs is no finite number
  const least = (tight + slack) / 2, gripping = g2 > 0 ? L : undefined, state: SlipState = 'on-the-point-of-slipping';
  let budget: Partial<F06Data> = {};
  if (limit !== undefined) {
    const feasible = tight <= limit || within(tight, limit);
    budget = { leastInitialTensionN: least, mostInitialTensionN: limit - pull / 2, budgetFeasible: feasible };
    const one = extra.powerAtLimitW;
    if (one !== undefined && one > 0) {
      const exact = load / one, up = Math.ceil(exact * (1 - STATE_BAND));
      // Within the band of the limit one belt is enough, as the range of initial tension says.
      budget = { ...budget, beltsNeededExact: exact, beltsNeeded: feasible ? Math.min(up, 1) : up };
    }
  }
  return done({ slipState: state, ...tensions(tight, slack, pull, load, least, gripping), ...budget, ...needed(state, gripping, load) });
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F06Input>): Outcome<F06Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).length === 0;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f06.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveBeltTension(input.parametersSI);
}

/** The tension psiSI radians round the governing pulley from the slack end, (4), when the belt is on the point of slipping. */
export function query(run: Run<F06Input, F06Data>, psiSI: number): Outcome<F06Sample> {
  const { result } = run;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  const refuse = (status: Failure, code: string, message: string): Outcome<F06Sample> => ({ status, diagnostics: [note(code, message, 'psiSI')] });
  if (!Number.isFinite(psiSI)) return refuse('invalid-input', 'f06.not-valid', 'Enter a number for the angle round the wrap.');
  const { slipState, tightTensionN, centrifugalTensionN: tc, governingWrapRad: theta, effectiveCoefficient: muE } = result.data;
  if (slipState === 'holding') return refuse('unsupported', 'f06.below-limit', 'The tension round the wrap is given only when the belt is on the point of slipping.');
  if (slipState !== 'on-the-point-of-slipping' || tightTensionN === undefined)
    return refuse('unsupported', 'f06.slipping', 'The tension round the wrap is given only when the belt is on the point of slipping.');
  if (psiSI < 0 || psiSI > theta * (1 + EDGE_ROUNDING)) return refuse('unsupported', 'f06.angle-out-of-range', "That point is not on the belt's arc.");

  const psi = psiSI + 0;
  // (4), worked from the tight end, where the gripping tension keeps its figures however large the ratio is:
  // T_c + (T_2 - T_c) e^(mu psi) = T_c + (T_1 - T_c) e^(mu (psi - theta)). Nothing grips at the no-power speed or with no load.
  const gripping = Math.max(tightTensionN - tc, 0) * Math.exp(muE * (psi - theta));
  return {
    status: 'valid', diagnostics: [],
    data: { psiRad: psi, tensionN: gripping > 0 ? tc + gripping : tightTensionN, grippingTensionN: gripping },
  };
}

/** The forces on a short piece of belt on the governing pulley, (1) and (2): what the drawing of one piece shows. */
export interface PieceForces {
  readonly slackEndTensionN: number;
  readonly tightEndTensionN: number;
  /** Tight end less slack end. */
  readonly differenceN: number;
  /** The pulley's push on the piece: (T_slack + T_tight - 2 T_c) sin(width / 2). */
  readonly rimPushN: number;
  /** The most friction can give: the effective coefficient times the push. */
  readonly frictionLimitN: number;
  /** The two end pulls added together: towards the centre of the pulley, and along the rim towards the tight end. */
  readonly inwardPullN: number;
  readonly alongPullN: number;
  /** Inward pull less the push: what turns the moving piece round the circle. */
  readonly remainderN: number;
}

/** The piece of angle widthRad centred at centrePsiRad from the slack end; both of its ends must lie on the arc. */
export function pieceForces(run: Run<F06Input, F06Data>, centrePsiRad: number, widthRad: number): Outcome<PieceForces> {
  if (!Number.isFinite(widthRad) || !(widthRad > 0) || widthRad >= Math.PI)
    return { status: 'invalid-input', diagnostics: [note('f06.not-valid', 'Enter a number for the angle of the piece.', 'widthRad')] };
  const a = query(run, centrePsiRad - widthRad / 2);
  if (a.status !== 'valid') return { status: a.status as Failure, diagnostics: a.diagnostics };
  const b = query(run, centrePsiRad + widthRad / 2);
  if (b.status !== 'valid') return { status: b.status as Failure, diagnostics: b.diagnostics };
  const sin = Math.sin(widthRad / 2), Ta = a.data.tensionN, Tb = b.data.tensionN;
  const rimPushN = (a.data.grippingTensionN + b.data.grippingTensionN) * sin, inwardPullN = (Ta + Tb) * sin;
  return {
    status: 'valid', diagnostics: [],
    data: {
      slackEndTensionN: Ta, tightEndTensionN: Tb, differenceN: Tb - Ta, rimPushN,
      frictionLimitN: run.result.data!.effectiveCoefficient! * rimPushN,
      inwardPullN, alongPullN: (Tb - Ta) * Math.cos(widthRad / 2), remainderN: inwardPullN - rimPushN,
    },
  };
}

/** The push of each side of a V groove that gives this outward push: each side pushes at half the groove angle to the rim's plane. */
export function flankPushN(rimPushN: number, grooveAngleRad: number): number {
  return rimPushN / (2 * Math.sin(grooveAngleRad / 2));
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F06Input, F06Data, F06Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
