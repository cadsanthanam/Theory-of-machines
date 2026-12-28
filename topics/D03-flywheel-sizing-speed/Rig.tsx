// The two drawings of D03: the turning flywheel beside the plots, and a rim-type flywheel with its section. Drawing only: the pose comes from
// view.ts and the rim's sizes from the model, and nothing here computes a result. Sizes meant for the screen are multiplied by `u`, the stage
// units per screen pixel, so labels and line widths keep their size on every screen.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { flywheelPose } from './view';

const WHEEL = 200, C = WHEEL / 2, R = 76;

/** A disc with a mark turned counter-clockwise to the crank angle. Its size is the same for every inertia, which is printed instead. */
export function FlywheelDrawing({ thetaDeg, inertiaText, label, testId }: { thetaDeg: number; inertiaText: string; label: string; testId?: string }) {
  const { svg, u } = useStageScale(WHEEL);
  const { mark: [mx, my] } = flywheelPose(thetaDeg);
  const at = (share: number) => [C + share * R * mx, C - share * R * my] as const;
  const [ex, ey] = at(0.86), [dx, dy] = at(0.68);
  // The arrow of the sense of turning, over the top of the disc.
  const arc = (deg: number) => [C + (R + 10) * Math.cos((deg * Math.PI) / 180), C - (R + 10) * Math.sin((deg * Math.PI) / 180)] as const;
  const [from, to] = [arc(55), arc(125)];
  return <svg ref={svg} className="vel-stage d03-wheel" viewBox={`0 0 ${WHEEL} ${WHEEL + 24}`} role="img" aria-label={label} data-testid={testId} data-crank-angle={thetaDeg}>
    <circle cx={C} cy={C} r={R} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} />
    <circle cx={C} cy={C} r={R * 0.8} fill="none" stroke="var(--moving)" strokeWidth={u} />
    <line x1={C} y1={C} x2={ex} y2={ey} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" data-spoke="true" />
    <circle cx={dx} cy={dy} r={7 * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5 * u} data-mark-dot="true" />
    <circle cx={C} cy={C} r={6 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
    <path d={`M${from[0]} ${from[1]}A${R + 10} ${R + 10} 0 0 0 ${to[0]} ${to[1]}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    <path d={`M${to[0] - 1.5 * u} ${to[1] - 6 * u}L${to[0] - 3 * u} ${to[1] + 3 * u}L${to[0] + 6 * u} ${to[1]}Z`} fill="var(--muted)" />
    <text x={C} y={WHEEL + 14} fontSize={14 * u} textAnchor="middle" fill="var(--text)">{inertiaText}</text>
  </svg>;
}

const STAGE = { width: 320, height: 190 } as const;

export interface RimSizes { readonly meanRadiusText: string; readonly thicknessM: number; readonly widthM: number; readonly meanRadiusM: number; readonly thicknessText: string; readonly widthText: string }

/** A wheel seen from the side, its rim of the model's thickness to scale, and the rim's section drawn larger with its two sizes. */
export function RimDrawing({ rim, label }: { rim: RimSizes; label: string }) {
  const { svg, u } = useStageScale(STAGE.width);
  const cx = 78, cy = 96, mean = 62, half = (mean * rim.thicknessM) / rim.meanRadiusM / 2;
  // The section: thickness upright (along the radius), width across. Its own scale, larger than the wheel's.
  const h = 44, w = (h * rim.widthM) / rim.thicknessM, sx = 236 - w / 2, sy = 72;
  const halo = { stroke: 'var(--stage)', strokeWidth: 3.5 * u, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  const word = (text: string, x: number, y: number, anchor: 'start' | 'middle' | 'end' = 'middle') =>
    <text x={x} y={y + 4.5 * u} fontSize={13 * u} textAnchor={anchor} fill="var(--text)" {...halo}>{text}</text>;
  const dim = { stroke: 'var(--muted)', strokeWidth: 1.2 * u };
  const tick = 5 * u;
  return <svg ref={svg} className="vel-stage d03-rim" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label={label}>
    <circle cx={cx} cy={cy} r={mean} fill="none" stroke="var(--accent-soft)" strokeWidth={2 * half} />
    {[mean - half, mean + half].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="var(--moving)" strokeWidth={1.5 * u} />)}
    {[90, 150, 210, 270, 330, 30].map((deg) => <line key={deg} x1={cx} y1={cy} x2={cx + (mean - half) * Math.cos((deg * Math.PI) / 180)} y2={cy - (mean - half) * Math.sin((deg * Math.PI) / 180)} stroke="var(--ground)" strokeWidth={3 * u} />)}
    <circle cx={cx} cy={cy} r={mean} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${4 * u} ${3 * u}`} />
    <line x1={cx} y1={cy} x2={cx + mean * Math.cos(Math.PI / 4)} y2={cy - mean * Math.sin(Math.PI / 4)} stroke="var(--marker)" strokeWidth={2 * u} data-radius="true" />
    <circle cx={cx} cy={cy} r={4 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
    {word(rim.meanRadiusText, cx, cy + mean + 20)}
    {word('Section of the rim', 236, 18)}
    <rect x={sx} y={sy} width={w} height={h} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-section="true" />
    <line x1={sx - 10} x2={sx - 10} y1={sy} y2={sy + h} {...dim} />
    {[sy, sy + h].map((y) => <line key={y} x1={sx - 10 - tick} x2={sx - 10 + tick} y1={y} y2={y} {...dim} />)}
    <line x1={sx} x2={sx + w} y1={sy + h + 12} y2={sy + h + 12} {...dim} />
    {[sx, sx + w].map((x) => <line key={x} x1={x} x2={x} y1={sy + h + 12 - tick} y2={sy + h + 12 + tick} {...dim} />)}
    {word('thickness', 236, sy - 34)}
    {word(rim.thicknessText, 236, sy - 14)}
    {word('width', 236, sy + h + 30)}
    {word(rim.widthText, 236, sy + h + 49)}
  </svg>;
}
