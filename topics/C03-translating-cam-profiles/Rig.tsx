// The cam and its follower, drawn to one scale in millimetres. Curves and positions come from the model through view.ts; this file only
// turns them into shapes. The base circle is thin, the prime circle dashed, the pitch curve dotted and the cam thick (names in the key);
// a part of a cam that cannot be followed is dotted in the warning colour. `u` is millimetres per screen pixel.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { camOf, circles, curves, faceReach, followerAt, ground, insideTurnBack, mm, pushDirection, sharpPoint, stations } from './view';
import type { Point, Settings } from './view';

export interface Box { readonly x0: number; readonly y0: number; readonly w: number; readonly h: number }
/** One frame for the whole turn: the circle the drawing sweeps, the follower above it and a little margin. Millimetres, y up. */
export function frame(s: Settings): Box {
  const cam = camOf(s), lift = s.liftMm;
  const reach = Math.max(mm(cam.primeRadius) + lift, ...curves(s, 6).pitch.map(([x, y]) => Math.hypot(x, y))) + (s.tip === 'roller' ? s.rollerMm : 2);
  const face = faceReach(s), half = Math.max(reach, Math.abs(s.offsetMm) + Math.max(face.left, face.right) + 3, Math.abs(s.offsetMm) + s.rollerMm + 4);
  const top = Math.max(reach, mm(cam.startHeight) + lift + (s.tip === 'roller' ? s.rollerMm : 0) + 30);
  return { x0: -half - 4, y0: -reach - 4, w: 2 * half + 8, h: reach + top + 8 };
}
/** A carried follower has a short rod, so that it stays inside the frame of the held view. */
const CARRIED_ROD = 10;
/** A frame with room all round. */
export const padded = (b: Box, by: number): Box => ({ x0: b.x0 - by, y0: b.y0 - by, w: b.w + 2 * by, h: b.h + 2 * by });
const path = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${(-y).toFixed(2)}`).join(' ');

/** The follower at a place: the trace point, the direction of its line (a unit vector, upward when not carried) and, for a flat face, how far the face reaches. */
export function FollowerShape({ s, at, along, touch, faint, rod = 22 }: { s: Settings; at: Point; along: Point; touch: Point; faint?: boolean; rod?: number }) {
  const [x, y] = [at[0], -at[1]], [ax, ay] = [along[0], -along[1]], [nx, ny] = [-ay, ax];
  const len = rod, face = faceReach(s), tipR = s.tip === 'roller' ? s.rollerMm : 0, stem = s.tip === 'knife-edge' ? 7 : tipR;
  return <g opacity={faint ? 0.35 : 1} data-follower={faint ? 'faint' : 'live'}>
    <line x1={x + ax * stem} y1={y + ay * stem} x2={x + ax * (stem + len)} y2={y + ay * (stem + len)} stroke="var(--coupler)" strokeWidth={3} />
    {s.tip === 'roller' ? <><circle cx={x} cy={y} r={s.rollerMm} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.2} /><circle cx={x} cy={y} r={1.3} fill="var(--marker)" /></>
      : s.tip === 'knife-edge' ? <path d={`M${x} ${y}L${x + ax * 7 + nx * 4} ${y + ay * 7 + ny * 4}L${x + ax * 7 - nx * 4} ${y + ay * 7 - ny * 4}Z`} fill="var(--coupler)" />
        : <><line x1={x - nx * face.left} y1={y - ny * face.left} x2={x + nx * face.right} y2={y + ny * face.right} stroke="var(--coupler)" strokeWidth={3} strokeLinecap="round" /><circle cx={touch[0]} cy={-touch[1]} r={1.6} fill="var(--marker)" /></>}
  </g>;
}

export interface CamStageProps {
  readonly s: Settings; readonly thetaDeg: number; readonly u: number;
  /** Which curves to draw. */
  readonly show: { readonly cam: boolean; readonly pitch: boolean; readonly follower: boolean };
  /** The held view: station angles stepped to, and the current one. The cam does not turn. */
  readonly held?: { readonly stations: readonly { readonly thetaDeg: number; readonly trace: Point; readonly along: Point; readonly touches: Point }[]; readonly visited: ReadonlySet<number>; readonly now: number };
  /** Draw the line of the push, the line of travel and the angle between them. */
  readonly pressure?: boolean;
  /** The learner’s own points and curve (cam axes) on the still cam. */
  readonly extra?: ReactNode;
}

export function CamStage({ s, thetaDeg, u, show, held, pressure, extra }: CamStageProps) {
  const turn = held || extra ? 0 : thetaDeg, c = circles(s), { pitch, cam } = curves(s, 2), size = 12 * u;
  const spin = (p: Point) => ground(p, turn), live = followerAt(s, held ? 0 : thetaDeg);
  // Where the cam turns back on itself there is nothing the follower can rest on, so none is drawn there.
  const blocked = show.cam && insideTurnBack(s, thetaDeg);
  const push = pressure && !blocked ? pushDirection(s, thetaDeg) : null, [cx, cy] = [live.contact[0], -live.contact[1]];
  const sharp = show.cam ? sharpPoint(s, turn) : null;
  return <g data-stage="true">
    <circle r={c.base} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} data-curve="base" />
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${5 * u} ${4 * u}`} data-curve="prime" />
    {c.offset ? <circle r={c.offset} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${3 * u} ${2 * u} ${3 * u}`} data-curve="offset" /> : null}
    {show.pitch ? <path d={path(pitch.map(spin))} fill="none" stroke="var(--moving)" strokeWidth={1.6 * u} strokeDasharray={`${1.5 * u} ${3 * u}`} strokeLinecap="round" data-curve="pitch" /> : null}
    {show.cam ? <g data-curve="cam">{cam.map((piece, i) => <path key={i} d={path(piece.points.map(spin))} fill="none" stroke={piece.cannotBeFollowed ? 'var(--error)' : 'var(--moving)'}
      strokeWidth={(piece.cannotBeFollowed ? 2 : 2.8) * u} strokeDasharray={piece.cannotBeFollowed ? `${2 * u} ${3 * u}` : undefined} data-back={piece.cannotBeFollowed || undefined} />)}</g> : null}
    {show.cam ? cam.filter((piece) => piece.cannotBeFollowed).map((piece, i) => { const p = spin(piece.points[Math.floor(piece.points.length / 2)]!); // the stretch can be too short to see
      return <g key={i}><circle cx={p[0]} cy={-p[1]} r={8 * u} fill="none" stroke="var(--error)" strokeWidth={1.6 * u} data-turnback="true" />
        {i === 0 ? <text x={0.55 * p[0]} y={-0.55 * p[1]} fontSize={size} textAnchor="middle" fill="var(--error)" data-label="turnback">cannot be followed</text> : null}</g>; }) : null}
    {sharp ? <circle cx={sharp[0]} cy={-sharp[1]} r={7 * u} fill="none" stroke="var(--marker)" strokeWidth={1.6 * u} data-sharp="true" /> : null}
    <line x1={0} y1={0} x2={0} y2={-(c.prime + s.liftMm + 4)} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${2 * u} ${3 * u}`} />
    <circle r={2.2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
    <g stroke="none">
      {held ? <>
        {held.stations.filter((st) => held.visited.has(st.thetaDeg) && st.thetaDeg !== held.now).map((st) => <g key={st.thetaDeg}>
          <FollowerShape s={s} at={st.trace} along={st.along} touch={st.trace} faint rod={CARRIED_ROD} /></g>)}
        {held.stations.filter((st) => held.visited.has(st.thetaDeg)).map((st) => <circle key={st.thetaDeg} cx={st.trace[0]} cy={-st.trace[1]} r={3 * u} fill="var(--marker)" data-station={st.thetaDeg} />)}
        {held.stations.filter((st) => st.thetaDeg === held.now && !blocked).map((st) => <g key="now">
          <line x1={st.touches[0]} y1={-st.touches[1]} x2={st.trace[0]} y2={-st.trace[1]} stroke="var(--muted)" strokeWidth={u} />
          <FollowerShape s={s} at={st.trace} along={st.along} touch={st.trace} rod={CARRIED_ROD} /></g>)}
      </> : null}
      {!held && show.follower && !blocked ? <FollowerShape s={s} at={live.trace} along={[0, 1]} touch={live.contact} /> : null}
      {push && s.tip !== 'flat-face' ? <g data-pressure="true">
        <line x1={cx} y1={cy} x2={cx + push[0] * 30} y2={cy - push[1] * 30} stroke="var(--marker)" strokeWidth={2 * u} />
        <line x1={cx} y1={cy} x2={cx} y2={cy - 30} stroke="var(--muted)" strokeWidth={1.4 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
        <text x={cx + (push[0] <= 0 ? -5 * u : 5 * u)} y={cy - 32} fontSize={size} textAnchor={push[0] <= 0 ? 'end' : 'start'} data-label="push">push</text>
        <text x={cx + (push[0] <= 0 ? 5 * u : -5 * u)} y={cy - 24} fontSize={size} textAnchor={push[0] <= 0 ? 'start' : 'end'} data-label="travel">travel</text>
      </g> : null}
      {extra}
    </g>
  </g>;
}

export function scaleBar(box: Box, u: number) {
  const x = box.x0 + 4 * u, y = -(box.y0 + 8 * u);
  return <g data-scale="true"><line x1={x} x2={x + 20} y1={y} y2={y} stroke="var(--ground)" strokeWidth={2 * u} />
    <text x={x + Math.max(10, 18 * u)} y={y - 4 * u} fontSize={11 * u} textAnchor="middle" data-label="scale">20 mm</text></g>;
}
export function CamDrawing({ testId, box, label, children, onPointer }: { testId?: string; box: Box; label: string; children: (u: number) => ReactNode; onPointer?: React.SVGProps<SVGSVGElement> }) {
  const { svg, u } = useStageScale(box.w);
  return <svg ref={svg} className="vel-stage c03-cam" viewBox={`${box.x0} ${-(box.y0 + box.h)} ${box.w} ${box.h}`} role="img" aria-label={label} data-testid={testId} {...onPointer}>
    {children(u)}
    {scaleBar(box, u)}
  </svg>;
}
/** The names of the curves and how each is drawn. */
export function Key({ offset, turnsBack }: { offset: boolean; turnsBack?: boolean }) {
  const items: readonly (readonly [string, number, string | undefined])[] = [['Base circle', 1, undefined], ['Prime circle', 1, '5 4'], ...(offset ? [['Offset circle', 1.4, '8 3 2 3'] as const] : []), ['Pitch curve', 2, '1.5 3'], ['Cam', 3, undefined], ...(turnsBack ? [['Cannot be followed', 2, '2 3'] as const] : [])];
  return <ul className="c03-key" aria-label="The curves">{items.map(([name, w, dash]) => <li key={name} className={name === 'Pitch curve' || name === 'Cam' ? 'moving' : name === 'Cannot be followed' ? 'back' : undefined}><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="currentColor" strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" /></svg>{name}</li>)}</ul>;
}

/** A frame for the drawings of a construction: the circles, the station lines and their numbers. */
export function stationFrame(s: Settings): Box {
  const reach = mm(camOf(s).primeRadius) + s.liftMm + 4, half = 1.06 * reach + 15;
  return { x0: -half, y0: -half, w: 2 * half, h: 2 * half };
}
/** Base, prime and offset circles with the twelve station lines, each numbered with its cam angle. The cam is still, the start line upright. */
export function StationLines({ s, u }: { s: Settings; u: number }) {
  const c = circles(s), reach = c.prime + s.liftMm + 4;
  return <g data-stations="true">
    <circle r={c.base} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} />
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
    {c.offset ? <circle r={c.offset} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${3 * u} ${2 * u} ${3 * u}`} /> : null}
    {stations(s).map((st) => {
      // The point where the line leaves the circle of radius `reach`, found along the line from where it touches the offset circle.
      const from = st.touches, run = Math.sqrt(Math.max(0, reach * reach - c.offset * c.offset)), end: Point = [from[0] + st.along[0] * run, from[1] + st.along[1] * run];
      const out = Math.hypot(...end) || 1, at: Point = [(end[0] * (out + 7)) / out, (end[1] * (out + 7)) / out];
      return <g key={st.thetaDeg}>
        <line x1={from[0]} y1={-from[1]} x2={end[0]} y2={-end[1]} stroke="var(--muted)" strokeWidth={0.7 * u} />
        <text x={at[0]} y={-at[1] + 4 * u} fontSize={11 * u} textAnchor="middle" data-label="station">{st.thetaDeg}°</text>
      </g>;
    })}
    <circle r={2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
  </g>;
}
export const curvePath = path;
