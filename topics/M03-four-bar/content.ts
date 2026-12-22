// M03 written sections: every number of the Solved problems, the Assessment and the worked examples inside Concepts.
// None is typed in. The position science comes from the M03 model (model.ts): margins, classifications, reachable arcs, pose points, angles.
// This file does the plain arithmetic a worked step shows on top of that (sorting and adding the given lengths, squares, cosines of model
// angles, a distance from a model point), so it is not free of calculation; topic SSOT section 2C lists what is done here.
// tests/content.test.ts compares every number with tests/content-reference.mjs, an independent calculation that does not import the model.
// The link lengths are newly authored for this lesson: none is taken from the lecture notes, from the earlier demonstration or from
// the problem drafts in section 3 of the topic SSOT (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md D.7, rights item OI-14).
// DRAFT: wording and numbers have had no faculty review. No inversion is tied to a named machine (chapter SSOT OI-02).
import { queryAt, roles, runOf } from './model';
import type { Classification, FourBarInput } from './model';
import type { Field } from '../../src/shared/learning/grade';
import { choice, f, num } from '../../src/shared/learning/authoring';

const DEG = Math.PI / 180, TAU = 2 * Math.PI;
/** Four link lengths in mm, in their order round the loop. */
export type Loop = readonly [number, number, number, number];
const next = (k: number) => (k % 4) + 1;
/** A model input for a loop with one link fixed and one neighbour driven. The lesson uses one assembly (branch +1), like the Experiment. */
export const bar = (mm: Loop, ground: number, input: number): FourBarInput => ({ lengthsMm: [...mm], groundIndex: ground, inputIndex: input, branch: 1, couplerU: 0.5, couplerV: 0 });
const total = (mm: Loop) => mm[0] + mm[1] + mm[2] + mm[3];
const sorted = (mm: Loop) => [...mm].sort((m, n) => m - n) as [number, number, number, number];

// ---- numbers from the model ----
/** The two length tests. The model gives the closing margin C = (three shorter) - longest and the turning margin G = (middle two) - (shortest + longest);
 * with the total length these give the four sums a learner adds up. */
export function lengthTests(mm: Loop) {
  const run = runOf(bar(mm, 1, 2));
  if (run.closureMarginMm === undefined || run.grashofMarginMm === undefined) throw new Error('M03 content: lengths outside the model');
  const T = total(mm), C = run.closureMarginMm, G = run.grashofMarginMm, closes = C > 0;
  return { longest: (T - C) / 2, shorterThree: (T + C) / 2, closes, flat: C === 0, shortLong: (T - G) / 2, middleTwo: (T + G) / 2, turns: closes && G > 0, borderline: closes && G === 0 };
}

/** The three names this lesson uses. They are used only for loops in which a link can turn fully: books do not agree on a name for a loop in which
 * no link can (some call every such case a double-rocker, some a triple-rocker), so no problem here asks for one (topic SSOT section 2C, question for faculty). */
export const KINDS = ['A double-crank', 'A crank-rocker', 'A double-rocker'] as const;
const kindOf = (c: Classification): number => {
  const i = (['double-crank', 'crank-rocker', 'double-rocker'] as Classification[]).indexOf(c);
  if (i < 0) throw new Error(`M03 content: ${c} has no name in this lesson`);
  return i;
};
/** What the two links pinned to the fixed link do, in plain words. This holds for every loop that closes, whatever a book calls it. */
export const BEHAVIOURS = ['Both turn all the way round', 'One turns all the way round and the other rocks', 'Both only rock'] as const;
const before = (k: number) => ((k + 2) % 4) + 1;
/** How many of the two links pinned to the k-th link (1 to 4) can turn all the way round when that link is fixed: the model is asked about each in turn as the driven link. */
export function turningWithFixed(mm: Loop, ground: number): number {
  return [next(ground), before(ground)].filter(input => runOf(bar(mm, ground, input)).domain?.uninterruptedRotation === true).length;
}
/** An index into BEHAVIOURS for the loop with its k-th link fixed. */
export const behaviourWithFixed = (mm: Loop, ground: number): number => 2 - turningWithFixed(mm, ground);
/** What the loop becomes with its k-th link (1 to 4) fixed: an index into KINDS, from the model's classification. Only for loops in which a link can turn fully. */
export const kindWithFixed = (mm: Loop, ground: number): number => kindOf(runOf(bar(mm, ground, next(ground))).classification);
/** The link (1 to 4) that must be fixed to get the given kind; throws unless exactly one link does. */
export function fixedFor(mm: Loop, kind: number): number {
  const hits = [1, 2, 3, 4].filter(g => kindWithFixed(mm, g) === kind);
  if (hits.length !== 1) throw new Error('M03 content: no single fixed link gives that kind');
  return hits[0]!;
}

/** A linkage written as fixed link OD, input OA, coupler AB, output DB (in that order round the loop), in mm. */
export interface Linkage { readonly OD: number; readonly OA: number; readonly AB: number; readonly DB: number }
const loopOf = (k: Linkage): Loop => [k.OD, k.OA, k.AB, k.DB];
const driven = (k: Linkage) => bar(loopOf(k), 1, 2);

/** The pose at one input angle: the distance from pin A to pivot D and the angle between coupler and output at B (the transmission angle), in mm and degrees. */
export function poseAt(k: Linkage, deg: number) {
  const x = driven(k), q = queryAt(x, deg * DEG), r = roles(x);
  if (q.status !== 'valid' || !q.A || !q.B || q.mu === undefined) throw new Error(`M03 content: ${q.status} at ${deg} degrees`);
  return { AD: Math.hypot(r.g - q.A[0], q.A[1]), mu: q.mu / DEG, A: q.A, B: q.B };
}

/** The swing of the output of a crank-rocker. The model is asked for the reachable arc of the output as if it were the driven link:
 * that arc is exactly the range the output can stand in. Angles are at D, between DO and DB, in degrees. */
export function swingOf(k: Linkage) {
  const input = runOf(driven(k));
  if (input.classification !== 'crank-rocker' || !input.domain?.uninterruptedRotation) throw new Error('M03 content: the input of this linkage does not turn fully');
  const x = bar(loopOf(k), 1, 4), run = runOf(x), d = run.domain, r = run.rolesMm;
  if (!d || !r || d.intervals.length !== 2) throw new Error('M03 content: the output has no single swing');
  // In this turned-round view the model's "coupler" is still AB and its "output" is the crank OA: at each end of the arc they are in one line.
  const ends = [TAU - d.beta, TAU - d.alpha].map(theta => {
    const q = queryAt(x, theta);
    if (q.status !== 'event-limited' || !q.B || q.mu === undefined) throw new Error('M03 content: no pose at the end of the swing');
    // The model draws this view from D toward O; half a turn about the middle of OD puts it back in the lesson's frame. q.B is the crank pin A.
    const A: readonly [number, number] = [r.g - q.B[0], -q.B[1]];
    return { inputDeg: ((Math.atan2(A[1], A[0]) / DEG) + 360) % 360, inLine: Math.min(q.mu, Math.PI - q.mu) < 1e-9 };
  });
  return { far: r.b + r.c, near: Math.abs(r.b - r.c), angleFar: d.beta / DEG, angleNear: d.alpha / DEG, swing: (d.beta - d.alpha) / DEG, inputDegs: [ends[0]!.inputDeg, ends[1]!.inputDeg] as const, crankAndCouplerInLine: ends.every(e => e.inLine) };
}

// ---- what a problem is ----
/** A drawing of one linkage, made from the model's poses (Figure.tsx draws it and solves nothing). */
export interface FigureSpec {
  readonly mm: Loop; readonly ground: number; readonly input: number;
  /** Input angles to draw, in degrees; the first is the main pose, any others are drawn faintly. */
  readonly degs: readonly number[];
  /** 'roles' draws one link fixed: fixed-pivot supports under its two pins and the Experiment's colours. 'plain' draws the loop with no link fixed:
   * every link the same line and no supports, for problems that ask which link is fixed or what a link does. `ground` then only sets which link lies along the bottom. */
  readonly look: 'roles' | 'plain';
  readonly letters?: boolean; readonly diagonal?: boolean; readonly angle?: boolean; readonly mirror?: boolean;
  readonly alt: string; readonly caption: string;
}
export interface Task {
  /** Stable id (topic SSOT section 2C). Never shown to the learner. */
  readonly id: string;
  readonly kind: 'worked' | 'practice' | 'question';
  /** Which of the four outcomes of lesson.ts the problem belongs to (1 to 4). */
  readonly outcome: 1 | 2 | 3 | 4;
  readonly title: string;
  readonly prompt: string;
  readonly given: readonly string[];
  readonly fields: readonly Field[];
  /** Worked example: the steps, shown one at a time. Practice: the solution, offered after a first check. */
  readonly steps?: readonly string[];
  readonly hint: string;
  /** Said when an answer is wrong: what to check, without giving the answer. */
  readonly slip: string;
  /** Said when every answer is right. */
  readonly explanation: string;
  readonly figure?: FigureSpec;
}

const MM = { abs: 0.5 } as const, ANGLE = { abs: 0.5 } as const; // accepted rounding of a learner's answer: half a millimetre, half a degree
const YESNO = ['Yes', 'No'] as const;
const list = (v: readonly number[]) => v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1];
const lengthsOf = (k: Linkage) => [`Fixed link OD = ${k.OD} mm`, `Input OA = ${k.OA} mm`, `Coupler AB = ${k.AB} mm`, `Output DB = ${k.DB} mm`];
const sq = (n: number) => `${n}²`;
/** A number with a true minus sign. */
const signed = (n: number, d: number) => f(n, d).replace('-', '−');

// ---- outcome 1: the pose at one input angle ----
function poseFigure(k: Linkage, deg: number, hidden: boolean): FigureSpec {
  return { mm: loopOf(k), ground: 1, input: 2, degs: [deg], look: 'roles', letters: true, diagonal: true, angle: !hidden,
    alt: `Four-bar linkage with fixed link OD ${k.OD} mm, input OA ${k.OA} mm at ${deg} degrees, coupler AB ${k.AB} mm and output DB ${k.DB} mm. A dashed line joins A to D.`,
    caption: `The linkage at an input angle of ${deg}°, drawn to scale. The dashed line is AD.${hidden ? '' : ' The arc marks the angle at B.'}` };
}
function poseSteps(k: Linkage, deg: number): string[] {
  const p = poseAt(k, deg), ad2 = p.AD * p.AD, cosMu = Math.cos(p.mu * DEG), ad = f(p.AD, 1);
  return [
    'The input angle puts pin A in a known place. Triangle O, A, D then has two known sides and the angle between them.',
    `Cosine rule: AD² = ${sq(k.OD)} + ${sq(k.OA)} − 2 × ${k.OD} × ${k.OA} × cos ${deg}° = ${f(ad2, 0)}.`,
    `So AD = √${f(ad2, 0)} = ${ad} mm.`,
    `Triangle A, B, D now has three known sides: ${k.AB}, ${k.DB} and ${ad} mm.`,
    `Cosine rule at B: cos(angle) = (${sq(k.AB)} + ${sq(k.DB)} − ${f(ad2, 0)}) / (2 × ${k.AB} × ${k.DB}) = ${signed(cosMu, 4)}.`,
    `The angle between the coupler and the output is ${f(p.mu, 1)}°.`,
  ];
}
function poseFields(k: Linkage, deg: number): Field[] {
  const p = poseAt(k, deg);
  return [num('AD', 'Distance from pin A to pivot D', 'mm', p.AD, 1, MM), num('mu', 'Angle between the coupler and the output at B', '°', p.mu, 1, ANGLE)];
}
const POSE_PROMPT = 'The input is turned to the angle given. How far is pin A from pivot D? What is the angle between the coupler and the output at pin B?';

// ---- outcome 2: can the links close, can a link turn fully ----
function testFields(mm: Loop): Field[] {
  const t = lengthTests(mm);
  return [num('three', 'The three shorter links added together', 'mm', t.shorterThree, 0, MM), choice('closes', 'Can the four links close into a loop?', YESNO, t.closes ? 0 : 1),
    num('sl', 'Shortest link + longest link', 'mm', t.shortLong, 0, MM), num('pq', 'The other two links added together', 'mm', t.middleTwo, 0, MM), choice('turns', 'Can a link turn all the way round?', YESNO, t.turns ? 0 : 1)];
}
function testSteps(mm: Loop): string[] {
  const t = lengthTests(mm), [s, p, q, l] = sorted(mm);
  return [
    `Closing first. The longest link is ${l} mm. The other three add up to ${s} + ${p} + ${q} = ${f(t.shorterThree, 0)} mm.`,
    t.closes ? `${l} is less than ${f(t.shorterThree, 0)}, so the four links can close into a loop.` : `${l} is not less than ${f(t.shorterThree, 0)}, so the four links cannot close into a loop.`,
    `Now the turning rule. Shortest + longest = ${s} + ${l} = ${f(t.shortLong, 0)} mm.`,
    `The other two add up to ${p} + ${q} = ${f(t.middleTwo, 0)} mm.`,
    t.turns ? `${f(t.shortLong, 0)} is less than ${f(t.middleTwo, 0)}, so the shortest link can turn all the way round relative to the links pinned to it.`
      : `${f(t.shortLong, 0)} is more than ${f(t.middleTwo, 0)}, so no link can turn all the way round. Every link only rocks.`,
  ];
}
function loopFigure(mm: Loop): FigureSpec {
  return { mm, ground: 1, input: 2, degs: [firstPose(mm)], look: 'plain',
    alt: `Four links of ${list(mm)} mm pinned end to end in a closed loop, in that order.`, caption: `The four links in their order round the loop: ${list(mm)} mm. No link is marked as fixed.` };
}
/** A whole-degree input angle that has a pose, for a drawing that only has to show the loop. */
function firstPose(mm: Loop): number {
  const x = bar(mm, 1, 2);
  for (const d of [60, 75, 90, 105, 120, 45, 30, 135, 150]) if (queryAt(x, d * DEG).status === 'valid') return d;
  throw new Error('M03 content: no pose to draw');
}

// ---- outcome 3: fix a different link ----
const fixedLabel = (mm: Loop, g: number) => `With the ${mm[g - 1]} mm link fixed, what is the linkage?`;
function inversionSteps(mm: Loop): string[] {
  const t = lengthTests(mm), [s, p, q, l] = sorted(mm), at = mm.indexOf(s) + 1, before = mm[(at + 2) % 4]!, after = mm[at % 4]!, opposite = mm[(at + 1) % 4]!;
  // The sentences below name the cases in words: each is checked against the model's own classification before it is printed.
  const says = (g: number, kind: number) => { if (!t.turns || kindWithFixed(mm, g) !== kind) throw new Error('M03 content: step disagrees with the model'); };
  says(at, 0); says(next(at), 1); says(next(next(at)), 2); says(next(next(next(at))), 1);
  return [
    `Test the lengths first: ${s} + ${l} = ${f(t.shortLong, 0)} mm is less than ${p} + ${q} = ${f(t.middleTwo, 0)} mm, so a link can turn fully.`,
    `The shortest link is ${s} mm. In the loop its neighbours are the ${before} mm and ${after} mm links.`,
    `The ${opposite} mm link is opposite the shortest.`,
    `Fix the ${s} mm link: both links pinned to it turn all the way round. This is a double-crank.`,
    `Fix the ${before} mm or the ${after} mm link: the ${s} mm link turns all the way round and the other link on the fixed link rocks. This is a crank-rocker.`,
    `Fix the ${opposite} mm link: both links pinned to it only rock. This is a double-rocker.`,
  ];
}
const whichLink = (mm: Loop) => mm.map(l => `The ${l} mm link`);

// ---- outcome 4: how far the output swings ----
function swingFields(k: Linkage): Field[] {
  const s = swingOf(k);
  return [num('far', 'Longest distance from O to B', 'mm', s.far, 0, MM), num('near', 'Shortest distance from O to B', 'mm', s.near, 0, MM), num('swing', 'Swing of the output', '°', s.swing, 1, ANGLE)];
}
function swingSteps(k: Linkage): string[] {
  const s = swingOf(k), cosAt = (deg: number) => signed(Math.cos(deg * DEG), 4);
  swingDifference(s); // the last step prints the same subtraction: refuse a set whose rounded angles would not agree
  return [
    'The output is at an end of its swing when the input and the coupler lie in one straight line.',
    `Stretched out, the distance from O to B is ${k.AB} + ${k.OA} = ${f(s.far, 0)} mm.`,
    `Folded over each other, it is ${k.AB} − ${k.OA} = ${f(s.near, 0)} mm.`,
    `At the first end, triangle O, D, B has sides ${k.OD}, ${k.DB} and ${f(s.far, 0)} mm.`,
    `Cosine rule at D: (${sq(k.OD)} + ${sq(k.DB)} − ${sq(s.far)}) / (2 × ${k.OD} × ${k.DB}) = ${cosAt(s.angleFar)}, so the angle at D is ${f(s.angleFar, 2)}°.`,
    `At the other end the sides are ${k.OD}, ${k.DB} and ${f(s.near, 0)} mm. The same rule gives ${cosAt(s.angleNear)}, so the angle at D is ${f(s.angleNear, 2)}°.`,
    `The swing is ${f(s.angleFar, 2)}° − ${f(s.angleNear, 2)}° = ${f(s.swing, 2)}°, about ${f(s.swing, 1)}°.`,
  ];
}
/** The closing sentence of a swing: the two end angles are printed to two decimals, and so is their difference, so the learner's own subtraction agrees.
 * Throws if rounding ever made the printed numbers disagree, rather than print a subtraction that is off by a digit. */
function swingDifference(s: ReturnType<typeof swingOf>): string {
  const far = +f(s.angleFar, 2), near = +f(s.angleNear, 2);
  if (f(far - near, 2) !== f(s.swing, 2)) throw new Error('M03 content: the printed end angles do not subtract to the printed swing');
  return `The swing is their difference, ${f(s.swing, 2)}°, about ${f(s.swing, 1)}°.`;
}
function swingFigure(k: Linkage, ends: boolean): FigureSpec {
  const s = swingOf(k);
  return { mm: loopOf(k), ground: 1, input: 2, degs: ends ? [s.inputDegs[0], s.inputDegs[1]] : [60], look: 'roles', letters: true,
    alt: ends ? `Four-bar linkage drawn at the two ends of the output's swing. At each end the input OA and the coupler AB lie in one straight line.` : `Four-bar linkage with fixed link OD ${k.OD} mm, input OA ${k.OA} mm, coupler AB ${k.AB} mm and output DB ${k.DB} mm.`,
    caption: ends ? 'The two ends of the swing, drawn to scale. The faint pose is the folded one.' : 'The linkage in an ordinary position, drawn to scale.' };
}

// ---- the problems ----
const W1: Linkage = { OD: 100, OA: 40, AB: 90, DB: 70 }, P1: Linkage = { OD: 120, OA: 50, AB: 100, DB: 80 };
const W2: Loop = [35, 95, 75, 90], P2: Loop = [50, 120, 65, 90];
const W3: Loop = [40, 100, 80, 90], P3: Loop = [70, 110, 45, 95];

export const worked: readonly Task[] = [
  { id: 'M03-P007', kind: 'worked', outcome: 1, title: 'Where are the links at one input angle?', prompt: POSE_PROMPT, given: [...lengthsOf(W1), 'Input angle 60°, measured at O from the line OD'],
    fields: poseFields(W1, 60), steps: poseSteps(W1, 60), hint: '', slip: '', explanation: '', figure: poseFigure(W1, 60, false) },
  { id: 'M03-P008', kind: 'worked', outcome: 2, title: 'Can the links close, and can one turn fully?', prompt: `Four links measure ${list(W2)} mm. Can they close into a loop? Can any link turn all the way round?`, given: [`Link lengths ${list(W2)} mm`],
    fields: testFields(W2), steps: testSteps(W2), hint: '', slip: '', explanation: '' },
  { id: 'M03-P009', kind: 'worked', outcome: 3, title: 'Fix each link in turn', prompt: `Four links are pinned in a loop in this order: ${list(W3)} mm. What does the linkage become when each link is fixed in turn?`, given: [`Order round the loop: ${list(W3)} mm`],
    fields: [1, 2, 3, 4].map(g => choice('fix' + g, fixedLabel(W3, g), KINDS, kindWithFixed(W3, g))), steps: inversionSteps(W3), hint: '', slip: '', explanation: '', figure: loopFigure(W3) },
  { id: 'M03-P010', kind: 'worked', outcome: 4, title: 'How far does the output swing?', prompt: 'The input of this linkage turns all the way round. Through what angle does the output swing?', given: lengthsOf(W1),
    fields: swingFields(W1), steps: swingSteps(W1), hint: '', slip: '', explanation: '', figure: swingFigure(W1, true) },
];

export const practice: readonly Task[] = [
  { id: 'M03-P011', kind: 'practice', outcome: 1, title: 'Where are the links at one input angle?', prompt: POSE_PROMPT, given: [...lengthsOf(P1), 'Input angle 90°, measured at O from the line OD'],
    fields: poseFields(P1, 90), steps: poseSteps(P1, 90), hint: 'Start with triangle O, A, D. At 90° the cosine is zero, so the last term of the cosine rule drops out.',
    slip: 'Use the angle at B, between the coupler and the output. It is not the angle at A or at D.', explanation: 'A right angle at O gives AD from two squares. The three sides of triangle A, B, D then give the angle at B.', figure: poseFigure(P1, 90, true) },
  { id: 'M03-P012', kind: 'practice', outcome: 2, title: 'Can the links close, and can one turn fully?', prompt: `Four links measure ${list(P2)} mm. Can they close into a loop? Can any link turn all the way round?`, given: [`Link lengths ${list(P2)} mm`],
    fields: testFields(P2), steps: testSteps(P2), hint: 'Do the closing test first. For the turning rule, add the shortest link to the longest link.',
    slip: 'Add the shortest link to the longest link, not to its neighbour. Then compare with the other two.', explanation: 'The links close, but shortest + longest is more than the other two. Every link only rocks, whichever link is fixed.' },
  { id: 'M03-P013', kind: 'practice', outcome: 3, title: 'Fix a different link', prompt: `Four links are pinned in a loop in this order: ${list(P3)} mm. A link can turn fully, because ${sorted(P3)[0]} + ${sorted(P3)[3]} is less than ${sorted(P3)[1]} + ${sorted(P3)[2]}.`, given: [`Order round the loop: ${list(P3)} mm`],
    fields: [choice('fix1', fixedLabel(P3, 1), KINDS, kindWithFixed(P3, 1)), choice('fix2', fixedLabel(P3, 2), KINDS, kindWithFixed(P3, 2)), choice('both', 'Which link must be fixed so that both links pinned to it turn all the way round?', whichLink(P3), fixedFor(P3, 0) - 1)],
    steps: inversionSteps(P3), hint: 'Find the shortest link in the loop. Then ask where the fixed link sits: on it, next to it or opposite it.',
    slip: 'Read "next to" and "opposite" from the order round the loop, not from a sorted list.', explanation: 'The fixed link is named by where it sits relative to the shortest link in the loop.', figure: loopFigure(P3) },
  { id: 'M03-P014', kind: 'practice', outcome: 4, title: 'How far does the output swing?', prompt: 'The input of this linkage turns all the way round. Through what angle does the output swing?', given: lengthsOf(P1),
    fields: swingFields(P1), steps: swingSteps(P1), hint: 'At each end of the swing the input and the coupler are in one line. That gives two distances from O to B.',
    slip: 'Use coupler + input and coupler − input as the side OB of triangle O, D, B. Take the angle at D each time.', explanation: 'Two triangles with the same two sides at D give the two end angles. Their difference is the swing.', figure: swingFigure(P1, false) },
];

const Q1: Loop = [115, 45, 105, 80], Q2: Linkage = { OD: 110, OA: 45, AB: 95, DB: 75 }, Q3: Loop = [25, 60, 45, 140], Q4: Loop = [55, 130, 85, 105];
const Q5: Loop = [60, 35, 80, 70], Q6: Loop = [65, 40, 100, 50], Q7: Linkage = { OD: 90, OA: 30, AB: 85, DB: 60 }, Q8: Linkage = { OD: 105, OA: 35, AB: 100, DB: 75 };
const q1 = roles(bar(Q1, 1, 2)), t3 = lengthTests(Q3), t4 = lengthTests(Q4), t6 = lengthTests(Q6), s7 = swingOf(Q7), s8 = swingOf(Q8);

export const questions: readonly Task[] = [
  { id: 'M03-P015', kind: 'question', outcome: 1, title: 'Name the links', prompt: `Four links are pinned in a loop in this order: ${list(Q1)} mm. The ${Q1[0]} mm link is fixed and the ${Q1[1]} mm link is turned by hand.`, given: [],
    fields: [choice('coupler', 'Which link is the coupler?', whichLink(Q1), Q1.indexOf(q1.b)), choice('output', 'Which link is the output?', whichLink(Q1), Q1.indexOf(q1.c))],
    hint: 'The coupler is the only link that is not pinned to the fixed link.', slip: 'Look for the link that does not touch the fixed link. The output is the other link that does.',
    explanation: `The ${q1.b} mm link is opposite the fixed link, so it is the coupler. The ${q1.c} mm link is the other link on the fixed link, so it is the output.`,
    figure: { mm: Q1, ground: 1, input: 2, degs: [firstPose(Q1)], look: 'plain', alt: `Four links of ${list(Q1)} mm pinned end to end in a closed loop, in that order.`, caption: 'The four links in their order round the loop. No link is marked.' } },
  { id: 'M03-P016', kind: 'question', outcome: 1, title: 'A pose at 120°', prompt: POSE_PROMPT, given: [...lengthsOf(Q2), 'Input angle 120°, measured at O from the line OD'],
    fields: poseFields(Q2, 120), hint: 'cos 120° = −0.5, so the last term of the cosine rule is added.', slip: 'Check the sign of cos 120°. Then use the angle at B, between the coupler and the output.',
    explanation: 'With the input past 90°, pin A is far from D. The coupler and the output open out to more than a right angle.', figure: poseFigure(Q2, 120, true) },
  { id: 'M03-P017', kind: 'question', outcome: 2, title: 'Will they close?', prompt: `Four links measure ${list(Q3)} mm.`, given: [],
    fields: [num('three', 'The three shorter links added together', 'mm', t3.shorterThree, 0, MM), choice('closes', 'Can the four links close into a loop?', YESNO, t3.closes ? 0 : 1)],
    hint: 'Lay the three shorter links end to end in a straight line. Is that longer than the longest link?', slip: 'Add the three shorter links and compare the total with the longest link.',
    explanation: `The three shorter links reach only ${f(t3.shorterThree, 0)} mm. That is less than the ${f(t3.longest, 0)} mm link, so the ends can never meet.` },
  { id: 'M03-P018', kind: 'question', outcome: 2, title: 'Will a link turn fully?', prompt: `Four links measure ${list(Q4)} mm. They can close into a loop.`, given: [],
    fields: [num('sl', 'Shortest link + longest link', 'mm', t4.shortLong, 0, MM), num('pq', 'The other two links added together', 'mm', t4.middleTwo, 0, MM), choice('turns', 'Can a link turn all the way round?', YESNO, t4.turns ? 0 : 1)],
    hint: 'Sort the four lengths first. The turning rule uses the two ends of the sorted list against the two in the middle.', slip: 'Add the shortest link to the longest link, not to its neighbour. Then compare with the other two.',
    explanation: `${f(t4.shortLong, 0)} mm is less than ${f(t4.middleTwo, 0)} mm, but only just. The shortest link can still turn all the way round.` },
  { id: 'M03-P019', kind: 'question', outcome: 3, title: 'Which case is it?', prompt: `Four links are pinned in a loop in this order: ${list(Q5)} mm. A link can turn fully, because ${sorted(Q5)[0]} + ${sorted(Q5)[3]} is less than ${sorted(Q5)[1]} + ${sorted(Q5)[2]}.`, given: [],
    fields: [choice('fix4', fixedLabel(Q5, 4), KINDS, kindWithFixed(Q5, 4)), choice('both', 'Which link must be fixed so that both links pinned to it turn all the way round?', whichLink(Q5), fixedFor(Q5, 0) - 1)],
    hint: 'Find the shortest link in the loop. Then ask where the fixed link sits: on it, next to it or opposite it.', slip: 'Read "next to" and "opposite" from the order round the loop, not from a sorted list.',
    explanation: `The ${Q5[3]} mm link is opposite the shortest link, so both links pinned to it rock. Fixing the shortest link itself lets both its neighbours turn.`, figure: loopFigure(Q5) },
  { id: 'M03-P020', kind: 'question', outcome: 3, title: 'Fix a link and say what moves', prompt: `Four links are pinned in a loop in this order: ${list(Q6)} mm. They can close into a loop. The ${Q6[0]} mm link is fixed.`, given: [],
    fields: [num('sl', 'Shortest link + longest link', 'mm', t6.shortLong, 0, MM), num('pq', 'The other two links added together', 'mm', t6.middleTwo, 0, MM),
      choice('does', `With the ${Q6[0]} mm link fixed, what do the two links pinned to it do?`, BEHAVIOURS, behaviourWithFixed(Q6, 1)),
      choice('other', 'Is there a different link you could fix so that a link turns all the way round?', YESNO, [2, 3, 4].some(g => turningWithFixed(Q6, g) > 0) ? 0 : 1)],
    hint: 'Apply the turning rule to the four lengths before you look at the fixed link.', slip: 'Test the lengths before you look at where the fixed link sits.',
    explanation: `${f(t6.shortLong, 0)} mm is more than ${f(t6.middleTwo, 0)} mm, so no link can turn all the way round. Both links on the fixed link only rock, whichever link is fixed.`, figure: loopFigure(Q6) },
  { id: 'M03-P021', kind: 'question', outcome: 4, title: 'Swing of the output', prompt: 'The input of this linkage turns all the way round. Through what angle does the output swing?', given: lengthsOf(Q7),
    fields: [num('swing', 'Swing of the output', '°', s7.swing, 1, ANGLE)],
    hint: `At the ends of the swing, pin B is at its furthest from O and at its nearest. Those two distances are ${f(s7.far, 0)} mm and ${f(s7.near, 0)} mm.`,
    slip: 'Each end of the swing gives a triangle O, D, B with three known sides. Take the angle at D each time, then subtract.',
    explanation: `The angle at D is ${f(s7.angleFar, 2)}° at one end and ${f(s7.angleNear, 2)}° at the other. ${swingDifference(s7)}`, figure: swingFigure(Q7, false) },
  { id: 'M03-P022', kind: 'question', outcome: 4, title: 'The ends of the swing', prompt: 'The input of this linkage turns all the way round and the output rocks.', given: lengthsOf(Q8),
    fields: [choice('line', 'At each end of the swing, which two links lie in one straight line?', ['The input and the coupler', 'The coupler and the output', 'The input and the fixed link'], s8.crankAndCouplerInLine ? 0 : 1),
      num('far', 'Longest distance from O to B', 'mm', s8.far, 0, MM), num('near', 'Shortest distance from O to B', 'mm', s8.near, 0, MM)],
    hint: 'Pin B is furthest from O at one end of the swing and nearest to O at the other. Sketch both ends before you choose.',
    slip: 'Sketch the linkage where the output stops and turns back. See which two links have fallen into one line, then use their lengths.',
    explanation: 'The input and the coupler are stretched out at one end of the swing and folded over each other at the other.', figure: swingFigure(Q8, false) },
];

// ---- worked numbers inside Concepts and the Recap ----
const closeNo: Loop = [20, 45, 50, 130], closeFlat: Loop = [30, 40, 50, 120], turnYes: Loop = [45, 80, 100, 110], turnNo: Loop = [50, 60, 70, 100];
function closeLine(mm: Loop): string {
  const t = lengthTests(mm), [s, p, q, l] = sorted(mm), sum = `${s} + ${p} + ${q} = ${f(t.shorterThree, 0)} mm`;
  return t.closes ? `Links of ${list(sorted(mm))} mm: ${sum}, more than ${l} mm, so they can close.`
    : t.flat ? `${sum}, exactly the longest link. The links can only lie in one straight line.`
      : `Links of ${list(sorted(mm))} mm: the three shorter add up to ${sum}. That is less than ${l} mm, so they cannot close.`;
}
function turnLine(mm: Loop, lead: boolean): string {
  const t = lengthTests(mm), [s, p, q, l] = sorted(mm);
  if (!t.closes || t.borderline) throw new Error('M03 content: not an example of the turning rule');
  const sums = `${s} + ${l} = ${f(t.shortLong, 0)} mm ${t.turns ? 'is less than' : 'is more than'} ${p} + ${q} = ${f(t.middleTwo, 0)} mm`;
  return (lead ? `Links of ${list(sorted(mm))} mm: ` : t.turns ? 'Yes. ' : 'No. ') + sums + (t.turns ? ', so a link can turn all the way round.' : ', so every link only rocks.');
}
export const examples = {
  anatomy: { mm: loopOf(W1), ground: 1, input: 2, degs: [60], look: 'roles', letters: true, alt: `Four-bar linkage: fixed link OD, input OA, coupler AB and output DB, with the pins lettered O, A, B and D.`, caption: 'A four-bar linkage. O and D are fixed pins. A and B move.' } as FigureSpec,
  twoShapes: { mm: loopOf(W1), ground: 1, input: 2, degs: [60], look: 'roles', letters: true, diagonal: true, mirror: true, alt: 'The same four links at the same input angle, drawn in both possible shapes: pin B above the line AD and pin B below it.', caption: 'One input angle, two possible shapes. The faint one is the other shape.' } as FigureSpec,
  swingEnds: swingFigure(W1, true),
  closeNo: closeLine(closeNo), closeFlatQuestion: `Links of ${list(closeFlat)} mm. Can they close into a loop that moves?`, closeFlatAnswer: 'No. ' + closeLine(closeFlat),
  turnYes: turnLine(turnYes, true), turnNoQuestion: `Links of ${list(turnNo)} mm. Can a link turn all the way round?`, turnNoAnswer: turnLine(turnNo, false),
  /** The loops behind the lines above, for the content test. */
  loops: { closeNo, closeFlat, turnYes, turnNo },
} as const;

/** Every length set used in the written sections, for the test that none is a set from the notes or from the earlier drafts. */
export const authoredLoops: readonly Loop[] = [loopOf(W1), loopOf(P1), W2, P2, W3, P3, Q1, loopOf(Q2), Q3, Q4, Q5, Q6, loopOf(Q7), loopOf(Q8), closeNo, closeFlat, turnYes, turnNo];
/** The cases behind the problems, so the test can recompute each one without reading the wording. */
export const cases = { W1, P1, W2, P2, W3, P3, Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8 } as const;
