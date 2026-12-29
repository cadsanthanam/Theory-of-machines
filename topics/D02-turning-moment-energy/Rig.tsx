// The engine rig of D02 seen from the side: cylinder, piston, rod and crank, beside its torque curve. Drawing only: the pose comes from view.ts
// (which reads it from the slider-crank model), and nothing here computes a result. Sizes meant for the screen are multiplied by `u`, the stage
// units per screen pixel, so labels and line widths keep their size on every screen.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { ENGINE_RIG, enginePose } from './view';

/** The stage in millimetres of the engine, y up: the crank circle on the left, the piston's travel on the right. Above and below the crank circle
    there is room for the name of the pin when the drawing is as narrow as a phone. */
const STAGE = { x: -58, y: -65, width: 272, height: 130 } as const;

export function EngineDrawing({ thetaDeg, label, testId }: { thetaDeg: number; label: string; testId?: string }) {
  const { svg, u } = useStageScale(STAGE.width);
  const pose = enginePose(thetaDeg), r = 1000 * ENGINE_RIG.crankRadiusM, l = 1000 * ENGINE_RIG.rodLengthM;
  const to = ([x, y]: Vec): Vec => [x, -y + 0];
  const O = to(pose.O), A = to(pose.A), B = to(pose.B);
  const hw = 0.38 * r, hh = 0.45 * r, from = l - r - hw - 6, end = r + l + hw + 5;
  const halo = { stroke: 'var(--stage)', strokeWidth: 3.5 * u, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  const name = (text: string, x: number, y: number) => <text x={x} y={y + 4.5 * u} fontSize={13 * u} textAnchor="middle" fill="var(--text)" {...halo}>{text}</text>;
  // The crank pin is named outward from the shaft.
  const out = Math.hypot(A[0], A[1]) || 1;
  return <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.width} ${STAGE.height}`} role="img" aria-label={label} data-testid={testId} data-crank-angle={thetaDeg}>
    <line x1={-r - 12} x2={end} y1={0} y2={0} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${8 * u} ${4 * u}`} />
    <circle cx={0} cy={0} r={r} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${5 * u}`} />
    {[hh + 2, -hh - 2].map((y) => <line key={y} x1={from} x2={end} y1={y} y2={y} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" />)}
    <rect x={B[0] - hw} y={-hh} width={2 * hw} height={2 * hh} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-piston="true" />
    <path d={`M${-8 * u} ${13 * u}L0 0L${8 * u} ${13 * u}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.3 * u} />
    <line x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} stroke="var(--moving)" strokeWidth={6 * u} strokeLinecap="round" data-crank="true" />
    <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="var(--ground)" strokeWidth={4 * u} strokeLinecap="round" data-rod="true" />
    {[O, A, B].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.5 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />)}
    {name('O', O[0] - 12 * u, O[1] + 14 * u)}
    {name('A', A[0] + (A[0] / out) * 13 * u - 4 * u, A[1] + (A[1] / out) * 13 * u - 4 * u)}
    {name('B', B[0], -hh - 14 * u)}
  </svg>;
}
