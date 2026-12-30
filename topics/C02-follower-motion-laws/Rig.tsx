// The drawing beside the motion diagram of C02: a follower in its guide with a height scale, and a dial that shows how far the cam has
// turned. The cam's shape belongs to a later topic; only the chapter's cam is drawn, from a fixed file of its outline, when asked for and when
// the program is the chapter's. Heights come from the model through view.ts; `u` is stage units per pixel.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CAM, CAM_NOTE, camOutline, followerHeightMm, followerText, plain, showsCam } from './view';
import type { Settings } from './view';

export const STAGE_W = 240, STAGE_H = 300;
const FLOOR = 170, TRAVEL = 100, ROD_X = 120, DIAL_Y = 232, DIAL_R = 34;

// The chapter's cam: 1.8 stage units to the millimetre, its turning centre at (ROD_X, CAM_Y).
const CAM_Y = 200, MM = 1.8;

/** The cam turned to the cursor, with the roller of the follower resting on it. */
function CamUnder({ s, thetaDeg, u }: { s: Settings; thetaDeg: number; u: number }) {
  const height = followerHeightMm(s, thetaDeg), size = 13 * u, centreY = CAM_Y - MM * (CAM.primeMm + height);
  const zeroY = CAM_Y - MM * CAM.primeMm, liftY = zeroY - MM * s.liftMm;
  const points = camOutline(thetaDeg).map(([x, y]) => `${(ROD_X + MM * x).toFixed(2)},${(CAM_Y - MM * y).toFixed(2)}`);
  return <g data-stage="true">
    <g stroke="var(--ground)" strokeWidth={2}>
      {[-1, 1].map((side) => <g key={side}><line x1={ROD_X + side * 9} x2={ROD_X + side * 9} y1={24} y2={52} />
        {[24, 36, 48].map((yy) => <line key={yy} x1={ROD_X + side * 9} x2={ROD_X + side * 17} y1={yy} y2={yy + 8} />)}</g>)}
    </g>
    <polygon points={points.join(' ')} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} data-cam="true" />
    {[[0, zeroY], [s.liftMm, liftY]].map(([mm, y]) => <g key={mm}>
      <line x1={50} x2={ROD_X + 34} y1={y} y2={y} stroke="var(--muted)" strokeDasharray="4 4" />
      <text x={46} y={y! + size * 0.35} fontSize={size} textAnchor="end" data-label={mm ? 'lift' : 'zero'}>{mm ? `${s.liftMm} mm` : '0'}</text>
    </g>)}
    <g data-follower="true" data-height={height.toFixed(3)}>
      <line x1={ROD_X} x2={ROD_X} y1={centreY - 70} y2={centreY} stroke="var(--coupler)" strokeWidth={8} />
      <circle cx={ROD_X} cy={centreY} r={MM * CAM.rollerMm} fill="var(--stage)" stroke="var(--coupler)" strokeWidth={2.5} data-roller="true" />
      <circle cx={ROD_X} cy={centreY} r={3.5} fill="var(--marker)" />
    </g>
    <circle cx={ROD_X} cy={CAM_Y} r={4} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2} />
    {/* A line fixed to the cam, from its turning centre to the point that was at the top at 0°. */}
    <line x1={ROD_X} y1={CAM_Y} x2={points[0]!.split(',')[0]} y2={points[0]!.split(',')[1]} stroke="var(--marker)" strokeWidth={3} data-pointer="true" />
    <text x={4} y={size} fontSize={size} data-label="note">chapter’s cam</text>
    <text x={STAGE_W - 4} y={size} fontSize={size} textAnchor="end" data-label="angle">{plain(thetaDeg, 1)}°</text>
  </g>;
}

export function FollowerStage({ s, thetaDeg, u }: { s: Settings; thetaDeg: number; u: number }) {
  const height = followerHeightMm(s, thetaDeg), y = FLOOR - (TRAVEL * height) / s.liftMm, size = 13 * u, turn = (thetaDeg * Math.PI) / 180;
  return <g data-stage="true">
    <g stroke="var(--ground)" strokeWidth={2}>
      {[-1, 1].map((side) => <g key={side}><line x1={ROD_X + side * 9} x2={ROD_X + side * 9} y1={24} y2={52} />
        {[24, 36, 48].map((yy) => <line key={yy} x1={ROD_X + side * 9} x2={ROD_X + side * 17} y1={yy} y2={yy + 8} />)}</g>)}
    </g>
    {[0, s.liftMm].map((mm) => <g key={mm}>
      <line x1={50} x2={ROD_X + 34} y1={FLOOR - (TRAVEL * mm) / s.liftMm} y2={FLOOR - (TRAVEL * mm) / s.liftMm} stroke="var(--muted)" strokeDasharray="4 4" />
      <text x={46} y={FLOOR - (TRAVEL * mm) / s.liftMm + size * 0.35} fontSize={size} textAnchor="end" data-label={mm ? 'lift' : 'zero'}>{mm ? `${s.liftMm} mm` : '0'}</text>
    </g>)}
    <g data-follower="true" data-height={height.toFixed(3)}>
      <line x1={ROD_X} x2={ROD_X} y1={y - 130} y2={y - 8} stroke="var(--coupler)" strokeWidth={8} />
      <path d={`M${ROD_X} ${y}L${ROD_X - 10} ${y - 14}H${ROD_X + 10}Z`} fill="var(--coupler)" />
      <circle cx={ROD_X} cy={y} r={3.5} fill="var(--marker)" />
    </g>
    <circle cx={ROD_X} cy={DIAL_Y} r={DIAL_R} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    <circle cx={ROD_X} cy={DIAL_Y} r={4} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2} />
    <line x1={ROD_X} y1={DIAL_Y} x2={ROD_X - DIAL_R * Math.sin(turn)} y2={DIAL_Y - DIAL_R * Math.cos(turn)} stroke="var(--marker)" strokeWidth={3} data-pointer="true" />
    <text x={ROD_X + DIAL_R + 8} y={DIAL_Y + size * 0.35} fontSize={size} data-label="angle">{plain(thetaDeg, 1)}°</text>
    {CAM_NOTE.split(': ').map((line, i) => <text key={line} x={STAGE_W / 2} y={STAGE_H - 6 - (1 - i) * 15 * u} fontSize={12 * u} textAnchor="middle" data-label="note">{line}{i ? '' : ':'}</text>)}
  </g>;
}

export function FollowerDrawing({ s, thetaDeg, testId, onPointer, cam = false }: { s: Settings; thetaDeg: number; testId?: string; onPointer?: React.SVGProps<SVGSVGElement>; cam?: boolean }) {
  const { svg, u } = useStageScale(STAGE_W), drawn = cam && showsCam(s);
  return <svg ref={svg} className="vel-stage c02-follower" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} role="img" aria-label={followerText(s, thetaDeg, drawn)} data-testid={testId} {...onPointer}>
    {drawn ? <CamUnder s={s} thetaDeg={thetaDeg} u={u} /> : <FollowerStage s={s} thetaDeg={thetaDeg} u={u} />}
  </svg>;
}
/** The point of the drawing that a hand turns the cam about, in stage units. */
export const turnCentre = (s: Settings): { readonly x: number; readonly y: number } => ({ x: ROD_X, y: showsCam(s) ? CAM_Y : DIAL_Y });
