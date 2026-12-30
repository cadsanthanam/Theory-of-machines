// The plots and bars of D05, used by both the written pages and the Experiment. Every torque, energy and work comes from model.ts through
// view.ts; this file only places them. The axes are fixed, wide enough for every setting the Experiment allows, so two runs compare.
import { useId } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import type { D05Run } from './model';
import { PLOT_STEP_DEG, curve, extremes, fig4, strokeRows, whole } from './view';

export const TORQUE_Y = { name: 'Torque', unit: 'N·m', min: -400, max: 1400, step: 200 } as const;
export const ENERGY_Y = { name: 'Stored energy', unit: 'J', min: -1600, max: 1600 } as const;
/** The bars run from this work to this one, so that a zero and every stroke the Experiment allows has its place. */
export const BAR_RANGE = { min: -1500, max: 2000 } as const;
const X = { name: 'Degrees: 720° = one cycle, two turns', min: 0, max: 720, step: 90 } as const;
/** The stroke boundaries, as light lines; their names are in the strip under the plot. */
const BOUNDS = [180, 360, 540].map((at) => ({ axis: 'x' as const, at }));

export interface Trace { readonly name: string; readonly run: D05Run }
const points = (run: D05Run, pick: 'torqueNm' | 'energyJ') => curve(run).map((p): PlotPoint => [p.deg, p[pick]]);

/** The names of the four strokes with their angles, in the order of the plot. */
export function StrokeStrip() {
  return <ol className="d05-strip" aria-label="The strokes along the angle axis, 720° = one cycle, two turns">
    <li>Suction <span>0° to 180°</span></li><li>Compression <span>180° to 360°</span></li><li>Expansion <span>360° to 540°</span></li><li>Exhaust <span>540° to 720°</span></li>
  </ol>;
}
export interface TorquePlotProps {
  /** Drawn solid, dashed. The first is shaded against its mean. */
  readonly traces: readonly Trace[];
  readonly cursorDeg?: number;
  readonly onMove?: (deg: number) => void;
  readonly peaks?: boolean;
  readonly shade?: boolean;
  /** The mean line. Left out while a guess about it is open. */
  readonly mean?: boolean;
  readonly summary: string;
  readonly testId?: string;
  readonly height?: number;
}
export function TorquePlot({ traces, cursorDeg, onMove, peaks = false, shade = true, mean = true, summary, testId, height = 260 }: TorquePlotProps) {
  const main = traces[0]!.run, series = traces.map((t, i) => ({
    name: t.name, points: points(t.run, 'torqueNm'),
    ...(peaks && i === 0 ? { dots: strokeRows(main).map((r): PlotPoint => [r.peakDeg, r.peakNm]) } : {}),
  }));
  const at = cursorDeg === undefined ? undefined : curveAt(main, cursorDeg);
  return <Hatched><LinePlot {...(testId ? { testId } : {})} x={X} y={TORQUE_Y} height={height} series={series} summary={summary}
    lines={mean ? [...BOUNDS, { axis: 'y', at: main.meanTorqueNm, label: `mean ${fig4(main.meanTorqueNm)}` }] : BOUNDS}
    {...(shade && mean ? { areas: [{ points: series[0]!.points, level: main.meanTorqueNm, above: 'above the mean', below: 'below the mean' }] } : {})}
    {...(at ? { cursor: { x: cursorDeg!, ys: [at.torqueNm], ...(onMove ? { onMove: (v: number) => onMove(Math.round(v)), step: 1, label: 'Crank angle from the start of suction', text: `${Math.round(cursorDeg!)} degrees` } : {}) } } : {})} /></Hatched>;
}
/** Strokes slanting one way above the mean and the other way below it, so the two areas differ without colour. */
function Hatched({ children }: { children: ReactNode }) {
  const id = useId().replace(/:/g, '');
  const pattern = (name: string, colour: string, turn: number) => <pattern id={id + name} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform={`rotate(${turn})`}>
    <rect width={7} height={7} fill={colour} fillOpacity={0.16} /><line x1={1} y1={0} x2={1} y2={7} stroke={colour} strokeWidth={2} strokeOpacity={0.6} />
  </pattern>;
  return <div className="d05-hatched" style={{ '--d05-up': `url(#${id}u)`, '--d05-down': `url(#${id}d)` } as CSSProperties}>
    <svg className="d05-defs" width={0} height={0} aria-hidden="true" focusable="false">{pattern('u', 'var(--accent)', 45)}{pattern('d', 'var(--marker)', -45)}</svg>
    {children}
  </div>;
}
/** The value at a whole degree; the end of the cycle is its start. */
const curveAt = (run: D05Run, deg: number) => curve(run)[Math.min(720, Math.max(0, Math.round(deg / PLOT_STEP_DEG)))]!;

export function EnergyPlot({ traces, cursorDeg, testId, height = 220 }: { traces: readonly Trace[]; cursorDeg?: number; testId?: string; height?: number }) {
  const main = traces[0]!.run, e = extremes(main);
  const series = traces.map((t, i) => ({ name: t.name, points: points(t.run, 'energyJ'), ...(e && i === 0 ? { dots: [[e.lowest.deg, e.lowest.energyJ], [e.highest.deg, e.highest.energyJ]] as PlotPoint[] } : {}) }));
  const at = cursorDeg === undefined ? undefined : curveAt(main, cursorDeg);
  const wide = !!e && e.swingJ > (ENERGY_Y.max - ENERGY_Y.min) / 8; // two labels need room between their lines
  const summary = e ? `Stored energy against crank angle. Lowest ${fig4(e.lowest.energyJ)} J at ${e.lowest.deg.toFixed(1)}°, highest ${fig4(e.highest.energyJ)} J at ${e.highest.deg.toFixed(1)}°: a swing of ${fig4(e.swingJ)} J.` : 'Stored energy against crank angle. It does not change.';
  return <div className="d05-energy"><LinePlot {...(testId ? { testId } : {})} x={X} y={ENERGY_Y} height={height} series={series} summary={summary}
    lines={[...BOUNDS, ...(e && e.swingJ > 0 ? [{ axis: 'y' as const, at: e.lowest.energyJ, ...(wide ? { label: 'lowest' } : {}) }, { axis: 'y' as const, at: e.highest.energyJ, label: `${wide ? 'highest, ' : ''}ΔE ${fig4(e.swingJ)} J` }] : [])]}
    {...(at ? { cursor: { x: cursorDeg!, ys: [at.energyJ] } } : {})} /></div>;
}

/** The work of each stroke as a bar from zero, with the net work as the fifth. */
export function StrokeBars({ run, testId }: { run: D05Run; testId?: string }) {
  const rows = [...strokeRows(run).map((r) => ({ key: r.name as string, label: r.label, value: r.workJ })), { key: 'net', label: 'Net', value: run.netWorkPerCycleJ }];
  const span = BAR_RANGE.max - BAR_RANGE.min, zero = (-BAR_RANGE.min / span) * 100;
  return <dl className="d05-bars" data-testid={testId} aria-label="Work on the crank in each stroke, and the net work per cycle">
    {rows.map((r) => {
      const from = Math.max(BAR_RANGE.min, Math.min(0, r.value)), to = Math.min(BAR_RANGE.max, Math.max(0, r.value));
      return <div key={r.key} data-stroke={r.key} data-work={r.value.toFixed(3)}>
        <dt>{r.label}</dt>
        <dd className="d05-track" aria-hidden="true"><i className="d05-zero" style={{ left: `${zero}%` }} /><b style={{ left: `${((from - BAR_RANGE.min) / span) * 100}%`, width: `${((to - from) / span) * 100}%` }} /></dd>
        <dd className="d05-value">{r.value > 0 ? '+' : ''}{whole(r.value)} J</dd>
      </div>;
    })}
  </dl>;
}
