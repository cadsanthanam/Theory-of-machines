// V03 science: a mass on a spring and damper pushed by F0 sin ωt. Two models: the steady response (static) and the whole motion (swept).
// SI in, SI out; x and the force are positive to the right; the lag φ is how far the displacement is behind the force, 0 to π.
// Equations, ranges and sentences: topic SSOT section 2. ωn comes from V01, the damping quantities and the free part of the
// motion from V02: neither is worked out again here. V04 and V05 may import this file. No React, no drawing.
import type { Diagnostic, Numeric, Outcome, Snapshot } from '../../src/shared/scientific-run';
import * as v01 from '../V01-free-undamped-vibration/model';
import * as v02 from '../V02-free-damped-vibration/model';

export const TOPIC_ID = 'V03';
export const STATIC_MODEL_ID = 'v03-steady-response';
export const MODEL_ID = 'v03-forced-harmonic';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = v01.CONVENTION_ID;
export const PHASE_CONVENTION_ID = 'V-force-sine-lag-v1';
export const TIME_MAX_S = v01.TIME_MAX_S;
/** The largest ω/ωn. */
export const RATIO_MAX = 20;
/** The start has died away when the free part stays within this share of the steady swing. */
export const START_BAND_SHARE = 0.05;
/** The most steps of the scan for the first time the swing reaches 95 %: 500 natural periods. */
const SCAN_STEPS_MAX = 200_000;
const HALVINGS_MAX = 200;

export const LIMITS = {
  massKg: v02.LIMITS.massKg,
  stiffnessNPerM: v02.LIMITS.stiffnessNPerM,
  dampingNsPerM: v02.LIMITS.dampingNsPerM,
  forceAmplitudeN: [1e-6, 1e6],
  forcingRadPerS: [1e-3, 1e5],
  x0M: v02.LIMITS.x0M,
  v0MPerS: v02.LIMITS.v0MPerS,
} as const satisfies Record<string, v01.Range>;

export interface SteadyParameters {
  readonly massKg: number;
  readonly stiffnessNPerM: number;
  readonly dampingNsPerM: number;
  /** F0 of the force F0 sin ωt. */
  readonly forceAmplitudeN: number;
  readonly forcingRadPerS: number;
}
export interface ForcedParameters extends SteadyParameters {
  /** Displacement and velocity when the force is switched on. */
  readonly x0M: number;
  readonly v0MPerS: number;
}
export const PRESET: ForcedParameters = Object.freeze({ massKg: 2.5, stiffnessNPerM: 1000, dampingNsPerM: 10, forceAmplitudeN: 20, forcingRadPerS: 20, x0M: 0, v0MPerS: 0 });
export type ForcedSnapshot = Snapshot<ForcedParameters> & { readonly phaseConventionId: string; readonly consumedModels: Readonly<Record<string, string>> };

export interface SteadyOutput {
  readonly state: 'steady' | 'no-steady-swing';
  readonly naturalFrequencyRadPerS: number;
  readonly criticalDampingNsPerM: number;
  readonly dampingRatio: number;
  readonly dampedFrequencyRadPerS?: number;
  readonly frequencyRatio: number;
  /** F0/k: the displacement the force would give if it were applied slowly and held. */
  readonly slowPushDisplacementM: number;
  readonly magnificationFactor?: number;
  readonly steadyAmplitudeM?: number;
  readonly lagRad?: number;
  readonly lagDeg?: number;
  readonly lagTimeS?: number;
  readonly peakFrequencyRadPerS?: number;
  readonly peakRatio?: number;
  readonly peakMagnification?: number;
  readonly peakAmplitudeM?: number;
  /** 1/(2ζ): exact at ω = ωn, and a short form for the peak. */
  readonly magnificationAtNaturalFrequency?: number;
  readonly peakShortFormErrorPercent?: number;
  /** The frequency ratios where MF is the peak over √2. The lower one exists only for a light enough damper. */
  readonly halfPowerRatio1?: number;
  readonly halfPowerRatio2?: number;
  readonly halfPowerShortForm?: number;
  readonly halfPowerShortFormErrorPercent?: number;
  readonly notApplicable: Readonly<Record<string, string>>;
}
export interface ForcedOutput extends SteadyOutput {
  /** The start handed to V02 for the free part. */
  readonly freePartStart?: Readonly<{ displacementM: number; velocityMPerS: number; swingM: number }>;
  readonly startDiedAwayTimeS?: Numeric;
  readonly startDiedAwayShortFormS?: number;
  readonly startShortFormErrorPercent?: number;
  readonly firstReach95S?: Numeric;
  /** No damper at ω = ωn: how much the swing grows in each second, and the last time it is certainly within 1 m. */
  readonly growthPerSecondM?: number;
  readonly swingLimitTimeS?: number;
  readonly beatPeriodS?: number;
  readonly beatLargestM?: number;
}
export interface ForcedQuery {
  readonly timeS: number;
  readonly force: number;
  readonly displacement: number;
  readonly velocity: number;
  readonly acceleration: number;
  readonly steadyPart?: number;
  readonly startPart?: number;
  /** e^(−ζωn t): how much of the start part's swing is left. */
  readonly startShareLeft?: number;
  /** With no damper at the natural frequency: the distance from rest that the swing cannot have passed by this time. */
  readonly swingBoundM?: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const invalid = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input', diagnostics }) as const;
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
const short = (x: number): number => Number(x.toPrecision(3));

type Field = keyof typeof LIMITS;
const WORDS: Record<Field, readonly [quantity: string, unit: string]> = {
  massKg: ['mass', 'kg'], stiffnessNPerM: ['spring stiffness', 'N/m'], dampingNsPerM: ['damping', 'N·s/m'], forceAmplitudeN: ['force', 'N'],
  forcingRadPerS: ['forcing speed', 'rad/s'], x0M: ['starting displacement', 'm'], v0MPerS: ['starting velocity', 'm/s'],
};
/** V02's sentences for the values it shares; V03 has its own codes. */
function checkNumber(bad: Diagnostic[], value: unknown, field: Field): void {
  const [quantity, unit] = WORDS[field], [low, high] = LIMITS[field];
  if (typeof value !== 'number' || !Number.isFinite(value)) { bad.push(note('v03.not-valid', `Enter a number for ${quantity}.`, field)); return; }
  if (field === 'massKg' && value <= 0) bad.push(note('v03.mass-not-positive', 'The mass must be more than zero.', field));
  else if (field === 'stiffnessNPerM' && value === 0) bad.push(note('v03.stiffness-zero', 'With no spring, nothing pulls the mass back, so it does not swing. The damper only slows it to a stop.', field));
  else if (field === 'stiffnessNPerM' && value < 0) bad.push(note('v03.stiffness-negative', 'A spring that pushes the mass away makes it run off. There is no swing to damp.', field));
  else if (field === 'dampingNsPerM' && value < 0) bad.push(note('v03.damping-negative', 'A damper only takes energy out of the motion. A negative value would push the mass along and make each swing bigger than the last, so it is not allowed. Choose zero or more.', field));
  else if (field === 'forceAmplitudeN' && value <= 0) bad.push(note('v03.force-not-positive', 'Choose a force greater than zero. With no force there is nothing to drive the swing: see Free damped vibration.', field));
  else if (field === 'forcingRadPerS' && value <= 0) bad.push(note('v03.forcing-not-positive', 'Choose a forcing speed greater than zero.', field));
  else if (value < low || value > high) bad.push(note('v03.out-of-range', `Choose a ${quantity} from ${String(low).replace('-', '−')} to ${high} ${unit}.`, field));
}
const STEADY_FIELDS = ['massKg', 'stiffnessNPerM', 'dampingNsPerM', 'forceAmplitudeN', 'forcingRadPerS'] as const;
const FORCED_FIELDS = [...STEADY_FIELDS, 'x0M', 'v0MPerS'] as const;
function checkRecord(raw: unknown, fields: readonly Field[]): Diagnostic[] {
  if (!isRecord(raw)) return [note('v03.not-valid', 'Enter a number for each value.')];
  const bad: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!(fields as readonly string[]).includes(key)) bad.push(note('v03.not-valid', `Enter a number for ${key}.`, key));
  for (const field of fields) checkNumber(bad, raw[field], field);
  return bad;
}
/** The limits that join the rig's values: the damper against critical, and the forcing speed against the natural one. */
function checkRig(m: number, k: number, c: number, w?: number): Diagnostic[] {
  const bad: Diagnostic[] = [], wn = v01.naturalFrequency(k, m);
  if (c > v02.ZETA_MAX * v02.criticalDamping(m, wn)) bad.push(note('v03.damping-too-large', `This damper is more than ${v02.ZETA_MAX} times the critical value. Choose a smaller damper.`, 'dampingNsPerM'));
  if (w !== undefined && w > RATIO_MAX * wn) bad.push(note('v03.forcing-too-fast', `This forcing speed is more than ${RATIO_MAX} times the natural frequency. Choose a slower one.`, 'forcingRadPerS'));
  return bad;
}

/** ωn, cc, ζ and ωd of the rig, as V02 gives them (ωn being V01's). */
function damping(massKg: number, stiffnessNPerM: number, dampingNsPerM: number) {
  const r = v02.solve(v02.makeSnapshot({ massKg, stiffnessNPerM, dampingNsPerM, x0M: 0, v0MPerS: 0, bandM: v02.PRESET.bandM }));
  if (r.status !== 'valid') throw Error('A checked rig was refused by V02.');
  return r.data;
}
/** MF with the cosine and sine of the lag, written so that they keep their digits near ω = ωn. */
function magnification(ratio: number, zeta: number) {
  const inPhase = (1 - ratio) * (1 + ratio), across = 2 * zeta * ratio, size = Math.hypot(inPhase, across);
  return { mf: 1 / size, cos: inPhase / size, sin: across / size, lagRad: Math.atan2(across, inPhase) };
}

const NO_PEAK = 'There is no peak: with this much damping the swing is largest for the slowest forcing and gets smaller as the speed rises.';
const NO_DAMPER_PEAK = 'With no damper the curve has no top: it rises without limit towards the natural frequency.';
const CURVE_ONLY = 'The swing would be more than 1 m: the curve shows the magnification only.';

/** The steady response of a checked case. */
function steady(p: SteadyParameters): { data: SteadyOutput; diagnostics: Diagnostic[] } {
  const { massKg: m, stiffnessNPerM: k, dampingNsPerM: c, forceAmplitudeN: f0, forcingRadPerS: w } = p;
  const rig = damping(m, k, c), wn = rig.naturalFrequencyRadPerS, zeta = rig.dampingRatio, ratio = w / wn, x0 = f0 / k;
  const notApplicable: Record<string, string> = {}, diagnostics: Diagnostic[] = [];
  const skip = (reason: string, ...quantities: string[]) => { for (const q of quantities) notApplicable[q] = reason; };
  const none = c === 0 && ratio === 1;
  let data: SteadyOutput = {
    state: none ? 'no-steady-swing' : 'steady', naturalFrequencyRadPerS: wn, criticalDampingNsPerM: rig.criticalDampingNsPerM, dampingRatio: zeta,
    ...(zeta < 1 ? { dampedFrequencyRadPerS: rig.dampedFrequencyRadPerS! } : {}), frequencyRatio: ratio, slowPushDisplacementM: x0, notApplicable,
  };
  if (none) {
    const growth = (x0 * wn) / 2;
    const sentence = `With no damper, forced at its own natural frequency, the mass has no steady swing: the swing grows by ${short(growth * 1000)} mm every second. It is never infinite, but it does not stop growing.`;
    diagnostics.push(note('v03.no-steady-swing', sentence, 'dampingNsPerM', 'forcingRadPerS'));
    skip(sentence, 'magnificationFactor', 'steadyAmplitudeM', 'lagRad', 'lagDeg', 'lagTimeS', 'peakFrequencyRadPerS', 'peakRatio', 'peakMagnification', 'peakAmplitudeM', 'halfPowerRatio1', 'halfPowerRatio2', 'halfPowerShortForm');
  } else {
    const { mf, lagRad } = magnification(ratio, zeta), amplitude = x0 * mf;
    data = { ...data, magnificationFactor: mf, lagRad, lagDeg: (lagRad * 180) / Math.PI, lagTimeS: lagRad / w };
    if (amplitude <= v01.SWING_MAX_M) data = { ...data, steadyAmplitudeM: amplitude };
    else { diagnostics.push(note('v03.swing-beyond-limit', CURVE_ONLY, 'forceAmplitudeN')); skip(CURVE_ONLY, 'steadyAmplitudeM'); }
  }
  if (zeta > 0) data = { ...data, magnificationAtNaturalFrequency: 1 / (2 * zeta) };
  if (zeta > 0 && zeta < Math.SQRT1_2) {
    const root = Math.sqrt(1 - zeta * zeta), peakRatio = Math.sqrt(1 - 2 * zeta * zeta), peak = 1 / (2 * zeta * root);
    data = { ...data, peakRatio, peakFrequencyRadPerS: wn * peakRatio, peakMagnification: peak, peakShortFormErrorPercent: (100 * zeta * zeta) / (1 + root) };
    if (x0 * peak <= v01.SWING_MAX_M) data = { ...data, peakAmplitudeM: x0 * peak };
    else skip(CURVE_ONLY, 'peakAmplitudeM');
    const centre = 1 - 2 * zeta * zeta, spread = 2 * zeta * root, upper = Math.sqrt(centre + spread);
    data = { ...data, halfPowerRatio2: upper };
    if (centre - spread > 0) {
      const lower = Math.sqrt(centre - spread), half = (upper - lower) / 2;
      data = { ...data, halfPowerRatio1: lower, halfPowerShortForm: half, halfPowerShortFormErrorPercent: (100 * (half - zeta)) / zeta };
    } else skip('There is no lower half-power point: the curve starts above that height.', 'halfPowerRatio1', 'halfPowerShortForm');
  } else if (!none) {
    skip(c === 0 ? NO_DAMPER_PEAK : NO_PEAK, 'peakFrequencyRadPerS', 'peakRatio', 'peakMagnification', 'peakAmplitudeM', 'halfPowerRatio1', 'halfPowerRatio2', 'halfPowerShortForm');
  }
  return { data, diagnostics };
}

/** The static model: the steady response for one forcing speed. */
export function evaluate(rawSI: unknown, solverConfig: Readonly<Record<string, unknown>> = {}): Outcome<SteadyOutput> {
  if (Object.keys(solverConfig).length) return { status: 'unsupported', diagnostics: [note('v03.not-valid', 'This setting is not part of this model.', 'solverConfig')] };
  const bad = checkRecord(rawSI, STEADY_FIELDS);
  if (bad.length) return invalid(bad);
  const p = rawSI as SteadyParameters, rig = checkRig(p.massKg, p.stiffnessNPerM, p.dampingNsPerM, p.forcingRadPerS);
  if (rig.length) return invalid(rig);
  return { status: 'valid', ...steady(p) };
}

export interface CurvePoint {
  readonly ratio: number;
  readonly forcingRadPerS: number;
  /** Null where there is no steady value (no damper, ω = ωn). */
  readonly magnification: number | null;
  readonly lagDeg: number | null;
  /** The point at r = 0 is a limit, not a run. */
  readonly isLimit: boolean;
}
/** The response curve: the steady response for r from 0 to 3 in steps of 0.005, with the peak added. */
export function responseCurve(rawSI: unknown): Outcome<{ readonly points: readonly CurvePoint[] }> {
  const fields = ['massKg', 'stiffnessNPerM', 'dampingNsPerM', 'forceAmplitudeN'] as const;
  const bad = checkRecord(rawSI, fields);
  if (bad.length) return invalid(bad);
  const p = rawSI as Omit<SteadyParameters, 'forcingRadPerS'>, rig = checkRig(p.massKg, p.stiffnessNPerM, p.dampingNsPerM);
  if (rig.length) return invalid(rig);
  const { naturalFrequencyRadPerS: wn, dampingRatio: zeta } = damping(p.massKg, p.stiffnessNPerM, p.dampingNsPerM);
  const ratios = Array.from({ length: 601 }, (_, i) => i / 200);
  const peak = Math.sqrt(1 - 2 * zeta * zeta);
  if (zeta > 0 && zeta < Math.SQRT1_2 && !ratios.includes(peak)) ratios.push(peak);
  ratios.sort((a, b) => a - b);
  const points = ratios.map((ratio): CurvePoint => {
    const gap = zeta === 0 && ratio === 1, at = magnification(ratio, zeta);
    return { ratio, forcingRadPerS: ratio * wn, magnification: gap ? null : at.mf, lagDeg: gap ? null : (at.lagRad * 180) / Math.PI, isLimit: ratio === 0 };
  });
  return { status: 'valid', diagnostics: [], data: { points } };
}

const freeSnapshot = (p: ForcedParameters, x0M: number, v0MPerS: number, bandM: number = v02.PRESET.bandM) =>
  v02.makeSnapshot({ massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, dampingNsPerM: p.dampingNsPerM, x0M, v0MPerS, bandM });

/** A checked case: the steady part and the start that V02 is handed for the rest (SSOT 2.3, 6). */
function parts(p: ForcedParameters) {
  const rig = damping(p.massKg, p.stiffnessNPerM, p.dampingNsPerM), wn = rig.naturalFrequencyRadPerS, zeta = rig.dampingRatio;
  const ratio = p.forcingRadPerS / wn, slow = p.forceAmplitudeN / p.stiffnessNPerM, none = p.dampingNsPerM === 0 && ratio === 1;
  if (none) return { wn, zeta, ratio, slow, none, amplitude: 0, cos: 0, sin: 0, xs: p.x0M, vs: p.v0MPerS };
  const { mf, cos, sin } = magnification(ratio, zeta), amplitude = slow * mf;
  return { wn, zeta, ratio, slow, none, amplitude, cos, sin, xs: p.x0M + amplitude * sin, vs: p.v0MPerS - p.forcingRadPerS * amplitude * cos };
}

export function validate(rawSI: unknown): v01.Validation<ForcedParameters> {
  let bad = checkRecord(rawSI, FORCED_FIELDS);
  if (bad.length) return { ok: false, diagnostics: bad };
  const value = { ...(rawSI as object) } as ForcedParameters;
  bad = checkRig(value.massKg, value.stiffnessNPerM, value.dampingNsPerM, value.forcingRadPerS);
  if (bad.length) return { ok: false, diagnostics: bad };
  const k = parts(value);
  if (!k.none) {
    if (k.amplitude > v01.SWING_MAX_M) bad.push(note('v03.swing-too-large', 'With this force and this forcing speed the steady swing would be more than 1 m. Choose a smaller force, more damping or a speed further from the natural frequency.', 'forceAmplitudeN', 'forcingRadPerS', 'dampingNsPerM'));
    else if (Math.hypot(k.xs, k.vs / k.wn) > v01.SWING_MAX_M || Math.abs(k.vs) > LIMITS.v0MPerS[1] || Math.abs(k.xs) > LIMITS.x0M[1]) bad.push(note('v03.start-too-large', 'This start would swing the mass more than 1 m before the steady motion takes over. Choose a smaller start.', 'x0M', 'v0MPerS'));
  }
  return bad.length ? { ok: false, diagnostics: bad } : { ok: true, value };
}

export function makeSnapshot(parametersSI: ForcedParameters): ForcedSnapshot {
  return {
    topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: {},
    phaseConventionId: PHASE_CONVENTION_ID, consumedModels: { [v01.MODEL_ID]: v01.MODEL_VERSION, [v02.MODEL_ID]: v02.MODEL_VERSION },
  };
}
const SNAPSHOT_KEYS = ['conventionId', 'consumedModels', 'modelId', 'modelVersion', 'parametersSI', 'phaseConventionId', 'schemaVersion', 'solverConfig', 'topicId'];
type Checked = { readonly ok: true; readonly value: ForcedSnapshot } | { readonly ok: false; readonly status: 'invalid-input' | 'unsupported'; readonly diagnostics: Diagnostic[] };
function checkSnapshot(raw: unknown): Checked {
  const unsupported = (field: string): Checked => ({ ok: false, status: 'unsupported', diagnostics: [note('v03.not-valid', 'This case was not made for this version of the model.', field)] });
  if (!isRecord(raw)) return unsupported('snapshot');
  const strange = Object.keys(raw).find((key) => !SNAPSHOT_KEYS.includes(key));
  if (strange !== undefined) return unsupported(strange);
  const wanted = makeSnapshot(PRESET);
  for (const key of ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId', 'phaseConventionId'] as const) if (raw[key] !== wanted[key]) return unsupported(key);
  if (!isRecord(raw.solverConfig) || Object.keys(raw.solverConfig).length) return unsupported('solverConfig');
  const used = raw.consumedModels;
  if (!isRecord(used) || Object.keys(used).length !== 2 || used[v01.MODEL_ID] !== v01.MODEL_VERSION || used[v02.MODEL_ID] !== v02.MODEL_VERSION) return unsupported('consumedModels');
  const checked = validate(raw.parametersSI);
  return checked.ok ? { ok: true, value: makeSnapshot(checked.value) } : { ok: false, status: 'invalid-input', diagnostics: checked.diagnostics };
}
export function validateSnapshot(raw: unknown): ForcedSnapshot {
  const checked = checkSnapshot(raw);
  if (!checked.ok) throw Error(checked.diagnostics[0]!.message);
  return checked.value;
}

/** x and v of the whole motion at t. The free part is V02's, which hands a case with no damper on to V01. */
function motion(p: ForcedParameters, k: ReturnType<typeof parts>) {
  const run = { input: freeSnapshot(p, k.xs, k.vs) }, w = p.forcingRadPerS;
  return (t: number) => {
    const free = v02.query(run, t);
    if (free.status !== 'valid') throw Error('A checked free part was refused by V02.');
    const s = Math.sin(w * t), c = Math.cos(w * t);
    const steadyX = k.amplitude * (s * k.cos - c * k.sin), steadyV = k.amplitude * w * (c * k.cos + s * k.sin);
    // No damper at ω = ωn: the motion from rest grows with time, and the free swing from the start given is added.
    const grownX = k.none ? (k.slow / 2) * (Math.sin(k.wn * t) - k.wn * t * Math.cos(k.wn * t)) : 0;
    const grownV = k.none ? (k.slow / 2) * k.wn * k.wn * t * Math.sin(k.wn * t) : 0;
    return { x: steadyX + grownX + free.data.displacement + 0, v: steadyV + grownV + free.data.velocity + 0, steadyX, freeX: free.data.displacement };
  };
}

/** The first time the swing from rest at ω = ωn reaches 95 % of the steady amplitude: a scan, then halving (SSOT 2.7). */
function firstReach(p: ForcedParameters, k: ReturnType<typeof parts>): Numeric {
  const at = motion(p, k), level = 0.95 * k.amplitude, period = (2 * Math.PI) / k.wn, step = Math.min(period, (2 * Math.PI) / p.forcingRadPerS) / 400;
  const failed = (status: 'unsupported' | 'nonconverged', reason: string): Numeric => ({ valueSI: null, unitSI: 's', status, reason });
  let low = 0, high = 0;
  for (let i = 1; Math.abs(at(high).x) < level; i++) {
    if (i > SCAN_STEPS_MAX) return failed('nonconverged', 'The time to reach 95 % could not be found within the search limit.');
    low = high; high = i * step;
    if (high > TIME_MAX_S) return failed('unsupported', `The swing has not reached 95 % after ${TIME_MAX_S} s.`);
  }
  for (let i = 0; i < HALVINGS_MAX; i++) {
    const middle = (low + high) / 2;
    if (high - low <= 1e-12 * period || middle <= low || middle >= high) return { valueSI: middle, unitSI: 's', status: 'valid' };
    if (Math.abs(at(middle).x) < level) low = middle; else high = middle;
  }
  return failed('nonconverged', 'The time to reach 95 % could not be found.');
}

export function solve(input: ForcedSnapshot): Outcome<ForcedOutput> {
  const checked = checkSnapshot(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const p = checked.value.parametersSI, k = parts(p), base = steady(p), diagnostics = [...base.diagnostics];
  const notApplicable: Record<string, string> = { ...base.data.notApplicable };
  const skip = (reason: string, ...quantities: string[]) => { for (const q of quantities) notApplicable[q] = reason; };
  let data: ForcedOutput = { ...base.data, notApplicable };
  const atRest = p.x0M === 0 && p.v0MPerS === 0;

  if (k.none) {
    data = { ...data, growthPerSecondM: (k.slow * k.wn) / 2 };
    const limit = ((2 * (v01.SWING_MAX_M - Math.hypot(p.x0M, p.v0MPerS / k.wn))) / k.slow - 1) / k.wn;
    if (limit >= 0) data = { ...data, swingLimitTimeS: limit };
    else skip('This start and force would pass 1 m at once.', 'swingLimitTimeS');
    skip(diagnostics[0]!.message, 'freePartStart', 'startDiedAwayTimeS', 'startDiedAwayShortFormS');
  } else {
    data = { ...data, freePartStart: { displacementM: k.xs, velocityMPerS: k.vs, swingM: Math.hypot(k.xs, k.vs / k.wn) } };
    const band = START_BAND_SHARE * k.amplitude;
    if (p.dampingNsPerM === 0) skip('With no damper the starting swing never dies away: it beats with the steady swing.', 'startDiedAwayTimeS', 'startDiedAwayShortFormS');
    else {
      if (k.zeta < 1) data = { ...data, startDiedAwayShortFormS: Math.log(1 / START_BAND_SHARE) / (k.zeta * k.wn) };
      if (band < v02.LIMITS.bandM[0]) skip('The steady swing is less than 0.02 mm, too small to time its start.', 'startDiedAwayTimeS');
      else {
        const free = v02.solve(freeSnapshot(p, k.xs, k.vs, band));
        if (free.status !== 'valid') return { status: 'invalid-input', diagnostics: free.diagnostics };
        const time = free.data.bandTimeS!;
        if (time.status === 'valid') {
          data = { ...data, startDiedAwayTimeS: time };
          const estimate = data.startDiedAwayShortFormS;
          if (estimate !== undefined && time.valueSI > 0) data = { ...data, startShortFormErrorPercent: (100 * (estimate - time.valueSI)) / time.valueSI };
        } else {
          const beyond = time.status === 'unsupported';
          const reason = beyond ? `The start is still more than 5 % of the steady swing after ${TIME_MAX_S} s.` : 'The time for the start to die away could not be found.';
          diagnostics.push(note(beyond ? 'v03.start-time-out-of-range' : 'v03.start-time-not-converged', reason, 'dampingNsPerM'));
          data = { ...data, startDiedAwayTimeS: { valueSI: null, unitSI: 's', status: time.status, reason } };
        }
      }
    }
    if (p.dampingNsPerM === 0 && atRest) data = { ...data, beatPeriodS: (2 * Math.PI) / Math.abs(k.wn - p.forcingRadPerS), beatLargestM: k.slow / Math.abs(1 - k.ratio) };
  }
  if (atRest && k.ratio === 1 && p.dampingNsPerM > 0) data = { ...data, firstReach95S: firstReach(p, k) };
  else skip('Only used for a start from rest at the matching speed: elsewhere the swing can pass 95 % while the start is still large.', 'firstReach95S');
  return { status: 'valid', data, diagnostics };
}

/** The motion at time t after the force is switched on. A Run of the shared createRun fits, and so does `{ input: makeSnapshot(parameters) }`. */
export function query(run: { readonly input: ForcedSnapshot }, tSI: number): Outcome<ForcedQuery> {
  const checked = checkSnapshot(run.input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  if (!Number.isFinite(tSI)) return invalid([note('v03.not-valid', 'Enter a number for time.', 'timeS')]);
  if (tSI < 0 || tSI > TIME_MAX_S) return { status: 'unsupported', diagnostics: [note('v03.time-out-of-range', `Time must be from 0 s to ${TIME_MAX_S} s.`, 'timeS')] };
  const p = checked.value.parametersSI, k = parts(p);
  const bound = (k.slow / 2) * (1 + k.wn * tSI) + Math.hypot(p.x0M, p.v0MPerS / k.wn);
  if (k.none && bound > v01.SWING_MAX_M)
    return { status: 'unsupported', diagnostics: [note('v03.swing-beyond-limit', `By ${short(tSI)} s the swing would be more than 1 m, outside this model.`, 'timeS')] };
  const at = motion(p, k)(tSI), force = p.forceAmplitudeN * Math.sin(p.forcingRadPerS * tSI);
  const data: ForcedQuery = {
    timeS: tSI, force, displacement: at.x, velocity: at.v, acceleration: (force - p.dampingNsPerM * at.v - p.stiffnessNPerM * at.x) / p.massKg + 0,
    ...(k.none ? { swingBoundM: bound } : { steadyPart: at.steadyX, startPart: at.freeX }),
    ...(k.zeta > 0 && k.zeta < 1 ? { startShareLeft: Math.exp(-k.zeta * k.wn * tSI) } : {}),
  };
  return { status: 'valid', data, diagnostics: [] };
}

export interface SteadyInstant {
  readonly timeS: number;
  readonly force: number;
  readonly displacement: number;
  readonly velocity: number;
}
/** The force and the steady swing alone at time t of the cycle, x = X sin(ωt − φ): the start part is left out. */
export function steadyMotion(rawSI: unknown, tSI: number): Outcome<SteadyInstant> {
  const found = evaluate(rawSI);
  if (found.status !== 'valid') return { status: found.status, diagnostics: found.diagnostics } as Outcome<SteadyInstant>;
  if (!Number.isFinite(tSI) || tSI < 0) return invalid([note('v03.not-valid', 'Enter a number for time.', 'timeS')]);
  const { steadyAmplitudeM: size, lagRad } = found.data;
  if (size === undefined || lagRad === undefined) return { status: 'unsupported', diagnostics: found.diagnostics };
  const p = rawSI as SteadyParameters, w = p.forcingRadPerS, angle = w * tSI - lagRad;
  return { status: 'valid', diagnostics: [], data: { timeS: tSI, force: p.forceAmplitudeN * Math.sin(w * tSI), displacement: size * Math.sin(angle) + 0, velocity: size * w * Math.cos(angle) + 0 } };
}

/** The first time the whole motion reaches a distance from rest, on either side: a scan, then halving. */
export function firstReachLevel(parametersSI: ForcedParameters, levelM: number): Outcome<{ readonly timeS: number }> {
  const checked = validate(parametersSI);
  if (!checked.ok) return invalid([...checked.diagnostics]);
  if (!Number.isFinite(levelM) || levelM <= 0 || levelM > v01.SWING_MAX_M) return invalid([note('v03.not-valid', 'Enter a number for the distance.', 'levelM')]);
  const p = checked.value, k = parts(p), at = motion(p, k), step = Math.min((2 * Math.PI) / k.wn, (2 * Math.PI) / p.forcingRadPerS) / 400;
  if (Math.abs(p.x0M) >= levelM) return { status: 'valid', diagnostics: [], data: { timeS: 0 } };
  let low = 0, high = 0;
  for (let i = 1; Math.abs(at(high).x) < levelM; i++) {
    low = high; high = i * step;
    if (i > SCAN_STEPS_MAX || high > TIME_MAX_S) return { status: 'unsupported', diagnostics: [note('v03.time-out-of-range', 'The swing does not reach that distance in the time covered.', 'levelM')] };
  }
  for (let i = 0; i < HALVINGS_MAX; i++) {
    const middle = (low + high) / 2;
    if (high - low <= 1e-12 || middle <= low || middle >= high) break;
    if (Math.abs(at(middle).x) < levelM) low = middle; else high = middle;
  }
  return { status: 'valid', diagnostics: [], data: { timeS: (low + high) / 2 } };
}

export const v03Model = Object.freeze({ kind: 'swept', validate, solve, query } as const);

export interface ResonanceTestInput {
  readonly massKg: number;
  readonly stiffnessNPerM: number;
  readonly forceAmplitudeN: number;
  /** The steady swing measured while the force repeats at the natural frequency. */
  readonly amplitudeM: number;
}
export interface ResonanceTestOutput {
  readonly slowPushDisplacementM: number;
  readonly magnificationFactor: number;
  readonly dampingRatio: number;
  readonly criticalDampingNsPerM: number;
  readonly dampingNsPerM: number;
}
/** The damper from one swing measured at the natural frequency, where MF = 1/(2ζ) exactly. */
export function dampingFromResonance(raw: ResonanceTestInput): Outcome<ResonanceTestOutput> {
  const { massKg, stiffnessNPerM, forceAmplitudeN, amplitudeM } = raw;
  if (!Number.isFinite(amplitudeM) || amplitudeM <= 0 || amplitudeM > v01.SWING_MAX_M) return invalid([note('v03.not-valid', 'Enter a swing greater than zero and no more than 1 m.', 'amplitudeM')]);
  const bad: Diagnostic[] = [];
  checkNumber(bad, massKg, 'massKg'); checkNumber(bad, stiffnessNPerM, 'stiffnessNPerM'); checkNumber(bad, forceAmplitudeN, 'forceAmplitudeN');
  if (bad.length) return invalid(bad);
  const slow = forceAmplitudeN / stiffnessNPerM, mf = amplitudeM / slow, zeta = 1 / (2 * mf), cc = damping(massKg, stiffnessNPerM, 0).criticalDampingNsPerM;
  return { status: 'valid', diagnostics: [], data: { slowPushDisplacementM: slow, magnificationFactor: mf, dampingRatio: zeta, criticalDampingNsPerM: cc, dampingNsPerM: zeta * cc } };
}
