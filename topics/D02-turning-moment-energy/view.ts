// D02 view: turns the model's SI results into display units, the two plots, the ledger, the engine pose and the sentences of the Experiment.
// Work, crossings, stored energy and fluctuation all come from model.ts; this file samples, scales, rounds and words them.
import { parseNumber } from '../../src/shared/learning/grade';
import { DEG } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { d01ForcesAt } from '../D01-slider-crank-forces-torque/model';
import type { D01Params } from '../D01-slider-crank-forces-torque/model';
import { d02Query, d02Run } from './model';
import type { AreasCurve, D02AreasRun, D02CurveRun, D02Params, D02Run, TorqueCurve } from './model';

export type CurveChoice = 'formula' | 'lines' | 'engine';
export interface Settings {
  readonly curve: CurveChoice;
  /** The three terms of the formula curve; the other curves do not use them. */
  readonly meanNm: number; readonly sin2Nm: number; readonly cos4Nm: number;
  /** Null: a steady load equal to the mean torque. */
  readonly loadNm: number | null;
  readonly thetaDeg: number;
}
/** The first torque curve of the lesson, T = 1000 + 400 sin 2θ − 150 cos 4θ N·m, with its load at the mean. */
export const PRESET: Settings = { curve: 'formula', meanNm: 1000, sin2Nm: 400, cos4Nm: -150, loadNm: null, thetaDeg: 0 };
/** The straight-line curve of the first worked example, corners in degrees and N·m. */
export const LINES_CORNERS: readonly (readonly [number, number])[] = [[0, 0], [60, 900], [150, 400], [180, 0], [240, -300], [330, -100], [360, 0]];
/** The engine rig with 1200 N of gas driving it on both strokes. */
export const ENGINE_RIG: D01Params = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'per-half-turn', towardShaftN: [1200, -1200] } };
export const CURVE_CHOICES: readonly (readonly [CurveChoice, string])[] = [['formula', 'The first torque curve'], ['lines', 'A curve of straight lines'], ['engine', 'The engine rig, driven on both strokes']];
export const LEDGER: AreasCurve = { kind: 'areas', signedAreasMm2: [320, -410, 280, -350, 490, -330], torqueScaleNmPerMm: 400, angleScaleRadPerMm: 5 * DEG };

export type Activity = 1 | 2 | 3;
export const PRESETS: Readonly<Record<Activity, Settings>> = { 1: PRESET, 2: PRESET, 3: PRESET };
/** The load of the last step of the third activity. */
export const HIGH_LOAD_NM = 1600;
export const SIN2_STEPS = [200, 400, 600] as const;
export const COS4_STEPS = [0, -150, -300] as const;
/** Play moves the cursor over one cycle in this many seconds on screen; the page says it is slowed. */
export const SECONDS_PER_CYCLE = 6;
export const PLAY_BADGE = 'Slowed';

export const curveOf = (s: Settings): TorqueCurve => {
  if (s.curve === 'lines') return { kind: 'polyline', cycleSpanRad: 2 * Math.PI, vertices: LINES_CORNERS.map(([deg, torqueNm]) => [deg * DEG, torqueNm] as const) };
  if (s.curve === 'engine') return { kind: 'engine', engine: ENGINE_RIG };
  return { kind: 'harmonic', cycleSpanRad: 2 * Math.PI, meanTorqueNm: s.meanNm, harmonics: [{ order: 2, cosNm: 0, sinNm: s.sin2Nm }, { order: 4, cosNm: s.cos4Nm, sinNm: 0 }] };
};
export const paramsOf = (s: Settings): D02Params => ({ curve: curveOf(s), load: s.loadNm === null ? { kind: 'mean' } : { kind: 'constant', torqueNm: s.loadNm } });

/** The model's run of a torque curve that is known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function solve(params: D02Params): D02CurveRun {
  const r = d02Run(params);
  if (r.status !== 'valid' || r.data!.kind !== 'curve') throw new Error('D02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D02CurveRun;
}
export const runOf = (s: Settings): D02CurveRun => solve(paramsOf(s));
export function ledgerRunOf(curve: AreasCurve = LEDGER): D02AreasRun {
  const r = d02Run({ curve });
  if (r.status !== 'valid' || r.data!.kind !== 'areas') throw new Error('D02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D02AreasRun;
}

// ---- Numbers as printed.
/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Decimals that show `digits` significant figures of x; none are taken off a large whole number. */
export function decimalsFor(x: number, digits = 4): number {
  if (Math.abs(x) < 1e-9) return 0;
  return Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(x)) + 1e-12));
}
/** Four significant figures, as the lesson prints its answers; a value that is zero up to rounding prints as 0. */
export const sig = (x: number, digits = 4): string => (Math.abs(x) < 1e-9 ? '0' : fig(x, decimalsFor(x, digits)));
/** The same with a plus sign on a positive value, for a stored energy. */
export const signed = (x: number, digits = 4): string => (x > 1e-9 ? '+' : '') + sig(x, digits);
/** A value the learner is given or sets, such as an area, a scale or a slider, with no added places. */
export const plain = (x: number): string => (x < 0 ? '−' : '') + String(Number(Math.abs(x).toFixed(6)));
/** The same with a plus sign on a positive value, for a signed area. */
export const signedPlain = (x: number): string => (x > 1e-9 ? '+' : '') + plain(x);
/** A number of the model, or the model's own sentence when there is none. */
export const numericText = (n: D02Run['fluctuationOfEnergyJ'], unit: string): string => (n.status === 'valid' ? sig(n.valueSI!) + (unit ? ' ' + unit : '') : n.reason ?? '');

export type Rows = readonly (readonly [string, string])[];
/** The four readouts of the stage. */
export const readouts = (run: D02Run): Rows => [
  ['Work per cycle', numericOr(run.workPerCycleJ, 'J')],
  ['Mean torque', numericOr(run.meanTorqueNm, 'N·m')],
  ['Fluctuation of energy', numericText(run.fluctuationOfEnergyJ, 'J')],
  ['Coefficient of fluctuation of energy', numericText(run.coefficientOfFluctuationOfEnergy, '')],
];
function numericOr(x: number | D02Run['fluctuationOfEnergyJ'], unit: string): string {
  return typeof x === 'number' ? `${sig(x)} ${unit}` : numericText(x, unit);
}
/** What is special about the run on screen (a load that does not balance, a steady torque, a ratio with no value), or nothing. */
export function stateSentence(run: D02CurveRun, diagnostics: readonly { readonly message: string }[] = []): string {
  const said = diagnostics.map((d) => d.message), c = run.coefficientOfFluctuationOfEnergy;
  if (c.status === 'singular' || c.status === 'unsupported') said.push(c.reason ?? '');
  return said.join(' ');
}
export const sentencesOf = (s: Settings): string => {
  const r = d02Run(paramsOf(s));
  return r.status === 'valid' && r.data!.kind === 'curve' ? stateSentence(r.data as D02CurveRun, r.diagnostics) : r.diagnostics.map((d) => d.message).join(' ');
};

// ---- The cursor.
export interface Reading { readonly thetaDeg: number; readonly torqueNm: number; readonly loadNm: number; readonly energyJ: number }
export function readingAt(run: D02CurveRun, thetaDeg: number): Reading {
  const spanDeg = run.cycleSpanRad / DEG;
  const r = d02Query(run, Math.abs(thetaDeg - spanDeg) < 1e-7 ? run.cycleSpanRad : thetaDeg * DEG);
  if (r.status !== 'valid') throw new Error('D02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return { thetaDeg, torqueNm: r.data!.torqueNm!.valueSI!, loadNm: r.data!.loadTorqueNm!.valueSI!, energyJ: r.data!.storedEnergyJ!.valueSI! };
}
/** The values beside the cursor. The stored energy is left out until the first prediction has been made. */
export function cursorRows(run: D02CurveRun, thetaDeg: number, showEnergy: boolean): Rows {
  const p = readingAt(run, thetaDeg);
  return [
    ['Crank angle', `${plain(p.thetaDeg)}°`],
    ['Torque', `${sig(p.torqueNm)} N·m`],
    ['Load', `${sig(p.loadNm)} N·m`],
    ...(showEnergy ? [['Stored energy', `${signed(p.energyJ)} J`] as const] : []),
  ];
}

// ---- Samples: every degree, and each corner and crossing as an extra one so that shading and markers fall exactly.
export function samplesOf(run: D02CurveRun): readonly number[] {
  const spanDeg = run.cycleSpanRad / DEG;
  const all = [...Array.from({ length: Math.floor(spanDeg + 1e-7) + 1 }, (_, i) => i), ...run.breakpointsRad.map((a) => a / DEG), spanDeg].sort((a, b) => a - b);
  return all.filter((v, i) => i === 0 || v - all[i - 1]! > 1e-6);
}

export interface Point { readonly deg: number; readonly value: number }
export interface Range { readonly min: number; readonly max: number }
/** A round axis limit at or above the value. */
const niceUp = (top: number): number => {
  if (top <= 0) return 0;
  const power = 10 ** Math.floor(Math.log10(top));
  return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * power).find((x) => x >= top * (1 - 1e-9))!;
};
export const rangeOf = (values: readonly number[]): Range => ({ min: 0 - niceUp(-Math.min(0, ...values)), max: niceUp(Math.max(0, ...values)) || 1 });
export function ticksOf(spanDeg: number): readonly number[] {
  const step = spanDeg <= 360 ? 30 : spanDeg <= 720 ? 60 : 360 * Math.ceil(spanDeg / 360 / 12);
  return Array.from({ length: Math.floor(spanDeg / step + 1e-7) + 1 }, (_, i) => i * step);
}
/** The title of an angle axis, with the length of the cycle in both units. Short, so that it fits a plot on a phone. */
export const angleLabel = (spanDeg: number): string => `Crank angle; ${plain(spanDeg)}° = ${sig(spanDeg * DEG)} rad`;

// ---- Plot 1: torque with the load line, shaded above and below it.
export interface Area { readonly fromDeg: number; readonly toDeg: number; readonly kind: 'above' | 'below'; readonly torque: readonly Point[]; readonly load: readonly Point[] }
export interface TorquePlot {
  readonly title: string; readonly yLabel: string; readonly xLabel: string; readonly spanDeg: number; readonly ticksDeg: readonly number[]; readonly y: Range;
  readonly torque: readonly Point[];
  /** Null when the figure draws no load line. */
  readonly load: readonly Point[] | null;
  readonly loadLabel: string;
  /** Empty without a load line, and for a torque that never leaves it. Those below are drawn hatched, so they differ without colour. */
  readonly areas: readonly Area[];
  /** The corners of a straight-line curve. */
  readonly corners: readonly Point[];
  readonly alt: string;
}
export function torquePlot(run: D02CurveRun, options: { readonly load?: boolean; readonly y?: Range } = {}): TorquePlot {
  const spanDeg = run.cycleSpanRad / DEG, degs = samplesOf(run), readings = degs.map((d) => readingAt(run, d)), withLoad = options.load !== false;
  const torque = readings.map((r) => ({ deg: r.thetaDeg, value: r.torqueNm })), load = readings.map((r) => ({ deg: r.thetaDeg, value: r.loadNm }));
  const scale = Math.max(1, ...torque.map((p) => Math.abs(p.value)));
  const edges = [0, ...run.crossingsRad.map((a) => a / DEG), spanDeg].filter((v, i, all) => i === 0 || v - all[i - 1]! > 1e-6);
  const areas: Area[] = [];
  if (withLoad) for (let i = 0; i + 1 < edges.length; i++) {
    const fromDeg = edges[i]!, toDeg = edges[i + 1]!, inside = readings.filter((r) => r.thetaDeg >= fromDeg - 1e-6 && r.thetaDeg <= toDeg + 1e-6);
    // The sample farthest from the load line says which side the stretch lies on; a touch of the line inside it does not.
    const widest = inside.reduce((best, r) => (Math.abs(r.torqueNm - r.loadNm) > Math.abs(best) ? r.torqueNm - r.loadNm : best), 0);
    if (Math.abs(widest) <= 1e-9 * scale) continue;
    areas.push({ fromDeg, toDeg, kind: widest > 0 ? 'above' : 'below', torque: inside.map((r) => ({ deg: r.thetaDeg, value: r.torqueNm })), load: inside.map((r) => ({ deg: r.thetaDeg, value: r.loadNm })) });
  }
  const curve = run.params.curve, corners = curve.kind === 'polyline' ? curve.vertices.map(([a, value]) => ({ deg: a / DEG, value })) : [];
  const low = Math.min(...torque.map((p) => p.value)), high = Math.max(...torque.map((p) => p.value));
  const crossings = run.crossingsRad.map((a) => `${sig(a / DEG)}°`).join(', ');
  const steadyLoad = load.every((p) => Math.abs(p.value - load[0]!.value) < 1e-9 * scale);
  const loadWords = !withLoad ? '' : steadyLoad ? ` The load line is level at ${sig(load[0]!.value)} N·m.` : ' The load line is a second curve.';
  const crossWords = !withLoad ? '' : run.crossingsRad.length ? ` The curve crosses the load line at ${crossings}.` : ' The curve never crosses the load line.';
  return {
    title: 'Torque against crank angle', yLabel: 'Torque (N·m)', xLabel: angleLabel(spanDeg), spanDeg, ticksDeg: ticksOf(spanDeg),
    y: options.y ?? rangeOf([...torque.map((p) => p.value), ...(withLoad ? load.map((p) => p.value) : [])]),
    torque, load: withLoad ? load : null, loadLabel: 'load', areas, corners,
    alt: `The torque runs between ${sig(low)} and ${sig(high)} N·m over ${sig(spanDeg)}°.${loadWords}${crossWords}`,
  };
}

// ---- Plot 2: stored energy, with a marker at each crossing and a bracket for the fluctuation.
export interface Marker { readonly deg: number; readonly value: number; readonly kind: 'high' | 'low'; readonly label: string; readonly valueText: string }
export interface Bracket { readonly deg: number; readonly fromJ: number; readonly toJ: number; readonly label: string }
export interface EnergyPlot {
  readonly title: string; readonly yLabel: string; readonly xLabel: string; readonly spanDeg: number; readonly ticksDeg: readonly number[]; readonly y: Range;
  readonly energy: readonly Point[];
  readonly markers: readonly Marker[];
  /** Null when there is no steady fluctuation, or it is zero. */
  readonly bracket: Bracket | null;
  /** The stored energy where the drawn cycles end: not zero when the load does not balance the engine. */
  readonly endJ: number;
  readonly note: string;
  readonly alt: string;
}
export function energyPlot(run: D02CurveRun, options: { readonly turns?: number; readonly y?: Range } = {}): EnergyPlot {
  const cycles = options.turns ?? 1, oneDeg = run.cycleSpanRad / DEG, degs = samplesOf(run), net = run.netWorkPerCycleJ;
  const energy: Point[] = [], markers: Marker[] = [];
  const one = degs.map((d) => readingAt(run, d));
  for (let k = 0; k < cycles; k++) {
    // Each further cycle repeats the first, shifted by what one cycle leaves over.
    for (const r of k === 0 ? one : one.slice(1)) energy.push({ deg: k * oneDeg + r.thetaDeg, value: k * net + r.energyJ });
    run.crossingsRad.forEach((a, i) => {
      const value = k * net + run.energyAtCrossingsJ[i]!, kind = run.crossingKinds[i]!;
      markers.push({ deg: k * oneDeg + a / DEG, value, kind, label: kind, valueText: `${signed(value)} J` });
    });
  }
  const spanDeg = cycles * oneDeg, swing = run.fluctuationOfEnergyJ, unbalanced = swing.status !== 'valid';
  const bracket = run.energyMax.status === 'valid' && run.energyMin.status === 'valid' && swing.status === 'valid' && swing.valueSI! > 1e-9
    ? { deg: run.energyMax.angleRad / DEG, fromJ: run.energyMin.valueJ, toJ: run.energyMax.valueJ, label: `ΔE = ${sig(swing.valueSI!)} J` }
    : null;
  const endJ = energy[energy.length - 1]!.value;
  // Room above the highest level, so that its label stays clear of the words at the crossings.
  const values = energy.map((p) => p.value), head = bracket ? [bracket.toJ + 0.25 * (bracket.toJ - Math.min(0, ...values))] : [];
  const points = markers.map((m) => `a ${m.kind} of ${signed(m.value)} J at ${sig(m.deg)}°`).join(', ');
  const alt = `The stored energy starts at 0${points ? ` and has ${points}` : ''}. ` + (unbalanced
    ? `It does not come back: each cycle ends ${sig(Math.abs(net))} J ${net < 0 ? 'lower' : 'higher'} than it began.`
    : bracket ? `A bracket from ${signed(bracket.fromJ)} to ${signed(bracket.toJ)} J is labelled ${bracket.label}.` : 'It does not swing.');
  return {
    title: 'Stored energy against crank angle', yLabel: 'Stored energy (J)', xLabel: angleLabel(oneDeg), spanDeg, ticksDeg: ticksOf(spanDeg),
    y: options.y ?? rangeOf([...values, ...head]), energy, markers, bracket, endJ, note: unbalanced ? swing.reason ?? '' : '', alt,
  };
}

/** Axes are held still while a guided activity changes its terms: taken from the ends of the slider ranges, where the extremes of a sum of terms lie. */
export function axesOf(activity: Activity): { readonly torque: Range; readonly energy: Range } {
  const cases: Settings[] = activity === 2 ? [PRESET, ...[0, 600].flatMap((sin2Nm) => [0, -300].map((cos4Nm) => ({ ...PRESET, sin2Nm, cos4Nm })))]
    : activity === 3 ? [PRESET, { ...PRESET, loadNm: HIGH_LOAD_NM }] : [PRESET];
  const runs = cases.map(runOf);
  return {
    torque: rangeOf(runs.flatMap((r) => { const p = torquePlot(r); return [p.y.min, p.y.max]; })),
    energy: rangeOf(runs.flatMap((r) => { const p = energyPlot(r); return [p.y.min, p.y.max]; })),
  };
}

// ---- The tables of the accessible view.
export const CROSSING_HEAD = ['Crank angle (degrees)', 'High or low', 'Stored energy (J)'] as const;
export const crossingRows = (run: D02CurveRun): readonly (readonly string[])[] =>
  run.crossingsRad.map((a, i) => [sig(a / DEG), run.crossingKinds[i]!, signed(run.energyAtCrossingsJ[i]!)]);
export const TABLE_HEAD = ['Crank angle (degrees)', 'Torque (N·m)', 'Load (N·m)', 'Torque less load (N·m)', 'Stored energy (J)'] as const;
export const tableRows = (run: D02CurveRun): readonly (readonly string[])[] =>
  samplesOf(run).map((d) => {
    const r = readingAt(run, d);
    return [plain(Number(d.toFixed(3))), sig(r.torqueNm), sig(r.loadNm), sig(Math.abs(r.torqueNm - r.loadNm) < 1e-9 ? 0 : r.torqueNm - r.loadNm), signed(r.energyJ)];
  });

// ---- Compare: the kept run beside the present one.
const TERM_NAMES = { curve: 'Curve', meanNm: 'Mean torque', sin2Nm: 'Two-per-turn term', cos4Nm: 'Four-per-turn term', loadNm: 'Load torque' } as const;
const shown = (key: keyof typeof TERM_NAMES, s: Settings): string =>
  key === 'curve' ? CURVE_CHOICES.find(([c]) => c === s.curve)![1] : s[key] === null ? 'equal to the mean' : `${plain(s[key] as number)} N·m`;
export const changedInputs = (kept: Settings, now: Settings): string =>
  (Object.keys(TERM_NAMES) as (keyof typeof TERM_NAMES)[]).filter((k) => kept[k] !== now[k]).map((k) => `${TERM_NAMES[k]}: ${shown(k, kept)} → ${shown(k, now)}`).join('; ') || 'No input has changed.';
export const compareRows = (kept: D02CurveRun, now: D02CurveRun): readonly (readonly [string, string, string])[] => {
  const b = readouts(now);
  return readouts(kept).map(([label, value], i) => [label, value, b[i]![1]]);
};

// ---- The controls. Guided activities show one handle; Explore shows all that the chosen curve uses.
export type Key = 'thetaDeg' | 'sin2Nm' | 'cos4Nm' | 'meanNm' | 'loadNm';
export interface Control { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly explore: boolean }
export const CONTROLS: Readonly<Record<Key, Control>> = {
  thetaDeg: { label: 'Crank angle', unit: 'degrees', min: 0, max: 360, step: 1, explore: false },
  sin2Nm: { label: 'Two-per-turn term, sin 2θ', unit: 'N·m', min: 0, max: 600, step: 50, explore: false },
  cos4Nm: { label: 'Four-per-turn term, cos 4θ', unit: 'N·m', min: -300, max: 0, step: 50, explore: false },
  meanNm: { label: 'Mean torque of the curve', unit: 'N·m', min: 200, max: 2000, step: 50, explore: true },
  loadNm: { label: 'Load torque (leave empty for a load equal to the mean)', unit: 'N·m', min: 0, max: 2000, step: 50, explore: true },
};
/** The keys that change something for a curve. */
export const keysOf = (curve: CurveChoice): readonly Key[] => (curve === 'formula' ? ['thetaDeg', 'sin2Nm', 'cos4Nm', 'meanNm', 'loadNm'] : ['thetaDeg', 'loadNm']);
export type Texts = Readonly<Record<Key, string>>;
export const textsOf = (s: Settings): Texts => ({ thetaDeg: String(s.thetaDeg), sin2Nm: String(s.sin2Nm), cos4Nm: String(s.cos4Nm), meanNm: String(s.meanNm), loadNm: s.loadNm === null ? '' : String(s.loadNm) });
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<Key, string>> }
const bound = (x: number) => (x < 0 ? '−' : '') + Math.abs(x);
/** Reads the typed values. Either there are settings, or there are messages and the caller keeps the previous picture. */
export function read(texts: Texts, curve: CurveChoice): Entry {
  const errors: Partial<Record<Key, string>> = {}, value: Record<Exclude<Key, 'loadNm'>, number> = { thetaDeg: PRESET.thetaDeg, sin2Nm: PRESET.sin2Nm, cos4Nm: PRESET.cos4Nm, meanNm: PRESET.meanNm };
  let loadNm: number | null = null;
  for (const key of keysOf(curve)) {
    const c = CONTROLS[key];
    if (key === 'loadNm' && texts.loadNm.trim() === '') continue;
    const x = parseNumber(texts[key]);
    if (x === null) errors[key] = 'Enter a number.';
    else if (x < c.min || x > c.max) errors[key] = `Use from ${bound(c.min)} to ${bound(c.max)}.`;
    else if (key === 'loadNm') loadNm = x;
    else value[key] = x;
  }
  return Object.keys(errors).length ? { settings: null, errors } : { settings: { curve, ...value, loadNm }, errors };
}

// ---- The ledger.
const ORDINALS = ['start', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'] as const;
export const ordinal = (n: number): string => ORDINALS[n] ?? `number ${n}`;
export interface LedgerView {
  /** One bar for each area added so far, with the running total after it. */
  readonly bars: readonly { readonly after: number; readonly areaMm2: number; readonly totalMm2: number; readonly areaText: string; readonly totalText: string }[];
  readonly count: number;
  /** Marked once every area has been added. */
  readonly highest: { readonly after: number; readonly totalMm2: number } | null;
  readonly lowest: { readonly after: number; readonly totalMm2: number } | null;
  readonly scaleText: string;
  readonly resultText: string;
  readonly alt: string;
}
/** The scales of a diagram with the step into radians, without the product. */
export const scaleSteps = (curve: AreasCurve): string => `1 mm² = ${plain(curve.torqueScaleNmPerMm)} N·m × ${plain(curve.angleScaleRadPerMm / DEG)}° × ${sig(DEG, 6)} rad per degree`;
export function ledgerView(curve: AreasCurve = LEDGER,added: number = curve.signedAreasMm2.length): LedgerView {
  const run = ledgerRunOf(curve), totals = run.runningTotalsMm2, count = curve.signedAreasMm2.length, n = Math.max(0, Math.min(count, Math.round(added)));
  const bars = curve.signedAreasMm2.slice(0, n).map((areaMm2, i) => ({ after: i + 1, areaMm2, totalMm2: totals[i + 1]!, areaText: signedPlain(areaMm2), totalText: signedPlain(totals[i + 1]!) }));
  const done = n === count, highest = done ? { after: run.highestAfterArea, totalMm2: totals[run.highestAfterArea]! } : null, lowest = done ? { after: run.lowestAfterArea, totalMm2: totals[run.lowestAfterArea]! } : null;
  const scaleText = `${scaleSteps(curve)} = ${sig(run.joulesPerMm2, 5)} J`;
  const resultText = done ? `The highest total is after the ${ordinal(highest!.after)} area and the lowest after the ${ordinal(lowest!.after)}, ${plain(run.fluctuationMm2)} mm² apart, so the fluctuation is ${sig(run.fluctuationOfEnergyJ.valueSI!)} J.` : '';
  const alt = `${n} of ${count} areas added${n ? `: ${bars.map((b) => b.areaText).join(', ')} mm². The running totals read ${bars.map((b) => b.totalText).join(', ')} mm².` : '. The running total is 0.'}${done ? ' ' + resultText : ''}`;
  return { bars, count, highest, lowest, scaleText, resultText, alt };
}

/** The bars and the running total of the ledger on one axis of area numbers: each bar, and the total after it, is centred on its number. */
export interface LedgerPlot {
  readonly x: Range; readonly y: Range;
  /** The running total as a step line: [area number, mm²]. Empty before the first area. */
  readonly steps: readonly (readonly [number, number])[];
  readonly bars: readonly { readonly after: number; readonly fromX: number; readonly toX: number; readonly areaMm2: number }[];
  /** Marked once every area has been added. */
  readonly marks: readonly { readonly after: number; readonly totalMm2: number; readonly label: string }[];
}
export function ledgerPlot(curve: AreasCurve = LEDGER, added: number = curve.signedAreasMm2.length): LedgerPlot {
  const view = ledgerView(curve, added), totals = ledgerRunOf(curve).runningTotalsMm2;
  const steps = view.bars.flatMap((b) => [[b.after - 0.5, b.totalMm2], [b.after + 0.5, b.totalMm2]] as const);
  return {
    x: { min: 0.5, max: view.count + 0.5 }, y: rangeOf([...curve.signedAreasMm2, ...totals]),
    steps: view.bars.length ? [[0.5, totals[0]!], ...steps] : [],
    bars: view.bars.map((b) => ({ after: b.after, fromX: b.after - 0.34, toX: b.after + 0.34, areaMm2: b.areaMm2 })),
    marks: view.highest && view.lowest ? [{ ...view.highest, label: `highest total ${signedPlain(view.highest.totalMm2)}` }, { ...view.lowest, label: `lowest total ${signedPlain(view.lowest.totalMm2)}` }] : [],
  };
}
export const LEDGER_HEAD = ['Area number', 'Area (mm²)', 'Running total (mm²)'] as const;
export const ledgerRows = (view: LedgerView): readonly (readonly string[])[] => [['start', '', '0'], ...view.bars.map((b) => [String(b.after), b.areaText, b.totalText])];
/** The readouts of the ledger: what has been added, and at the end the extremes and the fluctuation. */
export function ledgerReadouts(added: number): Rows {
  const view = ledgerView(LEDGER, added), run = ledgerRunOf();
  const rows: [string, string][] = [['Areas added', `${view.bars.length} of ${view.count}`], ['Running total', `${view.bars.length ? view.bars[view.bars.length - 1]!.totalText : '0'} mm²`]];
  if (view.highest && view.lowest) rows.push(['Highest total', `${signedPlain(view.highest.totalMm2)} mm²`], ['Lowest total', `${signedPlain(view.lowest.totalMm2)} mm²`], ['Fluctuation of energy', `${sig(run.fluctuationOfEnergyJ.valueSI!)} J`]);
  return rows;
}

// ---- The running total the learner fills in, for a problem that asks for it. The bars are the areas given in the problem; the line draws only
// what has been typed, never the model's totals, which are what the problem asks for.
export interface FilledLedger {
  readonly x: Range; readonly y: Range;
  /** The learner's running total as a step line, [area number, mm²], with a break at a box that holds no number. */
  readonly steps: readonly (readonly [number, number] | null)[];
  readonly bars: LedgerPlot['bars'];
  readonly alt: string;
}
export function filledLedger(curve: AreasCurve, texts: readonly string[]): FilledLedger {
  const areas = curve.signedAreasMm2, count = areas.length, typed = areas.map((_, i) => parseNumber(texts[i] ?? ''));
  // A total can be no larger than all the areas together: a larger entry is drawn off the plot and does not stretch the axis.
  const reach = areas.reduce((sum, a) => sum + Math.abs(a), 0);
  const steps = typed.flatMap((v, i): FilledLedger['steps'] => (v === null ? [null] : [[i + 0.5, v], [i + 1.5, v]]));
  const said = typed.flatMap((v, i) => (v === null ? [] : [`after area ${i + 1} ${signedPlain(v)}`]));
  return {
    x: { min: 0.5, max: count + 0.5 }, y: rangeOf([...areas, ...typed.filter((v): v is number => v !== null && Math.abs(v) <= reach)]),
    steps: typed[0] === null ? steps : [[0.5, 0], ...steps],
    bars: areas.map((areaMm2, i) => ({ after: i + 1, fromX: i + 0.66, toX: i + 1.34, areaMm2 })),
    alt: `The areas of the diagram as bars: ${areas.map(signedPlain).join(', ')} mm². ${said.length ? `The line is your running total: ${said.join(', ')} mm².` : 'No running total has been typed yet.'}`,
  };
}

// ---- What the plots need beyond the two views above.
/** Torque less load at every sample. */
export const netPoints = (run: D02CurveRun): readonly Point[] => samplesOf(run).map((d) => { const r = readingAt(run, d); return { deg: d, value: r.torqueNm - r.loadNm }; });
/**
 * The word beside each crossing on the stored-energy plot. A label to the right of its line in the first half of the axis and to the left of it
 * in the second half takes about 52 of 360 parts of a narrow plot. Where the words would meet, every crossing gets H or L instead.
 */
export function crossingLabels(markers: readonly Pick<Marker, 'deg' | 'kind'>[], spanDeg: number): readonly string[] {
  const fit = (word: (m: Pick<Marker, 'deg' | 'kind'>) => string, parts: number) => {
    const wide = (parts / 360) * spanDeg, taken: (readonly [number, number])[] = [];
    return markers.map((m) => {
      const a = m.deg <= spanDeg / 2 ? m.deg : m.deg - wide, b = a + wide;
      if (!taken.every(([c, d]) => b <= c || a >= d)) return '';
      taken.push([a, b]);
      return word(m);
    });
  };
  const long = fit((m) => m.kind, 52);
  return long.every(Boolean) ? long : fit((m) => (m.kind === 'high' ? 'H' : 'L'), 22);
}
/** The last step of the third activity has been set up: the first torque curve against the high load. */
export const isLoadStep = (s: Settings): boolean => s.curve === 'formula' && s.meanNm === PRESET.meanNm && s.sin2Nm === PRESET.sin2Nm && s.cos4Nm === PRESET.cos4Nm && s.loadNm === HIGH_LOAD_NM;

// ---- The engine rig beside its torque curve. Engine frame in millimetres: shaft O at the origin, +x toward the piston.
export function enginePose(thetaDeg: number): { readonly O: Vec; readonly A: Vec; readonly B: Vec } {
  const r = d01ForcesAt(ENGINE_RIG, thetaDeg * DEG);
  if (r.status !== 'valid') throw new Error('D02 view: no engine pose');
  const a = r.data!.crankAngleRad, crank = 1000 * ENGINE_RIG.crankRadiusM;
  return { O: [0, 0], A: [crank * Math.cos(a), crank * Math.sin(a)], B: [1000 * r.data!.pistonPositionM, 0] };
}

// ---- What an activity shows after its first action. Every number is the model's.
const list = (items: readonly string[]): string => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const turningPoints = (run: D02CurveRun, kind: 'high' | 'low'): { degs: readonly number[]; value: number } => {
  const best = kind === 'high' ? run.energyMax : run.energyMin;
  if (best.status !== 'valid') throw new Error('D02 view: no steady fluctuation');
  return { value: best.valueJ, degs: run.crossingsRad.filter((_, i) => run.crossingKinds[i] === kind && Math.abs(run.energyAtCrossingsJ[i]! - best.valueJ) < 1e-6).map((a) => a / DEG) };
};
export function observation(activity: Activity): string {
  if (activity === 1) {
    const run = runOf(PRESET), peak = readingAt(run, 45), high = turningPoints(run, 'high'), low = turningPoints(run, 'low');
    const [first, ...again] = high.degs;
    return `The torque is greatest at 45°, ${sig(peak.torqueNm)} N·m, but the energy is still rising there (${signed(peak.energyJ)} J). It keeps rising until the curve comes down to the load line at ${sig(first!)}°: ${signed(high.value)} J, and it reaches the same value again at ${list(again.map((d) => sig(d) + '°'))}. `
      + `The lowest energy is ${signed(low.value)} J, at ${sig(low.degs[0]!)}° and again at ${list(low.degs.slice(1).map((d) => sig(d) + '°'))}, so the fluctuation is ${sig(run.fluctuationOfEnergyJ.valueSI!)} J.`;
  }
  if (activity === 2) {
    const swingOf = (change: Partial<Settings>) => sig(runOf({ ...PRESET, ...change }).fluctuationOfEnergyJ.valueSI!);
    return `The work per turn stays ${sig(runOf(PRESET).workPerCycleJ)} J whatever you do. The swing grows: ${list(SIN2_STEPS.map((sin2Nm) => swingOf({ sin2Nm })))} J for a two-per-turn term of ${list(SIN2_STEPS.map(String))} N·m; `
      + `${list(COS4_STEPS.map((cos4Nm) => swingOf({ cos4Nm })))} J for a four-per-turn term of ${list(COS4_STEPS.map((x) => fig(x, 0)))} N·m.`;
  }
  const run = ledgerRunOf(), view = ledgerView();
  const [start, ...middle] = run.runningTotalsMm2, end = middle.pop()!;
  return `The total goes ${[start!, ...middle].map(signedPlain).join(', ')} and back to ${plain(end)}. The highest is after the ${ordinal(view.highest!.after)} area, the lowest after the ${ordinal(view.lowest!.after)}, ${plain(run.fluctuationMm2)} mm² apart. `
    + `One mm² is ${plain(LEDGER.torqueScaleNmPerMm)} × ${plain(LEDGER.angleScaleRadPerMm / DEG)} × ${sig(DEG, 6)} = ${sig(run.joulesPerMm2, 5)} J, so the fluctuation is ${plain(run.fluctuationMm2)} × ${sig(run.joulesPerMm2, 5)} = ${sig(run.fluctuationOfEnergyJ.valueSI!)} J.`;
}
/** The further line of the first two activities. The third one's, about the engine rig, is in the words of the activity (lesson.ts). */
export function moreObservation(activity: 1 | 2): string {
  if (activity === 1) {
    const run = runOf(PRESET), high = turningPoints(run, 'high'), low = turningPoints(run, 'low');
    return `Highs: ${signed(high.value)} J at ${list(high.degs.map((d) => sig(d) + '°'))}. Lows: ${signed(low.value)} J at ${list(low.degs.map((d) => sig(d) + '°'))}. The work per turn is ${sig(run.workPerCycleJ)} J and the mean torque is ${sig(run.meanTorqueNm)} N·m.`;
  }
  const highDeg = (sin2Nm: number) => sig(turningPoints(runOf({ ...PRESET, sin2Nm }), 'high').degs[0]!);
  return `The high point also moves: it is at ${highDeg(SIN2_STEPS[0])}° with a two-per-turn term of ${SIN2_STEPS[0]} N·m and at ${highDeg(SIN2_STEPS[2])}° with ${SIN2_STEPS[2]} N·m (and half a turn later in each case).`;
}
/** The last step of the third activity: a load the curve never reaches. */
export function loadObservation(): string {
  const run = runOf({ ...PRESET, loadNm: HIGH_LOAD_NM });
  return `The curve never reaches the load, the shaft loses ${sig(Math.abs(run.netWorkPerCycleJ))} J every turn, and the fluctuation is not defined, because no turn repeats the one before.`;
}
