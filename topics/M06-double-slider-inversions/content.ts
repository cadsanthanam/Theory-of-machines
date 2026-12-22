// M06 written sections: Solved problems (four worked examples, four practice problems) and Assessment (eight questions).
// Preview only. Draft wording, newly written for this lesson; no faculty review. Every number was newly authored (chapter SSOT OI-14).
// Every marked answer and every number in a prompt, step, hint or explanation is computed here from the M06 model (model.ts);
// a phrase that states a result (a shape, a side, "back at the same point") is looked up from the value the model gave.
// tests/content.test.ts compares them with tests/content-reference.json, which tests/content-reference.mjs produces without the model.
// Every size fits the drawing frame of the Experiment (bar 100 mm, crank 38 mm, offset 40 mm at most); the test checks all cases.
// The three machines are treated separately: nothing here says which fixed link gives which machine (chapter SSOT OI-03).
// Lengths are in millimetres on the page; the model works in metres.
import { locusOf, oldhamAt, oldhamOrbit, trammelAt, yokeAt, yokeStroke } from './model';
import type { Pt } from './model';
import type { ChoiceField } from '../../src/shared/learning/grade';
import type { Problem } from '../../src/shared/learning/types';
import { DEG, choice, f, item, num } from '../../src/shared/learning/authoring';

const MM = 1000, QUARTER = Math.PI / 2;
const gap = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]) * MM;
const fail = (what: string): never => { throw new Error('M06 content: ' + what); };

/** The givens of every figure and problem, in one table. tests/content-reference.mjs restates it by hand and the test compares the two. */
export const cases = {
  'figure-trammel': { machine: 'trammel', toV: 55, toH: 35, deg: 40 },
  'figure-yoke': { machine: 'yoke', r: 28, deg: 55 },
  'figure-oldham': { machine: 'oldham', e: 24, deg: 35 },
  'recap-transfer': { machine: 'trammel', width: 150, height: 40 },
  'M06-P011': { machine: 'trammel', toV: 58, toH: 32, deg: 25 },
  'M06-P012': { machine: 'trammel', toV: 57, toH: 28, deg: 70 },
  'M06-P013': { machine: 'trammel', width: 130, height: 70, deg: 50 },
  'M06-P014': { machine: 'trammel', width: 84, height: 84, deg: 125 },
  'M06-P015': { machine: 'yoke', r: 36, deg: 40 },
  'M06-P016': { machine: 'yoke', r: 32, deg: 115 },
  'M06-P017': { machine: 'oldham', e: 18, deg: 25 },
  'M06-P018': { machine: 'oldham', e: 34, deg: 65 },
  'M06-P019': { machine: 'trammel', toV: 48, toH: 22, deg: 35 },
  'M06-P020': { machine: 'trammel', toV: 61, toH: 33 },
  'M06-P021': { machine: 'trammel-pair', bar: 76 },
  'M06-P022': { machine: 'trammel', width: 104, height: 80 },
  'M06-P023': { machine: 'yoke', r: 27, deg: 20 },
  'M06-P024': { machine: 'yoke', stroke: 76, deg: 130 },
  'M06-P025': { machine: 'oldham', e: 26, deg: 40 },
  'M06-P026': { machine: 'oldham', e: 14, deg: 30 },
} as const;

/** Elliptical trammel. toV: dot to the pin of slider B (vertical guide). toH: dot to the pin of slider A (horizontal guide). All results in mm. */
export function trammel(toV: number, toH: number, deg = 0) {
  const x = { a: toV / MM, b: toH / MM }, pose = trammelAt(x, deg * DEG), locus = locusOf(x);
  if (pose.status !== 'valid' || !locus) return fail(`trammel ${toV}, ${toH} at ${deg} degrees is not valid`);
  const at = (quarters: number) => trammelAt(x, quarters * QUARTER).P!;
  const width = (at(0)[0] - at(2)[0]) * MM, height = (at(1)[1] - at(3)[1]) * MM;
  const shape = locus === 'circle' ? 'circle' : locus === 'x-segment' ? 'line-h' : locus === 'y-segment' ? 'line-v' : width > height ? 'ellipse-wide' : 'ellipse-tall';
  return { x: pose.P![0] * MM, y: pose.P![1] * MM, width, height, shape, toV: gap(pose.B!, pose.P!), toH: gap(pose.A!, pose.P!), bar: gap(pose.A!, pose.B!) };
}
/** A trammel for a wanted path. The model must return that path, or the problem is refused. */
export function trammelFor(width: number, height: number, deg = 0) {
  const t = trammel(width / 2, height / 2, deg);
  return Math.abs(t.width - width) < 1e-9 && Math.abs(t.height - height) < 1e-9 ? t : fail(`no trammel for ${width} by ${height}`);
}
/** Scotch yoke: crank r mm, crank angle anticlockwise from the line of travel. All results in mm. */
export function yoke(r: number, deg = 0) {
  const x = { r: r / MM }, pose = yokeAt(x, deg * DEG), up = yokeAt(x, QUARTER);
  if (pose.status !== 'valid' || up.status !== 'valid') return fail(`yoke ${r} at ${deg} degrees is not valid`);
  const step = (from: number, to: number) => (yokeAt(x, from * DEG).X! - yokeAt(x, to * DEG).X!) * MM;
  return { X: pose.X! * MM, h: pose.h! * MM, stroke: yokeStroke(x) * MM, crank: Math.hypot(pose.Q![0], pose.Q![1]) * MM,
    mid: Math.abs(up.X!) * MM < 1e-9 ? 'middle' : up.X! > 0 ? 'right' : 'left', step0to30: step(0, 30), step60to90: step(60, 90) };
}
export function yokeFor(stroke: number, deg = 0) {
  const y = yoke(stroke / 2, deg);
  return Math.abs(y.stroke - stroke) < 1e-9 ? y : fail(`no yoke for a stroke of ${stroke}`);
}
/** Oldham coupling: shaft axes e mm apart, both shafts turned deg from the position where the input slot points at the output shaft. All results in mm. */
export function oldham(e: number, deg = 0) {
  const x = { e: e / MM }, pose = oldhamAt(x, deg * DEG), later = oldhamAt(x, deg * DEG + Math.PI), still = oldhamAt({ e: 0 }, deg * DEG), orbit = oldhamOrbit(x);
  if (pose.status !== 'valid' || later.status !== 'valid' || still.status !== 'valid') return fail(`coupling ${e} at ${deg} degrees is not valid`);
  const s = pose.s! * MM, t = pose.t! * MM;
  return { s, t, cx: pose.C![0] * MM, cy: pose.C![1] * MM, circle: orbit.diameter * MM, squares: s * s + t * t,
    turns: orbit.turnsPerShaftTurn === null ? 'none' : String(orbit.turnsPerShaftTurn),
    half: gap(pose.C!, later.C!) < 1e-9 ? 'same' : 'moved',
    zero: still.s === 0 && still.t === 0 && gap(still.C!, [0, 0]) === 0 && oldhamOrbit({ e: 0 }).diameter === 0 ? 'fixed' : 'circles' };
}

// A choice field whose right option is found from a value the model gave, never typed in as an index. Every other option must have a reply that names its slip.
const keys = new Map<ChoiceField, readonly string[]>();
function pick(id: string, label: string, options: readonly (readonly [string, string])[], right: string, slips: Readonly<Record<string, string>>): ChoiceField {
  const answer = options.findIndex(([key]) => key === right);
  if (answer < 0) return fail(`no option "${right}" for ${label}`);
  const field: ChoiceField = { ...choice(id, label, options.map(([, text]) => text), answer),
    slips: options.map(([key]) => key === right ? '' : slips[key] ?? fail(`no reply for the option "${key}" of ${label}`)) };
  keys.set(field, options.map(([key]) => key));
  return field;
}
/** The key of the option a choice field marks right (for the tests). */
export const rightKey = (field: ChoiceField): string => keys.get(field)?.[field.answer] ?? fail('unknown choice field');

/** A position, printed to 0.1 mm and marked to 0.5 percent or half a unit of the last digit shown, whichever is larger
 * (working decision C1-34 of 22 December 2026, provisional until faculty ratify). */
const mm = (id: string, label: string, value: number) => num(id, label, 'mm', value, 1, { tol: 0.005 });
/** A size that is an exact whole number of millimetres (2a, 2r, e): no allowance beyond half a millimetre, so 116 is not accepted for 118. */
const whole = (id: string, label: string, value: number) => Math.abs(value - Math.round(value)) < 1e-9 ? num(id, label, 'mm', value, 0, { tol: 0 }) : fail(`${label} is not a whole number: ${value}`);
/** The wording of the option that a computed key selects, for use inside a sentence. */
const say = (options: readonly (readonly [string, string])[], key: string): string => { const text = options.find(([k]) => k === key)?.[1] ?? fail(`no wording for "${key}"`); return text.charAt(0).toLowerCase() + text.slice(1); };
/** The plain name of a path, from the shape the model gave. */
const nameOf = (shape: string) => shape === 'circle' ? 'a circle' : shape.startsWith('ellipse') ? 'an ellipse' : shape.startsWith('line') ? 'a straight line' : fail(`no name for the path "${shape}"`);
const side = (v: number, positive: string, negative: string) => `${f(Math.abs(v), 1)} mm ${v < 0 ? negative : positive}`;
const X_LABEL = 'Dot P, across from the crossing (right is positive)', Y_LABEL = 'Dot P, up from the crossing (up is positive)';
const TO_B = 'Distance from the dot to slider B (vertical guide)', TO_A = 'Distance from the dot to slider A (horizontal guide)', BAR = 'Length of the bar between the two slider pins';
const YOKE_X = 'Yoke position from the middle of its travel (right is positive)', PIN_H = 'Pin position along the slot from its middle (up is positive)', STROKE = 'Stroke: travel between the two ends';
const SLIDE_IN = 'Disc centre from the input shaft, along the input slot', SLIDE_OUT = 'Disc centre from the output shaft, along the output slot', CIRCLE = 'Width of the circle the disc centre moves on';
const TRIPS = [['1', 'Once'], ['2', 'Twice'], ['4', 'Four times']] as const;
const TRIP_SLIPS = { '1': 'That is how often the shafts turn. Compare where the disc centre is now with where it is half a turn later.', '4': 'The centre passes each shaft axis more than once in a turn. Count full trips round the circle, not visits to a shaft.' };
const SLOT = 'The slot is at right angles to the line of travel';
const SLIDERS = 'Slider A runs on the horizontal guide and slider B on the vertical guide';
const BETWEEN = `${SLIDERS}. The dot sits between them`; // on an extension of the bar the same path would need another bar
const FIRST_QUARTER = 'slider A is right of the crossing and slider B is above it';
const START = 'the start position, where the input slot points straight at the output shaft';
const CRANK_ANGLE = 'measured anticlockwise from the line of travel (0° points right)';
const OLDHAM_ASK = 'how far the disc centre is from each shaft along its slot';
const STEPS = 'Step by step';

const c11 = cases['M06-P011'], w1 = trammel(c11.toV, c11.toH, c11.deg);
const W1: Problem = { id: 'M06-P011', kind: 'worked', slip: '', explanation: '',
  prompt: 'An elliptical trammel is set as listed. Find where the dot is, and how wide and how tall its path is.',
  given: [SLIDERS, `The bar is ${f(w1.bar, 0)} mm long between the two slider pins`, `The dot P is ${c11.toH} mm from slider A and ${c11.toV} mm from slider B`, `The bar makes ${c11.deg}° with the horizontal guide; ${FIRST_QUARTER}`],
  fields: [mm('x', X_LABEL, w1.x), mm('y', Y_LABEL, w1.y), whole('width', 'Width of the path', w1.width), whole('height', 'Height of the path', w1.height)],
  methods: [{ name: STEPS, steps: [
    'Measure across and up from the crossing of the two guides.',
    `The distance to slider B sets the reach across: a = ${c11.toV} mm. The distance to slider A sets the reach up: b = ${c11.toH} mm.`,
    `Across: x = a cos q = ${c11.toV} × cos ${c11.deg}° = ${f(w1.x, 1)} mm.`,
    `Up: y = b sin q = ${c11.toH} × sin ${c11.deg}° = ${f(w1.y, 1)} mm.`,
    `The dot reaches a to each side of the crossing, so the path is 2a = ${f(w1.width, 0)} mm wide.`,
    `It reaches b above and b below, so the path is 2b = ${f(w1.height, 0)} mm tall. The path is ${nameOf(w1.shape)}.`] }] };

const c12 = cases['M06-P012'], p1 = trammel(c12.toV, c12.toH, c12.deg);
const P1: Problem = { id: 'M06-P012', kind: 'practice',
  prompt: 'Find where the dot is, and how wide and how tall its path is.',
  given: [SLIDERS, `The bar is ${f(p1.bar, 0)} mm long between the two slider pins`, `The dot P is ${c12.toH} mm from slider A and ${c12.toV} mm from slider B`, `The bar makes ${c12.deg}° with the horizontal guide; ${FIRST_QUARTER}`],
  fields: [mm('x', X_LABEL, p1.x), mm('y', Y_LABEL, p1.y), whole('width', 'Width of the path', p1.width), whole('height', 'Height of the path', p1.height)],
  hint: 'Use the distance to slider B with the cosine, and the distance to slider A with the sine.',
  slip: 'Check which distance goes with which direction. The distance to slider B gives the reach across.',
  explanation: `The dot is ${f(p1.x, 1)} mm across and ${f(p1.y, 1)} mm up. Its path is ${nameOf(p1.shape)} ${f(p1.width, 0)} mm wide and ${f(p1.height, 0)} mm tall.` };

const c13 = cases['M06-P013'], w2 = trammelFor(c13.width, c13.height, c13.deg);
const W2: Problem = { id: 'M06-P013', kind: 'worked', slip: '', explanation: '',
  prompt: 'A trammel must draw an ellipse of the size listed. Find where the dot must sit on the bar and how long the bar is. Then find where the dot is at the angle given.',
  given: [BETWEEN, `Wanted path: ${nameOf(w2.shape)} ${c13.width} mm wide and ${c13.height} mm tall`, `Check position: the bar at ${c13.deg}° to the horizontal guide; ${FIRST_QUARTER}`],
  fields: [whole('toV', TO_B, w2.toV), whole('toH', TO_A, w2.toH), whole('bar', BAR, w2.bar), mm('x', X_LABEL, w2.x), mm('y', Y_LABEL, w2.y)],
  methods: [{ name: STEPS, steps: [
    `Half the width is the distance from the dot to slider B: ${c13.width} ÷ 2 = ${f(w2.toV, 0)} mm.`,
    `Half the height is the distance from the dot to slider A: ${c13.height} ÷ 2 = ${f(w2.toH, 0)} mm.`,
    `The bar between the pins is the sum: ${f(w2.toV, 0)} + ${f(w2.toH, 0)} = ${f(w2.bar, 0)} mm.`,
    `At ${c13.deg}° the dot is x = ${f(w2.toV, 0)} × cos ${c13.deg}° = ${f(w2.x, 1)} mm across.`,
    `It is y = ${f(w2.toH, 0)} × sin ${c13.deg}° = ${f(w2.y, 1)} mm up.`] }] };

const c14 = cases['M06-P014'], p2 = trammelFor(c14.width, c14.height, c14.deg);
const P2: Problem = { id: 'M06-P014', kind: 'practice',
  prompt: 'A trammel must draw a circle of the size listed. Find where the dot must sit on the bar and how long the bar is. Then find where the dot is in the check position.',
  given: [BETWEEN, `Wanted path: ${nameOf(p2.shape)} ${c14.width} mm across`, `Check position: the bar at ${180 - c14.deg}° to the horizontal guide. Slider A is left of the crossing and slider B is above it`],
  fields: [whole('toV', TO_B, p2.toV), whole('toH', TO_A, p2.toH), whole('bar', BAR, p2.bar), mm('x', X_LABEL, p2.x), mm('y', Y_LABEL, p2.y)],
  hint: 'For a circle the dot is the same distance from both sliders.',
  slip: 'A circle needs the dot at the middle of the bar. Left of the crossing counts as negative.',
  explanation: `The dot sits ${Math.abs(p2.toV - p2.toH) < 1e-9 ? 'at the middle' : fail('practice 2 is not a circle')} of a bar ${f(p2.bar, 0)} mm long, ${f(p2.toV, 0)} mm from each slider. In the check position it is ${side(p2.x, 'right of the crossing', 'left of the crossing')} and ${f(p2.y, 1)} mm up.` };

const c15 = cases['M06-P015'], w3 = yoke(c15.r, c15.deg);
const W3: Problem = { id: 'M06-P015', kind: 'worked', slip: '', explanation: '',
  prompt: 'A Scotch yoke is set as listed. Find where the yoke is, where the pin is in the slot, and the stroke.',
  given: [`The crank is ${c15.r} mm long, from its bearing to the pin`, SLOT, `Crank angle ${c15.deg}°, ${CRANK_ANGLE}`],
  fields: [mm('X', YOKE_X, w3.X), mm('h', PIN_H, w3.h), whole('stroke', STROKE, w3.stroke)],
  methods: [{ name: STEPS, steps: [
    'The slot is at right angles to the travel. The pin is free to move along it, so the yoke takes only the sideways part.',
    `Yoke: X = r cos q = ${c15.r} × cos ${c15.deg}° = ${f(w3.X, 1)} mm right of the middle.`,
    `Pin: h = r sin q = ${c15.r} × sin ${c15.deg}° = ${f(w3.h, 1)} mm above the middle of the slot.`,
    `The yoke runs from ${c15.r} mm right to ${c15.r} mm left of the middle. The stroke is 2r = ${f(w3.stroke, 0)} mm.`] }] };

const c16 = cases['M06-P016'], p3 = yoke(c16.r, c16.deg);
const P3: Problem = { id: 'M06-P016', kind: 'practice',
  prompt: 'Find where the yoke is, where the pin is in the slot, and the stroke.',
  given: [`The crank is ${c16.r} mm long, from its bearing to the pin`, SLOT, `Crank angle ${c16.deg}°, ${CRANK_ANGLE}`],
  fields: [mm('X', YOKE_X, p3.X), mm('h', PIN_H, p3.h), whole('stroke', STROKE, p3.stroke)],
  hint: `The cosine of ${c16.deg}° is ${p3.X < 0 ? 'negative' : 'positive'}: the pin is ${p3.X < 0 ? 'left' : 'right'} of the bearing.`,
  slip: 'Use the cosine for the yoke and the sine for the pin in the slot. The stroke is twice the crank length.',
  explanation: `The yoke is ${side(p3.X, 'right of the middle', 'left of the middle')} and the pin is ${f(p3.h, 1)} mm up the slot. The stroke is ${f(p3.stroke, 0)} mm.` };

const c17 = cases['M06-P017'], w4 = oldham(c17.e, c17.deg);
const W4: Problem = { id: 'M06-P017', kind: 'worked', slip: '', explanation: '',
  prompt: `An Oldham coupling joins two parallel shafts set apart as listed. Find ${OLDHAM_ASK}, and describe the path of the centre.`,
  given: [`The two shaft axes are ${c17.e} mm apart`, `Both shafts have turned ${c17.deg}° from ${START}`],
  fields: [mm('s', SLIDE_IN, w4.s), mm('t', SLIDE_OUT, w4.t), whole('circle', CIRCLE, w4.circle), pick('turns', 'Trips of the disc centre round its circle in one turn of the shafts', TRIPS, w4.turns, TRIP_SLIPS)],
  methods: [{ name: STEPS, steps: [
    'The disc centre lies on both slot lines. The two slots are a quarter turn apart.',
    `Along the input slot, from the input shaft: s = e cos q = ${c17.e} × cos ${c17.deg}° = ${f(w4.s, 1)} mm.`,
    `Along the output slot, from the output shaft: t = e sin q = ${c17.e} × sin ${c17.deg}° = ${f(w4.t, 1)} mm.`,
    'Both are distances from a shaft axis. Neither is how far the disc has moved since the start position.',
    `Check with the unrounded values: s² + t² = ${f(w4.squares, 0)}, which is ${c17.e}². The two distances and the offset make a right-angled triangle.`,
    `The right angle is at the disc centre. So the centre moves on a circle ${f(w4.circle, 0)} mm across, as wide as the offset.`,
    w4.half === 'same' && w4.turns === '2' ? 'Half a turn of the shafts brings the centre back to the same point. It goes round twice in each full turn.' : fail('the worked coupling does not repeat after half a turn')] }] };

const c18 = cases['M06-P018'], p4 = oldham(c18.e, c18.deg);
const P4: Problem = { id: 'M06-P018', kind: 'practice',
  prompt: `Find ${OLDHAM_ASK}, and describe the path of the centre.`,
  given: [`The two shaft axes are ${c18.e} mm apart`, `Both shafts have turned ${c18.deg}° from ${START}`],
  fields: [mm('s', SLIDE_IN, p4.s), mm('t', SLIDE_OUT, p4.t), whole('circle', CIRCLE, p4.circle), pick('turns', 'Trips of the disc centre round its circle in one turn of the shafts', TRIPS, p4.turns, TRIP_SLIPS)],
  hint: 'Use the cosine for the input slot and the sine for the output slot.',
  slip: 'Measure each distance from its shaft axis, not from where the disc started. Neither can be longer than the offset.',
  explanation: `The disc centre is ${f(p4.s, 1)} mm along the input slot and ${f(p4.t, 1)} mm along the output slot. It moves on a circle ${f(p4.circle, 0)} mm across, ${say(TRIPS, p4.turns)} round in each turn of the shafts.` };

export const solved: readonly Problem[] = [W1, P1, W2, P2, W3, P3, W4, P4];

const c19 = cases['M06-P019'], q1 = trammel(c19.toV, c19.toH, c19.deg);
const c20 = cases['M06-P020'], q2 = trammel(c20.toV, c20.toH);
const c21 = cases['M06-P021'], q3mid = trammel(c21.bar / 2, c21.bar / 2), q3end = trammel(c21.bar, 0);
const c22 = cases['M06-P022'], q4 = trammelFor(c22.width, c22.height);
const c23 = cases['M06-P023'], q5 = yoke(c23.r, c23.deg);
const c24 = cases['M06-P024'], q6 = yokeFor(c24.stroke, c24.deg);
const c25 = cases['M06-P025'], q7 = oldham(c25.e, c25.deg);
const c26 = cases['M06-P026'], q8 = oldham(c26.e, c26.deg);
// The order of the options is set so that the right one does not sit in the same place from question to question
// (tests/content.test.ts counts the places). The right option itself is always found from the model, never from its place.
const PATHS = [['line-h', 'A straight line along the horizontal guide'], ['ellipse-wide', 'An ellipse'], ['line-v', 'A straight line along the vertical guide'], ['circle', 'A circle']] as const;
const SHAPES = [['ellipse-wide', 'An ellipse, wider than it is tall'], ['ellipse-tall', 'An ellipse, taller than it is wide'], ['circle', 'A circle'], ['line-h', 'A straight line']] as const;
const MID = [['right', 'At the right end of its travel'], ['left', 'At the left end of its travel'], ['middle', 'At the middle of its travel']] as const;
const HALF = [['opposite', 'On the opposite side of its circle'], ['quarter', 'A quarter of the way round its circle'], ['same', 'Back at the same point']] as const;
const ZERO = [['circles', `It still moves on a circle ${c26.e} mm across`], ['fixed', 'It stays on the shaft axis and nothing slides'], ['slides', 'It stays on the shaft axis, but the disc still slides to and fro']] as const;

export const items: readonly Problem[] = [
  item('M06-P019', 'LO1', `A trammel has a bar ${f(q1.bar, 0)} mm long between its two slider pins. The dot is ${c19.toH} mm from slider A, on the horizontal guide, and ${c19.toV} mm from slider B, on the vertical guide. The bar makes ${c19.deg}° with the horizontal guide; ${FIRST_QUARTER}. Where is the dot?`,
    [mm('x', X_LABEL, q1.x), mm('y', Y_LABEL, q1.y)],
    'Check which distance goes with across and which with up. Check which of sine and cosine goes with each.',
    `The dot is ${c19.toV} × cos ${c19.deg}° = ${f(q1.x, 1)} mm across and ${c19.toH} × sin ${c19.deg}° = ${f(q1.y, 1)} mm up.`),
  item('M06-P020', 'LO1', `The bar of a trammel is ${f(q2.bar, 0)} mm long between its two slider pins. The dot sits between the pins, ${c20.toH} mm from slider A, the slider on the horizontal guide. How wide and how tall is the path of the dot, and what shape is it?`,
    [whole('width', 'Width of the path', q2.width), whole('height', 'Height of the path', q2.height),
      pick('shape', 'Shape of the path', SHAPES, q2.shape, {
        'ellipse-tall': 'That swaps the two distances. Check which slider sets the width.', circle: 'A circle needs two equal distances. Compare the two distances here.', 'line-h': 'A straight line needs the dot on the pin of a slider. Check where the dot is.' })],
    'Check which of the two distances sets the width. Check which one the question gives.',
    `The dot is ${f(q2.toV, 0)} mm from slider B. The path is ${f(q2.width, 0)} mm wide and ${f(q2.height, 0)} mm tall: ${say(SHAPES, q2.shape)}.`),
  item('M06-P021', 'LO1', `The bar of a trammel is ${c21.bar} mm long between its two slider pins. First the dot is put at the middle of the bar. Then it is moved to sit exactly on the pin of slider A, the slider on the horizontal guide. Give the path each time.`,
    [pick('shapeMid', 'Path with the dot at the middle', PATHS, q3mid.shape, {
        'line-h': 'The dot is not on slider A here, so the horizontal guide does not hold it.', 'line-v': 'The dot is not on slider B here, so the vertical guide does not hold it.', 'ellipse-wide': 'An ellipse needs two different distances. Compare the two distances here.' }), whole('widthMid', 'Width of the first path', q3mid.width),
      pick('shapeEnd', 'Path with the dot on the pin of slider A', PATHS, q3end.shape, {
        'line-v': 'That is the guide of slider B. Check which slider carries the dot.', 'ellipse-wide': 'An ellipse needs the dot away from both sliders. Check how far it is from slider A.', circle: 'The dot is no longer at the middle of the bar. Compare the two distances again.' }), whole('lengthEnd', 'Width of the second path', q3end.width)],
    'Compare the two distances when the dot is at the middle. Then think where the dot can go when it sits on a slider.',
    `At the middle the dot is ${f(q3mid.toV, 0)} mm from slider B and ${f(q3mid.toH, 0)} mm from slider A. Its path is ${say(PATHS, q3mid.shape)}, ${f(q3mid.width, 0)} mm across. On the pin of slider A it moves with that slider. Its path is ${say(PATHS, q3end.shape)}, ${f(q3end.width, 0)} mm long.`),
  item('M06-P022', 'LO1', `A trammel must draw ${nameOf(q4.shape)} ${c22.width} mm wide and ${c22.height} mm tall, with the dot between the two sliders. How far must the dot be from each slider, and how long is the bar between the two slider pins?`,
    [whole('toV', TO_B, q4.toV), whole('toH', TO_A, q4.toH), whole('bar', BAR, q4.bar)],
    'Check which slider goes with the width and which with the height. Check whether you need the whole size or half of it.',
    `The dot is ${f(q4.toV, 0)} mm from slider B and ${f(q4.toH, 0)} mm from slider A, on a bar ${f(q4.bar, 0)} mm long.`),
  item('M06-P023', 'LO2', `A Scotch yoke has a crank ${c23.r} mm long. ${SLOT}. The crank is at ${c23.deg}°, ${CRANK_ANGLE}. Find the yoke position, the pin position along the slot, and the stroke.`,
    [mm('X', YOKE_X, q5.X), mm('h', PIN_H, q5.h), whole('stroke', STROKE, q5.stroke)],
    'Check which of sine and cosine gives the sideways part. Check how the stroke compares with the crank length.',
    `The yoke is ${side(q5.X, 'right of the middle', 'left of the middle')} and the pin is ${f(q5.h, 1)} mm up the slot. The stroke is ${f(q5.stroke, 0)} mm.`),
  item('M06-P024', 'LO2', `A Scotch yoke must travel ${c24.stroke} mm between its two ends. ${SLOT}. How long must the crank be? With that crank at ${c24.deg}°, ${CRANK_ANGLE}, where is the yoke? And where is the yoke when the crank points straight up, at 90°?`,
    [whole('crank', 'Crank length, from the bearing to the pin', q6.crank), mm('X', `Yoke position at ${c24.deg}°, from the middle of its travel (right is positive)`, q6.X),
      pick('mid', 'Yoke position with the crank straight up', MID, q6.mid, {
        right: 'The yoke is there when the crank points right. Check the sideways position of the pin.', left: 'The yoke is there when the crank points left. Check the sideways position of the pin.' })],
    'Check how the stroke compares with the crank length. Check the sign: which side of the bearing is the pin on?',
    `The crank is ${f(q6.crank, 0)} mm long. At ${c24.deg}° the yoke is ${side(q6.X, 'right of the middle', 'left of the middle')}. With the crank straight up the yoke is ${say(MID, q6.mid)}.`),
  item('M06-P025', 'LO2', `An Oldham coupling joins two parallel shafts ${c25.e} mm apart. Both shafts have turned ${c25.deg}° from ${START}. How far is the disc centre from each shaft along its slot, and how wide is the circle it moves on?`,
    [mm('s', SLIDE_IN, q7.s), mm('t', SLIDE_OUT, q7.t), whole('circle', CIRCLE, q7.circle)],
    'Check which slot goes with the cosine. Measure each distance from its shaft axis, and compare the circle with the offset.',
    `The disc centre is ${f(q7.s, 1)} mm along the input slot and ${f(q7.t, 1)} mm along the output slot. Its circle is ${f(q7.circle, 0)} mm across.`),
  item('M06-P026', 'LO2', `The two shafts of an Oldham coupling are ${c26.e} mm apart. How wide is the circle the disc centre moves on? Where is the disc centre after the shafts turn half a turn? What happens to it if the offset is set to zero?`,
    [whole('circle', CIRCLE, q8.circle),
      pick('half', 'Disc centre after half a turn of the shafts', HALF, q8.half, {
        opposite: 'That would need one trip of the centre for each turn of the shafts. Count its trips again.', quarter: 'That would need the centre to go round slower than the shafts. Count its trips again.' }),
      pick('zero', 'Disc centre with no offset', ZERO, q8.zero, {
        circles: 'That is the circle at the old offset. The circle is as wide as the offset, so check the offset now.', slides: 'The disc slides only because the shafts are set apart. Check how far apart they are now.' })],
    'Compare the circle with the offset. Think how often the disc centre goes round in one turn of the shafts.',
    `The circle is ${f(q8.circle, 0)} mm across. After half a turn of the shafts the centre is ${say(HALF, q8.half)}. With no offset: ${say(ZERO, q8.zero)}.`),
];

export const SOLVE_TITLE = 'the three double-slider machines';
export const ASSESSMENT_NOTE = 'Give lengths in millimetres. Right and up are positive; left and down are negative. Give positions to one decimal place. Give whole sizes exactly.';
/** Which objective each worked and practice problem serves; the assessment items carry their own. */
export const learningMap = [
  { objective: 'LO1', worked: ['M06-P011', 'M06-P013'], practice: ['M06-P012', 'M06-P014'], questions: ['M06-P019', 'M06-P020', 'M06-P021', 'M06-P022'] },
  { objective: 'LO2', worked: ['M06-P015', 'M06-P017'], practice: ['M06-P016', 'M06-P018'], questions: ['M06-P023', 'M06-P024', 'M06-P025', 'M06-P026'] },
] as const;
