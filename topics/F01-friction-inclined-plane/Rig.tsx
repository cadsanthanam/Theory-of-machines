// The drawn rig of F01: a crate on a ramp with its force arrows, the state badge and the handle that is dragged. Drawing only: the places of the
// crate and of every arrow come from view.ts (`scene`), and nothing here works out a force. Labels and line widths keep their size on screen:
// `u` is stage units per screen pixel. Each force has its own line style and its own letter, so colour is never the only cue.
import type { PointerEvent, ReactNode } from 'react';
import { useRef } from 'react';
import { BADGES, CONTACT_LOST_BADGE, DEG, SCALE_BAR, STAGE, UNITS_PER_N, dataOf, scene } from './view';
import type { Case, Family } from './view';

export type Point = readonly [number, number];
export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const times = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
/** Unit vectors up the slope and away from the ramp, with y downward. */
export const axes = (slopeRad: number): { up: Point; out: Point } => ({ up: [Math.cos(slopeRad), -Math.sin(slopeRad)], out: [-Math.sin(slopeRad), -Math.cos(slopeRad)] });
/** The height of the ramp's surface, or of the level ground left of its foot, at a given x. */
export const rampY = (x: number, slopeRad: number): number => STAGE.foot[1] - Math.max(0, x - STAGE.foot[0]) * Math.tan(slopeRad);

export type ForceKind = 'W' | 'F' | 'N' | 'Ff' | 'R' | 'axis';
export const STYLES: Readonly<Record<ForceKind, { readonly colour: string; readonly width: number; readonly dash?: readonly [number, number] }>> = {
  W: { colour: 'var(--output)', width: 2.5 },
  F: { colour: 'var(--accent)', width: 3.5 },
  N: { colour: 'var(--coupler)', width: 2.5, dash: [9, 5] },
  Ff: { colour: 'var(--marker)', width: 4, dash: [3, 3] },
  R: { colour: 'var(--muted)', width: 1.5 },
  axis: { colour: 'var(--text)', width: 1.5 },
};

export function Arrow({ from, to, u, kind, dash }: { from: Point; to: Point; u: number; kind: ForceKind; dash?: readonly [number, number] | undefined }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 0.5) return null;
  const d: Point = [dx / length, dy / length], head = Math.min(10 * u, 0.7 * length), base = add(to, times(d, -head)), side = times([-d[1], d[0]], 0.5 * head);
  const style = STYLES[kind], pattern = dash ?? style.dash, left = add(base, side), right = add(base, times(side, -1));
  return <g data-arrow={kind}>
    <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={style.colour} strokeWidth={style.width * u} {...(pattern ? { strokeDasharray: pattern.map((v) => v * u).join(' ') } : {})} />
    <path d={`M${to[0]} ${to[1]}L${left[0]} ${left[1]}L${right[0]} ${right[1]}Z`} fill={style.colour} />
  </g>;
}

/** A label of 14 px on screen with a thin halo, so that it stays readable over a line. */
export function Label({ x, y, u, anchor = 'start', children }: { x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return <text x={x} y={y} fontSize={14 * u} textAnchor={anchor} paintOrder="stroke" stroke="var(--stage)" strokeWidth={3 * u} fontWeight={600} style={{ fill: 'var(--text)' }}>{children}</text>;
}
export const FrictionName = () => <>F<tspan dy="0.25em" fontSize="75%">f</tspan></>;

/** The grip mark: a short bar across the applied force, at the end where the hand is. */
function Grip({ at, along, u }: { at: Point; along: Point; u: number }) {
  const side = times([-along[1], along[0]], 8 * u), a = add(at, side), b = add(at, times(side, -1));
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={STYLES.F.colour} strokeWidth={4 * u} data-grip="true" />;
}

/** The ramp with its ground line, the angle at its foot and, when given, the angle written under the ground. */
export function Ramp({ slopeRad, u, text }: { slopeRad: number; u: number; text?: string | undefined }) {
  const [x, y] = STAGE.foot, { up } = axes(slopeRad), top = add(STAGE.foot, times(up, STAGE.rampLength)), r = 70;
  return <g data-ramp="true">
    <path d={`M${x} ${y}L${top[0]} ${top[1]}L${top[0]} ${y}Z`} fill="var(--soft)" />
    <line x1={16} y1={y} x2={STAGE.width - 16} y2={y} stroke="var(--ground)" strokeWidth={1.5 * u} />
    <line x1={x} y1={y} x2={top[0]} y2={top[1]} stroke="var(--ground)" strokeWidth={3.5 * u} />
    {slopeRad > 0.01 ? <path d={`M${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * up[0]} ${y + r * up[1]}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} /> : null}
    {/* The angle stands on a second line under the ground: the first is the place of the friction letter when the crate is low. */}
    {text ? <Label x={x} y={y + 31 * u} u={u}>{text}</Label> : null}
  </g>;
}

/** The crate: a square standing on the ramp, turned with it. */
export function Crate({ centre, side, turnDeg, u, dashed }: { centre: Point; side: number; turnDeg: number; u: number; dashed?: boolean }) {
  return <rect x={centre[0] - side / 2} y={centre[1] - side / 2} width={side} height={side} rx={4} transform={`rotate(${turnDeg} ${centre[0]} ${centre[1]})`}
    fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} {...(dashed ? { strokeDasharray: `${5 * u} ${4 * u}` } : {})} data-crate="true" />;
}

export function ScaleBar({ u }: { u: number }) {
  const x1 = STAGE.width - 16, x0 = x1 - SCALE_BAR.length, y = STAGE.height - 14;
  return <g data-scale="true">
    <path d={`M${x0} ${y - 6 * u}V${y + 6 * u}M${x0} ${y}H${x1}M${x1} ${y - 6 * u}V${y + 6 * u}`} stroke="var(--text)" strokeWidth={2 * u} fill="none" />
    <Label x={x1} y={y - 11 * u} u={u} anchor="end">{SCALE_BAR.label}</Label>
  </g>;
}

export interface SceneProps {
  readonly c: Case;
  readonly u: number;
  /** How far the crate has slid up the ramp, in metres (negative: down it). */
  readonly slidM?: number;
  readonly forces?: boolean;
  /** The ramp's total push R, the normal force and friction together. */
  readonly showR?: boolean;
  /** "Crate, 40 kg" in the top left corner. */
  readonly mass?: boolean;
  readonly scaleBar?: boolean;
  /** A faint copy of the least rope pull found so far. */
  readonly mark?: { readonly ropeDeg: number; readonly pullN: number } | null;
}

export function Scene({ c, u, slidM = 0, forces = true, showR = false, mass = true, scaleBar = true, mark = null }: SceneProps) {
  const s = scene(c, slidM), d = dataOf(c), a = c.slopeDeg * DEG, theta = (c.ropeDeg ?? 0) * DEG, { up, out } = axes(a);
  const centre: Point = s.crate.centre, cx = centre[0], friction = d.frictionN!;
  const rope = c.mode !== undefined || theta !== 0;
  // N's letter stands on one side of its tip and R's on the other, away from the way R leans.
  const nSide = showR && friction > 0 ? -1 : 1, fSide = friction < 0 ? -1 : 1;
  const frictionX = cx + 12 * u * fSide, frictionY = rampY(fSide > 0 ? frictionX : frictionX - 20 * u, a) + 17 * u;
  const ring = add(centre, times(up, s.crate.side / 2 + 8 * u));
  return <g data-scene="true">
    <Ramp slopeRad={a} u={u} text={s.slopeLabel} />
    <Crate centre={centre} side={s.crate.side} turnDeg={s.crate.turnDeg} u={u} />
    {mark ? (() => {
      const dir = add(times(up, Math.cos(mark.ropeDeg * DEG)), times(out, Math.sin(mark.ropeDeg * DEG))), tip = add(centre, times(dir, mark.pullN * UNITS_PER_N));
      return <g data-mark={mark.ropeDeg}><line x1={cx} y1={centre[1]} x2={tip[0]} y2={tip[1]} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${3 * u} ${3 * u}`} /><circle cx={tip[0]} cy={tip[1]} r={5 * u} fill="none" stroke="var(--muted)" strokeWidth={2 * u} /></g>;
    })() : null}
    {forces ? <>
      <Arrow from={s.weight.from} to={s.weight.to} u={u} kind="W" />
      <Arrow from={s.normal.from} to={s.normal.to} u={u} kind="N" />
      {s.friction ? <Arrow from={s.friction.from} to={s.friction.to} u={u} kind="Ff" /> : <circle cx={ring[0]} cy={ring[1]} r={5 * u} fill="var(--stage)" stroke={STYLES.Ff.colour} strokeWidth={2 * u} data-zero="true" />}
      {showR ? <Arrow from={s.reaction.from} to={s.reaction.to} u={u} kind="R" /> : null}
      {s.effort ? <g data-effort="true">
        <Arrow from={s.effort.from} to={s.effort.to} u={u} kind="F" />
        {rope ? <Grip at={s.effort.to} along={times([s.effort.to[0] - s.effort.from[0], s.effort.to[1] - s.effort.from[1]], 1 / Math.hypot(s.effort.to[0] - s.effort.from[0], s.effort.to[1] - s.effort.from[1]))} u={u} /> : <Grip at={s.effort.from} along={up} u={u} />}
        {rope
          ? <Label x={s.effort.to[0] + 12 * u} y={s.effort.to[1] + 5 * u} u={u}>F</Label>
          : <Label x={s.effort.from[0] + out[0] * 20 * u} y={s.effort.from[1] + out[1] * 20 * u} u={u} anchor="middle">F</Label>}
      </g> : null}
      <Label x={s.weight.to[0] + 9 * u} y={s.weight.to[1]} u={u}>W</Label>
      <Label x={Math.max(s.normal.to[0] + 9 * u * nSide, 10 * u)} y={s.normal.to[1] + 9 * u} u={u} anchor={nSide > 0 ? 'start' : 'end'}>N</Label>
      {showR ? <Label x={s.reaction.to[0] - 9 * u * nSide} y={s.reaction.to[1] + 9 * u} u={u} anchor={nSide > 0 ? 'end' : 'start'}>R</Label> : null}
      {s.friction
        ? <Label x={frictionX} y={frictionY} u={u} anchor={fSide > 0 ? 'start' : 'end'}><FrictionName /></Label>
        : <Label x={frictionX} y={frictionY} u={u}><FrictionName /> 0</Label>}
    </> : null}
    {mass ? <Label x={10} y={20 * u} u={u}>Crate, {s.massLabel}</Label> : null}
    {scaleBar ? <ScaleBar u={u} /> : null}
  </g>;
}

// The badge: a shape and a word for each state.

export type BadgeKind = Family | 'lost';
const SHAPES: Readonly<Record<BadgeKind, ReactNode>> = {
  held: <rect x={3} y={3} width={14} height={14} />,
  'about to slip': <path d="M10 2L19 18H1Z" />,
  sliding: <path d="M1 7H10V2L19 10L10 18V13H1Z" />,
  lost: <circle cx={10} cy={10} r={7.5} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray="8 4" />,
};
export function Badge({ kind, testId }: { kind: BadgeKind; testId?: string }) {
  return <span className="f01-badge" data-state={kind} data-testid={testId}>
    <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true" fill="currentColor">{SHAPES[kind]}</svg>
    {kind === 'lost' ? CONTACT_LOST_BADGE : BADGES[kind]}
  </span>;
}

/** What each line style stands for, with the value of each force when a drawing gives them. */
export function Key({ showR = false, values = {} }: { showR?: boolean; values?: Readonly<Partial<Record<ForceKind, string>>> }) {
  const rows: readonly (readonly [ForceKind, ReactNode, string])[] = [
    ['W', 'W', 'weight'], ['N', 'N', 'push of the ramp'], ['Ff', <>F<sub>f</sub></>, 'friction'], ['F', 'F', 'your push or pull'],
    ...(showR ? [['R', 'R', 'the ramp\u2019s total push'] as const] : []),
  ];
  return <ul className="f01-key" aria-label="The arrows">{rows.map(([kind, name, words]) => <li key={kind}>
    <svg viewBox="0 0 34 12" width={34} height={12} aria-hidden="true"><Arrow from={[1, 6]} to={[33, 6]} u={1} kind={kind} /></svg>
    <span>{name}{values[kind] ? ` = ${values[kind]}` : ''}, {words}</span>
  </li>)}</ul>;
}

/** A pointer's place in the units of a drawing `width` wide. The units fill the content box; the box the browser reports takes in the CSS border too. */
export function pointerAt(svg: Element, e: { clientX: number; clientY: number }, width: number): [number, number] {
  const box = svg.getBoundingClientRect(), css = getComputedStyle(svg), px = (v: string) => parseFloat(v) || 0;
  const left = px(css.borderLeftWidth), inside = box.width - left - px(css.borderRightWidth), k = width / (inside > 0 ? inside : width);
  return [(e.clientX - box.left - left) * k, (e.clientY - box.top - px(css.borderTopWidth)) * k];
}

/**
 * A handle on the stage that can be dragged with a pointer. The slider beside the stage does the same from the keyboard. `onDrag` gets the
 * pointer's place in stage units, shifted by where the handle was taken hold of; `onEnd` is the release, which commits the case.
 */
export function Handle({ at, u, onDrag, onEnd }: { at: Point; u: number; onDrag: (p: Point) => void; onEnd: () => void }) {
  const grab = useRef<Point | null>(null);
  const place = (e: PointerEvent<SVGCircleElement>): Point => {
    return pointerAt(e.currentTarget.ownerSVGElement!, e, STAGE.width);
  };
  const end = () => { if (grab.current) { grab.current = null; onEnd(); } };
  return <g>
    <circle cx={at[0]} cy={at[1]} r={8 * u} fill="var(--stage)" stroke="var(--accent)" strokeWidth={3 * u} />
    <circle className="f01-hit" data-testid="f01-drag" cx={at[0]} cy={at[1]} r={22 * u}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const p = place(e); grab.current = [at[0] - p[0], at[1] - p[1]]; }}
      onPointerMove={(e) => { if (grab.current) onDrag(add(place(e), grab.current)); }}
      onPointerUp={end} onPointerCancel={end} />
  </g>;
}
