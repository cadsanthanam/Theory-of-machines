// V05 view: the cases of the three activities, their sentences, and the data the traces and the curve need. Every frequency, shape and swing
// comes from model.ts (and, for one mass alone, from V01's model); this file only picks, converts units, rounds and words.
import { naturalFrequency } from '../V01-free-undamped-vibration/model';
import { PRESET, SENTENCES, evaluateDesign, evaluateForced, freeMotionAt, largestSwingFromRest, makeSnapshot, modesOf, solve } from './model';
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
export function handOverSentence(pullMm: number, weak: boolean): string {
  const time = freeOf(pulled(pullMm, weak)).handOverTimeS!;
  if (!weak) return `The swing passes to the other mass and back: after ${sig3(time)} s the first is still and the second swings the full pull, ${pullMm} mm if you pulled ${pullMm} mm.`;
  const times = Math.round(time / freeOf(pulled(pullMm)).handOverTimeS!);
  return `With a weak middle spring the hand-over takes ${times === 10 ? 'ten' : times} times as long, ${sig3(time)} s.`;
}
export const released = (playedS: number, weak: boolean): boolean => playedS > freeOf(pulled(10, weak)).handOverTimeS!;
export const sharesSentence = (pullMm: number): string => {
  const [a, b] = freeOf(pulled(pullMm)).modeShares!;
  return `The motion is a mix of the two ways, with shares ${fixed(mm(a), 2)} mm and ${fixed(mm(b), 2)} mm.`;
};
/** The product form of the motion of an equal pair pulled at one mass: half the difference and half the sum of the two frequencies. */
export function productForm(pullMm: number, weak = false): string {
  const [w1, w2] = speeds(pairOf(pulled(pullMm, weak)));
  return `x₁ = ${pullMm} cos ${sig3((w2 - w1) / 2)}t cos ${sig3((w1 + w2) / 2)}t mm`;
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
    `The two new resonances are at ${sig3(ra)} and ${sig3(rb)} rev/min (${fixed(a, 1)} and ${fixed(b, 1)} rad/s).`,
    ...(forcedAt(TUNED_SPRING).machineAloneState === 'no-steady-swing' ? ['Without the absorber the machine has no steady swing at this speed.'] : []),
    `At ${NEARBY_SPEEDS[0]} and ${NEARBY_SPEEDS[1]} rad/s the tuned machine swings ${near.map((f) => sig3(mm(Math.abs(f.amplitude1M!)))).join(' and ')} mm, against ${near.map((f) => sig3(mm(Math.abs(f.machineAloneAmplitudeM!)))).join(' and ')} mm without the absorber.`,
    `Started from rest, with no damping, the machine is not still: in the first ten forcing periods it swings up to ${sig3(mm(largestSwingFromRest({ ...MACHINE, springMiddleNPerM: TUNED_SPRING })!))} mm. Only the steady part is still.`,
  ];
}
export const stillSentence = SENTENCES.machineStill;
