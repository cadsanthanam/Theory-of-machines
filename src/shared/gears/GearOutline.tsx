// One gear in end view (Gears chapter plan, section 10.2). Display only: every length is in mm with y up and is passed in.
import { useMemo } from 'react';
import { halo } from '../kinematics/ArrowKit';
import type { Vec } from '../kinematics/arrows';
import { toothZero } from './toothOutline';

export interface GearCircles { readonly pitchMm?: number; readonly baseMm?: number; readonly tipMm?: number; readonly rootMm?: number }
export interface GearOutlineProps {
  /** Closed outline from gearOutline(): gear centre at the origin, tooth 0 on +x. */
  readonly outlineMm: readonly Vec[];
  readonly centreMm: Vec;
  /** Drawing angle, anticlockwise positive. */
  readonly angleRad: number;
  /** Stage units per screen pixel. */
  readonly u: number;
  readonly paintedTooth?: boolean;
  readonly highlight?: boolean;
  readonly circles?: GearCircles;
  readonly label?: string;
  /** Outer radius of a ring gear's body. With it the gear is drawn as a ring: solid from the outline out to this radius. */
  readonly rimMm?: number;
}

const CIRCLES = [['pitchMm', 'pitch', 'var(--accent)', '7 4'], ['baseMm', 'base', 'var(--marker)', '2 3'], ['tipMm', 'tip', 'var(--coupler)', undefined], ['rootMm', 'root', 'var(--output)', '9 3 2 3']] as const;
/** The line style of each circle, for a key beside the stage. */
export const CIRCLE_STYLES = CIRCLES.map(([, name, colour, dash]) => ({ name, colour, dash }));

const at = (p: Vec) => `${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`;

export function GearOutline({ outlineMm, centreMm, angleRad, u, paintedTooth = false, highlight = false, circles = {}, label, rimMm }: GearOutlineProps) {
  // The path is built once per outline; turning the gear only changes the transform.
  const paths = useMemo(() => {
    const body = 'M' + outlineMm.map(at).join('L') + 'Z', rim = rimMm ? `M${rimMm} 0A${rimMm} ${rimMm} 0 1 0 ${-rimMm} 0A${rimMm} ${rimMm} 0 1 0 ${rimMm} 0Z` : '';
    return { gear: rim + body, tooth: 'M' + toothZero(outlineMm).map(at).join('L') + 'Z' };
  }, [outlineMm, rimMm]);
  const [cx, cy] = [centreMm[0], -centreMm[1]];
  return <g data-gear={label ?? ''}>
    <g transform={`translate(${cx} ${cy}) rotate(${(-angleRad * 180) / Math.PI})`} data-angle={angleRad.toFixed(5)}>
      <path d={paths.gear} fillRule="evenodd" fill={highlight ? 'var(--accent-soft)' : 'var(--surface)'} stroke={highlight ? 'var(--accent)' : 'var(--text)'} strokeWidth={(highlight ? 2.5 : 1.4) * u} strokeLinejoin="round" />
      {paintedTooth ? <path d={paths.tooth} fill="var(--marker)" stroke="var(--marker)" strokeWidth={1.4 * u} data-painted="true" /> : null}
    </g>
    {CIRCLES.map(([key, name, colour, dash]) => circles[key] === undefined ? null
      : <circle key={key} data-circle={name} cx={cx} cy={cy} r={circles[key]} fill="none" stroke={colour} strokeWidth={1.8 * u} strokeDasharray={dash?.split(' ').map((d) => +d * u).join(' ')} />)}
    <path d={`M${cx - 5 * u} ${cy}H${cx + 5 * u}M${cx} ${cy - 5 * u}V${cy + 5 * u}`} stroke="var(--text)" strokeWidth={1.6 * u} />
    {label ? <text x={cx} y={cy - 12 * u} fontSize={13 * u} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(u)}>{label}</text> : null}
  </g>;
}
