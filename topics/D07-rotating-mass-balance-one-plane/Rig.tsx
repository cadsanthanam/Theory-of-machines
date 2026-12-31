// The drawings of D07: the disc seen from the end of its shaft, the diagram of m r arrows and the disc on knife edges. Drawing only: every
// position, force and arrow is passed in from view.ts, which takes it from model.ts. The model's x is to the right and y is up; the
// screen's y is down, so y is turned over here. Labels keep their size on screen: `u` is stage units per screen pixel.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { EXPERIMENT, FORCE_SCALE_TEXT, discDrawing, labelRoom, radians } from './view';
import type { DiagramArrow, DiscMass, Point, phasorDrawing } from './view';
import type { Params } from './model';

/** A label with a rim of the stage colour round its letters, so that it reads over lines. */
export function Label({ x, y, u, anchor = 'middle', size = 13, bold = false, children, name }: {
  x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; size?: number; bold?: boolean; children: ReactNode; name?: string;
}) {
  return <text x={x} y={y} fontSize={size * u} textAnchor={anchor} fontWeight={bold ? 700 : 500} stroke="var(--stage)" strokeWidth={3.5 * u} paintOrder="stroke" strokeLinejoin="round" data-label={name}>{children}</text>;
}
/**
 * A pointer's place in the viewBox of a drawing. The viewBox is drawn in the content box of the element, inside its border and padding:
 * measured from the bounding box alone the point is off by more the farther it is from the middle.
 */
export function viewPoint(svg: Element, clientX: number, clientY: number, view: readonly [x: number, y: number, width: number, height: number]): Point {
  const r = svg.getBoundingClientRect(), css = getComputedStyle(svg), px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0;
  const left = px('border-left-width') + px('padding-left'), top = px('border-top-width') + px('padding-top');
  const width = r.width - left - px('border-right-width') - px('padding-right'), height = r.height - top - px('border-bottom-width') - px('padding-bottom');
  const [x, y, w, h] = view, sized = width > 0 && height > 0, scale = sized ? Math.min(width / w, height / h) : 1;
  // A drawing whose box has another shape than its viewBox is centred in it.
  const originX = r.left + left + (sized ? (width - w * scale) / 2 : 0), originY = r.top + top + (sized ? (height - h * scale) / 2 : 0);
  return [x + (clientX - originX) / scale, y + (clientY - originY) / scale];
}
/** An arrow in screen coordinates. */
export function Arrow({ from, to, u, colour, width = 2.5, dash, faint = false }: { from: Point; to: Point; u: number; colour: string; width?: number; dash?: boolean; faint?: boolean }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 1e-6) return null;
  const head = Math.min(10 * u, length * 0.6), ex = dx / length, ey = dy / length, bx = to[0] - ex * head, by = to[1] - ey * head;
  return <g opacity={faint ? 0.45 : 1}>
    <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={colour} strokeWidth={width * u} strokeDasharray={dash ? `${7 * u} ${5 * u}` : undefined} />
    <polygon points={`${to[0]},${to[1]} ${bx - ey * head * 0.45},${by + ex * head * 0.45} ${bx + ey * head * 0.45},${by - ex * head * 0.45}`} fill={colour} />
  </g>;
}
/** A point on a circle about the origin, in screen coordinates: `deg` counter-clockwise from the right. */
export const onCircle = (radius: number, deg: number): Point => [radius * Math.cos(radians(deg)), -radius * Math.sin(radians(deg))];
/** An arc from one angle to a larger one (or back), with an arrow head at its end. */
export function TurnMark({ radius, from, to, u, colour }: { radius: number; from: number; to: number; u: number; colour: string }) {
  const a = onCircle(radius, from), b = onCircle(radius, to), ccw = to > from, before = onCircle(radius, to - (ccw ? 8 : -8));
  return <g>
    <path d={`M${a[0]} ${a[1]}A${radius} ${radius} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${ccw ? 0 : 1} ${b[0]} ${b[1]}`} fill="none" stroke={colour} strokeWidth={2 * u} />
    <Arrow from={before} to={b} u={u} colour={colour} width={2} />
  </g>;
}

// ---- The disc --------------------------------------------------------------------------------------------------------------------------

/** How far the stage reaches from the shaft centre, for a disc of rim radius `rim`: sides, top and bottom. */
export const stageBox = (rim: number) => ({ half: rim + 55, top: rim + 45, bottom: rim + 55 });
export const viewBoxOf = (rim: number): string => { const b = stageBox(rim); return `${-b.half} ${-b.top} ${2 * b.half} ${b.top + b.bottom}`; };
/** One drawing unit of the force arrow (10 units are 200 N) in millimetres of the disc drawing, for the disc of the topic. */
const FORCE_STEP = 3, TOPIC_RIM = 200;

// ---- Labels on the disc: each stands on a side of its mass that nothing else occupies -------------------------------------------------------

export interface Spot { readonly x: number; readonly y: number }
export interface Area { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
const covered = (a: Area, b: Area) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const square = (x: number, y: number, r: number): Area => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
/** The room a middle-anchored 13 px label takes when its baseline is at this spot, sized for the widest of the browsers. */
export const roomOf = (s: Spot, text: string, u: number): Area => { const half = (text.length * 7.8 * u) / 2; return { x0: s.x - half, x1: s.x + half, y0: s.y - 15 * u, y1: s.y + 5 * u }; };
/** Whether the rim's line runs through this room: part of it inside the disc and part outside. */
const acrossRim = (a: Area, rim: number) => Math.hypot(Math.max(Math.abs(a.x0), Math.abs(a.x1)), Math.max(Math.abs(a.y0), Math.abs(a.y1))) > rim
  && Math.hypot(Math.max(a.x0, -a.x1, 0), Math.max(a.y0, -a.y1, 0)) < rim;
/** The first spot clear of everything taken and of the rim; failing that, clear of everything taken; failing that, the one that covers least. */
const firstFree = (spots: readonly Spot[], text: string, u: number, taken: Area[], rim?: number): Spot => {
  const over = (s: Spot) => taken.reduce((sum, t) => sum + covered(roomOf(s, text, u), t), 0);
  const clear = (s: Spot) => over(s) === 0;
  const spot = spots.find((s) => clear(s) && (rim === undefined || !acrossRim(roomOf(s, text, u), rim))) ?? spots.find(clear)
    ?? spots.reduce((best, s) => (over(s) < over(best) ? s : best));
  taken.push(roomOf(spot, text, u));
  return spot;
};

/** Where the labels of the masses stand, and that of the 0° mark when there is one. Sides are tried in turn: away from the shaft vertically,
 *  then towards it, then right and left, then farther off. */
export function placeLabels(masses: readonly DiscMass[], labels: readonly string[], u: number, half: number, mark?: { readonly rim: number; readonly deg: number }, keepClear: readonly Area[] = []) {
  const taken: Area[] = [...masses.map((m) => square(m.xMm, -m.yMm, m.dotMm)), ...keepClear];
  // With a mark there is also the fixed x axis of DiscBase, with its label.
  if (mark) {
    for (const r of [mark.rim - 26, mark.rim - 15, mark.rim - 4]) taken.push(square(...onCircle(r, mark.deg), 3 * u));
    taken.push(roomOf({ x: mark.rim + 26, y: -7 * u }, '+x', u));
  }
  const places = masses.map((m, i) => {
    const x = m.xMm, y = -m.yMm, text = labels[i]!, width = text.length * 7.8 * u, held = (v: number) => Math.max(-half + width / 2, Math.min(half - width / 2, v));
    const above = (farther: number) => ({ x: held(x), y: y - m.dotMm - (6 + farther) * u }), below = (farther: number) => ({ x: held(x), y: y + m.dotMm + (17 + farther) * u });
    const first = y <= 0 ? [above, below] : [below, above], side = m.dotMm + 5 * u + width / 2;
    const beside = (dx: number, dy: number) => ({ x: held(x + dx), y: y + dy * u });
    return firstFree([...first.map((at) => at(0)), beside(side, 4), beside(-side, 4), ...first.map((at) => at(20)), beside(side, -14), beside(-side, -14), beside(side, 22), beside(-side, 22)], text, u, taken, mark?.rim);
  });
  const zero = mark ? firstFree(([[20, -9], [20, 9], [20, -18], [20, 18], [14, -26], [14, 26], [46, 0], [40, -16], [40, 16], [68, 0]] as const).map(([inside, turn]) => {
    const [x, y] = onCircle(mark.rim - inside, mark.deg + turn);
    return { x, y: y + 4 * u };
  }), '0°', u, taken) : null;
  return { places, zero };
}

export interface MassProps { readonly m: DiscMass; readonly u: number; readonly at: Spot; readonly placed?: boolean; readonly label?: string }
export function Mass({ m, u, at, placed = false, label = m.label }: MassProps) {
  return <g data-mass={placed ? 'balance' : 'listed'}>
    <circle cx={m.xMm} cy={-m.yMm} r={m.dotMm} fill={placed ? 'var(--stage)' : 'var(--moving)'} stroke={placed ? 'var(--output)' : 'var(--text)'} strokeWidth={(placed ? 3 : 1) * u} strokeDasharray={placed ? `${4 * u} ${3 * u}` : undefined} />
    <Label x={at.x} y={at.y} u={u} bold={placed}>{label}</Label>
  </g>;
}

/** The disc and shaft with the bearing behind them, the 0° mark at `markRad`, and the fixed x axis. */
export function DiscBase({ rim, markRad, u, zero: spot }: { rim: number; markRad: number; u: number; zero?: Spot | null }) {
  const mark = (markRad * 180) / Math.PI, inner = onCircle(rim - 30, mark), outer = onCircle(rim, mark), beside = onCircle(rim - 20, mark - 9), zero = spot ?? { x: beside[0], y: beside[1] + 4 * u };
  return <>
    <circle r={rim} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2.5 * u} />
    <line x1={inner[0]} y1={inner[1]} x2={outer[0]} y2={outer[1]} stroke="var(--text)" strokeWidth={4 * u} data-mark-line="true" />
    <Label x={zero.x} y={zero.y} u={u} name="zero">0°</Label>
    <line x1={rim + 6} x2={rim + 34} y1={0} y2={0} stroke="var(--ground)" strokeWidth={2 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    <Label x={rim + 26} y={-7 * u} u={u} name="x">+x</Label>
    <circle r={24} fill="var(--stage)" stroke="var(--ground)" strokeWidth={4 * u} />
    <circle r={12} fill="var(--ground)" />
  </>;
}
export function AnglesSense({ rim, u }: { rim: number; u: number }) {
  const at = onCircle(rim + 20, 58);
  return <g>
    <TurnMark radius={rim + 16} from={34} to={56} u={u} colour="var(--ground)" />
    <Label x={at[0] + 6 * u} y={at[1] - 4 * u} u={u} name="angles" anchor="start">angles</Label>
  </g>;
}

/** Stage units (mm of the disc drawing) for one drawing unit of the force arrow, on a disc of this rim radius. */
const forceStep = (rim: number): number => (FORCE_STEP * rim) / TOPIC_RIM;
/** Whether the force arrow of this case stays on the drawing at every rotor angle: it is no longer than the nearest side is far. */
export function forceArrowFits(params: Params): boolean {
  const d = discDrawing(params, 0);
  return !d.force || Math.hypot(d.force.dx, d.force.dy) * forceStep(d.rimMm) <= stageBox(d.rimMm).top;
}

/** The disc at one rotor angle with its masses and, unless left out, the force it puts on its two bearings. */
export function Disc({ params, phiRad, u, force = true, children }: { params: Params; phiRad: number; u: number; force?: boolean; children?: ReactNode }) {
  const d = discDrawing(params, phiRad), rim = d.rimMm, box = stageBox(rim), step = forceStep(rim);
  const bar = EXPERIMENT.forceScale.units * step, top = -box.top + 18 * u;
  const all = d.balance ? [...d.masses, d.balance] : d.masses;
  // The labels of the masses keep clear of the fixed ones: the sense of angles and, with the force arrow, its scale and its value.
  const sense = onCircle(rim + 20, 58);
  const fixed = [labelRoom(sense[0] + 6 * u, sense[1] - 4 * u, 'angles', u, 13, 'start'), ...(force ? [
    labelRoom(-box.half + 6 * u, top, FORCE_SCALE_TEXT, u, 12, 'start'), { x0: -box.half + 8 * u, x1: -box.half + 8 * u + bar, y0: top + 3 * u, y1: top + 13 * u },
    labelRoom(-box.half + 6 * u, box.bottom - 8 * u, d.force ? d.force.label : 'No force on the bearings', u, 13, 'start'),
  ] : [])];
  const { places, zero } = placeLabels(all, all.map((m) => m.label), u, box.half, { rim, deg: (d.markRad * 180) / Math.PI }, fixed);
  return <g>
    <DiscBase rim={rim} markRad={d.markRad} u={u} zero={zero} />
    <AnglesSense rim={rim} u={u} />
    {d.masses.map((m, i) => <Mass key={i} m={m} u={u} at={places[i]!} />)}
    {d.balance ? <Mass m={d.balance} u={u} at={places[d.masses.length]!} placed /> : null}
    {force ? <g data-force={d.force ? d.force.label : 'none'}>
      {d.force ? <Arrow from={[0, 0]} to={[d.force.dx * step, -d.force.dy * step]} u={u} colour="var(--output)" width={4} /> : null}
      <Label x={-box.half + 6 * u} y={box.bottom - 8 * u} u={u} anchor="start" bold name="force">{d.force ? d.force.label : 'No force on the bearings'}</Label>
      <path d={`M${-box.half + 8 * u} ${top + 8 * u}h${bar}m0 ${-5 * u}v${10 * u}m${-bar} ${-10 * u}v${10 * u}`} stroke="var(--output)" strokeWidth={2 * u} fill="none" />
      <Label x={-box.half + 6 * u} y={top} u={u} anchor="start" size={12} name="scale">{FORCE_SCALE_TEXT}</Label>
    </g> : null}
    {children}
  </g>;
}

/** The disc as its own picture, measured where it stands. */
export function DiscPicture({ params, phiRad = 0, label, force = false, testId, className }: { params: Params; phiRad?: number; label: string; force?: boolean; testId?: string; className?: string }) {
  const rim = discDrawing(params, phiRad).rimMm, { svg, u } = useStageScale(2 * stageBox(rim).half);
  return <svg ref={svg} viewBox={viewBoxOf(rim)} role="img" aria-label={label} data-testid={testId} className={className}><Disc params={params} phiRad={phiRad} u={u} force={force} /></svg>;
}

// ---- The arrow diagram ---------------------------------------------------------------------------------------------------------------

export interface DiagramBox { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
/** The fixed frame of the disc of the topic: the three arrows and the balance arrow at any angle stay inside it. */
export const TOPIC_DIAGRAM: DiagramBox = { x0: -14, x1: 90, y0: -22, y1: 62 };
/** A frame round any set of arrows, with room for their labels. */
export function boxOfArrows(arrows: readonly DiagramArrow[]): DiagramBox {
  const points = [[0, 0] as Point, ...arrows.map((a) => a.to)], xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), pad = 0.16 * span;
  return { x0: Math.min(...xs) - 2 * pad, x1: Math.max(...xs) + 2 * pad, y0: Math.min(...ys) - pad, y1: Math.max(...ys) + pad };
}
/** The label of an arrow sits beside its middle, on the outer side of the polygon (to the right of the way of travel). */
function sideLabel(a: DiagramArrow, u: number) {
  const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1], n = Math.hypot(dx, dy) || 1, nx = dy / n, ny = -dx / n;
  const x = (a.from[0] + a.to[0]) / 2 + nx * 7 * u, y = -((a.from[1] + a.to[1]) / 2 + ny * 7 * u) + (ny < -0.3 ? 11 * u : ny > 0.3 ? -1 * u : 4 * u);
  return { x, y, anchor: nx > 0.3 ? 'start' as const : nx < -0.3 ? 'end' as const : 'middle' as const };
}
const flip = (p: Point): Point => [p[0], -p[1]];

export interface PhasorProps {
  readonly drawing: ReturnType<typeof phasorDrawing> | null;
  readonly box: DiagramBox;
  readonly u: number;
  /** Leave out the dashed total, for the diagram of the balancing activity. */
  readonly total?: boolean;
}
export function PhasorArrows({ drawing, box, u, total = true }: PhasorProps) {
  const closed = drawing?.closedMarker ? drawing.balance!.to : null;
  return <g>
    <line x1={box.x0} x2={box.x1} y1={0} y2={0} stroke="var(--border)" strokeWidth={u} />
    <line x1={0} x2={0} y1={-box.y1} y2={-box.y0} stroke="var(--border)" strokeWidth={u} />
    <circle r={3.5 * u} fill="var(--text)" />
    {drawing ? <>
      {total && drawing.total ? <g data-total="true"><Arrow from={flip(drawing.total.from)} to={flip(drawing.total.to)} u={u} colour="var(--text)" width={2} dash /></g> : null}
      {drawing.arrows.map((a, i) => <g key={i} data-arrow="mass"><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--moving)" /></g>)}
      {drawing.balance ? <g data-arrow="balance"><Arrow from={flip(drawing.balance.from)} to={flip(drawing.balance.to)} u={u} colour="var(--output)" width={3} dash /></g> : null}
      {drawing.arrows.map((a, i) => { const s = sideLabel(a, u); return <Label key={i} x={s.x} y={s.y} u={u} anchor={s.anchor} size={12}>{a.label}</Label>; })}
      {closed ? <g data-closed="true">
        <circle cx={closed[0]} cy={-closed[1]} r={9 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} />
        <Label x={closed[0]} y={-closed[1] + 24 * u} u={u} bold>closed</Label>
      </g> : null}
    </> : null}
  </g>;
}
export const diagramViewBox = (b: DiagramBox): string => `${b.x0} ${-b.y1} ${b.x1 - b.x0} ${b.y1 - b.y0}`;
export function PhasorPicture({ drawing, box, label, total = true, testId, className }: Omit<PhasorProps, 'u'> & { label: string; testId?: string; className?: string }) {
  const { svg, u } = useStageScale(box.x1 - box.x0);
  return <svg ref={svg} viewBox={diagramViewBox(box)} role="img" aria-label={label} data-testid={testId} className={className}><PhasorArrows drawing={drawing} box={box} u={u} total={total} /></svg>;
}

// ---- The knife edges -----------------------------------------------------------------------------------------------------------------

export interface KnifeProps {
  readonly params: Params;
  readonly phiRad: number;
  readonly u: number;
  /** The heavy side on the disc, to draw the dashed U arrow; null or left out draws none. */
  readonly heavyDeg?: number | null;
  /** A short weight arrow at each mass. */
  readonly weights?: boolean;
  /** The way the disc is about to turn, drawn as a curved arrow. */
  readonly turn?: 'clockwise' | 'counter-clockwise' | null;
}
/** The disc resting on two level knife edges, one behind the other in this view. */
export function KnifeDisc({ params, phiRad, u, heavyDeg = null, weights = false, turn = null }: KnifeProps) {
  const d = discDrawing(params, phiRad), rim = d.rimMm, box = stageBox(rim), phi = (d.markRad * 180) / Math.PI;
  const masses = [...d.masses, ...(d.balance ? [d.balance] : [])], tip = heavyDeg === null ? null : onCircle(rim * 0.62, heavyDeg + phi);
  // The weight arrows hang below the masses, so no label may stand on one.
  const hanging = weights ? masses.map((m) => ({ x0: m.xMm - 4 * u, x1: m.xMm + 4 * u, y0: -m.yMm, y1: -m.yMm + 62 })) : [];
  const { places, zero } = placeLabels(masses, masses.map((m) => m.label), u, box.half, { rim, deg: phi }, hanging);
  return <g>
    <DiscBase rim={rim} markRad={d.markRad} u={u} zero={zero} />
    <g data-knife="true">
      <path d={`M0 12L-34 ${rim + 22}H34Z`} fill="var(--ground)" opacity={0.85} stroke="var(--stage)" strokeWidth={1.5 * u} />
      <line x1={-box.half + 20} x2={box.half - 20} y1={rim + 22} y2={rim + 22} stroke="var(--ground)" strokeWidth={4 * u} />
    </g>
    {masses.map((m, i) => <g key={i}>
      <Mass m={m} u={u} at={places[i]!} placed={d.balance === m} />
      {weights ? <g data-weight="true"><Arrow from={[m.xMm, -m.yMm]} to={[m.xMm, -m.yMm + 62]} u={u} colour="var(--text)" width={2} /></g> : null}
    </g>)}
    {tip ? <g data-heavy="true">
      <Arrow from={[0, 0]} to={tip} u={u} colour="var(--output)" width={3} dash />
      <Label x={tip[0] + 10 * u} y={tip[1] - 6 * u} u={u} anchor="start" bold>U</Label>
    </g> : null}
    <Arrow from={[-box.half + 26, -box.top + 14]} to={[-box.half + 26, -box.top + 84]} u={u} colour="var(--text)" width={2} />
    <Label x={-box.half + 26 + 8 * u} y={-box.top + 56} u={u} anchor="start" name="g">g</Label>
    {turn ? <TurnMark radius={rim + 18} from={turn === 'clockwise' ? 130 : 100} to={turn === 'clockwise' ? 100 : 130} u={u} colour="var(--output)" /> : null}
  </g>;
}
export function KnifePicture({ label, testId, className, ...rest }: Omit<KnifeProps, 'u'> & { label: string; testId?: string; className?: string }) {
  const rim = discDrawing(rest.params, 0).rimMm, { svg, u } = useStageScale(2 * stageBox(rim).half);
  return <svg ref={svg} viewBox={viewBoxOf(rim)} role="img" aria-label={label} data-testid={testId} className={className}><KnifeDisc {...rest} u={u} /></svg>;
}
