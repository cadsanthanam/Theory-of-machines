// V04 science: a machine on spring and damper mounts (force passed to the floor) and a mass on mounts on a moving support.
// Two models: the steady cycle (swept, query t within one cycle) and the mount design (static).
// SI in, SI out; x, y and the floor force are positive upward; every phase is a lag behind the shaking force or the support.
// Equations, ranges and sentences: topic SSOT section 2. ωn, cc, ζ, r, MF and the lag come from V03's steady response, the static
// deflection from V01: neither is worked out again here. The out-of-balance force is D07's and is not computed. No React, no drawing.
import type { Diagnostic, Outcome, Snapshot } from '../../src/shared/scientific-run';
import * as v01 from '../V01-free-undamped-vibration/model';
import * as v03 from '../V03-forced-vibration-resonance/model';

export const TOPIC_ID = 'V04';
export const MODEL_ID = 'v04-isolation';
export const DESIGN_MODEL_ID = 'v04-mount-design';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = v01.CONVENTION_ID;
export const PHASE_CONVENTION_ID = v03.PHASE_CONVENTION_ID;
/** Every transmissibility curve passes through 1 at this frequency ratio, whatever the damping. */
export const CROSSOVER_RATIO = Math.SQRT2;
/** r² within this share of 2 is the crossover itself. */
const CROSSOVER_BAND = 1e-9;
/** Rounding allowed at the end of the cycle, as a share of the period. */
const CYCLE_ROUNDING = 1e-12;

export const LIMITS = {
  massKg: v03.LIMITS.massKg,
  stiffnessNPerM: v03.LIMITS.stiffnessNPerM,
  dampingNsPerM: v03.LIMITS.dampingNsPerM,
  forceAmplitudeN: v03.LIMITS.forceAmplitudeN,
  baseAmplitudeM: [1e-6, 0.1],
  speedRadPerS: v03.LIMITS.forcingRadPerS,
  requiredTransmissibility: [0.001, 0.99],
  designDampingRatio: [0, 1],
} as const satisfies Record<string, v01.Range>;

interface MountParameters {
  readonly massKg: number;
  /** Total stiffness and damping of the mounts. */
  readonly stiffnessNPerM: number;
  readonly dampingNsPerM: number;
  /** Running speed of the machine, or the angular frequency of the support. */
  readonly speedRadPerS: number;
}
export interface ForceParameters extends MountParameters { readonly variant: 'force'; readonly forceAmplitudeN: number }
export interface BaseParameters extends MountParameters { readonly variant: 'base'; readonly baseAmplitudeM: number }
export type IsolationParameters = ForceParameters | BaseParameters;
export const PRESET_FORCE: ForceParameters = Object.freeze({ variant: 'force', massKg: 100, stiffnessNPerM: 40_000, dampingNsPerM: 400, forceAmplitudeN: 200, speedRadPerS: 20 * Math.PI });
export const PRESET_BASE: BaseParameters = Object.freeze({ variant: 'base', massKg: 2, stiffnessNPerM: 800, dampingNsPerM: 16, baseAmplitudeM: 0.002, speedRadPerS: 50 });
export type IsolationSnapshot = Snapshot<IsolationParameters> & { readonly variant: IsolationParameters['variant']; readonly phaseConventionId: string; readonly consumedModels: Readonly<Record<string, string>> };

export type Region = 'below-crossover' | 'crossover' | 'isolating';
export interface IsolationOutput {
  readonly variant: IsolationParameters['variant'];
  readonly state: 'steady' | 'no-steady-swing';
  readonly region: Region;
  readonly naturalFrequencyRadPerS: number;
  readonly criticalDampingNsPerM: number;
  readonly dampingRatio: number;
  readonly frequencyRatio: number;
  /** How far the mounts are squeezed by the weight at rest. */
  readonly staticDeflectionM: number;
  /** The weight the mounts carry: what squeezes them by the static deflection. */
  readonly weightN: number;
  /** V03's magnification factor and lag (in `base`, the lag of the mount's stretch behind the support). */
  readonly magnificationFactor?: number;
  readonly lagRad?: number;
  readonly lagDeg?: number;
  readonly transmissibility?: number;
  readonly largestTransmissibility?: number;
  readonly largestTransmissibilityRatio?: number;
  readonly transmissibilityAtResonance?: number;
  /** The speed of the largest transmissibility; and, for a shaken machine, the largest force on the floor. Damped mounts only. */
  readonly largestTransmissibilitySpeedRadPerS?: number;
  readonly largestFloorForceAmplitudeN?: number;
  readonly transmissibilityShortForm?: number;
  readonly shortFormErrorPercent?: number;
  // force
  readonly machineSwingM?: number;
  readonly floorForceAmplitudeN?: number;
  readonly isolationPercent?: number;
  readonly forceMultiple?: number;
  readonly springPartN?: number;
  readonly damperPartN?: number;
  readonly floorForceLagRad?: number;
  readonly floorForceLagDeg?: number;
  // base
  readonly supportForceN?: number;
  readonly absoluteMotionRatio?: number;
  readonly instrumentSwingM?: number;
  readonly stretchRatio?: number;
  readonly mountStretchM?: number;
  readonly mountForceN?: number;
  readonly motionLagDeg?: number;
  readonly stretchLagDeg?: number;
  readonly notApplicable: Readonly<Record<string, string>>;
}
export interface IsolationQuery {
  readonly timeS: number;
  readonly displacement?: number;
  readonly force?: number;
  readonly floorForce?: number;
  readonly springForce?: number;
  readonly damperForce?: number;
  readonly baseDisplacement?: number;
  readonly stretch?: number;
  readonly mountForce?: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const invalid = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input', diagnostics }) as const;
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
const short = (x: number): number => Number(x.toPrecision(3));
const degrees = (rad: number): number => (rad * 180) / Math.PI;
/** A force in a sentence: 3 figures, and from 1000 N the nearest 10 N with "about". */
const newtons = (x: number): string => (x >= 1000 ? `about ${Math.round(x / 10) * 10} N` : `${short(x)} N`);

type Field = keyof typeof LIMITS;
const WORDS: Record<Field, readonly [quantity: string, unit: string]> = {
  massKg: ['mass', 'kg'], stiffnessNPerM: ['mount stiffness', 'N/m'], dampingNsPerM: ['damping', 'N·s/m'], forceAmplitudeN: ['shaking force', 'N'],
  baseAmplitudeM: ['motion of the support', 'm'], speedRadPerS: ['running speed', 'rad/s'], requiredTransmissibility: ['share of the force', ''], designDampingRatio: ['damping ratio', ''],
};
const REDUCTION = 'Choose an isolation from 1 % to 99.9 %. Mounts cannot isolate 100 %, and 0 % needs no mounts.';
function checkNumber(bad: Diagnostic[], value: unknown, field: Field): void {
  const [quantity, unit] = WORDS[field], [low, high] = LIMITS[field];
  if (typeof value !== 'number' || !Number.isFinite(value)) { bad.push(note('v04.not-valid', `Enter a number for ${quantity}.`, field)); return; }
  const outside = value < low || value > high;
  if (field === 'massKg' && value <= 0) bad.push(note('v04.mass-not-positive', 'The mass must be more than zero.', field));
  else if (field === 'stiffnessNPerM' && value === 0) bad.push(note('v04.stiffness-zero', 'With no mounts, nothing pulls the mass back, so it does not swing. The damper only slows it to a stop.', field));
  else if (field === 'stiffnessNPerM' && value < 0) bad.push(note('v04.stiffness-negative', 'Mounts that push the mass away make it run off. There is no swing to damp.', field));
  else if (field === 'dampingNsPerM' && value < 0) bad.push(note('v04.damping-negative', 'A damper only takes energy out of the motion. A negative value would push the mass along and make each swing bigger than the last, so it is not allowed. Choose zero or more.', field));
  else if (field === 'forceAmplitudeN' && value <= 0) bad.push(note('v04.force-not-positive', 'Choose a shaking force greater than zero.', field));
  else if (field === 'baseAmplitudeM' && value <= 0) bad.push(note('v04.base-motion-not-positive', 'Choose a motion of the support greater than zero.', field));
  else if (field === 'speedRadPerS' && value <= 0) bad.push(note('v04.speed-not-positive', 'Choose a running speed greater than zero. A machine at rest passes no shaking to the floor.', field));
  else if (field === 'requiredTransmissibility' && outside) bad.push(note('v04.reduction-out-of-range', REDUCTION, field));
  else if (field === 'designDampingRatio' && outside) bad.push(note('v04.design-damping-out-of-range', 'Choose a damping ratio from 0 to 1.', field));
  else if (outside) bad.push(note('v04.out-of-range', `Choose a ${quantity} from ${low} to ${high} ${unit}.`, field));
}
function checkRecord(raw: unknown, fields: readonly Field[], also: readonly string[] = []): Diagnostic[] {
  if (!isRecord(raw)) return [note('v04.not-valid', 'Enter a number for each value.')];
  const bad: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!(fields as readonly string[]).includes(key) && !also.includes(key)) bad.push(note('v04.not-valid', `Enter a number for ${key}.`, key));
  for (const field of fields) checkNumber(bad, raw[field], field);
  return bad;
}

/** The share of the shaking force that reaches the floor (or of the support's motion that reaches the mass), and the mount's stretch for each unit of support motion. */
export function ratiosAt(frequencyRatio: number, dampingRatio: number): { readonly transmissibility: number; readonly stretchRatio: number } {
  const across = 2 * dampingRatio * frequencyRatio, size = Math.hypot((1 - frequencyRatio) * (1 + frequencyRatio), across);
  return { transmissibility: Math.hypot(1, across) / size, stretchRatio: (frequencyRatio * frequencyRatio) / size };
}
/** The frequency ratio above √2 at which mounts of damping ratio ζd pass the share TR: the larger root of the quadratic in r². */
export function frequencyRatioFor(requiredTransmissibility: number, designDampingRatio: number): number {
  const a = requiredTransmissibility ** 2, b = 4 * designDampingRatio ** 2 * (a - 1) - 2 * a, c = a - 1;
  return Math.sqrt((-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a));
}
/** The force k·Y that V03 is handed for a moving support. */
export const supportForce = (stiffnessNPerM: number, baseAmplitudeM: number): number => stiffnessNPerM * baseAmplitudeM;

const V03_CODES: Record<string, readonly [string, string, string]> = {
  'v03.damping-too-large': ['v04.damping-too-large', 'This damper is more than 20 times the critical value. Choose a smaller damper.', 'dampingNsPerM'],
  'v03.forcing-too-fast': ['v04.speed-too-fast', `This speed is more than ${v03.RATIO_MAX} times the natural frequency on the mounts. Choose a slower one.`, 'speedRadPerS'],
};
/** V03's steady response of the mounted mass, with its refusals said in V04's words. */
function response(massKg: number, stiffnessNPerM: number, dampingNsPerM: number, forceAmplitudeN: number, speedRadPerS: number): v03.SteadyOutput | Diagnostic[] {
  const r = v03.evaluate({ massKg, stiffnessNPerM, dampingNsPerM, forceAmplitudeN, forcingRadPerS: speedRadPerS });
  if (r.status === 'valid') return r.data;
  return r.diagnostics.map((d) => {
    const own = V03_CODES[d.code];
    if (!own) throw Error(`A checked case was refused by V03 (${d.code}).`);
    return note(own[0], own[1], own[2]);
  });
}

const SWEPT = ['massKg', 'stiffnessNPerM', 'dampingNsPerM', 'speedRadPerS'] as const;
function fieldsOf(variant: IsolationParameters['variant']): readonly Field[] {
  return [...SWEPT, variant === 'force' ? 'forceAmplitudeN' : 'baseAmplitudeM'];
}
type Checked_ = v01.Validation<IsolationParameters> & { readonly steady?: v03.SteadyOutput };
function check(rawSI: unknown): Checked_ {
  if (!isRecord(rawSI) || (rawSI.variant !== 'force' && rawSI.variant !== 'base')) return { ok: false, diagnostics: [note('v04.not-valid', 'Choose a shaking force or a moving support.', 'variant')] };
  const bad = checkRecord(rawSI, fieldsOf(rawSI.variant), ['variant']);
  if (bad.length) return { ok: false, diagnostics: bad };
  const value = { ...rawSI } as unknown as IsolationParameters;
  const force = value.variant === 'force' ? value.forceAmplitudeN : supportForce(value.stiffnessNPerM, value.baseAmplitudeM);
  if (force < LIMITS.forceAmplitudeN[0] || force > LIMITS.forceAmplitudeN[1])
    return { ok: false, diagnostics: [note('v04.base-force-out-of-range', 'These mounts are too stiff for so large a motion of the support. Choose a smaller motion or softer mounts.', 'stiffnessNPerM', 'baseAmplitudeM')] };
  const steady = response(value.massKg, value.stiffnessNPerM, value.dampingNsPerM, force, value.speedRadPerS);
  if (Array.isArray(steady)) return { ok: false, diagnostics: steady };
  return { ok: true, value, steady };
}
export function validate(rawSI: unknown): v01.Validation<IsolationParameters> {
  const r = check(rawSI);
  return r.ok ? { ok: true, value: r.value } : r;
}

export function makeSnapshot(parametersSI: IsolationParameters): IsolationSnapshot {
  return {
    topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: {},
    variant: parametersSI.variant, phaseConventionId: PHASE_CONVENTION_ID, consumedModels: { [v03.STATIC_MODEL_ID]: v03.MODEL_VERSION, [v01.MODEL_ID]: v01.MODEL_VERSION },
  };
}
const SNAPSHOT_KEYS = ['conventionId', 'consumedModels', 'modelId', 'modelVersion', 'parametersSI', 'phaseConventionId', 'schemaVersion', 'solverConfig', 'topicId', 'variant'];
type Checked =
  | { readonly ok: true; readonly value: IsolationSnapshot; readonly steady: v03.SteadyOutput }
  | { readonly ok: false; readonly status: 'invalid-input' | 'unsupported'; readonly diagnostics: Diagnostic[] };
function checkSnapshot(raw: unknown): Checked {
  const unsupported = (field: string): Checked => ({ ok: false, status: 'unsupported', diagnostics: [note('v04.not-valid', 'This case was not made for this version of the model.', field)] });
  if (!isRecord(raw)) return unsupported('snapshot');
  const strange = Object.keys(raw).find((key) => !SNAPSHOT_KEYS.includes(key));
  if (strange !== undefined) return unsupported(strange);
  const wanted = makeSnapshot(PRESET_FORCE);
  for (const key of ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId', 'phaseConventionId'] as const) if (raw[key] !== wanted[key]) return unsupported(key);
  if (!isRecord(raw.solverConfig) || Object.keys(raw.solverConfig).length) return unsupported('solverConfig');
  const used = raw.consumedModels;
  if (!isRecord(used) || Object.keys(used).length !== 2 || used[v03.STATIC_MODEL_ID] !== v03.MODEL_VERSION || used[v01.MODEL_ID] !== v01.MODEL_VERSION) return unsupported('consumedModels');
  const r = check(raw.parametersSI);
  if (!r.ok) return { ok: false, status: 'invalid-input', diagnostics: r.diagnostics };
  if (raw.variant !== r.value.variant) return unsupported('variant');
  return { ok: true, value: makeSnapshot(r.value), steady: r.steady! };
}
export function validateSnapshot(raw: unknown): IsolationSnapshot {
  const checked = checkSnapshot(raw);
  if (!checked.ok) throw Error(checked.diagnostics[0]!.message);
  return checked.value;
}

const NO_STEADY = 'With no damper, running at the mounts\' own frequency, the machine has no steady swing: its swing, and the force on the floor, keep growing.';
const BEYOND = 'The swing would be more than 1 m, outside this model: only the share of the force is shown.';
const NO_DAMPER_PEAK = 'With no damper the curve has no top: it rises without limit towards the natural frequency.';

function weightDeflection(massKg: number, stiffnessNPerM: number): number {
  const r = v01.solve(v01.makeSnapshot({ variant: 'translational', massKg, stiffnessNPerM, x0M: 0, v0MPerS: 0 }));
  if (r.status !== 'valid') throw Error('Checked mounts were refused by V01.');
  return r.data.staticDeflectionIfHungM!;
}
function outputs(p: IsolationParameters, s: v03.SteadyOutput): { data: IsolationOutput; diagnostics: Diagnostic[] } {
  const zeta = s.dampingRatio, ratio = s.frequencyRatio, square = ratio * ratio;
  const none = s.state === 'no-steady-swing';
  const region: Region = none || square < 2 * (1 - CROSSOVER_BAND) ? 'below-crossover' : square > 2 * (1 + CROSSOVER_BAND) ? 'isolating' : 'crossover';
  const notApplicable: Record<string, string> = {}, diagnostics: Diagnostic[] = [];
  const skip = (reason: string, ...quantities: string[]) => { for (const q of quantities) notApplicable[q] = reason; };
  const sink = weightDeflection(p.massKg, p.stiffnessNPerM);
  let data: IsolationOutput = {
    variant: p.variant, state: s.state, region, naturalFrequencyRadPerS: s.naturalFrequencyRadPerS, criticalDampingNsPerM: s.criticalDampingNsPerM,
    dampingRatio: zeta, frequencyRatio: ratio, staticDeflectionM: sink, weightN: sink * p.stiffnessNPerM, notApplicable,
    ...(p.variant === 'base' ? { supportForceN: supportForce(p.stiffnessNPerM, p.baseAmplitudeM) } : {}),
  };
  if (zeta > 0) {
    const top = Math.sqrt(2 / (Math.sqrt(1 + 8 * zeta * zeta) + 1));
    const largest = ratiosAt(top, zeta).transmissibility;
    data = {
      ...data, largestTransmissibilityRatio: top, largestTransmissibility: largest, transmissibilityAtResonance: ratiosAt(1, zeta).transmissibility,
      largestTransmissibilitySpeedRadPerS: top * s.naturalFrequencyRadPerS, ...(p.variant === 'force' ? { largestFloorForceAmplitudeN: largest * p.forceAmplitudeN } : {}),
    };
  } else skip(NO_DAMPER_PEAK, 'largestTransmissibility', 'largestTransmissibilityRatio', 'transmissibilityAtResonance', 'largestTransmissibilitySpeedRadPerS', 'largestFloorForceAmplitudeN');
  const forceOnly = ['machineSwingM', 'floorForceAmplitudeN', 'isolationPercent', 'forceMultiple', 'springPartN', 'damperPartN', 'floorForceLagRad', 'floorForceLagDeg'];
  const baseOnly = ['absoluteMotionRatio', 'instrumentSwingM', 'stretchRatio', 'mountStretchM', 'mountForceN', 'motionLagDeg', 'stretchLagDeg'];
  if (none) {
    diagnostics.push(note('v03.no-steady-swing', NO_STEADY, 'dampingNsPerM', 'speedRadPerS'));
    skip(NO_STEADY, 'magnificationFactor', 'lagRad', 'lagDeg', 'transmissibility', ...(p.variant === 'force' ? forceOnly : baseOnly));
    return { data, diagnostics };
  }
  const mf = s.magnificationFactor!, lag = s.lagRad!, across = 2 * zeta * ratio, tr = mf * Math.hypot(1, across), behind = lag - Math.atan2(across, 1);
  data = { ...data, magnificationFactor: mf, lagRad: lag, lagDeg: degrees(lag), transmissibility: tr };
  if (region === 'isolating') {
    const estimate = 1 / (square - 1);
    data = { ...data, transmissibilityShortForm: estimate, shortFormErrorPercent: (100 * (estimate - tr)) / tr };
  } else skip('The short form is only for speeds above 1.41 times the natural frequency.', 'transmissibilityShortForm', 'shortFormErrorPercent');
  let beyond = false;
  const within = (swing: number, name: string): Partial<IsolationOutput> => {
    if (swing <= v01.SWING_MAX_M) return { [name]: swing };
    beyond = true; skip(BEYOND, name);
    return {};
  };
  if (p.variant === 'force') {
    const f0 = p.forceAmplitudeN, floor = tr * f0;
    data = {
      ...data, ...within((f0 / p.stiffnessNPerM) * mf, 'machineSwingM'), floorForceAmplitudeN: floor, springPartN: f0 * mf, damperPartN: f0 * mf * across,
      floorForceLagRad: behind, floorForceLagDeg: degrees(behind),
    };
    if (region === 'isolating') data = { ...data, isolationPercent: (1 - tr) * 100 };
    else skip(region === 'crossover' ? `At exactly 1.41 times the natural frequency the floor feels the whole shaking force, ${newtons(f0)}, whatever the damping.` : `The mounts make it worse: the floor feels ${newtons(floor)}, ${short(tr)} times the shaking force.`, 'isolationPercent');
    if (region === 'below-crossover') data = { ...data, forceMultiple: tr };
    else skip('The floor feels no more than the shaking force.', 'forceMultiple');
  } else {
    const y = p.baseAmplitudeM, swing = tr * y, stretch = square * mf;
    data = {
      ...data, absoluteMotionRatio: tr, ...within(swing, 'instrumentSwingM'), stretchRatio: stretch, ...within(stretch * y, 'mountStretchM'),
      mountForceN: p.massKg * p.speedRadPerS ** 2 * swing, motionLagDeg: degrees(behind), stretchLagDeg: degrees(lag),
    };
  }
  if (beyond) diagnostics.push(note('v04.swing-beyond-limit', BEYOND, p.variant === 'force' ? 'forceAmplitudeN' : 'baseAmplitudeM'));
  return { data, diagnostics };
}

export function solve(input: IsolationSnapshot): Outcome<IsolationOutput> {
  const checked = checkSnapshot(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  return { status: 'valid', ...outputs(checked.value.parametersSI, checked.steady) };
}

/** Values at time t within one steady cycle. A Run of the shared createRun fits, and so does `{ input: makeSnapshot(parameters) }`. */
export function query(run: { readonly input: IsolationSnapshot }, tSI: number): Outcome<IsolationQuery> {
  const checked = checkSnapshot(run.input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  if (!Number.isFinite(tSI)) return invalid([note('v04.not-valid', 'Enter a number for time.', 'timeS')]);
  const p = checked.value.parametersSI, w = p.speedRadPerS, period = (2 * Math.PI) / w;
  if (tSI < 0 || tSI > period * (1 + CYCLE_ROUNDING))
    return { status: 'unsupported', diagnostics: [note('v04.time-out-of-range', `Time must be within one cycle, from 0 s to ${short(period)} s.`, 'timeS')] };
  const { data: out } = outputs(p, checked.steady);
  if (out.state === 'no-steady-swing') return { status: 'singular', diagnostics: [note('v03.no-steady-swing', NO_STEADY, 'dampingNsPerM', 'speedRadPerS')] };
  const wave = (amplitude: number, lagRad: number) => amplitude * Math.sin(w * tSI - lagRad) + 0;
  const phi = out.lagRad!, psi = phi - Math.atan2(2 * out.dampingRatio * out.frequencyRatio, 1);
  const data: IsolationQuery = p.variant === 'force'
    ? {
        timeS: tSI, force: wave(p.forceAmplitudeN, 0), floorForce: wave(out.floorForceAmplitudeN!, psi),
        springForce: wave(out.springPartN!, phi), damperForce: out.damperPartN! * Math.cos(w * tSI - phi) + 0,
        ...(out.machineSwingM === undefined ? {} : { displacement: wave(out.machineSwingM, phi) }),
      }
    : {
        timeS: tSI, baseDisplacement: wave(p.baseAmplitudeM, 0), mountForce: wave(out.mountForceN!, psi),
        ...(out.instrumentSwingM === undefined ? {} : { displacement: wave(out.instrumentSwingM, psi) }),
        ...(out.mountStretchM === undefined ? {} : { stretch: wave(out.mountStretchM, phi) }),
      };
  return { status: 'valid', data, diagnostics: [] };
}

export const v04Model = Object.freeze({ kind: 'swept', validate, solve, query } as const);

export interface DesignInput {
  readonly massKg: number;
  readonly speedRadPerS: number;
  /** The largest share of the shaking force allowed to reach the floor: 1 − isolation/100. */
  readonly requiredTransmissibility: number;
  /** The damping ratio the mounts will have; 0 means damping neglected. */
  readonly designDampingRatio: number;
}
export const PRESET_DESIGN: DesignInput = Object.freeze({ massKg: 80, speedRadPerS: 50 * Math.PI, requiredTransmissibility: 0.1, designDampingRatio: 0 });
export interface DesignOutput {
  readonly requiredRatio: number;
  readonly targetNaturalFrequencyRadPerS: number;
  readonly stiffnessNPerM: number;
  readonly staticDeflectionM: number;
  readonly isolationPercent: number;
}
/** The static model: the mounts that pass the required share of the force at the running speed. */
export function evaluate(rawSI: unknown, solverConfig: Readonly<Record<string, unknown>> = {}): Outcome<DesignOutput> {
  if (Object.keys(solverConfig).length) return { status: 'unsupported', diagnostics: [note('v04.not-valid', 'This setting is not part of this model.', 'solverConfig')] };
  const bad = checkRecord(rawSI, ['massKg', 'speedRadPerS', 'requiredTransmissibility', 'designDampingRatio']);
  if (bad.length) return invalid(bad);
  const p = rawSI as DesignInput, ratio = frequencyRatioFor(p.requiredTransmissibility, p.designDampingRatio);
  const none = () => ({
    status: 'infeasible' as const,
    diagnostics: [note('v04.design-out-of-reach', 'No mount inside this model gives that much isolation at this speed: it would need the machine to run more than 20 times faster than its natural frequency on the mounts.', 'requiredTransmissibility', 'speedRadPerS')],
  });
  if (ratio > v03.RATIO_MAX) return none();
  const wn = p.speedRadPerS / ratio, mount = v01.staticDeflectionForFrequency({ massKg: p.massKg, naturalFrequencyRadPerS: wn });
  if (mount.status !== 'valid') return none();
  const { stiffnessNPerM, staticDeflectionM } = mount.data;
  if (stiffnessNPerM < LIMITS.stiffnessNPerM[0] || stiffnessNPerM > LIMITS.stiffnessNPerM[1]) return none();
  return { status: 'valid', diagnostics: [], data: { requiredRatio: ratio, targetNaturalFrequencyRadPerS: wn, stiffnessNPerM, staticDeflectionM, isolationPercent: (1 - p.requiredTransmissibility) * 100 } };
}

export interface CurvePoint {
  readonly ratio: number;
  readonly speedRadPerS: number;
  /** Null where there is no steady value (no damper, r = 1). In `base`, this is also X/Y. */
  readonly transmissibility: number | null;
  readonly stretchRatio: number | null;
  /** The point at r = 0 is a limit, not a run. */
  readonly isLimit: boolean;
}
/** The curves against frequency ratio: r from 0 to 4 in steps of 0.005, or 401 points equally spaced in log r from 0.1 to 10. */
export function transmissibilityCurve(rawSI: unknown, view: 'linear' | 'logarithmic' = 'linear'): Outcome<{ readonly points: readonly CurvePoint[] }> {
  const bad = checkRecord(rawSI, ['massKg', 'stiffnessNPerM', 'dampingNsPerM']);
  if (bad.length) return invalid(bad);
  const p = rawSI as Pick<MountParameters, 'massKg' | 'stiffnessNPerM' | 'dampingNsPerM'>;
  // The rig's own ωn and ζ: V03 at the lowest speed it takes, which is never too fast for any mounts.
  const rig = response(p.massKg, p.stiffnessNPerM, p.dampingNsPerM, 1, LIMITS.speedRadPerS[0]);
  if (Array.isArray(rig)) return invalid(rig);
  const zeta = rig.dampingRatio, wn = rig.naturalFrequencyRadPerS;
  const ratios = view === 'linear' ? Array.from({ length: 801 }, (_, i) => i / 200) : Array.from({ length: 401 }, (_, i) => 10 ** ((i - 200) / 200));
  const add = (r: number) => { if (!ratios.includes(r)) ratios.push(r); };
  add(1); add(CROSSOVER_RATIO);
  if (zeta > 0) add(Math.sqrt(2 / (Math.sqrt(1 + 8 * zeta * zeta) + 1)));
  ratios.sort((a, b) => a - b);
  const points = ratios.map((ratio): CurvePoint => {
    const gap = zeta === 0 && ratio === 1, at = ratiosAt(ratio, zeta);
    return { ratio, speedRadPerS: ratio * wn, transmissibility: gap ? null : at.transmissibility, stretchRatio: gap ? null : at.stretchRatio, isLimit: ratio === 0 };
  });
  return { status: 'valid', diagnostics: [], data: { points } };
}

/** The size of the shaking force of an out-of-balance, mᵤ e ω²: a mass mᵤ at a distance e from the axis, turning at ω. */
export function outOfBalanceForceN(outOfBalanceKgM: number, speedRadPerS: number): number {
  return outOfBalanceKgM * speedRadPerS * speedRadPerS;
}
