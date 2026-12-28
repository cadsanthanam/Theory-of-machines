// The drawings of D08: the shaft seen from the side and from its right-hand end, and the polygons of m r and m r × arm arrows. Drawing only:
// every position, force and arrow is passed in from view.ts, which takes it from model.ts. The model's x is to the right and y is up; the
// screen's y is down, so y is turned over here. Labels keep their size on screen: `u` is stage units per screen pixel.
import type { ReactNode, SVGProps } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { EXPERIMENT, FORCE_SCALE_TEXT, endView, loadsOf, radians, sideView, solved } from './view';
import type { DiagramArrow, Point } from './view';
import type { Params } from './model';

// ---- Small parts ------------------------------------------------------------------------------------------------------------------------

/** A label with a rim of the stage colour round its letters, so that it reads over lines. */
export function Label({ x, y, u, anchor = 'middle', size = 13, bold = false, children, name }: {
  x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; size?: number; bold?: boolean; children: ReactNode; name?: string;
}) {
  return <text x={x} y={y} fontSize={size * u} textAnchor={anchor} fontWeight={bold ? 700 : 500} stroke="var(--stage)" strokeWidth={3.5 * u} paintOrder="stroke" strokeLinejoin="round" data-label={name}>{children}</text>;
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
/** An arc from one angle to another, with an arrow head at its end. */
export function TurnMark({ radius, from, to, u, colour }: { radius: number; from: number; to: number; u: number; colour: string }) {
  const a = onCircle(radius, from), b = onCircle(radius, to), ccw = to > from, before = onCircle(radius, to - (ccw ? 8 : -8));
  return <g>
    <path d={`M${a[0]} ${a[1]}A${radius} ${radius} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${ccw ? 0 : 1} ${b[0]} ${b[1]}`} fill="none" stroke={colour} strokeWidth={2 * u} />
    <Arrow from={before} to={b} u={u} colour={colour} width={2} />
  </g>;
}

// ---- Labels beside dots: each takes a side that nothing else occupies ----------------------------------------------------------------------

export interface Spot { readonly x: number; readonly y: number }
export interface Area { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
export interface Dot { readonly x: number; readonly y: number; readonly r: number }
const overlaps = (a: Area, b: Area) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
export const square = (x: number, y: number, r: number): Area => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
const widthOf = (text: string, u: number) => text.length * 7.4 * u;
/** The room a middle-anchored 13 px label takes when its baseline is at this spot. */
const roomOf = (s: Spot, text: string, u: number): Area => { const half = widthOf(text, u) / 2; return { x0: s.x - half, x1: s.x + half, y0: s.y - 11 * u, y1: s.y + 3 * u }; };

/** Where the label of each dot stands, inside x0 to x1. Sides are tried in turn: away from the axis, towards it, right, left, then further. */
export function placeLabels(dots: readonly Dot[], labels: readonly string[], u: number, x0: number, x1: number, keepClear: readonly Area[] = []): Spot[] {
  const taken: Area[] = [...dots.map((d) => square(d.x, d.y, d.r)), ...keepClear];
  return dots.map((d, i) => {
    const text = labels[i]!, width = widthOf(text, u), held = (v: number) => Math.max(x0 + width / 2, Math.min(x1 - width / 2, v));
    const above = { x: held(d.x), y: d.y - d.r - 5 * u }, below = { x: held(d.x), y: d.y + d.r + 14 * u }, side = d.r + 5 * u + width / 2;
    const first = d.y <= 0 ? [above, below] : [below, above];
    const spots: Spot[] = [...first, { x: held(d.x + side), y: d.y + 4 * u }, { x: held(d.x - side), y: d.y + 4 * u },
      ...first.map((s) => ({ x: s.x, y: s.y + (s.y < d.y ? -15 : 15) * u })), { x: held(d.x + side), y: d.y - 14 * u }, { x: held(d.x - side), y: d.y + 22 * u },
      // Two rows out, for a narrow screen where two masses on the axis stand close and everything nearer is taken.
      ...first.map((s) => ({ x: s.x, y: s.y + (s.y < d.y ? -30 : 30) * u }))];
    const spot = spots.find((s) => !taken.some((t) => overlaps(roomOf(s, text, u), t))) ?? spots[0]!;
    taken.push(roomOf(spot, text, u));
    return spot;
  });
}

// ---- Force arrows -----------------------------------------------------------------------------------------------------------------------

/** Millimetres of the drawing for one drawing unit of force (10 units are 200 N): the largest that keeps every listed case inside the rim. */
export function forceStep(rimMm: number, cases: readonly Params[]): number {
  const most = Math.max(...cases.map((p) => { const f = loadsOf(solved(p)); return Math.max(f.a, f.b); })), units = (most * EXPERIMENT.forceScale.units) / EXPERIMENT.forceScale.newtons;
  return units > 0 ? Math.min(2.5, (0.9 * rimMm) / units) : 2.5;
}
function ScaleBar({ x, y, step, u }: { x: number; y: number; step: number; u: number }) {
  const bar = EXPERIMENT.forceScale.units * step;
  return <g data-scale="true">
    <path d={`M${x} ${y - 4 * u}h${bar}m0 ${-4 * u}v${8 * u}m${-bar} ${-8 * u}v${8 * u}`} stroke="var(--output)" strokeWidth={2 * u} fill="none" />
    <Label x={x + bar + 6 * u} y={y} u={u} anchor="start" size={12} name="scale">{FORCE_SCALE_TEXT}</Label>
  </g>;
}

// ---- The side view ----------------------------------------------------------------------------------------------------------------------

export interface SideProps {
  readonly params: Params;
  readonly phiRad: number;
  /** Millimetres for one drawing unit of force; with no value no force is drawn. */
  readonly step?: number | undefined;
  /** What carries the shaft: its two bearings, or two knife edges under them. */
  readonly support?: 'bearings' | 'knife' | 'none';
  /** An arrow outward at each mass (not to a scale): its pull. */
  readonly pulls?: boolean;
  /** The label of a mass in place of its value in kilograms. */
  readonly names?: readonly string[] | undefined;
  /** The listed mass, from 1, that a hint points at. */
  readonly mark?: number | undefined;
}
/** The frame of the side view in millimetres, without the rows of labels, which are in screen pixels. */
export function sideBox(params: Params) {
  const d = sideView(params, 0), span = Math.max(1, d.zMaxMm - d.zMinMm), margin = 0.09 * span;
  return { x0: d.zMinMm - margin, x1: d.zMaxMm + margin, rim: d.rimMm };
}

export function SideGroup({ params, phiRad, u, step, support = 'bearings', pulls = false, names, mark }: SideProps & { u: number }) {
  const d = sideView(params, phiRad), box = sideBox(params), rim = d.rimMm;
  const listed = d.masses.map((m, i) => ({ x: m.zMm, y: -m.yMm, r: Math.max(5 * u, m.dotMm), label: names?.[i] ?? m.label, plane: null as string | null }));
  const placed = d.balance.map((m) => ({ x: m.zMm, y: -m.yMm, r: Math.max(5 * u, m.dotMm), label: `${m.plane} ${m.label}`, plane: m.plane as string | null }));
  const dots = [...listed, ...placed];
  // The plane letters, the bearing letters and any arrow of a pull are kept clear of the mass labels.
  const keep: Area[] = [...d.planes.map((p) => square(p.zMm, -rim - 8 * u, 8 * u)), ...d.bearings.map((b) => square(b.zMm, 28 * u, 9 * u))];
  if (pulls) for (const m of dots) keep.push({ x0: m.x - 4 * u, x1: m.x + 4 * u, y0: m.y < 0 ? m.y - 70 : m.y, y1: m.y < 0 ? m.y : m.y + 70 });
  const spots = placeLabels(dots, dots.map((m) => m.label), u, box.x0, box.x1, keep);
  const drawn = step === undefined || support !== 'bearings' ? [] : d.forces;
  const held = (z: number, text: string) => Math.max(box.x0 + widthOf(text, u) / 2, Math.min(box.x1 - widthOf(text, u) / 2, z));
  return <g>
    <line x1={box.x0 + 0.3 * (d.zMinMm - box.x0)} x2={box.x1 - 0.3 * (box.x1 - d.zMaxMm)} y1={0} y2={0} stroke="var(--coupler)" strokeWidth={7 * u} strokeLinecap="round" data-shaft="true" />
    {d.planes.map((p) => <g key={p.name} data-plane={p.name}>
      <line x1={p.zMm} x2={p.zMm} y1={-rim} y2={rim} stroke="var(--output)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${5 * u}`} />
      <Label x={p.zMm} y={-rim - 4 * u} u={u} bold>{p.name}</Label>
    </g>)}
    {support === 'none' ? null : d.bearings.map((b) => <g key={b.name} data-support={support}>
      {support === 'knife'
        ? <><path d={`M${b.zMm} ${4 * u}l${-9 * u} ${18 * u}h${18 * u}Z`} fill="var(--text)" /><line x1={b.zMm - 16 * u} x2={b.zMm + 16 * u} y1={23 * u} y2={23 * u} stroke="var(--ground)" strokeWidth={4 * u} /></>
        : <><path d={`M${b.zMm} ${3 * u}l${-10 * u} ${16 * u}h${20 * u}Z`} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2.5 * u} /><line x1={b.zMm - 14 * u} x2={b.zMm + 14 * u} y1={21 * u} y2={21 * u} stroke="var(--ground)" strokeWidth={3 * u} /></>}
      <Label x={b.zMm} y={36 * u} u={u} size={12}>{b.name}</Label>
    </g>)}
    {dots.map((m, i) => <g key={i} data-mass={m.plane ? 'balance' : 'listed'}>
      <line x1={m.x} x2={m.x} y1={0} y2={m.y} stroke="var(--muted)" strokeWidth={2.5 * u} />
      <circle cx={m.x} cy={m.y} r={m.r} fill={m.plane ? 'var(--stage)' : 'var(--moving)'} stroke={m.plane ? 'var(--output)' : 'var(--text)'} strokeWidth={(m.plane ? 2.5 : 1) * u} strokeDasharray={m.plane ? `${4 * u} ${3 * u}` : undefined} />
    </g>)}
    {mark !== undefined && listed[mark - 1] ? <circle cx={listed[mark - 1]!.x} cy={listed[mark - 1]!.y} r={listed[mark - 1]!.r + 6 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} data-highlight="true" /> : null}
    {pulls ? d.masses.map((m, i) => {
      const way = m.yMm >= 0 ? -1 : 1, from = -m.yMm + way * (Math.max(5 * u, m.dotMm) + 3 * u);
      return <g key={i} data-pull="true"><Arrow from={[m.zMm, from]} to={[m.zMm, from + way * 55]} u={u} colour="var(--text)" width={2.5} /></g>;
    }) : null}
    {drawn.map((f) => <g key={f.bearing} data-force={f.bearing}><Arrow from={[f.zMm, 0]} to={[f.zMm, -f.dy * step!]} u={u} colour="var(--output)" width={4} /></g>)}
    {dots.map((m, i) => <Label key={i} x={spots[i]!.x} y={spots[i]!.y} u={u} bold={!!m.plane}>{m.label}</Label>)}
    {drawn.map((f) => { const text = `${f.bearing}: ${f.label}`; return <Label key={f.bearing} x={held(f.zMm, text)} y={rim + 14 * u} u={u} bold name={'force-' + f.bearing}>{text}</Label>; })}
    {step === undefined || support !== 'bearings' ? null : <>
      <ScaleBar x={(box.x0 + box.x1) / 2 - (EXPERIMENT.forceScale.units * step + 100 * u) / 2} y={rim + 32 * u} step={step} u={u} />
      {drawn.length ? null : <Label x={(box.x0 + box.x1) / 2} y={rim + 14 * u} u={u} bold name="no-force">No force on the bearings</Label>}
    </>}
  </g>;
}

export function SidePicture({ label, testId, className, children, ...props }: SideProps & { label: string; testId?: string; className?: string; children?: ReactNode }) {
  const box = sideBox(props.params), width = box.x1 - box.x0, { svg, u } = useStageScale(width);
  const bare = props.step === undefined || (props.support !== undefined && props.support !== 'bearings');
  const top = box.rim + 20 * u, bottom = box.rim + (bare ? Math.max(24 * u, 42 * u - box.rim) : 38 * u);
  return <svg ref={svg} viewBox={`${box.x0} ${-top} ${width} ${top + bottom}`} role="img" aria-label={label} data-testid={testId} className={className}>
    <SideGroup {...props} u={u} />{children}
  </svg>;
}

// ---- The end view -----------------------------------------------------------------------------------------------------------------------

export interface EndProps {
  readonly params: Params;
  readonly phiRad: number;
  readonly step?: number | undefined;
  /** The shaft rests on a knife edge: no force on the bearings. */
  readonly knife?: boolean;
  readonly names?: readonly string[] | undefined;
  readonly mark?: number | undefined;
}
/** Half the width of the end view in millimetres. */
export const endHalf = (rim: number): number => 1.35 * rim;

export function EndGroup({ params, phiRad, u, step, knife = false, names, mark: marked }: EndProps & { u: number }) {
  const d = endView(params, phiRad), rim = d.rimMm, half = endHalf(rim), mark = (d.markRad * 180) / Math.PI;
  const listed = d.masses.map((m, i) => ({ x: m.xMm, y: -m.yMm, r: Math.max(5 * u, m.dotMm), label: names?.[i] ?? m.label, plane: false }));
  const placed = d.balance.map((m) => ({ x: m.xMm, y: -m.yMm, r: Math.max(5 * u, m.dotMm), label: m.label, plane: true }));
  const dots = [...listed, ...placed];
  // 0° is named outside the rim, where no mass can stand on it.
  const inner = onCircle(rim - 22 * u, mark), outer = onCircle(rim, mark), zero = onCircle(rim + 13 * u, mark - (6000 * u) / (rim + 13 * u) / Math.PI);
  const spots = placeLabels(dots, dots.map((m) => m.label), u, -half, half);
  const forces = step === undefined || knife ? [] : d.forces;
  const bar = step === undefined ? 0 : EXPERIMENT.forceScale.units * step;
  return <g>
    <circle r={rim} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={2 * u} />
    <line x1={inner[0]} y1={inner[1]} x2={outer[0]} y2={outer[1]} stroke="var(--text)" strokeWidth={4 * u} data-mark-line="true" />
    <Label x={zero[0]} y={zero[1] + 4 * u} u={u} size={12} name="zero">0°</Label>
    <line x1={rim + 3 * u} x2={rim + 17 * u} y1={0} y2={0} stroke="var(--ground)" strokeWidth={2 * u} />
    <Label x={rim + 11 * u} y={-6 * u} u={u} size={12} name="x">+x</Label>
    <TurnMark radius={rim + 9 * u} from={40} to={62} u={u} colour="var(--ground)" />
    <Label x={half - 3 * u} y={-half + 14 * u} u={u} anchor="end" size={12} name="angles">angles</Label>
    {knife ? <path d={`M0 ${9 * u}l${-16 * u} ${28 * u}h${32 * u}Z`} fill="var(--text)" opacity={0.75} data-knife="true" /> : null}
    <circle r={7 * u} fill="var(--ground)" />
    {marked !== undefined && listed[marked - 1] ? <circle cx={listed[marked - 1]!.x} cy={listed[marked - 1]!.y} r={listed[marked - 1]!.r + 6 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} data-highlight="true" /> : null}
    {dots.map((m, i) => <g key={i} data-mass={m.plane ? 'balance' : 'listed'}>
      <line x1={0} y1={0} x2={m.x} y2={m.y} stroke="var(--muted)" strokeWidth={1.5 * u} />
      <circle cx={m.x} cy={m.y} r={m.r} fill={m.plane ? 'var(--stage)' : 'var(--moving)'} stroke={m.plane ? 'var(--output)' : 'var(--text)'} strokeWidth={(m.plane ? 2.5 : 1) * u} strokeDasharray={m.plane ? `${4 * u} ${3 * u}` : undefined} />
    </g>)}
    {forces.map((f) => {
      const tip: Point = [f.dx * step!, -f.dy * step!], length = Math.hypot(...tip);
      return <g key={f.bearing} data-force={f.bearing}>
        <Arrow from={[0, 0]} to={tip} u={u} colour="var(--output)" width={f.bearing === 'A' ? 4 : 3} dash={f.bearing === 'B'} />
        {length > 14 * u ? <Label x={tip[0] * (1 + (9 * u) / length)} y={tip[1] * (1 + (9 * u) / length) + 4 * u} u={u} size={12} bold>{f.bearing}</Label> : null}
      </g>;
    })}
    {dots.map((m, i) => <Label key={i} x={spots[i]!.x} y={spots[i]!.y} u={u} bold={m.plane}>{m.label}</Label>)}
    {step === undefined || knife ? null : <>
      <path d={`M${-half + 3 * u} ${-half + 6 * u}h${bar}m0 ${-4 * u}v${8 * u}m${-bar} ${-8 * u}v${8 * u}`} stroke="var(--output)" strokeWidth={2 * u} fill="none" />
      <Label x={-half + 3 * u} y={-half + 23 * u} u={u} anchor="start" size={12} name="scale">{FORCE_SCALE_TEXT}</Label>
      {forces.length ? forces.map((f) => {
        const left = f.bearing === 'A', x = left ? -half + 3 * u : half - 3 * u;
        return <g key={f.bearing}>
          <line x1={x} x2={x + (left ? 18 : -18) * u} y1={half - 22 * u} y2={half - 22 * u} stroke="var(--output)" strokeWidth={(left ? 4 : 3) * u} strokeDasharray={left ? undefined : `${7 * u} ${4 * u}`} />
          <Label x={x} y={half - 5 * u} u={u} anchor={left ? 'start' : 'end'} bold name={'end-force-' + f.bearing}>{f.label}</Label>
        </g>;
      }) : <Label x={0} y={half - 5 * u} u={u} bold name="no-force">No force on the bearings</Label>}
    </>}
  </g>;
}

export function EndPicture({ label, testId, className, children, svgProps, ...props }: EndProps & { label: string; testId?: string; className?: string; children?: ((u: number) => ReactNode) | undefined; svgProps?: SVGProps<SVGSVGElement> }) {
  const half = endHalf(sideBox(props.params).rim), { svg, u } = useStageScale(2 * half);
  return <svg ref={svg} viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} role="img" aria-label={label} data-testid={testId} className={className} {...svgProps}>
    <EndGroup {...props} u={u} />{children?.(u)}
  </svg>;
}

// ---- The arrow diagrams -----------------------------------------------------------------------------------------------------------------

export interface DiagramBox { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
/** One diagram as view.ts gives it: the arrows of the masses, the dashed total, and the balance arrows. */
export interface Polygon {
  readonly arrows: readonly DiagramArrow[];
  readonly total: DiagramArrow | null;
  readonly balance: readonly DiagramArrow[];
  readonly closedMarker: string | null;
}
/** Fixed frames of the shaft of the topic, in drawing units, wide enough for either balance mass at any angle. */
export const COUPLE_FRAME: DiagramBox = { x0: -72, x1: 30, y0: -72, y1: 46 };
export const FORCE_FRAME: DiagramBox = { x0: -62, x1: 92, y0: -76, y1: 68 };
/** A frame round every arrow of a diagram, with room for the labels. */
export function boxOfPolygon(p: Polygon): DiagramBox {
  const arrows = [...p.arrows, ...p.balance, ...(p.total ? [p.total] : [])];
  const points = [[0, 0] as Point, ...arrows.map((a) => a.to)], xs = points.map((q) => q[0]), ys = points.map((q) => q[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1), padX = 0.34 * span, padY = 0.2 * span;
  return { x0: Math.min(...xs) - padX, x1: Math.max(...xs) + padX, y0: Math.min(...ys) - padY, y1: Math.max(...ys) + padY };
}
const flip = (p: Point): Point => [p[0], -p[1]];
/** Arrows that lie along one line over each other are drawn side by side, `gap` apart, so that each can be seen. */
function apart(arrows: readonly DiagramArrow[], gap: number): DiagramArrow[] {
  const out: DiagramArrow[] = [];
  const range = (a: DiagramArrow, ex: number, ey: number) => [a.from[0] * ex + a.from[1] * ey, a.to[0] * ex + a.to[1] * ey].sort((p, q) => p - q) as [number, number];
  for (const a of arrows) {
    const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1], n = Math.hypot(dx, dy);
    if (n < 1e-9) { out.push(a); continue; }
    const ex = dx / n, ey = dy / n;
    const under = arrows.slice(0, arrows.indexOf(a)).filter((b) => {
      const cross = (p: Point) => Math.abs((p[0] - a.from[0]) * ey - (p[1] - a.from[1]) * ex);
      const [a0, a1] = range(a, ex, ey), [b0, b1] = range(b, ex, ey);
      return cross(b.from) < 0.2 && cross(b.to) < 0.2 && Math.min(a1, b1) - Math.max(a0, b0) > 1;
    }).length;
    // Shifted up (or, for a vertical line, to the right), the same way whichever way the arrow points.
    let nx = -ey, ny = ex;
    if (ny < -1e-9 || (Math.abs(ny) <= 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const by = under * gap;
    out.push(by ? { ...a, from: [a.from[0] + nx * by, a.from[1] + ny * by], to: [a.to[0] + nx * by, a.to[1] + ny * by] } : a);
  }
  return out;
}
/** The label of an arrow sits beside its middle, on the outer side of the polygon (to the right of the way of travel). */
function sideLabel(a: DiagramArrow, u: number) {
  const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1], n = Math.hypot(dx, dy) || 1, nx = dy / n, ny = -dx / n;
  const x = (a.from[0] + a.to[0]) / 2 + nx * 7 * u, y = -((a.from[1] + a.to[1]) / 2 + ny * 7 * u) + (ny < -0.3 ? 11 * u : ny > 0.3 ? -1 * u : 4 * u);
  return { x, y, anchor: nx > 0.3 ? 'start' as const : nx < -0.3 ? 'end' as const : 'middle' as const };
}

export function PolygonGroup({ drawing, box, u }: { drawing: Polygon | null; box: DiagramBox; u: number }) {
  const all = drawing ? apart([...drawing.arrows, ...drawing.balance, ...(drawing.total ? [drawing.total] : [])], 8 * u) : [];
  const masses = all.slice(0, drawing?.arrows.length ?? 0), balance = all.slice(masses.length, masses.length + (drawing?.balance.length ?? 0)), total = drawing?.total ? all[all.length - 1]! : null;
  const last = drawing?.balance[drawing.balance.length - 1], closed = drawing?.closedMarker ? (last ? last.to : [0, 0] as Point) : null;
  const named = [...masses, ...balance];
  // Labels keep their size on screen, so on a narrow one they are held inside the frame.
  const spots = named.map((a) => {
    const spot = sideLabel(a, u), width = a.label.length * 7.4 * u, left = spot.anchor === 'start' ? 0 : spot.anchor === 'end' ? width : width / 2;
    return { ...spot, x: Math.max(box.x0 + left, Math.min(box.x1 - width + left, spot.x)) };
  });
  return <g>
    <line x1={box.x0} x2={box.x1} y1={0} y2={0} stroke="var(--border)" strokeWidth={u} />
    <line x1={0} x2={0} y1={-box.y1} y2={-box.y0} stroke="var(--border)" strokeWidth={u} />
    <circle r={3.5 * u} fill="var(--text)" />
    {total ? <g data-total="true"><Arrow from={flip(total.from)} to={flip(total.to)} u={u} colour="var(--text)" width={2} dash /></g> : null}
    {masses.map((a, i) => <g key={i} data-arrow="mass"><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--moving)" /></g>)}
    {balance.map((a, i) => <g key={i} data-arrow="balance"><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--output)" width={3} dash /></g>)}
    {named.map((a, i) => <Label key={i} x={spots[i]!.x} y={spots[i]!.y} u={u} anchor={spots[i]!.anchor} size={12} bold={i >= masses.length}>{a.label}</Label>)}
    {closed ? <g data-closed="true">
      <circle cx={closed[0]} cy={-closed[1]} r={9 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} />
      <Label x={closed[0]} y={-closed[1] - 14 * u} u={u} bold>closed</Label>
    </g> : null}
  </g>;
}

export function PolygonPicture({ drawing, box, label, testId, className }: { drawing: Polygon | null; box: DiagramBox; label: string; testId?: string; className?: string }) {
  const { svg, u } = useStageScale(box.x1 - box.x0);
  return <svg ref={svg} viewBox={`${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`} role="img" aria-label={label} data-testid={testId} className={className}><PolygonGroup drawing={drawing} box={box} u={u} /></svg>;
}
