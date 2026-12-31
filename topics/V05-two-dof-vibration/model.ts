// V05 science: two masses joined by springs, or two rotors on a free shaft. Three entries: the free motion (swept, over time), the steady
// motion under a sine force (static) and the choice of an absorber (static). SI in, SI out; x is measured from each mass's rest position,
// positive to the right; twist is positive counter-clockwise. Equations, ranges and sentences: topic SSOT section 2. The single mass's
// natural frequency and the shaft stiffness come from V01, the single mass's forced motion from V03: none is worked out again here.
import type { Diagnostic, Outcome, Snapshot } from '../../src/shared/scientific-run';
import * as v01 from '../V01-free-undamped-vibration/model';
import * as v03 from '../V03-forced-vibration-resonance/model';

export const TOPIC_ID = 'V05';
export const MODEL_ID = 'v05-two-mass-free';
export const FORCED_MODEL_ID = 'v05-two-mass-forced';
export const DESIGN_MODEL_ID = 'v05-absorber-design';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'V-x2-eq-v1';
export const TIME_MAX_S = v01.TIME_MAX_S;
/** A determinant within this share of its terms is zero: forcing at a natural frequency. */
const SINGULAR_BAND = 1e-9;
/** A forcing speed within this share of the machine's own frequency is tuned to it. */
const TUNED_BAND = 1e-9;
/** The weakest middle spring, in N/m, whose shapes can still be held as numbers for every mass and wall spring allowed here; zero is no spring. */
const WEAKEST_MIDDLE = 1e-280;

export const LIMITS = {
  massKg: v01.LIMITS.massKg,
  inertiaKgM2: v01.LIMITS.inertiaKgM2,
  springNPerM: [0, 1e9],
  shaftStiffnessNmPerRad: v01.LIMITS.torsionalStiffnessNmPerRad,
  startM: [-1, 1],
  twistRad: v01.LIMITS.theta0Rad,
  forceAmplitudeN: v03.LIMITS.forceAmplitudeN,
  forcingRadPerS: v03.LIMITS.forcingRadPerS,
  absorberSwingM: [1e-6, 1],
} as const satisfies Record<string, v01.Range>;

export interface TranslationalParameters {
  readonly variant: 'translational';
  readonly mass1Kg: number;
  readonly mass2Kg: number;
  readonly springLeftNPerM: number;
  readonly springMiddleNPerM: number;
  readonly springRightNPerM: number;
  readonly x10M: number;
  readonly x20M: number;
}
export interface TorsionalParameters {
  readonly variant: 'torsional';
  readonly inertia1KgM2: number;
  readonly inertia2KgM2: number;
  readonly shaftStiffnessNmPerRad: number;
  readonly theta10Rad: number;
  readonly theta20Rad: number;
  /** The shaft's size, when the stiffness was worked out from it: recorded, and it places the node along the shaft. */
  readonly shaft?: v01.ShaftInput;
}
export type FreeParameters = TranslationalParameters | TorsionalParameters;
export const PRESET: TranslationalParameters = Object.freeze({
  variant: 'translational', mass1Kg: 2, mass2Kg: 2, springLeftNPerM: 800, springMiddleNPerM: 500, springRightNPerM: 800, x10M: 0.01, x20M: 0,
});
export interface ForcedParameters {
  readonly variant: 'translational';
  readonly mass1Kg: number;
  readonly mass2Kg: number;
  readonly springLeftNPerM: number;
  readonly springMiddleNPerM: number;
  readonly springRightNPerM: number;
  readonly forceAmplitudeN: number;
  readonly forcingRadPerS: number;
}
export interface DesignParameters {
  readonly machineMassKg: number;
  readonly machineStiffnessNPerM: number;
  readonly forceAmplitudeN: number;
  readonly forcingRadPerS: number;
  /** Exactly one of the two. */
  readonly absorberMassKg?: number;
  readonly absorberSwingM?: number;
}

export type State = 'coupled' | 'uncoupled' | 'uncoupled-equal';
export interface Mode {
  readonly naturalFrequencySquared: number;
  readonly naturalFrequencyRadPerS: number;
  readonly naturalFrequencyHz: number;
  readonly revPerMin: number;
  readonly modeKind: 'vibration' | 'rigid';
  readonly periodS?: number;
  /** X2/X1. Left out when only mass 2 moves; `underdetermined` when any mix is a mode. */
  readonly shapeRatio?: { readonly status: 'valid'; readonly value: number } | { readonly status: 'underdetermined' };
  readonly inStep?: 'in step' | 'opposite';
  /** The still point of the middle spring or shaft, as a fraction of its length from end 1. */
  readonly nodeFraction?: number;
  readonly nodePositionM?: number;
}
export interface Modes {
  readonly state: State;
  /** a L² + b L + c = 0 with L the frequency squared. */
  readonly frequencyEquation: readonly [a: number, b: number, c: number];
  readonly modes: readonly [Mode, Mode];
}
export interface FreeOutput extends Modes {
  readonly variant: FreeParameters['variant'];
  /** m1 + m2 r1 r2, which is zero for any coupled pair. */
  readonly orthogonalityCheck?: number;
  /** The size of each mode in this start: at mass 1, or at the only mass that moves in it. */
  readonly modeShares?: readonly [number, number];
  readonly handOverTimeS?: number;
  /** An equal pair with only mass 1 pulled: x1 = amplitude × cos(slow t) × cos(fast t), slow and fast being half the difference and half the sum of the two frequencies. */
  readonly productForm?: { readonly amplitudeM: number; readonly slowRadPerS: number; readonly fastRadPerS: number };
  /** The starts of mass 2 that keep a start of x10 at mass 1 in one mode alone, the lower and the higher: each shape times x10. */
  readonly pureModeX20M?: readonly [number, number];
  readonly notApplicable: Readonly<Record<string, string>>;
}
export interface FreeQuery {
  readonly timeS: number;
  readonly x1: number; readonly x2: number;
  readonly v1: number; readonly v2: number;
  /** x2 − x1: the stretch of the middle spring, or the twist of the shaft. */
  readonly stretch: number;
  /** Each mode's part of the displacement, at mass 1 and at mass 2. */
  readonly modeParts?: readonly [readonly [number, number], readonly [number, number]];
}
export type ForcedState = 'steady' | 'machine-still' | 'no-steady-swing';
export interface ForcedOutput {
  readonly state: ForcedState;
  readonly naturalFrequenciesRadPerS: readonly [number, number];
  readonly amplitude1M?: number;
  readonly amplitude2M?: number;
  /** kc (X2 − X1): the amplitude of the middle spring's force on mass 1. */
  readonly middleSpringForceAmplitudeN?: number;
  /** The machine without the absorber, as V03 gives it, with its sign. */
  readonly machineAloneAmplitudeM?: number;
  readonly machineAloneState?: 'steady' | 'no-steady-swing';
  readonly notApplicable: Readonly<Record<string, string>>;
}
export interface DesignOutput {
  readonly absorberStiffnessNPerM: number;
  readonly absorberMassKg: number;
  readonly absorberSwingM?: number;
  readonly massRatio: number;
  readonly machineNaturalFrequencyRadPerS: number;
  readonly newNaturalFrequenciesRadPerS: readonly [number, number];
  readonly newNaturalFrequenciesRevPerMin: readonly [number, number];
  readonly ratiosToMachine: readonly [number, number];
  readonly tunedToMachine: boolean;
  /** Tuned only: the same ratios by the closed form for an absorber tuned to the machine's own frequency. */
  readonly tunedClosedFormRatios?: readonly [number, number];
  readonly notApplicable: Readonly<Record<string, string>>;
}

// ── Sentences and input rules ─────────────────────────────────────────────────────────────────────────────────────

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const invalid = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input', diagnostics }) as const;
const isRecord = (raw: unknown): raw is Record<string, unknown> => typeof raw === 'object' && raw !== null && !Array.isArray(raw);
const short = (x: number): number => Number(x.toPrecision(3));

type Kind = keyof typeof LIMITS;
/** Words and unit of each quantity, and the kind of limit it has. */
const FIELDS: Record<string, readonly [kind: Kind, quantity: string, unit: string]> = {
  mass1Kg: ['massKg', 'mass 1', 'kg'], mass2Kg: ['massKg', 'mass 2', 'kg'],
  machineMassKg: ['massKg', 'machine mass', 'kg'], absorberMassKg: ['massKg', "absorber's mass", 'kg'],
  inertia1KgM2: ['inertiaKgM2', 'inertia of rotor 1', 'kg·m²'], inertia2KgM2: ['inertiaKgM2', 'inertia of rotor 2', 'kg·m²'],
  springLeftNPerM: ['springNPerM', 'left spring stiffness', 'N/m'], springMiddleNPerM: ['springNPerM', 'middle spring stiffness', 'N/m'],
  springRightNPerM: ['springNPerM', 'right spring stiffness', 'N/m'], machineStiffnessNPerM: ['springNPerM', "machine's spring stiffness", 'N/m'],
  shaftStiffnessNmPerRad: ['shaftStiffnessNmPerRad', 'shaft stiffness', 'N·m/rad'],
  x10M: ['startM', 'starting displacement of mass 1', 'm'], x20M: ['startM', 'starting displacement of mass 2', 'm'],
  theta10Rad: ['twistRad', 'starting twist of rotor 1', 'degrees'], theta20Rad: ['twistRad', 'starting twist of rotor 2', 'degrees'],
  forceAmplitudeN: ['forceAmplitudeN', 'force', 'N'], forcingRadPerS: ['forcingRadPerS', 'forcing speed', 'rad/s'],
  absorberSwingM: ['absorberSwingM', "absorber's swing", 'm'],
};
const TRANSLATIONAL = ['mass1Kg', 'mass2Kg', 'springLeftNPerM', 'springMiddleNPerM', 'springRightNPerM', 'x10M', 'x20M'] as const;
const TORSIONAL = ['inertia1KgM2', 'inertia2KgM2', 'shaftStiffnessNmPerRad', 'theta10Rad', 'theta20Rad'] as const;
const FORCED = ['mass1Kg', 'mass2Kg', 'springLeftNPerM', 'springMiddleNPerM', 'springRightNPerM', 'forceAmplitudeN', 'forcingRadPerS'] as const;

/** One diagnostic of each code: the sentence of the first field it applies to, and every such field. */
function byCode(found: readonly Diagnostic[]): Diagnostic[] {
  const out: Diagnostic[] = [];
  for (const d of found) {
    const same = out.find((o) => o.code === d.code);
    if (same) same.fields.push(...d.fields); else out.push({ ...d, fields: [...d.fields] });
  }
  return out;
}
function checkNumber(bad: Diagnostic[], value: unknown, field: string): void {
  const [kind, quantity, unit] = FIELDS[field]!, [low, high] = LIMITS[kind];
  if (typeof value !== 'number' || !Number.isFinite(value)) bad.push(note('v05.not-valid', `Enter a number for ${quantity}.`, field));
  else if ((kind === 'massKg' || kind === 'inertiaKgM2') && value <= 0) bad.push(note('v05.mass-not-positive', kind === 'massKg' ? 'The mass must be more than zero.' : "The rotor's inertia must be more than zero.", field));
  else if ((kind === 'springNPerM' || kind === 'shaftStiffnessNmPerRad') && value < 0) bad.push(note('v05.stiffness-negative', 'A spring cannot have a negative stiffness.', field));
  else if (field === 'springMiddleNPerM' && value > 0 && value < WEAKEST_MIDDLE) bad.push(note('v05.out-of-range', 'This middle spring is too weak to work with. Enter 0 for no middle spring.', field));
  else if (value < low || value > high) {
    const shown = (x: number) => String(kind === 'twistRad' ? Math.round((x * 180) / Math.PI) : x).replace('-', '−');
    bad.push(note('v05.out-of-range', `Choose a ${quantity} from ${shown(low)} to ${shown(high)} ${unit}.`, field));
  }
}
function checkKeys(bad: Diagnostic[], raw: Record<string, unknown>, allowed: readonly string[]): void {
  for (const key of Object.keys(raw)) if (!allowed.includes(key)) bad.push(note('v05.not-valid', `Enter a number for ${FIELDS[key]?.[1] ?? 'this value'}.`, key));
}

// ── The two-mass relations V05 owns ───────────────────────────────────────────────────────────────────────────────

/**
 * How far apart the two squared frequencies are: `half` is half of ω2² − ω1², `lean` the part of it the two rigs have before they are joined.
 * Nothing here adds the middle spring to a wall spring, so a very weak middle spring keeps all its digits (5.5-F40).
 */
function splitOf(m1: number, m2: number, kA: number, kc: number, kB: number): { readonly lean: number; readonly half: number } {
  const lean = (kA / m1 - kB / m2 + kc * (1 / m1 - 1 / m2)) / 2;
  return { lean, half: Math.hypot(lean, kc / Math.sqrt(m1 * m2)) };
}
/** The frequency equation, its two roots and the two shapes, for any pair held as the input rules require. */
export function modesOf(m1: number, m2: number, kA: number, kc: number, kB: number): Modes {
  const k11 = kA + kc, k22 = kc + kB;
  const a = m1 * m2, b = -(m1 * k22 + m2 * k11);
  // The determinant written without its cancelling terms, so that it is exactly zero for a free pair.
  const c = kA * kc + kA * kB + kc * kB;
  const mode = (square: number, frequency: number, ratio: Mode['shapeRatio']): Mode => ({
    naturalFrequencySquared: square, naturalFrequencyRadPerS: frequency, naturalFrequencyHz: frequency / (2 * Math.PI), revPerMin: (frequency * 30) / Math.PI,
    modeKind: frequency === 0 ? 'rigid' : 'vibration',
    ...(frequency === 0 ? {} : { periodS: (2 * Math.PI) / frequency }),
    ...(ratio === undefined ? {} : { shapeRatio: ratio }),
    ...(ratio?.status === 'valid' && ratio.value !== 0 ? { inStep: ratio.value > 0 ? 'in step' as const : 'opposite' as const } : {}),
    ...(ratio?.status === 'valid' && ratio.value < 0 ? { nodeFraction: 1 / (1 - ratio.value) } : {}),
  });

  if (kc === 0) {
    // Not joined: each mass swings alone, at V01's frequency.
    const first = v01.naturalFrequency(kA, m1), second = v01.naturalFrequency(kB, m2);
    if (Math.abs(first - second) <= 1e-12 * Math.max(first, second)) {
      const any = { status: 'underdetermined' } as const;
      return { state: 'uncoupled-equal', frequencyEquation: [a, b, c], modes: [mode(kA / m1, first, any), mode(kA / m1, first, any)] };
    }
    const one = mode(kA / m1, first, { status: 'valid', value: 0 }), two = mode(kB / m2, second, undefined);
    return { state: 'uncoupled', frequencyEquation: [a, b, c], modes: first < second ? [one, two] : [two, one] };
  }

  const disc = (m1 * k22 - m2 * k11) ** 2 + 4 * a * kc * kc;
  const upper = (-b + Math.sqrt(disc)) / (2 * a), lower = c / (a * upper) + 0;
  // X2/X1 = (k11 − m1 ω²)/kc, and the other equation gives the same ratio: each shape is taken from the one whose terms add, never cancel.
  const { lean, half } = splitOf(m1, m2, kA, kc, kB), sum = Math.abs(lean) + half;
  const [low, high] = lean >= 0 ? [(m1 * sum) / kc, -kc / (m2 * sum)] : [kc / (m2 * sum), (-m1 * sum) / kc];
  const coupled = (square: number, ratio: number) => mode(square, Math.sqrt(square), { status: 'valid', value: ratio + 0 });
  return { state: 'coupled', frequencyEquation: [a, b, c], modes: [coupled(lower, low), coupled(upper, high)] };
}

/** The size of each mode in a start from rest at x10, x20; nothing when the shapes are not fixed. */
export function modeShares({ state, modes }: Modes, x10: number, x20: number): readonly [number, number] | undefined {
  if (state === 'uncoupled-equal') return undefined;
  if (state === 'uncoupled') return modes[0].shapeRatio ? [x10, x20] : [x20, x10];
  const r1 = (modes[0].shapeRatio as { value: number }).value, r2 = (modes[1].shapeRatio as { value: number }).value;
  return [(x20 - r2 * x10) / (r1 - r2) + 0, (r1 * x10 - x20) / (r1 - r2) + 0];
}
/** Each mode's displacement at mass 1 and at mass 2 per unit of its size. */
function vectors({ state, modes }: Modes): readonly [readonly [number, number], readonly [number, number]] {
  const of = (m: Mode): readonly [number, number] => (state === 'coupled' ? [1, (m.shapeRatio as { value: number }).value] : m.shapeRatio ? [1, 0] : [0, 1]);
  return [of(modes[0]), of(modes[1])];
}
/** The most each mass can reach in the motion that follows a start: the sizes of the two parts added. */
export function swingBounds(pair: Modes, shares: readonly [number, number]): readonly [number, number] {
  const [u, w] = vectors(pair);
  return [Math.abs(u[0] * shares[0]) + Math.abs(w[0] * shares[1]), Math.abs(u[1] * shares[0]) + Math.abs(w[1] * shares[1])];
}
/** The free motion at time t of a start from rest. Any time may be asked here; the query of a run keeps to 0 to 60 s. */
export function freeMotionAt(pair: Modes, x10: number, x20: number, t: number): FreeQuery {
  const shares = modeShares(pair, x10, x20);
  if (!shares) {
    // Two equal masses, not joined: each keeps its own start, at the one frequency.
    const w = pair.modes[0].naturalFrequencyRadPerS, c = Math.cos(w * t), s = Math.sin(w * t);
    return { timeS: t, x1: x10 * c + 0, x2: x20 * c + 0, v1: -x10 * w * s + 0, v2: -x20 * w * s + 0, stretch: (x20 - x10) * c + 0 };
  }
  const shapes = vectors(pair);
  const part = (i: 0 | 1, speed: boolean): readonly [number, number] => {
    const w = pair.modes[i].naturalFrequencyRadPerS, factor = shares[i] * (speed ? -w * Math.sin(w * t) : Math.cos(w * t));
    return [shapes[i][0] * factor + 0, shapes[i][1] * factor + 0];
  };
  const a = part(0, false), b = part(1, false), va = part(0, true), vb = part(1, true);
  const x1 = a[0] + b[0], x2 = a[1] + b[1];
  return { timeS: t, x1, x2, v1: va[0] + vb[0] + 0, v2: va[1] + vb[1] + 0, stretch: x2 - x1, modeParts: [a, b] };
}

/** The steady amplitudes of both masses by Cramer's rule, and the determinant; no amplitudes at a natural frequency. */
export function forcedAmplitudes(p: ForcedParameters): { determinant: number; amplitudesM?: readonly [number, number] } {
  const { mass1Kg: m1, mass2Kg: m2, springLeftNPerM: kA, springMiddleNPerM: kc, springRightNPerM: kB, forceAmplitudeN: f0, forcingRadPerS: w } = p;
  const d1 = kA + kc - m1 * w * w, d2 = kc + kB - m2 * w * w, determinant = d1 * d2 - kc * kc;
  if (Math.abs(determinant) <= SINGULAR_BAND * (Math.abs(d1) * Math.abs(d2) + kc * kc)) return { determinant };
  // With a chain, the machine stands still where the small mass is tuned to the forcing: a true zero, not a small number.
  if (kB === 0 && Math.abs(d2) <= SINGULAR_BAND * (kc + kB)) return { determinant, amplitudesM: [0, -f0 / kc] };
  return { determinant, amplitudesM: [(f0 * d2) / determinant + 0, (f0 * kc) / determinant + 0] };
}

/**
 * The steady motion at a time. With no damping each mass moves as its signed amplitude times sin ωt, in step with the force
 * F0 sin ωt or against it; `forceShare` is that sin ωt.
 */
export function steadyMotionAt(amplitude1M: number, amplitude2M: number, forcingRadPerS: number, t: number): { x1: number; x2: number; forceShare: number } {
  const forceShare = Math.sin(forcingRadPerS * t);
  return { x1: amplitude1M * forceShare + 0, x2: amplitude2M * forceShare + 0, forceShare };
}

/**
 * Started from rest at t = 0 under the force F0 sin ωt, with no damping: the largest swing of mass 1 in the first forcing periods. The motion is
 * the steady one plus the free motion that cancels its starting speeds, sampled 200 times a forcing period. Nothing is given at a natural
 * frequency, or for a pair that can drift.
 */
export function largestSwingFromRest(p: ForcedParameters, periods = 10): number | undefined {
  const { mass1Kg: m1, mass2Kg: m2, springLeftNPerM: kA, springMiddleNPerM: kc, springRightNPerM: kB, forcingRadPerS: w } = p;
  const { amplitudesM } = forcedAmplitudes(p), pair = modesOf(m1, m2, kA, kc, kB);
  const speeds = pair.modes.map((m) => m.naturalFrequencyRadPerS);
  if (!amplitudesM || speeds.some((s) => s === 0)) return undefined;
  const shares = modeShares(pair, -w * amplitudesM[0], -w * amplitudesM[1]);
  if (!shares) return undefined;
  const shapes = vectors(pair), step = (2 * Math.PI) / w / 200;
  let largest = 0;
  for (let i = 0; i <= 200 * periods; i += 1) {
    const t = i * step;
    let x1 = amplitudesM[0] * Math.sin(w * t);
    for (const k of [0, 1] as const) x1 += shapes[k][0] * (shares[k] / speeds[k]!) * Math.sin(speeds[k]! * t);
    largest = Math.max(largest, Math.abs(x1));
  }
  return largest;
}

// ── The free model ────────────────────────────────────────────────────────────────────────────────────────────────

const pairOf = (p: FreeParameters) => p.variant === 'translational'
  ? { m1: p.mass1Kg, m2: p.mass2Kg, kA: p.springLeftNPerM, kc: p.springMiddleNPerM, kB: p.springRightNPerM, x10: p.x10M, x20: p.x20M }
  : { m1: p.inertia1KgM2, m2: p.inertia2KgM2, kA: 0, kc: p.shaftStiffnessNmPerRad, kB: 0, x10: p.theta10Rad, x20: p.theta20Rad };
const unrestrained = (kA: number, kc: number, kB: number): Diagnostic[] => kc === 0 && (kA === 0 || kB === 0)
  ? [note('v05.mass-unrestrained', `Mass ${kA === 0 ? 1 : 2} is held by no spring. Add a middle spring or a spring to the wall.`, 'springMiddleNPerM', kA === 0 ? 'springLeftNPerM' : 'springRightNPerM')] : [];

export function validate(rawSI: unknown): v01.Validation<FreeParameters> {
  const refuse = (diagnostics: Diagnostic[]) => ({ ok: false as const, diagnostics });
  const variant = isRecord(rawSI) ? rawSI.variant : undefined;
  if (!isRecord(rawSI) || (variant !== 'translational' && variant !== 'torsional')) return refuse([note('v05.not-valid', 'Choose translational or torsional.', 'variant')]);
  const fields: readonly string[] = variant === 'translational' ? TRANSLATIONAL : TORSIONAL;
  const bad: Diagnostic[] = [];
  checkKeys(bad, rawSI, ['variant', ...fields, ...(variant === 'torsional' ? ['shaft'] : [])]);
  for (const field of fields) checkNumber(bad, rawSI[field], field);
  if (bad.length) return refuse(byCode(bad));
  const value = { ...rawSI } as unknown as FreeParameters;
  if (value.variant === 'torsional' && value.shaft !== undefined) {
    const made = v01.solidShaftStiffness(value.shaft);
    if (made.status !== 'valid') return refuse(made.diagnostics);
    const kt = (made.data as v01.ShaftOutput).torsionalStiffnessNmPerRad;
    if (Math.abs(kt - value.shaftStiffnessNmPerRad) > 1e-9 * kt) return refuse([note('v05.not-valid', 'Enter a number for shaft stiffness that matches the size of the shaft.', 'shaftStiffnessNmPerRad', 'shaft')]);
  }
  const { m1, m2, kA, kc, kB, x10, x20 } = pairOf(value);
  const free = value.variant === 'translational' ? unrestrained(kA, kc, kB) : [];
  if (free.length) return refuse(free);
  const pair = modesOf(m1, m2, kA, kc, kB), shares = modeShares(pair, x10, x20);
  if (shares) {
    if (value.variant === 'translational') {
      const bounds = swingBounds(pair, shares), over = bounds.findIndex((bound) => bound > 1 + 1e-12);
      if (over >= 0) return refuse([note('v05.swing-too-large', `This start would swing mass ${over + 1} more than 1 m. Choose a smaller start.`, 'x10M', 'x20M')]);
    } else {
      const ratio = (pair.modes[1].shapeRatio as { value: number }).value;
      if (Math.abs(shares[1] * (ratio - 1)) > v01.TWIST_MAX_RAD + 1e-12) return refuse([note('v05.swing-too-large', 'This start would twist the shaft more than 30°. Choose a smaller start.', 'theta10Rad', 'theta20Rad')]);
    }
  }
  return { ok: true, value };
}

export type FreeSnapshot = Snapshot<FreeParameters>;
/** The version of each model of another topic that this one calls: all that a snapshot's solver configuration holds. */
const upstreamVersions = (): Record<string, string> => ({ modelV01: v01.MODEL_VERSION, modelV03: v03.MODEL_VERSION });
export function makeSnapshot(parametersSI: FreeParameters): FreeSnapshot {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: upstreamVersions() };
}
const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];
type Checked = { readonly ok: true; readonly value: FreeSnapshot } | { readonly ok: false; readonly status: 'invalid-input' | 'unsupported'; readonly diagnostics: Diagnostic[] };
/** True unless the settings are exactly the upstream versions of this build. */
function otherSetting(solverConfig: Readonly<Record<string, unknown>>): boolean {
  const needed = Object.entries(upstreamVersions());
  return Object.keys(solverConfig).length !== needed.length || needed.some(([key, version]) => solverConfig[key] !== version);
}
function checkSnapshot(raw: unknown): Checked {
  const unsupported = (field: string): Checked => ({ ok: false, status: 'unsupported', diagnostics: [note('v05.unsupported-snapshot', 'This case was not made for this version of the model.', field)] });
  if (!isRecord(raw)) return unsupported('snapshot');
  const strange = Object.keys(raw).find((key) => !SNAPSHOT_KEYS.includes(key));
  if (strange !== undefined) return unsupported(strange);
  const wanted = makeSnapshot(PRESET);
  for (const key of ['topicId', 'modelId', 'modelVersion', 'schemaVersion', 'conventionId'] as const) if (raw[key] !== wanted[key]) return unsupported(key);
  // A solver setting that does not exist carries no sentence of its own.
  if (!isRecord(raw.solverConfig) || otherSetting(raw.solverConfig)) return { ok: false, status: 'unsupported', diagnostics: [] };
  const checked = validate(raw.parametersSI);
  return checked.ok ? { ok: true, value: makeSnapshot(checked.value) } : { ok: false, status: 'invalid-input', diagnostics: checked.diagnostics };
}
export function validateSnapshot(raw: unknown): FreeSnapshot {
  const checked = checkSnapshot(raw);
  if (!checked.ok) throw Error(checked.diagnostics[0]?.message ?? 'This case was not made for this version of the model.');
  return checked.value;
}

/** The sentences of the states that carry no diagnostic code of their own. */
export const SENTENCES = Object.freeze({
  rigidRotors: 'One way the pair can move is all together, with no spring stretched: the rotors just turn. That is not a vibration, so it has no period.',
  rigidMasses: 'One way the pair can move is all together, with no spring stretched. That is not a vibration, so it has no period.',
  uncoupled: 'With no middle spring the masses are not joined: each swings on its own at its own rate.',
  machineStill: "The machine stands still: the small mass's spring pushes back with exactly the shaking force.",
  endOfAxis: 'The trace has reached the end of the time axis. Press Reset this to start again.',
});
const NO_NODE = 'No point of the middle spring stays still in this mode.';
const NO_HAND_OVER = 'The swing does not pass wholly in this system.';
const ONLY_MASS_2 = 'Only mass 2 moves.';
const NO_PRODUCT_FORM = 'The product form is for an equal pair with only mass 1 pulled.';

export function solve(input: FreeSnapshot): Outcome<FreeOutput> {
  const checked = checkSnapshot(input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const p = checked.value.parametersSI, { m1, m2, kA, kc, kB, x10, x20 } = pairOf(p), pair = modesOf(m1, m2, kA, kc, kB);
  const diagnostics: Diagnostic[] = [], notApplicable: Record<string, string> = {};
  const length = p.variant === 'torsional' ? p.shaft?.lengthM : undefined;
  const modes = pair.modes.map((m, i) => {
    const name = `mode${i + 1}`;
    if (m.modeKind === 'rigid') notApplicable[`${name}.periodS`] = p.variant === 'torsional' ? SENTENCES.rigidRotors : SENTENCES.rigidMasses;
    if (m.shapeRatio === undefined) notApplicable[`${name}.shapeRatio`] = ONLY_MASS_2;
    if (m.nodeFraction === undefined) notApplicable[`${name}.nodeFraction`] = p.variant === 'torsional' ? 'No point of the shaft stays still in this mode.' : NO_NODE;
    return m.nodeFraction !== undefined && length !== undefined ? { ...m, nodePositionM: m.nodeFraction * length } : m;
  }) as [Mode, Mode];
  if (pair.state === 'uncoupled-equal') {
    diagnostics.push(note('v05.shape-underdetermined',
      `With no middle spring and two equal rigs, both swing at ${short(modes[0].naturalFrequencyHz)} Hz, and any mix of the two swings is possible: there is no fixed shape.`, 'springMiddleNPerM'));
  }
  const shares = modeShares(pair, x10, x20);
  const symmetric = pair.state === 'coupled' && m1 === m2 && kA === kB;
  const oneStart = (x10 === 0) !== (x20 === 0);
  const [first, second] = modes;
  // ω2 − ω1, taken from the difference of the squares: two frequencies that agree in every digit still differ by this much.
  const gap = (2 * splitOf(m1, m2, kA, kc, kB).half) / (first.naturalFrequencyRadPerS + second.naturalFrequencyRadPerS);
  if (!(symmetric && oneStart)) notApplicable.handOverTimeS = NO_HAND_OVER;
  const form = symmetric && x10 !== 0 && x20 === 0
    ? { amplitudeM: x10, slowRadPerS: gap / 2, fastRadPerS: (second.naturalFrequencyRadPerS + first.naturalFrequencyRadPerS) / 2 } : undefined;
  if (!form) notApplicable.productForm = NO_PRODUCT_FORM;
  const pure = pair.state === 'coupled'
    ? [(first.shapeRatio as { value: number }).value * x10 + 0, (second.shapeRatio as { value: number }).value * x10 + 0] as const : undefined;
  if (!pure) notApplicable.pureModeX20M = SENTENCES.uncoupled;
  if (!shares) notApplicable.modeShares = diagnostics[0]!.message;
  if (pair.state !== 'coupled') notApplicable.orthogonalityCheck = SENTENCES.uncoupled;
  return {
    status: 'valid', diagnostics,
    data: {
      variant: p.variant, state: pair.state, frequencyEquation: pair.frequencyEquation, modes,
      ...(pair.state === 'coupled' ? { orthogonalityCheck: m1 + m2 * (first.shapeRatio as { value: number }).value * (second.shapeRatio as { value: number }).value + 0 } : {}),
      ...(shares ? { modeShares: shares } : {}),
      ...(symmetric && oneStart ? { handOverTimeS: Math.PI / gap } : {}),
      ...(form ? { productForm: form } : {}),
      ...(pure ? { pureModeX20M: pure } : {}),
      notApplicable,
    },
  };
}

/** The motion at time t after release. */
export function query(run: { readonly input: FreeSnapshot }, tSI: number): Outcome<FreeQuery> {
  const checked = checkSnapshot(run.input);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  if (!Number.isFinite(tSI)) return invalid([note('v05.not-valid', 'Enter a number for time.', 'timeS')]);
  if (tSI < 0 || tSI > TIME_MAX_S) return { status: 'unsupported', diagnostics: [note('v05.time-out-of-range', `Time must be from 0 s to ${TIME_MAX_S} s.`, 'timeS')] };
  const { m1, m2, kA, kc, kB, x10, x20 } = pairOf(checked.value.parametersSI);
  return { status: 'valid', diagnostics: [], data: freeMotionAt(modesOf(m1, m2, kA, kc, kB), x10, x20, tSI) };
}

export const v05Model = Object.freeze({ kind: 'swept', validate, solve, query } as const);

// ── The forced model ──────────────────────────────────────────────────────────────────────────────────────────────

const AT_NATURAL = "This speed is one of the pair's own natural frequencies: with no damping there is no steady swing; it would grow without limit.";
const TOO_FAR = 'So close to a natural frequency the swing would be more than 1 m, outside this model.';
const NO_ALONE = 'There is no machine alone to compare.';

/** The steady motion at one forcing speed. */
export function evaluateForced(rawSI: unknown, solverConfig: Readonly<Record<string, unknown>> = upstreamVersions()): Outcome<ForcedOutput> {
  if (otherSetting(solverConfig)) return { status: 'unsupported', diagnostics: [] };
  if (!isRecord(rawSI) || rawSI.variant !== 'translational') return invalid([note('v05.not-valid', 'Choose translational.', 'variant')]);
  const bad: Diagnostic[] = [];
  checkKeys(bad, rawSI, ['variant', ...FORCED]);
  for (const field of FORCED) checkNumber(bad, rawSI[field], field);
  if (bad.length) return invalid(byCode(bad));
  const p = { ...rawSI } as unknown as ForcedParameters;
  const { mass1Kg: m1, mass2Kg: m2, springLeftNPerM: kA, springMiddleNPerM: kc, springRightNPerM: kB, forceAmplitudeN: f0, forcingRadPerS: w } = p;
  if (kc === 0) return invalid([note('v05.no-absorber-spring', 'With no middle spring this is one mass on its spring: see Forced vibration and resonance.', 'springMiddleNPerM')]);

  const { modes } = modesOf(m1, m2, kA, kc, kB), { amplitudesM } = forcedAmplitudes(p);
  const diagnostics: Diagnostic[] = [], notApplicable: Record<string, string> = {};
  let state: ForcedState = 'steady';
  let amplitudes: Partial<Pick<ForcedOutput, 'amplitude1M' | 'amplitude2M' | 'middleSpringForceAmplitudeN'>> = {};
  if (!amplitudesM) {
    state = 'no-steady-swing';
    diagnostics.push(note('v05.no-steady-swing', AT_NATURAL, 'forcingRadPerS'));
    for (const q of ['amplitude1M', 'amplitude2M', 'middleSpringForceAmplitudeN']) notApplicable[q] = AT_NATURAL;
  } else {
    const [x1, x2] = amplitudesM, fits1 = Math.abs(x1) <= v01.SWING_MAX_M, fits2 = Math.abs(x2) <= v01.SWING_MAX_M;
    if (kB === 0 && x1 === 0) state = 'machine-still';
    amplitudes = { ...(fits1 ? { amplitude1M: x1 } : {}), ...(fits2 ? { amplitude2M: x2 } : {}), ...(fits1 && fits2 ? { middleSpringForceAmplitudeN: kc * (x2 - x1) + 0 } : {}) };
    if (!fits1 || !fits2) {
      diagnostics.push(note('v05.swing-beyond-limit', TOO_FAR, 'forceAmplitudeN', 'forcingRadPerS'));
      if (!fits1) notApplicable.amplitude1M = TOO_FAR;
      if (!fits2) notApplicable.amplitude2M = TOO_FAR;
      notApplicable.middleSpringForceAmplitudeN = TOO_FAR;
    }
  }

  // The machine without the absorber: V03's undamped steady response, which refuses what lies outside its own limits.
  let alone: Partial<Pick<ForcedOutput, 'machineAloneAmplitudeM' | 'machineAloneState'>> = {};
  const single = kB === 0 ? v03.evaluate({ massKg: m1, stiffnessNPerM: kA, dampingNsPerM: 0, forceAmplitudeN: f0, forcingRadPerS: w }) : undefined;
  if (single?.status === 'valid') {
    const found = single.data as v03.SteadyOutput;
    // V03 gives a size and a lag of 0 or half a turn; here the amplitude carries the sign.
    alone = {
      machineAloneState: found.state,
      ...(found.steadyAmplitudeM === undefined ? {} : { machineAloneAmplitudeM: (found.lagRad! > Math.PI / 2 ? -1 : 1) * found.steadyAmplitudeM }),
    };
    if (found.steadyAmplitudeM === undefined) notApplicable.machineAloneAmplitudeM = found.notApplicable.steadyAmplitudeM!;
  } else {
    notApplicable.machineAloneAmplitudeM = NO_ALONE;
  }
  return {
    status: 'valid', diagnostics,
    data: { state, naturalFrequenciesRadPerS: [modes[0].naturalFrequencyRadPerS, modes[1].naturalFrequencyRadPerS], ...amplitudes, ...alone, notApplicable },
  };
}

// ── The absorber ──────────────────────────────────────────────────────────────────────────────────────────────────

const DESIGN = ['machineMassKg', 'machineStiffnessNPerM', 'forceAmplitudeN', 'forcingRadPerS'] as const;
const OUTSIDE_DESIGN = 'The absorber this asks for is outside what the model accepts. Choose another mass, swing or speed.';

/** The spring and mass of an absorber that holds the machine still at one speed, and the two new natural frequencies. */
export function evaluateDesign(rawSI: unknown, solverConfig: Readonly<Record<string, unknown>> = upstreamVersions()): Outcome<DesignOutput> {
  if (otherSetting(solverConfig)) return { status: 'unsupported', diagnostics: [] };
  if (!isRecord(rawSI)) return invalid([note('v05.not-valid', 'Enter a number for each value.')]);
  const chosen = (['absorberMassKg', 'absorberSwingM'] as const).filter((key) => rawSI[key] !== undefined);
  if (chosen.length !== 1) return invalid([note('v05.design-choice', "Give either the absorber's mass or how far it may swing, not both.", 'absorberMassKg', 'absorberSwingM')]);
  const bad: Diagnostic[] = [];
  checkKeys(bad, rawSI, [...DESIGN, ...chosen]);
  for (const field of [...DESIGN, ...chosen]) checkNumber(bad, rawSI[field], field);
  if (!bad.length && rawSI.machineStiffnessNPerM === 0) bad.push(note('v05.out-of-range', "Choose a machine's spring stiffness above zero.", 'machineStiffnessNPerM'));
  if (bad.length) return invalid(byCode(bad));

  const p = rawSI as unknown as DesignParameters;
  const { machineMassKg: m1, machineStiffnessNPerM: k1, forceAmplitudeN: f0, forcingRadPerS: w } = p;
  const k2 = p.absorberSwingM !== undefined ? f0 / p.absorberSwingM : p.absorberMassKg! * w * w;
  const m2 = p.absorberMassKg ?? k2 / (w * w);
  if (k2 > LIMITS.springNPerM[1] || m2 < LIMITS.massKg[0] || m2 > LIMITS.massKg[1]) return invalid([note('v05.out-of-range', OUTSIDE_DESIGN, chosen[0]!)]);

  const notApplicable: Record<string, string> = {}, diagnostics: Diagnostic[] = [];
  const swing = p.absorberSwingM ?? f0 / k2;
  if (swing > v01.SWING_MAX_M) { diagnostics.push(note('v05.swing-beyond-limit', TOO_FAR, 'absorberMassKg')); notApplicable.absorberSwingM = TOO_FAR; }
  const own = v01.naturalFrequency(k1, m1), mu = m2 / m1;
  const { modes } = modesOf(m1, m2, k1, k2, 0);
  const found: [number, number] = [modes[0].naturalFrequencyRadPerS, modes[1].naturalFrequencyRadPerS];
  const tuned = Math.abs(w - own) <= TUNED_BAND * own;
  const closed = (sign: number) => Math.sqrt(1 + mu / 2 + sign * Math.sqrt(mu + (mu * mu) / 4));
  return {
    status: 'valid', diagnostics,
    data: {
      absorberStiffnessNPerM: k2, absorberMassKg: m2, ...(swing > v01.SWING_MAX_M ? {} : { absorberSwingM: swing }), massRatio: mu,
      machineNaturalFrequencyRadPerS: own, newNaturalFrequenciesRadPerS: found,
      newNaturalFrequenciesRevPerMin: [modes[0].revPerMin, modes[1].revPerMin], ratiosToMachine: [found[0] / own, found[1] / own],
      tunedToMachine: tuned, ...(tuned ? { tunedClosedFormRatios: [closed(-1), closed(1)] as const } : {}),
      notApplicable,
    },
  };
}
