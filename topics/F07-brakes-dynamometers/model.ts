// F07 science: a single short-shoe block brake on a lever, a simple band brake with one end on the pivot pin, and a rope-brake
// dynamometer. Lever balance, the self-energising and self-locking states, braking torque and heat rate, and the query round a wrap.
// Equations, domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in radians, anticlockwise positive.
// The limiting tension ratio e^(mu theta) belongs to F06 and is taken from its `wrapRatio`; it is never written here. The friction
// law is F01's, as a concept only (one contact, mu times N), so nothing is imported from F01. Closed forms only. No React, no drawing.
import type { Diagnostic, Failure, Model, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';
import { MODEL_VERSION as F06_MODEL_VERSION, wrapRatio } from '../F06-belt-tension-power/model';

export const TOPIC_ID = 'F07';
export const MODEL_ID = 'f07-brake-dynamometer';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

/**
 * The ranges of SSOT 2.2. `aboveMin` and `belowMax` mark an end that is itself refused. The spring reading has no upper end of its
 * own: it must be below the dead weight, which is a rule of the two together.
 */
export const F07_LIMITS = {
  drumSpeedRadS: { min: 0, max: 500 },
  pullN: { min: 0, max: 5000 },
  targetTorqueNm: { min: 0, max: 100_000 },
  leverArmM: { min: 0.05, max: 3 },
  blockArmM: { min: 0.01, max: 3 },
  faceHeightM: { min: -1, max: 1 },
  bandArmM: { min: 0.005, max: 3 },
  drumRadiusM: { min: 0.02, max: 1 },
  mu: { min: 0, max: 1 },
  wrapRad: { min: 0, max: 2 * Math.PI, aboveMin: true, belowMax: true },
  deadWeightN: { min: 1, max: 100_000 },
  springReadingN: { min: 0, max: Infinity, aboveMin: true },
  ropeTurns: { min: 0.25, max: 10 },
  ropeMu: { min: 0, max: 1, aboveMin: true },
  drumDiameterM: { min: 0.05, max: 5 },
  ropeDiameterM: { min: 0, max: 0.1 },
} as const;
/** The block brake grips by itself when b - s mu c is at most this fraction of b. It only absorbs rounding. */
export const SELF_LOCK_BAND = 1e-12;
/** A query this little (as a fraction of the wrap) past the tight end is at it: rounding only. */
export const EDGE_ROUNDING = 8 * Number.EPSILON;

export type Device = 'block' | 'band' | 'rope';
export type DrumSense = 'ccw' | 'cw';
export type EffortMode = 'given-pull' | 'given-torque';
export type RopeMode = 'readings' | 'grip';
export type FrictionRole = 'helps' | 'neutral' | 'opposes' | 'self-locking';
export type TightEnd = 'pin' | 'lever';
/** Which way the friction force acts along the lever, seen from the pivot. */
export type FrictionDirection = 'toward-pivot' | 'away-from-pivot' | 'none';

type Effort =
  | { readonly effortMode: 'given-pull'; readonly pullN: number }
  | { readonly effortMode: 'given-torque'; readonly targetTorqueNm: number };
type LeverBrake = Effort & {
  /** The way the drum turns, or tends to turn. */
  readonly drumSense: DrumSense;
  /** A size; 0 is a drum held at rest. */
  readonly drumSpeedRadS: number;
  readonly leverArmM: number;
  readonly drumRadiusM: number;
  readonly mu: number;
};
export type BlockInput = LeverBrake & {
  readonly device: 'block';
  readonly blockArmM: number;
  /** Signed: the height of the pivot above the rubbing face. */
  readonly faceHeightM: number;
};
export type BandInput = LeverBrake & { readonly device: 'band'; readonly bandArmM: number; readonly wrapRad: number };
export type RopeInput = {
  readonly device: 'rope';
  readonly drumSpeedRadS: number;
  readonly deadWeightN: number;
  readonly drumDiameterM: number;
  readonly ropeDiameterM: number;
} & (
  | { readonly ropeMode: 'readings'; readonly springReadingN: number; readonly ropeTurns?: number }
  | { readonly ropeMode: 'grip'; readonly ropeMu: number; readonly ropeTurns: number }
);
export type F07Input = BlockInput | BandInput | RopeInput;

/** The Experiment presets of SSOT 2.2 and 2.3: 300 rev/min for the brakes, 250 rev/min for the rope brake. */
export const F07_PRESETS: { readonly block: BlockInput; readonly band: BandInput; readonly rope: RopeInput } = Object.freeze({
  block: Object.freeze({
    device: 'block', drumSense: 'ccw', drumSpeedRadS: 10 * Math.PI, effortMode: 'given-pull', pullN: 180, leverArmM: 0.6,
    blockArmM: 0.24, faceHeightM: 0.04, drumRadiusM: 0.16, mu: 0.35,
  }),
  band: Object.freeze({
    device: 'band', drumSense: 'cw', drumSpeedRadS: 10 * Math.PI, effortMode: 'given-pull', pullN: 120, leverArmM: 0.5,
    bandArmM: 0.1, drumRadiusM: 0.2, mu: 0.25, wrapRad: (5 * Math.PI) / 4,
  }),
  // A003: the coefficient is the one that makes 400 N read 35 N with one and a half turns.
  rope: Object.freeze({
    device: 'rope', drumSpeedRadS: (25 * Math.PI) / 3, ropeMode: 'grip', deadWeightN: 400, ropeMu: 0.258479987089234, ropeTurns: 1.5,
    drumDiameterM: 1.2, ropeDiameterM: 0.02,
  }),
});

/** Outputs of SSOT 2.5. A quantity that does not apply, or has no value, is absent, never zero. */
export interface F07Data {
  readonly angularSpeedRadS: number;
  // Block brake.
  readonly frictionRole?: FrictionRole;
  /** b - s mu c: the arm of the normal force once friction's moment is taken into it. */
  readonly leverArmOfNormalM?: number;
  /** s b / mu, signed: the face height at which the brake would grip by itself on this drum's sense. Absent when mu = 0. */
  readonly selfLockHeightM?: number;
  /** b / |c|, the coefficient that would grip on the helping sense of this height. Absent when c = 0. */
  readonly selfLockMu?: number;
  readonly selfEnergisingFactor?: number;
  readonly normalForceN?: number;
  readonly frictionForceN?: number;
  readonly frictionOnBlock?: FrictionDirection;
  readonly frictionOnDrum?: FrictionDirection;
  /** The force of the pin on the lever, [x, y]. */
  readonly pivotForceN?: readonly [number, number];
  readonly pivotForceSizeN?: number;
  /** The force of the bearing on the drum, [x, y]. */
  readonly bearingForceN?: readonly [number, number];
  readonly bearingForceSizeN?: number;
  // Band brake.
  readonly tensionRatio?: number;
  readonly tightEnd?: TightEnd;
  readonly tightTensionN?: number;
  readonly slackTensionN?: number;
  readonly leverEndTensionN?: number;
  // Block and band.
  /** `given-torque` only: the pull that gives the wanted torque. */
  readonly pullN?: number;
  // Every device.
  /** A size; it acts against the rotation. */
  readonly brakingTorqueNm?: number;
  /** Block and band: -s M, anticlockwise positive. */
  readonly signedDrumTorqueNm?: number;
  /** The rate at which the brake turns energy into heat. */
  readonly heatRateW?: number;
  // Rope brake.
  /** The torque and the heat rate with the rope's thickness left out: approximate. */
  readonly brakingTorqueThinNm?: number;
  readonly heatRateThinW?: number;
  readonly workPerTurnJ?: number;
  /** `grip` only. */
  readonly springReadingN?: number;
  /** `readings` with the turns given. */
  readonly inferredMu?: number;
}
export interface F07Sample {
  /** The angle round the wrap from the slack end. */
  readonly psiRad: number;
  readonly tensionN: number;
  readonly frictionPerRadianNPerRad: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

type NumberField = keyof typeof F07_LIMITS;
/** Words for the sentences: the quantity, and its range in the units a learner sees. */
const WORDS: Readonly<Record<NumberField, readonly [quantity: string, range: string]>> = {
  drumSpeedRadS: ['the drum speed', 'a drum speed from 0 to 4774 rev/min'],
  pullN: ['the pull on the lever', 'a pull on the lever from 0 to 5000 N'],
  targetTorqueNm: ['the braking torque wanted', 'a braking torque from 0 to 100000 N·m'],
  leverArmM: ['the distance from the pivot to the pull', 'a distance from the pivot to the pull from 50 to 3000 mm'],
  blockArmM: ['the distance from the pivot to the block', 'a distance from the pivot to the block from 10 to 3000 mm'],
  faceHeightM: ['the height of the pivot above the rubbing face', 'a height of the pivot above the rubbing face from -1000 to 1000 mm'],
  bandArmM: ['the distance from the pivot to the line of the band', 'a distance from the pivot to the line of the band from 5 to 3000 mm'],
  drumRadiusM: ['the radius of the drum', 'a drum radius from 20 to 1000 mm'],
  mu: ['the coefficient of friction', 'a coefficient of friction from 0 to 1'],
  // The sentence of SSOT 2.6 stands for both ends of the wrap.
  wrapRad: ['the angle of wrap', 'a wrap from just above 0° to just below 360°'],
  deadWeightN: ['the dead weight', 'a dead weight from 1 to 100000 N'],
  springReadingN: ['the spring balance reading', 'a spring balance reading above 0 N'],
  ropeTurns: ['the number of turns of rope', 'a number of turns of rope from 0.25 to 10'],
  ropeMu: ['the coefficient of friction of the rope', 'a coefficient of friction of the rope above 0, up to 1'],
  drumDiameterM: ['the diameter of the drum', 'a drum diameter from 50 to 5000 mm'],
  ropeDiameterM: ['the diameter of the rope', 'a rope diameter from 0 to 100 mm'],
};
const enterNumber = (field: NumberField) => note('f07.not-valid', `Enter a number for ${WORDS[field][0]}.`, field);
const unusable = (field: string) => note('f07.not-valid', `This file has a value the lab cannot use: ${field}.`, field);

/** The words each choice may take. */
const CHOICES = {
  device: ['block', 'band', 'rope'],
  drumSense: ['ccw', 'cw'],
  effortMode: ['given-pull', 'given-torque'],
  ropeMode: ['readings', 'grip'],
} as const;
type Choice = keyof typeof CHOICES;

/** Every key of SSOT 2.2 in its order, which is the order of the copy that `validate` returns. */
const KEY_ORDER = [
  'device', 'drumSense', 'drumSpeedRadS', 'effortMode', 'pullN', 'targetTorqueNm', 'leverArmM', 'blockArmM', 'faceHeightM', 'bandArmM',
  'drumRadiusM', 'mu', 'wrapRad', 'ropeMode', 'deadWeightN', 'springReadingN', 'ropeTurns', 'ropeMu', 'drumDiameterM', 'ropeDiameterM',
] as const;

/**
 * One code is returned, in this order: a value that cannot be used (missing, not finite, unknown, or belonging to another device or
 * mode), then a value outside its range, then a rule between two values.
 */
export function validate(rawSI: unknown): { ok: true; value: F07Input } | { ok: false; diagnostics: Diagnostic[] } {
  const refused = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
  if (!isRecord(rawSI)) return refused(unusable('parametersSI'));
  const raw = rawSI, has = (k: string) => Object.hasOwn(raw, k), bad: Diagnostic[] = [];
  const wanted = new Set<string>();
  const choose = <K extends Choice>(k: K): (typeof CHOICES)[K][number] | undefined => {
    wanted.add(k);
    const word = CHOICES[k].find((w) => has(k) && raw[k] === w);
    if (word === undefined) bad.push(unusable(k));
    return word;
  };
  const need = (k: NumberField) => {
    wanted.add(k);
    if (!has(k) || !Number.isFinite(raw[k])) bad.push(enterNumber(k));
  };

  const device = choose('device');
  // Without a device the other keys cannot be judged.
  if (device === undefined) return refused(bad[0]!);
  need('drumSpeedRadS');
  if (device === 'rope') {
    const mode = choose('ropeMode');
    need('deadWeightN');
    need('drumDiameterM');
    need('ropeDiameterM');
    if (mode === 'readings') {
      need('springReadingN');
      if (has('ropeTurns')) need('ropeTurns');
    } else if (mode === 'grip') {
      need('ropeMu');
      need('ropeTurns');
    }
  } else {
    choose('drumSense');
    const effort = choose('effortMode');
    if (effort === 'given-pull') need('pullN');
    else if (effort === 'given-torque') need('targetTorqueNm');
    need('leverArmM');
    need('drumRadiusM');
    need('mu');
    if (device === 'block') {
      need('blockArmM');
      need('faceHeightM');
    } else {
      need('bandArmM');
      need('wrapRad');
    }
  }
  for (const k of Object.keys(raw)) if (!wanted.has(k)) bad.push(unusable(k));
  if (bad.length > 0) return refused(bad[0]!);

  for (const key of Object.keys(F07_LIMITS) as NumberField[]) {
    if (!has(key)) continue;
    const x = raw[key] as number;
    const limit: { min: number; max: number; aboveMin?: boolean; belowMax?: boolean } = F07_LIMITS[key];
    const low = limit.aboveMin ? x > limit.min : x >= limit.min;
    const high = limit.belowMax ? x < limit.max : x <= limit.max;
    if (low && high) continue;
    if ((key === 'mu' || key === 'ropeMu') && x < 0) return refused(note('f07.mu-negative', 'A coefficient of friction cannot be negative.', key));
    return refused(note('f07.out-of-range', `Choose ${WORDS[key][1]}.`, key));
  }
  if (device === 'block') {
    const b = raw.blockArmM as number, height = (raw.faceHeightM as number) + (raw.drumRadiusM as number), r = raw.drumRadiusM as number;
    if (b * b + height * height <= r * r)
      return refused(note('f07.pivot-inside-drum', 'The pivot would be inside the drum. Move the pivot or the block.',
        'blockArmM', 'faceHeightM', 'drumRadiusM'));
  }
  if (device === 'rope' && raw.ropeMode === 'readings' && (raw.springReadingN as number) >= (raw.deadWeightN as number))
    return refused(note('f07.spring-not-less-than-weight',
      'The spring balance must read less than the dead weight. If it reads more, the drum is turning the other way: swap the two readings.',
      'springReadingN', 'deadWeightN'));

  // A copy in the order of SSOT 2.2, with no -0.
  const value = Object.fromEntries(KEY_ORDER.filter(has).map((k) => [k, typeof raw[k] === 'number' ? (raw[k] as number) + 0 : raw[k]]));
  return { ok: true, value: value as unknown as F07Input };
}

/** Turns -0 into 0 in every number of a result. */
const clean = (data: F07Data): F07Data =>
  Object.fromEntries(Object.entries(data).map(([k, v]) => [
    k, typeof v === 'number' ? v + 0 : Array.isArray(v) ? v.map((x: number) => x + 0) : v,
  ])) as unknown as F07Data;
const done = (data: F07Data): Outcome<F07Data> => ({ status: 'valid', data: clean(data), diagnostics: [] });
const unsupported = (data: F07Data, d: Diagnostic): Outcome<F07Data> => ({ status: 'unsupported', data: clean(data), diagnostics: [d] });

/** No friction, or a grip so slight that the force it would need is no finite number. */
const noFriction = (brake: 'block' | 'band'): Diagnostic => note('f07.no-friction',
  `With no friction the ${brake} only presses on the drum. There is no braking torque.`, 'mu', 'targetTorqueNm');
const sense = (drumSense: DrumSense): 1 | -1 => (drumSense === 'ccw' ? 1 : -1);

/** SSOT 2.4 (1) and what follows from it. */
function solveBlock(p: BlockInput): Outcome<F07Data> {
  const s = sense(p.drumSense), { mu, blockArmM: b, faceHeightM: c, leverArmM: a, drumRadiusM: r, drumSpeedRadS: w } = p;
  const arm = b - s * mu * c;
  const locks = arm <= SELF_LOCK_BAND * b;
  const frictionRole: FrictionRole = locks ? 'self-locking' : mu === 0 || c === 0 ? 'neutral' : s * c > 0 ? 'helps' : 'opposes';
  // With mu = 0 or c = 0 (or one so small that the quotient overflows) there is no finite height or coefficient to give.
  const height = (s * b) / mu, coefficient = b / Math.abs(c);
  const state: F07Data = {
    angularSpeedRadS: w,
    frictionRole,
    leverArmOfNormalM: arm,
    ...(Number.isFinite(height) ? { selfLockHeightM: height } : {}),
    ...(Number.isFinite(coefficient) ? { selfLockMu: coefficient } : {}),
  };
  // Friction alone presses the block on: (1) asks for a pull that is not above 0, so no force, torque or pull is given.
  if (locks)
    return unsupported(state, note('f07.self-locking',
      'Friction now presses the block on by itself. No pull is needed, and you would have to lift the lever to let go. A brake like this can jam.',
      'faceHeightM', 'mu', 'blockArmM'));

  let normal: number, pull: number, torque: number;
  if (p.effortMode === 'given-pull') {
    pull = p.pullN;
    normal = (pull * a) / arm;
    torque = mu * normal * r;
  } else {
    torque = p.targetTorqueNm;
    normal = torque / (mu * r);
    pull = (normal * arm) / a;
    if (mu === 0 || !Number.isFinite(normal) || !Number.isFinite(pull)) return unsupported(state, noFriction('block'));
  }
  const friction = mu * normal;
  const onBlock: FrictionDirection = friction === 0 ? 'none' : s > 0 ? 'toward-pivot' : 'away-from-pivot';
  const onDrum: FrictionDirection = friction === 0 ? 'none' : s > 0 ? 'away-from-pivot' : 'toward-pivot';
  const pivot: [number, number] = [s * friction, pull - normal], bearing: [number, number] = [-s * friction, normal];
  return done({
    ...state,
    selfEnergisingFactor: b / arm,
    normalForceN: normal,
    frictionForceN: friction,
    frictionOnBlock: onBlock,
    frictionOnDrum: onDrum,
    pivotForceN: pivot,
    pivotForceSizeN: Math.hypot(...pivot),
    bearingForceN: bearing,
    bearingForceSizeN: Math.hypot(...bearing),
    brakingTorqueNm: torque,
    signedDrumTorqueNm: -s * torque,
    heatRateW: torque * w,
    ...(p.effortMode === 'given-torque' ? { pullN: pull } : {}),
  });
}

/** SSOT 2.4 (2) and (3). In the rig layout a drum turning clockwise runs in under the band at the pin end. */
function solveBand(p: BandInput): Outcome<F07Data> {
  const s = sense(p.drumSense), { bandArmM: b, leverArmM: a, drumRadiusM: r, drumSpeedRadS: w, mu, wrapRad } = p;
  const wrap = wrapRatio({ frictionCoefficient: mu, wrapRad });
  if (wrap.status !== 'valid') return { status: wrap.status, diagnostics: wrap.diagnostics }; // unreachable inside the domains of 2.2
  const ratio = wrap.limitingRatio;
  const tightEnd: TightEnd = s < 0 ? 'pin' : 'lever';
  const state: F07Data = { angularSpeedRadS: w, tensionRatio: ratio, tightEnd };

  let tight: number, slack: number;
  if (p.effortMode === 'given-pull') {
    const held = (p.pullN * a) / b;
    slack = tightEnd === 'pin' ? held : held / ratio;
    tight = tightEnd === 'pin' ? ratio * held : held;
  } else {
    slack = p.targetTorqueNm / r / (ratio - 1);
    tight = ratio * slack;
    if (mu === 0 || !Number.isFinite(tight)) return unsupported(state, noFriction('band'));
  }
  const leverEnd = tightEnd === 'pin' ? slack : tight;
  const torque = p.effortMode === 'given-torque' ? p.targetTorqueNm : (tight - slack) * r;
  return done({
    ...state,
    tightTensionN: tight,
    slackTensionN: slack,
    leverEndTensionN: leverEnd,
    brakingTorqueNm: torque,
    signedDrumTorqueNm: -s * torque,
    heatRateW: torque * w,
    ...(p.effortMode === 'given-torque' ? { pullN: (leverEnd * b) / a } : {}),
  });
}

/** SSOT 2.4 (4). The rope's tensions act on its centre line, at radius (D + d) / 2. */
function solveRope(p: RopeInput): Outcome<F07Data> {
  const { deadWeightN: weight, drumDiameterM: D, ropeDiameterM: d, drumSpeedRadS: w } = p;
  let spring: number;
  let extra: Partial<F07Data> = {};
  if (p.ropeMode === 'grip') {
    // Ten turns is the whole of F06's wrap range, so every case of 2.2 is inside it.
    const wrap = wrapRatio({ frictionCoefficient: p.ropeMu, wrapRad: 2 * Math.PI * p.ropeTurns });
    if (wrap.status !== 'valid') return { status: wrap.status, diagnostics: wrap.diagnostics }; // unreachable inside the domains of 2.2
    spring = weight / wrap.limitingRatio;
    extra = { springReadingN: spring };
  } else {
    spring = p.springReadingN;
    if (p.ropeTurns !== undefined) {
      // W / S = e^(mu theta) turned round. A reading too small for the quotient to be a number is still a usable one.
      const quotient = weight / spring;
      const logRatio = Number.isFinite(quotient) ? Math.log(quotient) : Math.log(weight) - Math.log(spring);
      extra = { inferredMu: logRatio / (2 * Math.PI * p.ropeTurns) };
    }
  }
  const net = weight - spring;
  const torque = (net * (D + d)) / 2, thin = (net * D) / 2;
  return done({
    angularSpeedRadS: w,
    brakingTorqueNm: torque,
    heatRateW: torque * w,
    brakingTorqueThinNm: thin,
    heatRateThinW: thin * w,
    workPerTurnJ: net * Math.PI * (D + d),
    ...extra,
  });
}

/** `solve` without the snapshot around the parameters. */
export function solveBrake(input: F07Input): Outcome<F07Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value;
  return p.device === 'block' ? solveBlock(p) : p.device === 'band' ? solveBand(p) : solveRope(p);
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F07Input>): Outcome<F07Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).join() === 'modelF06'
    && input.solverConfig.modelF06 === F06_MODEL_VERSION;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f07.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveBrake(input.parametersSI);
}

/** The tension psiSI radians round a band or a rope from its slack end, T_2 e^(mu psi). */
export function query(run: Run<F07Input, F07Data>, psiSI: number): Outcome<F07Sample> {
  const { result } = run;
  const p = run.input.parametersSI;
  const refuse = (status: Failure, code: string, message: string): Outcome<F07Sample> => ({ status, diagnostics: [note(code, message, 'psiSI')] });
  const offBand = 'That angle is not on the band.';
  if (result.status === 'invalid-input') return { status: result.status, diagnostics: result.diagnostics };
  // A block touches the drum at one point, and a rope with no turns given has no wrap to go round.
  if (p.device === 'block' || (p.device === 'rope' && p.ropeTurns === undefined)) return refuse('unsupported', 'f07.no-wrap', offBand);
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(psiSI)) return refuse('invalid-input', 'f07.not-valid', 'Enter a number for the angle round the wrap.');

  const theta = p.device === 'band' ? p.wrapRad : 2 * Math.PI * p.ropeTurns!;
  if (psiSI < 0 || psiSI > theta * (1 + EDGE_ROUNDING)) return refuse('unsupported', 'f07.angle-outside-wrap', offBand);
  const psi = psiSI + 0;
  const mu = p.device === 'band' ? p.mu : p.ropeMode === 'grip' ? p.ropeMu : result.data.inferredMu!;
  const slack = p.device === 'band' ? result.data.slackTensionN! : p.ropeMode === 'grip' ? result.data.springReadingN! : p.springReadingN;
  const wrap = wrapRatio({ frictionCoefficient: mu, wrapRad: Math.min(psi, theta) });
  // Two readings can ask for a coefficient above the largest that the tension ratio accepts. Say so, rather than work it out here.
  if (wrap.status !== 'valid')
    return refuse('unsupported', 'f07.ratio-not-available', 'These two readings ask for more friction than the lab can follow round the rope.');
  const tension = slack * wrap.limitingRatio;
  return { status: 'valid', diagnostics: [], data: { psiRad: psi, tensionN: tension + 0, frictionPerRadianNPerRad: mu * tension + 0 } };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F07Input, F07Data, F07Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
