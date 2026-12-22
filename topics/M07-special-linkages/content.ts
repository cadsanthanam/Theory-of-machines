// M07 written sections: Solved problems (four worked examples, four practice problems) and Assessment (eight questions).
// Preview only. Draft wording, newly written for this lesson; no faculty review. Every clamp size was newly authored (chapter SSOT OI-14)
// and is a proposal (OI-06). Only the toggle clamp is marked, because it is what model.ts computes.
// Every marked answer and every number in a prompt, given, step, hint or explanation is computed here from the M07 model (model.ts);
// a phrase that states a result (where the jaw moves more, which points are in line) is looked up from the value the model gave.
// tests/content.test.ts compares them with tests/content-reference.json, which tests/content-reference.mjs produces without the model.
// Movement only (chapter SSOT PV14): nothing here states or implies a force, a holding force or a mechanical advantage.
// Lengths are in millimetres and angles in degrees on the page; the model works in metres and radians.
import { DEAD_ARM, armPerHandle, toggleAt, validToggle } from './model';
import type { Pt, ToggleDims } from './model';
import { DIMS } from './station';
import { parseNumber, tolerance } from '../../src/shared/learning/grade';
import type { ChoiceField, Mark, NumberField } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, f, item, num } from '../../src/shared/learning/authoring';

const MM = 1000;
const fail = (what: string): never => { throw new Error('M07 content: ' + what); };
const mmOf = (metres: number) => Math.round(metres * MM * 1e6) / 1e6;

/** A clamp in millimetres: handle pivot A, handle crank a = AB, link b = BC, link pin C in the arm's own frame, and the jaw's distance from D. */
export interface Clamp { readonly A: readonly [number, number]; readonly a: number; readonly b: number; readonly c: readonly [number, number]; readonly jaw: number }
/**
 * The clamps of the lesson. "bench" is the Experiment's clamp (station.ts DIMS) and is used only in the reading text and its figures.
 * P, Q, S, T and U were newly authored for the problems. In each, A and C are level in the toggle position, so the handle crank
 * points straight left from A when the links are in line; tests/content-reference.mjs restates the table by hand.
 */
export const clamps = {
  bench: { A: [mmOf(DIMS.A[0]), mmOf(DIMS.A[1])], a: mmOf(DIMS.a), b: mmOf(DIMS.b), c: [mmOf(DIMS.c[0]), mmOf(DIMS.c[1])], jaw: mmOf(DIMS.jaw) },
  P: { A: [88, 24], a: 34, b: 86, c: [32, -24], jaw: 110 },
  Q: { A: [70, 10], a: 27, b: 67, c: [24, -10], jaw: 90 },
  S: { A: [80, 21], a: 30, b: 78, c: [28, -21], jaw: 100 },
  T: { A: [87, 14], a: 38, b: 97, c: [48, -14], jaw: 125 },
  U: { A: [84, 15], a: 32, b: 88, c: [36, -15], jaw: 115 },
} as const satisfies Record<string, Clamp>;
export type ClampKey = keyof typeof clamps;

/** The givens of every figure, reading number and problem, in one table. tests/content-reference.mjs restates it by hand and the test compares the two. */
export const cases = {
  'reading-windows': { kind: 'arc', clamp: 'bench', windows: [[95, 85], [55, 45], [10, 0]] },
  'reading-rate': { kind: 'rate', clamp: 'bench', at: [40, 95, 10], small: 2 },
  'reading-line': { kind: 'line', clamp: 'bench', h: 10 },
  'reading-past': { kind: 'close', clamp: 'bench', h: -5 },
  'recap-transfer': { kind: 'pad', clamp: 'S', window: [50, 40], far: 140 },
  'M07-P013': { kind: 'arc', clamp: 'P', windows: [[60, 50], [20, 10]] },
  'M07-P014': { kind: 'arc', clamp: 'Q', windows: [[100, 90], [45, 35]] },
  'M07-P015': { kind: 'rate', clamp: 'S', at: [40], small: 2 },
  'M07-P016': { kind: 'rate', clamp: 'T', at: [60], small: 3 },
  'M07-P017': { kind: 'line', clamp: 'U', h: 10 },
  'M07-P018': { kind: 'line', clamp: 'P', h: 6 },
  'M07-P019': { kind: 'close', clamp: 'Q', h: 14 },
  'M07-P020': { kind: 'close', clamp: 'S', h: -7 },
  'M07-P021': { kind: 'arc', clamp: 'S', windows: [[30, 20]] },
  'M07-P022': { kind: 'rate', clamp: 'Q', at: [55], small: 2 },
  'M07-P023': { kind: 'rate', clamp: 'P', at: [90, 45, 10], small: 2 },
  'M07-P024': { kind: 'pad', clamp: 'T', window: [55, 45], far: 150 },
  'M07-P025': { kind: 'line', clamp: 'T', h: 15 },
  'M07-P026': { kind: 'dead', clamp: 'U', past: 3 },
  'M07-P027': { kind: 'rate', clamp: 'U', at: [12, 4], small: 2 },
  'M07-P028': { kind: 'close', clamp: 'U', h: 18 },
} as const;

const wrap = (x: number) => ((x + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
const gap = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]) * MM;
const dimsOf = (key: ClampKey, jaw?: number): ToggleDims => {
  const c = clamps[key], d: ToggleDims = { A: [c.A[0] / MM, c.A[1] / MM], a: c.a / MM, b: c.b / MM, c: [c.c[0] / MM, c.c[1] / MM], jaw: (jaw ?? c.jaw) / MM };
  return validToggle(d) ? d : fail(`clamp ${key} is not in line in its toggle position`);
};
/** Distance from the arm pivot D to the link pin C, mm. */
export const armRadius = (key: ClampKey): number => Math.hypot(clamps[key].c[0], clamps[key].c[1]);

/**
 * One position of a clamp, everything from the model. h is the handle angle in degrees back from the toggle position (negative past it).
 * turn: arm degrees from the toggle position. s: jaw distance along its arc from its lowest point. beta: angle at pin B between the crank and the link.
 * zeta: angle at pin C between the link and the line to D. n: arm degrees for each handle degree. perDeg: jaw mm for each handle degree.
 * AC, DB: distances. atD: angle at D between DB and DC. dirDB, dirDC: directions from the x axis. swing: arc that pin B has moved from the line.
 */
export function clampAt(key: ClampKey, h: number, jaw?: number) {
  const d = dimsOf(key, jaw), p = toggleAt(d, h * DEG), rate = armPerHandle(d, p), line = toggleAt(d, 0);
  if (p.status !== 'valid' || rate === null || line.status !== 'valid') return fail(`clamp ${key} has no position at ${h} degrees`);
  // The clamp is built with pin C anticlockwise from pin B as seen from D, and it cannot jump to the mirror-image assembly. model.ts keeps the root
  // nearer the toggle-position arm angle, which for some sizes is the mirror image over part of the swing. Such a position is refused here, not printed.
  if (!(p.B![0] * p.C![1] - p.B![1] * p.C![0] > 0)) return fail(`the model leaves the built branch of clamp ${key} at ${h} degrees`);
  const dirDC = p.theta! + Math.atan2(d.c[1], d.c[0]), dirDB = Math.atan2(p.B![1], p.B![0]), n = Math.abs(rate);
  return {
    turn: Math.abs(wrap(p.theta! - DEAD_ARM)) / DEG, s: p.rise! * MM, beta: p.toggleAngle! / DEG, zeta: Math.abs(wrap(p.gamma! - dirDC)) / DEG,
    n, perDeg: d.jaw * MM * n * DEG, AC: gap(d.A, p.C!), Bx: p.B![0] * MM, By: p.B![1] * MM, DB: gap([0, 0], p.B!), BC: gap(p.B!, p.C!),
    atD: Math.abs(wrap(dirDC - dirDB)) / DEG, dirDB: dirDB / DEG, dirDC: dirDC / DEG, swing: d.a * MM * Math.abs(p.phi! - line.phi!),
    points: { A: d.A, B: p.B!, C: p.C!, D: [0, 0] as Pt, J: p.J! },
  };
}
/** A part of the swing: the handle goes from one angle to another. The arm readings at both ends, the arm turn between them and the jaw travel. */
export function windowOf(key: ClampKey, from: number, to: number, jaw?: number) {
  const start = clampAt(key, from, jaw), end = clampAt(key, to, jaw);
  return { from, to, t1: start.turn, t2: end.turn, turn: Math.abs(start.turn - end.turn), travel: Math.abs(start.s - end.s) };
}
/** Which three of the named points lie in one straight line at a position, as the keys "ABC", "BCD" and so on. */
export function inLine(key: ClampKey, h: number): string[] {
  const pts = clampAt(key, h).points, names = ['A', 'B', 'C', 'D', 'J'] as const, found: string[] = [];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) for (let k = j + 1; k < names.length; k++) {
    const p = pts[names[i]!], q = pts[names[j]!], r = pts[names[k]!];
    if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) * MM * MM < 1e-6) found.push(names[i]! + names[j]! + names[k]!);
  }
  return found;
}

// ---- answers a learner can type, with the feedback each wrong one deserves ----
/** A wrong value that a named slip produces, and what to say when the learner types it. */
export interface Trap { readonly key: string; readonly value: number; readonly say: string }
const trapsBy = new Map<NumberField, readonly Trap[]>(), optionsBy = new Map<ChoiceField, { readonly keys: readonly string[]; readonly whys: readonly string[] }>();
/** The named slips of a number field (none when the field has none). */
export const trapsOf = (field: NumberField): readonly Trap[] => trapsBy.get(field) ?? [];
function trapped(field: NumberField, traps: readonly (readonly [string, number, string])[]): NumberField {
  for (const [key, value] of traps) if (Math.abs(value - field.expected) <= 2 * tolerance(field)) fail(`the slip "${key}" of ${field.id} gives the right answer by accident (${value} against ${field.expected})`);
  trapsBy.set(field, traps.map(([key, value, say]) => ({ key, value, say })));
  return field;
}
/** A choice whose right option is found from a value the model gave, never typed in as a place. Each wrong option carries the slip it stands for. */
function pick(id: string, label: string, options: readonly (readonly [key: string, text: string, why: string])[], right: string): ChoiceField {
  const answer = options.findIndex(([key]) => key === right);
  if (answer < 0) return fail(`no option "${right}" for ${label}`);
  const field = choice(id, label, options.map(([, text]) => text), answer);
  optionsBy.set(field, { keys: options.map(([key]) => key), whys: options.map(([, , why], i) => (i === answer ? '' : why)) });
  return field;
}
/** The key of the option a choice field marks right (for the tests). */
export const rightKey = (field: ChoiceField): string => optionsBy.get(field)?.keys[field.answer] ?? fail('unknown choice field');
/** What to say to a learner who chose option i of a choice field: the slip that option stands for. */
export const whyOf = (field: ChoiceField, i: number): string => optionsBy.get(field)?.whys[i] ?? '';
/**
 * The feedback after "Check my answer" when something is not right: it speaks about the first answer that is not right.
 * A wrong choice gets the slip its option stands for. A number that equals a named slip gets that slip. Anything else gets the problem's general pointer.
 */
export function advise(p: Problem, values: readonly string[], marks: readonly Mark[]): string {
  const i = marks.findIndex((m) => m !== 'right'), field = p.fields[i];
  if (!field) return '';
  if (marks[i] === 'empty') return 'Fill in every answer, then check.';
  if (field.kind === 'choice') return `${field.label}: ${whyOf(field, Number(values[i]))}`;
  const v = parseNumber(values[i] ?? '');
  if (v === null) return `${field.label}: enter the number without a unit.`;
  const trap = trapsOf(field).find((t) => Math.abs(v - t.value) <= tolerance({ ...field, expected: t.value }) + 1e-12);
  return `${field.label}: ${trap ? trap.say : p.slip}`;
}

// ---- how numbers are printed and marked ----
/** A value as the page prints it. */
const pr = (v: number, d: number) => Number(v.toFixed(d));
/** Prints a model value and refuses to if the sum written beside it, done with the printed numbers, would print differently. So every worked line is true as printed. */
function shown(value: number, decimals: number, fromPrinted: number, what: string): string {
  const s = f(value, decimals);
  return s === f(fromPrinted, decimals) ? s : fail(`${what}: the model gives ${s}, the printed numbers give ${f(fromPrinted, decimals)}`);
}
/** Marked lengths are accepted within half a percent, or half the last printed digit where that is wider (working decision C1-34, provisional). */
const LENGTH = { tol: 0.005 } as const;
const mm1 = (id: string, label: string, value: number) => num(id, label, 'mm', value, 1, LENGTH);
const mm2 = (id: string, label: string, value: number) => num(id, label, 'mm', value, 2, LENGTH);
const deg2 = (id: string, label: string, value: number) => num(id, label, 'degrees', value, 2);
/** A size that is an exact whole number (a + b, a straight angle): no 2 percent allowance. */
const whole = (id: string, label: string, unit: string, value: number) => Math.abs(value - Math.round(value)) < 1e-9 ? num(id, label, unit, value, 0, { tol: 0 }) : fail(`${label} is not a whole number: ${value}`);
/** Answers that the shared 2 percent rule would mark too loosely: a small difference of two large numbers, or a step on the way to one.
 *  A position calculation is marked within 0.05 mm or 0.05° at each step and 0.1 mm for the jaw; a distance from A to C within 0.02 mm. */
const fine = (id: string, label: string, value: number) => num(id, label, 'degrees', value, 2, { abs: 0.05 });
const fineMm = (id: string, label: string, value: number, abs = 0.05) => num(id, label, 'mm', value, 2, { abs });
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const said = (field: ChoiceField) => lower(field.options[field.answer]!);

const FROM_LINE = 'Handle angles are measured back, towards open, from the toggle position, where A, B and C lie in one line';
const READINGS = 'Angles read from the model are given to 0.01°';
const STEPS = 'Step by step';
const IN_DEGREES = 'The angle is still in degrees. An arc is the radius times the angle in radians.';
const NOT_CHANGE = 'That uses one arm reading, not the change between the two. The travel in a part of the swing comes from how far the arm turns in it.';
const HANDLE_TURN = 'That is the turn of the handle. The arm turns by the difference of its own two readings.';
const SWAPPED = 'The two angles are swapped. β is at the handle pin B and belongs with the crank length; ζ is at pin C and belongs with the distance from D.';
const NO_SINES = 'That is only the ratio of the two lengths. Each length must be multiplied by the sine of its own angle.';
const PER_RADIAN = 'That is the jaw movement for each radian of handle. One degree is π ÷ 180 of a radian.';
const NO_RADIUS = 'That is the arm turn in radians, without the distance from D to the jaw. The jaw moves on a circle of that radius.';
const FOLDED = 'That is the distance with the link folded back over the handle crank. In the toggle position the two are stretched out end to end.';
const PLUS_SIGN = 'Check the sign of the last term of the cosine rule. It is minus 2ab cos β, and cos β is itself negative here.';
const NOT_MOVED = 'That is the in-line distance again. Out of line, A, B and C make a triangle, and its third side is a little shorter.';
const STILL_IN_LINE = 'That is the distance with the crank still in line. Move pin B round its circle by the handle angle first.';
const BEFORE_LINE = 'That is the arm turn with the handle the same angle before the line. Past the line, pin B is above the line through A.';

// The options of each choice. The right one is found from the model; each wrong one stands for a real slip, named in its feedback.
const WHERE = {
  open: ['at the opening end', 'You chose the part where the clamp is widest open. Wide open does not mean fast: compare the two arm turns.'],
  mid: ['in mid-swing', 'You chose mid-swing by habit. Compare the two arm turns.'],
  near: ['near the line', 'You chose the part nearest the line. There pin B moves almost at right angles to the link, so the arm turns less.'],
} as const;
const moreOptions = (order: readonly ('first' | 'second' | 'same')[], where: Readonly<Record<'first' | 'second', keyof typeof WHERE>>) => order.map((key) => ({
  first: ['first', `In the first part, ${WHERE[where.first][0]}`, WHERE[where.first][1]],
  second: ['second', `In the second part, ${WHERE[where.second][0]}`, WHERE[where.second][1]],
  same: ['same', 'The same in both parts', 'Equal turns of the handle do not give equal movements of the jaw. Compare the two arm turns.'],
} as const)[key]);
/** Where the jaw moved more. Two parts that tie to the printed tenth of a millimetre are refused: the sentences below need a clear winner. */
const moreKey = (first: number, second: number) => (Math.abs(first - second) < 0.05 ? fail('the two parts of the swing give the same travel') : first > second ? 'first' : 'second');

/** The two readings and the two sums of one part of the swing, as the steps and explanations print them. */
function arcLines(key: ClampKey, w: ReturnType<typeof windowOf>, id: string) {
  const R = clamps[key].jaw, t1 = f(w.t1, 2), t2 = f(w.t2, 2);
  const turn = shown(w.turn, 2, pr(w.t1, 2) - pr(w.t2, 2), `${id} arm turn`), travel = shown(w.travel, 1, R * pr(w.turn, 2) * DEG, `${id} travel`);
  return { R, t1, t2, turn, travel };
}
const arcGiven = (w: ReturnType<typeof windowOf>) => `Handle from ${w.from}° to ${w.to}°: the arm stands ${f(w.t1, 2)}° and then ${f(w.t2, 2)}° from its toggle position`;
const arcTraps = (key: ClampKey, w: ReturnType<typeof windowOf>): (readonly [string, number, string])[] => [['degrees', clamps[key].jaw * w.turn, IN_DEGREES], ['reading', clamps[key].jaw * w.t1 * DEG, NOT_CHANGE]];

// ---- worked example 1 and practice 1: jaw travel in equal parts of the swing ----
const c13 = cases['M07-P013'], w13 = c13.windows.map(([from, to]) => windowOf(c13.clamp, from, to)), l13 = w13.map((w, i) => arcLines(c13.clamp, w, `M07-P013 part ${i + 1}`));
const MORE13 = moreOptions(['same', 'first', 'second'], { first: 'mid', second: 'near' });
const more13 = pick('more', 'Where the jaw moves more', MORE13, moreKey(w13[0]!.travel, w13[1]!.travel));
const W1: Problem = { id: 'M07-P013', kind: 'worked', slip: '', explanation: '',
  prompt: 'The handle of a toggle clamp is lowered through two parts of its swing, 10° each time. Find how far the jaw moves each time, and say where it moves more.',
  given: [`The jaw J is ${l13[0]!.R} mm from the arm pivot D`, FROM_LINE, arcGiven(w13[0]!), arcGiven(w13[1]!), READINGS],
  fields: [deg2('turn1', 'Arm turn in the first part', w13[0]!.turn), mm1('travel1', 'Jaw travel in the first part', w13[0]!.travel),
    deg2('turn2', 'Arm turn in the second part', w13[1]!.turn), mm1('travel2', 'Jaw travel in the second part', w13[1]!.travel), more13],
  methods: [{ name: STEPS, steps: [
    'The jaw is fixed to the arm, and the arm turns about D. So the jaw moves along a circle about D.',
    `Both readings are measured from the toggle position. So in the first part the arm turns by their difference, ${l13[0]!.t1} − ${l13[0]!.t2} = ${l13[0]!.turn}°.`,
    'The length of an arc is its radius times the angle in radians. To change degrees to radians, multiply by π ÷ 180.',
    `The jaw is ${l13[0]!.R} mm from D, so in the first part it travels ${l13[0]!.R} × ${l13[0]!.turn} × π ÷ 180 = ${l13[0]!.travel} mm.`,
    `Second part: the arm turns ${l13[1]!.t1} − ${l13[1]!.t2} = ${l13[1]!.turn}°. Jaw travel = ${l13[1]!.R} × ${l13[1]!.turn} × π ÷ 180 = ${l13[1]!.travel} mm.`,
    `The same 10° of handle gave ${l13[0]!.travel} mm and then ${l13[1]!.travel} mm. The jaw moves more ${said(more13).replace(/^in the (first|second) part, /, '')}.`] }] };

const c14 = cases['M07-P014'], w14 = c14.windows.map(([from, to]) => windowOf(c14.clamp, from, to)), l14 = w14.map((w, i) => arcLines(c14.clamp, w, `M07-P014 part ${i + 1}`));
const MORE14 = moreOptions(['first', 'second', 'same'], { first: 'open', second: 'mid' });
const more14 = pick('more', 'Where the jaw moves more', MORE14, moreKey(w14[0]!.travel, w14[1]!.travel));
const P1: Problem = { id: 'M07-P014', kind: 'practice',
  prompt: 'The handle of another toggle clamp is lowered through two parts of its swing, 10° each time. Find how far the jaw moves each time, and say where it moves more.',
  given: [`The jaw J is ${l14[0]!.R} mm from the arm pivot D`, FROM_LINE, arcGiven(w14[0]!), arcGiven(w14[1]!), READINGS],
  fields: [trapped(deg2('turn1', 'Arm turn in the first part', w14[0]!.turn), [['handle', 10, HANDLE_TURN]]), trapped(mm1('travel1', 'Jaw travel in the first part', w14[0]!.travel), arcTraps(c14.clamp, w14[0]!)),
    trapped(deg2('turn2', 'Arm turn in the second part', w14[1]!.turn), [['handle', 10, HANDLE_TURN]]), trapped(mm1('travel2', 'Jaw travel in the second part', w14[1]!.travel), arcTraps(c14.clamp, w14[1]!)), more14],
  hint: 'Subtract the two arm readings of a part. Change that angle to radians, then multiply by the distance from D to the jaw.',
  slip: 'Use the change in the arm angle within the part, changed to radians, and the distance from D to the jaw.',
  explanation: `The arm turns ${l14[0]!.turn}° and then ${l14[1]!.turn}°, so the jaw moves ${l14[0]!.travel} mm and then ${l14[1]!.travel} mm. It moves more ${said(more14).replace(/^in the (first|second) part, /, '')}.` };

// ---- worked example 2 and practice 2: how far the jaw moves for each degree of handle ----
/** The sums of the rate at one position, as the steps print them. along: the part of each pin's movement that lies along the link, per radian of turn. */
function rateLines(key: ClampKey, h: number, small: number, id: string) {
  const c = clamps[key], r = armRadius(key), p = clampAt(key, h), beta = f(p.beta, 2), zeta = f(p.zeta, 2);
  const alongB = c.a * Math.sin(pr(p.beta, 2) * DEG), alongC = r * Math.sin(pr(p.zeta, 2) * DEG);
  const n = shown(p.n, 2, pr(alongB, 2) / pr(alongC, 2), `${id} arm turn per handle degree`);
  const perDeg = shown(p.perDeg, 2, c.jaw * (pr(alongB, 2) / pr(alongC, 2)) * DEG, `${id} jaw per degree`);
  const about = shown(p.perDeg * small, 1, small * pr(p.perDeg, 2), `${id} small turn`);
  const actual = f(windowOf(key, h + small / 2, h - small / 2).travel, 1);
  return { a: c.a, r: f(r, 0), R: c.jaw, beta, zeta, alongB: f(alongB, 2), alongC: f(alongC, 2), n, perDeg, about, actual, value: p, small, above: h + small / 2, below: h - small / 2 };
}
const rateGiven = (l: ReturnType<typeof rateLines>) => [`Handle crank AB: a = ${l.a} mm`, `From the arm pivot D to the link pin C: r = ${l.r} mm`, `From D to the jaw J: R = ${l.R} mm`,
  `Angle at pin B between the handle crank and the link: β = ${l.beta}°`, `Angle at pin C between the link and the line to D: ζ = ${l.zeta}°`, READINGS];
const rateTraps = (key: ClampKey, p: ReturnType<typeof clampAt>) => ({
  n: [['swapped', (clamps[key].a * Math.sin(p.zeta * DEG)) / (armRadius(key) * Math.sin(p.beta * DEG)), SWAPPED], ['no-sines', clamps[key].a / armRadius(key), NO_SINES]] as (readonly [string, number, string])[],
  perDeg: [['per-radian', clamps[key].jaw * p.n, PER_RADIAN], ['no-radius', p.n * DEG, NO_RADIUS]] as (readonly [string, number, string])[],
});
/** The same two slips carried on to the jaw movement, for a question that does not ask for the arm turn first. */
const jawTraps = (key: ClampKey, p: ReturnType<typeof clampAt>) => rateTraps(key, p).n.map(([k, n, say]) => [k, clamps[key].jaw * n * DEG, say] as const);
const RATE_N = 'Arm degrees for each degree of handle', RATE_JAW = 'Jaw movement for each degree of handle';

const c15 = cases['M07-P015'], l15 = rateLines(c15.clamp, c15.at[0], c15.small, 'M07-P015');
const W2: Problem = { id: 'M07-P015', kind: 'worked', slip: '', explanation: '',
  prompt: 'A toggle clamp stands in the position listed. Find how far its arm turns, and how far its jaw moves, for each degree of handle.',
  given: rateGiven(l15),
  fields: [num('n', RATE_N, '', l15.value.n, 2), num('perDeg', RATE_JAW, 'mm', l15.value.perDeg, 2), mm1('about', `Jaw travel for a ${l15.small}° turn of the handle, about`, l15.value.perDeg * l15.small)],
  methods: [{ name: STEPS, steps: [
    'Pin B moves at right angles to the handle crank. Only the part of that movement that lies along the link reaches pin C.',
    `For each radian the handle turns, that part is a sin β = ${l15.a} × sin ${l15.beta}° = ${l15.alongB} mm.`,
    'Pin C moves at right angles to the line DC. The link is rigid, so C must move the same distance along the link.',
    `For each radian the arm turns, C moves r sin ζ = ${l15.r} × sin ${l15.zeta}° = ${l15.alongC} mm along the link.`,
    `The two must match, so the arm turns ${l15.alongB} ÷ ${l15.alongC} = ${l15.n} degrees for each degree of handle.`,
    `The jaw is ${l15.R} mm from D. For each degree of handle it moves ${l15.R} × ${l15.alongB} ÷ ${l15.alongC} × π ÷ 180 = ${l15.perDeg} mm.`,
    `So a ${l15.small}° turn moves the jaw about ${l15.small} × ${l15.perDeg} = ${l15.about} mm. The model gives ${l15.actual} mm from ${l15.above}° to ${l15.below}°.`] }] };

const c16 = cases['M07-P016'], l16 = rateLines(c16.clamp, c16.at[0], c16.small, 'M07-P016'), t16 = rateTraps(c16.clamp, l16.value);
const P2: Problem = { id: 'M07-P016', kind: 'practice',
  prompt: 'Find how far the arm turns, and how far the jaw moves, for each degree of handle in the position listed.',
  given: rateGiven(l16),
  fields: [trapped(num('n', RATE_N, '', l16.value.n, 2), t16.n), trapped(num('perDeg', RATE_JAW, 'mm', l16.value.perDeg, 2), t16.perDeg), mm1('about', `Jaw travel for a ${l16.small}° turn of the handle, about`, l16.value.perDeg * l16.small)],
  hint: 'Divide a sin β by r sin ζ for the arm. For the jaw, multiply that by R and by π ÷ 180.',
  slip: 'Keep β with the crank length and ζ with the distance from D to C. Then bring in the distance from D to the jaw.',
  explanation: `The arm turns ${l16.n} degrees and the jaw moves ${l16.perDeg} mm for each degree of handle. A ${l16.small}° turn moves the jaw about ${l16.about} mm.` };

// ---- worked example 3 and practice 3: the toggle position, and why C hardly moves near it ----
function lineLines(key: ClampKey, h: number, id: string) {
  const c = clamps[key], p = clampAt(key, h), line = clampAt(key, 0), beta = f(p.beta, 2);
  const square = c.a * c.a + c.b * c.b - 2 * c.a * c.b * Math.cos(pr(p.beta, 2) * DEG);
  const AC = shown(p.AC, 2, Math.sqrt(pr(square, 1)), `${id} distance AC`), short = shown(line.AC - p.AC, 2, pr(line.AC, 0) - pr(p.AC, 2), `${id} shortfall`);
  const swing = shown(p.swing, 2, c.a * h * DEG, `${id} arc of pin B`);
  return { a: c.a, b: c.b, h, beta, square: f(square, 1), AC, short, swing, line: f(line.AC, 0), value: p, inLine: line.AC,
    plus: Math.sqrt(c.a * c.a + c.b * c.b + 2 * c.a * c.b * Math.cos(p.beta * DEG)) };
}
/** Why pin C hardly moves near the line, found from the model: the link keeps its length, and pin B moves nearly square to it. */
const whyKey = (key: ClampKey, h: number) => { const p = clampAt(key, h); return Math.abs(p.BC - clamps[key].b) < 1e-9 && Math.abs(p.beta - 90) > 80 ? 'square' : fail(`no reason holds for clamp ${key} at ${h} degrees`); };
const LINE_AC0 = 'Distance from A to C with the links in line', LINE_SHORT = 'How much shorter that is than the in-line distance';

const c17 = cases['M07-P017'], l17 = lineLines(c17.clamp, c17.h, 'M07-P017');
const W3: Problem = { id: 'M07-P017', kind: 'worked', slip: '', explanation: '',
  prompt: `Find how far pin C is from the handle pivot A when the links are in line. Then find it with the handle ${l17.h}° back from the line, and compare the change with how far pin B has moved.`,
  given: [`Handle crank AB: a = ${l17.a} mm`, `Link BC: b = ${l17.b} mm`, `With the handle ${l17.h}° back from the line, the angle at pin B between the crank and the link is β = ${l17.beta}°`, READINGS],
  fields: [whole('line', LINE_AC0, 'mm', l17.inLine), fineMm('AC', `Distance from A to C with the handle ${l17.h}° back`, l17.value.AC, 0.02), fineMm('short', LINE_SHORT, l17.inLine - l17.value.AC, 0.02), mm2('swing', 'Distance pin B has moved along its circle', l17.value.swing)],
  methods: [{ name: STEPS, steps: [
    `In line, B lies on the straight line from A to C. So AC = a + b = ${l17.a} + ${l17.b} = ${l17.line} mm, the most it can be.`,
    'Out of line, A, B and C make a triangle. Two sides and the angle between them are known, so use the cosine rule.',
    `AC² = ${l17.a}² + ${l17.b}² − 2 × ${l17.a} × ${l17.b} × cos ${l17.beta}° = ${l17.square}. So AC = ${l17.AC} mm.`,
    `That is ${l17.line} − ${l17.AC} = ${l17.short} mm shorter than in line.`,
    `Pin B is ${l17.a} mm from A and has turned ${l17.h}°. Along its circle it has moved ${l17.a} × ${l17.h} × π ÷ 180 = ${l17.swing} mm.`,
    `Pin B moved ${l17.swing} mm, yet the distance from A to C changed by only ${l17.short} mm. Near the line, B moves almost at right angles to the link.`,
    'Where C sits on its circle about D depends on its distance from A. That distance barely changed, so the arm has barely turned.'] }] };

const c18 = cases['M07-P018'], l18 = lineLines(c18.clamp, c18.h, 'M07-P018');
const WHY = [
  ['slower', 'The handle is turning more slowly there', 'Nothing in this model depends on how fast the handle is turned. The reason is in the directions of the links.'],
  ['shorter', 'The link gets shorter as it nears the line', 'The link is rigid: it keeps its length in every position. Look at the direction in which pin B is moving.'],
  ['square', 'Pin B moves almost at right angles to the link', ''],
] as const;
const why18 = pick('why', 'Why pin C hardly moves near the line', WHY, whyKey(c18.clamp, c18.h));
const P3: Problem = { id: 'M07-P018', kind: 'practice',
  prompt: `Find how far pin C is from A when the links are in line, and with the handle ${l18.h}° back from the line. Find how far pin B has moved, and say why C has moved so little.`,
  given: [`Handle crank AB: a = ${l18.a} mm`, `Link BC: b = ${l18.b} mm`, `With the handle ${l18.h}° back from the line, the angle at pin B between the crank and the link is β = ${l18.beta}°`, READINGS],
  fields: [trapped(whole('line', LINE_AC0, 'mm', l18.inLine), [['folded', l18.b - l18.a, FOLDED]]), trapped(fineMm('AC', `Distance from A to C with the handle ${l18.h}° back`, l18.value.AC, 0.02), [['plus', l18.plus, PLUS_SIGN], ['in-line', l18.inLine, NOT_MOVED]]),
    fineMm('short', LINE_SHORT, l18.inLine - l18.value.AC, 0.02), trapped(mm2('swing', 'Distance pin B has moved along its circle', l18.value.swing), [['degrees', l18.a * l18.h, IN_DEGREES]]), why18],
  hint: 'Add the two lengths for the in-line distance. Use the cosine rule with the angle at B for the other, and an arc for pin B.',
  slip: 'Work through the in-line sum, the cosine rule with the angle at B, and the arc of pin B, in that order.',
  explanation: `In line AC is ${l18.line} mm. With the handle ${l18.h}° back it is ${l18.AC} mm, only ${l18.short} mm shorter, although pin B has moved ${l18.swing} mm. The reason: ${said(why18)}.` };

// ---- worked example 4 and practice 4: where the arm is, from the handle angle ----
function closeLines(key: ClampKey, h: number, id: string) {
  const c = clamps[key], r = armRadius(key), p = clampAt(key, h), dead = clampAt(key, 0), back = Math.abs(h), up = h < 0;
  const Bx = shown(p.Bx, 2, c.A[0] - c.a * Math.cos(back * DEG), `${id} B across`), By = shown(p.By, 2, c.A[1] + (up ? 1 : -1) * c.a * Math.sin(back * DEG), `${id} B up`);
  const DB = shown(p.DB, 2, Math.hypot(pr(p.Bx, 2), pr(p.By, 2)), `${id} distance DB`), dirDB = shown(p.dirDB, 2, Math.atan2(pr(p.By, 2), pr(p.Bx, 2)) / DEG, `${id} direction of DB`);
  const cosD = (r * r + pr(p.DB, 2) ** 2 - c.b * c.b) / (2 * r * pr(p.DB, 2)), atD = shown(p.atD, 2, Math.acos(pr(cosD, 4)) / DEG, `${id} angle at D`);
  const dirDC = shown(p.dirDC, 2, pr(p.dirDB, 2) + pr(p.atD, 2), `${id} direction of DC`), turn = shown(p.turn, 2, pr(dead.dirDC, 2) - pr(p.dirDC, 2), `${id} arm turn`);
  const s = shown(p.s, 2, c.jaw * pr(p.turn, 2) * DEG, `${id} jaw distance`);
  return { A: c.A, a: c.a, b: c.b, r: f(r, 0), R: c.jaw, back, up, Bx, By, DB, dirDB, cosD: f(cosD, 4).replace('-', '−'), atD, dirDC, dead: f(dead.dirDC, 2), deadDir: dead.dirDC, turn, s, value: p, inLineDB: dead.DB, mirror: () => clampAt(key, -h) };
}
const closeGiven = (l: ReturnType<typeof closeLines>, jaw = true) => ['Measure x to the right and y up from the arm pivot D', `Handle pivot A is at (${l.A[0]}, ${l.A[1]}) mm. Handle crank AB = ${l.a} mm and link BC = ${l.b} mm`,
  jaw ? `Link pin C is ${l.r} mm from D, and the jaw J is ${l.R} mm from D` : `Link pin C is ${l.r} mm from D`, `With the links in line, the crank points straight left from A and the line DC stands ${l.dead}° anticlockwise from the x axis`,
  'Pin C stays on the anticlockwise side of the line from D to B', `The crank has turned ${l.back}° from that position, with pin B moving ${l.up ? 'up' : 'down'}`];
const CLOSE_DB = 'Distance from D to pin B', CLOSE_AT_D = 'Angle at D between DB and DC', CLOSE_TURN = 'Arm turn from the toggle position', CLOSE_S = 'Jaw distance along its arc from its lowest point';

const AT_D_FROM_X = 'That is the direction of DC from the x axis. The angle at D is measured from DB, so take off the direction of DB.';
const NO_DB = 'That takes the angle at D as the direction of DC. DB does not lie along the x axis: add its direction first.';
const AT_C = 'That is how far pin C has moved. The jaw is further from D, so its arc is longer.';
/** The slips of a position calculation: the direction of DC typed for the angle at D, and the direction of DB left out of the arm turn. */
const atDTraps = (l: ReturnType<typeof closeLines>) => [['direction', l.value.dirDC, AT_D_FROM_X]] as const;
const noDB = (l: ReturnType<typeof closeLines>) => ['no-DB', Math.abs(l.deadDir - l.value.atD), NO_DB] as const;
const c19 = cases['M07-P019'], l19 = closeLines(c19.clamp, c19.h, 'M07-P019');
const W4: Problem = { id: 'M07-P019', kind: 'worked', slip: '', explanation: '',
  prompt: `The handle of a toggle clamp is ${l19.back}° back from the toggle position. Find how far the arm has turned from its toggle position, and how far the jaw is from its lowest point.`,
  given: closeGiven(l19),
  fields: [fineMm('DB', CLOSE_DB, l19.value.DB), fine('atD', CLOSE_AT_D, l19.value.atD), fine('turn', CLOSE_TURN, l19.value.turn), fineMm('s', CLOSE_S, l19.value.s, 0.1)],
  methods: [{ name: STEPS, steps: [
    `Pin B is ${l19.a} mm from A, on a crank turned ${l19.back}° down from the line. So B = (${l19.A[0]} − ${l19.a} cos ${l19.back}°, ${l19.A[1]} − ${l19.a} sin ${l19.back}°) = (${l19.Bx}, ${l19.By}) mm.`,
    `From D, at the origin, pin B is DB = √(${l19.Bx}² + ${l19.By}²) = ${l19.DB} mm away. DB stands at tan⁻¹(${l19.By} ÷ ${l19.Bx}) = ${l19.dirDB}° from the x axis.`,
    'Pin C is a fixed distance from D and a fixed distance from B. So D, B and C make a triangle with all three sides known.',
    `The cosine rule gives the angle at D: cos D = (${l19.r}² + ${l19.DB}² − ${l19.b}²) ÷ (2 × ${l19.r} × ${l19.DB}) = ${l19.cosD}. So the angle at D is ${l19.atD}°.`,
    `C is on the anticlockwise side of DB. So DC stands at ${l19.dirDB} + ${l19.atD} = ${l19.dirDC}° from the x axis.`,
    `With the links in line, DC stands at ${l19.dead}°. The arm has turned ${l19.dead} − ${l19.dirDC} = ${l19.turn}°. Keep two decimals: it is a small difference of two large angles.`,
    `The jaw has moved ${l19.R} × ${l19.turn} × π ÷ 180 = ${l19.s} mm along its arc. The handle has turned ${l19.back}°, the arm only ${l19.turn}°.`] }] };

const c20 = cases['M07-P020'], l20 = closeLines(c20.clamp, c20.h, 'M07-P020');
const PAST = [
  ['back', 'Back up its arc a little', ''],
  ['lower', 'Lower than with the links in line', 'With the links in line the jaw is at its lowest point. Past the line the arm turns back, so the jaw comes up again.'],
  ['same', 'Exactly where it was with the links in line', 'The arm stops only at the instant the links are in line. Your own arm turn shows that it has moved since.'],
] as const;
const pastKey = (turn: number, s: number) => (turn > 1e-6 && s > 1e-6 ? 'back' : 'same');
const side20 = pick('where', 'Where the jaw is, compared with the toggle position', PAST, pastKey(l20.value.turn, l20.value.s));
const P4: Problem = { id: 'M07-P020', kind: 'practice',
  prompt: `The handle of a toggle clamp has been pushed ${l20.back}° past the toggle position, onto its stop. Find how far the arm has turned from its toggle position, and where the jaw is now.`,
  given: closeGiven(l20),
  fields: [trapped(fineMm('DB', CLOSE_DB, l20.value.DB), [['in-line', l20.inLineDB, STILL_IN_LINE]]), trapped(fine('atD', CLOSE_AT_D, l20.value.atD), atDTraps(l20)),
    trapped(fine('turn', CLOSE_TURN, l20.value.turn), [['before', l20.mirror().turn, BEFORE_LINE], noDB(l20)]), trapped(fineMm('s', CLOSE_S, l20.value.s, 0.1), [['pin-C', armRadius(c20.clamp) * l20.value.turn * DEG, AT_C]]), side20],
  hint: 'Past the line, pin B is above the line through A: add a sin of the angle to its height. Then close the triangle D, B, C as in the worked example.',
  slip: 'Find pin B first, then DB and its direction, then the angle at D by the cosine rule. Keep two decimals all the way.',
  explanation: `DB is ${l20.DB} mm and the angle at D is ${l20.atD}°. The arm has turned ${l20.turn}° from its toggle position, so the jaw is ${l20.s} mm from its lowest point: ${said(side20)}.` };

export const solved: readonly Problem[] = [W1, P1, W2, P2, W3, P3, W4, P4];

// ---- assessment ----
const c21 = cases['M07-P021'], w21 = windowOf(c21.clamp, c21.windows[0][0], c21.windows[0][1]), l21 = arcLines(c21.clamp, w21, 'M07-P021');
const c22 = cases['M07-P022'], l22 = rateLines(c22.clamp, c22.at[0], c22.small, 'M07-P022'), t22 = rateTraps(c22.clamp, l22.value);
const c23 = cases['M07-P023'], p23 = c23.at.map((h) => clampAt(c23.clamp, h)), best23 = p23.reduce((best, p, i) => (p.perDeg > p23[best]!.perDeg ? i : best), 0);
const PLACES23 = ['open', 'mid', 'near'] as const;
const MOST = [
  ['near', `With the handle ${c23.at[2]}° back, nearly in line`, 'You chose the position nearest the line. There pin B moves almost at right angles to the link, so the jaw moves least.'],
  ['open', `With the handle ${c23.at[0]}° back, at the opening end`, 'You chose the widest-open position. A wide-open clamp is not the same as a fast-moving jaw: compare the three rates.'],
  ['mid', `With the handle ${c23.at[1]}° back, in mid-swing`, ''],
] as const;
const most23 = pick('most', 'Position where a small handle turn moves the jaw most', MOST, PLACES23[best23]!);
const c24 = cases['M07-P024'], w24 = windowOf(c24.clamp, c24.window[0], c24.window[1]), far24 = windowOf(c24.clamp, c24.window[0], c24.window[1], c24.far), l24 = arcLines(c24.clamp, w24, 'M07-P024');
const ARM = [
  ['more', 'More than before', 'Moving the jaw along the arm does not change the links between A, B, C and D. The arm turns exactly as before.'],
  ['same', 'The same as before', ''],
  ['less', 'Less than before', 'A jaw further out does not hold the arm back in this model. The links are unchanged, so the arm turns as before.'],
] as const;
const arm24 = pick('arm', 'Arm turn after the jaw is moved out', ARM, Math.abs(far24.turn - w24.turn) < 1e-9 ? 'same' : far24.turn > w24.turn ? 'more' : 'less');
const c25 = cases['M07-P025'], l25 = lineLines(c25.clamp, c25.h, 'M07-P025');
const c26 = cases['M07-P026'], line26 = clampAt(c26.clamp, 0), past26 = clampAt(c26.clamp, -c26.past), found26 = inLine(c26.clamp, 0);
const POINTS = [
  ['ABD', 'D, A and B', 'D and A are the two fixed pivots, which never move. The toggle position is about the handle crank and the link coming into one line.'],
  ['BCD', 'B, C and D', 'B, C and D in line would be a different position, with the link in line with the arm. The toggle position is about the handle crank and the link.'],
  ['ABC', 'A, B and C', ''],
] as const;
const points26 = pick('points', 'Points that lie in one straight line', POINTS, POINTS.map(([key]) => key).filter((key) => found26.includes(key)).length === 1 ? POINTS.find(([key]) => found26.includes(key))![0] : fail('not exactly one offered set of points is in line in the toggle position'));
const AT_LINE = [
  ['stops', 'It stops for an instant', ''],
  ['fastest', 'It turns fastest', 'The arm turns fastest in mid-swing. In line, pin B moves at right angles to the link, so for an instant the arm does not turn.'],
  ['springs', 'It springs back at once', 'Nothing springs in this model: the parts are rigid. The arm stops for an instant, then turns back smoothly if the handle goes on.'],
] as const;
const arm26 = pick('arm', 'The arm at that instant', AT_LINE, line26.n < 1e-9 ? 'stops' : fail('the arm does not stop in the toggle position'));
const FURTHER = [
  ['down', 'It goes on down', 'In line the jaw is at its lowest point. If the handle goes further the arm turns back, not on.'],
  ['back', 'It comes back up a little', ''],
  ['still', 'It stays where it is', 'The arm stops only at the instant the links are in line. Past the line it turns back, so the jaw comes up a little.'],
] as const;
const past26Field = pick('further', 'The jaw, if the handle is pushed a little further', FURTHER, pastKey(past26.turn, past26.s) === 'back' ? 'back' : 'still');
const c27 = cases['M07-P027'], l27 = c27.at.map((h, i) => rateLines(c27.clamp, h, c27.small, `M07-P027 position ${i + 1}`)), line27 = clampAt(c27.clamp, 0);
const LIMIT = [
  ['grows', 'It grows without limit', 'You may be thinking of how firmly a clamp holds, which this model does not work out. The movement gets smaller: sin β nears zero as β nears 180°.'],
  ['steady', 'It stays the same', 'Equal turns of the handle do not give equal movements of the jaw. Compare your two answers: the one nearer the line is smaller.'],
  ['zero', 'It falls to zero', ''],
] as const;
const limit27 = pick('limit', 'As the links come into line, the jaw movement for each degree of handle', LIMIT, line27.perDeg < 1e-9 && l27[1]!.value.perDeg < l27[0]!.value.perDeg ? 'zero' : fail('the rate does not fall to zero at the line'));
const c28 = cases['M07-P028'], l28 = closeLines(c28.clamp, c28.h, 'M07-P028');

export const items: readonly Problem[] = [
  item('M07-P021', 'LO1', `The jaw of a toggle clamp is ${l21.R} mm from the arm pivot D. The handle is lowered from ${w21.from}° to ${w21.to}° back from the toggle position. The arm goes from ${l21.t1}° to ${l21.t2}° from its toggle position. How far does the arm turn, and how far does the jaw move along its arc?`,
    [trapped(deg2('turn', 'Arm turn', w21.turn), [['handle', Math.abs(w21.from - w21.to), HANDLE_TURN]]), trapped(mm1('travel', 'Jaw travel along its arc', w21.travel), arcTraps(c21.clamp, w21))],
    'Check that you used the change in the arm angle. Check the unit of the angle before you multiply.',
    `The arm turns ${l21.turn}°, so the jaw moves ${l21.R} × ${l21.turn} × π ÷ 180 = ${l21.travel} mm along its arc.`),
  item('M07-P022', 'LO1', `A toggle clamp has a handle crank AB of ${l22.a} mm. Its link pin C is ${l22.r} mm from the arm pivot D and its jaw is ${l22.R} mm from D. In one position the angle at pin B between the crank and the link is β = ${l22.beta}°. The angle at pin C between the link and the line to D is ζ = ${l22.zeta}°. How far does the arm turn, and how far does the jaw move, for each degree of handle?`,
    [trapped(num('n', RATE_N, '', l22.value.n, 2), t22.n), trapped(num('perDeg', RATE_JAW, 'mm', l22.value.perDeg, 2), t22.perDeg)],
    'Check which angle goes with which length. Check that the jaw movement is for one degree, not one radian.',
    `The arm turns ${l22.n} degrees and the jaw moves ${l22.perDeg} mm for each degree of handle.`),
  item('M07-P023', 'LO1', `A toggle clamp has a handle crank AB of ${clamps[c23.clamp].a} mm. Its link pin C is ${f(armRadius(c23.clamp), 0)} mm from the arm pivot D and its jaw is ${clamps[c23.clamp].jaw} mm from D. Three handle positions are listed, with the angle β at pin B and the angle ζ at pin C in each. At which one does a small turn of the handle move the jaw most, and how far does the jaw move there for each degree of handle?`,
    [most23, trapped(num('perDeg', 'Jaw movement for each degree of handle at that position', 'mm', p23[best23]!.perDeg, 2),
      [...jawTraps(c23.clamp, p23[best23]!), ...p23.map((p, i) => [PLACES23[i]!, p.perDeg, `That is the jaw movement ${lower(MOST.find(([key]) => key === PLACES23[i])![1])}. Work out the other positions too and take the largest.`] as const).filter((_, i) => i !== best23)])],
    'Compare the jaw movement for each degree of handle at all three positions before you choose.',
    `The jaw moves most ${said(most23)}: ${f(p23[best23]!.perDeg, 2)} mm for each degree of handle. At the other two positions it moves ${p23.filter((_, i) => i !== best23).map((p) => f(p.perDeg, 2)).join(' mm and ')} mm.`,
    { given: [...c23.at.map((h, i) => `Handle ${h}° back from the line: β = ${f(p23[i]!.beta, 2)}°, ζ = ${f(p23[i]!.zeta, 2)}°`), READINGS] }),
  item('M07-P024', 'LO1', `As the handle of a toggle clamp is lowered from ${w24.from}° to ${w24.to}° back from the line, its arm goes from ${l24.t1}° to ${l24.t2}° from its toggle position. The jaw is ${l24.R} mm from the arm pivot D. How far does the jaw move along its arc? The jaw is then refitted ${c24.far} mm from D, and nothing else is changed. In the same part of the swing, how far does the arm turn now, and how far does the jaw move?`,
    [trapped(mm1('travel', `Jaw travel with the jaw ${l24.R} mm from D`, w24.travel), [...arcTraps(c24.clamp, w24), ['handle', l24.R * (w24.from - w24.to) * DEG, HANDLE_TURN]]), arm24,
      trapped(mm1('travelFar', `Jaw travel with the jaw ${c24.far} mm from D`, far24.travel), [['unchanged', w24.travel, 'The arm turns the same, but the jaw is now further from D. A point further out moves along a longer arc.']])],
    'Check the change in the arm angle and its unit. Think about what moving the jaw does to the links, and to the radius of its arc.',
    `With the jaw ${l24.R} mm from D it moves ${l24.travel} mm. Moved out to ${c24.far} mm, the arm turn is ${said(arm24)}, and the jaw moves ${f(far24.travel, 1)} mm.`),
  item('M07-P025', 'LO2', `The handle crank AB of a toggle clamp is ${l25.a} mm long and its link BC is ${l25.b} mm long. How far is pin C from the handle pivot A when the links are in line? With the handle ${l25.h}° back from the line, the angle at pin B between the crank and the link is β = ${l25.beta}°. How far is C from A then, and how much shorter is that?`,
    [trapped(whole('line', LINE_AC0, 'mm', l25.inLine), [['folded', l25.b - l25.a, FOLDED]]), trapped(fineMm('AC', `Distance from A to C with the handle ${l25.h}° back`, l25.value.AC, 0.02), [['plus', l25.plus, PLUS_SIGN], ['in-line', l25.inLine, NOT_MOVED]]), fineMm('short', LINE_SHORT, l25.inLine - l25.value.AC, 0.02)],
    'Check how the two lengths combine when they lie in one line. Check the triangle rule you used for the other position.',
    `In line AC is ${l25.line} mm. With the handle ${l25.h}° back it is ${l25.AC} mm, which is ${l25.short} mm shorter.`),
  item('M07-P026', 'LO2', 'The handle of a toggle clamp is lowered until the clamp reaches its toggle position. Which three points lie in one straight line there, and what is the angle at pin B between the handle crank and the link? What does the arm do at that instant? What does the jaw do if the handle is pushed a little further?',
    [points26, trapped(whole('beta', 'Angle at pin B between the crank and the link', 'degrees', line26.beta), [['folded', 0, 'An angle of 0° would fold the link back over the handle crank. In line, the two are stretched out end to end.'], ['square', 90, 'At 90° the crank and the link are square to each other. In line, they make one straight line.']]), arm26, past26Field],
    'Think about which two links come into one line, and what angle a straight line makes at the pin between them.',
    `In the toggle position ${points26.options[points26.answer]!} are in one line, and the angle at B is ${f(line26.beta, 0)}°. The arm: ${said(arm26)}. Pushed further, the jaw: ${said(past26Field)}.`),
  item('M07-P027', 'LO2', `A toggle clamp has a handle crank AB of ${l27[0]!.a} mm. Its link pin C is ${l27[0]!.r} mm from the arm pivot D and its jaw is ${l27[0]!.R} mm from D. Find how far the jaw moves for each degree of handle in the two positions listed. Then say what happens to that movement as the links come into line.`,
    [trapped(num('far', `Jaw movement for each degree of handle, ${c27.at[0]}° back`, 'mm', l27[0]!.value.perDeg, 2), [['per-radian', l27[0]!.R * l27[0]!.value.n, PER_RADIAN], ...jawTraps(c27.clamp, l27[0]!.value)]),
      trapped(num('near', `Jaw movement for each degree of handle, ${c27.at[1]}° back`, 'mm', l27[1]!.value.perDeg, 2), [['per-radian', l27[1]!.R * l27[1]!.value.n, PER_RADIAN], ...jawTraps(c27.clamp, l27[1]!.value)]), limit27],
    'Check which angle goes with which length, and that each answer is for one degree of handle.',
    `The jaw moves ${l27[0]!.perDeg} mm for each degree of handle at ${c27.at[0]}° back and ${l27[1]!.perDeg} mm at ${c27.at[1]}° back. As the links come into line: ${said(limit27)}.`,
    { given: [...c27.at.map((h, i) => `Handle ${h}° back from the line: β = ${l27[i]!.beta}°, ζ = ${l27[i]!.zeta}°`), READINGS] }),
  item('M07-P028', 'LO2', `The handle of a toggle clamp is ${l28.back}° back from the toggle position. Find the distance from D to pin B, the angle at D between DB and DC, and how far the arm has turned from its toggle position.`,
    [trapped(fineMm('DB', CLOSE_DB, l28.value.DB), [['in-line', l28.inLineDB, STILL_IN_LINE]]), trapped(fine('atD', CLOSE_AT_D, l28.value.atD), atDTraps(l28)), trapped(fine('turn', CLOSE_TURN, l28.value.turn), [noDB(l28)])],
    'Check where pin B is before you close the triangle. Check that you kept two decimals in every step.',
    `DB is ${l28.DB} mm, the angle at D is ${l28.atD}°, and the arm has turned ${l28.turn}° while the handle turned ${l28.back}°.`,
    { given: closeGiven(l28, false) }),
];

export const SOLVE_TITLE = 'the toggle clamp';
export const ASSESSMENT_NOTE = 'Give lengths in millimetres and angles in degrees. Handle angles are measured back from the toggle position. Angles read from the model are given to 0.01°. A length is accepted within half a percent or half its last digit, whichever is wider. Where a question subtracts two large numbers, keep two decimals: the allowance there is smaller.';
/** Which objective each worked and practice problem serves; the assessment items carry their own. */
export const learningMap = [
  { objective: 'LO1', worked: ['M07-P013', 'M07-P015'], practice: ['M07-P014', 'M07-P016'], questions: ['M07-P021', 'M07-P022', 'M07-P023', 'M07-P024'] },
  { objective: 'LO2', worked: ['M07-P017', 'M07-P019'], practice: ['M07-P018', 'M07-P020'], questions: ['M07-P025', 'M07-P026', 'M07-P027', 'M07-P028'] },
] as const;
