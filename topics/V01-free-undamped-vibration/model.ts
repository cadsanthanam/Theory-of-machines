// V01 science: free undamped vibration of one mass on one spring, or one disc on one shaft, and the three static helpers.
// SI in, SI out. x is measured from the rest position, positive to the right; twist is positive counter-clockwise seen from the free end.
// Equations, ranges and sentences: topic SSOT section 2. Every output is a closed form; there is no time stepping or search.
// V02 to V05 may import this file, so its exported names are frozen once a consumer uses them. No React, no drawing.
import type { Diagnostic, Numeric, Outcome, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'V01';
export const MODEL_ID = 'v01-free-undamped';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'V-x-eq-v1';
/** Standard gravity, a constant of this model version, not an input. */
export const GRAVITY_M_S2 = 9.80665;
export const TIME_MAX_S = 60;
export const SAMPLES_PER_PERIOD = 200;
/** The largest amplitude the model accepts: 1 m, or 30 degrees of twist. */
export const SWING_MAX_M = 1;
export const TWIST_MAX_RAD = Math.PI / 6;

export type Range = readonly [low: number, high: number];
/** Inclusive limits of every input. */
export const LIMITS = {
  massKg: [0.001, 100_000],
  stiffnessNPerM: [0.1, 1e9],
  x0M: [-1, 1],
  v0MPerS: [-100, 100],
  inertiaKgM2: [1e-6, 1e4],
  torsionalStiffnessNmPerRad: [0.01, 1e8],
  theta0Rad: [-Math.PI / 6, Math.PI / 6],
  omega0RadPerS: [-1000, 1000],
  staticDeflectionM: [1e-5, 1],
  naturalFrequencyRadPerS: [1e-5, 1e5],
  shearModulusPa: [1e9, 3e11],
  diameterM: [0.001, 1],
  lengthM: [0.01, 10],
} as const satisfies Record<string, Range>;

export interface TranslationalParameters {
  readonly variant: 'translational';
  readonly massKg: number;
  readonly stiffnessNPerM: number;
  /** Displacement at release. */
  readonly x0M: number;
  /** Velocity at release. */
  readonly v0MPerS: number;
}
export interface TorsionalParameters {
  readonly variant: 'torsional';
  readonly inertiaKgM2: number;
  readonly torsionalStiffnessNmPerRad: number;
  readonly theta0Rad: number;
  readonly omega0RadPerS: number;
}
export type FreeParameters = TranslationalParameters | TorsionalParameters;

/** The rig of the Experiment. */
export const PRESET_TRANSLATIONAL: TranslationalParameters = Object.freeze({ variant: 'translational', massKg: 2.5, stiffnessNPerM: 1000, x0M: 0.02, v0MPerS: 0 });
export const PRESET_TORSIONAL: TorsionalParameters = Object.freeze({ variant: 'torsional', inertiaKgM2: 0.25, torsionalStiffnessNmPerRad: 2513.27412287183, theta0Rad: Math.PI / 90, omega0RadPerS: 0 });

export interface FreeOutput {
  /** Says which units the next values carry: metres for a mass, radians for a disc. */
  readonly variant: FreeParameters['variant'];
  readonly naturalFrequencyRadPerS: number;
  readonly naturalFrequencyHz: number;
  readonly naturalPeriodS: number;
  /** m, or rad for the torsional variant. */
  readonly amplitude: number;
  /** m/s, or rad/s. */
  readonly greatestSpeed: number;
  /** m/s², or rad/s². */
  readonly greatestAcceleration: number;
  readonly totalEnergyJ: number;
  /** In (−π, π]. Underdetermined when nothing moves. */
  readonly phaseRad: Numeric;
  /** The first time the displacement reaches +amplitude. Underdetermined when nothing moves. */
  readonly firstPeakTimeS: Numeric;
  /** The first time the displacement reaches −amplitude. Underdetermined when nothing moves. */
  readonly firstTroughTimeS: Numeric;
  /** Where the spring and the moving block hold the same energy: this far from rest on either side (m, or rad), each with half of the total. */
  readonly equalShareDisplacement: number;
  readonly equalShareEnergyJ: number;
  /** Translational only. */
  readonly staticDeflectionIfHungM?: number;
}
export interface FreeQuery {
  readonly timeS: number;
  /** m, or rad. */
  readonly displacement: number;
  /** m/s, or rad/s. */
  readonly velocity: number;
  /** m/s², or rad/s². */
  readonly acceleration: number;
  /** What the spring puts on the block, back toward rest (N), or the shaft on the disc (N·m): −k x. */
  readonly restoringForce: number;
  readonly springEnergyJ: number;
  readonly motionEnergyJ: number;
  readonly totalEnergyJ: number;
}
export type Validation<P> = { readonly ok: true; readonly value: P } | { readonly ok: false; readonly diagnostics: Diagnostic[] };

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const invalid = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input', diagnostics }) as const;

// Equations. Each takes checked numbers; the solvers below do the checking.
/** √(k/m) for a mass on a spring, √(kt/J) for a disc on a shaft, in rad/s. */
export const naturalFrequency = (stiffness: number, inertia: number): number => Math.sqrt(stiffness / inertia);
/** The size of the velocity of an undamped swing as it passes x: ωn √(X² − x²). NaN when x lies outside the swing. */
export const speedAtPosition = (naturalFrequencyRadPerS: number, amplitude: number, x: number): number => naturalFrequencyRadPerS * Math.sqrt((amplitude - x) * (amplitude + x));
/** Intervals of the drawn trace: at least SAMPLES_PER_PERIOD for each period of the run shown. The 1e-9 keeps a whole number of periods whole despite rounding. */
export const sampleIntervals = (axisS: number, naturalPeriodS: number): number => SAMPLES_PER_PERIOD * Math.ceil(axisS / naturalPeriodS - 1e-9);

type Field = keyof typeof LIMITS;
/** Words and limits of the range sentence. Twist is told in degrees. */
const WORDS: Record<Field, readonly [quantity: string, unit: string]> = {
  massKg: ['mass', 'kg'], stiffnessNPerM: ['spring stiffness', 'N/m'], x0M: ['starting displacement', 'm'], v0MPerS: ['starting velocity', 'm/s'],
  inertiaKgM2: ['moment of inertia', 'kg·m²'], torsionalStiffnessNmPerRad: ['torsional stiffness', 'N·m/rad'], theta0Rad: ['starting twist', 'degrees'], omega0RadPerS: ['starting angular velocity', 'rad/s'],
  staticDeflectionM: ['static deflection', 'm'], naturalFrequencyRadPerS: ['natural frequency', 'rad/s'], shearModulusPa: ['shear modulus', 'Pa'], diameterM: ['shaft diameter', 'm'], lengthM: ['shaft length', 'm'],
};
const NOT_POSITIVE: Partial<Record<Field, readonly [code: string, message: string]>> = {
  massKg: ['v01.mass-not-positive', 'The mass must be more than zero.'],
  inertiaKgM2: ['v01.mass-not-positive', "The disc's inertia must be more than zero."],
};
const SPRING: Partial<Record<Field, { readonly zero: string; readonly negative: string }>> = {
  stiffnessNPerM: {
    zero: 'With no spring, nothing pulls the mass back, so it does not swing. It keeps moving at its starting speed.',
    negative: 'A spring that pushes the mass away makes it run off. There is no swing and no period.',
  },
  torsionalStiffnessNmPerRad: {
    zero: 'With no shaft stiffness, nothing turns the disc back, so it does not swing. It keeps turning at its starting speed.',
    negative: 'A shaft that pushes the disc further round makes it run off. There is no swing and no period.',
  },
};

/** Missing, not a number, not positive where it must be, then outside the range: one diagnostic for the field, the first that applies. */
function checkNumber(bad: Diagnostic[], value: unknown, field: Field): void {
  const [quantity, unit] = WORDS[field], [low, high] = LIMITS[field];
  if (typeof value !== 'number' || !Number.isFinite(value)) { bad.push(note('v01.not-valid', `Enter a number for ${quantity}.`, field)); return; }
  const mass = NOT_POSITIVE[field], spring = SPRING[field];
  if (mass && value <= 0) bad.push(note(mass[0], mass[1], field));
  else if (spring && value === 0) bad.push(note('v01.stiffness-zero', spring.zero, field));
  else if (spring && value < 0) bad.push(note('v01.stiffness-negative', spring.negative, field));
  else if (value < low || value > high) {
    const shown = (x: number) => String(field === 'theta0Rad' ? Math.round((x * 180) / Math.PI) : x).replace('-', '−');
    bad.push(note('v01.out-of-range', `Choose a ${quantity} from ${shown(low)} to ${shown(high)} ${unit}.`, field));
  }
}
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
/** Faults of a plain record with exactly these numeric keys. */
function checkRecord(raw: unknown, fields: readonly Field[], optional: readonly Field[] = [], extra: readonly string[] = []): Diagnostic[] {
  if (!isRecord(raw)) return [note('v01.not-valid', 'Enter a number for each value.')];
  const bad: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!(fields as readonly string[]).includes(key) && !(optional as readonly string[]).includes(key) && !extra.includes(key)) bad.push(note('v01.not-valid', `Enter a number for ${key}.`, key));
  for (const field of fields) checkNumber(bad, raw[field], field);
  for (const field of optional) if (raw[field] !== undefined) checkNumber(bad, raw[field], field);
  return bad;
}

const TRANSLATIONAL = ['massKg', 'stiffnessNPerM', 'x0M', 'v0MPerS'] as const;
const TORSIONAL = ['inertiaKgM2', 'torsionalStiffnessNmPerRad', 'theta0Rad', 'omega0RadPerS'] as const;

/** The two variants in one set of letters: inertia, stiffness, start and starting speed. */
function parts(p: FreeParameters): readonly [inertia: number, stiffness: number, x0: number, v0: number] {
  return p.variant === 'translational' ? [p.massKg, p.stiffnessNPerM, p.x0M, p.v0MPerS] : [p.inertiaKgM2, p.torsionalStiffnessNmPerRad, p.theta0Rad, p.omega0RadPerS];
}

export function validate(rawSI: unknown): Validation<FreeParameters> {
  const variant = isRecord(rawSI) ? rawSI.variant : undefined;
  if (variant !== 'translational' && variant !== 'torsional') return { ok: false, diagnostics: [note('v01.not-valid', 'Choose translational or torsional.', 'variant')] };
  const bad = checkRecord(rawSI, variant === 'translational' ? TRANSLATIONAL : TORSIONAL, [], ['variant']);
  if (bad.length) return { ok: false, diagnostics: bad };
  const value = { ...(rawSI as object) } as FreeParameters, [inertia, stiffness, x0, v0] = parts(value);
  const swing = Math.hypot(x0, v0 / naturalFrequency(stiffness, inertia));
  if (value.variant === 'translational' && swing > SWING_MAX_M) return { ok: false, diagnostics: [note('v01.swing-too-large', 'This start would swing the mass more than 1 m. Choose a smaller pull or a slower start.', 'x0M', 'v0MPerS')] };
  if (value.variant === 'torsional' && swing > TWIST_MAX_RAD) return { ok: false, diagnostics: [note('v01.swing-too-large', 'This start would twist the disc more than 30°. Choose a smaller twist or a slower start.', 'theta0Rad', 'omega0RadPerS')] };
  return { ok: true, value };
}

export function makeSnapshot(parametersSI: FreeParameters): Snapshot<FreeParameters> {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: {} };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];
/** Checks everything about a snapshot: its identity, its empty solver configuration and its parameters. */
function checkSnapshot(raw: unknown): { readonly ok: true; readonly value: Snapshot<FreeParameters> } | { readonly ok: false; readonly status: 'invalid-input' | 'unsupported'; readonly diagnostics: Diagnostic[] } {
  const unsupported = (field: string) => ({ ok: false as const, status: 'unsupported' as const, diagnostics: [note('v01.unsupported-snapshot', 'This case was not made for this version of the model.', field)] });
  if (!isRecord(raw)) return unsupported('snapshot');
  const strange = Object.keys(raw).find((key) => !SNAPSHOT_KEYS.includes(key));
  if (strange !== undefined) return unsupported(strange);
  const wanted = makeSnapshot(PRESET_TRANSLATIONAL);
  for (const key of ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId'] as const) if (raw[key] !== wanted[key]) return unsupported(key);
  if (!isRecord(raw.solverConfig) || Object.keys(raw.solverConfig).length) return unsupported('solverConfig');
  const checked = validate(raw.parametersSI);
  return checked.ok ? { ok: true, value: makeSnapshot(checked.value) } : { ok: false, status: 'invalid-input', diagnostics: checked.diagnostics };
}
/** For the shared createRun: returns the checked snapshot, or throws with the first sentence. */
export function validateSnapshot(raw: unknown): Snapshot<FreeParameters> {
  const checked = checkSnapshot(raw);
  if (!checked.ok) throw Error(checked.diagnostics[0]!.message);
  return checked.value;
}

export function solve(input: Snapshot<FreeParameters>): Outcome<FreeOutput> {
  const checked = checkSnapshot(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const p = checked.value.parametersSI, [inertia, stiffness, x0, v0] = parts(p);
  const wn = naturalFrequency(stiffness, inertia), period = (2 * Math.PI) / wn, amplitude = Math.hypot(x0, v0 / wn);
  // + 0 turns -0 into 0, so that a start at rest to the left has phase +π, not -π.
  const psi = Math.atan2(v0 / wn + 0, x0 + 0);
  const undetermined = (unitSI: string): Numeric => ({ valueSI: null, unitSI, status: 'underdetermined', reason: p.variant === 'translational' ? 'the mass does not move' : 'the disc does not move' });
  const data: FreeOutput = {
    variant: p.variant,
    naturalFrequencyRadPerS: wn,
    naturalFrequencyHz: wn / (2 * Math.PI),
    naturalPeriodS: period,
    amplitude,
    greatestSpeed: wn * amplitude,
    greatestAcceleration: wn * wn * amplitude,
    totalEnergyJ: 0.5 * stiffness * amplitude * amplitude,
    phaseRad: amplitude ? { valueSI: psi, unitSI: 'rad', status: 'valid' } : undetermined('rad'),
    firstPeakTimeS: amplitude ? { valueSI: (psi < 0 ? psi + 2 * Math.PI : psi) / wn, unitSI: 's', status: 'valid' } : undetermined('s'),
    firstTroughTimeS: amplitude ? { valueSI: ((psi + Math.PI) % (2 * Math.PI)) / wn, unitSI: 's', status: 'valid' } : undetermined('s'),
    equalShareDisplacement: amplitude / Math.SQRT2,
    equalShareEnergyJ: 0.25 * stiffness * amplitude * amplitude,
    ...(p.variant === 'translational' ? { staticDeflectionIfHungM: (p.massKg * GRAVITY_M_S2) / p.stiffnessNPerM } : {}),
  };
  return { status: 'valid', data, diagnostics: [] };
}

/** The motion at time t after release. A Run of the shared createRun fits, and so does `{ input: makeSnapshot(parameters) }`. */
export function query(run: { readonly input: Snapshot<FreeParameters> }, tSI: number): Outcome<FreeQuery> {
  const checked = checkSnapshot(run.input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  if (!Number.isFinite(tSI)) return invalid([note('v01.not-valid', 'Enter a number for time.', 'timeS')]);
  if (tSI < 0 || tSI > TIME_MAX_S) return { status: 'unsupported', diagnostics: [note('v01.time-out-of-range', `Time must be from 0 s to ${TIME_MAX_S} s.`, 'timeS')] };
  const [inertia, stiffness, x0, v0] = parts(checked.value.parametersSI), wn = naturalFrequency(stiffness, inertia);
  const c = Math.cos(wn * tSI), s = Math.sin(wn * tSI);
  const x = x0 * c + (v0 / wn) * s + 0, v = -x0 * wn * s + v0 * c + 0, spring = 0.5 * stiffness * x * x, motion = 0.5 * inertia * v * v;
  return { status: 'valid', diagnostics: [], data: { timeS: tSI, displacement: x, velocity: v, acceleration: -wn * wn * x + 0, restoringForce: -stiffness * x + 0, springEnergyJ: spring, motionEnergyJ: motion, totalEnergyJ: spring + motion } };
}

export const v01Model = Object.freeze({ kind: 'swept', validate, solve, query } as const);

export interface StaticDeflectionInput {
  /** Needed only for the stiffness: the frequency follows from the deflection alone. */
  readonly massKg?: number;
  readonly staticDeflectionM: number;
}
export interface StaticDeflectionOutput {
  readonly naturalFrequencyRadPerS: number;
  readonly naturalFrequencyHz: number;
  readonly naturalPeriodS: number;
  /** Only when the mass is given. */
  readonly stiffnessNPerM?: number;
}
export function staticDeflection(input: StaticDeflectionInput): Outcome<StaticDeflectionOutput> {
  const bad = checkRecord(input, ['staticDeflectionM'], ['massKg']);
  if (bad.length) return invalid(bad);
  const { massKg, staticDeflectionM: d } = input, wn = Math.sqrt(GRAVITY_M_S2 / d);
  return {
    status: 'valid', diagnostics: [],
    data: { naturalFrequencyRadPerS: wn, naturalFrequencyHz: wn / (2 * Math.PI), naturalPeriodS: (2 * Math.PI) / wn, ...(massKg === undefined ? {} : { stiffnessNPerM: (massKg * GRAVITY_M_S2) / d }) },
  };
}

export interface FrequencyDesignInput { readonly massKg: number; readonly naturalFrequencyRadPerS: number }
export interface FrequencyDesignOutput { readonly stiffnessNPerM: number; readonly staticDeflectionM: number }
/** The same relation turned round. It checks its inputs only: a consumer applies its own limits to the answer. */
export function staticDeflectionForFrequency(input: FrequencyDesignInput): Outcome<FrequencyDesignOutput> {
  const bad = checkRecord(input, ['massKg', 'naturalFrequencyRadPerS']);
  if (bad.length) return invalid(bad);
  const { massKg: m, naturalFrequencyRadPerS: wn } = input;
  return { status: 'valid', diagnostics: [], data: { stiffnessNPerM: m * wn * wn, staticDeflectionM: GRAVITY_M_S2 / (wn * wn) } };
}

export interface RunAwayInput { readonly massKg: number; readonly stiffnessNPerM: number }
/**
 * For the side note on a spring that pushes away (k < 0), which is not a vibration and which validate() refuses: a block let go at rest then moves
 * as x0 cosh(√(−k/m) t), and its distance from the centre has doubled after acosh(2)/√(−k/m) seconds, whatever x0 is.
 */
export function runAwayDoublingTime(input: RunAwayInput): Outcome<{ readonly doublingTimeS: number }> {
  if (!isRecord(input)) return invalid([note('v01.not-valid', 'Enter a number for each value.')]);
  const bad: Diagnostic[] = [];
  checkNumber(bad, input.massKg, 'massKg');
  const k = input.stiffnessNPerM, [low, high] = LIMITS.stiffnessNPerM;
  if (!(typeof k === 'number' && -k >= low && -k <= high)) bad.push(note('v01.out-of-range', `Choose a spring stiffness from −${high} to −${low} N/m.`, 'stiffnessNPerM'));
  if (bad.length) return invalid(bad);
  return { status: 'valid', diagnostics: [], data: { doublingTimeS: Math.acosh(2) / naturalFrequency(-k, input.massKg) } };
}

export interface ShaftInput { readonly shearModulusPa: number; readonly diameterM: number; readonly lengthM: number }
export interface ShaftOutput { readonly polarSecondMomentM4: number; readonly torsionalStiffnessNmPerRad: number }
/** A solid round shaft held at one end: kt = G Jp/L with Jp = π d⁴/32. */
export function solidShaftStiffness(input: ShaftInput): Outcome<ShaftOutput> {
  const bad = checkRecord(input, ['shearModulusPa', 'diameterM', 'lengthM']);
  if (bad.length) return invalid(bad);
  const jp = (Math.PI * input.diameterM ** 4) / 32;
  return { status: 'valid', diagnostics: [], data: { polarSecondMomentM4: jp, torsionalStiffnessNmPerRad: (input.shearModulusPa * jp) / input.lengthM } };
}
