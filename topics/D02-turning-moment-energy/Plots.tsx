// The plots of D02: the torque against crank angle with its load, the stored energy under it, and the bars of the area ledger. Each takes the
// data view.ts has prepared and hands it to the shared LinePlot; nothing here computes a result. AlignedPlots puts plots of the same angle axis
// one under the other so that an angle is at the same place across the page in each.
import type { ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotTableProps } from '../../src/shared/charts/PlotTable';
import type { PlotArea, PlotLine, PlotPoint } from '../../src/shared/charts/LinePlot';
import { decimalsOf, niceStep, tickText, ticksOf } from '../../src/shared/charts/ticks';
import { crossingLabels, ledgerPlot, signed } from './view';
import type { EnergyPlot, Point, Range, TorquePlot } from './view';
import type { AreasCurve } from './model';

const points = (list: readonly Point[]): PlotPoint[] => list.map((p) => [p.deg, p.value]);
const angleAxis = (plot: { xLabel: string; spanDeg: number; ticksDeg: readonly number[] }, stepDeg?: number) =>
  ({ name: plot.xLabel, min: 0, max: plot.spanDeg, step: stepDeg ?? plot.ticksDeg[1]! - plot.ticksDeg[0]! });
export interface Kept { readonly name: string; readonly points: readonly Point[] }

/** The pattern of the hatched fill (lab.css uses it for the part below a level), so that the two sides differ without colour. One for the page. */
export function HatchDefs() {
  return <svg className="d02-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <pattern id="d02-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="var(--marker)" fillOpacity="0.14" />
      <line x1="1" y1="0" x2="1" y2="7" stroke="var(--marker)" strokeWidth="2" strokeOpacity="0.6" />
    </pattern>
  </defs></svg>;
}

export interface TorqueChartProps {
  readonly plot: TorquePlot;
  /** The name of the torque curve in the legend, shown when there is more than one line. */
  readonly name?: string;
  readonly cursor?: { readonly deg: number; readonly value: number };
  /** Dotted upright lines, one under each crossing. */
  readonly crossingsDeg?: readonly number[];
  readonly kept?: Kept | null;
  /** Legend words for the areas above and below a level load. */
  readonly fills?: readonly [above: string, below: string];
  readonly stepDeg?: number;
  readonly height?: number;
  readonly summary?: string;
  readonly testId?: string;
}
export const LOAD_FILLS = ['+ above the load: energy taken in', '− below the load: energy given back'] as const;
/** The two sides named without what happens to the energy there, for where that would answer a guess still open. */
export const SIDE_FILLS = ['+ above the load', '− below the load'] as const;
export function TorqueChart({ plot, name = 'Engine torque', cursor, crossingsDeg = [], kept, fills = LOAD_FILLS, stepDeg, height = 230, summary, testId }: TorqueChartProps) {
  const torque = points(plot.torque);
  // A level load is a labelled line with the two areas against it; a load that changes is a second curve.
  const level = plot.load && plot.load.every((p) => Math.abs(p.value - plot.load![0]!.value) < 1e-6) ? plot.load[0]!.value : null;
  const lines: PlotLine[] = [...crossingsDeg.map((at): PlotLine => ({ axis: 'x', at })), ...(level === null ? [] : [{ axis: 'y', at: level, label: plot.loadLabel } as const])];
  const areas: PlotArea[] = level === null ? [] : [{ points: torque, level, above: fills[0], below: fills[1] }];
  const series = [
    { name, points: torque, ...(plot.corners.length ? { dots: points(plot.corners) } : {}) },
    ...(plot.load && level === null ? [{ name: 'Load torque', points: points(plot.load) }] : []),
    ...(kept ? [{ name: kept.name, points: points(kept.points) }] : []),
  ];
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary ?? plot.alt} x={angleAxis(plot, stepDeg)} y={{ name: 'Torque', unit: 'N·m', ...plot.y }}
    series={series} lines={lines} areas={areas} {...(cursor ? { cursor: { x: cursor.deg, ys: [cursor.value] } } : {})} />;
}

export interface EnergyChartProps {
  readonly plot: EnergyPlot;
  readonly cursor?: { readonly deg: number; readonly value: number };
  readonly kept?: Kept | null;
  /** A dotted line at each crossing with "high" or "low", and a dot on the curve. */
  readonly crossings?: boolean;
  /** Level lines at the highest and lowest stored energy, the two ends of the fluctuation. */
  readonly bracket?: boolean;
  /** The words for the level where the drawn turns end, when the energy does not come back to zero. */
  readonly endLabel?: string;
  readonly height?: number;
  readonly summary?: string;
  /** The exact values, closed under the plot. */
  readonly table?: PlotTableProps;
  readonly testId?: string;
}
export function EnergyChart({ plot, cursor, kept, crossings = true, bracket = true, endLabel = 'where the turn ends', height = 230, summary, table, testId }: EnergyChartProps) {
  const words = crossings ? crossingLabels(plot.markers, plot.spanDeg) : [];
  const lines: PlotLine[] = [
    ...(crossings ? plot.markers.map((m, i): PlotLine => ({ axis: 'x', at: m.deg, ...(words[i] ? { label: words[i] } : {}) })) : []),
    ...(bracket && plot.bracket ? [{ axis: 'y', at: plot.bracket.toJ, label: 'highest' } as const, { axis: 'y', at: plot.bracket.fromJ, label: 'lowest' } as const] : []),
    ...(plot.note ? [{ axis: 'y', at: plot.endJ, label: endLabel } as const] : []),
  ];
  const series = [
    { name: kept ? 'Now' : 'Stored energy', points: points(plot.energy), ...(crossings ? { dots: plot.markers.map((m): PlotPoint => [m.deg, m.value]) } : {}) },
    ...(kept ? [{ name: kept.name, points: points(kept.points) }] : []),
  ];
  return <LinePlot {...(testId ? { testId } : {})} {...(table ? { table } : {})} height={height} summary={summary ?? plot.alt} x={angleAxis(plot)} y={{ name: 'Stored energy', unit: 'J', ...plot.y }}
    series={series} lines={lines} {...(cursor ? { cursor: { x: cursor.deg, ys: [cursor.value] } } : {})} />;
}

/** What stands under a stored-energy plot: the size of the fluctuation, and the short marks if the plot had to use them. */
export function EnergyNote({ plot }: { plot: EnergyPlot }) {
  const short = crossingLabels(plot.markers, plot.spanDeg).some((w) => w === 'H' || w === 'L');
  if (!plot.bracket && !short && !plot.note) return null;
  return <p className="d02-note">
    {plot.bracket ? <><strong>{plot.bracket.label}</strong>, from the lowest level line ({signed(plot.bracket.fromJ)} J) to the highest ({signed(plot.bracket.toJ)} J). </> : null}
    {short ? 'H marks a high and L a low. ' : null}
    {plot.note}
  </p>;
}

/** A plot of another quantity against the same angle axis: torque less load, shaded from zero. */
export function NetChart({ values, y, like, summary, height = 200 }: { values: readonly Point[]; y: Range; like: TorquePlot; summary: string; height?: number }) {
  const line = points(values);
  return <LinePlot height={height} summary={summary} x={angleAxis(like)} y={{ name: 'Torque less load', unit: 'N·m', ...y }} series={[{ name: 'Torque less load', points: line }]}
    areas={[{ points: line, level: 0, above: '+ energy taken in', below: '− energy given back' }]} />;
}

/** The bars of a ledger with the running total as a step line, marked at its highest and lowest. */
export function LedgerChart({ curve, added, summary, height = 250, testId }: { curve: AreasCurve; added: number; summary: string; height?: number; testId?: string }) {
  const plot = ledgerPlot(curve, added);
  return <LinePlot {...(testId ? { testId } : {})} height={height} summary={summary}
    x={{ name: 'Area number', min: plot.x.min, max: plot.x.max, step: 1 }} y={{ name: 'Area and running total', unit: 'mm²', ...plot.y }}
    series={[{ name: 'Running total', points: plot.steps.map(([a, b]): PlotPoint => [a, b]), dots: plot.marks.map((m): PlotPoint => [m.after, m.totalMm2]) }]}
    areas={plot.bars.map((b, i): PlotArea => ({ points: [[b.fromX, b.areaMm2], [b.toX, b.areaMm2]], level: 0, ...(i === 0 ? { above: '+ area above the mean line', below: '− area below it' } : {}) }))}
    lines={plot.marks.map((m): PlotLine => ({ axis: 'y', at: m.totalMm2, label: m.label }))} />;
}

/** The characters of the widest tick label LinePlot gives a vertical axis of this range and height: it sets how far in the plot starts. */
function labelChars({ min, max }: Range, height: number): number {
  const step = niceStep(max - min, Math.floor((height - 70) / 34)), decimals = decimalsOf(step);
  return Math.max(1, ...ticksOf(min, max, step).map((v) => tickText(v, decimals).length));
}
export interface Stacked { readonly key: string; readonly y: Range; readonly height: number; readonly node: ReactNode }
/** Plots over one angle axis, one under the other. A plot with shorter tick labels is moved in by the difference, so the axes line up. */
export function AlignedPlots({ plots }: { plots: readonly Stacked[] }) {
  const chars = plots.map((p) => labelChars(p.y, p.height)), most = Math.max(...chars);
  // 7.4 px is the width LinePlot allows for one character of a tick label.
  return <div className="d02-stack">{plots.map((p, i) => <div key={p.key} style={{ paddingLeft: (most - chars[i]!) * 7.4 }}>{p.node}</div>)}</div>;
}
