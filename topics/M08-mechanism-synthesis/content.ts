// M08 written sections: the cases, Solved problems (four worked examples, four practice problems) and Assessment (eight questions).
// Preview only. Draft wording, newly written for this lesson; no faculty review (chapter SSOT OI-04). Every number was newly
// authored (chapter SSOT OI-14): no case repeats the two cases of the Experiment or a problem of the unported 4 December manuscript.
// Every marked answer and every number in a prompt, step, hint or explanation is computed here from the M08 model (model.ts) or
// from pegs.ts, which is built on it. tests/content.test.ts compares them with tests/content-reference.json, which
// tests/content-reference.mjs produces without any of this code.
// What is marked: the one pivot of a rigid blade with two set positions, its turn, its arm, what a peg on one centre line can
// do, and the miss of a peg off the pivot. Three set positions and four-bar synthesis are not asked (chapter SSOT M08: deferred).
// Lengths are in millimetres on the page, x across to the right and y up; the model works in metres. Anticlockwise is positive.
import { centreLine, landing, miss, pivotOf, rotateAbout, turnAngle } from './model';
import type { Blade, Pt } from './model';
import { carries, equalReachLine, missRate, pegCount, pegOnLine, reach } from './pegs';
import type { Carries } from './pegs';
import { parseNumber, tolerance } from '../../src/shared/learning/grade';
import type { ChoiceField, Field, Marks as Marks_, NumberField } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, num } from '../../src/shared/learning/authoring';

const MM = 1000;
const fail = (what: string): never => { throw new Error('M08 content: ' + what); };
export type Mm = readonly [number, number];
export interface Marks { readonly A1: Mm; readonly B1: Mm; readonly A2: Mm; readonly B2: Mm }

/** The givens of every figure and problem, in one table. tests/content-reference.mjs restates it by hand and the test compares the two. */
export const cases = {
  'figure-line': { kind: 'move', A1: [-25, -10], A2: [15, 20], offsets: [0, 25, -50] },
  'figure-pivot': { kind: 'blade', A1: [36, -4], B1: [36, 35], A2: [-4, 4], B2: [-40, 19] },
  'figure-miss': { kind: 'blade', A1: [36, -4], B1: [36, 35], A2: [-4, 4], B2: [-40, 19], peg: [5, -18] },
  'figure-slide': { kind: 'blade', A1: [-35, -20], B1: [-35, 10], A2: [5, 0], B2: [5, 30] },
  'recap-transfer': { kind: 'blade', A1: [20, 0], B1: [45, 0], A2: [0, 40], B2: [0, 65] },
  'M08-P013': { kind: 'blade', A1: [25, 30], B1: [15, 0], A2: [-15, 30], B2: [15, 20] },
  'M08-P014': { kind: 'blade', A1: [5, -10], B1: [15, 30], A2: [-25, -10], B2: [15, -20] },
  'M08-P015': { kind: 'blade', A1: [-30, -10], B1: [-30, 25], A2: [-16, 12], B2: [5, 40] },
  'M08-P016': { kind: 'blade', A1: [24, -2], B1: [-2, -2], A2: [-12, 26], B2: [-22, 2] },
  'M08-P017': { kind: 'blade', A1: [0, -5], B1: [30, -5], A2: [-13, -14], B2: [11, -32], peg: [-11, -3] },
  'M08-P018': { kind: 'blade', A1: [30, -20], B1: [45, 0], A2: [34, 28], B2: [9, 28], peg: [13, -4] },
  'M08-P019': { kind: 'blade', A1: [25, -25], B1: [50, 0], A2: [7, -1], B2: [-10, 30], peg: [3, -21] },
  'M08-P020': { kind: 'blade', A1: [-30, 20], B1: [-55, 20], A2: [18, 24], B2: [33, 44], peg: [0, -2] },
  'M08-P021': { kind: 'blade', A1: [35, 5], B1: [35, 30], A2: [3, 29], B2: [-21, 22] },
  'M08-P022': { kind: 'blade', A1: [-15, 25], B1: [-40, 25], A2: [9, 7], B2: [2, 31], options: { middle: [-11, 22], midA: [-3, 16], pivot: [-15, 0], midB: [-19, 28] } },
  'M08-P023': { kind: 'blade', A1: [0, 10], B1: [0, 35], A2: [45, -5], B2: [60, -25] },
  'M08-P024': { kind: 'blade', A1: [-15, 0], B1: [-15, -25], A2: [5, 40], B2: [-20, 40], mark: [5, -15] },
  'M08-P025': { kind: 'blade', A1: [20, -20], B1: [20, 5], A2: [-20, 0], B2: [-40, -15], pegs: [[5, 0], [-10, 5]] },
  'M08-P026': { kind: 'blade', A1: [10, 15], B1: [-15, 15], A2: [34, -17], B2: [41, 7], peg: [17, -12] },
  'M08-P027': { kind: 'pair', first: { A1: [40, -30], B1: [40, -5], A2: [38, -16], B2: [31, 8], peg: [-4, -30] }, second: { A1: [20, 0], B1: [20, 30], A2: [-20, 20], B2: [-20, -10], peg: [0, 16] } },
  'M08-P028': { kind: 'blade', A1: [-30, -10], B1: [-30, 20], A2: [10, 5], B2: [10, 35] },
} as const;
export type CaseId = keyof typeof cases;

// ---- from the model, in millimetres and degrees ----
const toM = (p: Mm): Pt => [p[0] / MM, p[1] / MM];
const toMm = (p: Pt): Mm => [p[0] * MM, p[1] * MM];
export const bladeOf = (c: Marks): Blade => ({ A1: toM(c.A1), B1: toM(c.B1), A2: toM(c.A2), B2: toM(c.B2) });
export type Way = 'anticlockwise' | 'clockwise' | 'half' | 'none';
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** The centre line of a move between whole-millimetre places as a x + b y = c: as it comes from the squared distances (raw), the number it is divided by, and the result with no common factor and its first coefficient positive. */
export function lineOf(from: Mm, to: Mm) {
  const e = equalReachLine(from, to), raw = [e.a, e.b, e.c] as const;
  if (!raw.every(Number.isInteger)) return fail('a centre line in whole numbers needs whole-millimetre places');
  const g = gcd(gcd(e.a, e.b), e.c), by = e.a < 0 || (e.a === 0 && e.b < 0) ? -g : g;
  return { raw, by, line: [e.a / by + 0, e.b / by + 0, e.c / by + 0] as const };
}
/** What the model says about a blade with two set positions, whether or not it has a pivot. */
export function blade(c: Marks) {
  const b = bladeOf(c), count = pegCount(b);
  if (count === 'invalid') return fail('the blade must keep its length and both marks must move');
  const turn = turnAngle(b) / DEG, size = Math.abs(turn);
  const way: Way = size < 1e-9 ? 'none' : Math.abs(size - 180) < 1e-9 ? 'half' : turn > 0 ? 'anticlockwise' : 'clockwise';
  return { b, count, turn, size, way, midA: toMm(centreLine(b.A1, b.A2).mid), midB: toMm(centreLine(b.B1, b.B2).mid),
    chordA: reach(b.A1, b.A2) * MM, chordB: reach(b.B1, b.B2) * MM, lineA: lineOf(c.A1, c.A2), lineB: lineOf(c.B1, c.B2),
    first: [c.B1[0] - c.A1[0], c.B1[1] - c.A1[1]] as Mm, lean: [c.B2[0] - c.A2[0], c.B2[1] - c.A2[1]] as Mm };
}
/** A blade that turns: its one pivot, proved to land both marks on their targets, and what follows from it. */
export function pivoted(c: Marks) {
  const s = blade(c), C = pivotOf(s.b), rate = missRate(s.b);
  if (s.count !== 'one' || C === null || rate === null) return fail('this blade has no pivot');
  const m = miss(s.b, C);
  if (m.A > 1e-12 || m.B > 1e-12) return fail('the pivot does not carry the blade to position 2');
  return { ...s, C, pivot: toMm(C), armA: reach(C, s.b.A1) * MM, armB: reach(C, s.b.B1) * MM, rate };
}
/** A peg tried on a blade that turns: how far it is from the pivot and from each place of each mark, which marks it can carry, and where the marks land after the full turn. */
export function tried(c: Marks, at: Mm) {
  const s = pivoted(c), X = toM(at), m = miss(s.b, X), L = landing(s.b, X, turnAngle(s.b));
  if (Math.abs(m.A - m.B) > 1e-12) return fail('both marks must miss by the same distance');
  return { at, d: reach(X, s.C) * MM, miss: m.A * MM, landA: toMm(L.A), landB: toMm(L.B), carries: carries(s.b, X),
    toA1: reach(X, s.b.A1) * MM, toA2: reach(X, s.b.A2) * MM, toB1: reach(X, s.b.B1) * MM, toB2: reach(X, s.b.B2) * MM };
}
/** One mark only: pegs on the centre line of its move, each `t` mm from the middle. */
export function moveOf(c: { readonly A1: Mm; readonly A2: Mm; readonly offsets: readonly number[] }) {
  const from = toM(c.A1), to = toM(c.A2);
  return { length: reach(from, to) * MM, mid: toMm(centreLine(from, to).mid), pegs: c.offsets.map((t) => { const at = pegOnLine(from, to, t / MM); return { t, at: toMm(at), reach: reach(at, from) * MM, other: reach(at, to) * MM }; }) };
}
/** Where a third point fixed to the blade is in position 2. */
export const carried = (c: Marks, mark: Mm): Mm => { const s = pivoted(c); return toMm(rotateAbout(s.C, toM(mark), turnAngle(s.b))); };

// ---- printing ----
/** A number as the page prints it: a true minus sign, and never "−0". */
export const n = (v: number, d = 0): string => { const s = v.toFixed(d); return (Number(s) === 0 ? s.replace('-', '') : s).replace('-', '−'); };
export const pt = (p: Mm, d = 0): string => `(${n(p[0], d)}, ${n(p[1], d)})`;
const term = (k: number, v: string, first: boolean) => (k === 0 ? '' : `${first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`);
/** a x + b y = c as a learner writes it: "7x + 11y = −150", "x = 5". */
export const lineText = (l: readonly [number, number, number]): string => `${term(l[0], 'x', true)}${term(l[1], 'y', l[0] === 0)} = ${n(l[2])}`;
const plus = (a: number, b: number) => `${n(a)} + ${b < 0 ? `(${n(b)})` : n(b)}`;
const WAY_WORD: Record<Way, string> = { anticlockwise: 'anticlockwise', clockwise: 'clockwise', half: 'a half turn', none: 'not at all' };

// ---- fields ----
// A choice field whose right option is found from a value the model gave, never typed in as an index.
const keys = new Map<ChoiceField, readonly string[]>();
function pick(id: string, label: string, options: readonly (readonly [string, string])[], right: string): ChoiceField {
  const answer = options.findIndex(([key]) => key === right);
  if (answer < 0) return fail(`no option "${right}" for ${label}`);
  const field = choice(id, label, options.map(([, text]) => text), answer);
  keys.set(field, options.map(([key]) => key));
  return field;
}
/** The keys of the options of a choice field, in the order shown. */
export const optionKeys = (field: ChoiceField): readonly string[] => keys.get(field) ?? fail('unknown choice field');
/** The key of the option a choice field marks right (for the tests). */
export const rightKey = (field: ChoiceField): string => optionKeys(field)[field.answer]!;
/** A place on the paper that is an exact whole number of millimetres: marked to half a millimetre, with no 2 percent allowance. */
const whole = (id: string, label: string, value: number) => (Math.abs(value - Math.round(value)) < 1e-9 ? num(id, label, 'mm', Math.round(value) + 0, 0, { tol: 0 }) : fail(`${label} is not a whole number: ${value}`));
/** A length, printed to 0.1 mm and marked within half a percent, or half a unit of the last digit shown where that is wider (working decision C1-34, provisional). */
const mm = (id: string, label: string, value: number) => num(id, label, 'mm', value, 1, { tol: 0.005 });
/** The size of a turn, printed to 0.1 degree. Marked to 0.2 degree, so a neighbouring angle is not taken for it. */
const deg = (id: string, label: string, value: number) => num(id, label, '°', value, 1, { abs: 0.2 });
/** A plain number (millimetres of miss for each millimetre of peg error), printed to two decimals. */
const plain = (id: string, label: string, value: number) => num(id, label, '', value, 2);

// ---- what to say about one wrong answer ----
/** A wrong value that a known slip produces, and the sentence that names the slip. */
export interface Trap { readonly value: number; readonly says: string }
/** Help for one answer: what to check in general, the slips that give a particular wrong number, and the slip behind each wrong option of a choice (by option key). */
export interface Advice { readonly check: string; readonly traps?: readonly Trap[]; readonly options?: Readonly<Record<string, string>> }
export type Layer = 'lines' | 'pivot' | 'arms' | 'peg' | 'landing' | 'mark' | 'options';
/** The drawing of a case: always the givens; a layer adds what the text beside it also states. */
export interface FigureSpec { readonly id: CaseId; readonly layers: readonly Layer[] }
export interface PivotProblem extends Problem {
  /** The drawing of the givens. Absent where nothing is placed on the paper (the two turns of a comparison). */
  readonly figure?: FigureSpec;
  /** By field id. Worked examples are not answered, so they have none. */
  readonly advice: Readonly<Record<string, Advice>>;
}
const trap = (value: number, says: string): Trap => ({ value, says });
const say = (options: readonly (readonly [string, string])[], key: string): string => { const text = options.find(([k]) => k === key)?.[1] ?? fail(`no wording for "${key}"`); return text.charAt(0).toLowerCase() + text.slice(1); };

const X_LABEL = 'Pivot, across (x)', Y_LABEL = 'Pivot, up (y)', ARM_A = 'Arm from the pivot to mark A', SIZE = 'Size of the turn, the shorter way round', WAY = 'Which way the blade turns';
const WAYS = [['anticlockwise', 'Anticlockwise'], ['clockwise', 'Clockwise']] as const;
const CARRY = [['A', 'Carry mark A to A2, but not mark B to B2'], ['both', 'Carry both marks to their targets'], ['B', 'Carry mark B to B2, but not mark A to A2'], ['neither', 'Carry neither mark to its target']] as const;
const CARRY_ASKED = [['both', 'Carry both marks to their targets'], ['A', 'Carry mark A to A2, but not mark B to B2'], ['neither', 'Carry neither mark to its target'], ['B', 'Carry mark B to B2, but not mark A to A2']] as const;
const COUNT = [['none', 'None: the blade has to slide'], ['one', 'Exactly one'], ['line', 'A whole line of them'], ['any', 'Any peg will do']] as const;
const PAPER = 'Positions are in millimetres on squared paper: x across to the right, y up';
const marks = (c: Marks) => [`Position 1: A1 ${pt(c.A1)} and B1 ${pt(c.B1)}`, `Position 2: A2 ${pt(c.A2)} and B2 ${pt(c.B2)}`, PAPER];
const inLine = (c: Marks) => `from A1 ${pt(c.A1)} and B1 ${pt(c.B1)} to A2 ${pt(c.A2)} and B2 ${pt(c.B2)}, in millimetres`;
const STEPS = 'Step by step';

// The slips, each named once. A sentence says what the wrong number or option is, never what the right one is.
const MID = (m: string) => `That is the middle of the move of mark ${m}. The middle is one point of its centre line, not the pivot.`;
const HALF_GAP = 'That is half the length of the move. The middle of two places is half their sum.';
const SIGN = 'That is the right size on the wrong side of the zero line. Left and down count as negative.';
const SWAPPED = (now: string, asked: string) => `That is how far ${now} the pivot is. This answer is how far ${asked}.`;
const CHORD = (m: string) => `That is how far mark ${m} moves. The arm is its distance from the pivot.`;
const OTHER_ARM = (m: string) => `That is the arm to mark ${m}.`;
const HALF_TURN = 'That is half the turn. The sine you worked out belongs to θ/2.';
const SHORT_WAY = 'That is the angle between the two blade lines without starting from A both times. This blade turns past a right angle.';
const LONG_WAY = 'That is the longer way round to the same place. Give the shorter way, which is less than a half turn.';
const WRONG_PAIRS = 'That is where the centre lines of A1B1 and A2B2 cross. A centre line belongs to one mark: join A1 to A2, and B1 to B2.';
const REST = 'That is what is left of a half turn. Compare the direction from A to B in the two positions, with A first both times.';
const WAY_BACK = 'That is the way back, from position 2 to position 1. Follow mark A from A1 to A2 round the pivot.';
const SUM = 'That adds the across gap and the up gap. The straight distance is shorter: use Pythagoras.';
const PEG_ERROR = 'That is the peg error itself. The turn changes it into the miss.';
const WHOLE_ANGLE = 'That uses the whole turn inside the sine. The rule uses half the turn.';
const NO_TWO = 'That leaves out the 2 in front of the sine.';
const PYTHAGORAS = 'Use Pythagoras on the across gap and the up gap.';
const sumGap = (p: Mm, q: Mm) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
const gaps = (p: Mm, q: Mm): Mm => [Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])];
const root = (g: Mm) => `√(${n(g[0])}² + ${n(g[1])}²)`;

// ---- Solved problems ----
const TURN_PROMPT = 'Find the pivot, the length of the arm to mark A, and the turn.';
const turnFields = (s: ReturnType<typeof pivoted>): Field[] => [whole('x', X_LABEL, s.pivot[0]), whole('y', Y_LABEL, s.pivot[1]), mm('arm', ARM_A, s.armA), deg('size', SIZE, s.size), pick('way', WAY, WAYS, s.way)];
const quadrant = (p: Mm) => `${p[1] > 0 ? 'up' : p[1] < 0 ? 'down' : fail('arm along the level line')} and to the ${p[0] > 0 ? 'right' : p[0] < 0 ? 'left' : fail('arm along the upright line')}`;

/** Where the centre lines of A1B1 and A2B2 cross: what a learner finds who joins the two marks of one position. */
const wrongPairs = (c: Marks): Mm => { const p = equalReachLine(c.A1, c.B1), q = equalReachLine(c.A2, c.B2), det = p.a * q.b - p.b * q.a; return det === 0 ? fail('the two positions are parallel') : [(p.c * q.b - p.b * q.c) / det, (p.a * q.c - p.c * q.a) / det]; };

const c13 = cases['M08-P013'], w1 = pivoted(c13);
const w1arm: Mm = [c13.A1[0] - w1.pivot[0], c13.A1[1] - w1.pivot[1]], w1arm2: Mm = [c13.A2[0] - w1.pivot[0], c13.A2[1] - w1.pivot[1]];
if (c13.A1[1] !== c13.A2[1] || c13.B1[0] !== c13.B2[0]) fail('worked example 1 needs mark A to move level and mark B to move upright');
if (quadrant(w1arm) !== 'up and to the right' || quadrant(w1arm2) !== 'up and to the left' || w1.way !== 'anticlockwise') fail('worked example 1: the arm must swing from up-right to up-left, anticlockwise');
const W1: PivotProblem = { id: 'M08-P013', kind: 'worked', slip: '', explanation: '', advice: {}, figure: { id: 'M08-P013', layers: [] },
  prompt: `A wiper blade carries two marks, A and B. It must go from position 1 to position 2. ${TURN_PROMPT}`,
  given: marks(c13), fields: turnFields(w1),
  methods: [{ name: STEPS, steps: [
    'The peg must be as far from A1 as from A2. So it lies on the centre line of the move of mark A.',
    `A1 and A2 are at the same height. The centre line is the upright line through their middle: x = (${plus(c13.A1[0], c13.A2[0])}) ÷ 2 = ${n(w1.midA[0])}.`,
    `B1 and B2 are one above the other. The centre line is the level line through their middle: y = (${plus(c13.B1[1], c13.B2[1])}) ÷ 2 = ${n(w1.midB[1])}.`,
    `Only one point is on both lines: where they cross, at ${pt(w1.pivot)} mm. That is the pivot.`,
    `The arm to A1 runs ${n(Math.abs(w1arm[0]))} across and ${n(Math.abs(w1arm[1]))} up from the pivot. Its length is ${root(gaps(c13.A1, w1.pivot))} = ${n(w1.armA, 1)} mm.`,
    `Check: A2 is also ${n(reach(toM(w1.pivot), toM(c13.A2)) * MM, 1)} mm from the pivot. Mark A can swing from A1 to A2 on this arm.`,
    `Mark A moves ${n(w1.chordA)} mm, a chord of its circle. So sin(θ/2) = ${n(w1.chordA)} ÷ (2 × ${n(w1.armA, 1)}) = ${n(w1.chordA / (2 * w1.armA), 3)}, and θ = ${n(w1.size, 1)}°.`,
    `The arm swings from ${quadrant(w1arm)} of the pivot to ${quadrant(w1arm2)} of it. That is ${WAY_WORD[w1.way]}.`] }] };

const c14 = cases['M08-P014'], p1 = pivoted(c14);
if (c14.A1[1] !== c14.A2[1] || c14.B1[0] !== c14.B2[0]) fail('practice 1 needs mark A to move level and mark B to move upright');
const P1: PivotProblem = { id: 'M08-P014', kind: 'practice', figure: { id: 'M08-P014', layers: [] },
  prompt: TURN_PROMPT, given: marks(c14), fields: turnFields(p1),
  hint: 'Mark A moves level and mark B moves straight down. So one centre line is upright and the other is level.',
  slip: 'Take the middle of each move, then cross the two centre lines.',
  explanation: `The centre lines are ${lineText(p1.lineA.line)} and ${lineText(p1.lineB.line)}, so the pivot is at ${pt(p1.pivot)} mm. The arm to mark A is ${n(p1.armA, 1)} mm long. The blade turns ${n(p1.size, 1)}° ${WAY_WORD[p1.way]}.`,
  advice: {
    x: { check: 'Take the middle of the move of mark A: add its two across values and halve the sum.', traps: [trap((c14.A1[0] - c14.A2[0]) / 2, HALF_GAP), trap(-p1.pivot[0], SIGN), trap(wrongPairs(c14)[0], WRONG_PAIRS)] },
    y: { check: 'Take the middle of the move of mark B: add its two up values and halve the sum.', traps: [trap((c14.B1[1] - c14.B2[1]) / 2, HALF_GAP), trap(-p1.pivot[1], SIGN), trap(wrongPairs(c14)[1], WRONG_PAIRS)] },
    arm: { check: `${PYTHAGORAS} Take them from the pivot to A1.`, traps: [trap(p1.chordA, CHORD('A'))] },
    size: { check: 'Use the chord of mark A and its arm: chord = 2 r sin(θ/2).', traps: [trap(p1.size / 2, HALF_TURN), trap(360 - p1.size, LONG_WAY)] },
    way: { check: WAY_BACK, options: { anticlockwise: WAY_BACK, clockwise: WAY_BACK } },
  } };

const pivotFields = (s: ReturnType<typeof pivoted>): Field[] => [whole('x', X_LABEL, s.pivot[0]), whole('y', Y_LABEL, s.pivot[1]), deg('size', SIZE, s.size), pick('way', WAY, WAYS, s.way)];
const c15 = cases['M08-P015'], w2 = pivoted(c15);
const w2la = w2.lineA, w2lb = w2.lineB;
if (w2la.line[0] !== w2lb.line[0] || w2la.by <= 1 || w2lb.by <= 1) fail('worked example 2 needs two centre lines with the same x coefficient, each divided by a number above 1');
if (w2.first[0] !== 0 || w2.first[1] <= 0 || w2.lean[0] <= 0 || w2.lean[1] <= 0 || w2.way !== 'clockwise') fail('worked example 2: the blade must start straight up and lean to the right');
const w2dy = w2la.line[1] - w2lb.line[1], w2dc = w2la.line[2] - w2lb.line[2];
const W2: PivotProblem = { id: 'M08-P015', kind: 'worked', slip: '', explanation: '', advice: {}, figure: { id: 'M08-P015', layers: [] },
  prompt: 'Here neither mark moves along a grid line. Find the pivot and the turn.',
  given: marks(c15), fields: pivotFields(w2),
  methods: [{ name: STEPS, steps: [
    'The pivot (x, y) is as far from A1 as from A2. Write both distances with Pythagoras and set them equal.',
    'The squares of x and y cancel. What is left is 2(x2 − x1)x + 2(y2 − y1)y = x2² + y2² − x1² − y1².',
    `Mark A: ${lineText(w2la.raw)}. Divide by ${n(w2la.by)}: ${lineText(w2la.line)}.`,
    `Mark B, the same way: ${lineText(w2lb.raw)}. Divide by ${n(w2lb.by)}: ${lineText(w2lb.line)}.`,
    `Both equations hold at the pivot. Subtract the second from the first: ${n(w2dy)}y = ${n(w2dc)}, so y = ${n(w2.pivot[1])}.`,
    `Put y = ${n(w2.pivot[1])} into ${lineText(w2lb.line)}: ${n(w2lb.line[0])}x = ${n(w2lb.line[2] - w2lb.line[1] * w2.pivot[1])}, so x = ${n(w2.pivot[0])}. The pivot is at ${pt(w2.pivot)} mm.`,
    `Check: the pivot is ${n(w2.armA, 1)} mm from A1 and from A2, and ${n(w2.armB, 1)} mm from B1 and from B2.`,
    `The blade first points straight up. In position 2 it runs ${n(w2.lean[0])} across and ${n(w2.lean[1])} up.`,
    `So it leans tan⁻¹(${n(w2.lean[0])} ÷ ${n(w2.lean[1])}) = ${n(Math.atan2(w2.lean[0], w2.lean[1]) / DEG, 1)}° from upright, to the right. The turn is ${n(w2.size, 1)}° ${WAY_WORD[w2.way]}.`] }] };

const c16 = cases['M08-P016'], p2 = pivoted(c16);
const P2: PivotProblem = { id: 'M08-P016', kind: 'practice', figure: { id: 'M08-P016', layers: [] },
  prompt: 'Find the pivot and the turn.', given: marks(c16), fields: pivotFields(p2),
  hint: 'Write one equation for each mark: the pivot is as far from its first place as from its second. Then solve the pair.',
  slip: 'Each equation takes the two places of one mark. Do not pair A1 with B1.',
  explanation: `The centre lines are ${lineText(p2.lineA.line)} and ${lineText(p2.lineB.line)}. They cross at ${pt(p2.pivot)} mm. The blade turns ${n(p2.size, 1)}° ${WAY_WORD[p2.way]}.`,
  advice: {
    x: { check: 'Check the signs in the two equations, then solve them again.', traps: [trap(p2.midA[0], MID('A')), trap(p2.midB[0], MID('B')), trap(-p2.pivot[0], SIGN), trap(wrongPairs(c16)[0], WRONG_PAIRS)] },
    y: { check: 'Put your x into either equation and solve for y again.', traps: [trap(p2.midA[1], MID('A')), trap(p2.midB[1], MID('B')), trap(-p2.pivot[1], SIGN), trap(wrongPairs(c16)[1], WRONG_PAIRS)] },
    size: { check: 'Compare the direction from A to B in the two positions.', traps: [trap(180 - p2.size, REST), trap(p2.size / 2, HALF_TURN), trap(360 - p2.size, LONG_WAY)] },
    way: { check: WAY_BACK, options: { anticlockwise: WAY_BACK, clockwise: WAY_BACK } },
  } };

const PEG_PROMPT = 'A peg is tried at the place listed. Find how far it is from each place of each mark. Then say what the peg can do.';
const pegFields = (t: ReturnType<typeof tried>, options: typeof CARRY | typeof CARRY_ASKED = CARRY): Field[] => [mm('toA1', 'Peg to A1', t.toA1), mm('toA2', 'Peg to A2', t.toA2), mm('toB1', 'Peg to B1', t.toB1), mm('toB2', 'Peg to B2', t.toB2), pick('carries', 'What this peg can do', options, t.carries)];
const c17 = cases['M08-P017'], w3 = tried(c17, c17.peg);
if (w3.carries !== 'A') fail('worked example 3 needs a peg on the centre line of mark A only');
const W3: PivotProblem = { id: 'M08-P017', kind: 'worked', slip: '', explanation: '', advice: {}, figure: { id: 'M08-P017', layers: ['peg'] },
  prompt: PEG_PROMPT, given: [...marks(c17).slice(0, 2), `Peg tried: P ${pt(c17.peg)}`, PAPER], fields: pegFields(w3),
  methods: [{ name: STEPS, steps: [
    'A mark on a turning part stays the same distance from the peg. So compare the distances to its two places.',
    `Peg to A1: the gaps are ${n(gaps(c17.peg, c17.A1)[0])} across and ${n(gaps(c17.peg, c17.A1)[1])} ${c17.A1[1] < c17.peg[1] ? 'down' : 'up'}, so ${root(gaps(c17.peg, c17.A1))} = ${n(w3.toA1, 1)} mm.`,
    `Peg to A2: ${root(gaps(c17.peg, c17.A2))} = ${n(w3.toA2, 1)} mm. The same, so the peg is on the centre line of mark A.`,
    `Peg to B1: ${root(gaps(c17.peg, c17.B1))} = ${n(w3.toB1, 1)} mm. Peg to B2: ${root(gaps(c17.peg, c17.B2))} = ${n(w3.toB2, 1)} mm.`,
    `These differ. Mark B stays ${n(w3.toB1, 1)} mm from the peg, so it can never reach B2.`,
    'Every peg on the centre line of mark A can carry A, and no more. Only the point that is also on the line of mark B carries the blade.'] }] };

const c18 = cases['M08-P018'], p3 = tried(c18, c18.peg);
if (p3.carries !== 'B') fail('practice 3 needs a peg on the centre line of mark B only');
const distanceAdvice = (peg: Mm, c: Marks): Record<string, Advice> => Object.fromEntries((['A1', 'A2', 'B1', 'B2'] as const).map((k) => ['to' + k, { check: `${PYTHAGORAS} Take them between the peg and ${k}.`, traps: [trap(sumGap(peg, c[k]), SUM)] }]));
const P3: PivotProblem = { id: 'M08-P018', kind: 'practice', figure: { id: 'M08-P018', layers: ['peg'] },
  prompt: PEG_PROMPT, given: [...marks(c18).slice(0, 2), `Peg tried: P ${pt(c18.peg)}`, PAPER], fields: pegFields(p3),
  hint: 'Use Pythagoras four times. A mark can reach its target only if its two distances from the peg are equal.',
  slip: 'Compare the two distances of the same mark, not the distance to A1 with the distance to B1.',
  explanation: `The peg is ${n(p3.toB1, 1)} mm from B1 and from B2, so it can ${say(CARRY, p3.carries)}. It is ${n(p3.toA1, 1)} mm from A1 but ${n(p3.toA2, 1)} mm from A2.`,
  advice: { ...distanceAdvice(c18.peg, c18), carries: { check: 'Compare the two distances of each mark.', options: {
    A: 'The equal pair of distances belongs to mark B, not mark A.',
    both: 'Only one mark has two equal distances. A peg that carried both marks would be the pivot.',
    neither: 'One mark does have two equal distances from the peg. That mark can swing to its target.' } } } };

const OFF_PROMPT = 'The wiper is mounted on a peg that is not the pivot. It still turns through the full angle. Find how far each mark lands from its target.';
const offGiven = (c: Marks, s: ReturnType<typeof pivoted>, peg: Mm, found: string) => [...marks(c).slice(0, 2), `Pivot${found}: ${pt(s.pivot)}`, `Turn: ${n(s.size, 1)}° ${WAY_WORD[s.way]}`, `Peg used: P ${pt(peg)}`, PAPER];
const offFields = (s: ReturnType<typeof pivoted>, t: ReturnType<typeof tried>): Field[] => [mm('d', 'Distance from the peg to the pivot (d)', t.d), plain('rate', 'Miss for each millimetre of peg error', s.rate), mm('miss', 'Miss at each mark', t.miss)];
const c19 = cases['M08-P019'], w4s = pivoted(c19), w4 = tried(c19, c19.peg), w4gap = gaps(c19.peg, w4s.pivot);
if (w4.carries !== 'neither') fail('worked example 4 needs a peg on neither centre line');
const W4: PivotProblem = { id: 'M08-P019', kind: 'worked', slip: '', explanation: '', advice: {}, figure: { id: 'M08-P019', layers: ['pivot', 'peg'] },
  prompt: OFF_PROMPT, given: offGiven(c19, w4s, c19.peg, ', found as in worked example 2'), fields: offFields(w4s, w4),
  methods: [{ name: STEPS, steps: [
    `The peg is ${n(w4gap[0])} across and ${n(w4gap[1])} up from the pivot. So d = ${root(w4gap)} = ${n(w4.d, 1)} mm.`,
    'The wiper turns through the right angle, so the blade ends pointing the right way. Only its place is wrong.',
    `Each mark misses by 2 sin(θ/2) × d. Half the turn is ${n(w4s.size / 2, 1)}°, and 2 × sin ${n(w4s.size / 2, 1)}° = ${n(w4s.rate, 2)}.`,
    `So the miss is ${n(w4s.rate, 2)} × ${n(w4.d, 1)} = ${n(w4.miss, 1)} mm, at mark A and at mark B alike.`,
    `Check with mark A. Turned about the peg it lands at ${pt(w4.landA, 1)} mm.`,
    `Its target A2 is at ${pt(c19.A2)} mm. The gap is ${n(reach(toM(w4.landA), toM(c19.A2)) * MM, 1)} mm, as the rule says.`] }] };

const c20 = cases['M08-P020'], p4s = pivoted(c20), p4 = tried(c20, c20.peg);
const sinHalf = (s: { size: number }) => Math.sin((s.size / 2) * DEG), sinWhole = (s: { size: number }) => Math.sin(s.size * DEG);
const P4: PivotProblem = { id: 'M08-P020', kind: 'practice', figure: { id: 'M08-P020', layers: ['pivot', 'peg'] },
  prompt: OFF_PROMPT, given: offGiven(c20, p4s, c20.peg, ''), fields: offFields(p4s, p4),
  hint: 'First find how far the peg is from the pivot. Then use half the turn inside the sine.',
  slip: 'The rule is miss = 2 sin(θ/2) × d. Use half the turn, and keep the 2.',
  explanation: `The peg is ${n(p4.d, 1)} mm from the pivot. Each millimetre of peg error gives ${n(p4s.rate, 2)} mm of miss, so each mark lands ${n(p4.miss, 1)} mm from its target.`,
  advice: {
    d: { check: `${PYTHAGORAS} Take them between the peg and the pivot.`, traps: [trap(sumGap(c20.peg, p4s.pivot), SUM)] },
    rate: { check: 'Work out 2 sin(θ/2), with half the turn inside the sine.', traps: [trap(2 * sinWhole(p4s), WHOLE_ANGLE), trap(sinHalf(p4s), NO_TWO)] },
    miss: { check: 'Multiply the miss for each millimetre by the distance d.', traps: [trap(p4.d, PEG_ERROR), trap(2 * sinWhole(p4s) * p4.d, WHOLE_ANGLE), trap(sinHalf(p4s) * p4.d, NO_TWO)] },
  } };

export const solved: readonly PivotProblem[] = [W1, P1, W2, P2, W3, P3, W4, P4];

// ---- Assessment ----
const question = (id: string, lo: 'LO1' | 'LO2', prompt: string, fields: readonly Field[], slip: string, explanation: string, advice: Readonly<Record<string, Advice>>, figure?: FigureSpec): PivotProblem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, advice, ...(figure ? { figure } : {}) });
const pivotAdvice = (s: ReturnType<typeof pivoted>, c: Marks): Record<string, Advice> => ({
  x: { check: 'Check that each centre line uses the two places of one mark. Then check the signs when you solve the pair.', traps: [trap(s.midA[0], MID('A')), trap(s.midB[0], MID('B')), trap(wrongPairs(c)[0], WRONG_PAIRS), ...(Math.abs(s.pivot[0] - s.pivot[1]) > 1 ? [trap(s.pivot[1], SWAPPED('up', 'across'))] : [])] },
  y: { check: 'Check the signs when you put x back into one of the two equations.', traps: [trap(s.midA[1], MID('A')), trap(s.midB[1], MID('B')), ...([s.midA[1], s.midB[1]].every((v) => Math.abs(v - wrongPairs(c)[1]) > 1) ? [trap(wrongPairs(c)[1], WRONG_PAIRS)] : []), ...(Math.abs(s.pivot[0] - s.pivot[1]) > 1 ? [trap(s.pivot[0], SWAPPED('across', 'up'))] : [])] },
});

const c21 = cases['M08-P021'], q1 = pivoted(c21);
const c22 = cases['M08-P022'], q2 = pivoted(c22);
// The four suggested pegs: the pivot and three points a slip leads to. Each is checked against what the model says it can carry.
const q2pegs = { pivot: q2.pivot, midA: q2.midA, midB: q2.midB, middle: [(q2.midA[0] + q2.midB[0]) / 2, (q2.midA[1] + q2.midB[1]) / 2] as Mm };
for (const [key, want] of [['pivot', 'both'], ['midA', 'A'], ['midB', 'B'], ['middle', 'neither']] as const) {
  if (tried(c22, q2pegs[key]).carries !== want) fail(`question 2: the peg "${key}" does not do what its feedback says`);
  if (Math.hypot(q2pegs[key][0] - c22.options[key][0], q2pegs[key][1] - c22.options[key][1]) > 1e-9) fail(`question 2: the peg "${key}" is not the one in the table of cases`);
}
const Q2_ORDER = ['midA', 'middle', 'midB', 'pivot'] as const;
const q2right = Q2_ORDER.filter((k) => (tried(c22, q2pegs[k]).carries satisfies Carries) === 'both');
if (q2right.length !== 1) fail('question 2 needs exactly one peg that carries the blade');
const c23 = cases['M08-P023'], q3 = pivoted(c23);
const c24 = cases['M08-P024'], q4 = pivoted(c24), q4mark = carried(c24, c24.mark);
const q4rel: Mm = [c24.mark[0] - q4.pivot[0], c24.mark[1] - q4.pivot[1]];
if (Math.abs(q4.size - 90) > 1e-9) fail('question 4 needs a quarter turn');
const q4other = toMm(rotateAbout(q4.C, toM(c24.mark), -turnAngle(q4.b))), q4slid: Mm = [c24.mark[0] + c24.A2[0] - c24.A1[0], c24.mark[1] + c24.A2[1] - c24.A1[1]];
const c25 = cases['M08-P025'], q5a = tried(c25, c25.pegs[0]), q5b = tried(c25, c25.pegs[1]);
const c26 = cases['M08-P026'], q6s = pivoted(c26), q6 = tried(c26, c26.peg);
const c27 = cases['M08-P027'], q7s = pivoted(c27.first), q7 = tried(c27.first, c27.first.peg), q7hs = pivoted(c27.second), q7h = tried(c27.second, c27.second.peg);
if (Math.abs(q7.d - q7h.d) > 1e-9 || q7hs.way !== 'half') fail('question 7 needs the same peg error on both wipers, and a half turn on the second');
const c28 = cases['M08-P028'], q8 = blade(c28);
if (q8.count !== 'none') fail('question 8 needs a blade that only slides');
const q8move: Mm = [c28.A2[0] - c28.A1[0], c28.A2[1] - c28.A1[1]];

export const items: readonly PivotProblem[] = [
  question('M08-P021', 'LO1', `A wiper blade must go ${inLine(c21)}. Where must the pivot be?`,
    [whole('x', X_LABEL, q1.pivot[0]), whole('y', Y_LABEL, q1.pivot[1])],
    'Check that each centre line uses the two places of one mark. Then check the signs when you solve the pair.',
    `The centre lines are ${lineText(q1.lineA.line)} and ${lineText(q1.lineB.line)}. They cross at ${pt(q1.pivot)} mm.`,
    pivotAdvice(q1, c21), { id: 'M08-P021', layers: [] }),
  question('M08-P022', 'LO1', `A wiper blade must go ${inLine(c22)}. Four pegs are suggested. Which one carries the blade, and how long is its arm to mark B?`,
    [pick('peg', 'The peg that carries the blade', Q2_ORDER.map((k) => [k, pt(q2pegs[k])] as const), q2right[0]!), mm('armB', 'Arm from that peg to mark B', q2.armB)],
    'Check each peg against both marks: it must be as far from A1 as from A2, and as far from B1 as from B2.',
    `The peg at ${pt(q2.pivot)} is ${n(q2.armA, 1)} mm from A1 and from A2, and ${n(q2.armB, 1)} mm from B1 and from B2. No other peg in the list is equally far from both places of both marks.`,
    { peg: { check: 'Check each peg against both marks.', options: {
      midA: 'That peg is the middle of the move of mark A. It is equally far from A1 and A2, but not from B1 and B2.',
      midB: 'That peg is the middle of the move of mark B. It is equally far from B1 and B2, but not from A1 and A2.',
      middle: 'That peg is the middle of the four marks. It is not equally far from the two places of either mark.' } },
    armB: { check: `${PYTHAGORAS} Take them between the peg and B1.`, traps: [trap(q2.armA, OTHER_ARM('A')), trap(q2.chordB, CHORD('B')), trap(q2.chordB / 2, 'That is the distance from the middle of the move of mark B. Measure from the peg that carries the blade.')] } },
    { id: 'M08-P022', layers: ['options'] }),
  question('M08-P023', 'LO1', `A wiper blade must go ${inLine(c23)}. Find the pivot first. Then give the length of the arm from the pivot to mark A, and the turn.`,
    [mm('arm', ARM_A, q3.armA), deg('size', SIZE, q3.size), pick('way', WAY, WAYS, q3.way)],
    'Check the pivot first: it must be equally far from the two places of each mark.',
    `The pivot is at ${pt(q3.pivot)} mm. The arm to mark A is ${n(q3.armA, 1)} mm long, and the blade turns ${n(q3.size, 1)}° ${WAY_WORD[q3.way]}.`,
    { arm: { check: 'Check the pivot first. Then measure from the pivot to A1.', traps: [trap(q3.chordA, CHORD('A')), trap(q3.armB, OTHER_ARM('B'))] },
      size: { check: 'Compare the direction from A to B in the two positions.', traps: [trap(180 - q3.size, SHORT_WAY), trap(q3.size / 2, HALF_TURN), trap(360 - q3.size, LONG_WAY)] },
      way: { check: WAY_BACK, options: { anticlockwise: WAY_BACK, clockwise: WAY_BACK } } },
    { id: 'M08-P023', layers: [] }),
  question('M08-P024', 'LO1', `A wiper blade must go ${inLine(c24)}. A sensor D is fixed to the blade. In position 1 it is at ${pt(c24.mark)}. Find the pivot. Then find where the sensor is in position 2.`,
    [whole('x', X_LABEL, q4.pivot[0]), whole('y', Y_LABEL, q4.pivot[1]), whole('markX', 'Sensor D in position 2, across (x)', q4mark[0]), whole('markY', 'Sensor D in position 2, up (y)', q4mark[1])],
    'Check the pivot first. Then turn the sensor about it through the same angle as the blade.',
    `The pivot is at ${pt(q4.pivot)} mm and the blade makes a quarter turn ${WAY_WORD[q4.way]}. The sensor stays ${n(Math.hypot(q4rel[0], q4rel[1]), 1)} mm from the pivot and ends at ${pt(q4mark)} mm.`,
    { ...pivotAdvice(q4, c24),
      markX: { check: 'The sensor turns about the pivot through the same angle as the blade, and stays the same distance from it.', traps: [trap(q4other[0], 'That turns the sensor the other way round the pivot. It turns the same way as the blade.'), trap(q4slid[0], 'That slides the sensor by the move of mark A. The blade turns, so each point makes its own move.')] },
      markY: { check: 'The sensor turns about the pivot through the same angle as the blade, and stays the same distance from it.', traps: [trap(q4other[1], 'That turns the sensor the other way round the pivot. It turns the same way as the blade.'), trap(q4slid[1], 'That slides the sensor by the move of mark A. The blade turns, so each point makes its own move.')] } },
    { id: 'M08-P024', layers: ['mark'] }),
  question('M08-P025', 'LO2', `A wiper blade must go ${inLine(c25)}. Two pegs are tried: P1 at ${pt(c25.pegs[0])} and P2 at ${pt(c25.pegs[1])}. How far is P1 from A1? What can each peg do?`,
    [mm('toA1', 'P1 to A1', q5a.toA1), pick('first', 'What peg P1 can do', CARRY_ASKED, q5a.carries), pick('second', 'What peg P2 can do', CARRY_ASKED, q5b.carries)],
    'Compare the two distances of the same mark from the peg. Do this for each mark and each peg.',
    `P1 is ${n(q5a.toA1, 1)} mm from A1 and from A2, so it can ${say(CARRY_ASKED, q5a.carries)}. P2 is equally far from neither pair, so it can ${say(CARRY_ASKED, q5b.carries)}.`,
    { toA1: { check: `${PYTHAGORAS} Take them between P1 and A1.`, traps: [trap(sumGap(c25.pegs[0], c25.A1), SUM)] },
      first: { check: 'Compare the two distances of each mark from P1.', options: {
        both: 'P1 is equally far from A1 and A2 only. Check its two distances to mark B as well.',
        neither: 'One mark does have two equal distances from P1. That mark can swing to its target.',
        B: 'The equal pair of distances at P1 belongs to mark A, not mark B.' } },
      second: { check: 'Compare the two distances of each mark from P2.', options: {
        both: 'A peg that carries both marks is the pivot. P2 is equally far from neither pair of places.',
        A: 'P2 is not equally far from A1 and A2, so it cannot carry mark A.',
        B: 'P2 is not equally far from B1 and B2, so it cannot carry mark B.' } } },
    { id: 'M08-P025', layers: ['peg'] }),
  question('M08-P026', 'LO2', `A wiper blade must go ${inLine(c26)}. Its pivot is at ${pt(q6s.pivot)} and it turns ${n(q6s.size, 1)}° ${WAY_WORD[q6s.way]}. By mistake the wiper is mounted on a peg at ${pt(c26.peg)}. After the full turn, how far does each mark land from its target?`,
    [mm('d', 'Distance from the peg to the pivot (d)', q6.d), mm('miss', 'Miss at each mark', q6.miss)],
    'Check the distance from the peg to the pivot first. Then check which angle goes inside the sine.',
    `The peg is ${n(q6.d, 2)} mm from the pivot. Each mark lands 2 × sin ${n(q6s.size / 2, 1)}° × ${n(q6.d, 2)} = ${n(q6.miss, 1)} mm from its target.`,
    { d: { check: `${PYTHAGORAS} Take them between the peg and the pivot.`, traps: [trap(sumGap(c26.peg, q6s.pivot), SUM)] },
      miss: { check: 'Check which angle goes inside the sine, and the number in front of it.', traps: [trap(q6.d, PEG_ERROR), trap(2 * sinWhole(q6s) * q6.d, WHOLE_ANGLE), trap(sinHalf(q6s) * q6.d, NO_TWO)] } },
    { id: 'M08-P026', layers: ['pivot', 'peg'] }),
  question('M08-P027', 'LO2', `Two wipers are each mounted on a peg ${n(q7.d, 1)} mm from the true pivot. The first wiper turns ${n(q7s.size, 1)}°. The second makes a half turn, ${n(q7hs.size, 1)}°. After the full turn, how far does each blade land from its target?`,
    [mm('small', 'Miss of the first wiper', q7.miss), mm('halfTurn', 'Miss of the second wiper', q7h.miss)],
    'Check which angle goes inside the sine for each wiper. Then compare the two answers with the peg error.',
    `The first blade lands ${n(q7.miss, 1)} mm from its target and the second ${n(q7h.miss, 1)} mm. A half turn doubles the peg error. A small turn hides most of it.`,
    { small: { check: 'Check which angle goes inside the sine.', traps: [trap(q7.d, PEG_ERROR), trap(2 * sinWhole(q7s) * q7.d, WHOLE_ANGLE), trap(sinHalf(q7s) * q7.d, NO_TWO)] },
      halfTurn: { check: 'Think where a half turn about the wrong peg puts the blade.', traps: [trap(q7h.d, PEG_ERROR), trap(0, WHOLE_ANGLE)] } }),
  question('M08-P028', 'LO2', `A blade must go ${inLine(c28)}. How far does the blade turn? How many peg positions can carry it there?`,
    [deg('size', SIZE, q8.size), pick('count', 'Peg positions that carry the blade', COUNT, q8.count)],
    'Compare the direction from A to B in the two positions. Then think where the two centre lines go.',
    `The blade points the same way in both positions, so it turns ${n(q8.size, 1)}°. Both marks move ${n(q8move[0])} across and ${n(q8move[1])} up, so the centre lines ${lineText(q8.lineA.line)} and ${lineText(q8.lineB.line)} are parallel. The answer is ${say(COUNT, q8.count)}.`,
    { size: { check: 'Compare the direction from A to B in the two positions.', traps: [trap(Math.atan2(q8move[1], q8move[0]) / DEG, 'That is the direction the blade moves along. The turn compares the direction from A to B in the two positions.')] },
      count: { check: 'Think where the two centre lines go.', options: {
        one: 'Two set positions give one pivot only when the blade turns. This blade keeps its direction.',
        line: 'Each mark alone has a whole line of pegs. A peg for the blade must be on both lines at once.',
        any: 'A peg must be equally far from the two places of each mark. Most pegs are not.' } } },
    { id: 'M08-P028', layers: [] }),
];

export const SOLVE_LEAD = 'Study each worked example. Then try its practice problem without looking. Nothing is saved.';
export const ASSESSMENT_LEAD = 'Try every question. You can change an answer and check again as often as you like. Nothing is saved.';
export const ASSESSMENT_NOTE = 'Give positions and lengths in millimetres and angles in degrees. Right and up are positive; left and down are negative. Give the size of a turn the shorter way round, from 0° to 180°. A length is accepted within half a percent or half its last digit, whichever is wider.';
export const FIGURE_NOTE = 'The givens, drawn to scale on 10 mm squares. The answer is left off.';
/** Which objective each worked and practice problem serves; the assessment items carry their own. */
export const learningMap = [
  { objective: 'LO1', activity: 'Find the pivot', worked: ['M08-P013', 'M08-P015'], practice: ['M08-P014', 'M08-P016'], questions: ['M08-P021', 'M08-P022', 'M08-P023', 'M08-P024'] },
  { objective: 'LO2', activity: 'Why there?', worked: ['M08-P017', 'M08-P019'], practice: ['M08-P018', 'M08-P020'], questions: ['M08-P025', 'M08-P026', 'M08-P027', 'M08-P028'] },
] as const;

// ---- marking help: which sentence a wrong answer gets ----
/** A field's label at the head of a sentence about it. */
const named = (label: string) => (/[?.!:]$/.test(label) ? label : label + ':');
/** The slip a typed number matches, if any: the trap whose value it equals within the field's own marking allowance. */
export function trapFor(field: NumberField, advice: Advice | undefined, value: number): Trap | undefined {
  return advice?.traps?.find((t) => Math.abs(value - t.value) <= tolerance({ ...field, expected: t.value }) + 1e-12);
}
/** What to say after a check that is not all right: the first answer that needs work and the slip behind it, never the answer itself.
 *  A wrong option gets the sentence written for that option; a wrong number that a known slip produces gets that slip's sentence;
 *  any other wrong number gets what to check for that answer. */
export function adviceFor(p: PivotProblem, values: readonly string[], res: Marks_): string {
  if (res.anyEmpty) return 'Fill in every answer, then check.';
  const i = res.marks.findIndex((m) => m !== 'right'), f = p.fields[i];
  if (!f) return '';
  const a = p.advice[f.id];
  if (f.kind === 'choice') return `Not yet. ${named(f.label)} ${a?.options?.[optionKeys(f)[Number(values[i])] ?? ''] ?? a?.check ?? p.slip}`;
  const v = parseNumber(values[i] ?? '');
  if (v === null) return `${named(f.label)} type a number, with no unit.`;
  return `Not yet. ${named(f.label)} ${trapFor(f, a, v)?.says ?? a?.check ?? p.slip}`;
}
