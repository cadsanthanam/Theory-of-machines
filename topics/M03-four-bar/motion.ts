// M03 motion rule: how the driven link travels, where it stops, and which of the two assemblies the linkage is in. Pure: no React, no clock, no rendering.
// It reads the reachable arcs and events of model.ts and solves no pose. Working convention C1-28 of 22 December 2026 (provisional, for faculty review):
// the motion always stops where the links line up, and passes into the other assembly only when the learner chooses "Carry on the other way".
// The assembly is the model's `branch`: +1 has pin B to the left of the line from A to D, -1 to the right (topic SSOT 2.5). At a lined-up pose B is on that
// line, so both assemblies share the pose and either may be left from it without any joint coming apart.
import type { Run } from './model';

const TAU = 2 * Math.PI;
/** An angle this close to an event (rad) is the event: wider than the model's guard, so no request can land inside the guard. */
const AT_EVENT = 1e-9;
/** How far each side of an event is looked at to see whether the driven link can go there (rad). */
const LOOK = 1e-6;
const turn = (t: number) => ((t % TAU) + TAU) % TAU;
const apart = (p: number, q: number) => { const d = turn(p - q); return Math.min(d, TAU - d); };
const reachable = (run: Run, theta: number): boolean => { const t = turn(theta); return (run.domain?.intervals ?? []).some(([s, e]) => t >= s && t <= e); };

/** Why the links are in line: at a 'limit' the driven link can only go back; at a 'change-point' it can go on either way round. */
export type InLine = 'limit' | 'change-point';
export type Direction = 1 | -1;
/** Can the driven link leave this angle in this direction? */
export const isOpen = (run: Run, theta: number, dir: Direction): boolean => reachable(run, theta + dir * LOOK);
/** Is this angle a pose with the coupler and the output in one line, and of which kind? Null at every ordinary angle. */
export function inLineAt(run: Run, theta: number): InLine | null {
  if (!run.domain?.events.some(e => apart(e.theta, theta) <= AT_EVENT)) return null;
  return isOpen(run, theta, 1) && isOpen(run, theta, -1) ? 'change-point' : 'limit';
}

export interface Travel { readonly theta: number; readonly stopped: InLine | null }
/** Turn the driven link by `delta` radians from `from`. It stops at the first pose where the links line up, exactly there. Angles run from 0 to a full
 * turn; a turn that ends at the seam going up ends at the full turn, not at 0. The assembly does not change here: only `otherWay` changes it. */
export function travel(run: Run, from: number, delta: number): Travel {
  const dir: Direction = delta < 0 ? -1 : 1, here = inLineAt(run, from);
  if (Math.abs(delta) <= AT_EVENT) return { theta: from, stopped: here };
  if (here !== null && !isOpen(run, from, dir)) return { theta: from, stopped: here };
  let best: { ahead: number; theta: number } | null = null;
  for (const e of run.domain?.events ?? []) {
    const gap = turn((e.theta - from) * dir), ahead = gap <= AT_EVENT || TAU - gap <= AT_EVENT ? TAU : gap; // the event it stands at is a whole turn away
    if (ahead <= Math.abs(delta) + AT_EVENT && (!best || ahead < best.ahead)) best = { ahead, theta: e.theta };
  }
  if (best) { const theta = best.theta === 0 && dir === 1 ? TAU : best.theta; return { theta, stopped: inLineAt(run, theta) }; }
  const end = from + delta;
  return { theta: end >= 0 && end <= TAU ? end : turn(end), stopped: null };
}

/** The direction in which the motion can go on from a lined-up pose: the same way at a change point, back again at a limit. */
export const onward = (run: Run, theta: number, dir: Direction): Direction => (isOpen(run, theta, dir) ? dir : (-dir as Direction));
/** The learner's choice "Carry on the other way": the same onward direction, in the other assembly. Null where the links are not in line. */
export function otherWay(run: Run, at: { readonly theta: number; readonly branch: Direction; readonly dir: Direction }): { readonly branch: Direction; readonly dir: Direction } | null {
  return inLineAt(run, at.theta) === null ? null : { branch: -at.branch as Direction, dir: onward(run, at.theta, at.dir) };
}
