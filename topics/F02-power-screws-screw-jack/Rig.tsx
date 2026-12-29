// The drawn rig of F02: a screw jack in side view, one turn of its thread unrolled into a ramp with its forces, and the badge and key that go
// with them. Drawing only: the places of every part and arrow come from view.ts (`jackScene`, `rampScene`, `torqueArrow`), and nothing here
// works out a force. Labels and line widths keep their size on screen: `u` is stage units per screen pixel. Each force has its own line style and its own
// letter or word, and each state its own shape and word, so colour is never the only cue.
import { useId, useRef } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { BADGES, JACK_STAGE, SCALE_BAR, TURN_ARC } from './view';
import type { Arrow as ArrowPlace, jackScene, rampScene, torqueArrow } from './view';
import type { JackState } from './model';

export type Point = readonly [number, number];
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const times = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
const points = (all: readonly Point[]): string => all.map((p) => p.join(',')).join(' ');

export type ForceKind = 'W' | 'push' | 'N' | 'friction' | 'torque';
export const STYLES: Readonly<Record<ForceKind, { readonly colour: string; readonly width: number; readonly dash?: readonly [number, number] }>> = {
  W: { colour: 'var(--output)', width: 2.5 },
  push: { colour: 'var(--accent)', width: 3.5 },
  N: { colour: 'var(--coupler)', width: 2.5, dash: [9, 5] },
  friction: { colour: 'var(--marker)', width: 4, dash: [3, 3] },
  torque: { colour: 'var(--text)', width: 2 },
};

export function Arrow({ from, to, u, kind }: { from: Point; to: Point; u: number; kind: ForceKind }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 0.5) return null;
  const d: Point = [dx / length, dy / length], head = Math.min(10 * u, 0.7 * length), base = add(to, times(d, -head)), side = times([-d[1], d[0]], 0.5 * head);
  const style = STYLES[kind], left = add(base, side), right = add(base, times(side, -1));
  return <g data-arrow={kind}>
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={style.colour} strokeWidth={style.width * u} {...(style.dash ? { strokeDasharray: style.dash.map((v) => v * u).join(' ') } : {})} />
    <path d={`M${to[0]} ${to[1]}L${left[0]} ${left[1]}L${right[0]} ${right[1]}Z`} fill={style.colour} />
  </g>;
}

/** A label of 14 px on screen with a thin halo, so that it stays readable over a line. */
export function Label({ x, y, u, anchor = 'start', children }: { x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return <text x={x} y={y} fontSize={14 * u} textAnchor={anchor} paintOrder="stroke" stroke="var(--stage)" strokeWidth={3 * u} fontWeight={600} style={{ fill: 'var(--text)' }}>{children}</text>;
}
export const Leader = ({ from, to, u }: { from: Point; to: Point; u: number }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="var(--muted)" strokeWidth={1.5 * u} />;

export interface JackProps {
  readonly s: ReturnType<typeof jackScene>;
  readonly u: number;
  /** What stands beside the load's weight arrow. */
  readonly weight: string;
  /** Names of the parts, as the first figure gives them. The lab names the nut only. */
  readonly named?: readonly string[] | undefined;
  /** The curved arrow of the torque on the screw, while the handle turns it. */
  readonly turning?: ReturnType<typeof torqueArrow> | undefined;
}
export function Jack({ s, u, weight, named, turning }: JackProps) {
  const clip = useId().replace(/:/g, ''), cx = JACK_STAGE.centreX, { load, cup, head, collar, nut, core, handle } = s;
  const [, handleName, nutName, screwName, collarName] = named ?? [];
  const line = { stroke: 'var(--text)', strokeWidth: 1.5 * u } as const;
  return <g data-jack="true">
    <rect x={load.x} y={load.y} width={load.width} height={load.height} fill="var(--soft)" {...line} data-load="true" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={load.x + 8 + 42 * i} y1={load.y + load.height} x2={load.x + 32 + 42 * i} y2={load.y} stroke="var(--muted)" strokeWidth={u} />)}
    <Arrow from={[cx, load.y - 78]} to={[cx, load.y - 2]} u={u} kind="W" />
    <Label x={cx + 12 * u} y={load.y - 40} u={u}>{weight}</Label>
    <rect x={cup.x} y={cup.y} width={cup.width} height={cup.height} fill="var(--surface)" {...line} />
    <clipPath id={clip}><rect x={0} y={s.clip.top} width={JACK_STAGE.width} height={s.clip.bottom - s.clip.top} /></clipPath>
    <rect x={core.x} y={core.y} width={core.width} height={core.height} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
    <g clipPath={`url(#${clip})`}>
      {[...s.bands].sort((a, b) => Number(a.marked) - Number(b.marked)).map((b, i) => <polygon key={i} points={points(b.points)} data-start={b.start} data-marked={b.marked || undefined}
        fill={b.marked ? 'var(--accent)' : b.start === 0 ? 'var(--accent-soft)' : 'var(--surface)'} stroke="var(--moving)" strokeWidth={(b.marked ? 3.5 : b.start === 0 ? 2.5 : 1.2) * u} />)}
    </g>
    <rect x={head.x} y={head.y} width={head.width} height={head.height} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-head={head.y.toFixed(2)} />
    <rect x={collar.x} y={collar.y} width={collar.width} height={collar.height} fill={collar.shown ? 'var(--marker)' : 'var(--surface)'} {...line} data-collar={collar.shown} />
    <rect x={nut.x} y={nut.y} width={nut.width} height={nut.height} fill="var(--soft)" stroke="var(--ground)" strokeWidth={2.5 * u} />
    <Label x={cx} y={nut.y + 70} u={u} anchor="middle">{nutName ?? 'nut (fixed)'}</Label>
    {turning ? <g data-turning={turning.words}>
      <polyline points={points(turning.points)} fill="none" stroke="var(--stage)" strokeWidth={6 * u} strokeLinecap="round" />
      <polyline points={points(turning.points.slice(0, -2))} fill="none" stroke={STYLES.torque.colour} strokeWidth={STYLES.torque.width * u} />
      <Arrow from={turning.points[turning.points.length - 3]!} to={turning.points[turning.points.length - 1]!} u={u} kind="torque" />
      <Label x={cx} y={TURN_ARC.labelY} u={u} anchor="middle">{turning.words}</Label>
    </g> : null}
    <line x1={handle.from[0]} y1={handle.from[1]} x2={handle.to[0]} y2={handle.to[1]} stroke="var(--ground)" strokeWidth={6 * u} strokeLinecap="round" data-handle="true" />
    <circle cx={handle.to[0]} cy={handle.to[1]} r={5 * u} fill="var(--ground)" />
    {s.runsDown ? <g data-runs-down="true">
      <Arrow from={[48, load.y + load.height + 12]} to={[48, load.y + load.height + 92]} u={u} kind="W" />
      {/* Two lines: the words stand beside the thread, not on it, on a phone. */}
      <Label x={8} y={load.y + load.height + 112} u={u}>runs</Label>
      <Label x={8} y={load.y + load.height + 112 + 19 * u} u={u}>down</Label>
    </g> : null}
    {named ? <>
      <Label x={JACK_STAGE.width - 6} y={head.y + 46} u={u} anchor="end">{handleName}</Label>
      <Leader from={[52, 292]} to={[cx - 80, 300]} u={u} />
      <Label x={6} y={286} u={u}>{screwName}</Label>
      <Leader from={[310, 188]} to={[collar.x + collar.width, collar.y + 3]} u={u} />
      <Label x={JACK_STAGE.width - 6} y={188} u={u} anchor="end">{collarName}</Label>
    </> : null}
  </g>;
}

export interface RampProps {
  readonly s: ReturnType<typeof rampScene>;
  readonly u: number;
  /** The weight and, when the case has them, the level push, the normal force and friction. */
  readonly forces?: boolean;
  /** `short`: the run, the lead and the angle, as in the lab. `full`: every dimension of the figure. */
  readonly dims?: 'short' | 'full' | 'none';
  /** The dashed line at the friction angle. */
  readonly frictionLine?: boolean;
}
export function Ramp({ s, u, forces = true, dims = 'short', frictionLine = false }: RampProps) {
  const { foot, end, top, block } = s, [cx, cy] = block.centre;
  const second = (dims === 'full' ? 40 : forces ? 36 : 18) * u;
  // The lead stands clear above the block and its arrows, however low the top of the ramp is.
  const riseY = (dims === 'short' ? Math.min(top[1], 202) : top[1]) - 9 * u;
  const tip = (a: ArrowPlace): Point => a.to;
  const fromLeft = s.push ? s.push.from[0] < s.push.to[0] : true;
  return <g data-ramp="true">
    <path d={`M${foot[0]} ${foot[1]}L${end[0]} ${end[1]}L${top[0]} ${top[1]}Z`} fill="var(--soft)" stroke="var(--ground)" strokeWidth={1.5 * u} />
    <line x1={foot[0]} y1={foot[1]} x2={top[0]} y2={top[1]} stroke="var(--ground)" strokeWidth={3.5 * u} />
    {frictionLine ? <line x1={foot[0]} y1={foot[1]} x2={s.frictionLine.to[0]} y2={s.frictionLine.to[1]} stroke="var(--text)" strokeWidth={2 * u} strokeDasharray={`${7 * u} ${5 * u}`} data-friction-line="true" /> : null}
    {/* The figure of one turn laid flat is about the ramp alone, so the crate is left off it. */}
    {dims === 'full' ? null : <rect x={cx - block.side / 2} y={cy - block.side / 2} width={block.side} height={block.side} rx={4} transform={`rotate(${block.turnDeg} ${cx} ${cy})`} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} data-block="true" />}
    {forces ? <>
      <Arrow from={s.weight.from} to={s.weight.to} u={u} kind="W" />
      <Label x={tip(s.weight)[0] + 9 * u} y={tip(s.weight)[1]} u={u}>W</Label>
      {s.normal ? <><Arrow from={s.normal.from} to={s.normal.to} u={u} kind="N" /><Label x={tip(s.normal)[0] - 8 * u} y={tip(s.normal)[1] + 10 * u} u={u} anchor="end">N</Label></> : null}
      {s.push ? <><Arrow from={s.push.from} to={s.push.to} u={u} kind="push" />
        {/* The grip mark: a short bar at the end where the hand is. */}
        <line x1={s.push.from[0]} y1={s.push.from[1] - 8 * u} x2={s.push.from[0]} y2={s.push.from[1] + 8 * u} stroke={STYLES.push.colour} strokeWidth={4 * u} data-grip="true" />
        <Label x={s.push.from[0]} y={s.push.from[1] - 13 * u} u={u} anchor={fromLeft ? 'end' : 'start'}>Fₜ</Label></> : null}
      {s.friction ? <><Arrow from={s.friction.from} to={s.friction.to} u={u} kind="friction" />
        <Label x={tip(s.friction)[0]} y={tip(s.friction)[1] + 19 * u} u={u} anchor={s.friction.to[0] < s.friction.from[0] ? 'end' : 'start'}>friction</Label></> : null}
      <g data-scale="true">
        <path d={`M20 ${454 - 6 * u}V${454 + 6 * u}M20 454H${20 + SCALE_BAR.length}M${20 + SCALE_BAR.length} ${454 - 6 * u}V${454 + 6 * u}`} stroke="var(--text)" strokeWidth={2 * u} fill="none" />
        <Label x={20} y={454 - 11 * u} u={u}>{SCALE_BAR.label}</Label>
      </g>
    </> : null}
    {dims !== 'none' ? <>
      <Label x={foot[0] - 30} y={foot[1] + second} u={u}>{s.labels.angle}</Label>
      <Label x={end[0]} y={riseY} u={u} anchor="end">{s.labels.rise}</Label>
      {/* A dashed upright leads the eye from a lead that stands high to the corner it measures. */}
      {top[1] - riseY > 16 * u ? <line x1={end[0] - 2} y1={riseY + 6 * u} x2={end[0] - 2} y2={top[1] - 2 * u} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${4 * u}`} /> : null}
      {dims === 'short' ? <Label x={end[0]} y={foot[1] + second} u={u} anchor="end">{s.run}</Label> : <>
        <Label x={(foot[0] + end[0]) / 2} y={foot[1] + 18 * u} u={u} anchor="middle">{s.labels.base}</Label>
        {/* Left of the middle, so that the length of the slope stays clear of the lead on a phone. */}
        <Label x={(foot[0] + end[0]) / 2 - 40} y={(foot[1] + top[1]) / 2 - 10 * u} u={u} anchor="middle">{s.labels.slope}</Label>
      </>}
    </> : null}
  </g>;
}

// The badge: a shape and a word for each state.

const SHAPES: Readonly<Record<JackState, ReactNode>> = {
  holds: <rect x={3} y={3} width={14} height={14} />,
  edge: <path d="M10 2L19 18H1Z" />,
  'runs-back': <path d="M7 1H13V9H19L10 19L1 9H7Z" />,
};
export function Badge({ state, testId }: { state: JackState; testId?: string }) {
  return <span className="f02-badge" data-state={state} data-testid={testId}>
    <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true" fill="currentColor">{SHAPES[state]}</svg>
    {BADGES[state]}
  </span>;
}

/** What each arrow of a ramp stands for, with the value of each force when the drawing gives them. */
export function Key({ rows, line }: { rows: readonly (readonly [ForceKind, ReactNode])[]; line?: string | undefined }) {
  return <ul className="f02-key" aria-label="The arrows">
    {rows.map(([kind, words]) => <li key={kind}>
      <svg viewBox="0 0 34 12" width={34} height={12} aria-hidden="true"><Arrow from={[1, 6]} to={[33, 6]} u={1} kind={kind} /></svg>
      <span>{words}</span>
    </li>)}
    {line ? <li><svg viewBox="0 0 34 12" width={34} height={12} aria-hidden="true"><line x1={1} y1={6} x2={33} y2={6} stroke="var(--text)" strokeWidth={2} strokeDasharray="7 5" /></svg><span>{line}</span></li> : null}
  </ul>;
}

/** A pointer's place in the units of a drawing `width` wide. The units fill the content box; the box the browser reports takes in the CSS border too. */
export function pointerAt(svg: Element, e: { clientX: number; clientY: number }, width: number): [number, number] {
  const box = svg.getBoundingClientRect(), css = getComputedStyle(svg), px = (v: string) => parseFloat(v) || 0;
  const left = px(css.borderLeftWidth), inside = box.width - left - px(css.borderRightWidth), k = width / (inside > 0 ? inside : width);
  return [(e.clientX - box.left - left) * k, (e.clientY - box.top - px(css.borderTopWidth)) * k];
}

/**
 * The end of the handle on the stage, which can be dragged round with a pointer. The slider beside the stage does the same from the keyboard.
 * The handle turns about a vertical axis and is seen from the side, so its circle is squashed; `onTurn` gets the angle turned since the last
 * move of the pointer, in degrees, and `onEnd` is the release.
 */
export function Grab({ at, centre, u, onTurn, onEnd }: { at: Point; centre: Point; u: number; onTurn: (deltaDeg: number) => void; onEnd: () => void }) {
  const last = useRef<number | null>(null);
  const angleAt = (e: PointerEvent<SVGCircleElement>): number => {
    const [x, y] = pointerAt(e.currentTarget.ownerSVGElement!, e, JACK_STAGE.width);
    return (Math.atan2((y - centre[1]) / 0.25, x - centre[0]) * 180) / Math.PI;
  };
  const end = () => { if (last.current !== null) { last.current = null; onEnd(); } };
  return <g>
    <circle cx={at[0]} cy={at[1]} r={8 * u} fill="var(--stage)" stroke="var(--accent)" strokeWidth={3 * u} />
    <circle className="f02-hit" data-testid="f02-drag" cx={at[0]} cy={at[1]} r={22 * u}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); last.current = angleAt(e); }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        const now = angleAt(e), delta = ((now - last.current + 540) % 360) - 180;
        last.current = now;
        onTurn(delta);
      }}
      onPointerUp={end} onPointerCancel={end} />
  </g>;
}
