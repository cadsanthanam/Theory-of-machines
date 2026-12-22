// G02 written problems: three worked examples, three practice problems and six questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the models. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { DEG, choice, num } from '../../src/shared/learning/authoring';
import { ADDENDUM_DEFAULT, baseRadius, centreDistance, pitchRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { fig, meshOf, pitchesOf, pointOf, rollAt } from './view';
import type { Settings } from './view';

const pair = (moduleMm: number, z1: number, z2: number, extraMm: number): Settings => ({ moduleMm, z1, z2, phiDeg: 20, extraMm });
/** Every pair used in the text, so that the test can check all of them. */
export const CASES = {
  W3: pair(4, 18, 45, 1.5), W3std: pair(4, 18, 45, 0), P3: pair(5, 20, 30, 1.5), P3std: pair(5, 20, 30, 0), T3: pair(4, 28, 40, 0),
  T5: pair(5, 24, 36, 2), T5std: pair(5, 24, 36, 0), T6: pair(4, 20, 20, 3), T6std: pair(4, 20, 20, 0),
} as const;
export type CaseId = keyof typeof CASES;
/** The numbers of a pair in millimetres and degrees. */
export function show(id: CaseId) {
  const s = CASES[id], d = meshOf(s), m = s.moduleMm, phi = s.phiDeg * DEG, std = centreDistance(m, s.z1, s.z2, 'external');
  return { ...s, std, a: std + s.extraMm, rb1: baseRadius(m, s.z1, phi), rb2: baseRadius(m, s.z2, phi), ra1: tipRadius(m, s.z1, ADDENDUM_DEFAULT, false), ra2: tipRadius(m, s.z2, ADDENDUM_DEFAULT, false),
    phiOpDeg: d.operatingPressureAngle_rad / DEG, xp: 1000 * d.pitchPointX_m, before: -1000 * d.contactStart_m, after: 1000 * d.contactEnd_m, length: 1000 * d.engagedLength_m, pb: 1000 * d.basePitch_m, pitches: pitchesOf(d), e: d.omega2OverOmega1, pn1: 1000 * d.interferencePoint1Distance_m };
}
/** Single points of an involute: base radius in mm and roll angle in radians. */
export const POINTS = { W1: { baseMm: 50, roll: 0.6 }, P1: { baseMm: 45, roll: 0.8 }, T1: { baseMm: 50, roll: 60 * DEG }, T2: { baseMm: 60, roll: 0.7 } } as const;
export function point(baseMm: number, roll: number) {
  const p = pointOf(baseMm, roll);
  return { baseMm, roll, string: 1000 * p.stringLength_m, radius: 1000 * p.radius_m, alphaDeg: p.pressureAngleAtPoint_rad / DEG, x: 1000 * p.x_m, y: 1000 * p.y_m };
}
/** Points at the tip circle of a gear. */
export const GEAR_POINTS = { W2: { moduleMm: 5, z: 24, phiDeg: 20 }, P2: { moduleMm: 3, z: 30, phiDeg: 20 } } as const;
export function gearPoint(id: keyof typeof GEAR_POINTS) {
  const g = GEAR_POINTS[id], baseMm = baseRadius(g.moduleMm, g.z, g.phiDeg * DEG), tip = tipRadius(g.moduleMm, g.z, ADDENDUM_DEFAULT, false);
  return { ...g, ...point(baseMm, rollAt(baseMm, tip)), tip, pitch: pitchRadius(g.moduleMm, g.z) };
}
/** The half-finished construction of question 1. Only one of the four ends is on the curve. */
const T1_BASE = POINTS.T1.baseMm, T1_DEG = 60, T1_AT: Vec = [T1_BASE * Math.cos(T1_DEG * DEG), T1_BASE * Math.sin(T1_DEG * DEG)], t1 = point(T1_BASE, POINTS.T1.roll);
const from = (dx: number, dy: number, length: number): Vec => [T1_AT[0] + dx * length, T1_AT[1] + dy * length], back = [Math.sin(T1_DEG * DEG), -Math.cos(T1_DEG * DEG)] as const, shorter = point(T1_BASE, 40 * DEG).string;
export const PART_BUILT: { readonly baseMm: number; readonly doneDeg: readonly number[]; readonly openDeg: number; readonly ends: readonly { readonly letter: 'A' | 'B' | 'C' | 'D'; readonly at: Vec; readonly says: string }[] } = {
  baseMm: T1_BASE, doneDeg: [20, 40], openDeg: T1_DEG,
  ends: [
    { letter: 'A', at: from(-back[1], back[0], 34), says: 'straight out from the centre' },
    { letter: 'B', at: from(back[0], back[1], shorter), says: 'at right angles to the radius, towards S, as long as the string at 40 degrees' },
    { letter: 'C', at: [t1.x, t1.y], says: 'at right angles to the radius, towards S, half as long again as the string at 40 degrees' },
    { letter: 'D', at: from(-back[0], -back[1], t1.string), says: 'at right angles to the radius, away from S, half as long again as the string at 40 degrees' },
  ],
};
/** The law with numbers of its own: where the common normal crosses, and how far apart the shafts are. */
export const LAW = { a: 150, x: 50 } as const;
const lawRatio = LAW.x / (LAW.a - LAW.x);

const mm = (x: number) => fig(x, 2) + ' mm', d6 = (x: number) => fig(x, 6), d5 = (x: number) => fig(x, 5), deg = (x: number, n = 2) => fig(x, n) + '°';
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
type Point = ReturnType<typeof point>;
const stringAdvice = (p: Point) => wrong('the string is as long as the arc it has left. That is the base radius times the roll angle in radians.', [p.baseMm * (p.roll / DEG), 'the roll angle was used in degrees. An arc is the radius times the angle in radians.'], [2 * p.baseMm * Math.sin(p.roll / 2), 'this is the straight distance between the two ends of the arc. The string was lying along the arc, which is longer.']);
const radiusAdvice = (p: Point) => wrong('use the right-angled triangle O, T, A. Its short sides are the base radius and the string.', [p.baseMm + p.string, 'the base radius and the string were added. They are at right angles, so use Pythagoras.'], [p.string, 'this is the length of the string, from T to A. The question asks for the distance from the centre.']);
const alphaAdvice = (p: Point) => wrong('its tangent is the string divided by the base radius, which is the roll angle in radians.', [p.roll / DEG, 'this is the roll angle in degrees. The roll angle in radians is the tangent of the pressure angle, not the angle itself.'], [p.alphaDeg * DEG, 'this is the angle in radians. Give it in degrees.']);
const pointFields = (p: Point) => [num('string', 'Length of the string', 'mm', p.string, 2, FINE), num('radius', 'Distance of the point from the centre', 'mm', p.radius, 2, FINE), num('alpha', 'Pressure angle at the point', 'degrees', p.alphaDeg, 2, FINE), num('x', 'x of the point', 'mm', p.x, 2, FINE), num('y', 'y of the point', 'mm', p.y, 2, FINE)];
const pointAdvice = (p: Point): Record<string, Advice> => {
  const c = Math.cos(p.roll), s = Math.sin(p.roll), cd = Math.cos(p.roll * DEG), sd = Math.sin(p.roll * DEG), mode = 'the calculator was set to degrees. The roll angle here is in radians.';
  return { string: stringAdvice(p), radius: radiusAdvice(p), alpha: alphaAdvice(p),
    x: wrong('it is the base radius times (cos t + t × sin t).', [p.baseMm * (c - p.roll * s), 'the sign between the two terms is wrong. The string points back towards the start, which makes x larger.'], [p.baseMm * c, 'this is x of the tangent point T. Add the part that the string gives.'], [p.baseMm * (cd + p.roll * sd), mode]),
    y: wrong('it is the base radius times (sin t − t × cos t).', [p.baseMm * (s + p.roll * c), 'the sign between the two terms is wrong. The string points back towards the start, which makes y smaller.'], [p.baseMm * s, 'this is y of the tangent point T. Take away the part that the string gives.'], [p.baseMm * (sd - p.roll * cd), mode]) };
};
const pointSteps = (p: Point): string[] => {
  const c = Math.cos(p.roll), s = Math.sin(p.roll);
  return [
    `The string is as long as the arc it has left: string = ${p.baseMm} × ${p.roll} = ${mm(p.string)}.`,
    `The string is at right angles to the radius at T, so use Pythagoras: r = √(${p.baseMm}² + ${fig(p.string, 2)}²) = ${mm(p.radius)}.`,
    `The same triangle gives the pressure angle: tan α = ${fig(p.string, 2)} / ${p.baseMm} = ${d5(p.roll)}, so α = ${deg(p.alphaDeg)}.`,
    `For x and y, set the calculator to radians: cos t = ${d5(c)} and sin t = ${d5(s)}.`,
    `Start at T and go back along the string: x = ${p.baseMm} × (${d5(c)} + ${p.roll} × ${d5(s)}) = ${mm(p.x)}.`,
    `In the same way, y = ${p.baseMm} × (${d5(s)} − ${p.roll} × ${d5(c)}) = ${mm(p.y)}.`,
  ];
};
type GearPoint = ReturnType<typeof gearPoint>;
const gearPointSteps = (g: GearPoint): string[] => [
  `The curve starts on the base circle, so find that first: rb = ${g.moduleMm} × ${g.z} / 2 × cos ${g.phiDeg}° = ${fig(g.baseMm, 4)} mm.`,
  `In the triangle O, T, A the base radius is next to the angle α: cos α = ${fig(g.baseMm, 4)} / ${g.tip} = ${d6(g.baseMm / g.tip)}, so α = ${deg(g.alphaDeg, 3)}.`,
  `The roll angle in radians is the tangent of this angle: t = tan ${deg(g.alphaDeg, 3)} = ${fig(g.roll, 4)} rad.`,
  `The string is the base radius times the roll angle: string = ${fig(g.baseMm, 4)} × ${fig(g.roll, 4)} = ${fig(g.string, 1)} mm.`,
  `Pythagoras gives a check and more digits: string = √(${g.tip}² − ${fig(g.baseMm, 4)}²) = ${mm(g.string)}.`,
];
const gearPointFields = (g: GearPoint) => [num('rb', 'Base radius', 'mm', g.baseMm, 2, FINE), num('alpha', 'Pressure angle at the tip', 'degrees', g.alphaDeg, 2, FINE), num('roll', 'Roll angle at the tip', 'rad', g.roll, 4, FINE), num('string', 'Length of the string at the tip', 'mm', g.string, 2, FINE)];
const gearPointAdvice = (g: GearPoint): Record<string, Advice> => ({
  rb: wrong('it is the pitch radius times the cosine of the pressure angle of the cutter.', [g.pitch, 'this is the pitch radius. Multiply it by the cosine of the pressure angle.'], [2 * g.baseMm, 'this is the diameter of the base circle. Give the radius.'], [g.pitch * Math.sin(g.phiDeg * DEG), 'the sine was used. The base radius is the pitch radius times the cosine.']),
  alpha: wrong('its cosine is the base radius divided by the tip radius.', [g.phiDeg, 'this is the pressure angle at the pitch circle. The tip is further out, where the angle is larger.'], [90 - g.alphaDeg, 'the sine was used. The base radius is the side next to the angle, so use the cosine.'], [g.alphaDeg * DEG, 'this is the angle in radians. Give it in degrees.']),
  roll: wrong('it is the tangent of the pressure angle at that point.', [g.alphaDeg * DEG, 'this is the pressure angle in radians. The roll angle is its tangent, which is larger.'], [g.roll / DEG, 'this is the roll angle in degrees. Give it in radians.']),
  string: wrong('it is the base radius times the roll angle in radians.', [g.tip - g.baseMm, 'this is only how far the tip is outside the base circle. The string is one side of a right-angled triangle.'], [g.baseMm * g.alphaDeg * DEG, 'the pressure angle was used. Use the roll angle, which is its tangent.']),
});
type Pair = ReturnType<typeof show>;
const spreadSteps = (s: Pair): string[] => {
  const rb1 = fig(s.rb1, 4), rb2 = fig(s.rb2, 4), t = `tan ${deg(s.phiOpDeg, 3)}`, half = (z: number, r: string) => `${s.moduleMm} × ${z} / 2 × cos ${s.phiDeg}° = ${r}`;
  return [
    `The base circles were fixed when the teeth were cut. They are rb1 = ${half(s.z1, rb1)} mm and rb2 = ${half(s.z2, rb2)} mm.`,
    `The shafts are now ${s.std} + ${s.extraMm} = ${fig(s.a, 1)} mm apart. The line that touches both base circles gives cos φ′ = (${rb1} + ${rb2}) / ${fig(s.a, 1)} = ${d6((Number(s.rb1.toFixed(4)) + Number(s.rb2.toFixed(4))) / s.a)}, so φ′ = ${deg(s.phiOpDeg, 3)}.`,
    `P still divides the line of centres in the ratio of the teeth: O1P = ${fig(s.a, 1)} × ${s.z1} / (${s.z1} + ${s.z2}) = ${mm(s.xp)}.`,
    `So the velocity ratio has not changed: ω2/ω1 = −${s.z1} / ${s.z2} = ${fig(s.e, 3)}.`,
    `The tip circle of the driven gear, ${s.ra2} mm in radius, sets the first contact. It is √(${s.ra2}² − ${rb2}²) − ${rb2} × ${t} = ${mm(s.before)} before P.`,
    `The tip circle of the driver, ${s.ra1} mm in radius, sets the last contact. It is √(${s.ra1}² − ${rb1}²) − ${rb1} × ${t} = ${mm(s.after)} after P.`,
    `Add the two parts: length of contact = ${fig(s.before, 2)} + ${fig(s.after, 2)} = ${mm(s.length)}.`,
    `The next pair arrives one base pitch later: pb = π × ${s.moduleMm} × cos ${s.phiDeg}° = ${mm(s.pb)}.`,
    `Compare them: ${fig(s.length, 2)} / ${fig(s.pb, 2)} = ${fig(s.pitches, 2)}. This is more than 1, so the next pair arrives in time.`,
  ];
};
const RATIO_ASK = 'ω2/ω1, with its sign';
const ratioAdvice = (s: Pair) => wrong('it depends on the tooth counts only. The driver goes on top, and gears with outside teeth turn opposite ways.', [-s.e, 'the size is right but the sign is not. Two gears with outside teeth turn opposite ways.'], [1 / s.e, 'this is upside down. ω2/ω1 is driven over driver, so the teeth of the driver go on top.'], [-1 / s.e, 'this is upside down, and the sign is missing. The teeth of the driver go on top, and two gears with outside teeth turn opposite ways.']);
const phiAdvice = (s: Pair) => wrong('its cosine is the sum of the base radii divided by the new centre distance.', [s.phiDeg, 'this is the angle at the standard distance. The base circles are now further apart, so the line that touches them makes a larger angle with the common tangent at P.'], [Math.acos((Math.cos(s.phiDeg * DEG) * s.a) / s.std) / DEG, 'the two centre distances are the wrong way up. Divide by the new distance, so that the cosine becomes smaller.'], [90 - s.phiOpDeg, 'the sine was used. The base radii are the sides next to the angle, so use the cosine.']);
const lengthAdvice = (s: Pair, std: Pair) => wrong('find the part before P and the part after P, and add them.', [std.length, 'this is the length at the standard distance. Use the new pressure angle.'], [s.before, 'this is only the part before P. Add the part after P.'], [s.after, 'this is only the part after P. Add the part before P.']);
const pitchesAdvice = (s: Pair, std: Pair) => wrong('divide the length of contact by the base pitch.', [1 / s.pitches, 'this is upside down. Divide the length of contact by the base pitch.'], [std.pitches, 'this is the value at the standard distance. Moving the shafts changes the length of contact.'], [s.length / (Math.PI * s.moduleMm), 'the circular pitch was used. Along the line of action the teeth are one base pitch apart.'], [s.length / (s.pb * Math.cos(s.phiOpDeg * DEG) / Math.cos(s.phiDeg * DEG)), 'the base pitch was found with the new pressure angle. It was fixed when the teeth were cut, so use the pressure angle of the cutter.']);
const HAND = ['Yes: the next pair arrives before this pair lets go', 'No: this pair lets go before the next pair arrives'] as const;
const pairGiven = (s: Settings) => [`Module ${s.moduleMm} mm, pressure angle of the cutter ${s.phiDeg}°, addendum 1 module`, `Driver: ${s.z1} teeth. Driven gear: ${s.z2} teeth, both with outside teeth`, `Shafts moved ${s.extraMm} mm further apart than the standard distance`];

const w1 = point(POINTS.W1.baseMm, POINTS.W1.roll), p1 = point(POINTS.P1.baseMm, POINTS.P1.roll), w2 = gearPoint('W2'), p2 = gearPoint('P2'), w3 = show('W3'), p3 = show('P3'), p3std = show('P3std');
const pointGiven = (p: Point) => [`Base radius ${p.baseMm} mm`, `Roll angle ${p.roll} rad`, 'The curve starts on the x-axis and unwinds anticlockwise'];
const gearGiven = (g: GearPoint) => [`Module ${g.moduleMm} mm`, `${g.z} teeth`, `Pressure angle of the cutter ${g.phiDeg}°`, `Tip radius ${g.tip} mm`];
const pairFields = (s: Pair) => [num('phi', 'Pressure angle in use', 'degrees', s.phiOpDeg, 2, FINE), num('ratio', RATIO_ASK, '', s.e, 3, FINE), num('length', 'Length of contact', 'mm', s.length, 2, { tol: 0.01 }), num('pitches', 'Length of contact ÷ base pitch', '', s.pitches, 2, { tol: 0.01 })];

export const solved: readonly GearProblem[] = [
  { id: 'G02-W1', kind: 'worked', prompt: 'A string is unwrapped from a base circle. Find its length, and the position of its end.', given: pointGiven(w1), figure: 'triangle',
    fields: pointFields(w1), methods: [{ name: 'Solution', steps: pointSteps(w1) }], slip: '', explanation: '' },
  { id: 'G02-P1', kind: 'practice', prompt: 'Find the length of the string, and the position of its end.', given: pointGiven(p1),
    fields: pointFields(p1), advice: pointAdvice(p1), methods: [{ name: 'Solution', steps: pointSteps(p1) }],
    hint: 'Draw the triangle O, T, A. The base radius and the string are its short sides.', slip: '', explanation: 'The string, the base radius and the distance from the centre form a right-angled triangle.' },
  { id: 'G02-W2', kind: 'worked', prompt: 'The side of a gear tooth is an involute. Find the pressure angle, the roll angle and the string at the tip of the tooth.', given: gearGiven(w2),
    fields: gearPointFields(w2), methods: [{ name: 'Solution', steps: gearPointSteps(w2) }], slip: '', explanation: '' },
  { id: 'G02-P2', kind: 'practice', prompt: 'Find the pressure angle, the roll angle and the string at the tip of this tooth.', given: gearGiven(p2),
    fields: gearPointFields(p2), advice: gearPointAdvice(p2), methods: [{ name: 'Solution', steps: gearPointSteps(p2) }],
    hint: 'Find the base radius first. Then cos α is the base radius divided by the tip radius.', slip: '', explanation: `At the tip the pressure angle is larger than the ${p2.phiDeg}° of the pitch circle.` },
  { id: 'G02-W3', kind: 'worked', prompt: 'The shafts of a gear pair are a little too far apart. Find the new pressure angle, ω2/ω1 and the length of contact. Does the next pair of teeth still arrive in time?', given: pairGiven(CASES.W3), figure: 'spread',
    fields: [num('phi', 'Pressure angle in use', 'degrees', w3.phiOpDeg, 2), num('xp', 'Distance O1P', 'mm', w3.xp, 2), num('ratio', RATIO_ASK, '', w3.e, 3), num('length', 'Length of contact', 'mm', w3.length, 2), num('pitches', 'Length of contact ÷ base pitch', '', w3.pitches, 2)], methods: [{ name: 'Solution', steps: spreadSteps(w3) }], slip: '', explanation: '' },
  { id: 'G02-P3', kind: 'practice', prompt: 'These shafts are also too far apart. Find the same quantities, and say whether the next pair of teeth arrives in time.', given: pairGiven(CASES.P3),
    fields: [...pairFields(p3), choice('hand', 'Do the teeth hand over without a gap?', HAND, p3.pitches >= 1 ? 0 : 1)],
    advice: { phi: phiAdvice(p3), ratio: ratioAdvice(p3), length: lengthAdvice(p3, p3std), pitches: pitchesAdvice(p3, p3std), hand: ['', 'the length of contact is more than one base pitch, so two pairs touch for part of the time.'] }, methods: [{ name: 'Solution', steps: spreadSteps(p3) }],
    hint: 'The base circles do not change. The sum of the base radii divided by the new centre distance is the cosine of the new pressure angle.', slip: '', explanation: 'Moving the shafts changed the pressure angle and the length of contact. It did not change ω2/ω1.' },
];

/** Names of the lettered points in the drawing of question 3. */
export const POINT_NAMES = ['Pitch point', 'First contact', 'Last contact', 'End of the line of action on the base circle of the driver'] as const;
export const LETTERS = { A: 'Last contact', B: 'End of the line of action on the base circle of the driver', C: 'Pitch point', D: 'First contact' } as const;
export type LetterId = keyof typeof LETTERS;
const named = ['the pitch point is on the line between the two shafts. This point is not.', 'contact starts where the tip circle of the driven gear cuts the line of action. The driver pushes upwards here, so contact starts below the line of centres.', 'contact ends where the tip circle of the driver cuts the line of action. The driver pushes upwards here, so contact ends above the line of centres.', 'at that end the line of action just touches the base circle of the driver. Look for the dotted circle of the left gear.'];
const t2 = point(POINTS.T2.baseMm, POINTS.T2.roll), t5 = show('T5'), t6 = show('T6'), t6std = show('T6std');

export const items: readonly GearProblem[] = [
  { id: 'G02-T1', kind: 'item', lo: 'LO1', prompt: `An involute is being drawn from a base circle of radius ${T1_BASE} mm. The strings at 20° and 40° are done. How long is the string at ${T1_DEG}°, and where does it end?`, figure: 'partBuilt',
    fields: [num('string', `Length of the string at ${T1_DEG}°`, 'mm', t1.string, 2, FINE), choice('end', 'The string ends at', PART_BUILT.ends.map((e) => 'Point ' + e.letter), 2)],
    advice: { string: stringAdvice(t1), end: ['a taut string leaves the circle at right angles to the radius. This line carries on along the radius.', 'the direction is right, but this string is no longer than the one at 40°. More string has come off since then.', '', 'the length is right, but the string runs the wrong way. Its end began at S, so it points back towards S.'] },
    slip: '', explanation: 'The string is at right angles to the radius, points back towards S, and is as long as the arc from S to T.' },
  { id: 'G02-T2', kind: 'item', lo: 'LO1', prompt: `A point of an involute has a roll angle of ${t2.roll} rad. The base radius is ${t2.baseMm} mm. Find these two values.`,
    fields: [num('radius', 'Distance of the point from the centre', 'mm', t2.radius, 2, FINE), num('alpha', 'Pressure angle at the point', 'degrees', t2.alphaDeg, 2, FINE)], advice: { radius: radiusAdvice(t2), alpha: alphaAdvice(t2) }, slip: '', explanation: 'Both come from the triangle with the base radius and the string as its short sides.' },
  { id: 'G02-T3', kind: 'item', lo: 'LO2', prompt: 'The drawing shows two gears in mesh. The left gear drives and turns anticlockwise. Find the line of action and name the four points.', figure: 'letters',
    fields: [choice('line', 'The line of action is', ['Line 1', 'Line 2', 'Line 3'], 1), ...(Object.keys(LETTERS) as LetterId[]).map((l) => choice(l, `Point ${l}`, POINT_NAMES, POINT_NAMES.indexOf(LETTERS[l])))],
    advice: { line: ['this line joins the shafts. The teeth do not push along it.', '', 'this line touches the two pitch circles at C. The teeth push along the line that touches both base circles.'], A: named, B: named, C: named, D: named }, slip: '', explanation: 'The line of action touches both base circles. Real teeth touch only between the two tip circles, from D to A.' },
  { id: 'G02-T4', kind: 'item', lo: 'LO2', prompt: `Two teeth touch. The common normal at the point of contact crosses the line of centres ${LAW.x} mm from the driver’s shaft. The shafts are ${LAW.a} mm apart. Find the size of ω2/ω1 at this instant, and choose what keeps it constant.`,
    fields: [num('ratio', 'Size of ω2/ω1, without a sign', '', lawRatio, 3, FINE), choice('law', 'ω2/ω1 stays constant if', ['the teeth always touch at the same point.', 'the two teeth have the same shape.', 'the common normal always crosses the line of centres at the same point.', 'the common tangent always crosses the line of centres at the same point.'], 2)],
    advice: { ratio: wrong('it is the distance from the driver’s shaft to the crossing, divided by the distance from there to the driven shaft.', [1 / lawRatio, 'this is upside down. The driven gear is further from the crossing, so it turns slower.'], [LAW.x / LAW.a, 'the whole distance between the shafts was used. Use the distance from the crossing to the driven shaft.'], [-lawRatio, 'this box is for the size only. Leave out the sign.']),
      law: ['the point of contact moves along the tooth as the gears turn. The ratio can still be constant.', 'two teeth of the same shape can give a changing ratio. In most gear pairs the two shapes are different.', '', 'the teeth slide along the common tangent. The push is at right angles to it, and the push sets the ratio.'] }, slip: '', explanation: 'This is the law of gearing. The crossing point is the pitch point.' },
  { id: 'G02-T5', kind: 'item', lo: 'LO3', prompt: 'The shafts of this pair are moved apart. The teeth still touch. Find ω2/ω1 and the new pressure angle, and say what happens to the length of contact.', given: pairGiven(CASES.T5),
    fields: [num('ratio', RATIO_ASK, '', t5.e, 3, FINE), num('phi', 'Pressure angle in use', 'degrees', t5.phiOpDeg, 2, FINE), choice('length', 'The length of contact becomes', ['longer', 'neither longer nor shorter', 'shorter'], 2)],
    advice: { ratio: ratioAdvice(t5), phi: phiAdvice(t5), length: ['the tip circles have moved apart, so they now cut the line of action nearer to the pitch point.', 'the base pitch and ω2/ω1 stay the same, but the length of contact does not. Think about where the tip circles cut the line of action.', ''] }, slip: '', explanation: 'The base circles did not change, so ω2/ω1 did not change. The tip circles moved apart, so the teeth touch for a shorter time.' },
  { id: 'G02-T6', kind: 'item', lo: 'LO3', prompt: `Two equal gears with ${t6.z1} teeth each run ${fig(t6.a, 0)} mm apart instead of ${t6.std} mm. Find the length of contact divided by the base pitch. Do the teeth still hand over without a gap?`, given: [`Base radius of each gear ${fig(t6.rb1, 3)} mm`, `Tip radius of each gear ${t6.ra1} mm`, `Base pitch ${fig(t6.pb, 3)} mm`],
    fields: [num('pitches', 'Length of contact ÷ base pitch', '', t6.pitches, 2, { tol: 0.01 }), choice('hand', 'Do the teeth hand over without a gap?', HAND, t6.pitches >= 1 ? 0 : 1)],
    advice: { pitches: wrong('find the new pressure angle first. Then add the part before P and the part after P, and divide by the base pitch.', [t6.pitches / 2, 'this is only the part on one side of P. The gears are equal, so the other side is just as long.'], [t6std.pitches, 'this is the value at the standard distance. Use the new pressure angle.'], [1 / t6.pitches, 'this is upside down. Divide the length of contact by the base pitch.']),
      hand: ['compare the length of contact with one base pitch. It must be at least as long.', ''] }, slip: '', explanation: 'For part of the time no pair is touching. ω2/ω1 is right while two teeth touch, but the pair cannot drive steadily.' },
];
export const ASSESSMENT_NOTE = 'Gear 1 is always the driver. Anticlockwise is positive, so ω2/ω1 is negative when the gears turn opposite ways. Draft questions, faculty review pending.';
