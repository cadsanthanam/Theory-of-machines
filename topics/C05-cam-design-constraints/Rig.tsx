// The cam and its sliding follower, drawn to one scale in millimetres. Curves and positions come from the model through view.ts; this file
// only turns them into shapes. The base circle is thin, the prime circle dashed, the pitch curve long dash and dot and the cam thick; a part
// of a cam that cannot be cut is dotted and ringed in the warning colour and a pointed tip is ringed. `u` is millimetres per screen pixel.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { curves, extents, fittedCircle, followerAt, onGround } from './view';
import type { Point, Settings } from './view';

export interface Box { readonly x0: number; readonly y0: number; readonly w: number; readonly h: number }
/** One frame for the whole turn: the circle the cam sweeps, the follower above it and a little margin. Millimetres, y up. */
export function frame(s: Settings): Box {
  const e = extents(s), roller = s.tip === 'roller' ? s.rollerMm : 2, reach = e.reach + roller;
  const half = Math.max(reach, Math.abs(s.offsetMm) + Math.max(e.faceLeft, e.faceRight) + 3);
  const top = Math.max(reach, e.start + s.liftMm + (s.tip === 'roller' ? s.rollerMm : 0) + 30);
  return { x0: -half - 4, y0: -reach - 4, w: 2 * half + 8, h: reach + top + 8 };
}
export const curvePath = (points: readonly Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${(-y).toFixed(2)}`).join(' ');

function Follower({ s, at }: { s: Settings; at: Point }) {
  const [x, y] = [at[0], -at[1]], e = extents(s), stem = s.tip === 'roller' ? s.rollerMm : 0;
  return <g data-follower="live">
    <line x1={x} y1={y - stem} x2={x} y2={y - stem - 22} stroke="var(--coupler)" strokeWidth={3} />
    {s.tip === 'roller' ? <><circle cx={x} cy={y} r={s.rollerMm} fill="var(--accent-soft)" stroke="var(--coupler)" strokeWidth={1.2} /><circle cx={x} cy={y} r={1.3} fill="var(--marker)" /></>
      : <line x1={x - e.faceLeft} y1={y} x2={x + e.faceRight} y2={y} stroke="var(--coupler)" strokeWidth={3} strokeLinecap="round" />}
  </g>;
}

export interface CamStageProps {
  readonly s: Settings; readonly thetaDeg: number; readonly u: number;
  readonly show: { readonly pitch: boolean; readonly follower: boolean; readonly bend?: boolean };
}
export function CamStage({ s, thetaDeg, u, show }: CamStageProps) {
  const { pitch, cam, baseMm, primeMm, pointedAt } = curves(s), spin = (p: Point) => onGround(p, thetaDeg);
  const bend = show.bend ? fittedCircle(s) : null, flat = s.tip === 'flat-face';
  return <g data-stage="true">
    <circle r={baseMm} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} data-curve="base" />
    {flat ? null : <circle r={primeMm} fill="none" stroke="var(--ground)" strokeWidth={0.8 * u} strokeDasharray={`${4 * u} ${3 * u}`} data-curve="prime" />}
    {show.pitch && !flat ? <path d={curvePath(pitch.map(spin))} fill="none" stroke="var(--moving)" strokeWidth={1.4 * u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} data-curve="pitch" /> : null}
    <g data-curve="cam">{cam.map((piece, i) => <path key={i} d={curvePath(piece.points.map(spin))} fill="none" stroke={piece.cannotBeCut ? 'var(--error)' : 'var(--moving)'}
      strokeWidth={(piece.cannotBeCut ? 2 : 2.8) * u} strokeDasharray={piece.cannotBeCut ? `${2 * u} ${3 * u}` : undefined} data-back={piece.cannotBeCut || undefined} />)}</g>
    <circle r={2.2 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={1.4 * u} />
    {bend ? (() => { const [c, a] = [spin(bend.centre), spin(bend.at)]; return <g data-bend="true">
      <circle cx={c[0]} cy={-c[1]} r={bend.radius} fill="none" stroke="var(--marker)" strokeWidth={1.4 * u} />
      <line x1={c[0]} y1={-c[1]} x2={a[0]} y2={-a[1]} stroke="var(--marker)" strokeWidth={u} />
      <circle cx={a[0]} cy={-a[1]} r={2.5 * u} fill="var(--marker)" />
    </g>; })() : null}
    {pointedAt ? (() => { const p = spin(pointedAt); return <circle cx={p[0]} cy={-p[1]} r={6 * u} fill="none" stroke="var(--error)" strokeWidth={1.6 * u} data-pointed="true" />; })() : null}
    {cam.filter((piece) => piece.cannotBeCut).map((piece, i) => { const p = spin(piece.points[Math.floor(piece.points.length / 2)]!); // the stretch can be too short to see
      return <circle key={i} cx={p[0]} cy={-p[1]} r={8 * u} fill="none" stroke="var(--error)" strokeWidth={1.6 * u} data-turnback="true" />; })}
    {show.follower ? <Follower s={s} at={followerAt(s, thetaDeg)} /> : null}
  </g>;
}

function ScaleBar({ box, u }: { box: Box; u: number }) {
  const x = box.x0 + 4 * u, y = -(box.y0 + 8 * u);
  return <g data-scale="true"><line x1={x} x2={x + 20} y1={y} y2={y} stroke="var(--ground)" strokeWidth={2 * u} />
    <text x={x + Math.max(10, 18 * u)} y={y - 4 * u} fontSize={11 * u} textAnchor="middle" data-label="scale">20 mm</text></g>;
}
/** The words in the top corner that name a marked part. */
function Note({ box, u, text }: { box: Box; u: number; text: string }) {
  return <text x={box.x0 + 4 * u} y={-(box.y0 + box.h) + 15 * u} fontSize={12 * u} data-label="note">{text}</text>;
}
export function CamDrawing({ testId, s, box, label, children, onPointer }: { testId?: string; s: Settings; box: Box; label: string; children: (u: number) => ReactNode; onPointer?: React.SVGProps<SVGSVGElement> }) {
  const { svg, u } = useStageScale(box.w), drawn = curves(s);
  const note = drawn.cam.some((p) => p.cannotBeCut) ? 'ringed: cannot be cut' : drawn.pointedAt ? 'ringed: a point' : '';
  return <svg ref={svg} className="vel-stage c05-cam" viewBox={`${box.x0} ${-(box.y0 + box.h)} ${box.w} ${box.h}`} role="img" aria-label={label} data-testid={testId} {...onPointer}>
    {children(u)}
    {note ? <Note box={box} u={u} text={note} /> : null}
    <ScaleBar box={box} u={u} />
  </svg>;
}
/** The names of the curves and how each is drawn. */
export function Key({ flat }: { flat: boolean }) {
  const items: readonly (readonly [string, number, string | undefined, string])[] = [['Base circle', 1, undefined, 'ground'],
    ...(flat ? [] : [['Prime circle', 1, '4 3', 'ground'], ['Pitch curve', 1.6, '9 3 2 3', 'moving']] as const), ['Cam', 3, undefined, 'moving']];
  return <ul className="c05-key" aria-label="The curves">{items.map(([name, w, dash, tone]) => <li key={name} data-tone={tone}><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="currentColor" strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" /></svg>{name}</li>)}</ul>;
}
