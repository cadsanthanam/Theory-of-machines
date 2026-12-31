// The shaper drive shared by K03 and K07, drawn flat: lever pivot O, crank centre C, crank with its block, the slotted lever, the rod and the ram on its rail.
// No arrows and no handle target here; the activities add those. Positions and sizes come from the caller (the owner model through the topic), in mm, y up,
// with the lever pivot O at the origin and the crank centre C straight above it; the stage is in mm, y down. Nothing is solved in this file.
import { halo } from './ArrowKit';
import type { Vec } from './arrows';

const toStage = (p: Vec): Vec => [p[0], -p[1]];
const fine = (p: Vec, q: Vec, d: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [(x / n) * d, (y / n) * d]; };
const Name = ({ base, x, y, fs, anchor = 'middle' }: { base: string; x: number; y: number; fs: number; anchor?: 'start' | 'middle' | 'end' }) =>
  <text x={x} y={y} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor={anchor} {...halo(fs / 13)}>{base}</text>;
const support = (p: Vec) => <path d={`M${p[0] - 8} ${p[1] + 13}L${p[0]} ${p[1]}L${p[0] + 8} ${p[1] + 13}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={1.2} />;

export interface ShaperRigProps {
  /** Crank pin B, rod pin P and ram pin R in mm, y up, from the lever pivot O; e is the unit vector from O to B (along the slot), y up. */
  readonly pose: { B: Vec; P: Vec; R: Vec; e: Vec };
  /** Height of the crank centre C above O, crank length, and lever length O to P (also the height of the ram's line above O), in mm. */
  readonly dMm: number;
  readonly rMm: number;
  readonly LMm: number;
  /** The two ends of the ram's rail along x, in mm. */
  readonly railMm: readonly [number, number];
  /** Stage units per screen pixel. */
  readonly u: number;
  /** The crank pin is the handle: drawn with the accent ring. */
  readonly handle?: boolean;
}

export function ShaperRig({ pose, dMm, rMm, LMm, railMm, u, handle = false }: ShaperRigProps) {
  const fs = 13 * u, O: Vec = [0, 0], C: Vec = [0, -dMm], B = toStage(pose.B), P = toStage(pose.P), R = toStage(pose.R), e = pose.e;
  const rho = Math.hypot(B[0], B[1]), tipLen = Math.max(rho, LMm) + 28, tip: Vec = [e[0] * tipLen, -e[1] * tipLen], slotFrom: Vec = [e[0] * 60, -e[1] * 60], slotTo: Vec = [e[0] * (tipLen - 14), -e[1] * (tipLen - 14)];
  const railY = -LMm, rail0 = railMm[0], rail1 = railMm[1];
  return <g data-rig="true">
    <circle cx={C[0]} cy={C[1]} r={rMm} fill="none" stroke="var(--grid)" strokeWidth={1.5} strokeDasharray="5 5" />
    {/* the ram rail, and the ram block on it */}
    <line x1={rail0} y1={railY - 15} x2={rail1} y2={railY - 15} stroke="var(--ground)" strokeWidth={3} /><line x1={rail0} y1={railY + 15} x2={rail1} y2={railY + 15} stroke="var(--ground)" strokeWidth={3} />
    <rect x={R[0] - 22} y={R[1] - 10} width={44} height={20} rx={3} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} data-testid="k03-ram" />
    {support(O)}{support(C)}
    {/* the slotted lever: a bar from O along the slot, with the slot as a light line inside it */}
    <line x1={O[0]} y1={O[1]} x2={tip[0]} y2={tip[1]} stroke="var(--ground)" strokeWidth={11} strokeLinecap="round" data-link="lever" />
    <line x1={slotFrom[0]} y1={slotFrom[1]} x2={slotTo[0]} y2={slotTo[1]} stroke="var(--stage)" strokeWidth={4} strokeLinecap="round" />
    <line x1={P[0]} y1={P[1]} x2={R[0]} y2={R[1]} stroke="var(--ground)" strokeWidth={4} strokeLinecap="round" data-link="rod" />
    <line x1={C[0]} y1={C[1]} x2={B[0]} y2={B[1]} stroke="var(--text)" strokeWidth={5} strokeLinecap="round" data-link="crank" />
    <rect x={B[0] - 7} y={B[1] - 7} width={14} height={14} rx={2} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} transform={`rotate(${Math.atan2(B[1], B[0]) * 180 / Math.PI} ${B[0]} ${B[1]})`} />
    {[O, C, P, R].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />)}
    {handle ? <circle cx={B[0]} cy={B[1]} r={5.5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={3} data-testid="vel-handle-dot" /> : null}
    <Name base="O" x={O[0] - 18} y={O[1] + 24} fs={fs} /><Name base="C" x={C[0] - 26} y={C[1] + 4 * u} fs={fs} />
    <Name base="B" x={B[0] + fine(B, C, 18 * u)[0]} y={B[1] + fine(B, C, 18 * u)[1] + 4 * u} fs={fs} />
    {/* the rod pin can sit close to the crank centre when the lever is upright: put its name below, on the side the lever does not run to */}
    <Name base="P" x={P[0] + (e[0] >= 0 ? 14 : -14) * u} y={P[1] + 18 * u} fs={fs} />
    <Name base="R" x={R[0]} y={R[1] - 24} fs={fs} />
  </g>;
}
