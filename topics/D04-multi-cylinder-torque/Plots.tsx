// The plots and bars of D04, used by both the written pages and the Experiment. Every torque, energy and swing comes from model.ts through
// view.ts; this file only places them. The sum is drawn heavy, each cylinder thin with its own dashes (lab.css), and the axes of the Experiment
// are fixed, wide enough for every setting it allows, so two runs compare.
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { niceStep } from '../../src/shared/charts/ticks';
import type { D04Run } from './model';
import { PLOT_STEP_DEG, curve, degOf, delaysDeg, fig4, stateAt, swing, table, whole } from './view';

export interface Range { readonly min: number; readonly max: number; readonly step?: number }
/** Four-stroke cylinders of the Experiment. */
export const TORQUE_Y: Range = { min: -400, max: 1400, step: 200 };
export const ENERGY_Y: Range = { min: -2000, max: 2000 };
/** The other curve, on a 360° cycle. */
export const WAVES_TORQUE_Y: Range = { min: 0, max: 3600, step: 600 };
export const WAVES_ENERGY_Y: Range = { min: -1000, max: 1000 };

/** A range that holds the values, on round numbers. */
export function rangeFor(values: readonly number[]): Range {
  const lo = Math.min(0, ...values), hi = Math.max(0, ...values);
  // Values that are nothing but rounding, as when the cylinders cancel each other, are drawn flat.
  if (hi - lo < 1e-6) return { min: -1, max: 1, step: 0.5 };
  const step = niceStep(hi - lo, 6);
  return { min: Math.floor(lo / step) * step, max: Math.ceil(hi / step) * step, step };
}
const cycleDeg = (run: D04Run): number => Math.round(degOf(run.cycleSpanRad));
const xOf = (run: D04Run) => ({ name: `Degrees: ${cycleDeg(run)}° = one cycle`, min: 0, max: cycleDeg(run), step: 90 });
const bounds = (run: D04Run) => Array.from({ length: cycleDeg(run) / 180 - 1 }, (_, i) => ({ axis: 'x' as const, at: 180 * (i + 1) }));
/** The name of a cylinder's line: its number and how late it runs. */
export const partName = (i: number, delayDeg: number): string => `Cylinder ${i + 1}, delay ${whole(delayDeg)}°`;
/** The value at a whole degree; the end of the cycle is its start. */
const valuesAt = (run: D04Run, deg: number) => curve(run)[Math.min(cycleDeg(run), Math.max(0, Math.round(deg))) / PLOT_STEP_DEG]!;

export interface TorquePlotProps {
  readonly run: D04Run;
  readonly y?: Range;
  readonly cursorDeg?: number;
  readonly onMove?: (deg: number) => void;
  readonly shade?: boolean;
  readonly summary: string;
  readonly testId?: string;
  readonly height?: number;
}
export function TorquePlot({ run, y, cursorDeg, onMove, shade = true, summary, testId, height = 280 }: TorquePlotProps) {
  const points = curve(run), sum = points.map((p): PlotPoint => [p.deg, p.torqueNm]), n = run.params.cylinders, delays = delaysDeg(run);
  const series = [{ name: n === 1 ? 'Sum (one cylinder)' : 'Sum of all', points: sum },
    ...(n > 1 ? delays.map((d, i) => ({ name: partName(i, d), points: points.map((p): PlotPoint => [p.deg, p.partsNm[i]!]) })) : [])];
  const at = cursorDeg === undefined ? undefined : valuesAt(run, cursorDeg);
  const axis = y ?? rangeFor(points.flatMap((p) => [p.torqueNm, ...p.partsNm])), mean = run.energy.meanTorqueNm;
  return <LinePlot {...(testId ? { testId } : {})} x={xOf(run)} y={{ name: 'Torque', unit: 'N·m', ...axis }} height={height} series={series} summary={summary}
    lines={[...bounds(run), { axis: 'y', at: mean, label: `mean ${fig4(mean)}` }]}
    {...(shade ? { areas: [{ points: sum, level: mean, above: 'sum above the mean', below: 'sum below the mean' }] } : {})}
    {...(at ? { cursor: { x: cursorDeg!, ys: n > 1 ? [at.torqueNm, ...at.partsNm] : [at.torqueNm], ...(onMove ? { onMove: (v: number) => onMove(Math.round(v)), step: 1, label: 'Crank angle of the cursor', text: stateAt(run, Math.round(cursorDeg!)) } : {}) } } : {})} />;
}

export function EnergyPlot({ run, compare, compareName, y, cursorDeg, testId, height = 220 }: {
  run: D04Run; compare?: D04Run; compareName?: string; y?: Range; cursorDeg?: number; testId?: string; height?: number;
}) {
  const points = curve(run), main = points.map((p): PlotPoint => [p.deg, p.energyJ]), other = compare ? curve(compare) : [];
  const series = [{ name: 'Now', points: main }, ...(compare ? [{ name: compareName!, points: other.map((p): PlotPoint => [p.deg, p.energyJ]) }] : [])];
  const low = Math.min(...table(run).map((r) => r.energyJ)), high = Math.max(...table(run).map((r) => r.energyJ)), size = swing(run);
  const axis = y ?? rangeFor([...points, ...other].map((p) => p.energyJ));
  const at = cursorDeg === undefined ? undefined : valuesAt(run, cursorDeg);
  const wide = size > (axis.max - axis.min) / 8; // two labels need room between their lines
  const summary = size > 1e-6 ? `Stored energy of the shaft against crank angle: it swings by ${fig4(size)} J between its lowest and highest values.` : 'Stored energy of the shaft against crank angle. It does not change.';
  return <LinePlot {...(testId ? { testId } : {})} x={xOf(run)} y={{ name: 'Stored energy', unit: 'J', ...axis }} height={height} series={series} summary={summary}
    lines={[...bounds(run), ...(size > 1e-6 ? [{ axis: 'y' as const, at: low, ...(wide ? { label: 'lowest' } : {}) }, { axis: 'y' as const, at: high, label: `${wide ? 'highest, ' : ''}ΔE ${fig4(size)} J` }] : [])]}
    {...(at ? { cursor: { x: cursorDeg!, ys: [at.energyJ] } } : {})} />;
}

/** The torque of each cylinder, their sum, the mean and the stored energy, every step degrees and where the energy is lowest and highest. */
export function ValuesTable({ run, stepDeg = 30, parts = true, caption, testId }: { run: D04Run; stepDeg?: number; parts?: boolean; caption: string; testId?: string }) {
  const n = parts && run.params.cylinders > 1 ? run.params.cylinders : 0;
  return <PlotTable {...(testId ? { testId } : {})} caption={caption}
    columns={['Angle (degrees)', ...Array.from({ length: n }, (_, i) => `Cylinder ${i + 1} (N·m)`), 'Sum (N·m)', 'Mean (N·m)', 'Stored energy (J)']}
    rows={table(run, stepDeg).map((p) => [p.deg.toFixed(Number.isInteger(Math.round(p.deg * 1e6) / 1e6) ? 0 : 1), ...p.partsNm.slice(0, n).map(fig4), fig4(p.torqueNm), fig4(run.energy.meanTorqueNm), fig4(p.energyJ)])} />;
}

/** Pairs of bars: the swing of the group and of one cylinder doing the same work, on one scale. */
export function SwingBars({ runs }: { runs: readonly D04Run[] }) {
  const top = Math.max(...runs.map((r) => r.equalBasis.singleFluctuationJ));
  return <dl className="d04-bars" aria-label="Swing of energy of the group and of one cylinder doing the same work, in joules">
    {runs.map((r) => <div key={r.params.cylinders}>
      <dt>{r.params.cylinders} cylinder{r.params.cylinders === 1 ? '' : 's'}</dt>
      {([['Group', swing(r), 'group'], ['One large', r.equalBasis.singleFluctuationJ, 'large']] as const).map(([name, value, kind]) => <dd key={kind} data-kind={kind}>
        <span>{name}</span><span className="d04-track" aria-hidden="true"><b style={{ width: `${(value / top) * 100}%` }} /></span><span className="d04-value">{fig4(value)} J</span>
      </dd>)}
    </div>)}
  </dl>;
}
