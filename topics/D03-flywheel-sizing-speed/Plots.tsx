// The plots of D03: the stored energy against crank angle, the speed under it with its band and its straight-line estimate, and the magnified
// gap between estimate and exact speed. Each takes the data view.ts has prepared and hands it to the shared LinePlot; nothing here computes a
// result. AlignedPlots puts plots of the same angle axis one under the other so that an angle is at the same place across the page in each.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotLine, PlotPoint, PlotSeries } from '../../src/shared/charts/LinePlot';
import { decimalsOf, niceStep, tickText, ticksOf } from '../../src/shared/charts/ticks';
import { fig, sig } from './view';
import type { EnergyPlot, Marker, Point, Range, SpeedPlot } from './view';

const points = (list: readonly Point[]): PlotPoint[] => list.map((p) => [p.deg, p.value]);
/** The pieces of a curve as one series that breaks between them. */
const joined = (pieces: readonly (readonly Point[])[]): (PlotPoint | null)[] => pieces.flatMap((piece, i) => [...(i ? [null] : []), ...points(piece)]);
const angleAxis = (plot: { xLabel: string; spanDeg: number; ticksDeg: readonly number[] }) =>
  ({ name: plot.xLabel, min: 0, max: plot.spanDeg, step: plot.ticksDeg[1]! - plot.ticksDeg[0]! });
const level = (spanDeg: number, value: number): PlotPoint[] => [[0, value], [spanDeg, value]];

/** The pattern of the hatched fill (lab.css uses it for the part below zero of the gap plot), so that it reads without colour. One for the page. */
export function HatchDefs() {
  return <svg className="d03-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <pattern id="d03-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="var(--marker)" fillOpacity="0.14" />
      <line x1="1" y1="0" x2="1" y2="7" stroke="var(--marker)" strokeWidth="2" strokeOpacity="0.6" />
    </pattern>
  </defs></svg>;
}

/**
 * The upright lines from the highest and lowest points. Only two carry a word, the first low and the high farthest from it, so that the words
 * do not run into each other on a phone; the legend line under the plots says that the other lines repeat them half a turn later.
 */
function markerLines(markers: readonly Marker[]): PlotLine[] {
  const low = markers.findIndex((m) => m.kind === 'low');
  let high = -1;
  markers.forEach((m, i) => { if (m.kind === 'high' && (high < 0 || Math.abs(m.deg - markers[low]!.deg) > Math.abs(markers[high]!.deg - markers[low]!.deg))) high = i; });
  return markers.map((m, i): PlotLine => ({ axis: 'x', at: m.deg, ...(i === low || i === high ? { label: m.label } : {}) }));
}

export interface Cursor {
  readonly deg: number;
  readonly values: readonly number[];
  /** Given: a slider under the plot moves the cursor, half a degree at a time. */
  readonly onMove?: (deg: number) => void;
  readonly label?: string;
  readonly text?: string;
}
const cursorOf = (cursor: Cursor | undefined) => (cursor
  ? { cursor: { x: cursor.deg, ys: cursor.values, ...(cursor.onMove ? { onMove: cursor.onMove, step: 0.5, label: cursor.label!, text: cursor.text! } : {}) } }
  : {});

export interface EnergyChartProps {
  readonly plot: EnergyPlot;
  readonly cursor?: Cursor;
  /** A dotted line at each highest and lowest point, and a dot on the curve. */
  readonly markers?: boolean;
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
}
export function EnergyChart({ plot, cursor, markers = true, height = 220, summary, testId }: EnergyChartProps) {
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? plot.alt} x={angleAxis(plot)} y={{ name: 'Stored energy', unit: 'J', ...plot.y }}
    series={[{ name: 'Stored energy', points: points(plot.energy), ...(markers ? { dots: plot.markers.map((m): PlotPoint => [m.deg, m.value]) } : {}) }]}
    lines={markers ? markerLines(plot.markers) : []} {...cursorOf(cursor)} />;
}

/** The words for the three level lines of the speed band. */
export const BAND_WORDS = ['highest', 'lowest', 'middle'] as const;
export interface SpeedChartProps {
  readonly plot: SpeedPlot;
  /** What the exact curve is called in the legend. */
  readonly name?: string;
  readonly cursor?: Cursor;
  /** The straight-line estimate, dashed. */
  readonly estimate?: boolean;
  /** The middle speed (dashed) and the time-average speed (dotted), as level lines of their own. */
  readonly averages?: boolean;
  /** A second run: a kept one, or a heavier flywheel. */
  readonly other?: { readonly name: string; readonly plot: SpeedPlot } | null;
  /** The lines from the fastest and slowest points, under those of the energy. */
  readonly markers?: boolean;
  /** The shaded band from the lowest to the highest speed, with a level line at each end and at the middle. */
  readonly band?: boolean;
  /** The words for the three level lines, when the band is tall enough to carry them. */
  readonly bandWords?: readonly [high: string, low: string, middle: string];
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
}
export function SpeedChart({ plot, name = 'Exact speed', cursor, estimate = false, averages = false, other, markers = true, band = true, bandWords = BAND_WORDS, height = 230, summary, testId }: SpeedChartProps) {
  const shaded = band ? plot.band : null;
  // The three words need about 20 px between their lines; on a flatter band the note under the plot names the lines instead.
  const tall = shaded !== null && ((shaded.high - shaded.low) / (plot.y.max - plot.y.min)) * (height - 70) >= 40;
  const lines: PlotLine[] = [
    ...(markers ? markerLines(plot.markers) : []),
    ...(plot.stop ? [{ axis: 'x', at: plot.stop.deg, label: plot.stop.label } as const] : []),
    ...(shaded ? [
      { axis: 'y', at: shaded.high, ...(tall ? { label: bandWords[0] } : {}) } as const,
      ...(tall ? [{ axis: 'y', at: shaded.low, label: bandWords[1] } as const] : []),
    ] : []),
    ...(shaded && plot.midpoint !== null && !averages ? [{ axis: 'y', at: plot.midpoint, ...(tall ? { label: bandWords[2] } : {}) } as const] : []),
  ];
  const series: PlotSeries[] = [
    // A stopped run has a dot where it starts to fall short: its last point, at nothing.
    { name, points: joined(plot.exact), ...(plot.stop ? { dots: [[plot.stop.deg, 0] as PlotPoint] } : {}) },
    ...(averages && plot.midpoint !== null && plot.timeMean !== null
      ? [{ name: 'Middle speed', points: level(plot.spanDeg, plot.midpoint) }, { name: 'Time-average speed', points: level(plot.spanDeg, plot.timeMean) }] : []),
    ...(estimate ? [{ name: `Estimate, ${plot.estimateLabel}`, points: joined(plot.estimate) }] : []),
    ...(other ? [{ name: other.name, points: joined(other.plot.exact) }] : []),
  ];
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? plot.alt} x={angleAxis(plot)} y={{ name: 'Speed', unit: plot.unit, ...plot.y }}
    series={series} lines={lines} {...(shaded ? { areas: [{ points: level(plot.spanDeg, shaded.high), level: shaded.low, above: 'speed band' }] } : {})} {...cursorOf(cursor)} />;
}

/** What stands under a speed plot: what the shading and the level lines are, in numbers. */
export function SpeedNote({ plot }: { plot: SpeedPlot }) {
  if (plot.stop) return <p className="d03-note">The curve ends where the machine stops, at {sig(plot.stop.deg)}°. There is no speed band.</p>;
  if (!plot.band) return null;
  return <p className="d03-note">Shaded: the speed band, from {sig(plot.band.low)} to {sig(plot.band.high)} {plot.unit}.{plot.midpoint === null ? '' : ` Dashed: the middle speed, ${sig(plot.midpoint)} ${plot.unit}.`}</p>;
}

/** The estimate less the exact speed, on an axis of its own so that a small gap can be seen. */
export function GapChart({ plot, height = 160, testId }: { plot: SpeedPlot; height?: number; testId?: string }) {
  const gap = plot.gap;
  if (!gap) return null;
  const line = joined(gap.points), flat = gap.points.flat();
  const low = Math.min(...flat.map((p) => p.value)), high = Math.max(...flat.map((p) => p.value));
  const words = `The estimate less the exact speed against crank angle. It runs from ${sig(low)} to ${sig(high)} ${plot.unit}.`;
  return <div className="d03-gap">
    <p className="d03-note">Magnified: the estimate less the exact speed. The whole axis below is only {fig(gap.y.max - gap.y.min, decimals(gap.y))} {plot.unit} tall.</p>
    <LinePlot {...(testId ? { testId } : {})} height={height} summary={words} x={angleAxis(plot)} y={{ name: 'Gap', unit: plot.unit, ...gap.y }}
      series={[{ name: 'Gap', points: line }]} areas={[{ points: line.filter((p): p is PlotPoint => p !== null), level: 0 }]} />
  </div>;
}
const decimals = ({ min, max }: Range): number => decimalsOf(niceStep(max - min, 4));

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
  return <div className="d03-stack">{plots.map((p, i) => <div key={p.key} style={{ paddingLeft: (most - chars[i]!) * 7.4 }}>{p.node}</div>)}</div>;
}
