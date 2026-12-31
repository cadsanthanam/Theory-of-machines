// The four-bar rig shared by K01, K04 and K05 (any crank and frame length): frame, three links, pivots and joint names. No arrows and no handle target
// here; the activities add those. Positions come from the caller (the owner model through the topic's view.ts), in mm, y up; nothing is solved in this file.
import { halo } from './ArrowKit';
import type { Vec } from './arrows';

const toStage = (p: Vec): Vec => [p[0], -p[1]];

/** The offset of length d from point q to point p, pointing away from q (a label placed outside a shape). */
export const out = (p: Vec, q: Vec, d: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [(x / n) * d, (y / n) * d]; };

/** A joint name with a lowered number, for example O2. */
export const Name = ({ base, sub, x, y, fs, anchor = 'start' }: { base: string; sub?: string; x: number; y: number; fs: number; anchor?: 'start' | 'middle' | 'end' }) =>
  <text x={x} y={y} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor={anchor} {...halo(fs / 13)}>{base}{sub ? <tspan fontSize={fs * 0.75} dy={fs * 0.28}>{sub}</tspan> : null}</text>;

export type FourBarLinkId = 'crank' | 'rod' | 'rocker';

export interface FourBarRigProps {
  /** The crank pin A and the rocker end B in mm, y up, with the crank shaft O2 at the origin and the second pivot O4 on the x axis. */
  readonly pose: { A: Vec; B: Vec };
  /** Crank length (the radius of the dashed pin circle) and frame length O2 to O4, in mm. */
  readonly crankMm: number;
  readonly frameMm: number;
  /** Stage units per screen pixel. */
  readonly u: number;
  /** A link drawn in the accent colour, for a hint that names it. */
  readonly highlight?: FourBarLinkId | undefined;
  /** The crank pin is the handle: drawn with the accent ring. Otherwise it is a plain joint. */
  readonly handle?: boolean;
  /** Crank and crank pin only: no frame line, coupler, rocker or second pivot. */
  readonly crankOnly?: boolean;
}

export function FourBarRig({ pose, crankMm, frameMm, u, highlight, handle = false, crankOnly = false }: FourBarRigProps) {
  const fs = 13 * u, thick = 4, O: Vec = [0, 0], D: Vec = [frameMm, 0];
  const As = toStage(pose.A), Bs = toStage(pose.B), Os = toStage(O), Ds = toStage(D);
  const sup = (p: Vec) => <path d={`M${p[0] - 7} ${p[1] + 12}L${p[0]} ${p[1]}L${p[0] + 7} ${p[1] + 12}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.2} />;
  const hl = (id: FourBarLinkId) => highlight === id;
  return <g data-rig="true">
    <circle cx={0} cy={0} r={crankMm} fill="none" stroke="var(--grid)" strokeWidth={1.5} strokeDasharray="5 5" />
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
