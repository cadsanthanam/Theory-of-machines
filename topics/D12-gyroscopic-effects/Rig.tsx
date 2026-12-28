// The drawings of D12: the ship seen from above and from starboard, the wheel on its stand seen from above and turning with the axle, and
// the arrows they share. Directions and couples come from the model's vectors; arrow lengths show direction only, because H, Ω and M have
// different units (their sizes are in the table). Each drawing is its own component so that its labels are sized when it appears.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Tendency, VehicleRun, WheelPoint, WheelRun } from './model';
import { arrowIn, fromAbove, fromStarboard } from './view';
import type { Point } from './view';

export type ViewName = 'above' | 'side';
type P = readonly [number, number];
const INK = { spin: 'var(--moving)', turn: 'var(--output)', couple: 'var(--coupler)', frame: 'var(--text)', hull: 'var(--ground)' } as const;
const DASH = { spin: undefined, turn: '7 4', couple: '9 3 2 3' } as const;

export function Arrow({ from, to, u, colour, dash, width = 3 }: { from: P; to: P; u: number; colour: string; dash?: string | undefined; width?: number }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], size = Math.hypot(dx, dy) || 1, ux = dx / size, uy = dy / size, head = 8 * u, half = 4.5 * u;
  const bx = to[0] - ux * head, by = to[1] - uy * head;
  return <g>
    <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={colour} strokeWidth={width * u} {...(dash ? { strokeDasharray: dash } : {})} />
    <polygon points={`${to[0]},${to[1]} ${bx - uy * half},${by + ux * half} ${bx + uy * half},${by - ux * half}`} fill={colour} />
  </g>;
}
/** A vector at right angles to the drawing: a dot when it comes toward the viewer, a cross when it goes away. */
export function Through({ at, out, u, colour }: { at: P; out: boolean; u: number; colour: string }) {
  const r = 8 * u;
  return <g stroke={colour} strokeWidth={2 * u} fill="none">
    <circle cx={at[0]} cy={at[1]} r={r} />
    {out ? <circle cx={at[0]} cy={at[1]} r={2 * u} fill={colour} /> : <path d={`M${at[0] - r * 0.6} ${at[1] - r * 0.6}l${r * 1.2} ${r * 1.2}M${at[0] + r * 0.6} ${at[1] - r * 0.6}l${-r * 1.2} ${r * 1.2}`} />}
  </g>;
}
export function Label({ at, u, children, anchor = 'middle', colour = 'var(--text)', size = 12 }: { at: P; u: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; colour?: string; size?: number }) {
  return <text x={at[0]} y={at[1]} fontSize={size * u} textAnchor={anchor} fill={colour} stroke="var(--surface)" strokeWidth={3 * u} paintOrder="stroke">{children}</text>;
}

/** An arrow of a model vector from a point of a view, or a dot or cross when it has no part in that plane, with its label at the end. */
function VectorMark({ view, vector, at, length, u, kind, label, offset = 1 }: {
  view: ViewName; vector: readonly [number, number, number]; at: P; length: number; u: number; kind: 'spin' | 'turn' | 'couple'; label: string; offset?: 1 | -1;
}) {
  const project = view === 'above' ? fromAbove : fromStarboard, direction: Point | null = arrowIn(project, vector);
  if (direction) {
    const end: P = [at[0] + direction[0] * length, at[1] - direction[1] * length];
    const flat = Math.abs(direction[0]) > 0.5;
    return <g data-vector={kind}>
      <Arrow from={at} to={end} u={u} colour={INK[kind]} dash={DASH[kind]} />
      <Label u={u} colour={INK[kind]} at={flat ? [end[0], end[1] - 8 * u] : [end[0] + 8 * u * offset, end[1] + 4 * u]} anchor={flat ? 'middle' : offset > 0 ? 'start' : 'end'}>{label}</Label>
    </g>;
  }
  // Out of the drawing: above, toward the viewer is +z; from starboard, toward the viewer is −y.
  const out = view === 'above' ? vector[2] > 0 : vector[1] < 0, mark: P = [at[0] + 26 * offset, at[1] - 46];
  return <g data-vector={kind} data-through={out ? 'out' : 'in'}>
    <Through at={mark} out={out} u={u} colour={INK[kind]} />
    <Label u={u} colour={INK[kind]} at={[mark[0] + 12 * u * offset, mark[1] + 4 * u]} anchor={offset > 0 ? 'start' : 'end'}>{label} {out ? 'out' : 'in'}</Label>
  </g>;
}

/** The three axes of the vehicle as they look in one view. */
export function Triad({ view, at, u }: { view: ViewName; at: P; u: number }) {
  const [x, y] = at;
  return <g data-triad={view}>
    <Arrow from={at} to={[x + 30, y]} u={u} colour={INK.frame} width={1.5} />
    <Arrow from={at} to={[x, y - 30]} u={u} colour={INK.frame} width={1.5} />
    <Through at={at} out={view === 'above'} u={u * 0.7} colour={INK.frame} />
    <Label u={u} at={[x + 34, y + 4 * u]} anchor="start">x</Label>
    <Label u={u} at={[x, y - 34]}>{view === 'above' ? 'y' : 'z'}</Label>
    <Label u={u} at={[x - 8 * u, y + 15 * u]} anchor="start">{view === 'above' ? 'z out' : 'y in'}</Label>
  </g>;
}

const BOW_WORDS: Record<Exclude<Tendency, 'none'>, string> = { 'pitch-up': 'bow up', 'pitch-down': 'bow down', 'yaw-port': 'bow to port', 'yaw-starboard': 'bow to starboard' };
/** The push on the vehicle, at its bow, in the view whose plane holds it. */
function Push({ view, tendency, u }: { view: ViewName; tendency: Tendency; u: number }) {
  if (tendency === 'none') return null;
  const vertical = tendency === 'pitch-up' || tendency === 'pitch-down';
  if (vertical !== (view === 'side')) return null;
  const up = tendency === 'pitch-up' || tendency === 'yaw-port', from: P = [292, up ? 92 : 68], to: P = [292, up ? 40 : 122];
  return <g data-push={tendency}>
    <path d={`M${from[0]} ${from[1]}Q ${318} ${(from[1] + to[1]) / 2} ${to[0]} ${to[1]}`} fill="none" stroke={INK.turn} strokeWidth={3 * u} />
    <Arrow from={[to[0] + 6, to[1] + (up ? 9 : -9)]} to={to} u={u} colour={INK.turn} />
    <Label u={u} at={[312, up ? 22 : 164]} anchor="end">{BOW_WORDS[tendency]}</Label>
  </g>;
}

export interface ShipViewProps {
  readonly view: ViewName;
  readonly run: VehicleRun;
  /** The words that replace the drawing. */
  readonly text: string;
  readonly vectors?: boolean;
  readonly reactive?: boolean;
  readonly aircraft?: boolean;
}
/** A ship, or an aircraft, with its rotor along x between two bearings. */
export function ShipView({ view, run, text, vectors = true, reactive = true, aircraft = false }: ShipViewProps) {
  const { svg, u } = useStageScale(320);
  const centre: P = [160, 80], front: P = [205, 80], back: P = [115, 80];
  return <svg ref={svg} viewBox="0 0 320 190" role="img" aria-label={`${view === 'above' ? 'Seen from above' : 'Seen from starboard'}. ${text}`} data-view={view}>
    {aircraft
      ? view === 'above'
        ? <path d="M40 80Q50 66 90 66L130 66L140 14L172 14L180 66L250 66Q294 70 298 80Q294 90 250 94L180 94L172 146L140 146L130 94L90 94Q50 94 40 80ZM52 80L40 46L64 46L80 76M52 80L40 114L64 114L80 84" fill="none" stroke={INK.hull} strokeWidth={2 * u} />
        : <path d="M40 76L40 40L60 40L86 64L250 62Q298 70 298 80Q290 98 240 100L90 100Q50 92 40 76Z" fill="none" stroke={INK.hull} strokeWidth={2 * u} />
      : view === 'above'
        ? <path d="M30 46L220 46Q272 52 300 80Q272 108 220 114L30 114Z" fill="none" stroke={INK.hull} strokeWidth={2 * u} />
        : <path d="M30 60L300 60Q286 112 240 116L48 116Q32 96 30 60Z" fill="none" stroke={INK.hull} strokeWidth={2 * u} />}
    <line x1={back[0] - 8} x2={front[0] + 8} y1={centre[1]} y2={centre[1]} stroke={INK.hull} strokeWidth={4 * u} />
    <rect x={135} y={66} width={50} height={28} rx={4} fill="var(--accent-soft)" stroke={INK.spin} strokeWidth={2 * u} />
    {[back, front].map((p) => <rect key={p[0]} x={p[0] - 7} y={p[1] - 12} width={14} height={24} fill="var(--surface)" stroke={INK.frame} strokeWidth={2 * u} />)}
    {aircraft ? <line x1={302} x2={302} y1={52} y2={108} stroke={INK.spin} strokeWidth={5 * u} strokeLinecap="round" /> : null}
    {vectors ? <>
      <VectorMark view={view} vector={run.angularMomentum.vector} at={run.angularMomentum.vector[0] < 0 ? [135, 80] : [185, 80]} length={44} u={u} kind="spin" label="H" />
      {run.precession.size > 0 ? <VectorMark view={view} vector={run.precession.vector} at={[76, 80]} length={44} u={u} kind="turn" label="Ω" offset={-1} /> : null}
      {run.activeCouple.size > 0 ? <VectorMark view={view} vector={run.activeCouple.vector} at={[150, 80]} length={50} u={u} kind="couple" label="M" /> : null}
    </> : null}
    {reactive ? <Push view={view} tendency={run.tendency} u={u} /> : null}
    <Label u={u} at={[back[0], 146]}>back bearing</Label>
    <Label u={u} at={[front[0] + 14, 146]}>front bearing</Label>
    <Triad view={view} at={[18, 164]} u={u} />
    <Label u={u} at={[310, 182]} anchor="end">{aircraft ? 'nose →' : 'bow →'}</Label>
  </svg>;
}

export interface StandViewProps {
  readonly view: ViewName;
  readonly run: WheelRun | null;
  readonly point: WheelPoint | null;
  readonly spinSense: 1 | -1;
  readonly text: string;
  /** Show the turn Ω. Not before the wheel has been let go: which way it goes round is the thing to find out. */
  readonly turning?: boolean;
}
/** The wheel on its stand: from above, or from the side turning with the axle. Without a run the wheel is not spinning and droops. */
export function StandView({ view, run, point, spinSense, text, turning = true }: StandViewProps) {
  const { svg, u } = useStageScale(240);
  const label = `${view === 'above' ? 'Seen from above' : 'Seen from the side, turning with the axle'}. ${text}`;
  if (view === 'above') {
    const psi = point?.azimuthRad ?? 0, o: P = [120, 120], c: P = [o[0] + 66 * Math.cos(psi), o[1] - 66 * Math.sin(psi)];
    const along = (k: number): P => [o[0] + k * Math.cos(psi), o[1] - k * Math.sin(psi)];
    return <svg ref={svg} viewBox="0 0 240 240" role="img" aria-label={label} data-view="above" data-azimuth={psi.toFixed(4)}>
      <circle cx={o[0]} cy={o[1]} r={66} fill="none" stroke={INK.hull} strokeWidth={u} strokeDasharray={`${3 * u} ${4 * u}`} />
      <line x1={o[0]} y1={o[1]} x2={c[0]} y2={c[1]} stroke={INK.frame} strokeWidth={3 * u} />
      <rect x={c[0] - 7} y={c[1] - 26} width={14} height={52} rx={6} fill="var(--accent-soft)" stroke={INK.spin} strokeWidth={2 * u} transform={`rotate(${(-psi * 180) / Math.PI} ${c[0]} ${c[1]})`} />
      <circle cx={o[0]} cy={o[1]} r={7 * u} fill="var(--surface)" stroke={INK.frame} strokeWidth={2 * u} />
      {run ? <>
        <Arrow from={along(spinSense > 0 ? 74 : 112)} to={along(spinSense > 0 ? 112 : 74)} u={u} colour={INK.spin} />
        <Label u={u} at={[along(102)[0] - 11 * u * Math.sin(psi), along(102)[1] + u * (4 - 11 * Math.cos(psi))]} colour={INK.spin}>H</Label>
      </> : null}
      {run && turning ? <>
        <path d={spinSense > 0 ? 'M148 120A28 28 0 0 0 120 92' : 'M148 120A28 28 0 0 1 120 148'} fill="none" stroke={INK.turn} strokeWidth={3 * u} strokeDasharray={DASH.turn} />
        <Arrow from={spinSense > 0 ? [132, 94] : [132, 146]} to={spinSense > 0 ? [118, 92] : [118, 148]} u={u} colour={INK.turn} />
        <Label u={u} at={spinSense > 0 ? [150, 92] : [150, 156]} colour={INK.turn}>Ω</Label>
      </> : null}
      <Label u={u} at={[120, spinSense > 0 ? 142 : 104]}>pivot</Label>
      <Triad view="above" at={[24, 206]} u={u} />
      <Label u={u} at={[234, 232]} anchor="end">from above</Label>
    </svg>;
  }
  const droop = run ? 0 : 38, pivot: P = [62, 92], centre: P = [pivot[0] + 96 * Math.cos((droop * Math.PI) / 180), pivot[1] + 96 * Math.sin((droop * Math.PI) / 180)];
  return <svg ref={svg} viewBox="0 0 240 240" role="img" aria-label={label} data-view="side">
    <line x1={pivot[0]} y1={pivot[1]} x2={pivot[0]} y2={200} stroke={INK.hull} strokeWidth={6 * u} />
    <line x1={24} x2={100} y1={200} y2={200} stroke={INK.hull} strokeWidth={6 * u} />
    <line x1={pivot[0]} y1={pivot[1]} x2={centre[0]} y2={centre[1]} stroke={INK.frame} strokeWidth={3 * u} />
    <rect x={centre[0] - 7} y={centre[1] - 34} width={14} height={68} rx={6} fill="var(--accent-soft)" stroke={INK.spin} strokeWidth={2 * u} transform={`rotate(${droop} ${centre[0]} ${centre[1]})`} />
    <circle cx={pivot[0]} cy={pivot[1]} r={6 * u} fill="var(--surface)" stroke={INK.frame} strokeWidth={2 * u} />
    <Arrow from={[centre[0], centre[1]]} to={[centre[0], centre[1] + 66]} u={u} colour={INK.frame} width={2} />
    <Label u={u} at={[centre[0] + 8, centre[1] + 62]} anchor="start">weight</Label>
    {run ? <>
      <Arrow from={[spinSense > 0 ? centre[0] + 10 : centre[0] + 58, centre[1]]} to={[spinSense > 0 ? centre[0] + 58 : centre[0] + 10, centre[1]]} u={u} colour={INK.spin} />
      <Label u={u} at={[centre[0] + 40, centre[1] - 10]} colour={INK.spin}>H</Label>
      <Through at={[pivot[0] - 26, pivot[1]]} out={false} u={u} colour={INK.couple} />
      <Label u={u} at={[pivot[0] - 26, pivot[1] + 24 * u]} colour={INK.couple}>M in</Label>
    </> : null}
    {run && turning ? <>
      <Arrow from={[pivot[0], spinSense > 0 ? pivot[1] - 8 : 24]} to={[pivot[0], spinSense > 0 ? 24 : pivot[1] - 8]} u={u} colour={INK.turn} dash={DASH.turn} />
      <Label u={u} at={[pivot[0] + 10, 34]} anchor="start" colour={INK.turn}>Ω</Label>
    </> : null}
    <Label u={u} at={[110, 82]}>100 mm</Label>
    <Triad view="side" at={[176, 204]} u={u} />
    <Label u={u} at={[234, 234]} anchor="end">side, with the axle</Label>
  </svg>;
}
