// The drawings of D09: one cylinder seen from the side with the push on the frame, a row of cylinders with each crank at its angle, the
// arrow diagrams and the rocking pair. Drawing only: every position, angle and force is passed in from view.ts, which takes it from
// model.ts. y is up in the data and down on the screen, so y is turned over here. Labels keep their size on screen: `u` is stage units
// per screen pixel.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { EXPERIMENT, FORCE_SCALE_TEXT, radians } from './view';
import type { ArrowDiagram, DiagramArrow, FrameArrow, Point, sideView, topView } from './view';

// ---- Small parts ------------------------------------------------------------------------------------------------------------------------

/** A label with a rim of the stage colour round its letters, so that it reads over lines. */
export function Label({ x, y, u, anchor = 'middle', size = 13, bold = false, children, name }: {
  x: number; y: number; u: number; anchor?: 'start' | 'middle' | 'end'; size?: number; bold?: boolean; children: ReactNode; name?: string;
}) {
  return <text x={x} y={y} fontSize={size * u} textAnchor={anchor} fontWeight={bold ? 700 : 500} stroke="var(--stage)" strokeWidth={3.5 * u} paintOrder="stroke" strokeLinejoin="round" data-label={name}>{children}</text>;
}
/** An arrow in screen coordinates. */
export function Arrow({ from, to, u, colour, width = 2.5, dash }: { from: Point; to: Point; u: number; colour: string; width?: number; dash?: boolean }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 1e-6) return null;
  const head = Math.min(10 * u, length * 0.6), ex = dx / length, ey = dy / length, bx = to[0] - ex * head, by = to[1] - ey * head;
  return <g>
    <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={colour} strokeWidth={width * u} strokeDasharray={dash ? `${7 * u} ${5 * u}` : undefined} />
    <polygon points={`${to[0]},${to[1]} ${bx - ey * head * 0.45},${by + ex * head * 0.45} ${bx + ey * head * 0.45},${by - ex * head * 0.45}`} fill={colour} />
  </g>;
}

// ---- The side view of one cylinder ------------------------------------------------------------------------------------------------------

export type Side = ReturnType<typeof sideView>;
/** The most the push on the frame reaches over the turn, in drawing units, so that the frame of the drawing does not move with the crank. */
export interface Reach { readonly along: number; readonly across: number }
const CALIBRATION = 5 * EXPERIMENT.forceScale.units;

export interface SideProps {
  readonly data: Side;
  /** The push on the frame: the data's own arrows unless a figure draws the once-a-turn parts instead. */
  readonly arrows?: readonly FrameArrow[] | undefined;
  readonly reach: Reach;
  /** A two-headed arrow "shake along the cylinder" in place of a force. */
  readonly shake?: boolean;
}
export function sideBox({ data, reach, shake = false }: Pick<SideProps, 'data' | 'reach' | 'shake'>) {
  const r = data.crankRadiusMm, [outer, inner] = data.stopsMm, hw = 0.3 * r, hh = 0.42 * r;
  const weight = data.counterweight ? data.counterweight.radiusMm + 0.2 * r : 0, R = Math.max(r, weight);
  const head = outer + hw + 8, mouth = inner - hw - 6, ground = -(R + 12);
  const origin: Point = [(mouth + head) / 2 - 0.15 * r, ground - reach.across - (shake ? 26 : 34)];
  const margin = 0.2 * (head + R);
  const x0 = Math.min(-R - margin, origin[0] - reach.along - 12), x1 = Math.max(head + 14, origin[0] + reach.along + 12);
  const top = R + 0.35 * r, bottom = origin[1] - reach.across - (shake ? 20 : 54);
  return { r, outer, inner, hw, hh, R, head, mouth, ground, origin, x0, x1, top, bottom };
}

function SideGroup({ data, arrows = data.arrows, reach, shake = false, u }: SideProps & { u: number }) {
  const b = sideBox({ data, reach, shake }), { r, hw, hh, head, mouth, ground, origin } = b;
  const [ax, ay] = [data.crankPin[0], -data.crankPin[1]], bx = data.pistonPin[0];
  const [ox, oy] = [origin[0], -origin[1]];
  const along = arrows.find((a) => a.id === 'along'), across = arrows.find((a) => a.id === 'across');
  const wayX = along && along.dx < 0 ? -1 : 1, upward = across !== undefined && across.dy > 0;
  const hatch = Array.from({ length: 9 }, (_, i) => -r - 4 + (i * (head + r + 4)) / 9);
  const cw = data.counterweight;
  return <g data-rig="true">
    {/* The frame: the ground the bearing and the cylinder are fixed to. */}
    <line x1={-r - 8} x2={head} y1={-ground} y2={-ground} stroke="var(--ground)" strokeWidth={3 * u} data-frame="true" />
    {hatch.map((x) => <line key={x} x1={x} y1={-ground + 8 * u} x2={x + 8 * u} y2={-ground} stroke="var(--ground)" strokeWidth={1.5 * u} />)}
    <line x1={head} x2={head} y1={-ground} y2={hh + 4} stroke="var(--ground)" strokeWidth={2 * u} />
    <line x1={0} x2={head} y1={0} y2={0} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${4 * u}`} />
    <circle r={r} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${5 * u}`} />
    {[hh + 3, -hh - 3].map((y) => <line key={y} x1={mouth} x2={head} y1={y} y2={y} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" />)}
    <line x1={head} x2={head} y1={-hh - 3} y2={hh + 3} stroke="var(--ground)" strokeWidth={4 * u} />
    <rect x={bx - hw} y={-hh} width={2 * hw} height={2 * hh} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-piston={bx.toFixed(2)} />
    <path d={`M0 0L${-0.3 * r} ${-ground}H${0.3 * r}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />
    {cw ? <g data-counterweight="true">
      <line x1={0} y1={0} x2={cw.at[0]} y2={-cw.at[1]} stroke="var(--coupler)" strokeWidth={5 * u} />
      <circle cx={cw.at[0]} cy={-cw.at[1]} r={0.2 * r} fill="var(--coupler)" stroke="var(--text)" strokeWidth={u} />
    </g> : null}
    <line x1={0} y1={0} x2={ax} y2={ay} stroke="var(--moving)" strokeWidth={6 * u} strokeLinecap="round" data-crank="true" />
    <line x1={ax} y1={ay} x2={bx} y2={0} stroke="var(--text)" strokeWidth={3.5 * u} strokeLinecap="round" />
    {[[0, 0], [ax, ay], [bx, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />)}
    {shake ? <g data-shake="true">
      <Arrow from={[ox, oy]} to={[ox + reach.along, oy]} u={u} colour="var(--output)" width={4} />
      <Arrow from={[ox, oy]} to={[ox - reach.along, oy]} u={u} colour="var(--output)" width={4} />
      <Label x={ox + reach.along} y={oy + 18 * u} u={u} anchor="end" bold>shake along the cylinder</Label>
    </g> : <>
      <circle cx={ox} cy={oy} r={3 * u} fill="var(--text)" />
      {along ? <g data-force="along">
        <Arrow from={[ox, oy]} to={[ox + along.dx, oy]} u={u} colour="var(--output)" width={4} />
        <Label x={ox + (wayX * Math.max(Math.abs(along.dx), 44 * u)) / 2} y={oy + (upward || !across ? 17 : -8) * u} u={u} bold name="along">{along.label}</Label>
      </g> : null}
      {across ? <g data-force="across">
        <Arrow from={[ox, oy]} to={[ox, oy - across.dy]} u={u} colour="var(--marker)" width={4} dash />
        <Label x={ox - wayX * 7 * u} y={oy - across.dy + (upward ? 10 : -1) * u} u={u} anchor={wayX > 0 ? 'end' : 'start'} bold name="across">{across.label}</Label>
      </g> : null}
      <g data-scale="true">
        <path d={`M${ox - CALIBRATION / 2} ${-b.bottom - 24 * u}h${CALIBRATION}${Array.from({ length: 6 }, (_, i) => `M${ox - CALIBRATION / 2 + i * EXPERIMENT.forceScale.units} ${-b.bottom - 28 * u}v${8 * u}`).join('')}`} stroke="var(--output)" strokeWidth={1.5 * u} fill="none" />
        <Label x={ox} y={-b.bottom - 6 * u} u={u} size={12} name="scale">{FORCE_SCALE_TEXT}</Label>
      </g>
    </>}
  </g>;
}

export function SidePicture({ label, testId, className, ...props }: SideProps & { label: string; testId?: string; className?: string }) {
  const b = sideBox(props), width = b.x1 - b.x0, { svg, u } = useStageScale(width);
  // The words under the two-headed arrow keep their size on screen, so the room for them grows as the drawing shrinks.
  const bottom = props.shake ? b.origin[1] - 26 * u : b.bottom;
  return <svg ref={svg} viewBox={`${b.x0} ${-b.top} ${width} ${b.top - bottom}`} role="img" aria-label={label} data-testid={testId} className={className}>
    <SideGroup {...props} u={u} />
  </svg>;
}

// ---- A row of cylinders -----------------------------------------------------------------------------------------------------------------

export type Top = ReturnType<typeof topView>;
/** The narrowest row, in mm along the shaft, so that two cylinders are not drawn huge. */
const ROW_LEAST = 400;
export function TopPicture({ data, label, testId, className }: { data: Top; label: string; testId?: string; className?: string }) {
  const z = data.cylinders.map((c) => c.zMm), pitch = z.length > 1 ? z[1]! - z[0]! : 100;
  const span = z[z.length - 1]! - z[0]! + pitch, width = Math.max(ROW_LEAST, span), mid = (z[0]! + z[z.length - 1]!) / 2;
  const { svg, u } = useStageScale(width), rd = Math.min(0.4 * pitch, 38), body = 0.6 * Math.min(pitch, 110);
  const top = rd + 12 + body + 22 * u, bottom = rd + 40 * u;
  return <svg ref={svg} viewBox={`${mid - width / 2} ${-top} ${width} ${top + bottom}`} role="img" aria-label={label} data-testid={testId} className={className}>
    <line x1={z[0]! - pitch / 2} x2={z[z.length - 1]! + pitch / 2} y1={0} y2={0} stroke="var(--coupler)" strokeWidth={6 * u} strokeLinecap="round" />
    <line x1={0} x2={0} y1={-rd - 8} y2={rd + 6} stroke="var(--output)" strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${4 * u}`} data-middle="true" />
    {data.cylinders.map((c) => {
      // Each crank as seen from the end of the shaft, turned so that 0° points up, towards its cylinder; counter-clockwise as everywhere.
      const [cos, sin] = c.crank, x = c.zMm - sin * rd * 0.82, y = -cos * rd * 0.82;
      return <g key={c.number} data-cylinder={c.number} data-angle={c.angleDeg.toFixed(1)}>
        <rect x={c.zMm - body / 2} y={-rd - 12 - body} width={body} height={body} rx={3 * u} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
        <Label x={c.zMm} y={-rd - 12 - body / 2 + 5 * u} u={u} bold>{c.number}</Label>
        <circle cx={c.zMm} cy={0} r={rd} fill="var(--surface)" stroke="var(--muted)" strokeWidth={1.2 * u} />
        <line x1={c.zMm} x2={c.zMm} y1={-rd} y2={-rd + 6 * u} stroke="var(--muted)" strokeWidth={2 * u} />
        <line x1={c.zMm} y1={0} x2={x} y2={y} stroke="var(--moving)" strokeWidth={5 * u} strokeLinecap="round" data-crank="true" />
        <circle cx={x} cy={y} r={4.5 * u} fill="var(--moving)" stroke="var(--text)" strokeWidth={u} />
        <circle cx={c.zMm} cy={0} r={3 * u} fill="var(--text)" />
        <Label x={c.zMm} y={rd + 16 * u} u={u} size={12} bold name="angle">{`${Math.round(c.angleDeg) % 360}°`}</Label>
        <Label x={c.zMm} y={rd + 32 * u} u={u} size={12} name="z">{`z ${Math.round(c.zMm) === 0 ? '' : c.zMm < 0 ? '−' : '+'}${Math.abs(Math.round(c.zMm))}`}</Label>
      </g>;
    })}
  </svg>;
}

/** Two cylinders pushing opposite ways: their forces, the middle plane and the couple they leave. */
export function RockingPicture({ cylinders, couple, label }: {
  cylinders: readonly { readonly zMm: number; readonly force: number; readonly label: string }[]; couple: { readonly value: number; readonly label: string }; label: string;
}) {
  const { svg, u } = useStageScale(360), perMm = 90 / Math.max(...cylinders.map((c) => Math.abs(c.zMm)));
  // z runs to the right and the line of stroke up, so a couple about the upward axis turns in the picture: negative is clockwise.
  const at = (deg: number, r: number): Point => [r * Math.cos(radians(deg)), -r * Math.sin(radians(deg))];
  const sense = couple.value < 0 ? -1 : 1, from = sense < 0 ? 145 : 35, to = sense < 0 ? 35 : 145, a = at(from, 42), b = at(to, 42), before = at(to - sense * 24, 42);
  return <svg ref={svg} viewBox="-180 -112 360 224" role="img" aria-label={label}>
    <line x1={-130} x2={130} y1={0} y2={0} stroke="var(--coupler)" strokeWidth={6 * u} strokeLinecap="round" />
    <line x1={0} x2={0} y1={-62} y2={62} stroke="var(--output)" strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${4 * u}`} />
    <Label x={0} y={78} u={u} size={12}>middle</Label>
    {cylinders.map((c, i) => {
      const x = c.zMm * perMm, up = c.force > 0 ? -1 : 1;
      return <g key={i} data-force={i + 1}>
        <Arrow from={[x, 0]} to={[x, up * 70]} u={u} colour="var(--output)" width={4} />
        <Label x={x} y={up * 70 + (up < 0 ? -6 : 17) * u} u={u} bold>{c.label}</Label>
        <circle cx={x} cy={0} r={6 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
        <Label x={x} y={-up * 26 * u} u={u} size={12}>{`cylinder ${i + 1}`}</Label>
      </g>;
    })}
    <path d={`M${a[0]} ${a[1]}A42 42 0 0 ${sense < 0 ? 1 : 0} ${b[0]} ${b[1]}`} fill="none" stroke="var(--marker)" strokeWidth={3 * u} data-couple="true" />
    <Arrow from={before} to={b} u={u} colour="var(--marker)" width={3} />
    <Label x={0} y={-68} u={u} bold>{couple.label}</Label>
  </svg>;
}

// ---- The arrow diagrams -----------------------------------------------------------------------------------------------------------------

export interface DiagramBox { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
/** A frame round every arrow of the diagrams given, in drawing units, so that changing the order does not rescale the picture. */
export function boxOfDiagrams(diagrams: readonly ArrowDiagram[]): DiagramBox {
  const points = [[0, 0] as Point, ...diagrams.flatMap((d) => [...d.arrows, ...(d.sum ? [d.sum] : [])].map((a) => a.to))];
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const lo = [Math.min(...xs), Math.min(...ys)] as const, hi = [Math.max(...xs), Math.max(...ys)] as const;
  const width = Math.max(hi[0] - lo[0] + 14, 36), height = Math.max(hi[1] - lo[1] + 12, 24), cx = (lo[0] + hi[0]) / 2, cy = (lo[1] + hi[1]) / 2;
  return { x0: cx - width / 2, x1: cx + width / 2, y0: cy - height / 2, y1: cy + height / 2 };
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
/** A place on the screen taken by a number, a word or a mark: y down, in drawing units. */
export interface Taken { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
const meets = (a: Taken, b: Taken) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
/** Whether an arrow's shaft runs through a place. */
const crossed = (a: DiagramArrow, p: Taken) => Array.from({ length: 41 }, (_, i) => i / 40).some((t) => {
  const x = a.from[0] + (a.to[0] - a.from[0]) * t, y = -(a.from[1] + (a.to[1] - a.from[1]) * t);
  return x > p.x0 && x < p.x1 && y > p.y0 && y < p.y1;
});
/**
 * Where each cylinder number stands: beside its own arrow, first at the middle on the outer side of the polygon (to the right of the way
 * of travel). Arrows that double back leave numbers on one another there, so a number takes the first place, on either side, along its
 * arrow or a little farther out, that is inside the drawing, free of the numbers before it and off the other arrows; where no place is
 * off them, the first that is free.
 */
export function numberPlaces(arrows: readonly DiagramArrow[], u: number, box: DiagramBox, taken: readonly Taken[] = []): { x: number; y: number; at: Taken }[] {
  const done: Taken[] = [...taken];
  return arrows.map((a) => {
    const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1], n = Math.hypot(dx, dy) || 1, nx = dy / n, ny = -dx / n;
    const places = [9, 15, 21].flatMap((out) => [0.5, 0.3, 0.7, 0.15, 0.85].flatMap((t) => [1, -1].map((side) => {
      const x = a.from[0] + dx * t + side * nx * out * u, y = -(a.from[1] + dy * t + side * ny * out * u) + 4 * u;
      return { x, y, at: { x0: x - 5.5 * u, x1: x + 5.5 * u, y0: y - 12 * u, y1: y + 4 * u } };
    })));
    const inside = (p: Taken) => p.x0 >= box.x0 - u && p.x1 <= box.x1 + u && p.y0 >= -box.y1 - 2 * u && p.y1 <= -box.y0 + 2 * u;
    const free = places.filter((p) => inside(p.at) && !done.some((q) => meets(p.at, q)));
    const place = free.find((p) => !arrows.some((other) => other !== a && crossed(other, p.at))) ?? free[0] ?? places[0]!;
    done.push(place.at);
    return place;
  });
}

/** A diagram as it is drawn: the arrows moved off one another, the places of "closed" and its ring, and the numbers clear of both. */
export function drawnDiagram(diagram: ArrowDiagram, u: number, box: DiagramBox) {
  const all = apart([...diagram.arrows, ...(diagram.sum ? [diagram.sum] : [])], 7 * u);
  const arrows = all.slice(0, diagram.arrows.length), sum = diagram.sum ? all[all.length - 1]! : null;
  const last = diagram.arrows[diagram.arrows.length - 1], closed = diagram.closedMarker ? (last ? last.to : [0, 0] as Point) : null;
  // The word "closed" and its ring are there first, so the numbers keep clear of them.
  const marks: Taken[] = closed ? [
    { x0: box.x1 - 50 * u, x1: box.x1, y0: -box.y1, y1: -box.y1 + 20 * u },
    { x0: closed[0] - 10 * u, x1: closed[0] + 10 * u, y0: -closed[1] - 10 * u, y1: -closed[1] + 10 * u },
  ] : [];
  return { arrows, sum, closed, marks, numbers: numberPlaces(arrows, u, box, marks) };
}

export function ArrowPicture({ diagram, box, label, testId, className }: { diagram: ArrowDiagram; box: DiagramBox; label: string; testId?: string; className?: string }) {
  const { svg, u } = useStageScale(box.x1 - box.x0);
  const { arrows, sum, closed, numbers } = drawnDiagram(diagram, u, box);
  return <svg ref={svg} viewBox={`${box.x0} ${-box.y1} ${box.x1 - box.x0} ${box.y1 - box.y0}`} role="img" aria-label={label} data-testid={testId} className={className}>
    <line x1={box.x0} x2={box.x1} y1={0} y2={0} stroke="var(--border)" strokeWidth={u} />
    <line x1={0} x2={0} y1={-box.y1} y2={-box.y0} stroke="var(--border)" strokeWidth={u} />
    <circle r={3.5 * u} fill="var(--text)" />
    {sum ? <g data-total="true"><Arrow from={flip(sum.from)} to={flip(sum.to)} u={u} colour="var(--text)" width={2} dash /></g> : null}
    {arrows.map((a, i) => <g key={i} data-arrow={a.label}><Arrow from={flip(a.from)} to={flip(a.to)} u={u} colour="var(--moving)" width={3} /></g>)}
    {arrows.map((a, i) => <Label key={i} x={numbers[i]!.x} y={numbers[i]!.y} u={u} size={12} bold name="number">{a.label}</Label>)}
    {closed ? <g data-closed="true">
      <circle cx={closed[0]} cy={-closed[1]} r={9 * u} fill="none" stroke="var(--success)" strokeWidth={3 * u} />
      <Label x={box.x1 - 3 * u} y={-box.y1 + 15 * u} u={u} anchor="end" bold>closed</Label>
    </g> : null}
  </svg>;
}
