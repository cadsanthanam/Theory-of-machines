// V02 view: turns the model's SI results into millimetres for the drawings, rounds them to three significant figures and words the
// sentences of the Experiment. Every vibration quantity comes from model.ts; this file scales, places, rounds and words.
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PRESET, decrementFromTops, makeSnapshot, query, solve, turningPoint } from './model';
import type { DampedOutput, DampedParameters, DampedQuery, Top, TopsOutput } from './model';

export type Case = DampedParameters;
/** The rig of the Experiment: 2.50 kg on 1000 N/m with the light damper, held 20 mm to the right of rest. */
export const RIG: Case = { ...PRESET };
/** The dampers of the Experiment, in N·s/m. */
export const DAMPERS = { light: 10, critical: 100, heavy: 200 } as const;
export type Damper = keyof typeof DAMPERS;
export const DAMPER_CHOICES: readonly (readonly [Damper, string])[] = [['light', 'Light, 10 N·s/m'], ['critical', 'Critical, 100 N·s/m'], ['heavy', 'Heavy, 200 N·s/m']];
export const MEASURE_C = 16, UNDER_C = 70;
/** The dampers of the table of settling times. */
export const BAND_TABLE_C = [10, 30, 50, 60, 65, 69, 70, 75, 80, 90, 100, 150, 200] as const;
export const PULLS_MM = [10, 20] as const;
export const DRAG_MM = 20;
export const withDamper = (c: number, base: Case = RIG): Case => ({ ...base, dampingNsPerM: c });
export const damperOf = (c: Case): Damper | null => (Object.keys(DAMPERS) as Damper[]).find((d) => DAMPERS[d] === c.dampingNsPerM) ?? null;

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

/** The model's answer for a case that is known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function solved(c: Case): DampedOutput {
  const r = solve(makeSnapshot({ ...c }));
  if (r.status !== 'valid') throw new Error('V02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export function at(c: Case, timeS: number): DampedQuery {
  const r = query({ input: makeSnapshot({ ...c }) }, timeS);
  if (r.status !== 'valid') throw new Error('V02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The seconds the mass needs to stay within the band for good. */
export function bandTime(c: Case): number {
  const band = solved(c).bandTimeS;
  if (band?.status !== 'valid') throw new Error('V02 view: no settling time');
  return band.valueSI;
}
export function measured(first: Top, later: Top, cycles: number): TopsOutput {
  const r = decrementFromTops({ firstTopM: first.displacementM, laterTopM: later.displacementM, cycles });
  if (r.status !== 'valid') throw new Error('V02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

const undampedPeriod = (c: Case) => solved(c).undampedPeriodS;
/** The time axis holds five undamped swings of the rig, the same for every damper (topic SSOT 2.8). */
export const axisOf = (c: Case): number => 5 * undampedPeriod(c);
export const AXIS_S = axisOf(RIG);
/** The displacement scale, in mm each way: the rig's, or one that holds a bigger pull of a solved problem. */
export const limitOf = (c: Case): number => (Math.abs(c.x0M) <= DRAG_MM / 1000 ? 25 : 10 * Math.ceil(120 * Math.abs(c.x0M)));
export const RATES = [4, 10, 1] as const;
export type Rate = (typeof RATES)[number];
export const rateText = (r: Rate): string => (r === 1 ? 'Real speed' : `Slowed ${r} times`);

/** The samples of the trace over the whole axis: exact queries at equal steps of time, 200 to each undamped swing. */
export function samples(c: Case): DampedQuery[] {
  const axis = axisOf(c), n = 200 * Math.ceil(axis / undampedPeriod(c) - 1e-9);
  return Array.from({ length: n + 1 }, (_, i) => at(c, (axis * i) / n));
}
const point = (q: DampedQuery): PlotPoint => [q.timeS, 1000 * q.displacement];
export const curve = (c: Case, endS: number, n = 300): PlotPoint[] => Array.from({ length: n + 1 }, (_, i) => point(at(c, (endS * i) / n)));
export const lineOf = (all: readonly DampedQuery[]): PlotPoint[] => all.map(point);
export function traceUpTo(c: Case, all: readonly DampedQuery[], timeS: number): PlotPoint[] {
  return [...all.filter((q) => q.timeS < timeS).map(point), point(at(c, timeS))];
}
/** The curve through the tops, where the model gives one. */
export const topCurve = (all: readonly DampedQuery[]): (PlotPoint | null)[] => all.map((q) => (q.curveThroughTops === undefined ? null : [q.timeS, 1000 * q.curveThroughTops]));
/** The tops on the positive side that lie on the time axis. */
export const tops = (c: Case): readonly Top[] => (solved(c).tops ?? []).filter((t) => t.timeS <= axisOf(c) + 1e-9);
export const topDots = (c: Case, timeS: number): PlotPoint[] => tops(c).filter((t) => t.timeS <= timeS + 1e-9).map((t) => [t.timeS, 1000 * t.displacementM]);
/** A release is watched when its fourth top has been seen, or when a mass that does not swing has settled. */
export function watchedAfter(c: Case): number {
  const list = tops(c);
  return list.length >= 4 ? list[3]!.timeS : Math.min(axisOf(c), bandTime(c));
}

export const damperName = (c: Case): string => {
  const d = damperOf(c);
  return d ? `${d[0]!.toUpperCase()}${d.slice(1)} damper` : `${c.dampingNsPerM} N·s/m damper`;
};
/** A named damper is followed by its size; any other is called by its size already. */
export const legendName = (c: Case): string => `${damperName(c)}${damperOf(c) ? `, ${c.dampingNsPerM} N·s/m` : ''}${c.x0M === RIG.x0M ? '' : `, ${fig(1000 * c.x0M, 0)} mm`}`;
export const sameCase = (a: Case, b: Case): boolean => a.dampingNsPerM === b.dampingNsPerM && a.x0M === b.x0M && a.v0MPerS === b.v0MPerS && a.massKg === b.massKg && a.stiffnessNPerM === b.stiffnessNPerM;

/** The damper's name inside a sentence: only its first letter is lowered, so that units keep theirs. */
const inSentence = (c: Case) => damperName(c).charAt(0).toLowerCase() + damperName(c).slice(1);
const side = (x: number) => (x > 0 ? 'right' : 'left');
/** Where the block is, for a reader who cannot see the drawing. */
export function stageText(c: Case, q: DampedQuery): string {
  const x = 1000 * q.displacement, v = q.velocity;
  const where = Math.abs(x) < 0.05 ? 'at its rest position' : `${sig(Math.abs(x))} mm ${side(x)} of rest`;
  const moving = Math.abs(v) < 5e-4 ? (q.timeS === 0 ? 'held still' : 'at rest for an instant') : `moving ${side(v)} at ${sig(Math.abs(v))} m/s`;
  return `Block ${where}, ${moving}, at ${q.timeS === 0 ? '0' : sig(q.timeS)} s; ${inSentence(c)}.`;
}
export const pullText = (mm: number): string => (mm === 0 ? 'At the rest position' : `${fig(Math.abs(mm), 0)} mm ${side(mm)} of rest`);
export function plotSummary(c: Case, timeS: number, before: Case | null): string {
  return `Displacement against time, from 0 to ${sig(axisOf(c))} s, on a scale of ${limitOf(c)} mm each way. ${timeS === 0 ? 'No line is drawn yet.' : `The line for the ${inSentence(c)} is drawn up to ${sig(timeS)} s.`}${before ? ` The dashed line is the ${inSentence(before)}.` : ''}`;
}

// The sentences of the lab (draft/content.md, blocks V02-A001 to A003, and topic SSOT 2.6). Each number is the model's.
export const ZERO_PULL = 'The mass was not pulled or pushed, so it stays at rest.';
export const PULL_STOP = 'The pull stops at 20 mm on this rig.';
export const AXIS_END = 'The trace has reached the end of the time axis. Press Reset this to start again.';
export const MARK_TWO = 'Mark two tops.', MARK_SECOND = 'Mark a second top.', MARK_SAME = 'Choose two different tops.';
/** Under More in place of the table and the answers, until the learner has guessed or tried it. */
export const MORE_WAITS = 'The table of the motion, and the other answers to your guess, appear here once you have made your guess or tried it yourself.';
export const topsSentence = (): string => `Each top is ${sig(solved(RIG).nextTopFraction!)} of the one before: just over half.`;
export function damperSentence(d: Damper): string {
  const time = sig(bandTime(withDamper(DAMPERS[d])));
  return d === 'light' ? `With the light damper the mass swings past the centre again and again, and stays within 1 mm of rest only after ${time} s.`
    : d === 'critical' ? `With the critical damper the mass comes back without swinging past the centre, and stays within 1 mm of rest after ${time} s.`
      : `With the heavy damper the mass creeps back, and stays within 1 mm of rest only after ${time} s.`;
}
export function compareSentence(): string {
  const t = (d: Damper) => sig(bandTime(withDamper(DAMPERS[d])));
  return `The critical damper brought the mass back soonest of the three: ${t('critical')} s, against ${t('light')} s and ${t('heavy')} s.`;
}
export function justUnderSentence(): string {
  const c = withDamper(UNDER_C), o = solved(c), past = -1000 * at(c, o.dampedPeriodS! / 2).displacement;
  return `With ${UNDER_C} N·s/m (ζ = ${sig(o.dampingRatio)}) the mass swings ${sig(past)} mm past the centre, less than the 1 mm band, and is within 1 mm of rest from ${sig(bandTime(c))} s, sooner than with the critical damper. Critical damping is the least damping with no swing past the centre.`;
}
/** The sentence after one watched run of a block that a solved problem put on the rig. */
export function problemSentence(c: Case): string {
  const o = solved(c), band = `${fig(1000 * c.bandM, Number.isInteger(Math.round(1e6 * c.bandM) / 1000) ? 0 : 1)} mm`, t = sig(bandTime(c));
  if (c.v0MPerS !== 0) {
    const far = turningPoint(c);
    if (far.status === 'valid' && far.data) return `Thrown toward the centre, the block passes it once, goes ${sig(-1000 * far.data.displacementM)} mm past it, and stays within ${band} of rest for good after ${t} s.`;
  }
  return o.regime === 'under-damped' ? `With this damper each top is ${sig(o.nextTopFraction!)} of the one before, and the block stays within ${band} of rest for good after ${t} s.`
    : `With this damper the block comes back without swinging past the centre, and stays within ${band} of rest for good after ${t} s.`;
}
/** The fall from each top to the next, in mm, for the first four tops. */
export function falls(c: Case): number[] {
  const h = tops(c).slice(0, 4).map((t) => 1000 * t.displacementM);
  return h.slice(1).map((x, i) => h[i]! - x);
}
/** The first four tops of a case, as a sentence; nothing for a mass that was not pulled. */
export function topsListSentence(c: Case): string {
  const h = tops(c).slice(0, 4).map((t) => sig(1000 * t.displacementM));
  return h.length < 4 ? '' : `The tops on the starting side are ${h.slice(0, 3).join(', ')} and ${h[3]} mm.`;
}
export const topText = (c: Case, i: number): string => {
  const t = tops(c)[i]!;
  return `Top ${i + 1} (${sig(1000 * t.displacementM)} mm, ${t.timeS === 0 ? '0' : sig(t.timeS)} s)`;
};
/** What Compare says about two marked tops, numbered from 0. */
export function measureSentence(c: Case, first: number | null, second: number | null): string {
  if (first === null && second === null) return MARK_TWO;
  if (first === null || second === null) return MARK_SECOND;
  if (first === second) return MARK_SAME;
  const [i, j] = first < second ? [first, second] : [second, first], list = tops(c), a = list[i]!, b = list[j]!, r = measured(a, b, j - i);
  return `Tops ${i + 1} and ${j + 1} are ${j - i} ${j - i === 1 ? 'cycle' : 'cycles'} apart: δ = ln(${sig(1000 * a.displacementM)}/${sig(1000 * b.displacementM)})/${j - i} = ${sig(r.logDecrement)}, so the damping ratio is ${sig(r.dampingRatio)}, the model’s value.`;
}
export function shortFormSentence(): string {
  const c = withDamper(MEASURE_C), list = tops(c), r = measured(list[0]!, list[1]!, 1);
  return `δ = ${fig(r.logDecrement, 3)}; ζ = δ/√(4π² + δ²) = ${sig(r.dampingRatio)}; the short form δ/2π gives ${sig(r.zetaShortForm)}, ${sig(r.shortFormErrorPercent)} % high.`;
}
/** The values of a plot of one or more cases at chosen times. */
export const positionTable = (caption: string, named: readonly (readonly [string, Case])[], times: readonly number[]) => ({
  caption, columns: ['t (s)', ...named.map(([name]) => `${name}, x (mm)`)],
  rows: times.map((t) => [fig(t, 3), ...named.map(([, c]) => fig(1000 * at(c, t).displacement, 2))]),
});
export const tableColumns = ['t (s)', 'x (mm)', 'v (m/s)', 'a (m/s²)'] as const;
export const tableRows = (all: readonly DampedQuery[]): string[][] => all.map((q) => [fig(q.timeS, 4), fig(1000 * q.displacement, 2), fig(q.velocity, 3), fig(q.acceleration, 2)]);
export const bandColumns = ['Damper (N·s/m)', 'Damping ratio', 'Within 1 mm from (s)'] as const;
export const bandRows = (): string[][] => BAND_TABLE_C.map((c) => [String(c), sig(solved(withDamper(c)).dampingRatio), sig(bandTime(withDamper(c)))]);
