// Chapter 2 arrow kit, drawing part (chapter SSOT KV1 to KV3). SVG only; every size that must stay readable is given in screen
// pixels and divided by pxPerUnit, so labels and heads keep their size when the stage is scaled to the window.
import './arrows.css';
import { ARROW_STYLES, formatFor, shapeOf } from './arrows';
import type { ArrowKind, Scale, Vec } from './arrows';

/** A thin stage-coloured outline behind a label, so it stays readable where it crosses a line or another label. */
export const halo = (u: number) => ({ stroke: 'var(--stage)', strokeWidth: 3.5 * u, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const });

/** A symbol with a subscript, for example v with A: "v" then a smaller lowered "A". */
function Symbol({ base, sub, size }: { base: string; sub?: string | undefined; size: number }) {
  return <>{base}{sub ? <tspan fontSize={size * 0.75} dy={size * 0.28}>{sub}</tspan> : null}</>;
}

export interface ArrowProps {
  /** Start point in stage (SVG) units, y down. */
  readonly at: Vec;
  /** The physical vector, y up (m/s here); the kit flips it for the screen. */
  readonly vec: Vec;
  readonly scale: Scale;
  readonly kind: ArrowKind;
  readonly base: string;
  readonly sub?: string;
  /** Screen pixels per stage unit, from the stage's size observer. */
  readonly pxPerUnit: number;
  readonly opacity?: number;
  /** Where the letter sits: at the head (default) or beside the middle of the shaft (a side of a triangle). */
  readonly labelAt?: 'tip' | 'mid';
  /** Shortest drawn shaft, in screen pixels, that still carries its letter. Shorter shafts show no letter, so crowded diagrams stay readable (the points carry the names). Default 0: always. */
  readonly labelMinPx?: number;
}

export function Arrow({ at, vec, scale, kind, base, sub, pxPerUnit, opacity = 1, labelAt = 'tip', labelMinPx = 0 }: ArrowProps) {
  const style = ARROW_STYLES[kind], u = 1 / pxPerUnit, colour = `var(${style.colourVar})`;
  const value = Math.hypot(vec[0], vec[1]), shape = shapeOf(value, scale, pxPerUnit), fs = 13 * u;
  const data = { 'data-arrow': kind, 'data-shape': shape, 'data-label': base + (sub ?? ''), 'data-px': (value * scale.unitsPer * pxPerUnit).toFixed(1) };
  if (shape === 'zero') {
    return <g {...data} opacity={opacity} aria-hidden="true">
      <circle cx={at[0]} cy={at[1]} r={6 * u} fill="none" stroke={colour} strokeWidth={2 * u} />
      <text x={at[0] + 10 * u} y={at[1] - 8 * u} fontSize={fs} fill={colour} fontWeight={700} {...halo(u)}><Symbol base={base} sub={sub} size={fs} /> = 0</text>
    </g>;
  }
  if (shape === 'chip') {
    const text = base + (sub ?? '') + ' ' + formatFor(kind, value), w = Math.max(64, 14 + 7.3 * text.length) * u, h = 20 * u; // the chip grows with its text, so a long name never spills out of it
    return <g {...data} opacity={opacity} aria-hidden="true">
      <rect x={at[0] + 8 * u} y={at[1] - 10 * u} width={w} height={h} rx={10 * u} fill="var(--arrow-chip-bg)" stroke={colour} strokeWidth={1.5 * u} />
      <text x={at[0] + 8 * u + w / 2} y={at[1] + 4 * u} fontSize={fs} fill={colour} textAnchor="middle" fontWeight={700}><Symbol base={base} sub={sub} size={fs} /> {formatFor(kind, value)}</text>
    </g>;
  }
  const dx = vec[0] * scale.unitsPer, dy = -vec[1] * scale.unitsPer, len = Math.hypot(dx, dy), ex = dx / len, ey = dy / len;
  const tip: Vec = [at[0] + dx, at[1] + dy], hl = Math.min(11 * u, len * 0.45), hw = hl * 0.42, gap = hl * 0.85;
  const head = (back: number) => {
    const bx = tip[0] - ex * back, by = tip[1] - ey * back;
    return <polygon key={back} points={`${bx},${by} ${bx - ex * hl - ey * hw},${by - ey * hl + ex * hw} ${bx - ex * hl + ey * hw},${by - ey * hl - ex * hw}`} fill={colour} />;
  };
  const shaftEnd = style.heads === 2 ? gap + hl * 0.9 : hl * 0.9;
  const dash = style.dash ? style.dash.map((d) => d * u).join(' ') : undefined;
  return <g {...data} data-start={`${at[0].toFixed(2)},${at[1].toFixed(2)}`} data-tip={`${tip[0].toFixed(2)},${tip[1].toFixed(2)}`} opacity={opacity} aria-hidden="true">
    {style.ring ? <circle cx={at[0]} cy={at[1]} r={4 * u} fill="var(--arrow-chip-bg)" stroke={colour} strokeWidth={1.5 * u} /> : null}
    <line x1={at[0]} y1={at[1]} x2={tip[0] - ex * shaftEnd} y2={tip[1] - ey * shaftEnd} stroke={colour} strokeWidth={3 * u} strokeDasharray={dash} strokeLinecap="butt" />
    {head(0)}{style.heads === 2 ? head(gap) : null}
    {len * pxPerUnit < labelMinPx ? null : labelAt === 'mid'
      ? <text x={(at[0] + tip[0]) / 2 - ey * 14 * u} y={(at[1] + tip[1]) / 2 + ex * 14 * u + 4 * u} fontSize={fs} fill={colour} fontWeight={700} textAnchor="middle" {...halo(u)}><Symbol base={base} sub={sub} size={fs} /></text>
      : <text x={tip[0] + (ex >= 0 ? 8 : -8) * u} y={tip[1] + (ey >= 0 ? 14 : -6) * u} fontSize={fs} fill={colour} fontWeight={700} textAnchor={ex >= 0 ? 'start' : 'end'} {...halo(u)}><Symbol base={base} sub={sub} size={fs} /></text>}
  </g>;
}

/** The printed scale bar of KV2, with its value, and the declared-speed sentence of KV5 under it. */
export function ScaleBar({ at, scale, unit, pxPerUnit, note }: { at: Vec; scale: Scale; unit: string; pxPerUnit: number; note?: string }) {
  const u = 1 / pxPerUnit, fs = 12 * u, t = 4 * u;
  return <g data-scale-bar={scale.barValue} aria-hidden="true">
    <line x1={at[0]} y1={at[1]} x2={at[0] + scale.barUnits} y2={at[1]} stroke="var(--text)" strokeWidth={2 * u} />
    <line x1={at[0]} y1={at[1] - t} x2={at[0]} y2={at[1] + t} stroke="var(--text)" strokeWidth={2 * u} />
    <line x1={at[0] + scale.barUnits} y1={at[1] - t} x2={at[0] + scale.barUnits} y2={at[1] + t} stroke="var(--text)" strokeWidth={2 * u} />
    <text x={at[0] + scale.barUnits + 6 * u} y={at[1] + 4 * u} fontSize={fs} fill="var(--text)">{scale.barValue} {unit}</text>
    {note ? <text x={at[0]} y={at[1] + 18 * u} fontSize={fs} fill="var(--text)">{note}</text> : null}
  </g>;
}
