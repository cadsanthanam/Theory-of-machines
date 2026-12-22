// G04 written problems: three worked examples, three practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the models. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the application model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, choice, num } from '../../src/shared/learning/authoring';
import { ADDENDUM_DEFAULT, baseRadius, centreDistance, pitchRadius } from '../G01-gear-terminology-ratio/model';
import { checkOf, fewestOf, fig, rackOf } from './view';
import type { Settings } from './view';

const pair = (moduleMm: number, z1: number, z2: number, phiDeg: number, k: number): Settings => ({ moduleMm, z1, z2, phiDeg, k1: k, k2: k });
/** Every pair used in the text, so that the test can check all of them. T7 and T8 are followed by the pairs of their options. */
export const CASES = {
  start: pair(4, 18, 45, 20, 1), cut: pair(4, 12, 30, 20, 1), equal: pair(4, 12, 12, 20, 1), steep: pair(4, 18, 45, 25, 1), stub: pair(4, 18, 45, 20, 0.8),
  W1: pair(4, 14, 35, 20, 1), P1: pair(5, 17, 51, 20, 1), W3: pair(4, 16, 48, 20, 1), P3: pair(3, 11, 33, 25, 1),
  T1: pair(3, 13, 52, 20, 1), T2: pair(4, 60, 12, 20, 1), T2swap: pair(4, 12, 60, 20, 1), T2equal: pair(4, 12, 12, 20, 1), T3: pair(5, 14, 42, 20, 1), T4: pair(2.5, 20, 20, 14.5, 1),
  T7a: pair(4, 12, 24, 20, 1), T7b: pair(4, 14, 28, 20, 1), T7c: pair(4, 16, 32, 20, 0.5), T7d: pair(4, 18, 34, 20, 1), T7e: pair(4, 16, 32, 20, 1),
  T8: pair(4, 13, 39, 20, 1), T8module: pair(6, 13, 39, 20, 1), T8angle: pair(4, 13, 39, 25, 1), T8short: pair(4, 13, 39, 20, 0.8), T8teeth: pair(4, 16, 48, 20, 1), T8wheel: pair(4, 13, 52, 20, 1),
  fixTeeth: pair(4, 16, 40, 20, 1), fixAngle: pair(4, 12, 30, 25, 1), fixShort: pair(4, 12, 30, 20, 0.8),
} as const;
export type CaseId = keyof typeof CASES;
/** The numbers of a pair in millimetres. The wheel is the gear with more teeth. */
export function show(id: CaseId) {
  const s = CASES[id], d = checkOf(s), m = s.moduleMm, phi = s.phiDeg * DEG, [zp, zw] = d.pinionIsGear === 1 ? [s.z1, s.z2] : [s.z2, s.z1], a = centreDistance(m, s.z1, s.z2, 'external'), mm = (x: number) => 1000 * x;
  return { ...s, zp, zw, class: d.classification, a, line: a * Math.sin(phi), rWheel: pitchRadius(m, zw), rPinion: pitchRadius(m, zp), wheelBase: baseRadius(m, zw, phi), pinionBase: baseRadius(m, zp, phi),
    wheelTip: mm(d.largestWheelTipRadius_m + d.wheelTipExcess_m), pinionTip: mm(d.largestPinionTipRadius_m + d.pinionTipExcess_m), wheelLargest: mm(d.largestWheelTipRadius_m), pinionLargest: mm(d.largestPinionTipRadius_m),
    wheelExcess: mm(d.wheelTipExcess_m), pinionExcess: mm(d.pinionTipExcess_m), wheelAddendum: mm(d.largestWheelAddendum_m), pinionAddendum: mm(d.largestPinionAddendum_m), largestRatio: d.largestContactRatio, ratio: typeof d.contactRatio === 'number' ? d.contactRatio : null };
}
export type Shown = ReturnType<typeof show>;
interface Count { readonly ratio: number | 'rack'; readonly phiDeg: number; readonly k: number }
/** The minimum-teeth cases. */
export const COUNTS = {
  W2: { ratio: 2.5, phiDeg: 20, k: 1 }, P2: { ratio: 1.75, phiDeg: 20, k: 1 }, T5: { ratio: 2.25, phiDeg: 20, k: 1 }, equal: { ratio: 1, phiDeg: 20, k: 1 },
  W3: { ratio: 'rack', phiDeg: 20, k: 1 }, W3mesh: { ratio: 3, phiDeg: 20, k: 1 }, P3: { ratio: 'rack', phiDeg: 25, k: 1 }, P3mesh: { ratio: 3, phiDeg: 25, k: 1 }, T6: { ratio: 'rack', phiDeg: 14.5, k: 0.8 },
} as const satisfies Record<string, Count>;
export type CountId = keyof typeof COUNTS;
export function count(id: CountId) {
  const c: Count = COUNTS[id], d = fewestOf(c.ratio, c.phiDeg, c.k);
  return { ...c, threshold: d.thresholdTeeth, least: d.minimumPinionTeeth, pair: d.smallestWholePair ?? null };
}
/** Pinions cut by a rack-shaped cutter: module (mm), teeth, pressure angle, height of the cutter's tooth. */
export const RACKS = { W3: [4, 16, 20, 1], P3: [3, 11, 25, 1], seventeen: [4, 17, 20, 1], fourteen: [4, 14, 20, 1], eighteen: [4, 18, 20, 1] } as const;
export function rackCase(id: keyof typeof RACKS) {
  const [m, z, phi, k] = RACKS[id], d = rackOf(m, z, phi, k);
  return { largest: 1000 * d.largestRackAddendum_m, excess: 1000 * d.rackTipExcess_m, undercut: d.classification === 'interference' };
}

const f2 = (x: number) => fig(x, 2), f3 = (x: number) => fig(x, 3), f4 = (x: number) => fig(x, 4), f5 = (x: number) => fig(x, 5);
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const, WHOLE = { abs: 0 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const toothGiven = (phiDeg: number, k: number) => `Pressure angle ${phiDeg}°, addendum ${k === ADDENDUM_DEFAULT ? '1 module' : k + ' module'}`;
const pairGiven = (s: Settings) => [`Module ${s.moduleMm} mm, both with outside teeth`, toothGiven(s.phiDeg, s.k1) + ' on both gears', `Pinion: ${Math.min(s.z1, s.z2)} teeth. Wheel: ${Math.max(s.z1, s.z2)} teeth`, 'Standard centre distance'];

const limitSteps = (s: Shown): string[] => [
  `The pinion has the smaller base circle, so its interference point N1 is nearer to P. Both addenda are equal, so the tip of the wheel is the one to check.`,
  `The pitch radii are ${s.moduleMm} × ${s.zp} / 2 = ${fig(s.rPinion, 1)} mm and ${s.moduleMm} × ${s.zw} / 2 = ${fig(s.rWheel, 1)} mm. The centre distance is their sum: a = ${fig(s.rPinion, 1)} + ${fig(s.rWheel, 1)} = ${s.a} mm.`,
  `The base radius of the wheel is ${fig(s.rWheel, 1)} × cos ${s.phiDeg}° = ${f4(s.wheelBase)} mm.`,
  `The line of action from N1 to N2 has the length a × sin φ: ${s.a} × sin ${s.phiDeg}° = ${f4(s.line)} mm.`,
  `The wheel’s shaft, N2 and N1 make a triangle with a right angle at N2.`,
  `So N1 is √(${f4(s.wheelBase)}² + ${f4(s.line)}²) = ${f3(s.wheelLargest)} mm from the wheel’s shaft. This is the largest tip radius that avoids interference.`,
  `The tip radius of the wheel is ${fig(s.rWheel, 1)} + ${s.moduleMm} = ${fig(s.wheelTip, 1)} mm.`,
];
const w1 = show('W1'), p1 = show('P1'), w3 = show('W3'), p3 = show('P3'), t1 = show('T1'), t3 = show('T3'), t4 = show('T4');
const w2 = count('W2'), p2 = count('P2'), w3c = count('W3'), w3m = count('W3mesh'), p3c = count('P3'), p3m = count('P3mesh'), t5 = count('T5'), t6 = count('T6');
const addendumStep = (s: Shown) => `Take away the pitch radius for the largest addendum: ${f3(s.wheelLargest)} − ${fig(s.rWheel, 1)} = ${f3(s.wheelAddendum)} mm. That is ${f3(s.wheelAddendum)} / ${s.moduleMm} = ${f3(s.wheelAddendum / s.moduleMm)} modules.`;

const RADIANS = 'this is what a calculator set to radians gives. Set it to degrees.';
const largestAdvice = (s: Shown) => wrong('use the triangle with its right angle at N2: √(rb² + (a × sin φ)²), with the base radius of the wheel.',
  [s.pinionLargest, 'this is the largest tip radius of the pinion. The tip of the wheel is the one that reaches too far first.'],
  [Math.hypot(s.rWheel, s.line), 'the pitch radius was used. The line of action touches the base circle, so use the base radius.'],
  [Math.hypot(s.wheelBase, s.a * Math.cos(s.phiDeg * DEG)), 'the length of the line of action was found with cos φ. It is a × sin φ.'],
  [s.wheelBase + s.line, 'the two sides of the triangle were added. They are at right angles, so add their squares and take the root.'],
  [s.wheelTip, 'this is the tip radius that the wheel has now, not the largest one it may have.'],
  [Math.hypot(s.rWheel * Math.cos(s.phiDeg), s.a * Math.sin(s.phiDeg)), RADIANS]);
const addendumAdvice = (s: Shown) => wrong('take the pitch radius away from the largest tip radius.',
  [s.wheelLargest, 'this is the largest tip radius. The addendum is only the part outside the pitch circle.'],
  [s.wheelLargest - s.wheelBase, 'the base radius was taken away. The addendum starts at the pitch circle.'],
  [s.wheelAddendum / s.moduleMm, 'this is in modules. Give it in millimetres.'],
  [s.rPinion * Math.sin(s.phiDeg * DEG) ** 2, 'this is the largest addendum of a rack. Here the pinion meets a wheel.'],
  ...(s.pinionAddendum - s.wheelAddendum > 1 ? [[s.pinionAddendum, 'this is the largest addendum of the pinion. The question asks for the wheel.'] as const] : []));

const root = (g: number, phi: number) => { const sin2 = Math.sin(phi * DEG) ** 2; return { sin2, root: Math.sqrt(g * g + (1 + 2 * g) * sin2) }; };
const countSteps = (c: ReturnType<typeof count>, ratioText: string, multiple: number, why: string): string[] => {
  const g = c.ratio as number, r = root(g, c.phiDeg), [zp, zw] = c.pair!;
  return [
    `The gear ratio G is the larger tooth count over the smaller: G = ${ratioText} = ${g}. The tip of the wheel reaches N1 first, so its addendum is the one that counts.`,
    `Find sin² φ first: sin² ${c.phiDeg}° = ${fig(r.sin2, 6)}.`,
    `The root in the formula is √(${g}² + (1 + 2 × ${g}) × ${fig(r.sin2, 6)}) = ${f5(r.root)}.`,
    `The pinion needs at least 2 × ${c.k} / (${f5(r.root)} − ${g}) = ${f2(c.threshold)} teeth.`,
    `Teeth are whole, and a smaller number would interfere. So always round up: ${c.least} teeth.`,
    `The wheel must be whole too. ${why}`,
    `The first pinion from ${c.least} teeth upwards that is a multiple of ${multiple} has ${zp} teeth. Its wheel has ${g} × ${zp} = ${zw} teeth.`,
  ];
};
const thresholdAdvice = (c: ReturnType<typeof count>) => { const g = c.ratio as number, r = root(g, c.phiDeg), back = 1 / g; return wrong('put G and sin² φ into the formula, and take G away from the root before you divide.',
  [(2 * c.k) / r.sin2, 'this is the limit for a rack. Here the pinion meets a wheel, so use the formula with the gear ratio G.'],
  [c.threshold / 2, 'the 2 above the line is missing.'],
  [(2 * c.k) / (Math.sqrt(back * back + (1 + 2 * back) * r.sin2) - back), 'the gear ratio is upside down. G is the larger tooth count over the smaller, so it is never less than 1.'],
  [(2 * c.k) / (Math.sqrt(g * g + (1 + 2 * g) * Math.sin(c.phiDeg * DEG)) - g), 'sin φ was not squared.'],
  [c.threshold * g, 'this is the limit for the wheel. The question asks for the pinion.'],
  [(2 * c.k) / (Math.sqrt(g * g + (1 + 2 * g) * Math.sin(c.phiDeg) ** 2) - g), RADIANS]); };
const leastAdvice = (c: ReturnType<typeof count>) => wrong('round the result of the formula up to the next whole number.',
  [Math.floor(c.threshold), 'this was rounded down. A pinion below the limit has interference, so round up.'],
  ...(c.ratio === 'rack' ? [] : [[fewestOf('rack', c.phiDeg, c.k).minimumPinionTeeth, 'this is the number for a rack. This pinion meets a wheel, and it may have fewer teeth.'] as const]));
const pairAdvice = (c: ReturnType<typeof count>) => wrong('try the whole numbers from the smallest pinion upwards, until the wheel is whole too.',
  [c.least, 'with this pinion the wheel would have a fraction of a tooth. Go up to the next pinion that gives a whole wheel.'],
  [c.pair![1], 'this is the number of teeth on the wheel. The question asks for the pinion.']);
const wheelCountAdvice = (c: ReturnType<typeof count>) => wrong('multiply the teeth of the pinion in the whole pair by the gear ratio.',
  [c.pair![0], 'this is the pinion. The wheel has G times as many teeth.'], [Math.round(c.least * (c.ratio as number)), 'this is the wheel for the smallest pinion of the formula, rounded. The pair must have exactly the gear ratio that is asked.']);
const rackAdvice = (c: ReturnType<typeof count>) => wrong('for a rack the limit is 2 × addendum in modules / sin² φ.',
  [c.threshold / 2, 'the 2 above the line is missing.'], [(2 * c.k) / Math.sin(c.phiDeg * DEG), 'sin φ was not squared.'], [(2 * c.k) / Math.sin(c.phiDeg) ** 2, RADIANS], ...(c.k === 1 ? [[fewestOf(3, c.phiDeg, c.k).thresholdTeeth, 'this is the limit for the wheel of this pair. The cutter has the shape of a rack.'] as const] : [[2 / Math.sin(c.phiDeg * DEG) ** 2, 'the addendum of 1 module was used. These teeth are shorter.'] as const]));

const YES_NO_MESH = ['Yes, the tips of the wheel reach past N1', 'Yes, the tips of the pinion reach past N2', 'No'] as const;
const pairFields = (s: Shown) => [num('largest', 'Largest tip radius of the wheel without interference', 'mm', s.wheelLargest, 2, { abs: 0.05 }), choice('verdict', 'Does the pair have interference?', YES_NO_MESH, s.class === 'interference' ? 0 : 2), num('addendum', 'Largest addendum of the wheel', 'mm', s.wheelAddendum, 2, { abs: 0.05 })];
const verdictAdvice = (s: Shown): Advice => (s.class === 'interference'
  ? ['', 'the pinion’s own limit is much larger than its tip radius. Check the wheel.', 'compare the tip radius of the wheel with the largest one that you found.']
  : ['the tip radius of the wheel is smaller than the largest one that you found.', 'the pinion’s own limit is much larger than its tip radius.', '']);
const countFields = (c: ReturnType<typeof count>) => [num('threshold', 'Result of the formula', 'teeth', c.threshold, 2, FINE), num('least', 'Fewest teeth on the pinion, as a whole number', 'teeth', c.least, 0, WHOLE), num('pinion', 'Pinion of the smallest whole pair', 'teeth', c.pair![0], 0, WHOLE), num('wheel', 'Wheel of the smallest whole pair', 'teeth', c.pair![1], 0, WHOLE)];
const MESH = ['Yes', 'No'] as const, CUT = ['Yes, it is undercut', 'No, it is not undercut'] as const;
const twoFields = (s: Shown, c: ReturnType<typeof count>) => [choice('mesh', `Do the ${s.zp} and ${s.zw} teeth interfere in mesh?`, MESH, s.class === 'interference' ? 0 : 1), num('limit', 'Limit for a rack-shaped cutter, as the formula gives it', 'teeth', c.threshold, 2, FINE), num('least', 'Fewest teeth that this cutter does not undercut', 'teeth', c.least, 0, WHOLE), choice('cut', `Is the pinion with ${s.zp} teeth undercut when it is made?`, CUT, s.zp < c.least ? 0 : 1)];
const twoSteps = (s: Shown, mesh: ReturnType<typeof count>, cut: ReturnType<typeof count>): string[] => {
  const g = mesh.ratio as number, r = root(g, mesh.phiDeg);
  return [
    `There are two questions here. The first is about this pair in mesh, so it needs the gear ratio: G = ${s.zw} / ${s.zp} = ${g}.`,
    `With sin² ${mesh.phiDeg}° = ${fig(r.sin2, 6)} the root is √(${g}² + (1 + 2 × ${g}) × ${fig(r.sin2, 6)}) = ${f5(r.root)}.`,
    `The limit in mesh is 2 × ${mesh.k} / (${f5(r.root)} − ${g}) = ${f2(mesh.threshold)} teeth. The pinion has ${s.zp}, so this pair has no interference.`,
    `The second question is about the cutter. While it cuts, the cutter and the pinion move like a rack and a pinion, so the wheel does not matter.`,
    `The limit for a rack is 2 × ${cut.k} / ${fig(r.sin2, 6)} = ${f2(cut.threshold)} teeth. Round up: ${cut.least} teeth.`,
    `The pinion has fewer teeth than this. So the cutter takes away a part of the tooth side near the base circle.`,
    `The pinion is undercut, although it does not interfere with its wheel.`,
  ];
};

const CUTTER = 'The straight part of the cutter’s tooth is 1 module high, measured from the pitch line (the line that rolls on the pinion’s pitch circle)';
export const solved: readonly GearProblem[] = [
  { id: 'G04-W1', kind: 'worked', prompt: 'Does this pair have interference? Find the largest addendum that the wheel may have.', given: pairGiven(CASES.W1), figure: 'triangle',
    fields: [...pairFields(w1), num('most', 'Contact ratio with both addenda at their largest', '', w1.largestRatio, 3)], methods: [{ name: 'Solution', steps: [...limitSteps(w1), `This is ${fig(w1.wheelTip, 1)} − ${f3(w1.wheelLargest)} = ${f3(w1.wheelExcess)} mm too large. The tips of the wheel reach past N1, so the pair has interference.`, addendumStep(w1),
      `If both addenda had their largest values, the teeth would use the whole line from N1 to N2. The contact ratio is that length over the base pitch: ${f4(w1.line)} / (π × ${w1.moduleMm} × cos ${w1.phiDeg}°) = ${f3(w1.largestRatio)}.`, 'No pair with these tooth counts and this pressure angle can have more. Real teeth stay far below it, because the pinion’s teeth would be much too tall.'] }], slip: '', explanation: '' },
  { id: 'G04-P1', kind: 'practice', prompt: 'Check this pair in the same way.', given: pairGiven(CASES.P1), fields: pairFields(p1),
    advice: { largest: largestAdvice(p1), verdict: verdictAdvice(p1), addendum: addendumAdvice(p1) }, methods: [{ name: 'Solution', steps: [...limitSteps(p1), `This is ${f3(p1.wheelLargest)} − ${fig(p1.wheelTip, 1)} = ${f3(-p1.wheelExcess)} mm smaller than the largest one. The pair has no interference.`, addendumStep(p1)] }],
    hint: 'Find a × sin φ and the base radius of the wheel. They are the two short sides of a triangle with a right angle at N2.', slip: '', explanation: 'The tip radius of the wheel is below its limit, so its tips stay on the line of action between N1 and N2.' },
  { id: 'G04-W2', kind: 'worked', prompt: 'A pinion must drive a wheel with 2.5 times as many teeth. How few teeth can the pinion have without interference in mesh?', given: ['Gear ratio 5:2', toothGiven(20, 1) + ' on both gears', 'Standard centre distance'], figure: 'counts',
    fields: countFields(w2), methods: [{ name: 'Solution', steps: countSteps(w2, '5 / 2', 2, 'The wheel has 5 / 2 times as many teeth, so the pinion must have an even number.') }], slip: '', explanation: '' },
  { id: 'G04-P2', kind: 'practice', prompt: 'Find the smallest pinion for this gear ratio.', given: ['Gear ratio 7:4', toothGiven(20, 1) + ' on both gears', 'Standard centre distance'], fields: countFields(p2),
    advice: { threshold: thresholdAdvice(p2), least: leastAdvice(p2), pinion: pairAdvice(p2), wheel: wheelCountAdvice(p2) }, methods: [{ name: 'Solution', steps: countSteps(p2, '7 / 4', 4, 'The wheel has 7 / 4 times as many teeth, so the number of pinion teeth must divide by 4.') }],
    hint: 'Work out sin² φ first, then the root, and then the division. Round up, and check that the wheel is whole.', slip: '', explanation: 'The formula gives the limit. The whole wheel can push the pinion higher still.' },
  { id: 'G04-W3', kind: 'worked', prompt: 'A pinion meshes with a wheel. The pinion was made with a rack-shaped cutter. Answer both questions: do the gears interfere in mesh, and was the pinion undercut when it was made?', given: [`Pinion: ${w3.zp} teeth. Wheel: ${w3.zw} teeth`, toothGiven(20, 1) + ' on both gears', 'Standard centre distance', CUTTER], figure: 'rackW3',
    fields: twoFields(w3, w3c), methods: [{ name: 'Solution', steps: twoSteps(w3, w3m, w3c) }], slip: '', explanation: '' },
  { id: 'G04-P3', kind: 'practice', prompt: 'This pinion has a larger pressure angle. It was also made with a rack-shaped cutter. Answer both questions for it.', given: [`Pinion: ${p3.zp} teeth. Wheel: ${p3.zw} teeth`, toothGiven(25, 1) + ' on both gears', 'Standard centre distance', CUTTER],
    fields: twoFields(p3, p3c), advice: { mesh: ['use the formula with the gear ratio of this pair. The limit is below the number of teeth on this pinion.', ''], limit: rackAdvice(p3c), least: leastAdvice(p3c), cut: ['', 'compare the teeth of the pinion with the limit for the rack-shaped cutter, not with the limit in mesh.'] }, methods: [{ name: 'Solution', steps: twoSteps(p3, p3m, p3c) }],
    hint: 'Use the formula with the gear ratio for the first question. Use the formula for a rack for the second.', slip: '', explanation: 'The limit in mesh depends on the wheel. The limit in cutting depends only on the cutter.' },
];

const EFFECT = ['Yes. Then the pair has no interference.', 'No. The same tips reach too far by the same distance.', 'It only moves the problem to the tips of the other gear.'] as const;
const OFFER = [`${CASES.T7a.z1} and ${CASES.T7a.z2} teeth, addendum 1 module`, `${CASES.T7b.z1} and ${CASES.T7b.z2} teeth, addendum 1 module`, `${CASES.T7c.z1} and ${CASES.T7c.z2} teeth, addendum 0.5 module`, `${CASES.T7d.z1} and ${CASES.T7d.z2} teeth, addendum 1 module`, `${CASES.T7e.z1} and ${CASES.T7e.z2} teeth, addendum 1 module`] as const;
export const items: readonly GearProblem[] = [
  { id: 'G04-T1', kind: 'item', lo: 'LO1', prompt: 'Does this pair have interference? If a tip radius is too large, find by how much.', given: pairGiven(CASES.T1),
    fields: [choice('which', 'Which tips reach past the end of the line of action?', ['the tips of the wheel', 'the tips of the pinion', 'the tips of both gears', 'none'], 0), num('excess', 'The tip radius is too large by (0 if no tip is)', 'mm', t1.wheelExcess, 2, { abs: 0.03 })],
    advice: { which: ['', 'the pinion’s tips would have to reach N2, which is far away. Check the tips of the wheel.', 'the wheel’s tips do, but the pinion’s tips stay far from N2.', 'find the distance from the wheel’s shaft to N1, and compare it with the tip radius of the wheel.'],
      excess: wrong('take the largest tip radius, √(rb² + (a × sin φ)²), away from the tip radius of the wheel.', [t1.wheelAddendum, 'this is the largest addendum. Compare it with the addendum that the wheel has.'], [t1.wheelExcess / t1.moduleMm, 'this is in modules. Give it in millimetres.'], [(Math.sqrt(t1.wheelTip ** 2 - t1.wheelBase ** 2) - t1.line), 'this is measured along the line of action. The question asks for a difference of two radii.'], [-t1.pinionExcess, 'this is how far the pinion’s tip circle is below its own limit.'], [t1.wheelTip - t1.wheelBase, 'only the base radius was taken away. The largest tip radius also contains the line from N1 to N2.']) }, slip: '', explanation: 'The wheel’s tip circle passes outside N1, so its tips meet a part of the pinion that has no involute.' },
  { id: 'G04-T2', kind: 'item', lo: 'LO1', prompt: 'A gear with 60 teeth drives a gear with 12 teeth. The pair has interference. A student wants to let the small gear drive instead.', given: ['Module 4 mm, pressure angle 20°, addendum 1 module on both gears', 'Standard centre distance'],
    fields: [choice('drive', 'Does this help?', EFFECT, 1), choice('where', 'The interference point that is passed lies on', ['the base circle of the 60-tooth gear', 'the base circle of the 12-tooth gear', 'the pitch point'], 1), choice('equal', 'Now two gears with 12 teeth each mesh. Which tips reach too far?', ['the tips of the driver only', 'the tips of the driven gear only', 'the tips of both gears'], 2)],
    advice: { drive: ['no length changes when the other gear drives. The tip circle and the interference point stay the same.', '', 'the tips of the large gear are still the ones that reach too far.'], where: ['the large gear has a large base circle. Its interference point is far from the pitch point.', '', 'the pitch point lies inside the line of action. Interference is at an end of the line.'], equal: ['the two gears are equal, so what is true for one tip is true for the other.', 'the two gears are equal, so what is true for one tip is true for the other.', ''] }, slip: '', explanation: 'Interference depends on lengths only. The gear with few teeth is in danger, because its interference point is near the pitch point.' },
  { id: 'G04-T3', kind: 'item', lo: 'LO2', prompt: 'The wheel of this pair must get shorter teeth. Find the largest addendum that avoids interference.', given: pairGiven(CASES.T3),
    fields: [num('largest', 'Largest tip radius of the wheel', 'mm', t3.wheelLargest, 2, { abs: 0.05 }), num('addendum', 'Largest addendum of the wheel', 'mm', t3.wheelAddendum, 2, { abs: 0.05 })], advice: { largest: largestAdvice(t3), addendum: addendumAdvice(t3) }, slip: '', explanation: 'At this addendum the tip circle of the wheel passes exactly through N1.' },
  { id: 'G04-T4', kind: 'item', lo: 'LO2', prompt: 'Two equal gears mesh at the standard centre distance. Find the largest addendum in modules. Which gear needs shorter teeth?', given: [`${t4.z1} teeth on each gear, module ${t4.moduleMm} mm`, toothGiven(t4.phiDeg, 1) + ' on both gears now'],
    fields: [num('addendum', 'Largest addendum', 'modules', t4.wheelAddendum / t4.moduleMm, 2, { abs: 0.015 }), choice('who', 'Shorter teeth are needed on', ['one of the two gears, no matter which', 'both gears', 'no gear'], 1)],
    advice: { addendum: wrong('find the largest tip radius, take away the pitch radius, and divide by the module.', [t4.wheelAddendum, 'this is in millimetres. Divide it by the module.'], [t4.wheelLargest / t4.moduleMm, 'this is the largest tip radius in modules. Take away the pitch radius first.'], [(t4.wheelLargest - t4.wheelBase) / t4.moduleMm, 'the base radius was taken away. The addendum starts at the pitch circle.'], [t4.wheelExcess / t4.moduleMm, 'this is how much is too much. The question asks for the addendum that is allowed.']), who: ['each tip can reach past the interference point of the other gear. If only one is made shorter, the other still digs in.', '', 'compare the largest addendum with 1 module.'] }, slip: '', explanation: 'With equal gears both limits are the same, so both tips are too long together.' },
  { id: 'G04-T5', kind: 'item', lo: 'LO3', prompt: 'Find the smallest pinion that avoids interference in mesh for this gear ratio.', given: ['Gear ratio 9:4', toothGiven(20, 1) + ' on both gears', 'Standard centre distance'],
    fields: countFields(t5).slice(0, 3), advice: { threshold: thresholdAdvice(t5), least: leastAdvice(t5), pinion: pairAdvice(t5) }, slip: '', explanation: 'Round up, and then go on to the next pinion that gives a whole wheel.' },
  { id: 'G04-T6', kind: 'item', lo: 'LO3', prompt: 'These teeth are shorter than usual. A rack-shaped cutter makes the gears. Find the fewest teeth that it does not undercut, and say what this number tells you.', given: [toothGiven(t6.phiDeg, t6.k) + ' (for the cutter: from its pitch line to the end of the straight part)'],
    fields: [num('limit', 'Result of the formula', 'teeth', t6.threshold, 2, FINE), num('least', 'Fewest teeth, as a whole number', 'teeth', t6.least, 0, WHOLE), choice('means', 'A gear with fewer teeth than this', ['has interference with every wheel.', 'is undercut by this cutter, but may still mesh with some wheels without interference.', 'cannot be made.'], 1)],
    advice: { limit: rackAdvice(t6), least: leastAdvice(t6), means: ['with a wheel the limit is lower than with a rack. Some smaller pinions mesh without interference.', '', 'the cutter can make it, but it takes away a part of the tooth sides.'] }, slip: '', explanation: 'The number for a rack answers the question about cutting. The question about two gears in mesh needs their gear ratio.' },
  { id: 'G04-T7', kind: 'item', lo: 'LO4', prompt: 'A drive needs a gear ratio of 2:1, no interference, and always at least one pair of teeth in contact. Choose the pair that works.', given: ['Module 4 mm, pressure angle 20°', `For this ratio and an addendum of 1 module, the formula gives ${f2(fewestOf(2, 20, 1).thresholdTeeth)} teeth`, `Contact ratio of ${OFFER[2]}: ${f3(show('T7c').ratio!)}`, 'If one of the other pairs has no interference, its contact ratio is above 1.', 'Standard centre distance'],
    fields: [choice('pair', 'The pair that works', OFFER, 4)], advice: { pair: ['the pinion has fewer teeth than the formula gives, so the tips of the wheel reach past N1.', 'the pinion has a little less than the formula gives. That is still interference: round up, not down.', 'the short teeth avoid interference, but the contact ratio is less than 1. For part of the time no teeth touch.', 'this pair runs well, but its gear ratio is not 2:1.', ''] }, slip: '', explanation: 'A good pair passes every test: the ratio, no interference, and a contact ratio above 1.' },
  { id: 'G04-T8', kind: 'item', lo: 'LO4', prompt: 'A pair with 13 and 39 teeth has interference. One thing is changed at a time. Everything else stays as it is.', given: ['Now: module 4 mm, pressure angle 20°, addendum 1 module on both gears', 'Standard centre distance'],
    fields: [choice('useless', 'Which change does not remove the interference?', ['a pressure angle of 25°', 'an addendum of 0.8 module on both gears', 'a module of 6 mm', '16 and 48 teeth'], 2), choice('cost', 'Compared with 16 and 48 teeth, what is the price of the shorter teeth?', ['The gear ratio changes.', 'The contact ratio is smaller.', 'The shafts are further apart.'], 1), choice('teeth', 'What is the price of 16 and 48 teeth?', ['The gear ratio changes.', 'The pinion turns more slowly.', 'The gears are larger and the shafts are further apart.'], 2)],
    advice: { useless: ['a larger pressure angle moves N1 further from the pitch point, so this helps.', 'a smaller tip circle on the wheel no longer reaches N1, so this helps.', '', 'with more teeth the pinion has a larger base circle, so this helps.'], cost: ['the gear ratio depends on the tooth counts, and these stay the same.', '', 'the centre distance depends on the module and the tooth counts, not on the addendum.'], teeth: ['48 / 16 and 39 / 13 are the same ratio.', 'the speed of the pinion comes from the motor, not from its tooth count.', ''] }, slip: '', explanation: 'A larger module makes every length larger by the same factor, so a tip that reaches too far still does.' },
];
export const ASSESSMENT_NOTE = 'The pinion is the gear with fewer teeth and the wheel is the other one. All answers are sizes, so they have no sign. Draft questions, faculty review pending.';
