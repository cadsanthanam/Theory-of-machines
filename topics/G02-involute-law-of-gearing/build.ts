// G02 construction activity, pure part (master L3): six strings of an involute on a 40 mm base circle. The learner chooses the direction and types
// the length; the shared construction kernel draws exactly that, right or wrong, with undo and redo. The true points come from model.ts.
import { apply, dist, start } from '../../src/shared/construction/construction';
import type { Construction, History, LinkRef, Relation, Vec } from '../../src/shared/construction/construction';
import { DEG } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import { fig, pointOf } from './view';

export const BASE_MM = 40;
export const TANGENTS = [15, 30, 45, 60, 75, 90] as const;
/** Greatest distance between a learner's point and the true one. A working value: the marking tolerance is a question for faculty.
 * The lengths are calculated and typed, so one decimal place is enough. A wider limit would accept the chord from S to T as the string. */
export const POINT_MM = 0.2;
export const WAYS = [
  { id: 'out', name: 'Along the radius, away from O', relation: 'parallel', sense: 1 },
  { id: 'back', name: 'At right angles to the radius, back towards the start S', relation: 'perpendicular', sense: -1 },
  { id: 'on', name: 'At right angles to the radius, away from the start S', relation: 'perpendicular', sense: 1 },
] as const satisfies readonly { id: string; name: string; relation: Relation; sense: 1 | -1 }[];
export type WayId = (typeof WAYS)[number]['id'];

const polar = (deg: number): Vec => [Math.cos(deg * DEG), Math.sin(deg * DEG)];
const RADII: readonly LinkRef[] = TANGENTS.map((deg) => ({ id: 'r' + deg, name: `radius at ${deg}°`, dir: polar(deg) }));
export const tangentPoint = (deg: number): Vec => { const [x, y] = polar(deg); return [BASE_MM * x, BASE_MM * y]; };
export const begin = (): History => start(Object.fromEntries(TANGENTS.map((deg) => ['T' + deg, tangentPoint(deg)])));
/** The end of string number i in the learner's drawing, or null when it is not drawn yet. */
export const drawnPoint = (c: Construction, i: number): Vec | null => c.points['A' + TANGENTS[i]!] ?? null;
export const truePoint = (deg: number): Vec => { const p = pointOf(BASE_MM, deg * DEG); return [1000 * p.x_m, 1000 * p.y_m]; };

export type Drawn = { readonly history: History } | { readonly error: string };
export function drawString(h: History, way: WayId | null, text: string): Drawn {
  const deg = TANGENTS[h.present.items.length], w = WAYS.find((x) => x.id === way), size = parseNumber(text);
  if (deg === undefined) return { error: 'All six strings are drawn.' };
  if (!w) return { error: 'Choose a direction for the string.' };
  if (size !== null && Math.abs(size - BASE_MM * deg) < 0.5) return { error: 'The angle was used in degrees. Change it to radians first.' }; // too long for the drawing, so it is named here
  if (size === null || size <= 0 || size > 100) return { error: 'Type the length in millimetres: more than 0, and at most 100.' };
  const r = apply(h, RADII, { tool: 'vector', from: 'T' + deg, link: 'r' + deg, relation: w.relation, sense: w.sense, size, name: 'A' + deg });
  return r.ok ? { history: r.history } : { error: 'That string cannot be drawn.' };
}
/** The straight distance from S to T, which is a little shorter than the arc. */
const chord = (deg: number) => 2 * BASE_MM * Math.sin((deg * DEG) / 2);
/** A length that is the chord to its two printed decimals. At 15° the chord is so close to the arc that no useful tolerance separates them. */
const isChord = (size: number, deg: number) => Math.abs(size - chord(deg)) < 0.0051;
/** Position of the first drawn point that is not on the true curve, or null. */
export function firstWrong(c: Construction): number | null {
  const i = c.items.findIndex((_, k) => dist(drawnPoint(c, k)!, truePoint(TANGENTS[k]!)) > POINT_MM || isChord(dist(drawnPoint(c, k)!, tangentPoint(TANGENTS[k]!)), TANGENTS[k]!));
  return i < 0 ? null : i;
}
export interface Verdict { readonly right: boolean; readonly text: string }
export function check(c: Construction): Verdict {
  const n = c.items.length, i = firstWrong(c);
  if (i === null) return { right: true, text: n === TANGENTS.length ? 'Right. All six points are on the involute.' : `Right so far: ${n} of ${TANGENTS.length} points.` };
  const deg = TANGENTS[i]!, item = c.items[i]!, T = tangentPoint(deg), size = dist(drawnPoint(c, i)!, T), head = `Look at the string at ${deg}°. `, tail = ' Undo back to it and draw it again.';
  if (item.kind !== 'vector') throw new Error('G02 build: only strings are drawn');
  if (item.relation === 'parallel') return { right: false, text: head + 'A taut string leaves a circle along the tangent, so it is at right angles to the radius.' + tail };
  if (item.sense === 1) return { right: false, text: head + 'The end of the string began at S, so the string points back towards S.' + tail };
  const near = (x: number) => Math.abs(size - x) <= Math.max(0.05, 0.005 * x), t = deg * DEG;
  const why = near(deg) ? 'The angle was used in degrees. Change it to radians first.'
    : near(chord(deg)) ? 'This is the straight line from S to T. The string was lying along the arc, which is longer.'
    : Math.abs(size - BASE_MM * t) <= 1 ? 'The length is close, but not close enough. Work it out again and give one decimal place.'
    : 'The string is as long as the arc from S to T. That is the radius times the angle in radians.';
  return { right: false, text: head + why + tail };
}
/** The learner's points beside the true ones, shown only when all six are right. */
export const comparison = (c: Construction): readonly (readonly [string, string, string, string])[] => TANGENTS.map((deg, i) => {
  const mine = drawnPoint(c, i)!, p = pointOf(BASE_MM, deg * DEG);
  return [deg + '°', fig(dist(mine, tangentPoint(deg)), 2) + ' mm', fig(Math.hypot(...mine), 2) + ' mm', fig(1000 * p.radius_m, 2) + ' mm'];
});
export const describe = (c: Construction): string => (c.items.length ? `Strings drawn: ${c.items.map((_, i) => { const p = drawnPoint(c, i)!; return `at ${TANGENTS[i]}° ending at x ${fig(p[0], 1)}, y ${fig(p[1], 1)} mm`; }).join('; ')}.` : 'No string is drawn yet.');
