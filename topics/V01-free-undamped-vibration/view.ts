// V01 view: turns the model's SI results into millimetres for the drawings, rounds them to three significant figures and words the
// sentences of the Experiment. Every vibration quantity comes from model.ts; this file scales, places, rounds and words.
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PRESET_TRANSLATIONAL, makeSnapshot, query, sampleIntervals, solve } from './model';
import type { FreeOutput, FreeQuery, TranslationalParameters } from './model';

export type Case = Pick<TranslationalParameters, 'massKg' | 'stiffnessNPerM' | 'x0M' | 'v0MPerS'>;
/** The rig of the Experiment: 2.50 kg on 1000 N/m, held 20 mm to the right of rest. */
export const RIG: Case = { massKg: PRESET_TRANSLATIONAL.massKg, stiffnessNPerM: PRESET_TRANSLATIONAL.stiffnessNPerM, x0M: PRESET_TRANSLATIONAL.x0M, v0MPerS: 0 };
/** The pulls offered, and how far the rig lets the block be dragged, in mm. */
export const PULLS_MM = [10, 20, 30] as const;
export const DRAG_MM = 30;
/** The second start of the plan: pulled 12 mm and pushed outward at 0.32 m/s. */
export const PUSHED: Case = { ...RIG, x0M: 0.012, v0MPerS: 0.32 };
export type WhatIf = 'built' | 'mass' | 'stiffness';
export const WHAT_IFS: readonly (readonly [WhatIf, string])[] = [['built', 'As built'], ['mass', 'Four times the mass'], ['stiffness', 'Four times the stiffness']];
export const whatIfCase = (w: WhatIf): Case => ({ ...RIG, massKg: RIG.massKg * (w === 'mass' ? 4 : 1), stiffnessNPerM: RIG.stiffnessNPerM * (w === 'stiffness' ? 4 : 1) });

/** Three significant figures, with a true minus sign and never "−0". Rounding noise around zero is written as 0. */
export function sig(x: number): string {
  if (!Number.isFinite(x) || Math.abs(x) < 1e-9) return '0';
  const digits = Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9)), s = Math.abs(x).toFixed(digits);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** A rounded number with a true minus sign. */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}

const input = (c: Case): TranslationalParameters => ({ variant: 'translational', ...c });
/** The model's answer for a case that is known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function solved(c: Case): FreeOutput {
  const r = solve(makeSnapshot(input(c)));
  if (r.status !== 'valid') throw new Error('V01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as FreeOutput;
}
/** The motion of a valid case at a time on the axis. */
export function at(c: Case, timeS: number): FreeQuery {
  const r = query({ input: makeSnapshot(input(c)) }, timeS);
  if (r.status !== 'valid') throw new Error('V01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as FreeQuery;
}

/** The time axis holds five swings of the rig as built, for every case (topic SSOT 2.8). */
export const AXIS_S = 5 * solved(RIG).naturalPeriodS;
/** Slow-motion factors: screen time over model time. */
export const RATES = [4, 10, 1] as const;
export type Rate = (typeof RATES)[number];
export const rateText = (r: Rate): string => (r === 1 ? 'Real speed' : `Slowed ${r} times`);

/** The samples of the trace of one case over the whole axis: exact queries at equal steps of time. */
export function samples(c: Case): FreeQuery[] {
  const n = sampleIntervals(AXIS_S, solved(c).naturalPeriodS);
  return Array.from({ length: n + 1 }, (_, i) => at(c, (AXIS_S * i) / n));
}
const point = (q: FreeQuery): PlotPoint => [q.timeS, 1000 * q.displacement];
/** A trace of one case from 0 to a time, for the drawings of the lesson. */
export const curve = (c: Case, endS: number, n = 200): PlotPoint[] => Array.from({ length: n + 1 }, (_, i) => point(at(c, (endS * i) / n)));
/** The line drawn so far: the samples up to the time, then the exact position at that time. */
export function traceUpTo(c: Case, all: readonly FreeQuery[], timeS: number): PlotPoint[] {
  return [...all.filter((q) => q.timeS < timeS).map(point), point(at(c, timeS))];
}
/** The places where the block is furthest right, up to the time, from the model's first peak and period. */
export function peaksUpTo(c: Case, timeS: number): PlotPoint[] {
  const out = solved(c), first = out.firstPeakTimeS.valueSI;
  if (first === null) return [];
  const times: number[] = [];
  for (let k = 0; first + k * out.naturalPeriodS <= timeS + 1e-9; k++) times.push(Math.min(first + k * out.naturalPeriodS, AXIS_S));
  return times.map((t) => point(at(c, t)));
}
/** A case in a few words, for the legend of the plot. */
export function caseName(c: Case): string {
  if (c.v0MPerS !== 0) return 'Pull and push';
  if (c.massKg !== RIG.massKg) return 'Four times the mass';
  if (c.stiffnessNPerM !== RIG.stiffnessNPerM) return 'Four times the stiffness';
  return `Pull ${fig(1000 * c.x0M, 0)} mm`;
}
export const sameCase = (a: Case, b: Case): boolean => a.massKg === b.massKg && a.stiffnessNPerM === b.stiffnessNPerM && a.x0M === b.x0M && a.v0MPerS === b.v0MPerS;
export const massText = (kg: number): string => `${sig(kg)} kg`;
export const stiffnessText = (k: number): string => `${fig(k, 0)} N/m`;

const side = (x: number) => (x > 0 ? 'right' : 'left');
/** Where the block is, for a reader who cannot see the drawing. */
export function stageText(q: FreeQuery): string {
  const x = 1000 * q.displacement, v = q.velocity;
  const where = Math.abs(x) < 0.05 ? 'at its rest position' : `${sig(Math.abs(x))} mm ${side(x)} of rest`;
  // A block with no energy never moves; otherwise a velocity of nearly zero is the instant at which it turns round.
  const moving = Math.abs(v) < 5e-4 ? (q.timeS === 0 ? 'held still' : q.totalEnergyJ === 0 ? 'at rest' : 'at rest for an instant') : `moving ${side(v)} at ${sig(Math.abs(v))} m/s`;
  return `Block ${where}, ${moving}, at ${q.timeS === 0 ? '0' : sig(q.timeS)} s.`;
}
export const pullText = (mm: number): string => (mm === 0 ? 'At the rest position' : `${fig(Math.abs(mm), 0)} mm ${side(mm)} of rest`);
export function plotSummary(c: Case, timeS: number, limitMm: number, before: Case | null, nameOf: (c: Case) => string = caseName): string {
  const out = solved(c);
  const drawn = timeS === 0 ? 'No line is drawn yet.'
    : `The line of this run is drawn up to ${sig(timeS)} s.${timeS >= out.naturalPeriodS && out.amplitude > 0 ? ` The block swings ${sig(1000 * out.amplitude)} mm each way and comes back every ${sig(out.naturalPeriodS)} s.` : ''}`;
  return `Displacement against time, from 0 to ${sig(AXIS_S)} s, on a scale of ${fig(limitMm, 1).replace(/\.0$/, '')} mm each way. ${drawn}${before ? ` The dashed line is the run before: ${nameOf(before)}.` : ''}`;
}

// The sentences of the lab (draft/content.md, block V01-A001 to A003, and topic SSOT 2.6). Each number is the model's.
export const ZERO_PULL = 'The mass was not pulled or pushed, so it stays at rest.';
export const PULL_STOP = 'The pull stops at 30 mm on this rig.';
export const AXIS_END = 'The trace has reached the end of the time axis. Press Reset this to start again.';
/** After one release, or after two with different pulls (sizes in mm, the latest last). */
export function releaseSentence(pullsMm: readonly number[]): string {
  const period = sig(solved(RIG).naturalPeriodS), sizes = [...new Set(pullsMm.map(Math.abs).reverse())];
  return sizes.length > 1 ? `The mass comes back every ${period} s, whether you pull it ${sizes[1]} mm or ${sizes[0]} mm.` : `The mass came back every ${period} s.`;
}
export function whatIfSentence(w: WhatIf): string {
  const built = sig(solved(RIG).naturalPeriodS), now = sig(solved(whatIfCase(w)).naturalPeriodS);
  return w === 'mass' ? `With four times the mass each swing takes twice as long: ${now} s instead of ${built} s.`
    : w === 'stiffness' ? `With a spring four times as stiff each swing takes half as long: ${now} s instead of ${built} s.`
      : `As built, each swing takes ${built} s.`;
}
/** Under More in place of the table and the answers, until the learner has guessed or tried it. */
export const MORE_WAITS = 'The table of the motion, and the other answers to your guess, appear here once you have made your guess or tried it yourself.';
/** The sentence after one watched swing of a block that a solved problem put on the rig. */
export function problemSentence(c: Case): string {
  const out = solved(c);
  return `This block swings ${sig(1000 * out.amplitude)} mm each way and comes back every ${sig(out.naturalPeriodS)} s.`;
}
export const energySentence = (): string => `The energy passes between the spring and the mass, and the two together always make ${sig(solved(RIG).totalEnergyJ)} J.`;
export function pushSentence(): string {
  const out = solved(PUSHED);
  return `Pulled ${fig(1000 * PUSHED.x0M, 0)} mm and pushed outward at ${PUSHED.v0MPerS} m/s, the mass swings ${sig(1000 * out.amplitude)} mm each way, in the same ${sig(out.naturalPeriodS)} s.`;
}
/** Full scale of the energy bars, in J. */
export const ENERGY_SCALE_J = 0.25;
export const energyText = (q: FreeQuery): string => `Spring ${sig(q.springEnergyJ)} J, moving block ${sig(q.motionEnergyJ)} J, together ${sig(q.totalEnergyJ)} J.`;
/** The lines under More, all of the rig as built. */
export function rateOfRigSentence(): string {
  const out = solved(RIG);
  return `ωn = √(k/m) = ${sig(out.naturalFrequencyRadPerS)} rad/s, so fn = ωn/2π = ${sig(out.naturalFrequencyHz)} Hz.`;
}
export function ratiosSentence(): string {
  const period = (massKg: number) => sig(solved({ ...RIG, massKg }).naturalPeriodS);
  return `Twice the mass gives ${period(2 * RIG.massKg)} s and half the mass ${period(RIG.massKg / 2)} s. The time of one swing grows with √(m/k).`;
}
export function sharesSentence(): string {
  const out = solved(RIG);
  return `The block is fastest at the centre, ${sig(out.greatestSpeed)} m/s, which is ωn X. The spring and the block hold equal shares one eighth of a period after release, ${sig(1000 * out.equalShareDisplacement)} mm from the centre, ${sig(out.equalShareEnergyJ)} J each.`;
}
export const tableColumns = ['t (s)', 'x (mm)', 'v (m/s)', 'Spring energy (J)', 'Motion energy (J)', 'Total energy (J)'] as const;
export const tableRows = (all: readonly FreeQuery[]): string[][] => all.map((q) => [fig(q.timeS, 4), fig(1000 * q.displacement, 2), fig(q.velocity, 3), fig(q.springEnergyJ, 4), fig(q.motionEnergyJ, 4), fig(q.totalEnergyJ, 4)]);
