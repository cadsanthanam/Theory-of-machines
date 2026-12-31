// Any number of gears in end view: the stage of the topics with trains of gears (G05, G06). MeshBench stays the rig for one pair.
// Display only: every position is passed in, in mm with y up, and nothing is solved here.
import type { ReactNode } from 'react';
import type { Vec } from '../kinematics/arrows';
import { GearOutline } from './GearOutline';

export interface StageGear {
  readonly id: string;
  /** Closed outline from gearOutline(): gear centre at the origin, tooth 0 on +x. */
  readonly outlineMm: readonly Vec[];
  readonly centreMm: Vec;
  /** Drawing angle, anticlockwise positive. */
  readonly angleRad: number;
  readonly pitchMm: number;
  /** Outer radius of the body when this gear is a ring. */
  readonly rimMm?: number;
  readonly paintedTooth?: boolean;
  readonly highlight?: boolean;
}
export interface GearStageProps {
  /** From the back of the picture to the front. A gear hides what is behind it. */
  readonly gears: readonly StageGear[];
  /** Stage units per screen pixel. */
  readonly u: number;
  /** Drawn on top of every gear, so that a gear behind another one can still be seen. */
  readonly pitchCircles?: boolean;
  /** A topic's own marks, on top of everything. */
  readonly children?: ReactNode;
}
export function GearStage({ gears, u, pitchCircles = false, children }: GearStageProps) {
  return <g data-rig="train">
    {gears.map((g) => <GearOutline key={g.id} outlineMm={g.outlineMm} centreMm={g.centreMm} angleRad={g.angleRad} u={u}
      {...(g.rimMm === undefined ? {} : { rimMm: g.rimMm })} {...(g.paintedTooth ? { paintedTooth: true } : {})} {...(g.highlight ? { highlight: true } : {})} />)}
    {pitchCircles ? gears.map((g) => <circle key={g.id} data-circle="pitch" data-of={g.id} cx={g.centreMm[0]} cy={-g.centreMm[1]} r={g.pitchMm} fill="none" stroke="var(--accent)" strokeWidth={1.5 * u} strokeDasharray={`${7 * u} ${4 * u}`} />) : null}
    {children}
  </g>;
}

/** A short name in a disc, for a shaft or a member. */
export function StageBadge({ atMm, text, u }: { readonly atMm: Vec; readonly text: string; readonly u: number }) {
  const h = 10 * u, w = Math.max(h, (text.length * 4 + 5) * u);
  return <g data-badge={text}>
    <rect x={atMm[0] - w} y={-atMm[1] - h} width={2 * w} height={2 * h} rx={h} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.4 * u} />
    <text x={atMm[0]} y={-atMm[1] + 4.6 * u} fontSize={13 * u} fontWeight={700} textAnchor="middle" style={{ fill: 'var(--on-accent)' }}>{text}</text>
  </g>;
}
