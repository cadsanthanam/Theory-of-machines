// D04 view: the cases of the three activities, their sentences, the table under the plot and the data the plots need. Every torque, energy
// and delay comes from model.ts; this file only picks, converts units, rounds and words.
import { d04EvenSumOfWaves, d04FourStrokeCylinder, d04Query, d04Run } from './model';
import type { D04Firing, D04Params, D04Run } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

export const degOf = (rad: number): number => (rad * 180) / Math.PI;
export const radOf = (deg: number): number => (deg * Math.PI) / 180;
export const signed = (x: number, text: string): string => (x < 0 ? '−' : '') + text;
/** Four significant figures, with a true minus sign. */
export function fig4(x: number): string {
  if (Math.abs(x) < 5e-10) return '0';
  const r = Number(Math.abs(x).toPrecision(4)), digits = Math.max(0, 3 - Math.floor(Math.log10(r)));
  return signed(x, r.toFixed(digits));
}
export const whole = (x: number): string => signed(x, String(Math.round(Math.abs(x))));
export function dataOf<T>(r: Outcome<T>): T {
  if (r.status !== 'valid') throw new Error('D04 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
}

export const PRESET_WORKS = [-30, -220, 1050, -50] as const;
export const CYCLE_4 = 4 * Math.PI, CYCLE_2 = 2 * Math.PI;
export type Single = D04Params['single'];
export const fourStroke = (works: readonly number[] = PRESET_WORKS): Single => dataOf(d04FourStrokeCylinder(works)).curve;
/** A curve given by its mean and its waves, each [times a cycle, cosine, sine], on a 360° cycle. */
export const waves = (meanTorqueNm: number, terms: readonly (readonly [number, number, number])[]): Single =>
  ({ kind: 'harmonic', cycleSpanRad: CYCLE_2, meanTorqueNm, harmonics: terms.map(([order, cosNm, sinNm]) => ({ order, cosNm, sinNm })) });
/** A curve of waves as it is written: the mean, then each wave with its sign. */
export function wavesText(single: Single): string {
  if (single.kind !== 'harmonic') throw new Error('D04 view: not a curve of waves');
  const wave = (value: number, name: string, order: number) => (value === 0 ? '' : ` ${value < 0 ? '−' : '+'} ${fig4(Math.abs(value)).replace(/\.0+$/, '')} ${name} ${order === 1 ? '' : order}θ`);
  return fig4(single.meanTorqueNm).replace(/\.0+$/, '') + single.harmonics.map((h) => wave(h.cosNm, 'cos', h.order) + wave(h.sinNm, 'sin', h.order)).join('');
}
/** The text of the sum of n evenly spaced cylinders with such a curve. */
export const evenSumText = (single: Single, cylinders: number): string => {
  if (single.kind !== 'harmonic') throw new Error('D04 view: not a curve of waves');
  return wavesText(d04EvenSumOfWaves(single, cylinders));
};
/** The curve of the "other curve" card: 1000 + 400 sin 2θ − 150 cos 4θ. */
export const EVEN_WAVES: Single = waves(1000, [[2, 0, 400], [4, -150, 0]]);

export const params = (cylinders: number, firing: D04Firing = { kind: 'even' }, single: Single = fourStroke(), cycleSpanRad: number = CYCLE_4): D04Params => ({ cycleSpanRad, single, cylinders, firing });
export const delayed = (...delaysDeg: number[]): D04Firing => ({ kind: 'delays', delaysRad: delaysDeg.map(radOf) });
export const ordered = (...order: number[]): D04Firing => ({ kind: 'order', order });
export const runOf = (p: D04Params): D04Run => dataOf(d04Run(p));
export const delaysDeg = (run: D04Run): number[] => run.firingDelaysRad.map((d) => Math.round(degOf(d) * 1e6) / 1e6);
export const swing = (run: D04Run): number => run.energy.fluctuationOfEnergyJ.valueSI!;
export const ratioText = (run: D04Run): string => (run.equalBasis.ratio.status === 'valid' ? fig4(run.equalBasis.ratio.valueSI!) : run.equalBasis.ratio.reason!);
/** The sentences the model gives about how these cylinders fire. */
export const stateSentences = (run: D04Run): string[] => d04Run(run.params).diagnostics.filter((d) => d.code.startsWith('D04.') || d.code.startsWith('D02.')).map((d) => d.message);

export function at(run: D04Run, angleDeg: number) {
  const q = dataOf(d04Query(run, radOf(angleDeg)));
  return { deg: angleDeg, partsNm: q.partsNm, torqueNm: q.torqueNm.valueSI!, energyJ: q.storedEnergyJ.valueSI! };
}
const cycleDeg = (run: D04Run): number => Math.round(degOf(run.cycleSpanRad));
/** The points of the plot over one cycle. */
export function curve(run: D04Run, stepDeg = 2) {
  return Array.from({ length: Math.floor(cycleDeg(run) / stepDeg) + 1 }, (_, i) => at(run, i * stepDeg));
}
/**
 * The table under the plot: every `stepDeg`, and the angles where the stored energy is lowest and highest, so that the largest and
 * smallest energy in the table give the fluctuation of energy.
 */
export function table(run: D04Run, stepDeg = 30) {
  const { energyMin, energyMax } = run.energy;
  const extra = [energyMin, energyMax].flatMap((e) => ('angleRad' in e ? [degOf(e.angleRad)] : []));
  const angles = [...Array.from({ length: cycleDeg(run) / stepDeg }, (_, i) => i * stepDeg), ...extra.filter((a) => Math.abs(a / stepDeg - Math.round(a / stepDeg)) > 1e-6)];
  return angles.sort((a, b) => a - b).map((a) => at(run, a));
}

// ── Activity 1 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export function addSentence(): string {
  const one = runOf(params(1)), two = runOf(params(2));
  return `The work per cycle is now ${whole(two.energy.workPerCycleJ)} J and the mean torque ${fig4(two.energy.meanTorqueNm)} N·m. The swing of energy is ${fig4(swing(two))} J, less than the ${fig4(swing(one))} J of one cylinder. One cylinder doing the same ${whole(two.energy.workPerCycleJ)} J would swing by ${fig4(two.equalBasis.singleFluctuationJ)} J, ${ratioText(two)} times as much.`;
}
export const partsSentence = (run: D04Run, angleDeg: number): string => {
  const p = at(run, angleDeg);
  return `At ${whole(angleDeg)}°: ${p.partsNm.map((x) => (x > 0 ? '+' : '') + fig4(x)).join(' and ')} N·m, sum ${fig4(p.torqueNm)} N·m.`;
};
export const secondAdded = (cylinders: number): boolean => cylinders >= 2;
/** The line under the plots: the parts and their sum at the cursor, or the one torque. */
export const stateAt = (run: D04Run, angleDeg: number): string =>
  run.params.cylinders > 1 ? partsSentence(run, angleDeg) : `At ${whole(angleDeg)}°: the torque on the shaft is ${fig4(at(run, angleDeg).torqueNm)} N·m.`;

// ── Activity 2 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const COUNTS = [3, 4, 6] as const;
export function countSentence(): string {
  const [three, four, six] = COUNTS.map((n) => runOf(params(n))) as [D04Run, D04Run, D04Run];
  const floor = four.smallestTorqueNm > -1e-6 ? 'never falls below zero' : `falls to ${fig4(four.smallestTorqueNm)} N·m`;
  return `Three cylinders swing by ${fig4(swing(three))} J, four by ${fig4(swing(four))} J and six by ${fig4(swing(six))} J. Against one cylinder doing the same work that is ${ratioText(three)}, ${ratioText(four)} and ${ratioText(six)} times smaller. With four the torque ${floor}; with six it stays between ${fig4(six.smallestTorqueNm)} and ${fig4(six.largestTorqueNm)} N·m.`;
}
export const countsTried = (tried: readonly number[]): boolean => COUNTS.every((n) => tried.includes(n));
export function sameOrderSentence(): string {
  const a = curve(runOf(params(4, ordered(1, 3, 4, 2)))), b = curve(runOf(params(4, ordered(1, 2, 4, 3))));
  const same = a.every((p, i) => Math.abs(p.torqueNm - b[i]!.torqueNm) < 1e-6);
  return `Firing orders 1-3-4-2 and 1-2-4-3 give ${same ? 'the same curve' : 'different curves'}.`;
}
export const otherCurve = (cylinders: number): D04Run => runOf(params(cylinders, { kind: 'even' }, EVEN_WAVES, CYCLE_2));

// ── Activity 3 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const spaced = (delayDeg: number): D04Run => runOf(params(2, delayed(0, delayDeg)));
export function spacingSentence(delayDeg: number): string {
  const one = runOf(params(1)), two = spaced(delayDeg);
  const more = swing(two) > swing(one) ? 'more than' : 'less than';
  const turns = delayDeg === 180 ? ' Both working strokes come in the second turn, and the first turn has none.' : '';
  return `The swing is now ${fig4(swing(two))} J, ${more} one cylinder alone (${fig4(swing(one))} J), although the work has doubled.${turns}`;
}

export function description(run: D04Run): string {
  return `Torque on the shaft over one cycle of ${cycleDeg(run)}°, with ${run.params.cylinders} cylinder${run.params.cylinders === 1 ? '' : 's'} at delays ${delaysDeg(run).map((d) => `${whole(d)}°`).join(', ')}. Mean torque ${fig4(run.energy.meanTorqueNm)} N·m; fluctuation of energy ${fig4(swing(run))} J.`;
}
