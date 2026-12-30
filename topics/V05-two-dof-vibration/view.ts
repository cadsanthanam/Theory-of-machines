// V05 view: the cases of the three activities, their sentences, and the data the traces and the curve need. Every frequency, shape and swing
// comes from model.ts (and, for one mass alone, from V01's model); this file only picks, converts units, rounds and words.
import { naturalFrequency } from '../V01-free-undamped-vibration/model';
import { PRESET, SENTENCES, evaluateDesign, evaluateForced, freeMotionAt, largestSwingFromRest, makeSnapshot, modesOf, solve, steadyMotionAt } from './model';
import type { DesignOutput, ForcedOutput, ForcedParameters, FreeOutput, FreeQuery, Modes, TranslationalParameters } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

export const signed = (x: number, text: string): string => (x < 0 ? '−' : '') + text;
/** Three significant figures, with a true minus sign. */
export function sig3(x: number): string {
  if (Math.abs(x) < 5e-10) return '0';
  const r = Number(Math.abs(x).toPrecision(3)), digits = Math.max(0, 2 - Math.floor(Math.log10(r)));
  return signed(x, r.toFixed(digits));
}
export const fixed = (x: number, digits: number): string => signed(Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x, Math.abs(x).toFixed(digits));
export const mm = (metres: number): number => metres * 1000;
export function dataOf<T>(r: Outcome<T>): T {
  if (r.status !== 'valid') throw new Error('V05 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
}

export const pairOf = (p: TranslationalParameters): Modes => modesOf(p.mass1Kg, p.mass2Kg, p.springLeftNPerM, p.springMiddleNPerM, p.springRightNPerM);
export const PRESET_PAIR: Modes = pairOf(PRESET);
export const freeOf = (p: TranslationalParameters): FreeOutput => dataOf(solve(makeSnapshot(p)));
export const motionAt = (p: TranslationalParameters, t: number): FreeQuery => freeMotionAt(pairOf(p), p.x10M, p.x20M, t);
export const speeds = (pair: Modes): readonly [number, number] => [pair.modes[0].naturalFrequencyRadPerS, pair.modes[1].naturalFrequencyRadPerS];

export const WEAK_SPRING = 41;
export const TOGETHER: TranslationalParameters = { ...PRESET, x10M: 0.01, x20M: 0.01 };
export const OPPOSITE: TranslationalParameters = { ...PRESET, x10M: 0.01, x20M: -0.01 };
export const pulled = (pullMm: number, weak = false): TranslationalParameters => ({ ...PRESET, springMiddleNPerM: weak ? WEAK_SPRING : PRESET.springMiddleNPerM, x10M: pullMm / 1000, x20M: 0 });

/** Four periods of the lower mode of the preset pair. */
export const AXIS_S = (4 * 2 * Math.PI) / speeds(pairOf(PRESET))[0];
/** One full round trip of the swing with the weak middle spring. */
export const WEAK_AXIS_S = 2 * freeOf(pulled(10, true)).handOverTimeS!;
export const DISPLACEMENT_SCALE_MM = 12.5;
/** Equal steps, 200 for every shortest period on the axis. */
export const intervals = (p: TranslationalParameters, axisS: number): number => 200 * Math.ceil(axisS / ((2 * Math.PI) / speeds(pairOf(p))[1]) - 1e-9);
export function trace(p: TranslationalParameters, axisS = AXIS_S): FreeQuery[] {
  const n = intervals(p, axisS);
  return Array.from({ length: n + 1 }, (_, i) => motionAt(p, (axisS * i) / n));
}

// ── Activity 1 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export type Start = 'together' | 'opposite';
export function startSentence(start: Start): string {
  const [first, second] = pairOf(PRESET).modes;
  return start === 'together'
    ? `Together they swing ${sig3(first.naturalFrequencyHz)} times a second, and the middle spring is never stretched.`
    : `Opposite, with the middle spring working, they swing ${sig3(second.naturalFrequencyHz)} times a second.`;
}
export const bothPlayed = (played: readonly Start[]): boolean => played.includes('together') && played.includes('opposite');
export function singleMassSentences(): string[] {
  const { mass1Kg: m, springLeftNPerM: k, springMiddleNPerM: kc } = PRESET;
  const alone = sig3(naturalFrequency(k, m)), both = sig3(naturalFrequency(k + kc, m));
  return [`One mass alone on its end spring would swing at ${alone} rad/s, and with both its springs at ${both} rad/s.`, `${both} rad/s is not a natural frequency of the pair.`];
}

// ── Activity 2 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const BEFORE_PULL = 'Pull the left mass first.';
/** Under More in place of what would answer the guess, until the learner has guessed or tried it. */
export const MORE_WAITS = 'What is under More here appears once you have made your guess or tried it yourself.';
export function handOverSentence(pullMm: number, weak: boolean): string {
  const time = freeOf(pulled(pullMm, weak)).handOverTimeS!;
  if (!weak) return `The swing passes to the other mass and back: after ${sig3(time)} s the first is still and the second swings the full ${pullMm} mm.`;
  const times = Math.round(time / freeOf(pulled(pullMm)).handOverTimeS!);
  return `With a weak middle spring the hand-over takes ${times === 10 ? 'ten' : times} times as long, ${sig3(time)} s.`;
}
export const released = (playedS: number, weak: boolean): boolean => playedS > freeOf(pulled(10, weak)).handOverTimeS!;
export const sharesSentence = (pullMm: number): string => {
  const [a, b] = freeOf(pulled(pullMm)).modeShares!;
  return `The motion is a mix of the two ways, with shares ${fixed(mm(a), 2)} mm and ${fixed(mm(b), 2)} mm.`;
};
/** The product form of the motion of an equal pair pulled at one mass, from the model; to three figures with no trailing zeros. */
export function productForm(pullMm: number, weak = false): string {
  const form = freeOf(pulled(pullMm, weak)).productForm!, short = (x: number) => String(Number(x.toPrecision(3)));
  return `x₁ = ${short(mm(form.amplitudeM))} cos ${short(form.slowRadPerS)}t cos ${short(form.fastRadPerS)}t mm`;
}
export const VALUE_TIMES_S = [0.05, 0.1, 0.2, 0.5] as const;
export const valueRows = (pullMm: number, weak = false) => VALUE_TIMES_S.map((t) => { const q = motionAt(pulled(pullMm, weak), t); return { t, x1Mm: mm(q.x1), x2Mm: mm(q.x2) }; });

// ── Activity 3 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const SPRINGS = Array.from({ length: 13 }, (_, i) => 1000 + 100 * i);
export const MACHINE: ForcedParameters = { variant: 'translational', mass1Kg: 20, mass2Kg: 4, springLeftNPerM: 8000, springMiddleNPerM: 1000, springRightNPerM: 0, forceAmplitudeN: 40, forcingRadPerS: 20 };
export const CURVE_SCALE_MM = 20;
export const forcedAt = (springNPerM: number, forcingRadPerS = MACHINE.forcingRadPerS): ForcedOutput => dataOf(evaluateForced({ ...MACHINE, springMiddleNPerM: springNPerM, forcingRadPerS }));
export const still = (f: ForcedOutput): boolean => f.state === 'machine-still';
export const direction = (amplitudeM: number): string => (amplitudeM === 0 ? '' : amplitudeM > 0 ? 'in step' : 'opposite');
export function curvePoint(springNPerM: number) {
  const f = forcedAt(springNPerM);
  return { spring: springNPerM, swingMm: mm(Math.abs(f.amplitude1M!)), direction: direction(f.amplitude1M!), absorberMm: mm(Math.abs(f.amplitude2M!)), tuned: still(f) };
}
export function springSentence(springNPerM: number): string {
  const p = curvePoint(springNPerM);
  return p.tuned
    ? `With the ${springNPerM} N/m spring the machine stands still, and the small mass swings ${sig3(p.absorberMm)} mm instead.`
    : `The machine still swings ${sig3(p.swingMm)} mm.`;
}
export const TUNED_SPRING = SPRINGS.find((k) => still(forcedAt(k)))!;
export const absorberExplored = (visited: readonly number[]): boolean => visited.includes(TUNED_SPRING) && visited.some((k) => k < TUNED_SPRING) && visited.some((k) => k > TUNED_SPRING);

export const tunedDesign = (): DesignOutput => dataOf(evaluateDesign({ machineMassKg: MACHINE.mass1Kg, machineStiffnessNPerM: MACHINE.springLeftNPerM, forceAmplitudeN: MACHINE.forceAmplitudeN, forcingRadPerS: MACHINE.forcingRadPerS, absorberMassKg: MACHINE.mass2Kg }));
export const NEARBY_SPEEDS = [19, 21] as const;
export function moreAbsorber(): string[] {
  const d = tunedDesign(), [a, b] = d.newNaturalFrequenciesRadPerS, [ra, rb] = d.newNaturalFrequenciesRevPerMin;
  const near = NEARBY_SPEEDS.map((w) => forcedAt(TUNED_SPRING, w));
  const small = SPRINGS.map((k) => curvePoint(k).absorberMm), same = small.every((x) => Math.abs(x - small[0]!) < 1e-6);
  return [
    ...(same ? [`The small mass swings ${sig3(small[0]!)} mm at every setting here, because the machine is at its own resonance.`] : []),
    `With the ${TUNED_SPRING} N/m spring the two new resonances are at ${sig3(ra)} and ${sig3(rb)} rev/min (${fixed(a, 1)} and ${fixed(b, 1)} rad/s).`,
    ...(forcedAt(TUNED_SPRING).machineAloneState === 'no-steady-swing' ? ['Without the absorber the machine has no steady swing at this speed.'] : []),
    `At ${NEARBY_SPEEDS[0]} and ${NEARBY_SPEEDS[1]} rad/s the tuned machine swings ${near.map((f) => sig3(mm(Math.abs(f.amplitude1M!)))).join(' and ')} mm, against ${near.map((f) => sig3(mm(Math.abs(f.machineAloneAmplitudeM!)))).join(' and ')} mm without the absorber.`,
    `Started from rest with the ${TUNED_SPRING} N/m spring and no damping, the machine is not still: in the first ten forcing periods it swings up to ${sig3(mm(largestSwingFromRest({ ...MACHINE, springMiddleNPerM: TUNED_SPRING })!))} mm. Only the steady part is still.`,
  ];
}
export const stillSentence = SENTENCES.machineStill;
export const endSentence = SENTENCES.endOfAxis;

// ── The values of the drawings of the lesson ─────────────────────────────────────────────────────────────────────────
/** The two parts of mass 1 after a 10 mm pull, at every fiftieth sample. */
export const partRows = (samples: readonly FreeQuery[]): string[][] => samples.filter((_, i) => i % TABLE_EVERY === 0)
  .map((q) => [fixed(q.timeS, 3), fixed(mm(q.x1), 2), fixed(mm(q.modeParts![0][0]), 2), fixed(mm(q.modeParts![1][0]), 2)]);
export const bothRows = (samples: readonly FreeQuery[]): string[][] => samples.filter((_, i) => i % TABLE_EVERY === 0)
  .map((q) => [fixed(q.timeS, 3), fixed(mm(q.x1), 2), fixed(mm(q.x2), 2)]);
export const RESPONSE_COLUMNS = ['Forcing speed (rad/s)', 'Machine swing (mm)'] as const;
/** The tuned machine’s steady swing every 2 rad/s of the plot’s range. */
export const responseRows = (): string[][] => Array.from({ length: (AMPLITUDE_RANGE.to - AMPLITUDE_RANGE.from) / 2 + 1 }, (_, i) => {
  const w = AMPLITUDE_RANGE.from + 2 * i, x1 = forcedAt(TUNED_SPRING, w).amplitude1M;
  return [String(w), x1 === undefined ? 'no steady value' : sig3(mm(Math.abs(x1)))];
});

// ── What the screens draw ────────────────────────────────────────────────────────────────────────────────────────────
/** The trace of one mass up to the time reached: the samples before it and the exact value at it. Empty before anything has moved. */
export function traceUpTo(samples: readonly FreeQuery[], at: FreeQuery, mass: 'x1' | 'x2'): (readonly [number, number])[] {
  if (at.timeS <= 0) return [];
  return [...samples.filter((q) => q.timeS < at.timeS), at].map((q) => [q.timeS, mm(q[mass])] as const);
}
/** The table of a trace shows every fiftieth sample. */
export const TABLE_EVERY = 50;
export const TRACE_COLUMNS = ['t (s)', 'x₁ (mm)', 'x₂ (mm)', 'v₁ (mm/s)', 'v₂ (mm/s)', 'Middle spring stretch (mm)'] as const;
export const traceRows = (samples: readonly FreeQuery[]): string[][] => samples.filter((_, i) => i % TABLE_EVERY === 0)
  .map((q) => [fixed(q.timeS, 3), fixed(mm(q.x1), 2), fixed(mm(q.x2), 2), fixed(mm(q.v1), 1), fixed(mm(q.v2), 1), fixed(mm(q.stretch), 2)]);
export function equationText(): string {
  const pair = pairOf(PRESET), [a, b, c] = pair.frequencyEquation, space = (x: number) => fixed(x, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${space(a)}ω⁴ − ${space(-b)}ω² + ${space(c)} = 0, so ω² = ${space(pair.modes[0].naturalFrequencySquared)} or ${space(pair.modes[1].naturalFrequencySquared)}.`;
}
/** Where the middle spring stays still in the opposite way of swinging, as a fraction of its length from mass 1. */
export const NODE_FRACTION = pairOf(PRESET).modes[1].nodeFraction!;
export const AMPLITUDE_RANGE = { from: 10, to: 32 } as const;
/** The size of the machine's steady swing against the forcing speed, with the tuned absorber: a gap where there is none to draw. */
export function responsePoints(): (readonly [number, number] | null)[] {
  return Array.from({ length: 10 * (AMPLITUDE_RANGE.to - AMPLITUDE_RANGE.from) + 1 }, (_, i) => {
    const w = AMPLITUDE_RANGE.from + i / 10, x1 = forcedAt(TUNED_SPRING, w).amplitude1M;
    return x1 === undefined || Math.abs(mm(x1)) > CURVE_SCALE_MM ? null : [w, Math.abs(mm(x1))] as const;
  });
}
/** The settings the learner has tried, as points of the curve; neighbours are joined. */
export const visitedCurve = (visited: readonly number[]): (readonly [number, number] | null)[] => SPRINGS.map((k) => (visited.includes(k) ? [k, curvePoint(k).swingMm] as const : null));
export const SETTING_COLUMNS = ['Absorber spring (N/m)', 'Machine swing (mm)', 'Direction', 'Small mass swing (mm)'] as const;
export const settingRow = (springNPerM: number): string[] => {
  const p = curvePoint(springNPerM);
  return [String(springNPerM), p.tuned ? '0' : sig3(p.swingMm), p.tuned ? 'still' : p.direction === 'opposite' ? 'opposite to the force' : 'in step with the force', sig3(p.absorberMm)];
};
export const NINE_SETTINGS = [1000, 1200, 1400, 1500, 1600, 1700, 1800, 2000, 2200] as const;
/** The steady motion at a time: both masses move as sin ωt, each with its own size and sign. */
export function steadyAt(springNPerM: number, t: number): { x1Mm: number; x2Mm: number; force: number } {
  const f = forcedAt(springNPerM), m = steadyMotionAt(f.amplitude1M!, f.amplitude2M!, MACHINE.forcingRadPerS, t);
  return { x1Mm: mm(m.x1), x2Mm: mm(m.x2), force: m.forceShare };
}
/** The position in words, for the drawing's text alternative. */
export const placeText = (xMm: number): string => (Math.abs(xMm) < 0.005 ? 'at rest' : `${fixed(Math.abs(xMm), 2)} mm ${xMm > 0 ? 'right' : 'left'}`);

// ── The worked examples on the stage (?case=, SSOT 3.4) ──────────────────────────────────────────────────────────────
export interface LabState { readonly timeS: number; readonly x1Mm: number; readonly x2Mm: number; readonly force?: number | undefined }
export interface LabCase {
  readonly of: string;
  readonly thing: string;
  readonly instruction: string;
  readonly names: readonly [string, string];
  readonly endS: number;
  /** How far the motion has to have run before it is said in words. */
  readonly readyS: number;
  readonly limitMm: number;
  readonly at: (timeS: number) => LabState;
  readonly samples: readonly LabState[];
  readonly says: string;
  readonly drawing: { readonly masses: readonly [string, string]; readonly springs: { readonly left: string; readonly middle: string }; readonly walls: 1; readonly small?: boolean };
  readonly figures: readonly (readonly [string, string])[];
}
export const fig2 = (t: number): string => fixed(t, 2);
const kN = (k: number) => `${sig3(k / 1000)} kN/m`;
/** The givens of worked examples 2 and 4, one object each: what the examples compute from and what the stage draws. */
export const P002_CASE: TranslationalParameters = Object.freeze({ variant: 'translational', mass1Kg: 3, mass2Kg: 1.5, springLeftNPerM: 2400, springMiddleNPerM: 1200, springRightNPerM: 0, x10M: 0.006, x20M: 0 });
export const P004_CASE = Object.freeze({ machineMassKg: 150, machineStiffnessNPerM: 540_000, forceAmplitudeN: 180, forcingRadPerS: 60, absorberSwingM: 0.004 });
/** Worked example 2: mass 1 of its chain is pulled 6 mm, mass 2 is held, and both are let go. */
export function pulledChain(): LabCase {
  const p = P002_CASE;
  const endS = (4 * 2 * Math.PI) / speeds(pairOf(p))[0];
  const at = (timeS: number): LabState => { const q = motionAt(p, timeS); return { timeS, x1Mm: mm(q.x1), x2Mm: mm(q.x2) }; };
  const asked = at(0.05);
  return {
    of: 'worked example 2', thing: 'chain', instruction: 'Press Play to let go of both masses.', names: ['Mass 1', 'Mass 2'], endS, readyS: 0.05, limitMm: 10, at,
    samples: trace(p, endS).map((q) => ({ timeS: q.timeS, x1Mm: mm(q.x1), x2Mm: mm(q.x2) })),
    says: `0.05 s after release mass 1 is ${placeText(asked.x1Mm)} and mass 2 is ${placeText(asked.x2Mm)}.`,
    drawing: { masses: [`${p.mass1Kg} kg`, `${p.mass2Kg} kg`], springs: { left: `${p.springLeftNPerM} N/m`, middle: `${p.springMiddleNPerM} N/m` }, walls: 1 },
    figures: [['Masses m₁, m₂', `${p.mass1Kg} kg, ${p.mass2Kg} kg`], ['Springs k₁, k₂', `${p.springLeftNPerM} N/m, ${p.springMiddleNPerM} N/m`], ['Start x₁, x₂', `${mm(p.x10M)} mm, ${mm(p.x20M)} mm`], ['Natural frequencies', `${speeds(pairOf(p)).map((w) => fixed(w, 1)).join(' and ')} rad/s`]],
  };
}
/** Worked example 4: the machine with the absorber its problem asks for, in the steady swing. */
export function designedAbsorber(): LabCase {
  const { absorberSwingM, ...machine } = P004_CASE;
  const d = dataOf(evaluateDesign({ ...machine, absorberSwingM }));
  const f = dataOf(evaluateForced({ variant: 'translational', mass1Kg: machine.machineMassKg, mass2Kg: d.absorberMassKg, springLeftNPerM: machine.machineStiffnessNPerM, springMiddleNPerM: d.absorberStiffnessNPerM, springRightNPerM: 0, forceAmplitudeN: machine.forceAmplitudeN, forcingRadPerS: machine.forcingRadPerS }));
  const period = (2 * Math.PI) / machine.forcingRadPerS, endS = 4 * period;
  const at = (timeS: number): LabState => { const m = steadyMotionAt(f.amplitude1M!, f.amplitude2M!, machine.forcingRadPerS, timeS); return { timeS, x1Mm: mm(m.x1), x2Mm: mm(m.x2), force: m.forceShare }; };
  return {
    of: 'worked example 4', thing: 'machine and absorber', instruction: 'Press Play to watch the steady swing.', names: ['Machine', 'Small mass'], endS, readyS: period, limitMm: 5, at,
    samples: Array.from({ length: 401 }, (_, i) => at((endS * i) / 400)),
    says: still(f) ? `The machine stands still, and the small mass swings ${sig3(mm(Math.abs(f.amplitude2M!)))} mm instead.` : `The machine still swings ${sig3(mm(Math.abs(f.amplitude1M!)))} mm.`,
    drawing: { masses: [`${machine.machineMassKg} kg`, `${sig3(d.absorberMassKg)} kg`], springs: { left: kN(machine.machineStiffnessNPerM), middle: kN(d.absorberStiffnessNPerM) }, walls: 1, small: true },
    figures: [['Machine m₁, mounts kA', `${machine.machineMassKg} kg, ${kN(machine.machineStiffnessNPerM)}`], ['Absorber m₂, spring k₂', `${sig3(d.absorberMassKg)} kg, ${kN(d.absorberStiffnessNPerM)}`], ['Shaking force F₀', `${machine.forceAmplitudeN} N`], ['Forcing speed ω', `${machine.forcingRadPerS} rad/s`]],
  };
}
