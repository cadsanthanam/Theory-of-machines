// D09 view: turns the model's SI results into the units of the page, the geometry of the drawings and curves as plain data and the
// sentences of the Experiment. Every force, couple and balance state comes from model.ts, and the side view takes its pose from the D01
// owner's query; this file scales, places, rounds and words. No React and no SVG.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { d01ForcesAt } from '../D01-slider-crank-forces-torque/model';
import { PRESET, SHORT_FORM_POOR_SHARE, query, snapshotOf, solve } from './model';
import type { Cylinder, Order, Params, QueryData, RunData } from './model';

export type Point = readonly [number, number];
const TURN_DEG = 360;

// ---- Numbers ---------------------------------------------------------------------------------------------------------------------

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/**
 * `digits` significant figures without a power of ten: 114.357 prints 114, 5995.8 prints 6000. What is zero up to rounding prints 0,
 * and what is a whole number up to rounding (a couple of 32 N·m) prints without decimals.
 */
export function sig(x: number, digits = 3): string {
  if (Math.abs(x) < 1e-9) return '0';
  if (Math.abs(x - Math.round(x)) < 1e-9 && String(Math.abs(Math.round(x))).length <= digits) return fig(Math.round(x), 0);
  const rounded = Number(x.toPrecision(digits)), decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(rounded))));
  return fig(rounded, decimals);
}
/** A value of a table of cosines and sines: at most `decimals` places, without trailing zeros. */
export function trimmed(x: number, decimals = 3): string {
  const n = Number(x.toFixed(decimals));
  return n === 0 ? '0' : (n < 0 ? '−' : '') + String(Math.abs(n));
}
export const mm = (m: number): number => m * 1000;
export const degrees = (rad: number): number => rad / DEG;
export const radians = (deg: number): number => deg * DEG;
export const rpmOf = (radPerS: number): number => radPerS / RPM;
export const speedOf = (revPerMin: number): number => revPerMin * RPM;
/** An angle brought into 0 up to, but not including, 360, with rounding noise at the seam written as 0. */
export function wrapDeg(deg: number): number {
  const rest = ((deg % TURN_DEG) + TURN_DEG) % TURN_DEG;
  return Math.abs(rest - TURN_DEG) < 1e-9 || Math.abs(rest) < 1e-9 ? 0 : rest;
}
/** The number inside a model quantity that may be withheld. Throws when it is, so that a bad constant fails a test. */
export function numberOf(value: unknown): number {
  if (typeof value !== 'number') throw new Error('D09 view: the model gives no number here');
  return value;
}

/** Each case object is solved once: a turning drawing asks about the same case at every frame, and a solve searches a whole turn. */
const runs = new WeakMap<Params, ReturnType<typeof solve>>();
function resultOf(params: Params): ReturnType<typeof solve> {
  let r = runs.get(params);
  if (!r) { r = solve(snapshotOf(params)); runs.set(params, r); }
  return r;
}
/** The model's data for a case that is known to be valid. */
export function solved(params: Params): RunData {
  const r = resultOf(params);
  if (r.status !== 'valid' || !r.data) throw new Error('D09 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** A query function for one valid case, so that a curve of 361 angles does not solve the case 361 times. */
export function queryOf(params: Params): (thetaRad: number) => QueryData {
  const run = { runId: '', input: snapshotOf(params), result: resultOf(params) };
  return (thetaRad) => {
    const r = query(run, thetaRad);
    if (r.status !== 'valid' || !r.data) throw new Error('D09 view: ' + (r.diagnostics[0]?.message ?? r.status));
    return r.data;
  };
}
/** The model's answer at one crank angle of a valid case. */
export const at = (params: Params, thetaRad: number): QueryData => queryOf(params)(thetaRad);

// ---- The Experiment: what is fixed, and the cases on screen ----------------------------------------------------------------------

/** Scales, rates and choices of the three activities (SSOT 2.8, 3.3 and 4). */
export const EXPERIMENT = {
  /** One turn of the drawing on screen, at every speed. */
  displayTurnSeconds: 6,
  /** 10 drawing units stand for this force on the frame. */
  forceScale: { units: 10, newtons: 50 },
  /** The fixed force axis of the first two activities, either way, in N. A case opened from a problem may need more. */
  axisN: 450,
  axisStepN: 50,
  cursorStepDeg: 1,
  cursorShiftDeg: 10,
  /** The angles the cursor must visit to count the first activity as explored without Play. */
  exploreAnglesDeg: [0, 180, 90],
  shares: [0, 0.5, 2 / 3, 1],
  sharesToExplore: 3,
  /** The engines of the third activity: number of cylinders and crank angles in degrees. */
  engines: { 2: [0, 180], 3: [0, 120, 240], 4: [0, 180, 180, 0], 6: [0, 240, 120, 120, 240, 0] },
  enginesToExplore: 3,
  pitchM: 0.1,
  /** 10 drawing units stand for one cylinder's unit arrow, and for this arm in the z-weighted arrows. */
  phasorScale: { units: 10, cylinders: 1 },
  armScale: { units: 10, mm: 100 },
  /** The closed marker shows when the gap left on an arrow diagram is shorter than this. */
  closedBelowUnits: 0.05,
  tableStepDeg: 30,
  curveStepDeg: 1,
} as const;
export const FORCE_SCALE_TEXT = `${EXPERIMENT.forceScale.units} units = ${EXPERIMENT.forceScale.newtons} N`;
export const PHASOR_SCALE_TEXT = `${EXPERIMENT.phasorScale.units} units = ${EXPERIMENT.phasorScale.cylinders} cylinder`;
export const ARM_SCALE_TEXT = `${EXPERIMENT.armScale.units} units = ${EXPERIMENT.armScale.mm} mm`;
export type EngineSize = keyof typeof EXPERIMENT.engines;
export const ORDER_NAMES: Readonly<Record<Order, string>> = { '1': 'Once a turn', '2': 'Twice a turn' };
/** How each share is written on its button. */
export const SHARE_LABELS: readonly string[] = ['0', '½', '⅔', '1'];

/** The one-cylinder engine of the topic. */
export const presetCase = (): Params => PRESET;
/** The second activity: the same engine with a counterweight of this share. At share 0 the model still reports what is left. */
export const shareCase = (share: number): Params => ({ ...PRESET, counterweight: { share } });
/** Cylinders in a row, equally spaced about the middle of the engine, with cranks at these angles. */
export const rowOfCylinders = (cranksDeg: readonly number[], pitchM: number): Cylinder[] =>
  cranksDeg.map((deg, i) => ({ crankAngleRad: radians(deg), axialM: (i - (cranksDeg.length - 1) / 2) * pitchM }));
/** The third activity: an engine of the preset cylinder. */
export const engineCase = (size: EngineSize): Params => ({ ...PRESET, cylinders: rowOfCylinders(EXPERIMENT.engines[size], EXPERIMENT.pitchM) });

/** The angle the arrow keys move to: 1 degree a press, 10 with Shift, held between 0 and 360. */
export const nudged = (angleDeg: number, direction: 1 | -1, shift: boolean): number =>
  Math.min(TURN_DEG, Math.max(0, angleDeg + direction * (shift ? EXPERIMENT.cursorShiftDeg : EXPERIMENT.cursorStepDeg)));
/** The crank angle of the drawing after `seconds` of play: from the clock, never added up frame by frame. */
export const playAngleRad = (seconds: number): number => radians(wrapDeg((TURN_DEG * seconds) / EXPERIMENT.displayTurnSeconds));
export const slowedBadge = (radPerS: number): string => `Shown slowed: the real engine turns at ${fig(rpmOf(radPerS), 0)} rev/min.`;

/** The force axis that holds a case: the fixed one of the activities, or the next step of 50 N that holds the largest force. */
export function axisLimitN(params: Params): number {
  const run = solved(params), largest = Math.max(run.exactLargestForce.value, run.exactLeftLargest?.across.value ?? 0);
  return Math.max(EXPERIMENT.axisN, Math.ceil(largest / EXPERIMENT.axisStepN - 1e-9) * EXPERIMENT.axisStepN);
}

// ---- Words for quantities --------------------------------------------------------------------------------------------------------

/** Three figures, and four from 1000 N, so that such a force is printed to the newton as the problems print it. */
const newtonDigits = (newtons: number): number => (Math.abs(newtons) >= 1000 ? 4 : 3);
export const forceText = (newtons: number): string => `${sig(newtons, newtonDigits(newtons))} N`;
/** The small force left when the first two orders cancel: two figures below 1 N, as the screens print it (0.29 N). */
export const leftOverText = (newtons: number): string => `${sig(newtons, Math.abs(newtons) < 1 ? 2 : newtonDigits(newtons))} N`;
export const coupleText = (newtonMetres: number): string => `${sig(newtonMetres)} N·m`;
/** A force along the stroke as a size with its direction in words; `it` once "the shaft" has been said. */
function alongText(newtons: number, it = false): string {
  if (Math.abs(newtons) < 1e-9) return '0 N';
  return `${forceText(Math.abs(newtons))} ${newtons > 0 ? 'away from' : 'toward'} ${it ? 'it' : 'the shaft'}`;
}
const acrossText = (newtons: number): string => (Math.abs(newtons) < 1e-9 ? '0 N' : `${forceText(Math.abs(newtons))} ${newtons > 0 ? 'upward' : 'downward'}`);
export const listed = (parts: readonly string[]): string => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);

// ---- Sentences -------------------------------------------------------------------------------------------------------------------

export const STATE_SENTENCES = {
  noMass: 'There is no piston mass to speed up and slow down, so nothing shakes the engine, whatever its cranks.',
  atRest: 'At rest the piston is not speeding up or slowing down, so it does not shake the engine. Run the engine to see the shake.',
  orderBalanced: {
    '1': 'The once-a-turn forces cancel, and so do their couples: the primary is fully balanced.',
    '2': 'The twice-a-turn forces cancel, and so do their couples: the secondary is fully balanced.',
  },
} as const;

/** The sentences of the balance, motion and half-counterweight states of SSOT 2.6, for this case. */
export function stateSentences(params: Params): string[] {
  const run = solved(params);
  if (run.motionState === 'no-reciprocating-mass') return [STATE_SENTENCES.noMass];
  if (run.motionState === 'at-rest') return [STATE_SENTENCES.atRest];
  if (params.cylinders.length === 1) {
    return params.counterweight?.share === 0.5
      ? [`The once-a-turn shake is now ${forceText(run.primaryLeftLargest!.any)} in every direction: half of it has moved across the stroke.`]
      : [];
  }
  if (run.balanceState === 'primary-and-secondary-balanced') {
    return [`The once-a-turn and twice-a-turn forces and couples all cancel. The exact force left is ${leftOverText(run.exactLargestForce.value)}, from the much smaller higher parts.`];
  }
  return (['1', '2'] as const).flatMap((order) => {
    const state = run.orderState[order], name = order === '1' ? 'once-a-turn' : 'twice-a-turn';
    const force = order === '1' ? run.primaryForce : run.secondaryForce, couple = order === '1' ? run.primaryCouple : run.secondaryCouple;
    if (state === 'fully-balanced') return [STATE_SENTENCES.orderBalanced[order]];
    if (state === 'force-balanced-only') return [`The ${name} forces cancel, but they are at different places along the shaft, so they rock the engine end to end with a couple of ${coupleText(couple)}.`];
    if (state === 'couple-balanced-only') return [`The ${name} parts add to a force of ${forceText(force)}, but they leave no couple about the middle of the engine.`];
    return [];
  });
}

/** Activity 1, after Play. */
export function twoWavesSentence(params: Params = presetCase()): string {
  const run = solved(params);
  return `Once a turn plus twice a turn comes within ${fig(run.shortFormLargestError.forceN, 0)} N of the true force, out of ${forceText(run.exactLargestForce.value)}.`;
}
/** Activity 1, at the cursor. */
export function cursorSentence(params: Params, thetaDeg: number): string {
  const c = at(params, radians(thetaDeg)).cylinders[0]!;
  return `At ${fig(thetaDeg, 0)}° the true force is ${alongText(c.exactForce)}; the primary is ${alongText(c.primary)} and the secondary ${alongText(c.secondary, true)}.`;
}
/** Activity 1, "More": the exact parts and the two amplitudes of the short form. */
export function harmonicsSentence(params: Params = presetCase()): string {
  const run = solved(params), h = run.exactHarmonics;
  if (!h) throw new Error('D09 view: the exact parts are not known for this case');
  return `The parts of the exact force: once a turn ${forceText(h.h1)}, twice a turn ${forceText(h.h2)}, four times a turn ${forceText(Math.abs(h.h4))}, six times a turn about ${sig(Math.abs(h.h6), 1)} N. The short form uses P = ${forceText(run.primaryAmplitude)} and S = ${forceText(run.secondaryAmplitude)}.`;
}

/** Activity 2: what the chosen share leaves. */
export function shareSentence(params: Params): string {
  const run = solved(params), share = params.counterweight?.share;
  if (share === undefined || !run.primaryLeftLargest || !run.exactLeftLargest) throw new Error('D09 view: no counterweight');
  if (run.motionState !== 'running') return stateSentences(params)[0]!;
  const left = run.primaryLeftLargest, along = run.exactLeftLargest.along.value;
  if (share === 0) return `The shake is all along the stroke, up to ${forceText(along)}.`;
  if (share === 0.5) return `${stateSentences(params)[0]} The twice-a-turn part, ${forceText(run.secondaryAmplitude)}, is untouched, so along the stroke the force still reaches ${forceText(along)}.`;
  if (share === 1) return `No once-a-turn shake along the stroke, but ${forceText(left.across)} across it. Along the stroke ${forceText(along)}, mostly twice a turn, is left.`;
  return `Once a turn: ${forceText(left.along)} along the stroke and ${forceText(left.across)} across it.`;
}
/** Activity 2, "More" at share ½. */
export function halfShareNote(params: Params = shareCase(0.5)): string {
  return `At share ½ the once-a-turn force left is a pull of ${forceText(solved(params).primaryLeftLargest!.any)} at every angle that turns the opposite way to the crank.`;
}

/** The lowest order of the exact force that does not cancel, as a word: what is left when the first two orders cancel. */
function lowestOrderLeft(run: RunData): string {
  const order = run.exactOrderAmplitudes?.find((o) => o.forceN > 1e-9 * run.primaryAmplitude)?.order;
  return order === 4 ? 'four' : order === 6 ? 'six' : order === 8 ? 'eight' : 'many';
}
/** Activity 3: what is left of the chosen engine. */
export function engineSentence(params: Params): string {
  const run = solved(params);
  if (run.motionState !== 'running') return stateSentences(params)[0]!;
  const f1 = run.primaryForceBalanced, c1 = run.primaryCoupleBalanced, f2 = run.secondaryForceBalanced, c2 = run.secondaryCoupleBalanced;
  if (f1 && c1 && f2 && c2) return `The once-a-turn and twice-a-turn forces and couples all cancel. What is left, ${leftOverText(run.exactLargestForce.value)}, comes from a small part that repeats ${lowestOrderLeft(run)} times a turn.`;
  if (f1 && c1 && !f2 && c2) return `The once-a-turn forces and couples cancel. ${forceText(run.secondaryForce)} twice a turn is left.`;
  if (f1 && !c1 && f2 && !c2) return `Both forces cancel. The couples do not: ${coupleText(run.primaryCouple)} once a turn and ${coupleText(run.secondaryCouple)} twice a turn.`;
  if (f1 && !c1 && !f2 && c2) return `The once-a-turn forces cancel but rock the engine with ${coupleText(run.primaryCouple)}. Twice a turn, ${forceText(run.secondaryForce)} is left.`;
  return stateSentences(params).join(' ');
}

/** Where the cranks of an engine are, with nothing about what it does: all a case says of its drawing before the action. */
export function cranksAlternative(params: Params, thetaRad: number): string {
  const q = at(params, thetaRad), cranks = listed(q.cylinders.map((c) => `${fig(wrapDeg(degrees(c.crankAngleRad)), 0)}°`));
  return `Crank 1 at ${fig(degrees(thetaRad), 0)}°. Seen from above, the cranks of cylinders 1 to ${q.cylinders.length} are at ${cranks}.`;
}
/** A one-cylinder case before the action: where the crank is and what turns with it, with no force. */
export function crankAlternative(thetaRad: number): string {
  return `Crank at ${fig(degrees(thetaRad), 0)}°, with the counterweight opposite it.`;
}
/** A one-cylinder case in the lab: its arrow along the stroke is the whole force, and `example` says the problem works out the other. */
export function alongPartsSentence(params: Params, thetaRad: number, example: boolean): string {
  const left = at(params, thetaRad).counterweightLeft!;
  const said = (newtons: number) => (Math.abs(newtons) < 1e-9 ? '0 N' : alongText(newtons));
  return `The arrow along the stroke is the whole force, ${said(left.alongExact)}. Its once-a-turn part alone${example ? ', which worked example 1 works out,' : ''} is ${said(left.alongPrimary)}.`;
}
/** The text alternative of the machine drawing at a crank angle. */
export function textAlternative(params: Params, thetaRad: number): string {
  const q = at(params, thetaRad), turned = `Crank at ${fig(degrees(thetaRad), 0)}°.`;
  const left = q.counterweightLeft, along = left ? left.alongExact : q.engine.exactForce;
  if (params.cylinders.length === 1) {
    const pushed = [...(Math.abs(along) < 1e-9 ? [] : [alongText(along)]), ...(left && Math.abs(left.across) >= 1e-9 ? [acrossText(left.across)] : [])];
    return `${turned} ${pushed.length ? `The engine is pushed ${listed(pushed)}.` : 'Nothing pushes the engine.'}`;
  }
  const pushed = Math.abs(along) < 1e-9 ? 'The forces along the cylinders cancel.' : `The engine is pushed ${alongText(along)}.`;
  const rocked = Math.abs(q.engine.exactCouple) < 1e-9 ? 'No couple rocks it.' : `A couple of ${coupleText(Math.abs(q.engine.exactCouple))} rocks it end to end.`;
  return `${cranksAlternative(params, thetaRad)} ${pushed} ${rocked}`;
}

// ---- Curves against crank angle, as data -----------------------------------------------------------------------------------------

export type CurveStyle = 'solid' | 'dashed' | 'dashed-long' | 'dotted' | 'faint';
export interface Curve {
  readonly id: string;
  readonly label: string;
  readonly style: CurveStyle;
  readonly values: readonly number[];
}
export interface CurvePlot {
  readonly title: string;
  readonly xLabel: string;
  readonly yLabel: string;
  /** The vertical axis runs from −limitN to +limitN. */
  readonly limitN: number;
  readonly angleDeg: readonly number[];
  readonly curves: readonly Curve[];
  /** The figure in words; the table of the same case gives its numbers. */
  readonly textAlternative: string;
}
const X_LABEL = 'Crank angle (°)';
const stepped = (step: number, last: number): number[] => Array.from({ length: Math.round(last / step) + 1 }, (_, i) => i * step);
const sampled = (params: Params, anglesDeg: readonly number[]): QueryData[] => {
  const ask = queryOf(params);
  return anglesDeg.map((deg) => ask(radians(deg)));
};

/** Activity 1: the exact force, its once-a-turn and twice-a-turn parts and their sum, one cylinder. */
export function forceCurves(params: Params = presetCase()): CurvePlot {
  const run = solved(params), angleDeg = stepped(EXPERIMENT.curveStepDeg, TURN_DEG), rows = sampled(params, angleDeg).map((q) => q.cylinders[0]!);
  const quarter = at(params, Math.PI / 2).cylinders[0]!;
  return {
    title: 'Force on the frame along the stroke', xLabel: X_LABEL, yLabel: 'Force (N), positive away from the shaft', limitN: axisLimitN(params), angleDeg,
    curves: [
      { id: 'exact', label: 'exact', style: 'solid', values: rows.map((c) => c.exactForce) },
      { id: 'primary', label: 'once a turn', style: 'dashed', values: rows.map((c) => c.primary) },
      { id: 'secondary', label: 'twice a turn, approximate', style: 'dashed-long', values: rows.map((c) => c.secondary) },
      { id: 'sum', label: 'sum, approximate', style: 'dotted', values: rows.map((c) => c.shortForm) },
    ],
    textAlternative: `A wave that repeats once a turn, ${forceText(run.primaryAmplitude)} high, and a smaller wave that repeats twice a turn, ${forceText(run.secondaryAmplitude)} high. Their sum lies ${run.shortFormLargestError.forceN <= SHORT_FORM_POOR_SHARE * run.primaryAmplitude ? 'almost on top of' : 'near'} the exact force. At a quarter turn the exact force is ${forceText(quarter.exactForce)} and the sum is ${forceText(quarter.shortForm)}.`,
  };
}
/** Activity 1, "More": the exact force less the short form. */
export function gapCurve(params: Params = presetCase()): CurvePlot {
  const run = solved(params), angleDeg = stepped(EXPERIMENT.curveStepDeg, TURN_DEG), rows = sampled(params, angleDeg).map((q) => q.cylinders[0]!);
  const worst = run.shortFormLargestError.forceN;
  return {
    title: 'What the short form misses', xLabel: X_LABEL, yLabel: 'Exact minus short form (N)', limitN: Math.max(1, Math.ceil(worst)), angleDeg,
    curves: [{ id: 'gap', label: 'exact minus sum', style: 'solid', values: rows.map((c) => c.shortFormMiss.forceN) }],
    textAlternative: `The gap between the exact force and the short form over one turn. It is at most ${forceText(worst)}.`,
  };
}
/** Activity 2: the force left along and across the stroke, with the force with no counterweight faint behind. */
export function counterweightCurves(params: Params): CurvePlot {
  const run = solved(params), share = params.counterweight?.share;
  if (share === undefined || !run.exactLeftLargest) throw new Error('D09 view: no counterweight');
  const angleDeg = stepped(EXPERIMENT.curveStepDeg, TURN_DEG), rows = sampled(params, angleDeg);
  const without = run.exactLargestForce.value, { along, across } = run.exactLeftLargest;
  const said = share === 0
    ? `Along the stroke the force reaches ${forceText(along.value)}. Across the stroke there is none.`
    : `Along the stroke the force left reaches ${forceText(along.value)}; across it, ${forceText(across.value)}. With no counterweight, shown faint, it reached ${forceText(without)} along the stroke and nothing across it.`;
  return {
    title: 'Force left along and across the stroke', xLabel: X_LABEL, yLabel: 'Force (N), positive away from the shaft or upward', limitN: axisLimitN(params), angleDeg,
    curves: [
      { id: 'along', label: 'along the stroke', style: 'solid', values: rows.map((q) => q.counterweightLeft!.alongExact) },
      { id: 'across', label: 'across the stroke', style: 'dashed', values: rows.map((q) => q.counterweightLeft!.across) },
      ...(share === 0 ? [] : [{ id: 'along-without', label: 'along the stroke, no counterweight', style: 'faint' as const, values: rows.map((q) => q.cylinders[0]!.exactForce) }]),
    ],
    textAlternative: said,
  };
}

export interface Table {
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
}
/** The accessible form of the first plot: every 30° over half a turn; the second half mirrors the first. */
export function forceTable(params: Params = presetCase()): Table {
  const anglesDeg = stepped(EXPERIMENT.tableStepDeg, TURN_DEG / 2);
  return {
    head: ['Crank angle', 'Exact (N)', 'Once a turn (N)', 'Twice a turn (N)', 'Sum (N)'],
    rows: sampled(params, anglesDeg).map((q, i) => {
      const c = q.cylinders[0]!;
      return [`${anglesDeg[i]}°`, sig(c.exactForce), sig(c.primary), sig(c.secondary), sig(c.shortForm)];
    }),
  };
}
/** The accessible form of the second plot: every 30° over a whole turn, because the force across the stroke changes sign. */
export function counterweightTable(params: Params): Table {
  const anglesDeg = stepped(EXPERIMENT.tableStepDeg, TURN_DEG);
  return {
    head: ['Crank angle', 'Along the stroke (N)', 'Across the stroke (N)'],
    rows: sampled(params, anglesDeg).map((q, i) => [`${anglesDeg[i]}°`, sig(q.counterweightLeft!.alongExact), sig(q.counterweightLeft!.across)]),
  };
}
/** Activity 2, "More": what is left of each part for the four shares. Only the first two columns change. */
export function residualTable(params: Params = presetCase()): Table {
  return {
    head: ['Share', 'Once a turn, along (N)', 'Once a turn, across (N)', 'Twice a turn, exact part (N)', 'Four times (N)', 'Six times (N)'],
    rows: EXPERIMENT.shares.map((share, i) => {
      const run = solved({ ...params, counterweight: { share } }), h = run.exactHarmonics!, left = run.primaryLeftLargest!;
      return [SHARE_LABELS[i]!, sig(left.along), sig(left.across), sig(h.h2), sig(Math.abs(h.h4)), sig(Math.abs(h.h6), 1)];
    }),
  };
}

// ---- Engines: arrows, amplitudes and tables --------------------------------------------------------------------------------------

/** One cylinder's arrow for an order: its unit components at k α and the same times its arm in mm. */
export interface Term {
  readonly number: number;
  readonly angleDeg: number;
  readonly zMm: number;
  readonly cos: number;
  readonly sin: number;
  readonly zCos: number;
  readonly zSin: number;
}
export function terms(params: Params, order: Order): Term[] {
  return params.cylinders.map((c, i) => {
    const angle = Number(order) * c.crankAngleRad, cos = Math.cos(angle), sin = Math.sin(angle), zMm = mm(c.axialM ?? 0);
    return { number: i + 1, angleDeg: wrapDeg(degrees(angle)), zMm, cos, sin, zCos: zMm * cos, zSin: zMm * sin };
  });
}
/** The table of cosines and sines, the accessible form of an arrow diagram. */
export function engineTable(params: Params, order: Order): Table & { readonly sums: readonly string[] } {
  const run = solved(params), force = run.forcePhasor[order], couple = run.couplePhasor[order], a = order === '1' ? 'α' : '2α';
  return {
    head: ['Cylinder', a, 'z (mm)', `cos ${a}`, `sin ${a}`, `z cos ${a} (mm)`, `z sin ${a} (mm)`],
    rows: terms(params, order).map((t) => [String(t.number), `${fig(t.angleDeg, 0)}°`, trimmed(t.zMm, 1), trimmed(t.cos), trimmed(t.sin), trimmed(t.zCos, 1), trimmed(t.zSin, 1)]),
    sums: ['Sum', '', '', trimmed(force.x), trimmed(force.y), trimmed(mm(couple.x), 1), trimmed(mm(couple.y), 1)],
  };
}
/** The four amplitudes and the largest exact force of an engine, as the screen prints them; a zero is said to be balanced. */
export function amplitudes(params: Params) {
  const run = solved(params), shown = (value: number, balanced: boolean, unit: string) => (balanced ? `0 ${unit} (balanced)` : `${sig(value, unit === 'N' ? newtonDigits(value) : 3)} ${unit}`);
  return {
    primaryForce: shown(run.primaryForce, run.primaryForceBalanced, 'N'),
    primaryCouple: shown(run.primaryCouple, run.primaryCoupleBalanced, 'N·m'),
    secondaryForce: shown(run.secondaryForce, run.secondaryForceBalanced, 'N'),
    secondaryCouple: shown(run.secondaryCouple, run.secondaryCoupleBalanced, 'N·m'),
    exactLargestForce: leftOverText(run.exactLargestForce.value),
    /** Couples are about the middle plane; said whenever the force of an order is not zero (SSOT 2.5). */
    coupleNote: run.primaryForceBalanced && run.secondaryForceBalanced ? '' : 'Couples are about the middle of the engine.',
  };
}

export interface DiagramArrow {
  readonly from: Point;
  readonly to: Point;
  readonly label: string;
}
export interface ArrowDiagram {
  readonly title: string;
  readonly scale: string;
  /** One arrow for each cylinder that has one, head to tail in cylinder order, in drawing units. */
  readonly arrows: readonly DiagramArrow[];
  /** From the start to the last head, drawn dashed; null when the arrows close. */
  readonly sum: DiagramArrow | null;
  readonly gapUnits: number;
  readonly closedMarker: 'closed' | null;
}
const ORIGIN: Point = [0, 0];
function chained(title: string, scale: string, steps: readonly { readonly x: number; readonly y: number; readonly label: string }[], balanced: boolean, sumLabel: string): ArrowDiagram {
  let head: Point = ORIGIN;
  const arrows = steps.flatMap((s): DiagramArrow[] => {
    if (Math.hypot(s.x, s.y) < 1e-9) return [];
    const from = head;
    head = [from[0] + s.x, from[1] + s.y];
    return [{ from, to: head, label: s.label }];
  });
  const gapUnits = Math.hypot(head[0], head[1]), closed = balanced || gapUnits < EXPERIMENT.closedBelowUnits;
  return { title, scale, arrows, sum: closed ? null : { from: ORIGIN, to: head, label: sumLabel }, gapUnits, closedMarker: closed ? 'closed' : null };
}
/** Unit arrows at α (once a turn) or 2α (twice a turn). */
export function phasorDiagram(params: Params, order: Order): ArrowDiagram {
  const run = solved(params), unit = EXPERIMENT.phasorScale.units, sum = run.forcePhasor[order];
  return chained(ORDER_NAMES[order], PHASOR_SCALE_TEXT, terms(params, order).map((t) => ({ x: unit * t.cos, y: unit * t.sin, label: String(t.number) })),
    order === '1' ? run.primaryForceBalanced : run.secondaryForceBalanced, `sum: ${sig(sum.size)} of one arrow`);
}
/** The same arrows each times its arm z, for the couple: the second panel in "More". */
export function armDiagram(params: Params, order: Order): ArrowDiagram {
  const run = solved(params), perMm = EXPERIMENT.armScale.units / EXPERIMENT.armScale.mm, sum = run.couplePhasor[order];
  return chained(`${ORDER_NAMES[order]}, each arrow times z`, ARM_SCALE_TEXT, terms(params, order).map((t) => ({ x: perMm * t.zCos, y: perMm * t.zSin, label: String(t.number) })),
    order === '1' ? run.primaryCoupleBalanced : run.secondaryCoupleBalanced, `sum: ${sig(mm(sum.size))} mm`);
}

// ---- Drawing geometry, as data ---------------------------------------------------------------------------------------------------

/** The pose of the engine at a crank angle, from the D01 owner: the piston pin's distance from the shaft and the rod's slant. */
function pose(params: Params, thetaRad: number) {
  const found = d01ForcesAt({
    crankRadiusM: params.crankRadiusM, rodLengthM: params.rodLengthM, reciprocatingMassKg: params.reciprocatingMassKg, crankSpeedRadS: params.crankSpeedRadS,
    strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 0 },
  }, thetaRad);
  if (found.status !== 'valid') throw new Error('D09 view: ' + (found.diagnostics[0]?.message ?? found.status));
  return found.data;
}
export interface FrameArrow {
  readonly id: 'along' | 'across';
  /** In drawing units at the printed scale; x along the stroke, y up. */
  readonly dx: number;
  readonly dy: number;
  readonly label: string;
}
/**
 * The side view of one cylinder at a crank angle: the shaft at the origin, the cylinder flat to its right, lengths in mm. With a
 * counterweight it sits opposite the crank. The arrows are the push on the frame, at "10 units = 50 N".
 */
export function sideView(params: Params, thetaRad: number) {
  if (params.cylinders.length !== 1) throw new Error('D09 view: the side view is of a one-cylinder engine');
  const q = at(params, thetaRad), p = pose(params, thetaRad), r = mm(params.crankRadiusM);
  const crankPin: Point = [r * Math.cos(thetaRad), r * Math.sin(thetaRad)];
  const left = q.counterweightLeft, along = left ? left.alongExact : q.engine.exactForce;
  const perNewton = EXPERIMENT.forceScale.units / EXPERIMENT.forceScale.newtons;
  const arrows: FrameArrow[] = [
    ...(Math.abs(along) < 1e-9 ? [] : [{ id: 'along' as const, dx: along * perNewton, dy: 0, label: forceText(Math.abs(along)) }]),
    ...(left && Math.abs(left.across) >= 1e-9 ? [{ id: 'across' as const, dx: 0, dy: left.across * perNewton, label: forceText(Math.abs(left.across)) }] : []),
  ];
  const share = params.counterweight?.share ?? 0, weightMm = mm(params.counterweight?.radiusM ?? params.crankRadiusM);
  return {
    scale: FORCE_SCALE_TEXT,
    shaft: ORIGIN,
    crankRadiusMm: r,
    crankPin,
    pistonPin: [mm(p.pistonPositionM), 0] as Point,
    rodSlantDeg: degrees(p.rodSlantRad),
    /** The farthest and nearest places of the piston pin, which set the length of the cylinder. */
    stopsMm: [mm(pose(params, 0).pistonPositionM), mm(pose(params, Math.PI).pistonPositionM)] as Point,
    counterweight: share > 0 ? { at: [-weightMm * Math.cos(thetaRad), -weightMm * Math.sin(thetaRad)] as Point, radiusMm: weightMm, label: 'counterweight' } : null,
    arrows,
  };
}
/** The engine seen from above: a row of cylinders, each with its crank drawn at its angle, its number and its place along the shaft. */
export function topView(params: Params, thetaRad: number) {
  const q = at(params, thetaRad);
  return {
    cylinders: params.cylinders.map((c, i) => {
      const angle = q.cylinders[i]!.crankAngleRad;
      return { number: i + 1, zMm: mm(c.axialM ?? 0), angleDeg: wrapDeg(degrees(angle)), crank: [Math.cos(angle), Math.sin(angle)] as Point, label: `${i + 1}: z = ${trimmed(mm(c.axialM ?? 0), 1)} mm` };
    }),
  };
}
