// D03 view: display units, rounding, labels, plot and drawing geometry. It computes no physics: every value comes from model.ts
// (and, for the torque curve's stored energy, from D02's model through the run).
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Params, D02Query, TorqueCurve } from '../D02-turning-moment-energy/model';
import { d03Query, d03Run, inertiaFor, largestEstimateGapRadS } from './model';
import type { D03Params, D03Run } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

// ---- The torque curves offered. The first is the lesson's own; the other two are those of the topic before.
export type CurveChoice = 'formula' | 'lines' | 'engine';
export const CURVE_CHOICES: readonly (readonly [CurveChoice, string])[] = [['formula', 'The first torque curve'], ['lines', 'A curve of straight lines'], ['engine', 'The engine rig, driven on both strokes']];
export const LINES_CORNERS: readonly (readonly [number, number])[] = [[0, 0], [60, 900], [150, 400], [180, 0], [240, -300], [330, -100], [360, 0]];
export const ENGINE_RIG: Extract<TorqueCurve, { kind: 'engine' }>['engine'] = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'per-half-turn', towardShaftN: [1200, -1200] } };
export const curveOf = (curve: CurveChoice): TorqueCurve => {
  if (curve === 'lines') return { kind: 'polyline', cycleSpanRad: 2 * Math.PI, vertices: LINES_CORNERS.map(([deg, torqueNm]) => [deg * DEG, torqueNm] as const) };
  if (curve === 'engine') return { kind: 'engine', engine: ENGINE_RIG };
  return { kind: 'harmonic', cycleSpanRad: 2 * Math.PI, meanTorqueNm: 1000, harmonics: [{ order: 2, cosNm: 0, sinNm: 400 }, { order: 4, cosNm: -150, sinNm: 0 }] };
};
export const energyParamsOf = (curve: CurveChoice): D02Params => ({ curve: curveOf(curve), load: { kind: 'mean' } });
/** The rig's torque curve carries the inertia forces of its own speed, which the speed control of Explore does not change. */
export const ENGINE_NOTE = `The engine rig’s torque curve is worked out at ${(ENGINE_RIG.crankSpeedRadS / RPM).toFixed(1)} rev/min and is used unchanged at whatever speed you set.`;

// ---- What the learner can set.
export type Statement = 'midpoint' | 'at-angle';
export const STATEMENT_CHOICES: readonly (readonly [Statement, string])[] = [['midpoint', 'The middle speed'], ['at-angle', 'The speed at a named angle']];
export interface Settings {
  readonly curve: CurveChoice;
  readonly statement: Statement;
  readonly inertiaKgM2: number;
  readonly speedRevMin: number;
  /** Where the speed is stated; read only when it is stated at a named angle. */
  readonly angleDeg: number;
  readonly allowedPct: number;
  readonly thetaDeg: number;
}

/** The middle speed of the lesson and the change allowed there, in total. */
export const RATED_REV_MIN = 300;
export const RATED_PCT = 2;
/** The speed stated at the fastest point in the third activity. */
export const SLOW_REV_MIN = 90;

export const paramsOf = (s: Settings): D03Params => ({
  energy: energyParamsOf(s.curve), inertiaKgM2: s.inertiaKgM2,
  speed: s.statement === 'midpoint' ? { kind: 'midpoint', speedRadS: s.speedRevMin * RPM } : { kind: 'at-angle', angleRad: s.angleDeg * DEG, speedRadS: s.speedRevMin * RPM },
});

/** The last cases solved: the model keeps each run's speed curve, so reading many angles solves once. */
const solved = new Map<string, Outcome<D03Run>>();
export function solve(params: D03Params): Outcome<D03Run> {
  const key = JSON.stringify(params);
  let outcome = solved.get(key);
  if (!outcome) {
    outcome = d03Run(params);
    if (solved.size >= 48) solved.delete(solved.keys().next().value!);
    solved.set(key, outcome);
  }
  return outcome;
}
export const runOf = (s: Settings): Outcome<D03Run> => solve(paramsOf(s));
/** The run of settings that are known to complete the turn. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function completed(s: Settings): D03Run {
  const r = runOf(s);
  if (r.status !== 'valid') throw new Error('D03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data!;
}

const energyRunOf = (curve: CurveChoice): D02CurveRun => {
  const r = d02Run(energyParamsOf(curve));
  if (r.status !== 'valid' || r.data!.kind !== 'curve') throw new Error('D03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D02CurveRun;
};
const first = energyRunOf('formula');
const fluctuation = first.fluctuationOfEnergyJ.valueSI!;
const fastest = first.energyMax;
if (fastest.status !== 'valid') throw new Error('D03 view: no highest energy');
/** The angle of the highest stored energy of the first curve, in degrees. */
export const FASTEST_DEG = fastest.angleRad / DEG;
const inertiaAt = (coefficient: number): number => (inertiaFor(fluctuation, RATED_REV_MIN * RPM, coefficient).data as { inertiaKgM2: number }).inertiaKgM2;
/** The flywheel that keeps the lesson's machine inside the allowed change, and one twenty times lighter. */
export const SIZED_INERTIA = inertiaAt(RATED_PCT / 100);
export const LIGHT_INERTIA = inertiaAt(0.4);

export type Activity = 1 | 2 | 3;
const base: Settings = { curve: 'formula', statement: 'midpoint', inertiaKgM2: 20, speedRevMin: RATED_REV_MIN, angleDeg: 0, allowedPct: RATED_PCT, thetaDeg: 0 };
export const PRESETS: Readonly<Record<Activity, Settings>> = {
  1: base,
  2: { ...base, inertiaKgM2: SIZED_INERTIA },
  // The cursor starts just past the angle where the speed is given, so that there is a speed to read at every flywheel.
  3: { ...base, statement: 'at-angle', inertiaKgM2: 12, speedRevMin: SLOW_REV_MIN, angleDeg: FASTEST_DEG, thetaDeg: Math.ceil(FASTEST_DEG) },
};
export const INERTIA_STEPS = [2, 5, 10, 20, 40] as const;
export const ALLOWED_STEPS = [1, 4, 2] as const;
export const TOO_LIGHT_STEPS = [10, 9, 8] as const;

export const SECONDS_PER_CYCLE = 6;
export const PLAY_BADGE = 'Slowed';

// ---- Text of numbers: four significant figures, a true minus sign.
export function fig(x: number, decimals: number): string {
  const body = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(body) !== 0 ? '−' : '') + body;
}
/** Decimals that show four significant figures. */
export function decimalsFor(x: number, digits = 4): number {
  if (x === 0 || !Number.isFinite(x)) return 0;
  const exponent = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
  return Math.max(0, digits - 1 - exponent);
}
export const sig = (x: number, digits = 4): string => (Math.abs(x) < 1e-9 ? '0' : fig(x, decimalsFor(x, digits)));
export const signed = (x: number, digits = 4): string => (x > 1e-9 ? '+' : '') + sig(x, digits);
export const rpm = (radS: number): number => radS / RPM;

export type Rows = readonly (readonly [string, string])[];

/** The four quantities of a run. Where the model gives no number, its sentence stands in the place of one. */
export function readouts(outcome: Outcome<D03Run>): Rows {
  // A flywheel too light for the middle speed gives a part of a run: the swing, but no speeds.
  const run = outcome.data as Partial<D03Run> | undefined, message = outcome.diagnostics[0]?.message ?? '';
  const speed = (n: D03Run['speedMaxRadS'] | undefined) => (n?.status === 'valid' ? `${sig(rpm(n.valueSI!))} rev/min` : (n?.reason ?? message));
  const ratio = run?.coefficientOfFluctuationOfSpeed;
  return [
    ['Fluctuation of energy', run?.fluctuationOfEnergyJ !== undefined ? `${sig(run.fluctuationOfEnergyJ)} J` : message],
    ['Coefficient of fluctuation of speed', ratio?.status === 'valid' ? sig(ratio.valueSI!) : (ratio?.reason ?? message)],
    ['Highest speed', speed(run?.speedMaxRadS)],
    ['Lowest speed', speed(run?.speedMinRadS)],
  ];
}

/** The further readings: the two kinds of average, the time and what the flywheel holds. The smallest inertia is left out where it would answer an open guess. */
export function moreReadouts(outcome: Outcome<D03Run>, smallest = true): Rows {
  const run = outcome.data as Partial<D03Run> | undefined;
  if (!run) return [];
  const rows: (readonly [string, string])[] = [];
  const mid = run.speedMidRadS, mean = run.timeMeanSpeedRadS, time = run.cycleTimeS, held = run.flywheelEnergyAtMidJ;
  if (mid?.status === 'valid') rows.push(['Middle speed', `${sig(rpm(mid.valueSI!))} rev/min`]);
  if (mean?.status === 'valid') rows.push(['Time-average speed', `${sig(rpm(mean.valueSI!))} rev/min`]);
  if (mid?.status === 'valid' && mean?.status === 'valid') rows.push(['Time average compared with the middle speed', `${fig((100 * (mean.valueSI! - mid.valueSI!)) / mid.valueSI!, 4)} %`]);
  if (time?.status === 'valid') rows.push(['Time for one cycle', `${sig(time.valueSI!)} s`]);
  if (held?.status === 'valid') {
    rows.push(['Energy the flywheel holds at the middle speed', `${sig(held.valueSI!)} J`]);
    rows.push(['Swing as a share of that energy', `${sig((100 * run.fluctuationOfEnergyJ!) / held.valueSI!)} %`]);
  }
  if (smallest) rows.push(['The flywheel must have more than', `${sig(run.smallestInertiaKgM2!)} kg·m²`]);
  return rows;
}

/** The inertia that would hold the speed inside the allowed change, and the band it gives. Empty without a swing or a middle speed. */
export function sizingOf(s: Settings): Rows {
  const run = runOf({ ...s, statement: 'midpoint' }).data;
  if (run?.fluctuationOfEnergyJ === undefined || run.fluctuationOfEnergyJ <= 0) return [];
  const w = s.speedRevMin * RPM, sized = inertiaFor(run.fluctuationOfEnergyJ, w, s.allowedPct / 100);
  if (sized.status !== 'valid') return [];
  const inertia = sized.data!.inertiaKgM2, band = runOf({ ...s, statement: 'midpoint', inertiaKgM2: inertia });
  const speed = (n: D03Run['speedMaxRadS'] | undefined) => (n?.status === 'valid' ? `${sig(rpm(n.valueSI!))} rev/min` : (n?.reason ?? ''));
  return [
    [`Inertia for ${plain(s.allowedPct)} % in total`, `${sig(inertia)} kg·m²`],
    ['Lowest speed with it', speed(band.data?.speedMinRadS)],
    ['Highest speed with it', speed(band.data?.speedMaxRadS)],
  ];
}
export const plain = (x: number): string => (x < 0 ? '−' : '') + String(Number(Math.abs(x).toFixed(6)));

/** One sentence saying where the machine stands. */
export function stateSentence(outcome: Outcome<D03Run>): string {
  if (outcome.status !== 'valid') return outcome.diagnostics.map((d) => d.message).join(' ');
  const run = outcome.data as D03Run, high = run.speedMaxRadS, low = run.speedMinRadS;
  if (high.status !== 'valid' || low.status !== 'valid') return outcome.diagnostics.map((d) => d.message).join(' ');
  if (run.fluctuationOfEnergyJ === 0) return outcome.diagnostics.map((d) => d.message).join(' ');
  return `The speed runs from ${sig(rpm(low.valueSI!))} to ${sig(rpm(high.valueSI!))} rev/min in each cycle.`;
}

// ---- The readings at one crank angle.
export interface Reading {
  readonly thetaDeg: number;
  readonly energyJ: number;
  /** Null past the point where the machine stops. */
  readonly speedRadS: number | null;
  readonly estimateRadS: number | null;
  readonly flywheelJ: number | null;
  readonly timeS: number | null;
}
const energyAt = (run: D03Run, thetaDeg: number): number => (d02Query(run.energyRun, thetaDeg * DEG).data as D02Query).storedEnergyJ!.valueSI!;
/** The angle of the end of a cycle is the end, not the start of the next. */
const angleOf = (run: D03Run, thetaDeg: number): number => {
  const span = (run.energyRun as D02CurveRun).cycleSpanRad;
  return Math.abs(thetaDeg - span / DEG) < 1e-7 ? span : thetaDeg * DEG;
};
export function readingAt(run: D03Run, thetaDeg: number): Reading {
  const energyJ = energyAt(run, thetaDeg), r = d03Query(run, angleOf(run, thetaDeg));
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('D03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  const value = (n: { status: string; valueSI: number | null }) => (n.status === 'valid' ? n.valueSI! : null);
  const d = r.data!;
  return { thetaDeg, energyJ, speedRadS: value(d.speedRadS), estimateRadS: value(d.speedLinearisedRadS), flywheelJ: value(d.flywheelEnergyJ), timeS: value(d.timeFromRefS) };
}

/** In a stopped run the angles before the one where the speed is given belong to the next turn, which the machine never reaches. */
const before = (run: D03Run, thetaDeg: number): boolean => run.stallAngleRad !== undefined && run.params.speed.kind === 'at-angle' && thetaDeg * DEG < run.params.speed.angleRad - 1e-9;
const speedText = (radS: number | null, none: string): string => (radS === null ? none : `${sig(rpm(radS))} rev/min (${sig(radS)} rad/s)`);
/** The values beside the cursor. The estimate is shown only when asked for. */
export function cursorRows(run: D03Run, thetaDeg: number, showEstimate: boolean): Rows {
  const p = readingAt(run, thetaDeg), none = before(run, thetaDeg) ? 'not reached' : 'the machine has stopped';
  return [
    ['Crank angle', `${sig(p.thetaDeg)}°`],
    ['Stored energy', `${signed(p.energyJ)} J`],
    ['Speed', speedText(p.speedRadS, none)],
    ...(showEstimate ? [['Estimate, approximate', speedText(p.estimateRadS, none)] as const] : []),
  ];
}

// ---- Plots. Both share the crank-angle axis.
export interface Point { readonly deg: number; readonly value: number }
export interface Range { readonly min: number; readonly max: number }
export interface Marker { readonly deg: number; readonly value: number; readonly kind: 'high' | 'low'; readonly label: string; readonly valueText: string }

/** A round step at or above the value. */
const niceUp = (top: number): number => {
  const power = 10 ** Math.floor(Math.log10(top));
  return [1, 2, 2.5, 5, 10].map((k) => k * power).find((x) => x >= top * (1 - 1e-9))!;
};
/** Round limits that hold all the values, with the zero kept only when the values reach it. */
export function rangeAround(values: readonly number[]): Range {
  const low = Math.min(...values), high = Math.max(...values);
  const span = high - low > 1e-9 ? high - low : Math.max(Math.abs(high), 1) * 0.02;
  const step = niceUp(span / 4);
  const min = Math.floor(low / step + 1e-9) * step, max = Math.ceil(high / step - 1e-9) * step;
  return max - min > 1e-9 ? { min, max } : { min: min - step, max: max + step };
}
export function ticksOf(spanDeg: number): readonly number[] {
  const step = spanDeg <= 360 ? 30 : spanDeg <= 720 ? 60 : 360 * Math.ceil(spanDeg / 360 / 12);
  return Array.from({ length: Math.floor(spanDeg / step + 1e-7) + 1 }, (_, i) => i * step);
}
export function angleLabel(spanDeg: number): string {
  const turns = spanDeg / 360;
  return `Crank angle (degrees); ${Math.abs(turns - 1) < 1e-7 ? 'one turn' : `one cycle of ${sig(turns)} turns`}`;
}

/** Every second degree, with each crossing and corner of the energy curve, and the ends of a stopped run. */
export function samplesOf(run: D03Run, stepDeg = 2): readonly number[] {
  const energy = run.energyRun as D02CurveRun, spanDeg = energy.cycleSpanRad / DEG;
  const extra = [...energy.breakpointsRad.map((a) => a / DEG)];
  if (run.stallAngleRad !== undefined) {
    extra.push((run.stallAngleRad / DEG) % spanDeg, ((run.params.speed as { angleRad: number }).angleRad / DEG) % spanDeg);
  }
  const all = [...Array.from({ length: Math.floor(spanDeg / stepDeg + 1e-7) + 1 }, (_, i) => i * stepDeg), ...extra, spanDeg].sort((a, b) => a - b);
  return all.filter((v, i) => i === 0 || v - all[i - 1]! > 1e-6);
}

export interface EnergyPlot {
  readonly title: string; readonly yLabel: string; readonly xLabel: string; readonly spanDeg: number; readonly ticksDeg: readonly number[]; readonly y: Range;
  readonly energy: readonly Point[];
  /** The highest and lowest points; the speed plot carries its own below them. */
  readonly markers: readonly Marker[];
  readonly alt: string;
}
/** Where the energy is highest and where it is lowest, over one cycle. */
function extremePoints(run: D03Run): readonly { readonly deg: number; readonly value: number; readonly kind: 'high' | 'low' }[] {
  const energy = run.energyRun as D02CurveRun, high = energy.energyMax, low = energy.energyMin;
  if (high.status !== 'valid' || low.status !== 'valid' || run.fluctuationOfEnergyJ <= 0) return [];
  const tie = 1e-9 * Math.max(run.fluctuationOfEnergyJ, 1);
  return energy.crossingsRad.flatMap((a, i) => {
    const value = energy.energyAtCrossingsJ[i]!;
    const kind = Math.abs(value - high.valueJ) <= tie ? 'high' : Math.abs(value - low.valueJ) <= tie ? 'low' : null;
    return kind ? [{ deg: a / DEG, value, kind }] : [];
  });
}
const listed = (items: readonly string[]): string => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
export function energyPlot(run: D03Run, options: { readonly y?: Range } = {}): EnergyPlot {
  const spanDeg = (run.energyRun as D02CurveRun).cycleSpanRad / DEG;
  const energy = samplesOf(run).map((deg) => ({ deg, value: energyAt(run, deg) }));
  const markers: Marker[] = extremePoints(run).map((m) => ({ ...m, label: m.kind === 'high' ? 'highest' : 'lowest', valueText: `${signed(m.value)} J` }));
  const of = (kind: 'high' | 'low') => markers.filter((m) => m.kind === kind);
  const words = (kind: 'high' | 'low') => (of(kind).length ? ` It is ${kind === 'high' ? 'highest' : 'lowest'}, ${of(kind)[0]!.valueText}, at ${listed(of(kind).map((m) => `${sig(m.deg)}°`))}.` : '');
  return {
    title: 'Stored energy against crank angle', yLabel: 'Stored energy (J)', xLabel: angleLabel(spanDeg), spanDeg, ticksDeg: ticksOf(spanDeg),
    y: options.y ?? rangeAround(energy.map((p) => p.value)), energy, markers,
    alt: `The stored energy starts at 0 and returns to it at the end of the cycle.${words('high')}${words('low')}`,
  };
}

export interface SpeedPlot {
  readonly title: string; readonly yLabel: string; readonly xLabel: string; readonly spanDeg: number; readonly ticksDeg: readonly number[]; readonly y: Range;
  /** The unit of every speed of this plot. */
  readonly unit: SpeedUnit;
  /** The exact speed. More than one piece only where a stopped run wraps past the end of the cycle. */
  readonly exact: readonly (readonly Point[])[];
  /** The straight-line estimate. */
  readonly estimate: readonly (readonly Point[])[];
  readonly estimateLabel: string;
  /** The speed band; null where the machine stops or the model gives no speeds. */
  readonly band: { readonly low: number; readonly high: number } | null;
  readonly midpoint: number | null;
  readonly timeMean: number | null;
  /** The fastest and slowest points, each under the energy point of the same angle. */
  readonly markers: readonly Marker[];
  /** Where the curve ends at nothing. */
  readonly stop: { readonly deg: number; readonly label: string } | null;
  /** The estimate less the exact speed, magnified. */
  readonly gap: { readonly points: readonly (readonly Point[])[]; readonly y: Range; readonly title: string } | null;
  readonly alt: string;
}
export type SpeedUnit = 'rev/min' | 'rad/s';
export function speedPlot(run: D03Run, options: { readonly y?: Range; readonly unit?: SpeedUnit } = {}): SpeedPlot {
  const unit = options.unit ?? 'rev/min', shown = (radS: number): number => (unit === 'rad/s' ? radS : rpm(radS));
  const spanDeg = (run.energyRun as D02CurveRun).cycleSpanRad / DEG;
  const readings = samplesOf(run).map((deg) => readingAt(run, deg));
  const pieces = (value: (r: Reading) => number | null): Point[][] => {
    const out: Point[][] = [];
    let open: Point[] | null = null;
    for (const r of readings) {
      const v = value(r);
      if (v === null) { open = null; continue; }
      if (!open) out.push(open = []);
      open.push({ deg: r.thetaDeg, value: v });
    }
    return out;
  };
  const exact = pieces((r) => (r.speedRadS === null ? null : shown(r.speedRadS)));
  const estimate = pieces((r) => (r.speedRadS === null || r.estimateRadS === null ? null : shown(r.estimateRadS)));
  const gapPoints = pieces((r) => (r.speedRadS === null || r.estimateRadS === null ? null : shown(r.estimateRadS - r.speedRadS)));
  const stopped = run.stallAngleRad !== undefined;
  const high = run.speedMaxRadS, low = run.speedMinRadS, mid = run.speedMidRadS, mean = run.timeMeanSpeedRadS;
  const band = !stopped && high.status === 'valid' && low.status === 'valid' ? { low: shown(low.valueSI!), high: shown(high.valueSI!) } : null;
  const markers: Marker[] = !band ? [] : extremePoints(run).map((m) => {
    const value = m.kind === 'high' ? band.high : band.low;
    return { deg: m.deg, value, kind: m.kind, label: m.kind === 'high' ? 'fastest' : 'slowest', valueText: `${sig(value)} ${unit}` };
  });
  const stop = stopped ? { deg: (run.stallAngleRad! / DEG) % spanDeg, label: 'stops here' } : null;
  const values = [...exact, ...estimate].flat().map((p) => p.value);
  const gaps = gapPoints.flat().map((p) => p.value);
  const of = (kind: 'high' | 'low') => listed(markers.filter((m) => m.kind === kind).map((m) => `${sig(m.deg)}°`));
  const alt = stop
    ? `The speed curve starts at ${sig((run.params.speed as { angleRad: number }).angleRad / DEG)}° at ${sig(shown(run.params.speed.speedRadS))} ${unit}, falls, and reaches zero at ${sig(stop.deg)}°, before the turn is complete.`
    : band && markers.length
      ? `The speed runs from ${sig(band.low)} to ${sig(band.high)} ${unit}. It is fastest at ${of('high')} and slowest at ${of('low')}.`
      : band ? `The speed is steady at ${sig(band.high)} ${unit}.` : 'No speed curve.';
  return {
    title: 'Speed against crank angle', yLabel: `Speed (${unit})`, unit, xLabel: angleLabel(spanDeg), spanDeg, ticksDeg: ticksOf(spanDeg),
    y: options.y ?? rangeAround(stop ? [0, ...values] : values),
    exact, estimate, estimateLabel: 'approximate', band,
    midpoint: !stopped && mid.status === 'valid' ? shown(mid.valueSI!) : null,
    timeMean: mean.status === 'valid' ? shown(mean.valueSI!) : null,
    markers, stop,
    gap: gaps.length ? { points: gapPoints, y: rangeAround([0, ...gaps]), title: `Estimate less exact speed (${unit}), magnified` } : null,
    alt,
  };
}

/** The plot with its curves drawn only as far as an angle: what a learner has traced while a guess about the fastest point is open. The band's levels stay. */
export function tracedTo(plot: SpeedPlot, deg: number): SpeedPlot {
  const cut = (pieces: readonly (readonly Point[])[]) => pieces.map((piece) => piece.filter((p) => p.deg <= deg + 1e-6)).filter((piece) => piece.length > 0);
  return { ...plot, exact: cut(plot.exact), estimate: cut(plot.estimate), markers: [], gap: plot.gap && { ...plot.gap, points: cut(plot.gap.points) } };
}

/** The largest gap of the estimate about the middle speed, as words; empty where the model gives none. */
export function gapSentence(run: D03Run): string {
  const gap = largestEstimateGapRadS(run), mid = run.speedMidRadS;
  if (gap.status !== 'valid' || mid.status !== 'valid') return '';
  return `The estimate is never more than ${sig(rpm(gap.valueSI!))} rev/min away, ${sig((100 * gap.valueSI!) / mid.valueSI!, 2)} % of the middle speed.`;
}

/** Axes are held still while a guided activity changes its flywheel: taken from the flywheels the activity steps through. */
export function axesOf(activity: Activity): { readonly energy: Range; readonly speed: Range } {
  const preset = PRESETS[activity];
  const inertias: readonly number[] = activity === 1 ? INERTIA_STEPS : activity === 2 ? [SIZED_INERTIA, LIGHT_INERTIA] : [preset.inertiaKgM2, ...TOO_LIGHT_STEPS];
  const runs = inertias.map((inertiaKgM2) => runOf({ ...preset, inertiaKgM2 }).data as D03Run);
  const speeds = runs.flatMap((r) => [r.speedMaxRadS, r.speedMinRadS].flatMap((n) => (n.status === 'valid' ? [rpm(n.valueSI!)] : [])));
  return {
    energy: energyPlot(runs[0]!).y,
    speed: rangeAround(runs.some((r) => r.stallAngleRad !== undefined) ? [0, ...speeds, preset.speedRevMin] : speeds),
  };
}

// ---- The flywheel drawing: a disc with a mark turned to the cursor, counter-clockwise, x to the right and y up. Its size says nothing of I.
export function flywheelPose(thetaDeg: number): { readonly centre: readonly [number, number]; readonly radius: number; readonly mark: readonly [number, number] } {
  return { centre: [0, 0], radius: 1, mark: [Math.cos(thetaDeg * DEG), Math.sin(thetaDeg * DEG)] };
}

// ---- The table of the accessible view.
export const TABLE_HEAD = ['Crank angle (degrees)', 'Stored energy (J)', 'Speed (rad/s)', 'Speed (rev/min)', 'Estimate, approximate (rad/s)', 'Estimate, approximate (rev/min)'] as const;
export const tableRows = (run: D03Run): readonly (readonly string[])[] =>
  samplesOf(run, 10).map((deg) => {
    const p = readingAt(run, deg), none = before(run, deg) ? 'not reached' : 'stopped';
    const pair = (radS: number | null) => (radS === null ? [none, none] : [sig(radS), sig(rpm(radS))]);
    return [sig(deg), signed(p.energyJ), ...pair(p.speedRadS), ...pair(p.speedRadS === null ? null : p.estimateRadS)];
  });

// ---- The controls. Guided activities show their own handles; Explore shows all.
export type Key = 'thetaDeg' | 'inertiaKgM2' | 'speedRevMin' | 'allowedPct' | 'angleDeg';
export interface Control { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number }
export const CONTROLS: Readonly<Record<Key, Control>> = {
  thetaDeg: { label: 'Crank angle', unit: 'degrees', min: 0, max: 360, step: 1 },
  inertiaKgM2: { label: 'Flywheel inertia', unit: 'kg·m²', min: 0.1, max: 40, step: 1 },
  speedRevMin: { label: 'Speed', unit: 'rev/min', min: 60, max: 600, step: 10 },
  allowedPct: { label: 'Allowed change of speed, in total', unit: '%', min: 0.5, max: 10, step: 0.5 },
  angleDeg: { label: 'Angle where the speed is stated', unit: 'degrees', min: 0, max: 359, step: 1 },
};
/** The inertia steps by tenths below 1 and by ones from there. */
export const inertiaStep = (value: number): number => (value < 1 ? 0.1 : 1);
export const EXPLORE_KEYS: readonly Key[] = ['thetaDeg', 'inertiaKgM2', 'speedRevMin', 'allowedPct', 'angleDeg'];

export type Texts = Readonly<Record<Key, string>>;
export const textsOf = (s: Settings): Texts => ({
  thetaDeg: String(s.thetaDeg), inertiaKgM2: String(Number(s.inertiaKgM2.toFixed(6))), speedRevMin: String(s.speedRevMin), allowedPct: String(s.allowedPct), angleDeg: String(Number(s.angleDeg.toFixed(3))),
});
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<Key, string>> }
/** Reads the typed values. Either there are settings, or there are messages and the caller keeps the previous picture. A value whose text
 * is that of the kept setting keeps its full precision. */
export function read(texts: Texts, kept: Settings): Entry {
  const errors: Partial<Record<Key, string>> = {}, was = textsOf(kept);
  const value: Record<Key, number> = { thetaDeg: kept.thetaDeg, inertiaKgM2: kept.inertiaKgM2, speedRevMin: kept.speedRevMin, allowedPct: kept.allowedPct, angleDeg: kept.angleDeg };
  for (const key of EXPLORE_KEYS) {
    if (texts[key] === was[key]) continue;
    const c = CONTROLS[key], x = parseNumber(texts[key]);
    if (x === null) errors[key] = 'Enter a number.';
    else if (x < c.min || x > c.max) errors[key] = `Use from ${c.min} to ${c.max}.`;
    else value[key] = x;
  }
  return Object.keys(errors).length ? { settings: null, errors } : { settings: { ...kept, ...value }, errors };
}

// ---- A kept run beside the present one (master U5): the inputs that differ, and the four readings of each.
export function changedInputs(kept: Settings, now: Settings): string {
  const curveName = (c: CurveChoice) => CURVE_CHOICES.find(([k]) => k === c)![1], statementName = (c: Statement) => STATEMENT_CHOICES.find(([k]) => k === c)![1];
  const changes: string[] = [];
  if (kept.curve !== now.curve) changes.push(`Torque curve: ${curveName(kept.curve)} → ${curveName(now.curve)}`);
  if (kept.statement !== now.statement) changes.push(`Given speed: ${statementName(kept.statement)} → ${statementName(now.statement)}`);
  const keys: readonly Key[] = now.statement === 'at-angle' ? ['inertiaKgM2', 'speedRevMin', 'angleDeg'] : ['inertiaKgM2', 'speedRevMin'];
  for (const key of keys) {
    const c = CONTROLS[key], text = (x: number) => `${sig(x)}${c.unit === 'degrees' ? '°' : ` ${c.unit}`}`;
    if (Math.abs(kept[key] - now[key]) > 1e-9) changes.push(`${c.label}: ${text(kept[key])} → ${text(now[key])}`);
  }
  return changes.length ? `${changes.join('. ')}.` : 'No input has changed.';
}
export const compareRows = (kept: Outcome<D03Run>, now: Outcome<D03Run>): readonly (readonly string[])[] => {
  const after = readouts(now);
  return readouts(kept).map(([name, value], i) => [name, value, after[i]![1]]);
};

// ---- What an activity shows after its first action. Every number is the model's.
const coefficientText = (s: Settings) => sig(completed(s).coefficientOfFluctuationOfSpeed.valueSI!);
const sizedFor = (pct: number) => (inertiaFor(fluctuation, RATED_REV_MIN * RPM, pct / 100).data as { inertiaKgM2: number }).inertiaKgM2;
const bandOf = (run: D03Run) => ({ low: rpm(run.speedMinRadS.valueSI!), high: rpm(run.speedMaxRadS.valueSI!) });
const extremeDegs = (run: D03Run, kind: 'high' | 'low') => extremePoints(run).filter((p) => p.kind === kind).map((p) => p.deg);

export function observation(activity: Activity): string {
  if (activity === 1) {
    const run = completed(PRESETS[1]), band = bandOf(completed({ ...PRESETS[1], inertiaKgM2: SIZED_INERTIA }));
    const steps = INERTIA_STEPS.map((inertiaKgM2) => coefficientText({ ...PRESETS[1], inertiaKgM2 }));
    const [tight, wide, rated] = ALLOWED_STEPS.map(sizedFor);
    return `The swing of energy stays ${sig(run.fluctuationOfEnergyJ)} J. Cₛ falls: ${listed(steps)}. For ${RATED_PCT} % in total you need ${sig(rated!)} kg·m², which keeps the speed between ${fig(band.low, 1)} and ${fig(band.high, 1)} rev/min. `
      + `For ${ALLOWED_STEPS[0]} % you need ${sig(tight!)} kg·m², and for ${ALLOWED_STEPS[1]} % you need ${sig(wide!)} kg·m².`;
  }
  if (activity === 2) {
    const sized = completed(PRESETS[2]), light = completed({ ...PRESETS[2], inertiaKgM2: LIGHT_INERTIA });
    const share = (run: D03Run) => (100 * largestEstimateGapRadS(run).valueSI!) / run.speedMidRadS.valueSI!;
    const [high, low] = [extremeDegs(sized, 'high')[0]!, extremeDegs(sized, 'low')[0]!];
    return `The shaft is fastest at ${sig(high)}°, where the stored energy is highest, and slowest at ${sig(low)}°. Half a turn later both happen again. The estimate here starts from the slowest point and divides by I ω_mid. `
      + `With the sized flywheel it is never more than ${fig(share(sized), 3)} % of the middle speed away. With the light one, twenty times lighter, it is up to ${fig(share(light), 1)} % away.`;
  }
  const preset = PRESETS[3], run = completed(preset), at = (inertiaKgM2: number) => runOf({ ...preset, inertiaKgM2 });
  const [ten, nine, eight] = TOO_LIGHT_STEPS, stallDeg = (inertiaKgM2: number) => at(inertiaKgM2).data!.stallAngleRad! / DEG;
  const held = readingAt(at(eight).data as D03Run, preset.angleDeg).flywheelJ!;
  return `To finish a turn from this speed the flywheel must be more than ${sig(run.smallestInertiaKgM2)} kg·m². With ${preset.inertiaKgM2} kg·m² the lowest speed is ${sig(rpm(run.speedMinRadS.valueSI!))} rev/min, and with ${ten} kg·m² it is ${sig(rpm((at(ten).data as D03Run).speedMinRadS.valueSI!))} rev/min. `
    + `With ${nine} kg·m² the machine stops at ${fig(stallDeg(nine), 1)}°. With ${eight} kg·m² the flywheel holds ${sig(held)} J, but the turn takes ${sig(run.fluctuationOfEnergyJ)} J out before giving any back, and the machine stops at ${fig(stallDeg(eight), 1)}°.`;
}
/** The further line each activity offers. */
export function moreObservation(activity: Activity): string {
  if (activity === 1) {
    const run = completed(PRESETS[1]);
    return `If “${RATED_PCT} %” meant ${RATED_PCT} % above and below, the flywheel would be ${sig(sizedFor(2 * RATED_PCT))} kg·m². The ${PRESETS[1].inertiaKgM2} kg·m² wheel holds far more energy than it lends: the swing is only ${sig((100 * run.fluctuationOfEnergyJ) / run.flywheelEnergyAtMidJ.valueSI!)} % of what it holds at the middle speed.`;
  }
  if (activity === 2) {
    const below = (inertiaKgM2: number) => {
      const run = completed({ ...PRESETS[2], inertiaKgM2 });
      return fig((100 * (run.speedMidRadS.valueSI! - run.timeMeanSpeedRadS.valueSI!)) / run.speedMidRadS.valueSI!, 4);
    };
    return `The time-average speed is ${below(SIZED_INERTIA)} % below the middle speed with the sized flywheel and ${below(LIGHT_INERTIA)} % below it with the light one.`;
  }
  const smallest = completed(PRESETS[3]).smallestInertiaKgM2;
  const stall = runOf({ ...PRESETS[3], inertiaKgM2: 0.8 * smallest }).data!.stallAngleRad! / DEG;
  return `For this curve, a flywheel with 0.8 times the smallest inertia stops at ${fig(stall, 1)}° whatever the speed, because it then holds 0.8 of the swing.`;
}
