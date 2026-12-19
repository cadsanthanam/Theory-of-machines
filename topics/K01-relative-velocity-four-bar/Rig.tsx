// The four-bar rig of K01 as drawn in every activity: frame, three links, pivots and joint names. No arrows and no handle target here;
// the activities add those. Positions come from the caller (M03 through view.ts); nothing is solved in this file.
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { FRAME_MM, PRESET, toStage } from './view';

/** The offset of length d from point q to point p, pointing away from q (a label placed outside a shape). */
export const out = (p: Vec, q: Vec, d: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [(x / n) * d, (y / n) * d]; };

/** A joint name with a lowered number, for example O2. */
export const Name = ({ base, sub, x, y, fs, anchor = 'start' }: { base: string; sub?: string; x: number; y: number; fs: number; anchor?: 'start' | 'middle' | 'end' }) =>
  <text x={x} y={y} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor={anchor} {...halo(fs / 13)}>{base}{sub ? <tspan fontSize={fs * 0.75} dy={fs * 0.28}>{sub}</tspan> : null}</text>;

export type LinkId = 'crank' | 'rod' | 'rocker';

export interface RigProps {
  readonly pose: { A: Vec; B: Vec };
  /** Stage units per screen pixel. */
  readonly u: number;
  /** A link drawn in the accent colour, for a hint that names it. */
  readonly highlight?: LinkId | undefined;
  /** The crank pin is the handle (activities 1 and 2): drawn with the accent ring. Otherwise it is a plain joint. */
  readonly handle?: boolean;
  /** Crank and crank pin only (K05 activity 1): no frame line, coupler, rocker or second pivot. */
  readonly crankOnly?: boolean;
}

export function Rig({ pose, u, highlight, handle = false, crankOnly = false }: RigProps) {
  const fs = 13 * u, thick = 4, O: Vec = [0, 0], D: Vec = [FRAME_MM, 0];
  const As = toStage(pose.A), Bs = toStage(pose.B), Os = toStage(O), Ds = toStage(D);
  const sup = (p: Vec) => <path d={`M${p[0] - 7} ${p[1] + 12}L${p[0]} ${p[1]}L${p[0] + 7} ${p[1] + 12}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.2} />;
  const hl = (id: LinkId) => highlight === id;
  return <g data-rig="true">
    <circle cx={0} cy={0} r={PRESET[0]} fill="none" stroke="var(--grid)" strokeWidth={1.5} strokeDasharray="5 5" />
    {crankOnly ? null : <line x1={Os[0]} y1={Os[1]} x2={Ds[0]} y2={Ds[1]} stroke="var(--ground)" strokeWidth={thick} strokeLinecap="round" />}
    {sup(Os)}{crankOnly ? null : sup(Ds)}
    <line x1={Os[0]} y1={Os[1]} x2={As[0]} y2={As[1]} stroke={hl('crank') ? 'var(--accent)' : 'var(--text)'} strokeWidth={thick + 1 + (hl('crank') ? 2 : 0)} strokeLinecap="round" data-link="crank" data-hint={hl('crank') ? 'on' : undefined} />
    {crankOnly ? null : <>
    <line x1={As[0]} y1={As[1]} x2={Bs[0]} y2={Bs[1]} stroke={hl('rod') ? 'var(--accent)' : 'var(--ground)'} strokeWidth={thick + (hl('rod') ? 3 : 0)} strokeLinecap="round" data-link="rod" data-hint={hl('rod') ? 'on' : undefined} />
    <line x1={Ds[0]} y1={Ds[1]} x2={Bs[0]} y2={Bs[1]} stroke={hl('rocker') ? 'var(--accent)' : 'var(--ground)'} strokeWidth={thick + (hl('rocker') ? 3 : 0)} strokeLinecap="round" data-link="rocker" data-hint={hl('rocker') ? 'on' : undefined} /></>}
    {(crankOnly ? [Os] : [Os, Ds, Bs]).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
    {handle ? <circle cx={As[0]} cy={As[1]} r={5.5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={3} data-testid="vel-handle-dot" /> : <circle cx={As[0]} cy={As[1]} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />}
    <Name base="O" sub="2" x={Os[0] - 22} y={Os[1] + 22} fs={fs} />{crankOnly ? null : <Name base="O" sub="4" x={Ds[0] + 8} y={Ds[1] + 22} fs={fs} />}
    <Name base="A" x={As[0] + out(As, Os, 20 * u)[0]} y={As[1] + out(As, Os, 20 * u)[1] + 4 * u} fs={fs} anchor="middle" />{crankOnly ? null : <Name base="B" x={Bs[0] + 9} y={Bs[1] - 9} fs={fs} />}
  </g>;
}
