// Where the letter P and the names of a small gear go in the drawing of two gears. Display only: it reads positions that are already known.
// Nothing here reads where the gears or the contact point are at this instant, so no label moves while the gears turn.
import type { Vec } from '../kinematics/arrows';

/** A gear as this file needs it, in mm with y up. */
export interface PlacedGear { readonly centreMm: Vec; readonly tipMm: number; readonly rootMm: number; /** Outer radius of a ring. */ readonly rimMm?: number }
export interface BadgeInput {
  readonly gear1: PlacedGear;
  readonly gear2: PlacedGear;
  /** Stage units per screen pixel. */
  readonly u: number;
  readonly pitchPointMm: Vec;
  /** Only when it is drawn. */
  readonly lineOfAction?: { readonly n1Mm: Vec; readonly n2Mm: Vec; readonly firstContactMm?: Vec; readonly lastContactMm?: Vec } | undefined;
}
// All lengths below are screen pixels.
/** Radius of the badge with its edge. */
export const BADGE_PX = 9.7;
/** Radius of the largest contact mark: a dot with a ring round it. */
export const CONTACT_PX = 10.2;
/** A gear whose tip circle is no larger than this is hidden by a word written on it. */
const SMALL_PX = 37;
/** The badge may stand inside the body of a gear only when the body is at least this large. */
const BODY_PX = 100;
const NEAR = 18, FAR = 46;

export const isSmall = (g: PlacedGear, u: number): boolean => g.rimMm === undefined && g.tipMm / u <= SMALL_PX;

/** Distance from a point to the straight piece between two points. */
export function distanceToSegment([x, y]: Vec, [ax, ay]: Vec, [bx, by]: Vec): number {
  const dx = bx - ax, dy = by - ay, size = dx * dx + dy * dy, t = size ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / size)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Every place for the badge, to the right of P and up from P: the nearest first, and of the equally near ones the one closest to straight above. */
const SPOTS: readonly Vec[] = Array.from({ length: (FAR - NEAR) / 2 + 1 }, (_, i) => NEAR + 2 * i).flatMap((d) => Array.from({ length: 72 }, (_, k): Vec => {
  const turn = ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5 * Math.PI) / 180;
  return [-d * Math.sin(turn), d * Math.cos(turn)];
}));

/**
 * Centre of the badge that names the pitch point, in mm.
 * It stands straight above P when that is clear of a small gear, of every position the contact point can reach, of the line of action with its ends
 * N1 and N2, and of the line of centres. Otherwise it takes the nearest place that is clear of all these and of the teeth of both gears.
 * When the teeth are too large for that, it stands on teeth, but still not on a small gear. Beside a ring it stays inside the ring, or straight above.
 */
export function pitchBadgeMm({ gear1, gear2, u, pitchPointMm: P, lineOfAction: l }: BadgeInput): Vec {
  const px = (p: Vec): Vec => [(p[0] - P[0]) / u, (p[1] - P[1]) / u], n1 = l && px(l.n1Mm), n2 = l && px(l.n2Mm), gears = [gear1, gear2].map((g) => ({ c: px(g.centreMm), tip: g.tipMm / u, root: g.rootMm / u, ring: g.rimMm !== undefined, small: isSmall(g, u) }));
  // The contact point stays between first and last contact. Without them it can be anywhere from N1 to N2.
  const from = l?.firstContactMm ? px(l.firstContactMm) : n1, to = l?.lastContactMm ? px(l.lastContactMm) : n2;
  const long = n1 && n2 ? Math.hypot(n2[0] - n1[0], n2[1] - n1[1]) : 0, along: Vec | null = n1 && n2 && long > 0 ? [(n2[0] - n1[0]) / long, (n2[1] - n1[1]) / long] : null;
  const offLine = (p: Vec) => !along || !n1 || !n2 || !from || !to || (distanceToSegment(p, from, to) >= BADGE_PX + CONTACT_PX && distanceToSegment(p, n1, n2) >= BADGE_PX + 6 && Math.abs(p[0] * along[0] + p[1] * along[1]) >= BADGE_PX + 1); // the last: the sides of two teeth that touch at P
  const offCentres = (p: Vec) => Math.abs(p[1]) >= BADGE_PX + 1;
  const offSmall = (p: Vec) => gears.every((g) => !g.small || Math.hypot(p[0] - g.c[0], p[1] - g.c[1]) >= g.tip + BADGE_PX);
  const offTeeth = (p: Vec) => gears.every((g) => {
    const r = Math.hypot(p[0] - g.c[0], p[1] - g.c[1]);
    if (g.ring) return r + BADGE_PX <= g.tip;
    return r - BADGE_PX >= g.tip || (g.root >= BODY_PX && r + BADGE_PX <= g.root);
  });
  const free = (p: Vec) => offLine(p) && offCentres(p) && offSmall(p), above = SPOTS[0]!;
  const [x, y] = free(above) ? above : SPOTS.find((p) => free(p) && offTeeth(p)) ?? (gears.some((g) => g.ring) ? above : SPOTS.find(free)) ?? SPOTS.find(offLine) ?? above;
  return [P[0] + x * u, P[1] + y * u];
}

/** A rectangle on the drawing, in mm with y up. */
export interface Patch { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
/** True when a rectangle covers any part of a disc. */
export const touchesDisc = (p: Patch, [x, y]: Vec, radius: number): boolean => Math.hypot(x - Math.min(p.x1, Math.max(p.x0, x)), y - Math.min(p.y1, Math.max(p.y0, y))) < radius;
/** The rectangle that a 14 px name takes when the middle of its base line is at this point. */
export const namePatch = (text: string, [x, y]: Vec, u: number): Patch => { const half = (text.length * 3.9 + 1) * u; return { x0: x - half, x1: x + half, y0: y - 4 * u, y1: y + 11 * u }; };

/**
 * Middle of the base line for the name of a gear when both gears are in view, in mm: under the shaft, or outside a gear that the name would hide.
 * Outside, it goes to the side away from the other gear, then below or above it, as near as it can, always inside the stage. `stage` is the visible part, with y up.
 */
export function gearNameMm(text: string, gear: PlacedGear, other: PlacedGear, stage: Patch, u: number, badgeMm: Vec | null): Vec {
  const [x, y] = gear.centreMm, under: Vec = [x, y - 24 * u];
  if (!isSmall(gear, u)) return under;
  const half = (text.length * 3.9 + 1) * u, gap = gear.tipMm + 6 * u, side = other.centreMm[0] > x ? -1 : 1, inX = (at: number) => Math.min(stage.x1 - half - 4 * u, Math.max(stage.x0 + half + 4 * u, at));
  const spots: Vec[] = [[x + side * (gap + half), y - 4 * u], ...[0, 6, 12, 18, 24].flatMap((more) => [0, 8, 16, 24, 32].flatMap((out): Vec[] => [[inX(x + side * out * u), y - gap - (11 + more) * u], [inX(x + side * out * u), y + gap + (4 + more) * u]]))];
  return spots.find((at) => {
    const p = namePatch(text, at, u);
    return p.x0 >= stage.x0 + 2 * u && p.x1 <= stage.x1 - 2 * u && p.y0 >= stage.y0 + 2 * u && p.y1 <= stage.y1 - 2 * u && !touchesDisc(p, gear.centreMm, gear.tipMm) && !touchesDisc(p, other.centreMm, other.tipMm) && !(badgeMm && touchesDisc(p, badgeMm, (BADGE_PX + 2) * u));
  }) ?? under;
}
