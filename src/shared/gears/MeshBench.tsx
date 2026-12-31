// Two gears in mesh, in end view: the 2D rig shared by G01 to G04 (Gears chapter plan, section 10.2). Display only.
// Every position is passed in, in mm with y up. Nothing is solved here: no speed, no contact point, no pitch point.
import type { ReactNode } from 'react';
import type { Vec } from '../kinematics/arrows';
import { GearOutline } from './GearOutline';
import { pitchBadgeMm } from './benchLabels';

export interface BenchGear {
  readonly outlineMm: readonly Vec[];
  readonly centreMm: Vec;
  readonly angleRad: number;
  readonly pitchMm: number;
  readonly baseMm: number;
  readonly tipMm: number;
  readonly rootMm: number;
  /** Outer radius of the body when this gear is a ring. */
  readonly rimMm?: number;
  readonly paintedTooth?: boolean;
  readonly highlight?: boolean;
  readonly label?: string;
}
export interface BenchShow { readonly pitchCircles: boolean; readonly baseCircles: boolean; readonly tipCircles: boolean; readonly rootCircles: boolean; readonly pitchPoint: boolean; readonly lineOfAction: boolean }
export interface LineOfAction { readonly n1Mm: Vec; readonly n2Mm: Vec; readonly firstContactMm?: Vec; readonly lastContactMm?: Vec }
export interface MeshBenchProps {
  readonly gear1: BenchGear;
  readonly gear2: BenchGear;
  /** Stage units per screen pixel. */
  readonly u: number;
  readonly show: BenchShow;
  /** Where the pitch point is. It is drawn only when `show.pitchPoint` is true and this is given. */
  readonly pitchPointMm?: Vec;
  readonly lineOfAction?: LineOfAction;
  readonly contactPointsMm?: readonly Vec[];
  readonly children?: ReactNode;
}

const line = (a: Vec, b: Vec) => ({ x1: a[0], y1: -a[1], x2: b[0], y2: -b[1] });

export function MeshBench({ gear1, gear2, u, show, pitchPointMm, lineOfAction, contactPointsMm = [], children }: MeshBenchProps) {
  const gear = (g: BenchGear) => <GearOutline outlineMm={g.outlineMm} centreMm={g.centreMm} angleRad={g.angleRad} u={u}
    {...(g.paintedTooth ? { paintedTooth: true } : {})} {...(g.highlight ? { highlight: true } : {})} {...(g.label ? { label: g.label } : {})} {...(g.rimMm ? { rimMm: g.rimMm } : {})}
    circles={{ ...(show.pitchCircles ? { pitchMm: g.pitchMm } : {}), ...(show.baseCircles ? { baseMm: g.baseMm } : {}), ...(show.tipCircles ? { tipMm: g.tipMm } : {}), ...(show.rootCircles ? { rootMm: g.rootMm } : {}) }} />;
  // The badge moves off P's upper side only where it would stand on something. A line joins it to P when it is further away.
  const badge = show.pitchPoint && pitchPointMm ? pitchBadgeMm({ gear1, gear2, u, pitchPointMm, lineOfAction: show.lineOfAction ? lineOfAction : undefined }) : null;
  return <g data-rig="mesh">
    {gear(gear2)}{gear(gear1)}
    <line {...line(gear1.centreMm, gear2.centreMm)} stroke="var(--ground)" strokeWidth={1.2 * u} strokeDasharray={`${10 * u} ${3 * u} ${2 * u} ${3 * u}`} data-line="centres" />
    {show.lineOfAction && lineOfAction ? <g data-line="action">
      <line {...line(lineOfAction.n1Mm, lineOfAction.n2Mm)} stroke="var(--coupler)" strokeWidth={1.4 * u} />
      {lineOfAction.firstContactMm && lineOfAction.lastContactMm ? <line {...line(lineOfAction.firstContactMm, lineOfAction.lastContactMm)} stroke="var(--coupler)" strokeWidth={4.5 * u} data-line="contact" /> : null}
    </g> : null}
    {contactPointsMm.map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r={4.5 * u} fill="var(--marker)" stroke="var(--surface)" strokeWidth={1.2 * u} data-contact={i} />)}
    {badge && pitchPointMm ? <g data-pitch-point="true">
      {Math.hypot(badge[0] - pitchPointMm[0], badge[1] - pitchPointMm[1]) > 20 * u ? <line {...line(pitchPointMm, badge)} stroke="var(--accent)" strokeWidth={1.4 * u} data-leader="P" /> : null}
      <circle cx={pitchPointMm[0]} cy={-pitchPointMm[1]} r={4.5 * u} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.4 * u} />
      <circle cx={badge[0]} cy={-badge[1]} r={9 * u} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.4 * u} />
      <text x={badge[0]} y={-badge[1] + 4.5 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle" style={{ fill: 'var(--on-accent)' }}>P</text>
    </g> : null}
    {children}
  </g>;
}
