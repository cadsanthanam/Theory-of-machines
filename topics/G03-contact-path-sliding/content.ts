// G03 written problems: three worked examples, three practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the models. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the application model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, RPM, choice, num } from '../../src/shared/learning/authoring';
import { baseRadius, pitchRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { contactOf, fig, fullOf } from './view';
import type { Settings } from './view';

const pair = (moduleMm: number, z1: number, z2: number, phiDeg: number, addendum: number, rpm: number): Settings => ({ moduleMm, z1, z2, phiDeg, addendum, rpm });
/** Every pair used in the text, so that the test can check all of them. T7 and T8 are followed by the pairs of their options. */
export const CASES = {
  W1: pair(4, 18, 45, 20, 1, 750), P1: pair(6, 21, 56, 20, 1, 480), W2: pair(3, 16, 40, 20, 0.8, 1200), P2: pair(5, 20, 45, 20, 1, 600), P3: pair(5, 20, 32, 25, 1, 600),
  T1: pair(4, 25, 40, 20, 1, 500), T2: pair(2.5, 30, 50, 20, 1, 500), T3: pair(4, 28, 42, 20, 0.8, 500), T4: pair(3, 45, 60, 14.5, 1, 500), T5: pair(4, 24, 60, 20, 1, 1000), T6: pair(3, 26, 39, 20, 1, -900),
  T7: pair(4, 24, 36, 20, 1, 500), T7short: pair(4, 24, 36, 20, 0.8, 500), T7angle: pair(4, 24, 36, 25, 1, 500), T7teeth: pair(4, 36, 54, 20, 1, 500), T7module: pair(6, 24, 36, 20, 1, 500),
  T8: pair(3, 45, 60, 14.5, 0.8, 500), T8tall: pair(3, 45, 60, 14.5, 1, 500), T8angle: pair(3, 45, 60, 20, 0.8, 500), T8module: pair(5, 45, 60, 14.5, 0.8, 500),
  stub: pair(4, 18, 45, 20, 0.8, 750), steep: pair(4, 18, 45, 25, 1, 750), three: pair(2, 40, 80, 14.5, 1, 900),
} as const;
export type CaseId = keyof typeof CASES;
/** The numbers of a pair in millimetres, degrees and rad/s. */
export function show(id: CaseId) {
  const s = CASES[id], d = fullOf(contactOf(s)), m = s.moduleMm, phi = s.phiDeg * DEG;
  if (!d) throw new Error('G03 content: ' + id + ' has interference');
  return { ...s, r1: pitchRadius(m, s.z1), r2: pitchRadius(m, s.z2), rb1: baseRadius(m, s.z1, phi), rb2: baseRadius(m, s.z2, phi), ra1: tipRadius(m, s.z1, s.addendum, false), ra2: tipRadius(m, s.z2, s.addendum, false),
    approach: 1000 * d.pathOfApproach_m, recess: 1000 * d.pathOfRecess_m, path: 1000 * d.pathOfContact_m, arc: 1000 * d.arcOfContact_m, pn1: 1000 * d.approachLimit_m, pn2: 1000 * d.recessLimit_m, pb: 1000 * d.basePitch_m, turn1: d.angleOfAction1_rad / DEG,
    ratio: d.contactRatio, least: d.pairsInContactMinimum, most: d.pairsInContactMaximum, percent: 100 * d.shareOfCycleAtMaximum, w1: s.rpm * RPM, w2: d.omega2_rad_s, slideFirst: d.slidingSpeedAtFirstContact_m_s, slideLast: d.slidingSpeedAtLastContact_m_s,
    /** Sliding speed in m/s at a distance in mm from P: the model's straight line through zero at P. */
    slideAt: (mm: number) => (d.slidingSpeedAtFirstContact_m_s * mm) / (1000 * d.pathOfApproach_m) };
}
export type Shown = ReturnType<typeof show>;
/** Distances of the contact point from P in mm, in the sliding problems. */
export const POINTS = { W1: 5, P3: 8, T5: 6 } as const;

const f2 = (x: number) => fig(x, 2), f3 = (x: number) => fig(x, 3), f4 = (x: number) => fig(x, 4);
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const gearsGiven = (s: Settings) => [`Module ${s.moduleMm} mm, pressure angle ${s.phiDeg}°, addendum ${s.addendum === 1 ? '1 module' : s.addendum + ' module'}`, `Driver: ${s.z1} teeth. Driven gear: ${s.z2} teeth, both with outside teeth`, 'Standard centre distance'];

const radii = (s: Shown): string[] => {
  const add = s.addendum === 1 ? `${s.moduleMm}` : `${s.addendum} × ${s.moduleMm}`;
  return [
    `Start with the pitch radii: r1 = ${s.moduleMm} × ${s.z1} / 2 = ${s.r1} mm and r2 = ${s.moduleMm} × ${s.z2} / 2 = ${s.r2} mm.`,
    `The base radii are rb1 = ${s.r1} × cos ${s.phiDeg}° = ${f4(s.rb1)} mm and rb2 = ${s.r2} × cos ${s.phiDeg}° = ${f4(s.rb2)} mm.`,
    `The addendum is added outside the pitch circle: ra1 = ${s.r1} + ${add} = ${fig(s.ra1, 1)} mm and ra2 = ${s.r2} + ${add} = ${fig(s.ra2, 1)} mm.`,
  ];
};
const paths = (s: Shown): string[] => [
  `The tip of the driven tooth makes the first contact. Path of approach = √(${fig(s.ra2, 1)}² − ${f4(s.rb2)}²) − ${s.r2} × sin ${s.phiDeg}° = ${f3(s.approach)} mm.`,
  `The tip of the driver’s tooth makes the last contact. Path of recess = √(${fig(s.ra1, 1)}² − ${f4(s.rb1)}²) − ${s.r1} × sin ${s.phiDeg}° = ${f3(s.recess)} mm.`,
];
const limits = (s: Shown) => `Check both ends: PN1 = ${s.r1} × sin ${s.phiDeg}° = ${f3(s.pn1)} mm and PN2 = ${s.r2} × sin ${s.phiDeg}° = ${f3(s.pn2)} mm. Approach is shorter than PN1 and recess is shorter than PN2, so no tip reaches past the line of action.`;
const total = (s: Shown) => `Add the two parts: path of contact = ${f3(s.approach)} + ${f3(s.recess)} = ${f3(s.path)} mm.`;
const pathSteps = (s: Shown): string[] => [...radii(s), ...paths(s), limits(s), total(s),
  `The arc of contact is measured on the pitch circles, so it is longer: arc = ${f3(s.path)} / cos ${s.phiDeg}° = ${f2(s.arc)} mm.`,
  `The line of action unwinds from the base circle, so divide by the base radius. The driver turns ${f3(s.path)} / ${f4(s.rb1)} × 180 / π = ${f2(s.turn1)}°.`];
const PAIRS = ['no pair', 'one pair', 'two pairs', 'three pairs'] as const;
const ratioSteps = (s: Shown): string[] => [...radii(s), ...paths(s), limits(s), total(s),
  `Along the line of action the teeth are one base pitch apart: pb = π × ${s.moduleMm} × cos ${s.phiDeg}° = ${f3(s.pb)} mm.`,
  `Contact ratio = ${f3(s.path)} / ${f3(s.pb)} = ${f3(s.ratio)}. It has no unit.`,
  `The number lies between ${s.least} and ${s.most}, so ${PAIRS[s.least]} or ${PAIRS[s.most]} touch. The part after the point is ${f3(s.ratio)} − ${s.least} = ${f3(s.ratio - s.least)}.`,
  `So ${PAIRS[s.most]} touch for ${fig(s.percent, 1)} % of the time. For the other ${fig(100 - s.percent, 1)} % there is ${PAIRS[s.least]}.`];
const relative = (s: Shown) => Math.abs(s.w1) + Math.abs(s.w2);
const slideSteps = (s: Shown, mm: number, side: string): string[] => [
  `Change the speed to rad/s: ω1 = ${Math.abs(s.rpm)} × 2 × π / 60 = ${f3(Math.abs(s.w1))} rad/s.`,
  `The size of ω2 follows from the tooth counts: ${f3(Math.abs(s.w1))} × ${s.z1} / ${s.z2} = ${f3(Math.abs(s.w2))} rad/s.`,
  `The gears turn opposite ways, so one turns past the other at the sum: ${f3(Math.abs(s.w1))} + ${f3(Math.abs(s.w2))} = ${f3(relative(s))} rad/s.`,
  `Sliding speed is this sum times the distance from P in metres. At the first contact: ${f3(relative(s))} × ${f3(s.approach)} / 1000 = ${f3(s.slideFirst)} m/s.`,
  `At the last contact: ${f3(relative(s))} × ${f3(s.recess)} / 1000 = ${f3(s.slideLast)} m/s.`,
  `At the point ${mm} mm ${side} P: ${f3(relative(s))} × ${mm} / 1000 = ${f3(s.slideAt(mm))} m/s.`,
  'At P the distance is zero, so the sliding speed is zero. The teeth roll there for one instant.',
];

/** The slip of a calculator set to radians: the pressure angle in degrees is read as radians. */
const inRadians = (tip: number, r: number, phiDeg: number) => Math.sqrt(tip ** 2 - (r * Math.cos(phiDeg)) ** 2) - r * Math.sin(phiDeg);
const RADIANS = 'the calculator was set to radians. Set it to degrees before you use sin and cos.';
const approachAdvice = (s: Shown) => wrong('take the driven gear. Find √(ra2² − rb2²) and take away r2 × sin φ.', [s.approach + s.pn2, 'this is √(ra2² − rb2²), the distance from N2. Take away r2 × sin φ to start from P.'], [s.recess, 'this is the path of recess. The first contact is at the tip of the driven tooth, so use the driven gear.'], [s.addendum * s.moduleMm, 'this is only the addendum. The path runs along the sloping line of action, so it is longer.'], [inRadians(s.ra2, s.r2, s.phiDeg), RADIANS]);
const recessAdvice = (s: Shown) => wrong('take the driver. Find √(ra1² − rb1²) and take away r1 × sin φ.', [s.recess + s.pn1, 'this is √(ra1² − rb1²), the distance from N1. Take away r1 × sin φ to start from P.'], [s.approach, 'this is the path of approach. The last contact is at the tip of the driver’s tooth, so use the driver.'], [inRadians(s.ra1, s.r1, s.phiDeg), RADIANS]);
const pathAdvice = (s: Shown) => wrong('it is the path of approach plus the path of recess.', [s.approach, 'this is only the path of approach. Add the path of recess.'], [s.recess, 'this is only the path of recess. Add the path of approach.'], [s.path + s.pn1 + s.pn2, 'the two parts r1 × sin φ and r2 × sin φ were not taken away.'], [Math.abs(s.approach - s.recess), 'the two parts were subtracted. They lie on opposite sides of P, so add them.'], [s.arc, 'this is the arc of contact, on the pitch circles. The path of contact lies on the line of action.'], [inRadians(s.ra1, s.r1, s.phiDeg) + inRadians(s.ra2, s.r2, s.phiDeg), RADIANS]);
const arcAdvice = (s: Shown) => wrong('it is the path of contact divided by cos φ.', [s.path, 'this is the path of contact, along the line of action. The arc is measured on the pitch circles.'], [s.path * Math.cos(s.phiDeg * DEG), 'the path was multiplied by cos φ. The pitch circle is larger than the base circle, so the arc is longer than the path.'], [s.path / Math.cos(s.phiDeg), RADIANS]);
const turnAdvice = (s: Shown) => wrong('it is the path of contact divided by the base radius of the driver, changed to degrees.', [s.turn1 * DEG, 'this is the angle in radians. Multiply by 180/π.'], [s.path / s.r1 / DEG, 'the path was divided by the pitch radius. The path goes with the base radius; the arc goes with the pitch radius.'], [(s.turn1 * s.z1) / s.z2, 'this is the turn of the driven gear. The question asks for the driver.']);
const ratioAdvice = (s: Shown) => wrong('it is the path of contact divided by the base pitch.', [1 / s.ratio, 'this is upside down. Divide the path of contact by the base pitch.'], [s.path / (Math.PI * s.moduleMm), 'the circular pitch was used. The path lies on the line of action, where the teeth are one base pitch apart.'], [s.approach / s.pb, 'only the path of approach was used. Use the whole path of contact.']);
const percentAdvice = (s: Shown) => wrong('take the whole part away from the contact ratio. What is left is the share of the time.', [100 - s.percent, 'this is the share of the time with the smaller number of pairs.'], [100 * s.ratio, 'this is the whole contact ratio in percent. Only the part after the decimal point is the share.'], [s.percent / 100, 'this is the share as a decimal number. Give it in percent.']);
const slideAdvice = (s: Shown, v: number) => wrong('add the sizes of ω1 and ω2 in rad/s, and multiply by the distance from P in metres.', [(v * (Math.abs(s.w1) - Math.abs(s.w2))) / relative(s), 'the two speeds were subtracted. The gears turn opposite ways, so add the sizes.'], [(v * Math.abs(s.w1)) / relative(s), 'only the speed of the driver was used. The driven gear moves too.'], [v * 1000, 'the distance was used in millimetres. Change it to metres.'], [v / RPM, 'the speed was used in rev/min. Change it to rad/s.']);

const w1 = show('W1'), p1 = show('P1'), w2 = show('W2'), p2 = show('P2'), p3 = show('P3'), t1 = show('T1'), t2 = show('T2'), t3 = show('T3'), t4 = show('T4'), t5 = show('T5'), t6 = show('T6');
const pathFields = (s: Shown) => [num('approach', 'Path of approach', 'mm', s.approach, 2, FINE), num('recess', 'Path of recess', 'mm', s.recess, 2, FINE), num('path', 'Path of contact', 'mm', s.path, 2, FINE), num('arc', 'Arc of contact', 'mm', s.arc, 2, FINE), num('turn', 'Turn of the driver while one pair touches', 'degrees', s.turn1, 2, FINE)];
/** Half a percentage point, so that a contact ratio rounded to two decimals, which is marked right, also gives a share that is marked right. */
const percentField = (s: Shown) => num('percent', `Share of the time with ${PAIRS[s.most]} in contact`, 'percent', s.percent, 1, { abs: 0.5 });
const ratioFields = (s: Shown) => [num('path', 'Path of contact', 'mm', s.path, 2, FINE), num('ratio', 'Contact ratio', '', s.ratio, 3, FINE), percentField(s)];
const slideFields = (s: Shown, mm: number, side: string) => [num('first', 'Sliding speed at the first contact', 'm/s', s.slideFirst, 3, FINE), num('last', 'Sliding speed at the last contact', 'm/s', s.slideLast, 3, FINE), num('point', `Sliding speed ${mm} mm ${side} P`, 'm/s', s.slideAt(mm), 3, FINE)];
const speedGiven = (s: Shown) => [`Driver: ${s.z1} teeth, ${Math.abs(s.rpm)} rev/min ${s.rpm > 0 ? 'anticlockwise' : 'clockwise'}. Driven gear: ${s.z2} teeth, both with outside teeth`, `Path of approach ${f3(s.approach)} mm, path of recess ${f3(s.recess)} mm`];

export const solved: readonly GearProblem[] = [
  { id: 'G03-W1', kind: 'worked', prompt: 'Find how far the contact point of one pair of teeth moves before and after the pitch point. Then find the arc of contact and the turn of the driver.', given: gearsGiven(CASES.W1), figure: 'path',
    fields: pathFields(w1), methods: [{ name: 'Solution', steps: pathSteps(w1) }], slip: '', explanation: '' },
  { id: 'G03-P1', kind: 'practice', prompt: 'Find the same five quantities for this pair.', given: gearsGiven(CASES.P1),
    fields: pathFields(p1), advice: { approach: approachAdvice(p1), recess: recessAdvice(p1), path: pathAdvice(p1), arc: arcAdvice(p1), turn: turnAdvice(p1) }, methods: [{ name: 'Solution', steps: pathSteps(p1) }],
    hint: 'Find the pitch, base and tip radius of both gears first. The driven gear gives the approach and the driver gives the recess.', slip: '', explanation: 'The arc is longer than the path because the pitch circle is larger than the base circle.' },
  { id: 'G03-W2', kind: 'worked', prompt: 'These gears have shorter teeth than usual. Find the contact ratio, and say how many pairs of teeth touch and for how much of the time.', given: gearsGiven(CASES.W2), figure: 'stripShort',
    fields: ratioFields(w2), methods: [{ name: 'Solution', steps: ratioSteps(w2) }], slip: '', explanation: '' },
  { id: 'G03-P2', kind: 'practice', prompt: 'Find the contact ratio of this pair, and the share of the time with two pairs in contact.', given: gearsGiven(CASES.P2),
    fields: ratioFields(p2), advice: { path: pathAdvice(p2), ratio: ratioAdvice(p2), percent: percentAdvice(p2) }, methods: [{ name: 'Solution', steps: ratioSteps(p2) }],
    hint: 'Contact ratio is the path of contact divided by the base pitch. The base pitch is π × module × cos φ.', slip: '', explanation: 'The next pair always arrives before this pair leaves, because the contact ratio is more than 1.' },
  { id: 'G03-W3', kind: 'worked', prompt: `Find how fast the teeth slide on each other at the first contact, at the last contact and ${POINTS.W1} mm after the pitch point.`, given: speedGiven(w1), figure: 'slide',
    fields: slideFields(w1, POINTS.W1, 'after'), methods: [{ name: 'Solution', steps: slideSteps(w1, POINTS.W1, 'after') }], slip: '', explanation: '' },
  { id: 'G03-P3', kind: 'practice', prompt: `Find the sliding speed at the first contact, at the last contact and ${POINTS.P3} mm before the pitch point.`, given: speedGiven(p3),
    fields: slideFields(p3, POINTS.P3, 'before'), advice: { first: slideAdvice(p3, p3.slideFirst), last: slideAdvice(p3, p3.slideLast), point: slideAdvice(p3, p3.slideAt(POINTS.P3)) }, methods: [{ name: 'Solution', steps: slideSteps(p3, POINTS.P3, 'before') }],
    hint: 'Find ω1 and ω2 in rad/s and add their sizes. Then multiply by the distance from P in metres.', slip: '', explanation: 'The sliding speed depends only on the distance from P. It does not matter on which side of P the contact point is.' },
];

const NO_TIP = 'In every pair here, no tooth tip reaches past N1 or N2.';
const CHANGE = ['rises', 'stays the same', 'falls'] as const;
export const items: readonly GearProblem[] = [
  { id: 'G03-T1', kind: 'item', lo: 'LO1', prompt: 'Find the path of contact and the arc of contact.', given: gearsGiven(CASES.T1),
    fields: [num('path', 'Path of contact', 'mm', t1.path, 2, FINE), num('arc', 'Arc of contact', 'mm', t1.arc, 2, FINE)], advice: { path: pathAdvice(t1), arc: arcAdvice(t1) }, slip: '', explanation: 'The driven gear gives the approach and the driver gives the recess. The arc is the path divided by cos φ.' },
  { id: 'G03-T2', kind: 'item', lo: 'LO1', prompt: 'How far does the driver turn while one pair of teeth stays in contact? Which gear’s tooth has its tip in contact at the first contact?', given: [`Driver: ${t2.z1} teeth. Driven gear: ${t2.z2} teeth, both with outside teeth`, `Module ${t2.moduleMm} mm, pressure angle ${t2.phiDeg}°`, `Path of approach ${f3(t2.approach)} mm, path of recess ${f3(t2.recess)} mm`],
    fields: [num('turn', 'Turn of the driver', 'degrees', t2.turn1, 2, FINE), choice('tip', 'At the first contact, the tip belongs to', ['the driver', 'the driven gear', 'both gears'], 1)],
    advice: { turn: turnAdvice(t2), tip: ['the tip of the driver’s tooth is in contact at the end, when the pair parts.', '', 'two tips never meet. A tip always touches the side of the other tooth.'] }, slip: '', explanation: 'The path goes with the base radius. Contact starts at the tip of the driven tooth and ends at the tip of the driver’s tooth.' },
  { id: 'G03-T3', kind: 'item', lo: 'LO2', prompt: 'Find the contact ratio. Then say what it means for this pair.', given: [`Path of approach ${f3(t3.approach)} mm, path of recess ${f3(t3.recess)} mm`, `Base pitch ${f3(t3.pb)} mm`],
    fields: [num('ratio', 'Contact ratio', '', t3.ratio, 3, FINE), choice('means', 'This means that', ['a pair of teeth and a bit of the next one always touch.', 'sometimes one pair and sometimes two pairs touch.', 'two pairs always touch.', 'at some moments no pair touches.'], 1), percentField(t3)],
    advice: { ratio: ratioAdvice(t3), means: ['the number of pairs is always a whole number. The contact ratio is an average over time.', '', 'the contact ratio is less than 2, so there are times with only one pair.', 'the contact ratio is more than 1, so the next pair arrives before this pair leaves.'], percent: percentAdvice(t3) }, slip: '', explanation: 'The contact ratio is the average number of pairs in contact.' },
  { id: 'G03-T4', kind: 'item', lo: 'LO2', prompt: 'This pair has a small pressure angle and many teeth. Find the contact ratio, and how many pairs touch.', given: [`Path of contact ${f3(t4.path)} mm`, `Module ${t4.moduleMm} mm, pressure angle ${t4.phiDeg}°`],
    fields: [num('ratio', 'Contact ratio', '', t4.ratio, 3, FINE), choice('pairs', 'The number of pairs in contact is', ['always 2.', '1 or 2.', '2 or 3.'], 2), percentField(t4)],
    advice: { ratio: wrong('find the base pitch first: π × module × cos φ. Then divide the path of contact by it.', [1 / t4.ratio, 'this is upside down. Divide the path of contact by the base pitch.'], [t4.path / (Math.PI * t4.moduleMm), 'the circular pitch was used. Multiply it by cos φ to get the base pitch.'], [t4.path / t4.moduleMm, 'the path was divided by the module. Divide it by the base pitch.']), pairs: ['the contact ratio is a little more than 2, so for part of the time there is one more pair.', 'the contact ratio is more than 2, so there are never fewer than two pairs.', ''], percent: percentAdvice(t4) }, slip: '', explanation: 'The whole part gives the smaller number of pairs. The part after the point gives the share of the time with one more.' },
  { id: 'G03-T5', kind: 'item', lo: 'LO3', prompt: `The contact point is ${POINTS.T5} mm before the pitch point. How fast do the teeth slide on each other, and what happens to this speed as the contact point moves to P?`, given: [`Driver: ${t5.z1} teeth, ${t5.rpm} rev/min anticlockwise`, `Driven gear: ${t5.z2} teeth, both with outside teeth`],
    fields: [num('speed', 'Sliding speed', 'm/s', t5.slideAt(POINTS.T5), 3, FINE), choice('next', 'As the contact point moves to P, the sliding speed', ['rises', 'stays the same', 'falls to zero'], 2)],
    advice: { speed: slideAdvice(t5, t5.slideAt(POINTS.T5)), next: ['the sliding speed is proportional to the distance from P, and this distance gets smaller.', 'both gear speeds stay the same, but the distance from P does not.', ''] }, slip: '', explanation: 'The sliding speed is the sum of the two gear speeds times the distance from P.' },
  { id: 'G03-T6', kind: 'item', lo: 'LO3', prompt: 'The driver of this pair turns clockwise. Find where the teeth slide fastest, how fast, and where they do not slide.', given: speedGiven(t6),
    fields: [choice('where', 'The teeth slide fastest at', ['the first contact', 'the pitch point', 'the last contact'], 0), num('speed', 'The largest sliding speed', 'm/s', t6.slideFirst, 3, FINE), choice('zero', 'The teeth do not slide at', ['the first contact', 'the pitch point', 'the last contact', 'any point'], 1)],
    advice: { where: ['', 'at the pitch point the distance from P is zero.', 'compare the two distances from P. The larger distance gives the larger sliding speed.'], speed: wrong('add the sizes of ω1 and ω2 in rad/s, and multiply by the larger distance in metres.', [t6.slideLast, 'this is the sliding speed at the last contact. The first contact is further from P.'], ...(slideAdvice(t6, t6.slideFirst) as Extract<Advice, { slips: unknown }>).slips.map((x) => [x.value, x.says] as const)), zero: ['this is the point furthest from P, where the teeth slide fastest.', '', 'here the contact point is away from P, so the teeth slide.', 'involute teeth roll without sliding at one point only. Everywhere else they slide.'] }, slip: '', explanation: 'The direction of turning changes the side of the teeth that pushes. It does not change the sliding speeds.' },
  { id: 'G03-T7', kind: 'item', lo: 'LO4', prompt: 'You want a larger contact ratio. Which one of these changes gives it? Do not calculate.', given: ['Now: module 4 mm, 24 and 36 teeth, 20°, addendum 1 module', NO_TIP],
    fields: [choice('change', 'The contact ratio rises with', ['shorter teeth: addendum 0.8 module', 'a larger pressure angle: 25°', 'more teeth: 36 and 54', 'a larger module: 6 mm'], 2)],
    advice: { change: ['shorter teeth reach less far along the line of action, so the path of contact is shorter.', 'a larger pressure angle makes the path of contact shorter. The base pitch gets smaller too, but by less.', '', 'a larger module makes the path of contact and the base pitch larger by the same factor.'] }, slip: '', explanation: 'With more teeth the tip circles are flatter near P, so they cut the line of action further from P.' },
  { id: 'G03-T8', kind: 'item', lo: 'LO4', prompt: 'A pair has 45 and 60 teeth, module 3 mm, 14.5° and addendum 0.8 module. One thing is changed at a time. What happens to the contact ratio?', given: [NO_TIP],
    fields: [choice('tall', 'Addendum 1 module instead of 0.8: the contact ratio', CHANGE, 0), choice('angle', 'Pressure angle 20° instead of 14.5°: the contact ratio', CHANGE, 2), choice('module', 'Module 5 mm instead of 3 mm: the contact ratio', CHANGE, 1), choice('rule', 'The rule for the addendum holds only while', ['no tooth tip reaches past N1 or N2.', 'the two gears have the same number of teeth.', 'the driver turns anticlockwise.'], 0)],
    advice: { tall: ['', 'the tip circles become larger, so they cut the line of action at other places.', 'taller teeth meet earlier and part later.'], angle: ['with a larger pressure angle the line of action lies closer to the line between the two centres, and the tip circles cut it nearer to P.', 'the path of contact and the base pitch both change, but not by the same factor.', ''], module: ['the path of contact gets larger, but the base pitch does too.', '', 'the base pitch gets larger, but the path of contact does too.'], rule: ['', 'the rule also holds for gears with different tooth counts, like this pair.', 'the direction of turning does not change any length.'] }, slip: '', explanation: 'If a tip reaches past N1 or N2, the other tooth has no involute there. Then a taller tooth adds no contact.' },
];
export const ASSESSMENT_NOTE = 'Gear 1 is always the driver. Sliding speeds are sizes, so they have no sign. Draft questions, faculty review pending.';
