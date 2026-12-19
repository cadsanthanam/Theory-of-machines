// K04 Experiment activity 2 "Construct the rod's still point" (task K04-A002): the targets (crank at 60 and at 90 degrees), the steps, the checks,
// the hints and the sentences. Pure: no React, no drawing. The model gives the exact centre (model.ts); the learner's construction is compared with it (KC4).
// The diagram is the rig itself: points are in mm from the crank shaft, so a line drawn through A or B lies over the drawing.
import { apply, cross, directionFor, dist, firstWrongStep, nextHint, sub, withinPoint } from '../../src/shared/construction/construction';
import type { Action, Construction, Expect, HintLevel, History, LinkRef, Vec } from '../../src/shared/construction/construction';
import type { StepSpec } from '../../src/shared/construction/BuildActivity';
import { velocitiesAt } from '../K02-slider-crank-velocity/model';
import { DEG, engineAt, engineHandles, ENGINE } from './view';

export interface Kit {
  readonly deg: number;
  readonly links: readonly LinkRef[];
  readonly target: { readonly A: Vec; readonly B: Vec; readonly I13: Vec | null; readonly omega3: number; readonly vA: number; readonly vAVec: Vec; readonly vBVec: Vec; readonly largest: number };
  readonly steps: readonly StepSpec[];
}

/** The velocity of the pin is at right angles to the crank; the piston moves along the stroke. The two "links" of the tool are those two velocity directions. */
export function kit(deg: number): Kit {
  const h = engineHandles(deg), c = engineAt(deg);
  if (!h || (c.status !== 'valid' && c.status !== 'at-infinity')) throw new Error('K04 build needs a valid pose');
  const vm = velocitiesAt(ENGINE.r, ENGINE.l, deg * DEG, ENGINE.omega);
  if (vm.status !== 'valid') throw new Error('K04 build needs the K02 velocities');
  const vA: Vec = [-h.A[1], h.A[0]], links: LinkRef[] = [
    { id: 'vA', name: "the pin's velocity", dir: vA }, { id: 'vB', name: "the piston's velocity", dir: [1, 0] }
  ];
  const I13 = c.I13 ? ([c.I13[0], c.I13[1]] as Vec) : null;
  return { deg, links, target: { A: h.A, B: h.B, I13, omega3: c.omega3!, vA: (ENGINE.r / 1000) * ENGINE.omega, vAVec: vm.vA!, vBVec: vm.vB!, largest: I13 ? Math.hypot(I13[0], I13[1]) : 300 },
    steps: [
      { tool: 'line', link: 'vA', line: { id: 'l1' }, caption: "Draw a line through A at right angles to the pin's velocity.",
        hints: { plain: 'A point on a turning link moves at right angles to the line joining it to its still point. So the still point is on this line.', tool: "Start at A. Choose the pin's velocity and at right angles to it.", shown: "The faint line is the line through A." } },
      { tool: 'line', link: 'vB', line: { id: 'l2' }, caption: "Draw a line through B at right angles to the piston's velocity.",
        hints: { plain: 'The same holds for B. The piston moves along the stroke line, so this line is at right angles to the stroke.', tool: "Start at B. Choose the piston's velocity and at right angles to it.", shown: 'The faint line is the line through B.' } },
      { tool: 'cross', link: null, cross: { lines: ['l1', 'l2'], name: 'i' }, caption: "Mark where the two lines cross. That point is the rod's still point.",
        hints: { plain: "The still point is on both lines, so it is where they cross.", tool: 'Press Mark the crossing.', shown: 'The faint point is the still point.' } }
    ] };
}
export const START_POINTS = (k: Kit): Readonly<Record<string, Vec>> => ({ A: k.target.A, B: k.target.B });

export function expected(k: Kit): readonly Expect[] {
  const out: Expect[] = [
    { kind: 'line', id: 'l1', through: 'A', dir: directionFor(k.links[0]!, 'perpendicular', 1) },
    { kind: 'line', id: 'l2', through: 'B', dir: directionFor(k.links[1]!, 'perpendicular', 1) }
  ];
  if (k.target.I13) out.push({ kind: 'cross', point: 'i', at: k.target.I13 });
  return out;
}
export function solution(k: Kit): readonly Action[] {
  const acts: Action[] = [
    { tool: 'line', through: 'A', link: 'vA', relation: 'perpendicular', id: 'l1' },
    { tool: 'line', through: 'B', link: 'vB', relation: 'perpendicular', id: 'l2' }
  ];
  if (k.target.I13) acts.push({ tool: 'cross', lines: ['l1', 'l2'], name: 'i' });
  return acts;
}
export function solved(k: Kit): Construction {
  let h: History = { past: [], present: { points: { ...START_POINTS(k) }, items: [] }, future: [] };
  for (const a of solution(k)) { const r = apply(h, k.links, a); if (!r.ok) throw new Error('solution step refused: ' + r.reason); h = r.history; }
  return h.present;
}
export const firstWrong = (c: Construction, k: Kit): number | null => firstWrongStep(c, k.links, expected(k), k.target.largest);
export const hintStep = (c: Construction, k: Kit): number => firstWrong(c, k) ?? Math.min(c.items.length, k.steps.length - 1);

export interface Comparison { readonly pass: boolean; readonly measured: number; readonly exact: number; readonly sentence: string; readonly verdict: string }
/** Compare: the rod's turning speed from the learner's point (v_A divided by the distance from A) against the model's. Pass is by geometry: the point within 3 percent of the largest distance (KC4). */
export function compare(c: Construction, k: Kit): Comparison | null {
  const i = c.points['i'], I = k.target.I13;
  if (!i || !I) return null;
  const measured = k.target.vA / (dist(i, k.target.A) / 1000), pass = withinPoint(i, I, k.target.largest);
  return { pass, measured, exact: k.target.omega3, sentence: `Your point gives the rod a turning speed of ${measured.toFixed(2)} rad/s. The model gives ${k.target.omega3.toFixed(2)} rad/s.`,
    verdict: pass ? 'They match.' : 'They do not match. Ask for a hint, or press Undo and try again.' };
}
/** The rod's turning speed and the piston's speed read from the learner's point: omega3 = v_A / AI, and the sense of the turn from the side of A on which the point lies. */
export function readings(c: Construction, k: Kit): { omega3: number; sense: 'counter-clockwise' | 'clockwise' } | null {
  const i = c.points['i'];
  if (!i) return null;
  const vA: Vec = [-k.target.A[1], k.target.A[0]], r = sub(k.target.A, i), omega3 = k.target.vA / (dist(i, k.target.A) / 1000);
  // v_A = omega3 k x (A - I): the sign of the cross product of (A - I) and v_A gives the turn
  return { omega3, sense: cross(r, vA) >= 0 ? 'counter-clockwise' : 'clockwise' };
}

export function hintFor(k: Kit, step: number, level: HintLevel): { text: string; link: string | null; faint: boolean } | null {
  const s = k.steps[Math.min(Math.max(step, 0), k.steps.length - 1)]!;
  if (level === 0) return null;
  if (level === 1) return { text: s.hints.plain, link: null, faint: false };
  if (level === 2) return { text: s.hints.tool, link: s.link, faint: false };
  return { text: s.hints.shown, link: s.link, faint: true };
}
export { nextHint };

export const REFUSAL: Readonly<Record<string, string>> = {
  parallel: 'Your two lines are parallel. They never cross: the rod is not turning at this instant.',
  'no-link': 'Choose a link first.', 'no-point': 'Choose a starting point first.', 'no-line': 'Draw both lines first.', 'name-taken': 'That is already drawn.'
};
/** The refusal when the learner's two lines are parallel. At 90 degrees that is the physical state (the rod is not turning); at any other crank angle the lines are parallel only because a direction was chosen wrongly, and the tool says so (review finding). */
export const WRONG_PARALLEL = 'Your two lines are parallel, so they never cross. Check the direction you chose for each line.';
export const refusalFor = (k: Kit): Readonly<Record<string, string>> => (k.target.I13 ? { ...REFUSAL, parallel: WRONG_PARALLEL } : REFUSAL);
export const DONE_CAPTION = 'Press Compare.';

export function describeItems(c: Construction, k: Kit): string[] {
  const rel = (r: string) => (r === 'parallel' ? 'parallel to' : 'at right angles to');
  const name = (id: string) => k.links.find((l) => l.id === id)!.name;
  return c.items.map((i, n) => {
    if (i.kind === 'line') return `${n + 1}. A line through ${i.through}, ${rel(i.relation)} ${name(i.link)}.`;
    if (i.kind === 'cross') return `${n + 1}. Point ${i.at} marked where the two lines cross.`;
    return `${n + 1}. An arrow from ${i.from} to ${i.to}.`;
  });
}
