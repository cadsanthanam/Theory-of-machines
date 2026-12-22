// M04 written sections: Solved problems (two worked, two practice) and Assessment (four items), for the in-line slider-crank only
// (frame fixed, line of stroke through the crank pivot). Nothing here is about fixing a different link (chapter SSOT OI-02).
// Every number the learner is marked against, and every number printed in a worked step, is computed here from the M04 model (model.ts).
// tests/content.test.ts compares each one with tests/content-reference.json, written by tests/content-reference.mjs, which does not import the model.
// The dimensions are newly authored for these pages (chapter SSOT OI-14); none is taken from a lecture-note problem. Wording is draft and has had no faculty review.
// Ids start at 101 so that they cannot be mistaken for the ids of the unported 4 December manuscript (P001 to P021, A001 to A004).
import { queryAt, runOf } from './model';
import type { Problem } from '../../src/shared/learning/types';
import { choice, f, item, num } from '../../src/shared/learning/authoring';

const MM = 1000, DEG = Math.PI / 180;
/** Marked lengths are accepted within half a percent, or half the last printed digit where that is wider (shared grade.ts). */
// Feedback: the shared page shows `slip` after the label of the first wrong field, whichever field that is, and shows no hint for a question.
// So a question's slip names what to look at again and never states a choice, a formula or a route.
const TOL = { tol: 0.005 } as const;

/** One pose of the in-line slider-crank, in millimetres. O is the crank pivot, A the crank pin, B the piston pin, C the foot of the perpendicular from A to the line of stroke. */
export interface Position { readonly oc: number; readonly ac: number; readonly cb: number; readonly x: number; readonly A: readonly [number, number] }
/** Throws on a pose the model cannot give, so a bad dimension fails the tests and never reaches a learner. */
export function position(rMm: number, lMm: number, thetaDeg: number): Position {
  const q = queryAt({ r: rMm / MM, l: lMm / MM, e: 0, branch: 1 }, thetaDeg * DEG);
  if (q.status !== 'valid') throw new Error(`M04 content: ${q.status} for crank ${rMm}, rod ${lMm} at ${thetaDeg} degrees`);
  return { oc: q.A![0] * MM, ac: Math.abs(q.A![1]) * MM, cb: q.p! * MM, x: q.x! * MM, A: [q.A![0] * MM, q.A![1] * MM] };
}
export interface Ends { readonly far: number; readonly near: number; readonly stroke: number; readonly mid: number }
/** The two dead centres (piston pin from the crank pivot), the stroke and the middle of the stroke, in millimetres. */
export function ends(rMm: number, lMm: number): Ends {
  const run = runOf({ r: rMm / MM, l: lMm / MM, e: 0, branch: 1 });
  if (run.classification !== 'regular') throw new Error(`M04 content: ${run.classification} for crank ${rMm}, rod ${lMm}`);
  return { far: run.xMax! * MM, near: run.xMin! * MM, stroke: run.stroke! * MM, mid: ((run.xMax! + run.xMin!) / 2) * MM };
}

const LINE = 'Line of stroke through the crank pivot O';
const angle = (deg: number) => `Crank angle ${deg}°, measured from the line of stroke with 0° pointing at the piston`;
const xField = (x: number) => num('x', 'Piston pin B from the crank pivot O', 'mm', x, 1, TOL);
const acField = (ac: number) => num('ac', 'Crank pin A from the line of stroke (AC)', 'mm', ac, 1, TOL);
const cbField = (cb: number) => num('cb', 'Rod measured along the line of stroke (CB)', 'mm', cb, 1, TOL);
const farField = (v: number) => num('far', 'Piston pin from O at the extended dead centre', 'mm', v, 0, TOL);
const nearField = (v: number) => num('near', 'Piston pin from O at the folded dead centre', 'mm', v, 0, TOL);
const strokeField = (v: number) => num('stroke', 'Stroke', 'mm', v, 0, TOL);

// ---- Solved problems ----
/** The linkages of the four solved problems, in millimetres and degrees. The reference script states the same givens independently. */
export const CASES = {
  W1: { r: 45, l: 165, deg: 60 }, P1: { r: 32, l: 115, deg: 130 },
  W2: { r: 55, l: 185, deg: 90 }, P2: { r: 48, l: 172 },
  T1: { r: 38, l: 135, deg: 75 }, T2: { r: 52, l: 178, deg: 215 },
  T3: { r: 58, l: 205, longer: 10 }, T4: { r: 44, l: 187 },
} as const;

const w1 = position(CASES.W1.r, CASES.W1.l, CASES.W1.deg);
const W1: Problem = {
  id: 'M04-P101', kind: 'worked', lo: 'LO1', slip: '', explanation: '',
  prompt: 'The crank of a slider-crank has turned to the angle given. Find how far the piston pin B is from the crank pivot O.',
  given: [`Crank OA = ${CASES.W1.r} mm`, `Rod AB = ${CASES.W1.l} mm`, angle(CASES.W1.deg), LINE],
  fields: [num('oc', 'Crank measured along the line of stroke (OC)', 'mm', w1.oc, 1, TOL), acField(w1.ac), cbField(w1.cb), xField(w1.x)],
  methods: [{ name: 'With two right triangles', steps: [
    'Sketch O, the crank pin A and the piston pin B. Drop a perpendicular from A to the line of stroke. Call its foot C.',
    `In triangle OCA: OC = ${CASES.W1.r} × cos ${CASES.W1.deg}° = ${f(w1.oc, 2)} mm.`,
    `In the same triangle: AC = ${CASES.W1.r} × sin ${CASES.W1.deg}° = ${f(w1.ac, 2)} mm.`,
    `In triangle ACB the rod is the longest side. So CB = √(${CASES.W1.l}² − ${f(w1.ac, 2)}²) = ${f(w1.cb, 2)} mm.`,
    `Add the two parts along the line: x = OC + CB = ${f(w1.oc, 2)} + ${f(w1.cb, 2)} = ${f(w1.x, 2)} mm.`,
    `Check: CB is a little shorter than the ${CASES.W1.l} mm rod, because the rod is tilted.`,
  ] }],
};

const p1 = position(CASES.P1.r, CASES.P1.l, CASES.P1.deg);
const P1: Problem = {
  id: 'M04-P102', kind: 'practice', lo: 'LO1',
  prompt: 'The crank has turned past a quarter turn. Find how far the piston pin B is from the crank pivot O.',
  given: [`Crank OA = ${CASES.P1.r} mm`, `Rod AB = ${CASES.P1.l} mm`, angle(CASES.P1.deg), LINE],
  fields: [acField(p1.ac), cbField(p1.cb), xField(p1.x)],
  hint: `cos ${CASES.P1.deg}° is negative. C then lies on the far side of O from the piston, so that length is taken away from CB.`,
  slip: 'Find AC = r sin θ first. Then CB = √(l² − AC²). Then x = r cos θ + CB, with cos θ negative here.',
  explanation: `AC = ${f(p1.ac, 1)} mm, CB = ${f(p1.cb, 1)} mm and x = ${f(p1.x, 1)} mm.`,
};

const w2 = ends(CASES.W2.r, CASES.W2.l), w2q = position(CASES.W2.r, CASES.W2.l, CASES.W2.deg), w2past = w2.mid - w2q.x;
const W2: Problem = {
  id: 'M04-P103', kind: 'worked', lo: 'LO2', slip: '', explanation: '',
  prompt: 'Find the two dead centres and the stroke of this slider-crank. Then find where the piston pin is after a quarter turn of the crank.',
  given: [`Crank OA = ${CASES.W2.r} mm`, `Rod AB = ${CASES.W2.l} mm`, LINE],
  fields: [farField(w2.far), nearField(w2.near), strokeField(w2.stroke), num('mid', 'Piston pin from O at mid-stroke', 'mm', w2.mid, 0, TOL),
    num('quarter', `Piston pin from O at ${CASES.W2.deg}°`, 'mm', w2q.x, 1, TOL), num('past', `Distance past mid-stroke at ${CASES.W2.deg}°, toward the crank`, 'mm', w2past, 1, TOL)],
  methods: [{ name: 'Step by step', steps: [
    `Extended dead centre: crank and rod are stretched out in one line. x = ${CASES.W2.l} + ${CASES.W2.r} = ${f(w2.far, 0)} mm.`,
    `Folded dead centre: the rod lies back over the crank. x = ${CASES.W2.l} − ${CASES.W2.r} = ${f(w2.near, 0)} mm.`,
    `Stroke = ${f(w2.far, 0)} − ${f(w2.near, 0)} = ${f(w2.stroke, 0)} mm. That is twice the ${CASES.W2.r} mm crank.`,
    `Mid-stroke is half way between the two: (${f(w2.far, 0)} + ${f(w2.near, 0)}) / 2 = ${f(w2.mid, 0)} mm. That is the rod length.`,
    `At ${CASES.W2.deg}° OC = ${CASES.W2.r} × cos ${CASES.W2.deg}° = 0, and the crank pin is ${f(w2q.ac, 0)} mm from the line of stroke. So x = 0 + √(${CASES.W2.l}² − ${f(w2q.ac, 0)}²) = ${f(w2q.x, 2)} mm.`,
    `The piston pin is already ${f(w2past, 2)} mm past mid-stroke, on the crank side.`,
  ] }],
};

const p2 = ends(CASES.P2.r, CASES.P2.l);
const P2: Problem = {
  id: 'M04-P104', kind: 'practice', lo: 'LO2',
  prompt: 'A slider-crank must give the stroke stated below. Find the crank length it needs. Then find where the piston pin stands at each dead centre.',
  given: [`Stroke = ${f(p2.stroke, 0)} mm`, `Rod AB = ${CASES.P2.l} mm`, LINE],
  fields: [num('crank', 'Crank length OA', 'mm', p2.stroke / 2, 0, TOL), farField(p2.far), nearField(p2.near)],
  hint: 'The stroke is twice the crank length. The dead centres are at rod + crank and rod − crank from O.',
  slip: 'Halve the stroke to get the crank. Then add the crank to the rod for one dead centre and take it away for the other.',
  explanation: `The crank is ${f(p2.stroke / 2, 0)} mm. The dead centres are ${f(p2.far, 0)} mm and ${f(p2.near, 0)} mm from the crank pivot.`,
};
export const solved: readonly Problem[] = [W1, W2, P1, P2];

// ---- Assessment ----
const t1 = position(CASES.T1.r, CASES.T1.l, CASES.T1.deg);
const t2 = position(CASES.T2.r, CASES.T2.l, CASES.T2.deg), t2ends = ends(CASES.T2.r, CASES.T2.l);
const t3 = ends(CASES.T3.r, CASES.T3.l), t3gain = ends(CASES.T3.r + CASES.T3.longer, CASES.T3.l).stroke - t3.stroke;
const t4 = ends(CASES.T4.r, CASES.T4.l);
/** The answer options of T3, as the change of stroke in mm that each one states. */
export const T3_GAINS = [0, CASES.T3.longer, 2 * CASES.T3.longer] as const;
const t3answer = T3_GAINS.findIndex((g) => Math.abs(g - t3gain) < 1e-6);
if (t3answer < 0) throw new Error('M04 content: the change of stroke is not one of the options');
const HALVES = ['Between mid-stroke and the folded dead centre, nearer the crank', 'Between mid-stroke and the extended dead centre, further from the crank', 'Exactly at mid-stroke'] as const;
const t2half = Math.abs(t2.x - t2ends.mid) < 1e-6 ? 2 : t2.x < t2ends.mid ? 0 : 1;

export const items: readonly Problem[] = [
  item('M04-P105', 'LO1', 'A slider-crank stands at the crank angle given. Say how the rod moves. Then find the two distances.',
    [choice('rod', 'How does the rod AB move as the crank turns?', ['It turns about a fixed pivot, as the crank does.', 'It slides along the line of stroke without turning.', 'One end goes round a circle and the other end slides along a line.'], 2), acField(t1.ac), xField(t1.x)],
    'For the rod, look at each of its ends on its own. For the lengths, use the two right triangles and keep the rod as the longest side.',
    `End A goes round with the crank and end B slides with the piston. AC = ${f(t1.ac, 1)} mm and x = ${f(t1.x, 1)} mm.`,
    { given: [`Crank OA = ${CASES.T1.r} mm`, `Rod AB = ${CASES.T1.l} mm`, angle(CASES.T1.deg), LINE] }),
  item('M04-P106', 'LO1', 'The crank of a slider-crank has turned past half a turn. Find how far the piston pin is from the crank pivot O. Then say where that is in the stroke.',
    [xField(t2.x), choice('half', 'Where is the piston pin?', HALVES, t2half)],
    'The crank now points away from the piston. Check whether its part along the line is added or taken away. Then compare your distance with mid-stroke.',
    `x = ${f(t2.x, 1)} mm. Mid-stroke is at ${f(t2ends.mid, 0)} mm, so the piston pin is on the crank side of it.`,
    { given: [`Crank OA = ${CASES.T2.r} mm`, `Rod AB = ${CASES.T2.l} mm`, angle(CASES.T2.deg), LINE] }),
  item('M04-P107', 'LO2', `A slider-crank has a ${CASES.T3.r} mm crank and a ${CASES.T3.l} mm rod. The line of stroke passes through the crank pivot O. Find how far the piston pin is from O at each dead centre. Find the stroke. Then answer the last part.`,
    [farField(t3.far), nearField(t3.near), strokeField(t3.stroke),
      choice('longer', `The crank is changed for one ${CASES.T3.longer} mm longer. The rod is not changed. What happens to the stroke?`, T3_GAINS.map((g) => (g === 0 ? 'It stays the same.' : `It grows by ${g} mm.`)), t3answer)],
    'Check each dead centre with the crank and the rod in one line. For the last part, find the stroke again with the longer crank and compare the two strokes.',
    `The dead centres are ${f(t3.far, 0)} mm and ${f(t3.near, 0)} mm from O. The stroke is ${f(t3.stroke, 0)} mm, and a crank ${CASES.T3.longer} mm longer adds ${f(t3gain, 0)} mm to it.`),
  item('M04-P108', 'LO2', `The piston pin of a slider-crank is ${f(t4.far, 0)} mm from the crank pivot at one end of its travel and ${f(t4.near, 0)} mm at the other. The line of stroke passes through the crank pivot. Find the stroke, the crank length and the rod length.`,
    [strokeField(t4.stroke), num('crank', 'Crank length OA', 'mm', t4.stroke / 2, 0, TOL), num('rod', 'Rod length AB', 'mm', t4.mid, 0, TOL)],
    'One distance is measured at the extended dead centre and the other at the folded one. Write what each is made of, then compare the two.',
    `The stroke is ${f(t4.stroke, 0)} mm, the crank ${f(t4.stroke / 2, 0)} mm and the rod ${f(t4.mid, 0)} mm.`),
];
export const ASSESSMENT_NOTE = 'Work on paper with a calculator set to degrees. Give every length in millimetres.';

// ---- Learning map (master L1): each objective has one activity, one worked example, one practice problem and two questions ----
export const activityIds = ['M04-A101', 'M04-A102'] as const;
export const learningMap = [
  { objective: 'LO1', activity: activityIds[0], activityName: 'Experiment: turn the crank and watch the piston', worked: W1.id, practice: P1.id, questions: ['M04-P105', 'M04-P106'] },
  { objective: 'LO2', activity: activityIds[1], activityName: 'Plant visit: guess and test the stroke for three cranks', worked: W2.id, practice: P2.id, questions: ['M04-P107', 'M04-P108'] },
] as const;
