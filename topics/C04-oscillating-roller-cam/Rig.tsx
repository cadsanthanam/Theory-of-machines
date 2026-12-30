// The cam, the pivot, the arm and the roller, drawn to one scale in millimetres. Curves and positions come from the model through view.ts;
// this file only turns them into shapes. The base circle is thin, the prime circle dashed, the pitch curve long dash and dot, the cam thick
// and the pivot's circle dotted; a part of a cam that cannot be followed is dotted in the warning colour. `u` is millimetres per pixel.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { armAt, circles, curves, ground, insideTurnBack, pushAt, reachOf, sharpPoint, stations } from './view';
import type { Point, Settings } from './view';

export interface Box { readonly x0: number; readonly y0: number; readonly w: number; readonly h: number }
/** One frame for every view: the pivot's circle and everything inside it. Millimetres, y up, the cam centre in the middle. */
export function frame(s: Settings): Box {
  const half = reachOf(s);
  return { x0: -half, y0: -half, w: 2 * half, h: 2 * half };
}
export const curvePath = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${(-y).toFixed(2)}`).join(' ');

/** The arm from its pivot to the roller's centre, with the roller. */
export function ArmShape({ s, pivot, centre, faint, bare }: { s: Settings; pivot: Point; centre: Point; faint?: boolean; bare?: boolean }) {
  return <g opacity={faint ? 0.35 : 1} data-arm={faint ? 'faint' : 'live'}>
    <line x1={pivot[0]} y1={-pivot[1]} x2={centre[0]} y2={-centre[1]} stroke="var(--coupler)" strokeWidth={3} strokeLinecap="round" />
    <circle cx={pivot[0]} cy={-pivot[1]} r={3.4} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.8} />
    {bare ? null : <circle cx={centre[0]} cy={-centre[1]} r={s.rollerMm} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.2} data-roller="true" />}
    <circle cx={centre[0]} cy={-centre[1]} r={1.3} fill="var(--marker)" />
  </g>;
}

export interface CamStageProps {
  readonly s: Settings; readonly thetaDeg: number; readonly u: number;
  readonly show: { readonly cam: boolean; readonly pitch: boolean; readonly arm: boolean };
  /** The held view: stations stepped to, and the current one. The cam does not turn. */
  readonly held?: { readonly visited: ReadonlySet<number>; readonly now: number };
  /** Draw the line of the push, the way the roller can move and the angle between them. */
  readonly pressure?: boolean;
}

export function CamStage({ s, thetaDeg, u, show, held, pressure }: CamStageProps) {
  const turn = held ? 0 : thetaDeg, c = circles(s), { pitch, cam } = curves(s, 2), size = 12 * u;
  const spin = (p: Point) => ground(p, turn, s), live = armAt(s, held ? 0 : thetaDeg);
  // Where the cam turns back on itself there is nothing the roller can rest on, so it is not drawn there.
  const blocked = show.cam && insideTurnBack(s, held ? held.now : thetaDeg);
  const sharp = show.cam ? sharpPoint(s, turn) : null;
  const push = pressure && !blocked ? pushAt(s, thetaDeg) : null;
  const carried = held ? stations(s) : [];
  return <g data-stage="true">
    <circle r={c.pivot} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${u} ${3 * u}`} strokeLinecap="round" data-curve="pivot" />
    <circle r={c.base} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} data-curve="base" />
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${4 * u} ${3 * u}`} data-curve="prime" />
    {show.pitch ? <path d={curvePath(pitch.map(spin))} fill="none" stroke="var(--moving)" strokeWidth={1.4 * u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} data-curve="pitch" /> : null}
    {show.cam ? <g data-curve="cam">{cam.map((piece, i) => <path key={i} d={curvePath(piece.points.map(spin))} fill="none" stroke={piece.cannotBeFollowed ? 'var(--error)' : 'var(--moving)'}
      strokeWidth={(piece.cannotBeFollowed ? 2 : 2.8) * u} strokeDasharray={piece.cannotBeFollowed ? `${2 * u} ${3 * u}` : undefined} data-back={piece.cannotBeFollowed || undefined} />)}</g> : null}
    {show.cam ? cam.filter((piece) => piece.cannotBeFollowed).map((piece, i) => { const p = spin(piece.points[Math.floor(piece.points.length / 2)]!); // the stretch can be too short to see
      return <g key={i}><circle cx={p[0]} cy={-p[1]} r={8 * u} fill="none" stroke="var(--error)" strokeWidth={1.6 * u} data-turnback="true" />
        {i === 0 ? <text x={0.55 * p[0]} y={-0.55 * p[1]} fontSize={size} textAnchor="middle" fill="var(--error)" data-label="turnback">cannot be followed</text> : null}</g>; }) : null}
    <line x1={-c.pivot} y1={0} x2={0} y2={0} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${2 * u} ${3 * u}`} />
    {sharp ? <circle cx={sharp[0]} cy={-sharp[1]} r={7 * u} fill="none" stroke="var(--marker)" strokeWidth={1.6 * u} data-sharp="true" /> : null}
    <circle r={2.2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
    {held ? <>
      {carried.filter((st) => held.visited.has(st.thetaDeg) && st.thetaDeg !== held.now).map((st) => <ArmShape key={st.thetaDeg} s={s} pivot={st.pivot} centre={st.end} faint />)}
      {carried.filter((st) => st.thetaDeg === held.now).map((st) => <ArmShape key="now" s={s} pivot={st.pivot} centre={st.end} bare={blocked} />)}
      {carried.filter((st) => held.visited.has(st.thetaDeg)).map((st) => <circle key={st.thetaDeg} cx={st.end[0]} cy={-st.end[1]} r={3 * u} fill="var(--marker)" data-station={st.thetaDeg} />)}
    </> : null}
    {!held && show.arm ? <ArmShape s={s} pivot={live.pivot} centre={live.centre} bare={blocked} /> : null}
    {push ? <g data-pressure="true">
      <line x1={push.contact[0]} y1={-push.contact[1]} x2={push.contact[0] + push.push[0] * 32} y2={-(push.contact[1] + push.push[1] * 32)} stroke="var(--marker)" strokeWidth={2 * u} />
      <line x1={push.centre[0]} y1={-push.centre[1]} x2={push.centre[0] + push.travel[0] * 26} y2={-(push.centre[1] + push.travel[1] * 26)} stroke="var(--muted)" strokeWidth={1.4 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
    </g> : null}
    {push ? <g data-pressure-labels="true" fontSize={size}>
      <text x={push.contact[0] + push.push[0] * 38} y={-(push.contact[1] + push.push[1] * 38)} textAnchor={push.push[0] < push.travel[0] ? 'end' : 'start'} data-label="push">push</text>
      <text x={push.centre[0] + push.travel[0] * 30} y={-(push.centre[1] + push.travel[1] * 30) + 8 * u} textAnchor={push.push[0] < push.travel[0] ? 'start' : 'end'} data-label="travel">travel</text>
    </g> : null}
  </g>;
}

/** The pivot's twelve places on its circle, numbered with their cam angles, for a construction on the still cam. */
export function PivotStations({ s, u }: { s: Settings; u: number }) {
  const c = circles(s);
  return <g data-stations="true">
    <circle r={c.pivot} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${u} ${3 * u}`} strokeLinecap="round" />
    <circle r={c.base} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} />
    <circle r={c.prime} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
    <line x1={-c.pivot} y1={0} x2={0} y2={0} stroke="var(--muted)" strokeWidth={u} />
    {stations(s).map((st) => {
      const [x, y] = st.pivot, out = Math.hypot(x, y) || 1, at: Point = [(x * (out + 10)) / out, (y * (out + 10)) / out];
      return <g key={st.thetaDeg}><circle cx={x} cy={-y} r={2.4 * u} fill="var(--ground)" />
        <text x={at[0]} y={-at[1] + 4 * u} fontSize={11 * u} textAnchor="middle" data-label="station">{st.thetaDeg}°</text></g>;
    })}
    <circle r={2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
  </g>;
}
export const stationFrame = (s: Settings): Box => { const half = 1.06 * Math.max(reachOf(s), s.pivotMm + 14) + 8; return { x0: -half, y0: -half, w: 2 * half, h: 2 * half }; };

function ScaleBar({ box, u }: { box: Box; u: number }) {
  const x = box.x0 + 4 * u, y = -(box.y0 + 8 * u);
  return <g data-scale="true"><line x1={x} x2={x + 20} y1={y} y2={y} stroke="var(--ground)" strokeWidth={2 * u} />
    <text x={x + Math.max(10, 18 * u)} y={y - 4 * u} fontSize={11 * u} textAnchor="middle" data-label="scale">20 mm</text></g>;
}
export function CamDrawing({ testId, box, label, children, onPointer }: { testId?: string; box: Box; label: string; children: (u: number) => ReactNode; onPointer?: React.SVGProps<SVGSVGElement> }) {
  const { svg, u } = useStageScale(box.w);
  return <svg ref={svg} className="vel-stage c04-cam" viewBox={`${box.x0} ${-(box.y0 + box.h)} ${box.w} ${box.h}`} role="img" aria-label={label} data-testid={testId} {...onPointer}>
    {children(u)}
    <ScaleBar box={box} u={u} />
  </svg>;
}
/** The names of the curves and how each is drawn. */
export function Key({ pitch, turnsBack }: { pitch: boolean; turnsBack: boolean }) {
  const items: readonly (readonly [string, number, string | undefined, string])[] = [['Base circle', 1, undefined, 'ground'], ['Prime circle', 1, '4 3', 'ground'], ['Pivot circle', 1.4, '1 3', 'ground'], ...(pitch ? [['Pitch curve', 1.6, '9 3 2 3', 'moving'] as const] : []), ['Cam', 3, undefined, 'moving'], ...(turnsBack ? [['Cannot be followed', 2, '2 3', 'back'] as const] : [])];
  return <ul className="c04-key" aria-label="The curves">{items.map(([name, w, dash, tone]) => <li key={name} data-tone={tone}><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" /></svg>{name}</li>)}</ul>;
}
