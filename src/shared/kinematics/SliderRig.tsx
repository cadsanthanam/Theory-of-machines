// The slider-crank rig shared by K02 and K06 (any crank and rod length): crank shaft support, crank, rod, slider block on its rail, joint names.
// No arrows and no handle target here; the activities add those. Positions come from the caller (M04 through view.ts).
import { halo } from './ArrowKit';
import type { Vec } from './arrows';

const toStage = (p: Vec): Vec => [p[0], -p[1]];


/** The offset of length d from point q to point p, pointing away from q (a label placed outside a shape). */
export const out = (p: Vec, q: Vec, d: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [(x / n) * d, (y / n) * d]; };

export type SliderLinkId = 'crank' | 'rod' | 'guide';

export const Name = ({ base, x, y, fs, anchor = 'start' }: { base: string; x: number; y: number; fs: number; anchor?: 'start' | 'middle' | 'end' }) =>
  <text x={x} y={y} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor={anchor} {...halo(fs / 13)}>{base}</text>;

export interface RigProps {
  readonly pose: { A: Vec; B: Vec };
  /** Crank and rod length in mm. */
  readonly rMm: number;
  readonly lMm: number;
  /** Stage units per screen pixel. */
  readonly u: number;
  /** A part drawn in the accent colour, for a hint that names it. */
  readonly highlight?: SliderLinkId | undefined;
  /** The crank pin is the handle (activities 1 and 2): drawn with the accent ring. */
  readonly handle?: boolean;
}

export function SliderRig({ pose, rMm: R_MM, lMm: L_MM, u, highlight, handle = false }: RigProps) {
  const fs = 13 * u, thick = 4, O: Vec = [0, 0], As = toStage(pose.A), Bs = toStage(pose.B), Os = toStage(O);
  const hl = (id: SliderLinkId) => highlight === id, x0 = R_MM + (L_MM - R_MM) - 18, x1 = R_MM + L_MM + 22; // the rail spans the stroke plus the block
  const sup = (p: Vec) => <path d={`M${p[0] - 7} ${p[1] + 12}L${p[0]} ${p[1]}L${p[0] + 7} ${p[1] + 12}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.2} />;
  return <g data-rig="true">
    <circle cx={0} cy={0} r={R_MM} fill="none" stroke="var(--grid)" strokeWidth={1.5} strokeDasharray="5 5" />
    {/* the rail: two lines each side of the stroke line, and the stroke line itself, dashed, through O */}
    <line x1={x0} y1={-14} x2={x1} y2={-14} stroke={hl('guide') ? 'var(--accent)' : 'var(--ground)'} strokeWidth={hl('guide') ? 5 : 3} data-link="guide" data-hint={hl('guide') ? 'on' : undefined} />
    <line x1={x0} y1={14} x2={x1} y2={14} stroke={hl('guide') ? 'var(--accent)' : 'var(--ground)'} strokeWidth={hl('guide') ? 5 : 3} />
    <line x1={-30} y1={0} x2={x1} y2={0} stroke="var(--grid)" strokeWidth={1} strokeDasharray="3 4" />
    <rect x={Bs[0] - 15} y={Bs[1] - 9} width={30} height={18} rx={3} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} data-testid="k02-slider" />
    {sup(Os)}
    <line x1={Os[0]} y1={Os[1]} x2={As[0]} y2={As[1]} stroke={hl('crank') ? 'var(--accent)' : 'var(--text)'} strokeWidth={thick + 1 + (hl('crank') ? 2 : 0)} strokeLinecap="round" data-link="crank" data-hint={hl('crank') ? 'on' : undefined} />
    <line x1={As[0]} y1={As[1]} x2={Bs[0]} y2={Bs[1]} stroke={hl('rod') ? 'var(--accent)' : 'var(--ground)'} strokeWidth={thick + (hl('rod') ? 3 : 0)} strokeLinecap="round" data-link="rod" data-hint={hl('rod') ? 'on' : undefined} />
    {[Os, Bs].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
    {handle ? <circle cx={As[0]} cy={As[1]} r={5.5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={3} data-testid="vel-handle-dot" /> : <circle cx={As[0]} cy={As[1]} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />}
    <Name base="O" x={Os[0] - 20} y={Os[1] + 22} fs={fs} />
    <Name base="A" x={As[0] + out(As, Os, 18 * u)[0]} y={As[1] + out(As, Os, 18 * u)[1] + 4 * u} fs={fs} anchor="middle" />
    <Name base="B" x={Bs[0]} y={Bs[1] - 22} fs={fs} anchor="middle" />
  </g>;
}
