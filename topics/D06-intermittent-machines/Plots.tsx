// The plots of D06: the torques on the flywheel shaft against its angle with the stored energy under them, the speed against time with the
// punch shaded, the falling force of one hole, and the speeds of a motor too small, hole by hole. Each takes the data view.ts has prepared and
// hands it to the shared LinePlot; nothing here computes a result. AlignedPlots puts plots of the same angle axis one under the other.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotLine, PlotPoint } from '../../src/shared/charts/LinePlot';
import type { PlotTableProps } from '../../src/shared/charts/PlotTable';
import { decimalsOf, niceStep, tickText, ticksOf } from '../../src/shared/charts/ticks';
import { fig, holesWords, roundRange, sig } from './view';
import type { AnglePlot, Point, Range, SlowdownPlot, SpeedPlot } from './view';

const points = (list: readonly Point[]): PlotPoint[] => list.map((p) => [p.deg, p.value]);
/** One gridline at each full turn of the flywheel; the plot labels as many as have room. */
const angleAxis = (plot: AnglePlot) => ({ name: 'Flywheel angle', unit: '°', min: 0, max: plot.spanDeg, step: 360 });
const turnsOf = (plot: AnglePlot) => plot.ticksDeg.length - 1;
/** The highest of the punch pulse and of the motor torque, as the curves have them. */
const peakOf = (list: readonly Point[]) => Math.max(...list.map((p) => p.value));

export interface TorqueChartProps {
  readonly plot: AnglePlot;
  readonly cursor?: { readonly deg: number; readonly value: number };
  readonly y?: Range;
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
  readonly table?: PlotTableProps;
}
/** A motor strong enough to follow the punch: its curve is the punch's own. */
export const motorFollows = ({ motor, punch }: AnglePlot): boolean => motor.length === punch.length && motor.every((m, i) => m.deg === punch[i]!.deg && m.value === punch[i]!.value);
/** What the motor's curve does: it follows the punch, holds one torque, or holds it until the flywheel is full. */
function motorWords(plot: AnglePlot): string {
  if (motorFollows(plot)) return 'the motor has power to spare and gives the same torque as the punch asks, while it asks it';
  const most = peakOf(plot.motor);
  return plot.motor.every((m) => m.value === most) ? `the motor gives ${sig(most)} N·m` : `the motor gives ${sig(most)} N·m until the flywheel is full again, then nothing`;
}
/**
 * What tells a spare motor's dashed line from the punch pulse where the two are narrow or lie on each other; null for a motor just big enough,
 * whose line runs level under the pulse and needs no words.
 */
export function motorNote(plot: AnglePlot): string | null {
  if (motorFollows(plot)) return 'The dashed motor line lies on the solid punch line: this motor gives the same torque as the punch takes, at the same angles.';
  const most = peakOf(plot.motor);
  if (plot.motor.every((m) => m.value === most)) return null;
  // The angle at which a motor with power to spare stops: the corner where its level line ends.
  return `Dashed, the motor: ${sig(most)} N·m up to ${sig(plot.motor[1]!.deg)}°, then nothing. Solid, the punch: ${sig(peakOf(plot.punch))} N·m up to ${sig(plot.punchDeg[1])}°.`;
}
export function MotorNote({ plot }: { plot: AnglePlot }) {
  const note = motorNote(plot);
  return note ? <p className="d06-note" data-testid="d06-motor-note">{note}</p> : null;
}
export const torqueWords = (plot: AnglePlot) =>
  `The torques on the flywheel shaft against its angle, over ${turnsOf(plot)} turns. The punch asks a flat pulse of ${sig(peakOf(plot.punch))} N·m over the first ${sig(plot.punchDeg[1])}° of ${sig(plot.spanDeg)}°; ${motorWords(plot)}.`;
/** The punch torque as its own corners give it, so that the pulse keeps its upright edges, and the motor torque dashed under it. */
export function TorqueChart({ plot, cursor, y = plot.torqueRange, height = 190, summary, testId, table }: TorqueChartProps) {
  const punch = points(plot.punch);
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? torqueWords(plot)} x={angleAxis(plot)} y={{ name: 'Torque', unit: 'N·m', ...y }}
    series={[{ name: 'Punch torque', points: punch }, { name: 'Motor torque', points: points(plot.motor) }]}
    areas={[{ points: punch, level: 0, above: 'the punch' }]} lines={[{ axis: 'x', at: plot.punchDeg[1], label: 'punch ends' }]}
    {...(cursor ? { cursor: { x: cursor.deg, ys: [cursor.value] } } : {})} {...(table ? { table } : {})} />;
}

export interface EnergyChartProps {
  readonly plot: AnglePlot;
  readonly cursor?: { readonly deg: number; readonly value: number };
  readonly kept?: AnglePlot | null;
  readonly y?: Range;
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
}
const lowestOf = (plot: AnglePlot) => Math.min(...plot.energy.map((p) => p.value));
export const energyWords = (plot: AnglePlot) => (plot.energy.every((p) => p.value === 0)
  ? 'The energy stored in the flywheel against its angle. It stays at zero: the motor gives what the punch takes as it takes it.'
  : `The energy stored in the flywheel against its angle, from zero at the start of the punch. It falls fast through the punch to ${sig(lowestOf(plot))} J and climbs slowly back to zero.`);
export function EnergyChart({ plot, cursor, kept, y = plot.energyRange, height = 180, summary, testId }: EnergyChartProps) {
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? energyWords(plot)} x={angleAxis(plot)} y={{ name: 'Stored energy', unit: 'J', ...y }}
    series={[{ name: kept ? 'Now' : 'Stored energy', points: points(plot.energy) }, ...(kept ? [{ name: 'Kept', points: points(kept.energy) }] : [])]}
    lines={[{ axis: 'y', at: lowestOf(plot), label: `lowest ${sig(lowestOf(plot))} J` }]} {...(cursor ? { cursor: { x: cursor.deg, ys: [cursor.value] } } : {})} />;
}

export interface SpeedChartProps {
  readonly plot: SpeedPlot;
  readonly cursor?: { readonly s: number; readonly value: number };
  readonly kept?: SpeedPlot | null;
  readonly y?: Range;
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
  readonly table?: PlotTableProps;
}
/** A motor that follows the punch leaves the flywheel at one speed. */
const steady = (plot: SpeedPlot) => !plot.stop && plot.bandRevMin.max - plot.bandRevMin.min < 0.05;
export const speedWords = (plot: SpeedPlot) => (plot.stop
  ? `The flywheel speed against time. It falls through the punch and reaches zero after ${fig(plot.stop.s, 2)} s, where the press stops.`
  : steady(plot) ? `The flywheel speed against time over one cycle of ${sig(plot.endS)} s. It stays at ${fig(plot.bandRevMin.max, 1)} rev/min.`
  : `The flywheel speed against time over one cycle of ${sig(plot.endS)} s. It falls from ${fig(plot.bandRevMin.max, 1)} to ${fig(plot.bandRevMin.min, 1)} rev/min while the punch works, in the first ${fig(plot.punchS[1], 2)} s, and then climbs back.`);
const timed = (plot: SpeedPlot) => plot.points.map((p): PlotPoint => [p.s, p.revMin]);
export function SpeedChart({ plot, cursor, kept, y, height = 200, summary, testId, table }: SpeedChartProps) {
  const range = y ?? (plot.stop ? roundRange(0, plot.bandRevMin.max, 0) : roundRange(plot.bandRevMin.min, plot.bandRevMin.max, 0));
  const end = Math.max(plot.endS, kept?.endS ?? 0);
  // The band from the lowest to the highest speed; a stopped run has none.
  const lines: PlotLine[] = plot.stop
    ? [{ axis: 'x', at: plot.stop.s, label: plot.stop.label }]
    : [{ axis: 'y', at: plot.bandRevMin.max }, { axis: 'y', at: plot.bandRevMin.min }];
  const series = [
    { name: kept ? 'Now' : 'Speed', points: timed(plot), ...(plot.stop ? { dots: [[plot.stop.s, 0] as PlotPoint] } : {}) },
    ...(kept ? [{ name: 'Kept', points: timed(kept) }] : []),
  ];
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? speedWords(plot)} x={{ name: 'Time', unit: 's', min: 0, max: end }} y={{ name: 'Speed', unit: 'rev/min', ...range }}
    series={series} lines={lines} areas={[{ points: [[plot.punchS[0], range.max], [plot.punchS[1], range.max]], level: range.min, above: plot.stop ? 'the punch, not finished' : 'the punch' }]}
    {...(cursor ? { cursor: { x: cursor.s, ys: [cursor.value] } } : {})} {...(table ? { table } : {})} />;
}

/** What stands under a speed plot: the band in numbers, or where the curve ends. */
export function SpeedNote({ plot }: { plot: SpeedPlot }) {
  if (plot.stop) return <p className="d06-note">The curve ends where the flywheel stops, {fig(plot.stop.s, 2)} s after the punch starts.</p>;
  if (steady(plot)) return <p className="d06-note">The speed stays at {fig(plot.bandRevMin.max, 1)} rev/min. Shaded: the time of the punch, {fig(plot.punchS[1], 2)} s.</p>;
  return <p className="d06-note">Dashed: the lowest and highest speeds, {fig(plot.bandRevMin.min, 1)} and {fig(plot.bandRevMin.max, 1)} rev/min. Shaded: the time of the punch, {fig(plot.punchS[1], 2)} s.</p>;
}

/** The force of one hole against the travel of the punch: a straight fall to zero, with the area under it. */
export function ForceChart({ forceKN, travelMm, summary }: { forceKN: number; travelMm: number; summary: string }) {
  const line: PlotPoint[] = [[0, forceKN], [travelMm, 0]];
  return <LinePlot height={240} summary={summary} x={{ name: 'Punch travel', unit: 'mm', min: 0, max: travelMm, step: travelMm / 4 }}
    y={{ name: 'Force', unit: 'kN', ...roundRange(0, forceKN, 0) }} series={[{ name: 'Punch force', points: line, dots: [line[0]!, line[1]!] }]} areas={[{ points: line, level: 0, above: 'energy of one hole' }]} />;
}

/** The speed at the start of each hole with a motor too small: it stays level until the next hole, a little lower each time. */
export function SlowdownChart({ plot, summary, testId, table }: { plot: SlowdownPlot; summary: string; testId?: string; table?: PlotTableProps }) {
  const last = plot.starts[plot.starts.length - 1]!, max = plot.starts[0]![1], end = Math.max(2, last[0] + 1);
  // Holes are counted: the axis steps in whole numbers.
  const step = end - 1 <= 25 ? 1 : niceStep(end - 1, 10);
  return <LinePlot {...(testId ? { testId } : {})} height={220} summary={summary} x={{ name: 'Hole number', min: 1, max: end, step }}
    y={{ name: 'Speed at the start', unit: 'rev/min', ...roundRange(0, max, 0) }}
    series={[{ name: 'Speed at the start of a hole', points: plot.steps.map(([a, b]): PlotPoint => [a, b]), dots: plot.starts.map(([a, b]): PlotPoint => [a, b]) }]}
    lines={plot.cut ? [] : [{ axis: 'x', at: plot.holes + 1, label: 'stops here' }]} {...(table ? { table } : {})} />;
}
export const slowdownWords = (plot: SlowdownPlot) =>
  `The speed at the start of each hole, in rev/min. It starts at ${fig(plot.starts[0]![1], 1)} and steps down at every hole: the press ${holesWords(plot.holes)}.`;

/** The characters of the widest tick label LinePlot gives a vertical axis of this range and height: it sets how far in the plot starts. */
function labelChars({ min, max }: Range, height: number): number {
  const step = niceStep(max - min, Math.floor((height - 70) / 34)), places = decimalsOf(step);
  return Math.max(1, ...ticksOf(min, max, step).map((v) => tickText(v, places).length));
}
export interface Stacked { readonly key: string; readonly y: Range; readonly height: number; readonly node: ReactNode }
/** Plots over one angle axis, one under the other. A plot with shorter tick labels is moved in by the difference, so the axes line up. */
export function AlignedPlots({ plots }: { plots: readonly Stacked[] }) {
  const chars = plots.map((p) => labelChars(p.y, p.height)), most = Math.max(...chars);
  // 7.4 px is the width LinePlot allows for one character of a tick label.
  return <div className="d06-stack">{plots.map((p, i) => <div key={p.key} style={{ paddingLeft: (most - chars[i]!) * 7.4 }}>{p.node}</div>)}</div>;
}
