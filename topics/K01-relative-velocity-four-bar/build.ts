// K01 Experiment activity 3 "Build the triangle" (task K01-A003): the target, the steps, the checks, the hints and the sentences.
// Pure: no React, no drawing. The model gives the exact velocities (model.ts); the learner's construction is compared with them (KC4).
import { apply, angleBetweenDeg, describeDirection, directionFor, dist, cross, nextHint, sub, unit, withinPoint } from '../../src/shared/construction/construction';
import type { Action, Construction, History, HintLadder, HintLevel, LinkRef, Vec } from '../../src/shared/construction/construction';
import { formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import { at, poseAt, PRESET } from './view';

/** The task starts with the crank at 90 degrees (topic SSOT 3.2, K01-A003). */
export const BUILD_DEG = 90;

export const LINKS: readonly LinkRef[] = (() => {
  const p = poseAt(BUILD_DEG)!;
  return [
    { id: 'crank', name: 'the crank O2A', dir: p.A },
    { id: 'rod', name: 'the rod AB', dir: sub(p.B, p.A) },
    { id: 'rocker', name: 'the rocker O4B', dir: sub(p.B, [PRESET[3], 0]) }
  ];
})();
export type LinkKey = 'crank' | 'rod' | 'rocker';

/** The exact answer, from the model: the three points of the velocity triangle in m/s (y up), o at the origin. */
export interface Target { readonly o: Vec; readonly a: Vec; readonly b: Vec; readonly largest: number; readonly vB: number; readonly omega3: number; readonly omega4: number }
export function target(): Target {
  const v = at(BUILD_DEG);
  if (v.status !== 'valid' || !v.vA || !v.vB || !v.vBA || v.omega3 === undefined || v.omega4 === undefined) throw new Error('K01 build target needs a valid pose at 90 degrees');
  return { o: [0, 0], a: v.vA, b: v.vB, largest: Math.max(lengthOf(v.vA), lengthOf(v.vB), lengthOf(v.vBA)), vB: lengthOf(v.vB), omega3: v.omega3, omega4: v.omega4 };
}

export type StepId = 'vA' | 'lineBA' | 'lineB' | 'cross';
export interface Step {
  readonly id: StepId;
  readonly tool: 'vector' | 'line' | 'cross';
  /** The one instruction sentence of this step (KF4). */
  readonly caption: string;
  readonly hints: HintLadder;
  /** The link the second rung of the ladder names (KF13), if any. */
  readonly link: LinkKey | null;
}

/** Sentences are at most 20 words each (KF3, tested). */
export const STEPS: readonly Step[] = [
  { id: 'vA', tool: 'vector', link: 'crank', caption: 'Draw the velocity of A, starting at o. Its length is 0.30 m/s. Choose its link and way.',
    hints: { plain: 'A point on a turning link moves at right angles to that link.', tool: 'Choose the crank O2A and at right angles to it. The crank turns counter-clockwise.', shown: 'The faint arrow is the velocity of A.' } },
  { id: 'lineBA', tool: 'line', link: 'rod', caption: 'Draw the line along which B moves as seen from A. It passes through a.',
    hints: { plain: 'Seen from A, the end B can only swing round A, so it moves at right angles to the rod.', tool: 'Start at a. Choose the rod AB and at right angles to it.', shown: 'The faint line is the direction of B as seen from A.' } },
  { id: 'lineB', tool: 'line', link: 'rocker', caption: 'Draw the line along which B moves. It passes through o.',
    hints: { plain: 'B turns about O4, so it moves at right angles to the rocker.', tool: 'Start at o. Choose the rocker O4B and at right angles to it.', shown: 'The faint line is the direction of B.' } },
  { id: 'cross', tool: 'cross', link: null, caption: 'Mark where the two lines cross. That point is b.',
    hints: { plain: 'B must be on both lines, so it is where they cross.', tool: 'Press Mark the crossing.', shown: 'The faint point is b.' } }
];
export const DONE_CAPTION = 'Press Compare.';

/** The actions that build the right answer, in order, with the way (sense) found from the model. */
export function solution(t: Target = target()): readonly Action[] {
  const crank = LINKS[0]!, senseA: 1 | -1 = angleBetweenDeg(directionFor(crank, 'perpendicular', 1), unit(t.a)) < 1 ? 1 : -1;
  return [
    { tool: 'vector', from: 'o', link: 'crank', relation: 'perpendicular', sense: senseA, size: lengthOf(t.a), name: 'a' },
    { tool: 'line', through: 'a', link: 'rod', relation: 'perpendicular', id: 'l1' },
    { tool: 'line', through: 'o', link: 'rocker', relation: 'perpendicular', id: 'l2' },
    { tool: 'cross', lines: ['l1', 'l2'], name: 'b' }
  ];
}

/** Build the exact construction (for the faint hint and the tests). */
export function solved(t: Target = target()): Construction {
  let h: History = { past: [], present: { points: { o: t.o }, items: [] }, future: [] };
  for (const a of solution(t)) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error('solution step refused: ' + r.reason); h = r.history; }
  return h.present;
}

const sameLine = (c: Construction, id: string, throughName: string, throughPoint: Vec, link: LinkKey): boolean => {
  const i = c.items.find((x) => x.kind === 'line' && x.id === id);
  if (!i || i.kind !== 'line') return false;
  const l = LINKS.find((x) => x.id === i.link)!, want = directionFor(LINKS.find((x) => x.id === link)!, 'perpendicular', 1), got = directionFor(l, i.relation, 1);
  const a = angleBetweenDeg(want, got);
  const p = c.points[i.through];
  return (a <= 2 || a >= 178) && !!p && i.through === throughName && dist(p, throughPoint) < 1e-9;
};

/** The position (0 to 3) of the first step that was done in a way that does not match the model, or null if everything done is right. */
export function firstWrong(c: Construction, t: Target = target()): number | null {
  const a = c.points['a'], b = c.points['b'];
  if (c.items.length >= 1 && (!a || !withinPoint(a, t.a, t.largest))) return 0;
  if (c.items.length >= 2 && !sameLine(c, 'l1', 'a', a!, 'rod')) return 1;
  if (c.items.length >= 3 && !sameLine(c, 'l2', 'o', t.o, 'rocker')) return 2;
  if (c.items.length >= 4 && (!b || !withinPoint(b, t.b, t.largest))) return 3;
  return null;
}
/** The step the learner is at: the number of items drawn so far, or 4 when all are drawn. */
export const stepIndex = (c: Construction): number => Math.min(c.items.length, 4);

export interface Comparison { readonly pass: boolean; readonly measured: number; readonly exact: number; readonly sentence: string; readonly verdict: string }
/** Compare shows the learner's v_B against the model's (K01-A003). Pass is by geometry: the point b within 3 percent of the largest vector (KC4). */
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

/** Turning rates read from the learner's triangle: omega3 = v_BA / AB and omega4 = v_B / O4B, with the sign of the turn (counter-clockwise +). */
export function readOmegas(c: Construction): { omega3: number; omega4: number } | null {
  const a = c.points['a'], b = c.points['b'];
  if (!a || !b) return null;
  const p = poseAt(BUILD_DEG)!, r3 = sub(p.B, p.A), r4 = sub(p.B, [PRESET[3], 0]);
  const w = (r: Vec, v: Vec) => cross([r[0] / 1000, r[1] / 1000], v) / ((r[0] / 1000) ** 2 + (r[1] / 1000) ** 2);
  return { omega3: w(r3, sub(b, a)), omega4: w(r4, b) };
}

/** What the hint ladder shows at this level for the step in question: which words, which link to highlight, whether to draw the faint answer. */
export function hintFor(step: number, level: HintLevel): { text: string; link: LinkKey | null; faint: boolean } | null {
  const s = STEPS[Math.min(Math.max(step, 0), 3)]!;
  if (level === 0) return null;
  if (level === 1) return { text: s.hints.plain, link: null, faint: false };
  if (level === 2) return { text: s.hints.tool, link: s.link, faint: false };
  return { text: s.hints.shown, link: s.link, faint: true };
}
export { nextHint };

/** The step a hint talks about: the first wrong one, or else the next step to do. */
export const hintStep = (c: Construction, t: Target = target()): number => firstWrong(c, t) ?? Math.min(stepIndex(c), 3);

/** The refusal sentences of the kit, in plain words. */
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
