// A curved arrow round a shaft that shows which way a gear turns. Display only: the caller gives the sign of the model's angular speed.
import type { Vec } from '../kinematics/arrows';

export interface TurnArrowProps {
  readonly centreMm: Vec;
  readonly radiusMm: number;
  /** +1 anticlockwise, -1 clockwise, 0 at rest (nothing is drawn). */
  readonly sense: number;
  /** Stage units per screen pixel. */
  readonly u: number;
  /** Where the middle of the arrow sits, anticlockwise from +x. Straight down when omitted. */
  readonly middleRad?: number;
  readonly colour?: string;
}
export function TurnArrow({ centreMm, radiusMm, sense, u, middleRad = -Math.PI / 2, colour = 'var(--moving)' }: TurnArrowProps) {
  const s = Math.sign(sense);
  if (!s) return null;
  const on = (a: number, r = radiusMm): Vec => [centreMm[0] + r * Math.cos(a), -centreMm[1] - r * Math.sin(a)];
  const half = 0.7, from = on(middleRad - s * half), end = middleRad + s * half, to = on(end), head = Math.min(12 * u, radiusMm * 0.6), t = end + s * (head / radiusMm);
  const p = (a: number, r: number) => on(a, r).join(' ');
  return <g data-turn={s > 0 ? 'anticlockwise' : 'clockwise'} aria-hidden="true">
    <path d={`M${from.join(' ')}A${radiusMm} ${radiusMm} 0 0 ${s > 0 ? 0 : 1} ${to.join(' ')}`} fill="none" stroke={colour} strokeWidth={3 * u} />
    <path d={`M${p(t, radiusMm)}L${p(end, radiusMm + head * 0.5)}L${p(end, radiusMm - head * 0.5)}Z`} fill={colour} />
  </g>;
}
