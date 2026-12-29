// V03 view: turns the model's SI results into millimetres and degrees for the drawings, rounds them to three significant figures and words
// the sentences of the Experiment. Every vibration quantity comes from model.ts; this file scales, places, rounds and words.
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PRESET, evaluate, firstReachLevel, makeSnapshot, query, responseCurve, solve, steadyMotion } from './model';
import type { ForcedOutput, ForcedParameters, ForcedQuery, SteadyInstant, SteadyOutput } from './model';

export type Case = ForcedParameters;
/** The rig of the Experiment: 2.50 kg on 1000 N/m with the 10 N·s/m damper, pushed by 20 N at 20 rad/s, switched on from rest. */
export const RIG: Case = { ...PRESET };
export const withCase = (patch: Partial<Case>): Case => ({ ...RIG, ...patch });
/** The forcing speeds of the first activity: whole rad/s. */
export const SPEED_MAX = 60;
/** The learner has seen both sides of the top once the speed has passed this. */
export const SWEPT_PAST = 25;
export const LAG_SPEEDS = [10, 20, 40] as const;
export const GUESS_SPEED = 20;
export const HEAVIER_C = 20;
/** Half the height of the displacement axis, in millimetres. */
export const SCALE_MM = 125;
export const FORCE_SCALE_N = 25;
/** The time axis of the second activity: one period of the slowest of its three speeds. */
export const LAG_AXIS_S = (2 * Math.PI) / LAG_SPEEDS[0];
export const START_AXIS_S = 3;
export const RATES = [4, 10, 1] as const;
export type Rate = (typeof RATES)[number];
export const rateText = (r: Rate): string => (r === 1 ? 'Real speed' : `Slowed ${r} times`);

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

/** The model's answers for a case that is known to be valid. They throw otherwise, so a bad constant fails a test and never reaches a learner. */
export function solved(c: Case): ForcedOutput {
  const r = solve(makeSnapshot({ ...c }));
  if (r.status !== 'valid') throw new Error('V03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The inputs of the steady response: the case without its start. */
export const steadyInputs = (c: Case) => ({ massKg: c.massKg, stiffnessNPerM: c.stiffnessNPerM, dampingNsPerM: c.dampingNsPerM, forceAmplitudeN: c.forceAmplitudeN, forcingRadPerS: c.forcingRadPerS });
export function steady(c: Case): SteadyOutput {
  const r = evaluate(steadyInputs(c));
  if (r.status !== 'valid') throw new Error('V03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export function at(c: Case, timeS: number): ForcedQuery {
  const r = query({ input: makeSnapshot({ ...c }) }, timeS);
  if (r.status !== 'valid') throw new Error('V03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export function steadyAt(c: Case, timeS: number): SteadyInstant {
  const r = steadyMotion(steadyInputs(c), timeS);
  if (r.status !== 'valid') throw new Error('V03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

/** The size and lag of the steady swing, for the cases of the Experiment, which all have them. */
export function response(c: Case): { mm: number; lagDeg: number; lagTimeS: number; factor: number } {
  const s = steady(c);
  return { mm: 1000 * s.steadyAmplitudeM!, lagDeg: s.lagDeg!, lagTimeS: s.lagTimeS!, factor: s.magnificationFactor! };
}

/** The response curve of the rig with a damper, against the forcing speed in rad/s. The point at speed 0 is a limit, not a run. */
export function fullCurve(dampingNsPerM: number): { factor: PlotPoint[]; lag: PlotPoint[] } {
  const c = withCase({ dampingNsPerM });
  const r = responseCurve({ massKg: c.massKg, stiffnessNPerM: c.stiffnessNPerM, dampingNsPerM, forceAmplitudeN: c.forceAmplitudeN });
  if (r.status !== 'valid') throw new Error('V03 view: no curve');
  const shown = r.data.points.filter((p) => p.magnification !== null && p.forcingRadPerS <= SPEED_MAX + 1e-9);
  return { factor: shown.map((p) => [p.forcingRadPerS, p.magnification!]), lag: shown.map((p) => [p.forcingRadPerS, p.lagDeg!]) };
}
/** The learner's own points: one for each whole speed visited, with a gap wherever a speed has not been visited. */
export function visitedCurve(visited: ReadonlySet<number>, what: 'factor' | 'lagDeg'): (PlotPoint | null)[] {
  return Array.from({ length: SPEED_MAX + 1 }, (_, w) => (w > 0 && visited.has(w) ? [w, response(withCase({ forcingRadPerS: w }))[what]] : null));
}
export const largestFactor = (visited: ReadonlySet<number>): number => Math.max(0, ...[...visited].filter((w) => w > 0).map((w) => response(withCase({ forcingRadPerS: w })).factor));
export const largestVisited = (visited: ReadonlySet<number>): number => Math.max(0, ...[...visited].filter((w) => w > 0).map((w) => response(withCase({ forcingRadPerS: w })).mm));

/** The steady motion of a case over the axis of the second activity. */
export function lagSamples(c: Case, n = 400): SteadyInstant[] {
  return Array.from({ length: n + 1 }, (_, i) => steadyAt(c, (LAG_AXIS_S * i) / n));
}
/** The time at which the undamped swing leaves the scale; null for a case that stays on it. */
export function leavesScale(c: Case): number | null {
  if (c.dampingNsPerM !== 0) return null;
  const r = firstReachLevel({ ...c }, SCALE_MM / 1000);
  return r.status === 'valid' ? r.data.timeS : null;
}
export const startEnd = (c: Case): number => leavesScale(c) ?? START_AXIS_S;
/** The motion from rest, sampled 200 times to each undamped swing, up to the end of the axis or to where it leaves the scale. */
export function startSamples(c: Case, endS = startEnd(c)): ForcedQuery[] {
  const n = 2000;
  const all = Array.from({ length: n + 1 }, (_, i) => (START_AXIS_S * i) / n).filter((t) => t < endS - 1e-9);
  return [...all, endS].map((t) => at(c, t));
}
export type Key = 'displacement' | 'steadyPart' | 'startPart' | 'force';
export const lineOf = (all: readonly { timeS: number; displacement: number; force: number; steadyPart?: number; startPart?: number }[], key: Key = 'displacement'): PlotPoint[] =>
  all.map((q) => [q.timeS, (key === 'force' ? 1 : 1000) * q[key]!]);

export const ZERO_SPEED = 'No force is acting yet: raise the speed.';
export const AXIS_END = 'The trace has reached the end of the time axis. Press Reset this to start again.';
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** Said once the learner has passed 20 rad/s. The top is named only if 20 rad/s has been tried; otherwise only the speeds tried are compared. */
export function sweepSentence(visited: ReadonlySet<number>): string {
  if (visited.has(RIG.forcingRadPerS)) {
    const top = response(RIG);
    return `The swing is largest near ${RIG.forcingRadPerS} rad/s: ${sig(top.mm)} mm, ${WORD[Math.round(top.factor)]} times what the same force does when it is applied slowly.`;
  }
  const tried = [...visited].filter((w) => w > 0);
  if (tried.length < 2) return '';
  const best = tried.reduce((a, b) => (response(withCase({ forcingRadPerS: b })).mm > response(withCase({ forcingRadPerS: a })).mm ? b : a));
  return `Of the speeds you have tried, ${best} rad/s gives the largest swing: ${sig(response(withCase({ forcingRadPerS: best })).mm)} mm.`;
}
/** Under More in place of what would answer the guess, until the learner has guessed or tried it. */
export const MORE_WAITS = 'What is under More here appears once you have made your guess or tried it yourself.';
export function lagSentence(w: number): string {
  const lag = response(withCase({ forcingRadPerS: w })).lagDeg;
  if (Math.abs(lag - 90) < 1) return 'At the matching speed the mass is a quarter of a cycle behind the force.';
  return lag < 90 ? `The mass moves almost in step with the force, ${fig(lag, 0)}° behind.` : `The mass moves almost opposite to the force, ${fig(lag, 0)}° behind.`;
}
export function settleSentence(): string {
  const s = solved(RIG), time = s.startDiedAwayTimeS!.valueSI!;
  const about = Math.abs(time - 1.5) < 0.1 ? 'a second and a half' : `${sig(time)} s`;
  return `The swing grows for about ${about} and then stays at ${sig(1000 * s.steadyAmplitudeM!)} mm.`;
}
export const growth = (): number => 1000 * solved(withCase({ dampingNsPerM: 0 })).growthPerSecondM!;
export const noDamperSentence = (): string => `With no damper the swing never settles: it grows by ${sig(growth())} mm every second.`;
export function offSentence(c: Case): string {
  const t = leavesScale(c)!;
  return `The swing has gone off the scale and is still growing: ${sig(Math.abs(1000 * at(c, t).displacement))} mm at ${sig(t)} s.`;
}

const way = (x: number) => (x > 0 ? 'right' : 'left');
/** What the stage says to a reader who cannot see it. */
export function sweepText(w: number): string {
  if (w === 0) return 'The block at rest. No force is acting.';
  const r = response(withCase({ forcingRadPerS: w }));
  return `A force of 20 N repeating at ${w} rad/s. The mass swings ${sig(r.mm)} mm each side of rest, ${fig(r.lagDeg, 1)}° behind the force.`;
}
export function instantText(c: Case, q: { timeS: number; force: number; displacement: number; velocity: number }): string {
  const x = 1000 * q.displacement, place = Math.abs(x) < 0.05 ? 'at the centre' : `${sig(Math.abs(x))} mm ${way(x)} of rest`;
  const force = Math.abs(q.force) < 0.05 ? 'No force at this instant' : `Force ${sig(Math.abs(q.force))} N to the ${way(q.force)}`;
  const speed = Math.abs(q.velocity) < 0.0005 ? 'still' : `moving ${way(q.velocity)} at ${sig(Math.abs(q.velocity))} m/s`;
  return `${force}; block ${place}, ${speed}; ${sig(q.timeS)} s; ${c.forcingRadPerS} rad/s.`;
}

export const tableColumns = ['t (s)', 'x (mm)', 'v (m/s)', 'F (N)'] as const;
export const tableRows = (all: readonly { timeS: number; displacement: number; velocity: number; force: number }[]): string[][] =>
  all.map((q) => [fig(q.timeS, 4), fig(1000 * q.displacement, 2), fig(q.velocity, 3), fig(q.force, 2)]);
/** The table of a start from rest: the acceleration and the two parts of the motion as well (SSOT 4). It lists every fifth sample and
 *  the last, as many rows as the table of the second activity: all 2001 make a page that Firefox is very slow to search and read out. */
export const startColumns = ['t (s)', 'x (mm)', 'v (m/s)', 'a (m/s²)', 'F (N)', 'Steady part (mm)', 'Start part (mm)'] as const;
export const startRows = (all: readonly ForcedQuery[]): string[][] => all.filter((_, i) => i % 5 === 0 || i === all.length - 1).map((q) => [fig(q.timeS, 4), fig(1000 * q.displacement, 2), fig(q.velocity, 3), fig(q.acceleration, 2), fig(q.force, 2),
  q.steadyPart === undefined ? '—' : fig(1000 * q.steadyPart, 2), q.startPart === undefined ? '—' : fig(1000 * q.startPart, 2)]);
/** The three speeds of the second activity side by side. */
export const lagColumns = ['ω (rad/s)', 'Swing (mm)', 'Lag (°)', 'Lag (s)'] as const;
export const lagRows = (): string[][] => LAG_SPEEDS.map((w) => { const r = response(withCase({ forcingRadPerS: w })); return [String(w), sig(r.mm), fig(r.lagDeg, 1), fig(r.lagTimeS, 4)]; });

/** A block of a worked example on the rig: watched in its steady motion, or from rest. */
export interface LabCase { readonly of: string; readonly kind: 'steady' | 'start'; readonly parts: readonly (readonly [string, Case])[] }
/** The time axis, the sample points, the scales and when enough has been watched for one such run. */
export function caseRun(c: Case, kind: LabCase['kind']) {
  const limitN = roomForForce(c), stepN = limitN === FORCE_SCALE_N ? 10 : limitN / 2;
  if (kind === 'steady') {
    const period = (2 * Math.PI) / c.forcingRadPerS, samples = Array.from({ length: 401 }, (_, i) => steadyAt(c, (2 * period * i) / 400));
    return { endS: 2 * period, stepS: 0.1, readyS: period, samples, limitMm: roomFor(response(c).mm), limitN, stepN };
  }
  const endS = startEnd(c), died = solved(c).startDiedAwayTimeS, samples = startSamples(c);
  return { endS, stepS: 0.5, readyS: died?.status === 'valid' ? Math.min(endS, died.valueSI) : endS, samples, limitMm: roomFor(1000 * Math.max(...samples.map((q) => Math.abs(q.displacement)))), limitN, stepN };
}
const roomFor = (mm: number) => [20, 40, 80, SCALE_MM, 200, 400].find((limit) => mm <= 0.9 * limit) ?? 400;
const roomForForce = (c: Case) => Math.max(FORCE_SCALE_N, 10 * Math.ceil((1.2 * c.forceAmplitudeN) / 10));
/** What is said once a block of a worked example has been watched. Each number is the model's. */
export function caseSentence(c: Case, kind: LabCase['kind']): string {
  if (kind === 'steady') { const r = response(c); return `This block swings ${sig(r.mm)} mm each side of rest, ${fig(r.lagDeg, 1)}° behind the force.`; }
  const o = solved(c);
  if (o.growthPerSecondM !== undefined) return `With no damper the swing never settles: it grows by ${sig(1000 * o.growthPerSecondM)} mm every second.`;
  if (o.beatPeriodS !== undefined && c.dampingNsPerM === 0) return `With no damper the swing swells and fades every ${sig(o.beatPeriodS)} s, up to ${sig(1000 * o.beatLargestM!)} mm.`;
  return `From rest the swing settles at ${sig(1000 * o.steadyAmplitudeM!)} mm each side; the start has died away after ${sig(o.startDiedAwayTimeS!.valueSI!)} s.`;
}
export const pointColumns = ['ω (rad/s)', 'r', 'MF', 'X (mm)', 'Lag'] as const;
export function pointRow(w: number): string[] {
  const s = steady(withCase({ forcingRadPerS: w })), r = response(withCase({ forcingRadPerS: w }));
  return [String(w), sig(s.frequencyRatio), sig(r.factor), sig(r.mm), `${fig(r.lagDeg, 1)}°`];
}
export const TABLE_SPEEDS = [5, 10, 15, 18, 19, 20, 21, 22, 25, 30, 40, 60] as const;

/** The sentences of More. */
export function peakSentence(): string {
  const s = solved(RIG);
  return `The true peak is at ${sig(s.peakFrequencyRadPerS!)} rad/s, ${fig(1000 * s.peakAmplitudeM!, 1)} mm; the damped frequency of a free swing is ${sig(s.dampedFrequencyRadPerS!)} rad/s.`;
}
export function heavierSentence(): string {
  const s = steady(withCase({ dampingNsPerM: HEAVIER_C }));
  return `With a heavier damper, ${HEAVIER_C} N·s/m, the peak is ${sig(1000 * s.peakAmplitudeM!)} mm at ${sig(s.peakFrequencyRadPerS!)} rad/s.`;
}
export function twiceForceSentence(): string {
  const s = steady(withCase({ forceAmplitudeN: 2 * RIG.forceAmplitudeN }));
  return `With twice the force the swing at 20 rad/s is ${sig(1000 * s.steadyAmplitudeM!)} mm, and the peak is still at ${sig(s.peakFrequencyRadPerS!)} rad/s.`;
}
export function lagTimesSentence(): string {
  const [a, b, c] = LAG_SPEEDS.map((w) => `${sig(response(withCase({ forcingRadPerS: w })).lagTimeS)} s at ${w} rad/s`);
  return `The lag as a time: ${a}, ${b} and ${c}.`;
}
export function diedSentence(): string {
  const s = solved(RIG), share = 1000 * s.steadyAmplitudeM!;
  return `The start has died away (within ${sig(0.05 * share).replace(/\.00$/, '')} mm of the steady swing for good) after ${sig(s.startDiedAwayTimeS!.valueSI!)} s; the quick estimate ln(20)/(ζωn) gives ${sig(s.startDiedAwayShortFormS!)} s; the swing first reaches ${sig(0.95 * share)} mm at ${sig(s.firstReach95S!.valueSI!)} s.`;
}
export function leftSentence(): string {
  const [a, b, c] = [1, 2, 3].map((t) => sig(100 * at(RIG, t).startShareLeft!));
  return `After 1, 2 and 3 s there is ${a} %, ${b} % and ${c} % of the start left.`;
}
export function undampedSentence(): string {
  const free = withCase({ dampingNsPerM: 0 }), [a, b, c] = [0.5, 2, 3].map((t) => sig(Math.abs(1000 * at(free, t).displacement)));
  return `With no damper the block is at ${a} mm after 0.5 s, ${b} mm after 2.0 s and ${c} mm after 3.0 s.`;
}
export function beatSentence(): string {
  const s = solved(withCase({ dampingNsPerM: 0, forcingRadPerS: 18 }));
  return `With no damper at 18 rad/s the swing swells and fades every ${sig(s.beatPeriodS!)} s, up to ${sig(1000 * s.beatLargestM!)} mm, about a steady part of ${sig(1000 * s.steadyAmplitudeM!)} mm.`;
}
