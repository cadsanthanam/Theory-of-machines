// The drawing beside the motion diagram of C02: a follower in its guide with a height scale, and a dial that shows how far the cam has
// turned. The cam's shape belongs to a later topic, so no cam is drawn. Heights come from the model through view.ts; `u` is stage units per pixel.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CAM_NOTE, followerHeightMm, followerText, plain } from './view';
import type { Settings } from './view';

export const STAGE_W = 240, STAGE_H = 300;
const FLOOR = 170, TRAVEL = 100, ROD_X = 120, DIAL_Y = 232, DIAL_R = 34;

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

export function FollowerDrawing({ s, thetaDeg, testId, onPointer }: { s: Settings; thetaDeg: number; testId?: string; onPointer?: React.SVGProps<SVGSVGElement> }) {
  const { svg, u } = useStageScale(STAGE_W);
  return <svg ref={svg} className="vel-stage c02-follower" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} role="img" aria-label={followerText(s, thetaDeg)} data-testid={testId} {...onPointer}>
    <FollowerStage s={s} thetaDeg={thetaDeg} u={u} />
  </svg>;
}
/** Where the dial sits in the drawing, in stage units, for turning it by hand. */
export const DIAL = { x: ROD_X, y: DIAL_Y } as const;
