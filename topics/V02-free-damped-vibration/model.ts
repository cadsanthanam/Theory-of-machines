// V02 science: free vibration with a viscous damper, and the static helper that reads damping from two tops.
// SI in, SI out; x from the rest position, positive to the right. Equations, ranges and sentences: topic SSOT section 2.
// The natural frequency and the whole undamped case belong to V01 and come from V01's model. V03 may import this file.
// Every motion is a closed form; only the band time is searched, by a bisection with a fixed cap. No React, no drawing.
import type { Diagnostic, Numeric, Outcome, Snapshot } from '../../src/shared/scientific-run';
import * as v01 from '../V01-free-undamped-vibration/model';

export const TOPIC_ID = 'V02';
export const MODEL_ID = 'v02-free-damped';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = v01.CONVENTION_ID;
export const TIME_MAX_S = v01.TIME_MAX_S;
export const ZETA_MAX = 20;
export const TOPS_SHOWN = 6;
/** Halvings of the band-time bisection. */
const HALVINGS_MAX = 200;

/** Inclusive limits of every input. Mass, stiffness and the start are V01's, so that a run without a damper is always a V01 run. */
export const LIMITS = {
  massKg: v01.LIMITS.massKg,
  stiffnessNPerM: v01.LIMITS.stiffnessNPerM,
  dampingNsPerM: [0, 1e9],
  x0M: v01.LIMITS.x0M,
  v0MPerS: v01.LIMITS.v0MPerS,
  bandM: [1e-6, 1],
  firstTopM: [1e-6, 1],
  laterTopM: [0, 1],
  cycles: [1, 100],
  dampedPeriodS: [1e-5, 100],
} as const satisfies Record<string, v01.Range>;

export interface DampedParameters {
  readonly massKg: number;
  readonly stiffnessNPerM: number;
  readonly dampingNsPerM: number;
  readonly x0M: number;
  readonly v0MPerS: number;
  /** Half-width of the band used for the band time. */
  readonly bandM: number;
}
export const PRESET: DampedParameters = Object.freeze({ massKg: 2.5, stiffnessNPerM: 1000, dampingNsPerM: 10, x0M: 0.02, v0MPerS: 0, bandM: 0.001 });
/** The V02 snapshot also records which V01 model it used, so that a run repeats only with the same one. */
export type DampedSnapshot = Snapshot<DampedParameters>;

export type Regime = 'undamped' | 'under-damped' | 'critically damped' | 'over-damped';
export type Top = Readonly<{ timeS: number; displacementM: number }>;
/** With no damper the V01 outputs are added as V01 gives them. A quantity that does not apply is absent and named in `notApplicable`. */
export interface DampedOutput extends Partial<Omit<v01.FreeOutput, 'variant' | 'naturalFrequencyRadPerS'>> {
  readonly naturalFrequencyRadPerS: number;
  readonly criticalDampingNsPerM: number;
  readonly dampingRatio: number;
  readonly regime: Regime;
  /** 2π/ωn: the time of one swing of the same mass and spring with no damper. */
  readonly undampedPeriodS: number;
  /** How far ωd lies below ωn, in per cent. Below critical damping only. */
  readonly frequencyLoweringPercent?: number;
  readonly dampedFrequencyRadPerS?: number;
  readonly dampedFrequencyHz?: number;
  readonly dampedPeriodS?: number;
  readonly logDecrement?: number;
  readonly topRatio?: number;
  readonly nextTopFraction?: number;
  /** The short form 2πζ and how far below δ it is. */
  readonly decrementShortForm?: number;
  readonly shortFormErrorPercent?: number;
  /** Up to six tops on the positive side within 60 s. */
  readonly tops?: readonly Top[];
  readonly repeatedRootPerS?: number;
  /** The slow root and the fast root. */
  readonly rootsPerS?: readonly [number, number];
  /** The one time the mass passes the centre; null when it does not cross. */
  readonly crossingTimeS?: number | null;
  /** The last time the mass is the band or more from rest. */
  readonly bandTimeS?: Numeric;
  readonly notApplicable: Readonly<Record<string, string>>;
}
export interface DampedQuery extends Partial<Pick<v01.FreeQuery, 'springEnergyJ' | 'motionEnergyJ' | 'totalEnergyJ'>> {
  readonly timeS: number;
  readonly displacement: number;
  readonly velocity: number;
  readonly acceleration: number;
  readonly curveThroughTops?: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const invalid = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input', diagnostics }) as const;
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);

export const criticalDamping = (massKg: number, naturalFrequencyRadPerS: number): number => 2 * massKg * naturalFrequencyRadPerS;
/** ζ² − 1, written so that it keeps its digits next to critical damping and is zero only when c equals cc. */
const zetaSquaredLessOne = (c: number, cc: number): number => ((c - cc) * (c + cc)) / (cc * cc);

type Field = keyof typeof LIMITS;
const WORDS: Record<Field, readonly [quantity: string, unit: string]> = {
  massKg: ['mass', ' kg'], stiffnessNPerM: ['spring stiffness', ' N/m'], dampingNsPerM: ['damping', ' N·s/m'], x0M: ['starting displacement', ' m'],
  v0MPerS: ['starting velocity', ' m/s'], bandM: ['band half-width', ' m'], firstTopM: ['earlier top', ' m'], laterTopM: ['later top', ' m'],
  cycles: ['number of cycles', ''], dampedPeriodS: ['damped period', ' s'],
};
function checkNumber(bad: Diagnostic[], value: unknown, field: Field): void {
  const [quantity, unit] = WORDS[field], [low, high] = LIMITS[field];
  if (typeof value !== 'number' || !Number.isFinite(value)) { bad.push(note('v02.not-valid', `Enter a number for ${quantity}.`, field)); return; }
  if (field === 'massKg' && value <= 0) bad.push(note('v02.mass-not-positive', 'The mass must be more than zero.', field));
  else if (field === 'stiffnessNPerM' && value === 0) bad.push(note('v02.stiffness-zero', 'With no spring, nothing pulls the mass back, so it does not swing. The damper only slows it to a stop.', field));
  else if (field === 'stiffnessNPerM' && value < 0) bad.push(note('v02.stiffness-negative', 'A spring that pushes the mass away makes it run off. There is no swing to damp.', field));
  else if (field === 'dampingNsPerM' && value < 0) bad.push(note('v02.damping-negative', 'A damper only takes energy out of the motion. A negative value would push the mass along and make each swing bigger than the last, so it is not allowed. Choose zero or more.', field));
  else if ((field === 'firstTopM' || field === 'laterTopM') && value <= 0) bad.push(note('v02.top-not-positive', 'Measure both tops on the starting side, above the rest position.', field));
  else if (value < low || value > high || (field === 'cycles' && !Number.isInteger(value))) bad.push(note('v02.out-of-range', `Choose a ${quantity} from ${String(low).replace('-', '−')} to ${high}${unit}.`, field));
}
/** Faults of a plain record: unknown keys, then each listed number. */
function checkRecord(raw: unknown, fields: readonly Field[]): Diagnostic[] {
  if (!isRecord(raw)) return [note('v02.not-valid', 'Enter a number for each value.')];
  const bad: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!(fields as readonly string[]).includes(key)) bad.push(note('v02.not-valid', `Enter a number for ${key}.`, key));
  for (const field of fields) checkNumber(bad, raw[field], field);
  return bad;
}

const RUN_FIELDS = ['massKg', 'stiffnessNPerM', 'dampingNsPerM', 'x0M', 'v0MPerS', 'bandM'] as const;
export function validate(rawSI: unknown): v01.Validation<DampedParameters> {
  const bad = checkRecord(rawSI, RUN_FIELDS);
  if (bad.length) return { ok: false, diagnostics: bad };
  const value = { ...(rawSI as object) } as DampedParameters;
  const { massKg: m, stiffnessNPerM: k, dampingNsPerM: c, x0M, v0MPerS } = value, wn = v01.naturalFrequency(k, m);
  if (c > ZETA_MAX * criticalDamping(m, wn)) bad.push(note('v02.damping-too-large', `This damper is more than ${ZETA_MAX} times the critical value. Choose a smaller damper.`, 'dampingNsPerM'));
  // The same expression as V01's swing limit: a damper only takes energy out, so this also bounds the damped motion.
  if (Math.hypot(x0M, v0MPerS / wn) > v01.SWING_MAX_M) bad.push(note('v02.swing-too-large', 'This start would swing the mass more than 1 m. Choose a smaller pull or a slower start.', 'x0M', 'v0MPerS'));
  return bad.length ? { ok: false, diagnostics: bad } : { ok: true, value };
}

/** The version of each model of another topic that this one calls: all that a snapshot's solver configuration holds. */
const upstreamVersions = (): Record<string, string> => ({ modelV01: v01.MODEL_VERSION });
export function makeSnapshot(parametersSI: DampedParameters): DampedSnapshot {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: upstreamVersions() };
}
const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];
type Checked = { readonly ok: true; readonly value: DampedSnapshot } | { readonly ok: false; readonly status: 'invalid-input' | 'unsupported'; readonly diagnostics: Diagnostic[] };
function checkSnapshot(raw: unknown): Checked {
  const unsupported = (field: string): Checked => ({ ok: false, status: 'unsupported', diagnostics: [note('v02.unsupported-snapshot', 'This case was not made for this version of the model.', field)] });
  if (!isRecord(raw)) return unsupported('snapshot');
  const strange = Object.keys(raw).find((key) => !SNAPSHOT_KEYS.includes(key));
  if (strange !== undefined) return unsupported(strange);
  const wanted = makeSnapshot(PRESET);
  for (const key of ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId'] as const) if (raw[key] !== wanted[key]) return unsupported(key);
  const config = raw.solverConfig, needed = Object.entries(upstreamVersions());
  if (!isRecord(config) || Object.keys(config).length !== needed.length || needed.some(([key, version]) => config[key] !== version)) return unsupported('solverConfig');
  const checked = validate(raw.parametersSI);
  return checked.ok ? { ok: true, value: makeSnapshot(checked.value) } : { ok: false, status: 'invalid-input', diagnostics: checked.diagnostics };
}
export function validateSnapshot(raw: unknown): DampedSnapshot {
  const checked = checkSnapshot(raw);
  if (!checked.ok) throw Error(checked.diagnostics[0]!.message);
  return checked.value;
}

/** What the closed forms need, worked out once for a checked case. */
function constants(p: DampedParameters) {
  const wn = v01.naturalFrequency(p.stiffnessNPerM, p.massKg), cc = criticalDamping(p.massKg, wn), c = p.dampingNsPerM;
  const zeta = c / cc, less = zetaSquaredLessOne(c, cc), regime: Regime = c === 0 ? 'undamped' : c < cc ? 'under-damped' : c > cc ? 'over-damped' : 'critically damped';
  return { wn, cc, zeta, less, regime };
}
type Constants = ReturnType<typeof constants>;

/** x and v at time t of the damped motion. Near critical damping, and near t = 0, one series serves every regime (SSOT 2.4, form 6). */
function state(p: DampedParameters, k: Constants, t: number): readonly [x: number, v: number] {
  const { x0M: x0, v0MPerS: v0 } = p, { wn, zeta, less } = k, a = zeta * wn, q = less * wn * wn * t * t;
  if (Math.abs(q) <= 1) {
    let even = 1, odd = 1, C = 1, S = 1; // C = Σ q^j/(2j)!, S = Σ q^j/(2j+1)!
    for (let j = 1; j < 40; j++) {
      even *= q / ((2 * j - 1) * 2 * j); odd *= q / (2 * j * (2 * j + 1));
      C += even; S += odd;
    }
    const decay = Math.exp(-a * t);
    return [decay * (x0 * C + (v0 + a * x0) * t * S) + 0, decay * (v0 * C - (wn * wn * x0 + a * v0) * t * S) + 0];
  }
  if (less < 0) {
    const wd = wn * Math.sqrt(-less), decay = Math.exp(-a * t), cos = Math.cos(wd * t), sin = Math.sin(wd * t);
    return [decay * (x0 * cos + ((v0 + a * x0) / wd) * sin) + 0, decay * (v0 * cos - ((wn * wn * x0 + a * v0) / wd) * sin) + 0];
  }
  const { s1, s2, c1, c2 } = overRoots(p, k), first = c1 * Math.exp(s1 * t), second = c2 * Math.exp(s2 * t);
  return [first + second + 0, s1 * first + s2 * second + 0];
}
/** The two real roots and the two parts of the over-damped motion. The slow root is wn²/s2, which keeps its digits. */
function overRoots(p: DampedParameters, { wn, zeta, less }: Constants) {
  const s2 = -wn * (zeta + Math.sqrt(less)), s1 = (wn * wn) / s2;
  return { s1, s2, c1: (p.v0MPerS - s2 * p.x0M) / (s1 - s2), c2: (s1 * p.x0M - p.v0MPerS) / (s1 - s2) };
}

const moves = (p: DampedParameters) => p.x0M !== 0 || p.v0MPerS !== 0;
/** Under-damped only: the damped frequency and the first time t ≥ 0 at which the mass turns on the positive side, and on either side. */
function turns(p: DampedParameters, { wn, zeta, less }: Constants) {
  const wd = wn * Math.sqrt(-less), phase = Math.atan2((wn * wn * p.x0M + zeta * wn * p.v0MPerS) / wd, p.v0MPerS);
  // v is a decaying cos(wd t + phase): a top where it turns from plus to minus, a turning point of either kind every half period.
  let top = Math.PI / 2 - phase, turn = top;
  if (top < 0) top += 2 * Math.PI;
  while (turn < 0) turn += Math.PI;
  while (turn >= Math.PI) turn -= Math.PI;
  return { wd, firstTopS: top / wd, firstTurnS: turn / wd };
}
function topsOf(p: DampedParameters, k: Constants): Top[] {
  const { wd, firstTopS } = turns(p, k), found: Top[] = [];
  for (let n = 0; n < TOPS_SHOWN; n++) {
    const timeS = firstTopS + (n * 2 * Math.PI) / wd;
    if (timeS > TIME_MAX_S) break;
    const [x] = state(p, k, timeS);
    if (x > 0) found.push({ timeS, displacementM: x });
  }
  return found;
}

/** The one time after release at which the mass passes the centre, or null (critical and over-damped only). */
function crossing(p: DampedParameters, k: Constants): number | null {
  if (k.regime === 'critically damped') {
    const b = p.v0MPerS + k.wn * p.x0M, t = b === 0 ? 0 : -p.x0M / b;
    return t > 0 ? t : null;
  }
  const { s1, s2, c1, c2 } = overRoots(p, k), ratio = -c2 / c1;
  return c1 !== 0 && ratio > 1 ? Math.log(ratio) / (s1 - s2) : null;
}
/** The one time after release at which the mass turns, or null (critical and over-damped only). */
function turningTime(p: DampedParameters, k: Constants): number | null {
  if (k.regime === 'critically damped') {
    const b = p.v0MPerS + k.wn * p.x0M, t = b === 0 ? 0 : p.v0MPerS / (k.wn * b);
    return t > 0 ? t : null;
  }
  const { s1, s2, c1, c2 } = overRoots(p, k), ratio = -(s2 * c2) / (s1 * c1);
  return c1 !== 0 && ratio > 1 ? Math.log(ratio) / (s1 - s2) : null;
}

type Band = { readonly timeS: number } | { readonly failed: 'unsupported' | 'nonconverged' };
/**
 * The last time |x| ≥ band (c > 0). A closed form finds a bracket in which |x| falls through the band once and never comes back
 * (SSOT 2.8); the bracket is then halved.
 */
function bandTime(p: DampedParameters, k: Constants): Band {
  const b = p.bandM, far = (t: number) => Math.abs(state(p, k, t)[0]) >= b;
  let low: number, high: number;
  if (!moves(p)) return { timeS: 0 };
  if (k.regime === 'under-damped') {
    const { wd, firstTurnS } = turns(p, k), half = Math.PI / wd, halfDecrement = k.zeta * k.wn * half;
    const firstSize = Math.abs(state(p, k, firstTurnS)[0]);
    if (firstSize >= b) {
      // The turning points shrink by the same factor every half period: n is the last one still outside the band.
      let n = Math.floor(Math.log(firstSize / b) / halfDecrement);
      if (firstTurnS + n * half > TIME_MAX_S + 2 * half) return { failed: 'unsupported' };
      if (far(firstTurnS + (n + 1) * half)) n += 1;
      else if (n > 0 && !far(firstTurnS + n * half)) n -= 1;
      low = firstTurnS + n * half; high = low + half;
    } else if (far(0)) { low = 0; high = firstTurnS; }
    else return { timeS: 0 };
  } else {
    const turn = turningTime(p, k), outside = turn !== null && far(turn);
    if (!outside && !far(0)) return { timeS: 0 };
    low = outside ? turn : 0;
    if (!outside && turn !== null) high = turn;
    else {
      // Beyond the time at which the energy left is too small to reach the band, the mass stays inside it.
      const reach = (t: number) => { const [x, v] = state(p, k, t); return Math.hypot(x, v / k.wn); };
      high = Math.max(low, 1 / k.wn);
      for (let i = 0; i < HALVINGS_MAX && reach(high) >= b; i++) high *= 2;
    }
  }
  if (low > TIME_MAX_S) return { failed: 'unsupported' };
  const narrow = 1e-12 * ((2 * Math.PI) / k.wn);
  for (let i = 0; i < HALVINGS_MAX; i++) {
    const middle = (low + high) / 2;
    if (high - low <= narrow || middle <= low || middle >= high) return middle <= TIME_MAX_S ? { timeS: middle } : { failed: 'unsupported' };
    if (far(middle)) low = middle; else high = middle;
  }
  return { failed: 'nonconverged' };
}

const NO_SWING_TOPS = 'Not defined: with this much damping the mass does not swing, so there are no tops to compare.';
const NO_SWING_PERIOD = 'Not defined: the mass does not swing, so there is no damped period.';
const NOT_BELOW_CRITICAL = 'Not used: below critical damping the mass swings, so it crosses the centre again and again.';
const AT_REST = 'The mass was not pulled or pushed, so it stays at rest.';

export function solve(input: DampedSnapshot): Outcome<DampedOutput> {
  const checked = checkSnapshot(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const p = checked.value.parametersSI, k = constants(p), { wn, cc, zeta, regime } = k;
  const notApplicable: Record<string, string> = {}, diagnostics: Diagnostic[] = [];
  const skip = (reason: string, ...quantities: string[]) => { for (const q of quantities) notApplicable[q] = reason; };
  let data: DampedOutput = { naturalFrequencyRadPerS: wn, criticalDampingNsPerM: cc, dampingRatio: zeta, regime, undampedPeriodS: (2 * Math.PI) / wn, notApplicable };
  if (regime === 'undamped') {
    // V01 owns the undamped motion: its run outputs, with the damping quantities of this topic added.
    const free = v01.solve(v01.makeSnapshot({ variant: 'translational', massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, x0M: p.x0M, v0MPerS: p.v0MPerS }));
    if (free.status !== 'valid') return { status: 'invalid-input', diagnostics: free.diagnostics };
    const { variant, ...outputs } = free.data;
    void variant; // V02 has one variant only
    data = { ...data, ...outputs, dampedFrequencyRadPerS: wn, dampedFrequencyHz: outputs.naturalFrequencyHz, dampedPeriodS: outputs.naturalPeriodS, frequencyLoweringPercent: 0, logDecrement: 0, topRatio: 1, nextTopFraction: 1 };
    const first = outputs.firstPeakTimeS;
    if (first.status === 'valid') data = { ...data, tops: Array.from({ length: TOPS_SHOWN }, (_, n) => ({ timeS: first.valueSI + n * outputs.naturalPeriodS, displacementM: outputs.amplitude })).filter((top) => top.timeS <= TIME_MAX_S) };
    else skip(AT_REST, 'tops', 'curveThroughTops');
    skip('Not defined: with no damper the swing never dies away.', 'bandTimeS');
    skip(NOT_BELOW_CRITICAL, 'repeatedRootPerS', 'rootsPerS', 'crossingTimeS');
  } else {
    if (regime === 'under-damped') {
      const root = Math.sqrt(-k.less), wd = wn * root, delta = (2 * Math.PI * zeta) / root, ratio = Math.exp(delta);
      data = { ...data, dampedFrequencyRadPerS: wd, dampedFrequencyHz: wd / (2 * Math.PI), dampedPeriodS: (2 * Math.PI) / wd, frequencyLoweringPercent: (100 * zeta * zeta) / (1 + root), logDecrement: delta, decrementShortForm: 2 * Math.PI * zeta, shortFormErrorPercent: (100 * zeta * zeta) / (1 + root) };
      if (Number.isFinite(ratio)) data = { ...data, topRatio: ratio, nextTopFraction: 1 / ratio };
      else skip('Not shown: each top is too small to compare with the one before.', 'topRatio', 'nextTopFraction');
      if (moves(p)) data = { ...data, tops: topsOf(p, k) };
      else skip(AT_REST, 'tops', 'curveThroughTops');
      skip(NOT_BELOW_CRITICAL, 'repeatedRootPerS', 'rootsPerS', 'crossingTimeS');
    } else {
      skip(NO_SWING_PERIOD, 'dampedFrequencyRadPerS', 'dampedFrequencyHz', 'dampedPeriodS', 'frequencyLoweringPercent');
      skip(NO_SWING_TOPS, 'logDecrement', 'topRatio', 'nextTopFraction', 'decrementShortForm', 'shortFormErrorPercent', 'tops', 'curveThroughTops');
      if (regime === 'critically damped') {
        data = { ...data, repeatedRootPerS: -wn };
        skip('Not used: at critical damping the two roots are one repeated root.', 'rootsPerS');
      } else {
        const { s1, s2 } = overRoots(p, k);
        data = { ...data, rootsPerS: [s1, s2] };
        skip('Not used: above critical damping there are two different roots.', 'repeatedRootPerS');
      }
      if (moves(p)) data = { ...data, crossingTimeS: crossing(p, k) };
      else skip(AT_REST, 'crossingTimeS');
    }
    const band = bandTime(p, k);
    if ('timeS' in band) data = { ...data, bandTimeS: { valueSI: band.timeS, unitSI: 's', status: 'valid' } };
    else {
      const message = band.failed === 'unsupported' ? `The mass is still swinging more than ${Number((p.bandM * 1000).toPrecision(3))} mm from rest after ${TIME_MAX_S} s.` : 'The band time could not be found.';
      diagnostics.push(note(band.failed === 'unsupported' ? 'v02.band-time-out-of-range' : 'v02.band-time-not-converged', message, 'bandM'));
      data = { ...data, bandTimeS: { valueSI: null, unitSI: 's', status: band.failed, reason: message } };
    }
  }
  return { status: 'valid', data, diagnostics };
}

/** The motion at time t after release. A Run of the shared createRun fits, and so does `{ input: makeSnapshot(parameters) }`. */
export function query(run: { readonly input: DampedSnapshot }, tSI: number): Outcome<DampedQuery> {
  const checked = checkSnapshot(run.input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  if (!Number.isFinite(tSI)) return invalid([note('v02.not-valid', 'Enter a number for time.', 'timeS')]);
  if (tSI < 0 || tSI > TIME_MAX_S) return { status: 'unsupported', diagnostics: [note('v02.time-out-of-range', `Time must be from 0 s to ${TIME_MAX_S} s.`, 'timeS')] };
  const p = checked.value.parametersSI, k = constants(p);
  if (k.regime === 'undamped') {
    const free = { input: v01.makeSnapshot({ variant: 'translational', massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, x0M: p.x0M, v0MPerS: p.v0MPerS }) };
    const at = v01.query(free, tSI), whole = v01.solve(free.input);
    if (at.status !== 'valid' || whole.status !== 'valid') return { status: 'invalid-input', diagnostics: at.diagnostics };
    return { status: 'valid', diagnostics: [], data: { ...at.data, ...(moves(p) ? { curveThroughTops: whole.data.amplitude } : {}) } };
  }
  const [x, v] = state(p, k, tSI), data: DampedQuery = { timeS: tSI, displacement: x, velocity: v, acceleration: -(p.dampingNsPerM * v + p.stiffnessNPerM * x) / p.massKg + 0 };
  const top = k.regime === 'under-damped' && moves(p) ? topsOf(p, k)[0] : undefined;
  return { status: 'valid', diagnostics: [], data: top ? { ...data, curveThroughTops: top.displacementM * Math.exp(-k.zeta * k.wn * (tSI - top.timeS)) } : data };
}

export const v02Model = Object.freeze({ kind: 'swept', validate, solve, query } as const);

/**
 * The one time after release at which a critically or over-damped mass turns round, and where it is then: after it has been thrown through
 * the centre, its furthest point on the other side. Null when it never turns, and below critical damping, where it turns every half period.
 */
export function turningPoint(parametersSI: DampedParameters): Outcome<Top | null> {
  const checked = validate(parametersSI);
  if (!checked.ok) return invalid([...checked.diagnostics]);
  const p = checked.value, k = constants(p);
  const timeS = (k.regime === 'critically damped' || k.regime === 'over-damped') && moves(p) ? turningTime(p, k) : null;
  return { status: 'valid', diagnostics: [], data: timeS === null ? null : { timeS, displacementM: state(p, k, timeS)[0] } };
}

/** The smallest whole number of cycles after which the tops are below a fraction of the first one: e^(−nδ) < fraction. */
export function wholeCyclesBelow(logDecrement: number, fraction: number): Outcome<{ readonly cycles: number }> {
  if (!(Number.isFinite(logDecrement) && logDecrement > 0 && fraction > 0 && fraction < 1)) return invalid([note('v02.not-valid', 'Enter a decrement above zero and a fraction between 0 and 1.')]);
  return { status: 'valid', diagnostics: [], data: { cycles: Math.floor(Math.log(1 / fraction) / logDecrement) + 1 } };
}

export interface TopsInput {
  readonly firstTopM: number;
  readonly laterTopM: number;
  /** Whole cycles between the two tops. */
  readonly cycles: number;
  /** The mass with either the stiffness or the measured damped period, when known. */
  readonly massKg?: number;
  readonly stiffnessNPerM?: number;
  readonly dampedPeriodS?: number;
}
export interface TopsOutput {
  readonly logDecrement: number;
  readonly dampingRatio: number;
  /** δ/2π, and how far above ζ it is. */
  readonly zetaShortForm: number;
  readonly shortFormErrorPercent: number;
  readonly naturalFrequencyRadPerS?: number;
  readonly stiffnessNPerM?: number;
  readonly criticalDampingNsPerM?: number;
  readonly dampingNsPerM?: number;
  readonly dampedFrequencyRadPerS?: number;
  readonly dampedPeriodS?: number;
}
/** The damping ratio from two tops on the same side, and the damper when the rig is known. */
export function decrementFromTops(input: TopsInput): Outcome<TopsOutput> {
  if (!isRecord(input)) return invalid([note('v02.not-valid', 'Enter a number for each value.')]);
  const rig = (['massKg', 'stiffnessNPerM', 'dampedPeriodS'] as const).filter((key) => input[key] !== undefined);
  const bad = checkRecord(input, ['firstTopM', 'laterTopM', 'cycles', ...rig]);
  if (rig.length && (rig.length !== 2 || rig[0] !== 'massKg')) bad.push(note('v02.not-valid', 'Give the mass with either the spring stiffness or the damped period.', ...rig));
  if (!bad.length && input.laterTopM >= input.firstTopM) bad.push(note('v02.tops-not-decreasing', 'The later top must be lower than the earlier one: with damping each top is lower than the last.', 'firstTopM', 'laterTopM'));
  if (bad.length) return invalid(bad);
  const delta = Math.log(input.firstTopM / input.laterTopM) / input.cycles, size = Math.hypot(delta, 2 * Math.PI), zeta = delta / size, short = delta / (2 * Math.PI);
  let data: TopsOutput = { logDecrement: delta, dampingRatio: zeta, zetaShortForm: short, shortFormErrorPercent: (100 * (short - zeta)) / zeta };
  const { massKg: m, stiffnessNPerM: k, dampedPeriodS: td } = input;
  if (m !== undefined) {
    const root = (2 * Math.PI) / size; // √(1 − ζ²)
    const wn = k !== undefined ? v01.naturalFrequency(k, m) : (2 * Math.PI) / td! / root;
    const cc = criticalDamping(m, wn), wd = wn * root;
    data = { ...data, naturalFrequencyRadPerS: wn, stiffnessNPerM: k ?? m * wn * wn, criticalDampingNsPerM: cc, dampingNsPerM: zeta * cc, dampedFrequencyRadPerS: wd, dampedPeriodS: td ?? (2 * Math.PI) / wd };
  }
  return { status: 'valid', data, diagnostics: [] };
}
