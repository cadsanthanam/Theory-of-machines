// The two graphs of D10: the driving torque over one turn and the torque at one angle against the crank speed. Each takes what view.ts has
// prepared and hands it to the shared LinePlot; nothing here computes a result.
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotArea, PlotPoint } from '../../src/shared/charts/LinePlot';
import type { PlotTableProps } from '../../src/shared/charts/PlotTable';
import { degrees, drawnCurve, sig } from './view';
import type { TorquePlot } from './view';

/** The words that stand for the whole curve. */
export const turnWords = (plot: TorquePlot): string => {
  const values = plot.points.map((p) => p[1]), high = Math.max(...values), low = Math.min(...values);
  return `The driving torque in newton metres against crank angle from 0° to 360°. It starts at ${sig(values[0]!)} N·m, is as low as ${sig(low)} N·m near ${degrees(plot.points[values.indexOf(low)]![0])}° and as high as ${sig(high)} N·m near ${degrees(plot.points[values.indexOf(high)]![0])}°. The rocker stops at ${plot.stops.map((d) => degrees(d)).join('° and ')}°.`;
};

/** The runs of the drawn part of a curve: one filled area for each, so that no fill bridges a part not drawn yet. */
function runs(points: readonly (PlotPoint | null)[]): PlotPoint[][] {
  const out: PlotPoint[][] = [];
  let open = false;
  for (const p of points) {
    if (!p) { open = false; continue; }
    if (!open) out.push([]);
    out[out.length - 1]!.push(p);
    open = true;
  }
  return out;
}

export interface TurnChartProps {
  readonly plot: TorquePlot;
  /** The part Play has drawn; the whole curve when left out. */
  readonly drawn?: { readonly startDeg: number; readonly turnedDeg: number };
  readonly cursor?: { readonly deg: number; readonly value: number };
  /** Given: a slider under the graph moves the cursor along the curve. */
  readonly onMove?: (deg: number) => void;
  /** The values of the curve, for a plot with no table beside it. */
  readonly table?: PlotTableProps;
  readonly testId?: string;
}
export function TurnChart({ plot, drawn, cursor, onMove, table, testId }: TurnChartProps) {
  const points: readonly (PlotPoint | null)[] = drawn ? drawnCurve(plot.points, drawn.startDeg, drawn.turnedDeg) : plot.points;
  const whole = !drawn || drawn.turnedDeg >= 360;
  const areas: PlotArea[] = runs(points).map((run, i) => ({ points: run, level: 0, ...(i === 0 ? { above: 'the crank pushes', below: 'the crank holds back' } : {}) }));
  const shown = cursor && points.some((p) => p !== null && Math.abs(p[0] - cursor.deg) <= 0.5);
  return <div className="d10-plot">
    <LinePlot {...(testId ? { testId } : {})} {...(table ? { table } : {})} height={250} summary={whole ? turnWords(plot) : 'The driving torque against crank angle, drawn as far as Play has turned the crank.'}
      x={{ name: 'Crank angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: 'Torque T', unit: 'N·m', min: plot.yMin, max: plot.yMax, step: 1 }}
      series={[{ name: 'Driving torque', points }]} areas={areas}
      lines={plot.stops.map((at, i) => ({ axis: 'x' as const, at, ...(i === plot.stops.length - 1 ? { label: plot.stopLabel } : {}) }))}
      {...(cursor ? { cursor: { x: cursor.deg, ys: shown ? [cursor.value] : [], ...(onMove ? { onMove, step: 1, label: 'Cursor on the curve (degrees)', text: `${degrees(cursor.deg)}°` } : {}) } } : {})} />
    <p className="d10-note">Above zero the crank pushes; below zero it holds back. Dashed upright lines: the rocker stops, at {plot.stops.map((d) => degrees(d)).join('° and ')}°.</p>
  </div>;
}

export function SpeedTorqueChart({ points, marks, thetaDeg, summary, table }: { points: readonly (readonly [number, number])[]; marks: readonly (readonly [number, number])[]; thetaDeg: number; summary: string; table: PlotTableProps }) {
  return <LinePlot height={240} summary={summary} table={table} x={{ name: 'Crank speed', unit: 'rad/s', min: 0, max: 100, step: 10 }} y={{ name: `Torque at ${degrees(thetaDeg)}°`, unit: 'N·m', min: 0, max: 1, step: 0.25 }}
    series={[{ name: 'Torque', points, dots: marks }]} />;
}
