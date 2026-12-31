// Tooth outlines for the Gears topics (Gears chapter plan, section 10.2). Display only: plain geometry in millimetres, y up.
// No speed, ratio, contact point or status is found here, and no topic is imported. The radii come from a topic's model through its view.ts.
import type { Vec } from '../kinematics/arrows';

export type Mesh = 'external' | 'internal';

/** Polar angle of the involute of a base circle at radius r: the angle turned since the curve left the base circle. */
const involuteAngle = (base: number, r: number): number => {
  const roll = Math.sqrt(Math.max(0, (r / base) ** 2 - 1));
  return roll - Math.atan(roll);
};

/**
 * Points of the involute of a base circle between two radii, in order from the first radius to the second.
 * The curve leaves the base circle at angle 0 and unwinds anticlockwise.
 */
export function flankPoints(baseRadiusMm: number, fromRadiusMm: number, toRadiusMm: number, count: number): Vec[] {
  if (!(baseRadiusMm > 0) || !(fromRadiusMm >= baseRadiusMm) || !(toRadiusMm >= fromRadiusMm) || !Number.isInteger(count) || count < 2)
    throw new Error('flankPoints needs base radius > 0, base <= from <= to and at least two points');
  const roll = (r: number) => Math.sqrt(Math.max(0, (r / baseRadiusMm) ** 2 - 1)), t0 = roll(fromRadiusMm), t1 = roll(toRadiusMm);
  return Array.from({ length: count }, (_, i): Vec => {
    const t = t0 + ((t1 - t0) * i) / (count - 1); // equal steps of the unwinding angle: points crowd together where the curve bends most
    return [baseRadiusMm * (Math.cos(t) + t * Math.sin(t)), baseRadiusMm * (Math.sin(t) - t * Math.cos(t))];
  });
}

export interface OutlineSpec {
  readonly teeth: number;
  readonly baseRadiusMm: number;
  readonly pitchRadiusMm: number;
  readonly tipRadiusMm: number;
  readonly rootRadiusMm: number;
  /** A ring gear: the teeth point inward, so the tip radius is the smaller one. */
  readonly ring?: boolean;
  readonly pointsPerFlank?: number;
}

const polar = (r: number, a: number): Vec => [r * Math.cos(a), r * Math.sin(a)];
const turned = (p: Vec, a: number): Vec => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

/**
 * One closed outline (the last point is not repeated), anticlockwise, gear centre at the origin, centre line of tooth 0 on +x.
 * Tooth thickness on the pitch circle is half the circular pitch, so there is no backlash.
 * Between the base circle and a root (or a ring's tip) inside it the flank is a straight radial line. That part is a sketch, not an involute.
 * A tooth whose flanks would cross before the tip circle stops at the point where they meet.
 */
export function gearOutline({ teeth, baseRadiusMm: base, pitchRadiusMm: pitch, tipRadiusMm: tip, rootRadiusMm: root, ring = false, pointsPerFlank = 8 }: OutlineSpec): Vec[] {
  const inner = ring ? tip : root, outer = ring ? root : tip;
  if (!Number.isInteger(teeth) || teeth < 3 || !(inner > 0) || !(inner < pitch) || !(pitch < outer) || !(base > 0) || !(base <= pitch))
    throw new Error('gearOutline needs whole teeth, a base circle inside the pitch circle, and a pitch circle between root and tip');
  // The solid between two flanks at angles -half and +half: a tooth of an external gear, a space of a ring. It narrows outward.
  const step = (2 * Math.PI) / teeth, halfAtBase = step / 4 + involuteAngle(base, pitch);
  const half = (r: number) => halfAtBase - involuteAngle(base, Math.max(r, base));
  let end = outer;
  if (half(outer) < 0) {
    let lo = pitch, hi = outer; // the flanks cross between these radii
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (half(mid) > 0) lo = mid; else hi = mid; }
    end = lo;
  }
  const flank: Vec[] = flankPoints(base, Math.max(inner, base), end, pointsPerFlank).map((p) => turned(p, -halfAtBase));
  if (inner < base) flank.unshift(polar(inner, -halfAtBase));
  const crest = [0.5, 0, -0.5].map((k) => polar(end, -half(end) * k)), other = flank.map(([x, y]): Vec => [x, -y]).reverse();
  const gap = step / 2 - half(inner), floor = [0.5, 1, 1.5].map((k) => polar(inner, half(inner) + gap * k));
  // The list starts at the root of tooth 0. A ring's tooth lies between two spaces: down one flank, across its tip, up the next flank.
  const one = ring ? [...other, ...floor, ...[...flank, ...crest].map((p) => turned(p, step))] : [...flank, ...crest, ...other, ...floor], first = ring ? -step / 2 : 0;
  return Array.from({ length: teeth }, (_, k) => one.map((p) => turned(p, first + k * step))).flat();
}

/** The points of tooth 0 in an outline from gearOutline(), root to root: from the first point to its mirror image in the centre line. */
export function toothZero(outline: readonly Vec[]): Vec[] {
  const [x, y] = outline[0] ?? [0, 0], end = outline.findIndex((p, i) => i > 0 && Math.hypot(p[0] - x, p[1] + y) < 1e-6 * Math.hypot(x, y));
  return outline.slice(0, end + 1);
}

/**
 * The angle at which to draw gear 2 so that its teeth sit in the spaces of gear 1 at the standard centre distance.
 * Gear 1 is at the origin and the pitch point is on +x: an external gear 2 is centred on +x, a ring on -x.
 * A drawing aid only. The speed of gear 2 always comes from the model.
 */
export function drivenDrawAngleRad(driverAngleRad: number, z1: number, z2: number, mesh: Mesh): number {
  return mesh === 'external' ? Math.PI - Math.PI / z2 - (driverAngleRad * z1) / z2 : Math.PI / z2 + (driverAngleRad * z1) / z2;
}
