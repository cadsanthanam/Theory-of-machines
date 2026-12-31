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
//     lines={[{ axis: 'y', at: meanTorque, label: 'mean torque' }]}                                      // x lines work the same way; labels move apart
//     areas={[{ points, level: meanTorque, above: 'above the mean', below: 'below the mean' }]}          // two fills, split at the level
//     cursor={{ x: t, ys: [xNow], onMove: setT }}                                                       // onMove adds a slider (keyboard and touch)
//     pick={{ series: 0, chosen: [0, 2], onPick: toggle }}                                              // the dots of that series can be tapped
//   />
//
// A series with faint: true is drawn thin and pale behind the others, for a curve kept only to compare with. It keeps its place in the
// order of line styles, so it is still told apart by its dashes. A label that would cover another one moves to a free place.
//
// The axis range is the caller's: keep it fixed while a case runs, so that two runs can be compared. The height is in CSS pixels,
// the width follows the page. A plot is a picture: give its exact values beside it, as text or with PlotTable, or pass them as
// table={{ caption, columns, rows }} and they sit under the picture, closed until the reader opens them.
//
// The slider reads out cursor.text; without it, the position of the cursor with the unit of the x axis.
//
// An axis with scale: 'log' is logarithmic (min and max above zero; with a min of zero or less it is drawn linear). A value of zero
// or less has no place on it: the line breaks there, and a reference line, an area point or a tappable dot there is left out. A
// cursor slider on a logarithmic x axis is not supported: its steps are equal in the value, not along the axis. The x axis may carry a
// second row of numbers under its own, for the same places in another measure: x.below. Dots that can be tapped (pick) are a
// convenience for a finger or a pointer and are hidden from a screen reader: the caller offers the same choice as radios or a list.
//
// A plot that uses none of these is not drawn to the same pixels as before them: the margin of the vertical axis, the right margin,
// how soon x labels are thinned, where the labels of reference lines go and where a long x title sits all moved a little, to make
// room for digits that are 8.4 px wide.
import { useEffect, useId, useRef, useState } from 'react';
import { PlotTable } from './PlotTable';
import type { PlotTableProps } from './PlotTable';
import { decimalsOf, logTicksOf, niceStep, tickText, ticksOf } from './ticks';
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
  /** 'log': equal distances are equal ratios. min and max are above zero, and step is not used. */
  readonly scale?: 'log';
  /** For the x axis: a second row of numbers under the first, the same places in another measure (name the two rows apart). */
  readonly below?: { readonly name: string; readonly unit?: string; readonly of: (value: number) => number; readonly decimals?: number };
}
export interface PlotSeries {
  /** Shown in the legend when there is more than one series. */
  readonly name: string;
  readonly points: readonly (PlotPoint | null)[];
  /** Points to mark with a dot, for example the peaks the caller found. */
  readonly dots?: readonly PlotPoint[];
  /** Drawn thin and pale behind the other series: a curve kept only for comparison. */
  readonly faint?: boolean;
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
export interface PlotPick {
  /** Which series has the dots that can be chosen. */
  readonly series: number;
  /** The dots chosen so far, by their place in that series. Each is ringed. */
  readonly chosen: readonly number[];
  readonly onPick: (dot: number) => void;
}
export interface LinePlotProps {
  readonly x: PlotAxis;
  readonly y: PlotAxis;
  readonly series: readonly PlotSeries[];
  readonly lines?: readonly PlotLine[];
  readonly areas?: readonly PlotArea[];
  readonly cursor?: PlotCursor;
  readonly pick?: PlotPick;
  /** The text alternative of the picture. */
  readonly summary: string;
  /** The exact values of the plot, formatted by the caller, shown under it in a closed block. */
  readonly table?: PlotTableProps;
  readonly height?: number;
  readonly testId?: string;
}

const CHAR = 7.4, DIGIT = 9, LABEL_ROW = 18;
/** The width the plot allows a text of 13 px. Inter sets a digit or a minus sign 8.4 px wide in all three engines, and Firefox's box
 *  round a text is about 2 px wider than the text; letters and other marks average under 7.4. */
const widthOf = (text: string) => [...text].reduce((sum, c) => sum + (/[0-9+=−-]/.test(c) ? DIGIT : CHAR), 0);
const STYLES = [
  { colour: 'var(--moving)', dash: undefined },
  { colour: 'var(--output)', dash: '8 5' },
  { colour: 'var(--coupler)', dash: '2 4' },
  { colour: 'var(--ground)', dash: '10 4 2 4' },
] as const;
const styleOf = (i: number) => STYLES[i % STYLES.length]!;
// The least that keeps every line colour at 3 to 1 against the stage in the light theme (master U6).
const FAINT_OPACITY = 0.8;
const strokeOf = (faint: boolean | undefined) => (faint ? { strokeWidth: 1.5, strokeOpacity: FAINT_OPACITY } : { strokeWidth: 2.5 });

interface Spot { readonly x: number; readonly y: number; readonly end: boolean }
interface Box { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
const boxOf = (s: Spot, wide: number): Box => ({ x0: s.end ? s.x - wide : s.x, x1: s.end ? s.x : s.x + wide, y0: s.y - 11, y1: s.y + 4 });
const meets = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const titleOf = (a: { readonly name: string; readonly unit?: string }) => (a.unit ? `${a.name} (${a.unit})` : a.name);
/** Where a value stands along a logarithmic axis, from 0 at min to 1 at max. */
const along = (axis: PlotAxis, v: number) => (Math.log10(Math.max(v, axis.min / 1e3)) - Math.log10(axis.min)) / (Math.log10(axis.max) - Math.log10(axis.min));
/** A value with no place on the axis: a logarithmic axis has none for zero or less. */
const offAxis = (axis: PlotAxis, v: number) => axis.scale === 'log' && !(v > 0);
/** An axis that asks to be logarithmic from zero or less cannot be: it is drawn linear. */
function drawable(axis: PlotAxis): PlotAxis {
  if (axis.scale !== 'log' || axis.min > 0) return axis;
  const linear: { -readonly [K in keyof PlotAxis]: PlotAxis[K] } = { ...axis };
  delete linear.scale;
  return linear;
}
/** A cursor position as the slider says it: as many decimals as its step needs, then the axis unit. */
function positionText(value: number, step: number, unit: string | undefined) {
  const exact = decimalsOf(step), decimals = exact < 6 ? exact : Math.max(0, Math.ceil(-Math.log10(step)));
  return tickText(value, decimals) + (unit ? ` ${unit}` : '');
}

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
function axisTicks(axis: PlotAxis, lengthPx: number, spacingPx: number, labelled: (wide: number) => number) {
  if (axis.scale === 'log') {
    const values = logTicksOf(axis.min, axis.max), texts = values.map((v) => tickText(v, decimalsOf(v)));
    // Three tenths of a power of ten lie between 1 and 2: with less room than a label needs, only the powers of ten are numbered.
    const all = (0.3 * lengthPx) / Math.log10(axis.max / axis.min) >= labelled(Math.max(CHAR, ...texts.map(widthOf)));
    return values.map((v, i) => ({ v, text: all || Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9 ? texts[i]! : '' }));
  }
  const span = axis.max - axis.min, step = axis.step ?? niceStep(span, Math.floor(lengthPx / spacingPx));
  const decimals = decimalsOf(step), values = ticksOf(axis.min, axis.max, step);
  const wide = Math.max(CHAR, ...values.map((v) => widthOf(tickText(v, decimals))));
  const every = Math.max(1, Math.ceil((labelled(wide) * span) / (step * lengthPx) - 1e-9));
  return values.map((v) => ({ v, text: Math.round(v / step) % every === 0 ? tickText(v, decimals) : '' }));
}

export function LinePlot({ x: askedX, y: askedY, series, lines = [], areas = [], cursor, pick, summary, table, height = 240, testId }: LinePlotProps) {
  const [ref, width] = useWidth(), id = useId().replace(/:/g, ''), x = drawable(askedX), y = drawable(askedY);
  // With a second row the title names both; where that is wider than the plot it takes two lines, and the plot gives up the room.
  const stacked = !!x.below && widthOf(`${titleOf(x)}, ${titleOf(x.below)} below`) > width - 8;
  const top = 28, bottom = height - (x.below ? (stacked ? 72 : 58) : 42);
  const yTicks = axisTicks(y, bottom - top, 34, () => LABEL_ROW);
  // The margin grows by CHAR for each character, which lessons that stack plots over one axis count on; the 16 px covers what digits
  // need beyond that, about six of them at DIGIT each.
  const left = 16 + CHAR * Math.max(...yTicks.map((t) => t.text.length), 1);
  const belowText = (v: number) => (x.below ? tickText(x.below.of(v), x.below.decimals ?? 0) : '');
  // The second row is as wide as its longest number, so the first leaves that much room too.
  const belowWide = x.below ? Math.max(widthOf(belowText(x.min)), widthOf(belowText(x.max))) : 0;
  const xTicks = axisTicks(x, width - left - 16, 60, (wide) => Math.max(wide, belowWide) + 10);
  // While a page changes over, the drawing can be a pixel or two wide for a moment: the plot is then empty, never of negative width.
  const right = Math.max(left, width - Math.max(14, Math.max(CHAR, ...xTicks.map((t) => widthOf(t.text)), belowWide) / 2 + 4));
  // A linear axis multiplies before it divides, so that its places come out to the last digit as they always have.
  const reach = (axis: PlotAxis, length: number, v: number) => (axis.scale === 'log' ? length * along(axis, v) : (length * (v - axis.min)) / (axis.max - axis.min));
  const px = (v: number) => left + reach(x, right - left, v);
  // A title under the plot is centred on the plot, and drawn towards the middle of the drawing where it would reach past the right edge.
  const under = (title: string) => Math.min((left + right) / 2, Math.max(width / 2, width - 2 - widthOf(title) / 2));
  const py = (v: number) => bottom - reach(y, bottom - top, v);
  const path = (points: readonly (PlotPoint | null)[]) => {
    let open = false;
    return points.map((p) => {
      if (!p || offAxis(x, p[0]) || offAxis(y, p[1])) { open = false; return ''; }
      const cmd = (open ? 'L' : 'M') + px(p[0]).toFixed(2) + ' ' + py(p[1]).toFixed(2);
      open = true;
      return cmd;
    }).join('');
  };
  const xTitle = x.below ? `${stacked ? '' : titleOf(x) + ', '}${titleOf(x.below)} below` : titleOf(x);
  const halo = { stroke: 'var(--stage)', strokeWidth: 4, paintOrder: 'stroke' } as const;
  // Each label takes the first of its places that is inside the plot and free of the labels before it; its usual place when none is.
  const placed: Box[] = [];
  const spots = lines.map((l): Spot | null => {
    if (!l.label || offAxis(l.axis === 'y' ? y : x, l.at)) return null;
    const wide = widthOf(l.label);
    let places: Spot[];
    if (l.axis === 'y') {
      const at = py(l.at), over = at - 6, under = at + 15, rows = at - top < 18 ? [under, over] : [over, under];
      places = [right - 4, left + 4].flatMap((x, side) => rows.map((y) => ({ x, y, end: side === 0 })));
    } else {
      const at = px(l.at), leftward = at > (left + right) / 2;
      places = [0, 1, 2, 3].flatMap((row) => [leftward, !leftward].map((end) => ({ x: at + (end ? -5 : 5), y: top + 13 + 16 * row, end })));
    }
    const free = (s: Spot) => { const b = boxOf(s, wide); return b.x0 >= left && b.x1 <= right && b.y0 >= top - 4 && b.y1 <= bottom && !placed.some((p) => meets(b, p)); };
    const spot = places.find(free) ?? places[0]!;
    placed.push(boxOf(spot, wide));
    return spot;
  });
  const sliderStep = cursor?.step ?? (x.max - x.min) / 200;
  const named = series.length > 1, fills = areas.flatMap((a) => [[a.above, 'above'], [a.below, 'below']] as const).filter(([name]) => name);
  return <div className="plot" data-testid={testId}>
    <svg ref={ref} className="plot-svg" width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary}>
      <clipPath id={id + 'c'}><rect x={left - 4} y={top - 5} width={Math.max(0, right - left + 8)} height={bottom - top + 10} /></clipPath>
      <g className="plot-grid">
        {xTicks.map((t) => <line key={t.v} x1={px(t.v)} x2={px(t.v)} y1={top} y2={bottom} />)}
        {yTicks.map((t) => <line key={t.v} x1={left} x2={right} y1={py(t.v)} y2={py(t.v)} />)}
      </g>
      {areas.map((a, i) => {
        const points = a.points.filter((p) => !offAxis(x, p[0]) && !offAxis(y, p[1]));
        if (!points.length) return null;
        // A level with no place on the axis fills to the lower edge and draws no line of its own.
        const placeless = offAxis(y, a.level), base = placeless ? bottom : py(a.level);
        const first = points[0]!, last = points[points.length - 1]!, level = Math.min(bottom, Math.max(top, base));
        const d = `M${px(first[0])} ${base}L` + points.map((p) => `${px(p[0]).toFixed(2)} ${py(p[1]).toFixed(2)}`).join('L') + `L${px(last[0])} ${base}Z`;
        return <g key={i} data-area={i}>
          <clipPath id={`${id}a${i}`}><rect x={left} y={top} width={right - left} height={level - top} /></clipPath>
          <clipPath id={`${id}b${i}`}><rect x={left} y={level} width={right - left} height={bottom - level} /></clipPath>
          <path d={d} className="plot-fill-above" data-side="above" clipPath={`url(#${id}a${i})`} />
          <path d={d} className="plot-fill-below" data-side="below" clipPath={`url(#${id}b${i})`} />
          {placeless ? null : <line className="plot-ref" x1={left} x2={right} y1={base} y2={base} />}
        </g>;
      })}
      <g className="plot-axis">
        <line x1={left} x2={left} y1={top} y2={bottom} />
        <line x1={left} x2={right} y1={bottom} y2={bottom} />
        {y.min < 0 && y.max > 0 ? <line x1={left} x2={right} y1={py(0)} y2={py(0)} data-zero="true" /> : null}
      </g>
      <g className="plot-text">
        {xTicks.map((t) => (t.text ? <text key={t.v} x={px(t.v)} y={bottom + 16} textAnchor="middle" data-tick="x">{t.text}</text> : null))}
        {x.below ? xTicks.map((t) => (t.text ? <text key={t.v} x={px(t.v)} y={bottom + 32} textAnchor="middle" data-tick="below">{belowText(t.v)}</text> : null)) : null}
        {yTicks.map((t) => (t.text ? <text key={t.v} x={left - 6} y={py(t.v) + 4.5} textAnchor="end" data-tick="y">{t.text}</text> : null))}
        <text className="plot-title" x={4} y={14} textAnchor="start">{titleOf(y)}</text>
        {stacked ? <text className="plot-title" x={under(titleOf(x))} y={height - 22} textAnchor="middle">{titleOf(x)}</text> : null}
        <text className="plot-title" x={under(xTitle)} y={height - 6} textAnchor="middle">{xTitle}</text>
      </g>
      <g clipPath={`url(#${id}c)`}>
        {/* Faint ones first, so they lie behind; among the others the first series is on top. */}
        {series.map((s, i) => ({ s, i })).reverse().sort((a, b) => Number(!a.s.faint) - Number(!b.s.faint)).map(({ s, i }) => <g key={s.name} data-series={s.name} data-faint={s.faint || undefined}>
          <path d={path(s.points)} fill="none" stroke={styleOf(i).colour} {...strokeOf(s.faint)} strokeDasharray={styleOf(i).dash} strokeLinejoin="round" />
          {s.dots?.map(([a, b], k) => (offAxis(x, a) || offAxis(y, b) ? null : <circle key={k} cx={px(a)} cy={py(b)} r={s.faint ? 3 : 4} fill={styleOf(i).colour} fillOpacity={s.faint ? FAINT_OPACITY : undefined} stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />))}
        </g>)}
      </g>
      {lines.map((l, i) => {
        if (offAxis(l.axis === 'y' ? y : x, l.at)) return null;
        const along = l.axis === 'y', at = along ? py(l.at) : px(l.at), spot = spots[i];
        return <g key={i} data-line={l.axis}>
          <line className="plot-ref" x1={along ? left : at} x2={along ? right : at} y1={along ? at : top} y2={along ? at : bottom} />
          {spot ? <text className="plot-text" {...halo} x={spot.x} y={spot.y} textAnchor={spot.end ? 'end' : 'start'}>{l.label}</text> : null}
        </g>;
      })}
      {cursor ? <g data-cursor={cursor.x} clipPath={`url(#${id}c)`}>
        <line className="plot-cursor-line" x1={px(cursor.x)} x2={px(cursor.x)} y1={top} y2={bottom} />
        {cursor.ys?.map((v, i) => <circle key={i} cx={px(cursor.x)} cy={py(v)} r={5.5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} />)}
      </g> : null}
      {pick ? <g className="plot-pick" aria-hidden="true">{series[pick.series]?.dots?.map(([a, b], k) => (offAxis(x, a) || offAxis(y, b) ? null : <g key={k}>
        {pick.chosen.includes(k) ? <circle cx={px(a)} cy={py(b)} r={9} fill="none" stroke="var(--marker)" strokeWidth={2.5} data-chosen={k} /> : null}
        <circle cx={px(a)} cy={py(b)} r={22} fill="transparent" data-pick={k} onClick={() => pick.onPick(k)} />
      </g>))}</g> : null}
    </svg>
    {named || fills.length ? <ul className="plot-legend" aria-label="Lines of the plot">
      {named ? series.map((s, i) => <li key={s.name}><svg width="30" height="10" aria-hidden="true"><line x1="0" x2="30" y1="5" y2="5" stroke={styleOf(i).colour} {...strokeOf(s.faint)} strokeDasharray={styleOf(i).dash} /></svg>{s.name}</li>) : null}
      {fills.map(([name, side]) => <li key={side + name}><span className={`plot-swatch plot-fill-${side}`} aria-hidden="true" />{name}</li>)}
    </ul> : null}
    {cursor?.onMove ? <label className="plot-slider">{cursor.label ?? titleOf(x)}
      <input type="range" min={x.min} max={x.max} step={sliderStep} value={cursor.x} aria-valuetext={cursor.text ?? positionText(cursor.x, sliderStep, x.unit)} onChange={(e) => cursor.onMove!(Number(e.target.value))} />
    </label> : null}
    {table ? <details className="plot-values"><summary>Table of values</summary><PlotTable {...table} /></details> : null}
  </div>;
}
