// K02 Experiment activity 3 "Build the triangle" (task K02-A003): the target, the steps, the checks, the hints and the sentences.
// Pure: no React, no drawing. The model gives the exact velocities (model.ts); the learner's construction is compared with them (KC4).
import { apply, cross, describeDirection, directionFor, dist, firstWrongStep, nextHint, sub, unit, angleBetweenDeg, withinPoint } from '../../src/shared/construction/construction';
import type { Action, Construction, Expect, History, HintLevel, LinkRef, Vec } from '../../src/shared/construction/construction';
import type { StepSpec } from '../../src/shared/construction/BuildActivity';
import { formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import { FAST_DEG, at, poseAt } from './view';

/** The task starts with the crank at 75 degrees, the fastest point found at station 2.2 (K02-A003, KS9). */
export const BUILD_DEG = FAST_DEG;

export const LINKS: readonly LinkRef[] = (() => {
  const p = poseAt(BUILD_DEG)!;
  return [
    { id: 'crank', name: 'the crank OA', dir: p.A },
    { id: 'rod', name: 'the rod AB', dir: sub(p.B, p.A) },
    { id: 'guide', name: 'the stroke line', dir: [1, 0] }
  ];
})();

/** The exact answer from the model: the points of the velocity triangle in m/s (y up), o at the origin. */
export interface Target { readonly o: Vec; readonly a: Vec; readonly b: Vec; readonly largest: number; readonly vB: number; readonly omega3: number }
export function target(): Target {
  const v = at(BUILD_DEG);
  if (v.status !== 'valid' || !v.vA || !v.vB || !v.vBA || v.omega3 === undefined) throw new Error('K02 build target needs a valid pose at 75 degrees');
  return { o: [0, 0], a: v.vA, b: v.vB, largest: Math.max(lengthOf(v.vA), lengthOf(v.vB), lengthOf(v.vBA)), vB: lengthOf(v.vB), omega3: v.omega3 };
}

/** Sentences are at most 20 words each (KF3, tested). */
export const STEPS: readonly StepSpec[] = [
  { tool: 'vector', link: 'crank', vector: { from: 'o', size: lengthOf(target().a), name: 'a', sizeText: `Length ${formatSpeed(lengthOf(target().a))} m/s.` },
    caption: `Draw the pin's velocity, starting at o. Its length is ${formatSpeed(lengthOf(target().a))} m/s. Choose its link and way.`,
    hints: { plain: 'A point on a turning crank moves at right angles to the crank.', tool: 'Choose the crank OA and at right angles to it. The crank turns counter-clockwise.', shown: "The faint arrow is the pin's velocity." } },
  { tool: 'line', link: 'rod', line: { id: 'l1' }, caption: 'Draw the line along which B moves as seen from A. It passes through a.',
    hints: { plain: 'Seen from A, B can only swing round A, so it moves at right angles to the rod.', tool: 'Start at a. Choose the rod AB and at right angles to it.', shown: 'The faint line is the direction of B as seen from A.' } },
  { tool: 'line', link: 'guide', line: { id: 'l2' }, caption: 'Draw the line along which the piston moves. It passes through o.',
    hints: { plain: 'The piston is held in its guide, so it moves along the stroke line.', tool: 'Start at o. Choose the stroke line and parallel to it.', shown: "The faint line is the direction of the piston." } },
  { tool: 'cross', link: null, cross: { lines: ['l1', 'l2'], name: 'b' }, caption: 'Mark where the two lines cross. That point is b.',
    hints: { plain: 'B must be on both lines, so it is where they cross.', tool: 'Press Mark the crossing.', shown: 'The faint point is b.' } }
];
export const DONE_CAPTION = 'Press Compare.';

/** The expected construction, from the model. */
export function expected(t: Target = target()): readonly Expect[] {
  const rod = LINKS[1]!;
  return [{ kind: 'vector', point: 'a', at: t.a }, { kind: 'line', id: 'l1', through: 'a', dir: directionFor(rod, 'perpendicular', 1) }, { kind: 'line', id: 'l2', through: 'o', dir: [1, 0] }, { kind: 'cross', point: 'b', at: t.b }];
}

/** The actions that build the right answer, in order, with the way (sense) found from the model. */
export function solution(t: Target = target()): readonly Action[] {
  const crank = LINKS[0]!, senseA: 1 | -1 = angleBetweenDeg(directionFor(crank, 'perpendicular', 1), unit(t.a)) < 1 ? 1 : -1;
  return [
    { tool: 'vector', from: 'o', link: 'crank', relation: 'perpendicular', sense: senseA, size: lengthOf(t.a), name: 'a' },
    { tool: 'line', through: 'a', link: 'rod', relation: 'perpendicular', id: 'l1' },
    { tool: 'line', through: 'o', link: 'guide', relation: 'parallel', id: 'l2' },
    { tool: 'cross', lines: ['l1', 'l2'], name: 'b' }
  ];
}
export function solved(t: Target = target()): Construction {
  let h: History = { past: [], present: { points: { o: t.o }, items: [] }, future: [] };
  for (const a of solution(t)) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error('solution step refused: ' + r.reason); h = r.history; }
  return h.present;
}

export const firstWrong = (c: Construction, t: Target = target()): number | null => firstWrongStep(c, LINKS, expected(t), t.largest);
export const stepIndex = (c: Construction): number => Math.min(c.items.length, 4);
/** The step a hint talks about: the first wrong one, or else the next step to do. */
export const hintStep = (c: Construction, t: Target = target()): number => firstWrong(c, t) ?? Math.min(stepIndex(c), 3);

export interface Comparison { readonly pass: boolean; readonly measured: number; readonly exact: number; readonly sentence: string; readonly verdict: string }
/** Compare shows the learner's piston speed against the model's. Pass is by geometry: point b within 3 percent of the largest vector (KC4). */
export function compare(c: Construction, t: Target = target()): Comparison | null {
  const b = c.points['b'];
  if (!b) return null;
  const measured = dist(b, t.o), pass = withinPoint(b, t.b, t.largest);
  return {
    pass, measured, exact: t.vB,
    sentence: `Your triangle gives v_B = ${formatSpeed(measured)} m/s. The model gives ${formatSpeed(t.vB)} m/s.`,
    verdict: pass ? 'They match.' : 'They do not match. Ask for a hint, or press Undo and try again.'
  };
}

/** Read from the learner's triangle: the piston speed with its sense, and the rod's turning rate omega3 = v_BA / AB with its sign. */
export function readings(c: Construction): { piston: number; omega3: number } | null {
  const a = c.points['a'], b = c.points['b'];
  if (!a || !b) return null;
  const p = poseAt(BUILD_DEG)!, r = sub(p.B, p.A), rm: Vec = [r[0] / 1000, r[1] / 1000], vBA = sub(b, a);
  return { piston: b[0], omega3: cross(rm, vBA) / (rm[0] ** 2 + rm[1] ** 2) };
}

export function hintFor(step: number, level: HintLevel): { text: string; link: string | null; faint: boolean } | null {
  const s = STEPS[Math.min(Math.max(step, 0), 3)]!;
  if (level === 0) return null;
  if (level === 1) return { text: s.hints.plain, link: null, faint: false };
  if (level === 2) return { text: s.hints.tool, link: s.link, faint: false };
  return { text: s.hints.shown, link: s.link, faint: true };
}
export { nextHint };

export const REFUSAL: Readonly<Record<string, string>> = {
  parallel: 'The two lines are parallel. They never cross, so there is no point b.',
  'no-link': 'Choose a link first.', 'no-point': 'Choose a starting point first.', 'no-line': 'Draw both lines first.', 'name-taken': 'That is already drawn.'
};

/** The construction so far in words, one sentence per step (the text equivalent of the picture and the "Steps as text" of More). */
export function describeItems(c: Construction): string[] {
  const rel = (r: string) => (r === 'parallel' ? 'parallel to' : 'at right angles to');
  const name = (id: string) => LINKS.find((l) => l.id === id)!.name;
  return c.items.map((i, n) => {
    if (i.kind === 'vector') {
      const l = LINKS.find((x) => x.id === i.link)!, d = directionFor(l, i.relation, i.sense);
      return `${n + 1}. A velocity arrow of ${formatSpeed(i.size)} m/s from ${i.from} to ${i.to}, ${rel(i.relation)} ${name(i.link)}, toward the ${describeDirection(d)}.`;
    }
    if (i.kind === 'line') return `${n + 1}. A line through ${i.through}, ${rel(i.relation)} ${name(i.link)}.`;
    return `${n + 1}. Point ${i.at} marked where the two lines cross.`;
  });
}
