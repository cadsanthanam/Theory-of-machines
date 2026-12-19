// K05 Experiment activity 3 "Build the acceleration diagram" (task K05-A003): the target, the steps, the checks, the hints and the sentences.
// Pure: no React, no drawing. The model gives the exact accelerations (model.ts); the learner's construction is compared with them (KC4).
// Order, as for the velocity triangle: the known parts first (the pin's acceleration, then each part toward a pivot, from the velocity results), then the two lines whose crossing fixes B.
import { add, angleBetweenDeg, apply, cross, describeDirection, directionFor, dist, firstWrongStep, nextHint, sub, unit, withinPoint } from '../../src/shared/construction/construction';
import type { Action, Construction, Expect, History, HintLevel, LinkRef, Relation, Vec } from '../../src/shared/construction/construction';
import type { StepSpec } from '../../src/shared/construction/BuildActivity';
import { formatAccel, lengthOf } from '../../src/shared/kinematics/arrows';
import { BUILD_DEG, FRAME_MM, OMEGA, PRESET, at, poseAt } from './view';

export const LINKS: readonly LinkRef[] = (() => {
  const p = poseAt(BUILD_DEG)!;
  return [
    { id: 'crank', name: 'the crank O2A', dir: p.A },
    { id: 'rod', name: 'the coupler AB', dir: sub(p.B, p.A) },
    { id: 'rocker', name: 'the rocker O4B', dir: sub(p.B, [FRAME_MM, 0]) }
  ];
})();

/** The exact answer, from the model, in m/s² (y up), o' at the origin: a' = a_A; c' = a' plus the part of B toward A; d' = the part of B toward O4; b' = a_B. */
export interface Target {
  readonly o: Vec; readonly a: Vec; readonly c: Vec; readonly d: Vec; readonly b: Vec;
  readonly largest: number; readonly aB: number; readonly alpha3: number; readonly alpha4: number; readonly sizes: { readonly a: number; readonly c: number; readonly d: number };
}
export function target(): Target {
  const m = at(BUILD_DEG, OMEGA);
  if (m.status !== 'valid') throw new Error('K05 build target needs a valid pose at 90 degrees');
  const a = m.aA!, c = add(a, m.aBAn!), d = m.aBn!, b = m.aB!;
  return { o: [0, 0], a, c, d, b, largest: Math.max(lengthOf(a), lengthOf(b), lengthOf(add(m.aBAn!, m.aBAt!))), aB: lengthOf(b), alpha3: m.alpha3!, alpha4: m.alpha4!,
    sizes: { a: lengthOf(a), c: lengthOf(m.aBAn!), d: lengthOf(d) } };
}

/** Sentences are at most 20 words each (KF3, tested). Sizes are formatted from the model (KV7). */
export function makeSteps(t: Target = target()): readonly StepSpec[] {
  const m = (v: number) => `Length ${formatAccel(v)} m/s².`;
  return [
    { tool: 'vector', link: 'crank', vector: { from: 'o', size: t.sizes.a, name: 'a', sizeText: m(t.sizes.a) },
      caption: `Draw the pin's acceleration, starting at o. Its length is ${formatAccel(t.sizes.a)} m/s². Choose its link and way.`,
      hints: { plain: 'The crank turns steadily, so its pin has only the part toward the crank shaft.', tool: 'Choose the crank O2A and parallel to it. The arrow points toward O2.', shown: "The faint arrow is the pin's acceleration." } },
    { tool: 'vector', link: 'rod', vector: { from: 'a', size: t.sizes.c, name: 'c', sizeText: m(t.sizes.c) },
      caption: `Draw B's part along the coupler, starting at a. Its length is ${formatAccel(t.sizes.c)} m/s². Choose its link and way.`,
      hints: { plain: 'Seen from A, B swings round A. One part of its acceleration points along the coupler, toward A.', tool: 'Start at a. Choose the coupler AB and parallel to it. The arrow points toward A.', shown: 'The faint arrow is the part along the coupler.' } },
    { tool: 'line', link: 'rod', line: { id: 'l1' }, caption: 'Draw the line along which the other part lies. It passes through c.',
      hints: { plain: "The other part of B's acceleration, as seen from A, is at right angles to the coupler.", tool: 'Start at c. Choose the coupler AB and at right angles to it.', shown: 'The faint line is the direction of the other part.' } },
    { tool: 'vector', link: 'rocker', vector: { from: 'o', size: t.sizes.d, name: 'd', sizeText: m(t.sizes.d) },
      caption: `Draw B's part toward the pivot O4, starting at o. Its length is ${formatAccel(t.sizes.d)} m/s². Choose its link and way.`,
      hints: { plain: 'B turns about O4, so one part of its acceleration points along the rocker, toward O4.', tool: 'Start at o. Choose the rocker O4B and parallel to it. The arrow points toward O4.', shown: 'The faint arrow is the part toward the pivot.' } },
    { tool: 'line', link: 'rocker', line: { id: 'l2' }, caption: "Draw the line along which B's other part lies. It passes through d.",
      hints: { plain: "B's other part, along its path, is at right angles to the rocker.", tool: 'Start at d. Choose the rocker O4B and at right angles to it.', shown: 'The faint line is the direction of the part along the path.' } },
    { tool: 'cross', link: null, cross: { lines: ['l1', 'l2'], name: 'b' }, caption: "Mark where the two lines cross. That point is b. The side o to b is B's acceleration.",
      hints: { plain: "B's acceleration must satisfy both lines, so it ends where they cross.", tool: 'Press Mark the crossing.', shown: 'The faint point is b.' } }
  ];
}
export { BUILD_DEG };
export const STEPS: readonly StepSpec[] = makeSteps();
export const N_STEPS = STEPS.length;
export const DONE_CAPTION = 'Press Compare.';

/** The expected construction, from the model. */
export function expected(t: Target = target()): readonly Expect[] {
  const rod = LINKS[1]!, rocker = LINKS[2]!;
  return [
    { kind: 'vector', point: 'a', at: t.a }, { kind: 'vector', point: 'c', at: t.c },
    { kind: 'line', id: 'l1', through: 'c', dir: directionFor(rod, 'perpendicular', 1) },
    { kind: 'vector', point: 'd', at: t.d },
    { kind: 'line', id: 'l2', through: 'd', dir: directionFor(rocker, 'perpendicular', 1) },
    { kind: 'cross', point: 'b', at: t.b }
  ];
}

/** The sense (1 or -1) that makes a link's direction, for a relation, agree with the wanted vector. */
const senseFor = (link: LinkRef, relation: Relation, want: Vec): 1 | -1 => (angleBetweenDeg(directionFor(link, relation, 1), unit(want)) < 1 ? 1 : -1);

/** The actions that build the right answer, in order, with the way (sense) found from the model. */
export function solution(t: Target = target()): readonly Action[] {
  const [crank, rod, rocker] = LINKS as [LinkRef, LinkRef, LinkRef];
  return [
    { tool: 'vector', from: 'o', link: 'crank', relation: 'parallel', sense: senseFor(crank, 'parallel', t.a), size: t.sizes.a, name: 'a' },
    { tool: 'vector', from: 'a', link: 'rod', relation: 'parallel', sense: senseFor(rod, 'parallel', sub(t.c, t.a)), size: t.sizes.c, name: 'c' },
    { tool: 'line', through: 'c', link: 'rod', relation: 'perpendicular', id: 'l1' },
    { tool: 'vector', from: 'o', link: 'rocker', relation: 'parallel', sense: senseFor(rocker, 'parallel', t.d), size: t.sizes.d, name: 'd' },
    { tool: 'line', through: 'd', link: 'rocker', relation: 'perpendicular', id: 'l2' },
    { tool: 'cross', lines: ['l1', 'l2'], name: 'b' }
  ];
}
export function solved(t: Target = target()): Construction {
  let h: History = { past: [], present: { points: { o: t.o }, items: [] }, future: [] };
  for (const a of solution(t)) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error('solution step refused: ' + r.reason); h = r.history; }
  return h.present;
}

export const firstWrong = (c: Construction, t: Target = target()): number | null => firstWrongStep(c, LINKS, expected(t), t.largest);
export const stepIndex = (c: Construction): number => Math.min(c.items.length, N_STEPS);
/** The step a hint talks about: the first wrong one, or else the next step to do. */
export const hintStep = (c: Construction, t: Target = target()): number => firstWrong(c, t) ?? Math.min(stepIndex(c), N_STEPS - 1);

export interface Comparison { readonly pass: boolean; readonly measured: number; readonly exact: number; readonly sentence: string; readonly verdict: string }
/** Compare shows the learner's a_B against the model's. Pass is by geometry: point b within 3 percent of the largest vector (KC4). */
export function compare(c: Construction, t: Target = target()): Comparison | null {
  const b = c.points['b'];
  if (!b) return null;
  const measured = dist(b, t.o), pass = withinPoint(b, t.b, t.largest);
  return {
    pass, measured, exact: t.aB,
    sentence: `Your diagram gives a_B = ${formatAccel(measured)} m/s². The model gives ${formatAccel(t.aB)} m/s².`,
    verdict: pass ? 'They match.' : 'They do not match. Ask for a hint, or press Undo and try again.'
  };
}

/** Read from the learner's diagram: alpha3 = (c to b across the coupler) / AB and alpha4 = (d to b along the path) / O4B, with the sign of the turn (counter-clockwise +). */
export function readings(c: Construction): { alpha3: number; alpha4: number } | null {
  const cc = c.points['c'], d = c.points['d'], b = c.points['b'];
  if (!cc || !d || !b) return null;
  const p = poseAt(BUILD_DEG)!, r3 = sub(p.B, p.A), r4 = sub(p.B, [PRESET[3], 0]);
  const w = (r: Vec, v: Vec) => cross([r[0] / 1000, r[1] / 1000], v) / ((r[0] / 1000) ** 2 + (r[1] / 1000) ** 2);
  return { alpha3: w(r3, sub(b, cc)), alpha4: w(r4, sub(b, d)) };
}

export function hintFor(step: number, level: HintLevel): { text: string; link: string | null; faint: boolean } | null {
  const s = STEPS[Math.min(Math.max(step, 0), N_STEPS - 1)]!;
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
      return `${n + 1}. An acceleration arrow of ${formatAccel(i.size)} m/s² from ${i.from} to ${i.to}, ${rel(i.relation)} ${name(i.link)}, toward the ${describeDirection(d)}.`;
    }
    if (i.kind === 'line') return `${n + 1}. A line through ${i.through}, ${rel(i.relation)} ${name(i.link)}.`;
    return `${n + 1}. Point ${i.at} marked where the two lines cross.`;
  });
}
