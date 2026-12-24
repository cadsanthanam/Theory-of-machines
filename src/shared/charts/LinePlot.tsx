// The shared line plot: series against one x axis, reference lines, a signed filled area and a cursor. For every topic family.
//
// It draws the points it is given and computes no result. The topic samples its own model, converts to the units it shows
// (mm, degrees, rev/min) and passes plain numbers. Points are joined by straight lines, so sample finely enough; put null
// in a series where the model gives no value, and the line breaks there.
//
//   <LinePlot
//     summary="Displacement against time. The mass swings 20.0 mm each way and returns every 0.314 s."   // what a reader who cannot see it needs
//     x={{ name: 'Time', unit: 's', min: 0, max: 1.6, step: 0.25 }}                                      // step may be left out
//     y={{ name: 'Displacement', unit: 'mm', min: -37.5, max: 37.5 }}
//     series={[{ name: 'This run', points, dots: peaks }, { name: 'The run before', points: before }]}   // 1st solid, 2nd dashed, 3rd dotted
//     lines={[{ axis: 'y', at: meanTorque, label: 'mean torque' }]}                                      // x lines work the same way
//     areas={[{ points, level: meanTorque, above: 'above the mean', below: 'below the mean' }]}          // two fills, split at the level
//     cursor={{ x: t, ys: [xNow], onMove: setT }}                                                       // onMove adds a slider (keyboard and touch)
//   />
//
// The axis range is the caller's: keep it fixed while a case runs, so that two runs can be compared. The height is in CSS pixels,
// the width follows the page. A plot is a picture: give the exact values beside it, for example with PlotTable or as text.
import { useEffect, useId, useRef, useState } from 'react';
import { decimalsOf, niceStep, tickText, ticksOf } from './ticks';
import './charts.css';

export type PlotPoint = readonly [x: number, y: number];
export interface PlotAxis {
  readonly name: string;
  /** Printed after the name in brackets. Leave out for a pure number. */
  readonly unit?: string;
  readonly min: number;
  readonly max: number;
  /** Distance between gridlines. A round step that fits the width is chosen when it is left out. */
  readonly step?: number;
}
export interface PlotSeries {
  /** Shown in the legend when there is more than one series. */
  readonly name: string;
  readonly points: readonly (PlotPoint | null)[];
  /** Points to mark with a dot, for example the peaks the caller found. */
  readonly dots?: readonly PlotPoint[];
}
export interface PlotLine {
  readonly axis: 'x' | 'y';
  readonly at: number;
  readonly label?: string;
}
export interface PlotArea {
  readonly points: readonly PlotPoint[];
  /** The value the area is measured from. */
  readonly level: number;
  /** Legend names of the part above and the part below the level. */
  readonly above?: string;
  readonly below?: string;
}
export interface PlotCursor {
  readonly x: number;
  /** Exact values at the cursor, marked with a dot each. The plot does not read them off a series. */
  readonly ys?: readonly number[];
  /** Given: a slider under the plot moves the cursor. */
  readonly onMove?: (x: number) => void;
  /** Step of the slider; a two-hundredth of the axis when left out. */
  readonly step?: number;
  /** What the slider is called, and what it says at the present position. */
  readonly label?: string;
  readonly text?: string;
}
export interface LinePlotProps {
  readonly x: PlotAxis;
  readonly y: PlotAxis;
  readonly series: readonly PlotSeries[];
  readonly lines?: readonly PlotLine[];
  readonly areas?: readonly PlotArea[];
  readonly cursor?: PlotCursor;
  /** The text alternative of the picture. */
  readonly summary: string;
  readonly height?: number;
  readonly testId?: string;
}

const CHAR = 7.4, LABEL_ROW = 18;
const STYLES = [
  { colour: 'var(--moving)', dash: undefined },
  { colour: 'var(--output)', dash: '8 5' },
  { colour: 'var(--coupler)', dash: '2 4' },
  { colour: 'var(--ground)', dash: '10 4 2 4' },
] as const;
const styleOf = (i: number) => STYLES[i % STYLES.length]!;
const titleOf = (a: PlotAxis) => (a.unit ? `${a.name} (${a.unit})` : a.name);

function useWidth() {
  const ref = useRef<SVGSVGElement>(null), [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setWidth(w); };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Ticks of one axis, their labels, and which of them have room for a label. */
function axisTicks(axis: PlotAxis, lengthPx: number, spacingPx: number, labelled: (chars: number) => number) {
  const span = axis.max - axis.min, step = axis.step ?? niceStep(span, Math.floor(lengthPx / spacingPx));
  const decimals = decimalsOf(step), values = ticksOf(axis.min, axis.max, step);
  const chars = Math.max(1, ...values.map((v) => tickText(v, decimals).length));
  const every = Math.max(1, Math.ceil((labelled(chars) * span) / (step * lengthPx) - 1e-9));
  return values.map((v) => ({ v, text: Math.round(v / step) % every === 0 ? tickText(v, decimals) : '' }));
}

export function LinePlot({ x, y, series, lines = [], areas = [], cursor, summary, height = 240, testId }: LinePlotProps) {
  const [ref, width] = useWidth(), id = useId().replace(/:/g, '');
  const top = 28, bottom = height - 42;
  const yTicks = axisTicks(y, bottom - top, 34, () => LABEL_ROW);
  const left = 10 + CHAR * Math.max(...yTicks.map((t) => t.text.length), 1);
  const xTicks = axisTicks(x, width - left - 16, 60, (chars) => chars * CHAR + 10);
  const right = width - Math.max(14, (CHAR * Math.max(...xTicks.map((t) => t.text.length), 1)) / 2 + 4);
  const px = (v: number) => left + ((right - left) * (v - x.min)) / (x.max - x.min);
  const py = (v: number) => bottom - ((bottom - top) * (v - y.min)) / (y.max - y.min);
  const path = (points: readonly (PlotPoint | null)[]) => {
    let open = false;
    return points.map((p) => {
      if (!p) { open = false; return ''; }
      const cmd = (open ? 'L' : 'M') + px(p[0]).toFixed(2) + ' ' + py(p[1]).toFixed(2);
      open = true;
      return cmd;
    }).join('');
  };
  const halo = { stroke: 'var(--stage)', strokeWidth: 4, paintOrder: 'stroke' } as const;
  const named = series.length > 1, fills = areas.flatMap((a) => [[a.above, 'above'], [a.below, 'below']] as const).filter(([name]) => name);
  return <div className="plot" data-testid={testId}>
    <svg ref={ref} className="plot-svg" width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary}>
      <clipPath id={id + 'c'}><rect x={left - 4} y={top - 5} width={Math.max(0, right - left + 8)} height={bottom - top + 10} /></clipPath>
      <g className="plot-grid">
        {xTicks.map((t) => <line key={t.v} x1={px(t.v)} x2={px(t.v)} y1={top} y2={bottom} />)}
        {yTicks.map((t) => <line key={t.v} x1={left} x2={right} y1={py(t.v)} y2={py(t.v)} />)}
      </g>
      {areas.map((a, i) => {
        if (!a.points.length) return null;
        const first = a.points[0]!, last = a.points[a.points.length - 1]!, level = Math.min(bottom, Math.max(top, py(a.level)));
        const d = `M${px(first[0])} ${py(a.level)}L` + a.points.map((p) => `${px(p[0]).toFixed(2)} ${py(p[1]).toFixed(2)}`).join('L') + `L${px(last[0])} ${py(a.level)}Z`;
        return <g key={i} data-area={i}>
          <clipPath id={`${id}a${i}`}><rect x={left} y={top} width={right - left} height={level - top} /></clipPath>
          <clipPath id={`${id}b${i}`}><rect x={left} y={level} width={right - left} height={bottom - level} /></clipPath>
          <path d={d} className="plot-fill-above" data-side="above" clipPath={`url(#${id}a${i})`} />
          <path d={d} className="plot-fill-below" data-side="below" clipPath={`url(#${id}b${i})`} />
          <line className="plot-ref" x1={left} x2={right} y1={py(a.level)} y2={py(a.level)} />
        </g>;
      })}
      <g className="plot-axis">
        <line x1={left} x2={left} y1={top} y2={bottom} />
        <line x1={left} x2={right} y1={bottom} y2={bottom} />
        {y.min < 0 && y.max > 0 ? <line x1={left} x2={right} y1={py(0)} y2={py(0)} data-zero="true" /> : null}
      </g>
      <g className="plot-text">
        {xTicks.map((t) => (t.text ? <text key={t.v} x={px(t.v)} y={bottom + 16} textAnchor="middle" data-tick="x">{t.text}</text> : null))}
        {yTicks.map((t) => (t.text ? <text key={t.v} x={left - 6} y={py(t.v) + 4.5} textAnchor="end" data-tick="y">{t.text}</text> : null))}
        <text className="plot-title" x={4} y={14} textAnchor="start">{titleOf(y)}</text>
        <text className="plot-title" x={(left + right) / 2} y={height - 6} textAnchor="middle">{titleOf(x)}</text>
      </g>
      <g clipPath={`url(#${id}c)`}>
        {series.map((s, i) => ({ s, i })).reverse().map(({ s, i }) => <g key={s.name} data-series={s.name}>
          <path d={path(s.points)} fill="none" stroke={styleOf(i).colour} strokeWidth={2.5} strokeDasharray={styleOf(i).dash} strokeLinejoin="round" />
          {s.dots?.map(([a, b], k) => <circle key={k} cx={px(a)} cy={py(b)} r={4} fill={styleOf(i).colour} stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />)}
        </g>)}
      </g>
      {lines.map((l, i) => {
        const along = l.axis === 'y', at = along ? py(l.at) : px(l.at), end = !along && at > (left + right) / 2;
        return <g key={i} data-line={l.axis}>
          <line className="plot-ref" x1={along ? left : at} x2={along ? right : at} y1={along ? at : top} y2={along ? at : bottom} />
          {l.label ? <text className="plot-text" {...halo} x={along ? right - 4 : at + (end ? -5 : 5)} y={along ? (at - top < 18 ? at + 15 : at - 6) : top + 13} textAnchor={along || end ? 'end' : 'start'}>{l.label}</text> : null}
        </g>;
      })}
      {cursor ? <g data-cursor={cursor.x} clipPath={`url(#${id}c)`}>
        <line className="plot-cursor-line" x1={px(cursor.x)} x2={px(cursor.x)} y1={top} y2={bottom} />
        {cursor.ys?.map((v, i) => <circle key={i} cx={px(cursor.x)} cy={py(v)} r={5.5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} />)}
      </g> : null}
    </svg>
    {named || fills.length ? <ul className="plot-legend" aria-label="Lines of the plot">
      {named ? series.map((s, i) => <li key={s.name}><svg width="30" height="10" aria-hidden="true"><line x1="0" x2="30" y1="5" y2="5" stroke={styleOf(i).colour} strokeWidth="2.5" strokeDasharray={styleOf(i).dash} /></svg>{s.name}</li>) : null}
      {fills.map(([name, side]) => <li key={side + name}><span className={`plot-swatch plot-fill-${side}`} aria-hidden="true" />{name}</li>)}
    </ul> : null}
    {cursor?.onMove ? <label className="plot-slider">{cursor.label ?? titleOf(x)}
      <input type="range" min={x.min} max={x.max} step={cursor.step ?? (x.max - x.min) / 200} value={cursor.x} aria-valuetext={cursor.text} onChange={(e) => cursor.onMove!(Number(e.target.value))} />
    </label> : null}
  </div>;
}
