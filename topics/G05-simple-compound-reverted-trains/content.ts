// G05 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { designTrain } from './model';
import type { FourGears } from './model';
import { dataOf, fig, ratio, rpmOf, solvedOf, stage, way } from './view';
import type { Settings } from './view';

const train = (rpm: number, stages: Settings['stages'], reverted = false): Settings => ({ rpm, stages, reverted });
const idler = { idler: true } as const, ring = { mesh: 'internal' } as const;
/** Every train used in the text, so that the test can check all of them. */
export const CASES = {
  W1: train(900, [stage(20, 35, 3), stage(35, 50, 3, idler)]),
  P1: train(-1500, [stage(24, 40, 2.5), stage(40, 30, 2.5, idler), stage(30, 72, 2.5, idler)]),
  W2: train(1260, [stage(18, 54, 3), stage(20, 70, 4)]),
  P2: train(1000, [stage(20, 50, 3), stage(16, 80, 3, ring)]),
  W3: train(1500, [stage(30, 75, 2.5), stage(21, 84, 2.5)], true),
  P3: train(1350, [stage(21, 63, 4), stage(14, 42, 6)], true),
  T1: train(-1440, [stage(16, 48, 3), stage(25, 60, 3)]),
  T2: train(1500, [stage(15, 45, 2), stage(20, 50, 2.5), stage(18, 90, 3, ring)]),
  T3a: train(1200, [stage(25, 40, 2), stage(40, 75, 2, idler)]), T3b: train(1200, [stage(25, 60, 2), stage(60, 75, 2, idler)]),
  T4: train(1000, [stage(18, 30, 2), stage(30, 72, 2, idler)]),
  T5: train(1000, [stage(24, 60, 3), stage(18, 45, 4)], true),
  T6: train(1000, [stage(18, 42, 2.5), stage(20, 80, 2.5, ring)], true),
} as const satisfies Record<string, Settings>;
export type CaseId = keyof typeof CASES;
/** The numbers of a train in the units of the page. */
export function show(id: CaseId) {
  const s = CASES[id], d = dataOf(s);
  return { stages: s.stages, rpm: s.rpm, n: d.shaftSpeeds_rad_s.map(rpmOf), a: solvedOf(s).centresMm, r: d.meshRatios, e: d.trainValue };
}
/** The design problems. Both stages have one module, all teeth are outside, and the two shares of the train value are given as fractions. */
export const DESIGNS = {
  W4: { one: 10, min: 18, max: 90, first: [3, 10], second: [1, 3] }, P4: { one: 12, min: 18, max: 100, first: [1, 3], second: [1, 4] }, T7: { one: 15, min: 16, max: 100, first: [1, 3], second: [1, 5] },
} as const;
type Design = (typeof DESIGNS)[keyof typeof DESIGNS];
/** Every answer for the train value, and the one with the smallest gears that has the two given shares. */
export function design(t: Design): { count: number; smallest: FourGears; answer: FourGears } {
  const r = designTrain({ targetTrainValue: 1 / t.one, minimumTeeth: t.min, maximumTeeth: t.max, reverted: true, stages: 2, meshes: ['external', 'external'] });
  const answer = r.data?.solutions?.find(([a, b]) => a * t.first[1] === b * t.first[0]);
  if (r.status !== 'valid' || !answer) throw new Error('G05 content: no train for 1/' + t.one);
  return { count: r.data.numberOfSolutions, smallest: r.data.smallestToothSumSolution, answer };
}
/** The limits of the last question, and the train values offered there. */
export const LIMITS = { min: 15, max: 60, offered: [9, 12, 15, 20] } as const;
export const reachable = (one: number): boolean => designTrain({ targetTrainValue: 1 / one, minimumTeeth: LIMITS.min, maximumTeeth: LIMITS.max, reverted: false, stages: 2, meshes: ['external', 'external'] }).status === 'valid';

const mm = (x: number) => fig(x, 2) + ' mm', rpm = (x: number) => fig(x, 1), signed = (x: number, text: string) => (x < 0 ? `(${text})` : text);
const POSITIVE = ' (anticlockwise positive)';
const EXACT = { abs: 0 } as const; // tooth counts have no tolerance
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const SIGN = 'the size is right but the sign is not. Every pair with outside teeth reverses the direction, and a gear inside a ring does not.';
const UPSIDE = 'the ratios are upside down. In each mesh the teeth of the driver go on top.';
const ADDED = 'the ratios of the meshes were added. The second mesh works on a speed that the first has already changed, so multiply.';

type Shown = ReturnType<typeof show>;
const product = (xs: readonly number[]) => xs.reduce((p, x) => p * x, 1), sum = (xs: readonly number[]) => xs.reduce((p, x) => p + x, 0);
/** The sum of the ratios, with the right sign and with the other one. */
const added = (right: number, size: number): [number, string][] => [[Math.sign(right) * size, ADDED], [-Math.sign(right) * size, ADDED]];
/** Slips for the speed of shaft k + 1 (k meshes after the input). */
function speedAdvice(s: Shown, k: number): Advice {
  const n = s.n[k]!, used = s.r.slice(0, k), slips: [number, string][] = [[-n, SIGN], [s.rpm / product(used), UPSIDE]];
  if (k > 1) {
    const before = s.n[k - 1]!, lastOnly = s.rpm * used.at(-1)!;
    slips.push(...added(n, Math.abs(s.rpm) * sum(used.map(Math.abs))), [before, 'this is the speed of the shaft before. One more mesh follows.']);
    if (Math.abs(lastOnly - before) > 1e-6) slips.push([lastOnly, 'only the last mesh was used, with the speed of shaft 1. Its driver turns with the shaft before it, not with shaft 1.']);
  }
  return wrong('go through the train one mesh at a time. Multiply the speed of the driver by its teeth and divide by the teeth of the driven gear.', ...slips);
}
const valueAdvice = (s: Shown): Advice => wrong('multiply the ratio of every mesh, driver teeth over driven teeth, and count the reversals for the sign.', [-s.e, SIGN], [1 / s.e, UPSIDE], ...added(s.e, sum(s.r.map(Math.abs))));
const speed = (s: Shown, k: number) => num('n' + (k + 1), `Speed of shaft ${k + 1}` + POSITIVE, 'rev/min', s.n[k]!, 1, FINE);
const value = (s: Shown, decimals = 4) => num('e', `Train value, ω${s.n.length}/ω1, with its sign`, '', s.e, decimals, FINE);
const distance = (s: Shown, i: number) => num('a' + (i + 1), `Centre distance of stage ${i + 1}`, 'mm', s.a[i]!, 2, FINE);
const distanceAdvice = (s: Shown, i: number): Advice => {
  const g = s.stages[i]!, less = (g.moduleMm * Math.abs(g.driven - g.driver)) / 2, teeth = g.driver + g.driven;
  const subtracted = 'the radii were subtracted. That is the rule for a gear inside a ring.', count = 'this is the sum of the teeth. Multiply it by the module and halve it.';
  return wrong('add the two pitch radii of this stage. Each pitch radius is half of the module times the teeth.', [2 * s.a[i]!, 'this is twice the answer. The distance is made of pitch radii, not pitch diameters.'],
    ...(less === teeth ? [[less, 'this is the sum of the teeth, or the difference of the pitch radii. The distance is the sum of the pitch radii.'] as const] : [[less, subtracted] as const, [teeth, count] as const]));
};

const w1 = show('W1'), p1 = show('P1'), w2 = show('W2'), p2 = show('P2'), w3 = show('W3'), p3 = show('P3'), w4 = design(DESIGNS.W4), p4 = design(DESIGNS.P4), t7 = design(DESIGNS.T7);
const speedSteps = (s: Shown): string[] => s.stages.map((g, i) => {
  const n = s.n[i]!, why = g.mesh === 'internal' ? 'A gear inside a ring turns the ring the same way' : 'Outside teeth reverse the direction', shared = i === 0 ? '' : g.idler ? 'The idler is the driver now. ' : `Shaft ${i + 1} turns both of its gears together. `;
  return `${shared}${why}: n${i + 2} = ${g.mesh === 'internal' ? '' : '−'}${g.driver} / ${g.driven} × ${signed(n, i === 0 ? fig(n, 0) : rpm(n))} = ${rpm(s.n[i + 1]!)} rev/min.`;
});
const valueStep = (s: Shown): string => {
  const outside = s.stages.filter((g) => g.mesh === 'external').length, minus = outside % 2 === 1, count = ['no', 'one', 'two', 'three'][outside]!;
  return `The train value is the product of the mesh ratios, with ${count} reversal${outside === 1 ? '' : 's'}: ω${s.n.length}/ω1 = ${minus ? '−' : ''}${s.stages.map((g) => `${g.driver} / ${g.driven}`).join(' × ')} = ${ratio(s.e)}.`;
};
const cancelStep = (s: Shown): string => { const first = s.stages[0]!.driver, last = s.stages.at(-1)!.driven; return `The teeth of ${s.stages.length > 2 ? 'both idlers' : 'the idler'} cancel, so the size needs only the end gears: ${first} / ${last} × ${Math.abs(s.rpm)} = ${rpm(Math.abs(s.n.at(-1)!))} rev/min.`; };
const distanceSteps = (s: Shown): string[] => s.stages.map((g, i) => `Stage ${i + 1} is an external pair, so add its pitch radii: a${i + 1} = ${g.moduleMm} × (${g.driver} + ${g.driven}) / 2 = ${mm(s.a[i]!)}.`);
const revertedSteps = (s: Shown): string[] => [...distanceSteps(s), 'The two distances are equal. So shaft 3 can lie in line with shaft 1, and the train can be reverted.', ...speedSteps(s), valueStep(s)];
function designSteps(t: Design, z: FourGears): string[] {
  const [n1, d1] = t.first, [n2, d2] = t.second, p = n1 + d1, q = n2 + d2, total = z[0] + z[1], step = p * q, before = total - step;
  const small = (S: number) => ((S / p) * n1 <= (S / q) * n2 ? [`${S} × ${n1} / ${p}`, (S * n1) / p] : [`${S} × ${n2} / ${q}`, (S * n2) / q]) as [string, number];
  return [
    `One pair can go down to only ${t.min} / ${t.max} = ${ratio(t.min / t.max)}, so two stages share the work: ${n1} / ${d1} × ${n2} / ${d2} = ${ratio(1 / t.one)}.`,
    'With one module, equal centre distances mean equal tooth sums. Call this sum S: z1 + z2 = z3 + z4 = S.',
    `Stage 1 cuts S into ${n1} + ${d1} = ${p} equal parts and stage 2 into ${n2} + ${d2} = ${q}. Both must be whole, so S is a multiple of ${p} × ${q} = ${step}.`,
    `S = ${before} is too small, because one gear would have ${small(before)[0]} = ${small(before)[1]} teeth. S = ${total} works: its smallest gear has ${small(total)[0]} = ${small(total)[1]} teeth.`,
    `Stage 1: z1 = ${total} × ${n1} / ${p} = ${z[0]} and z2 = ${total} × ${d1} / ${p} = ${z[1]}.`,
    `Stage 2: z3 = ${total} × ${n2} / ${q} = ${z[2]} and z4 = ${total} × ${d2} / ${q} = ${z[3]}.`,
    `Check the product: ${z[0]} / ${z[1]} × ${z[2]} / ${z[3]} = ${ratio(1 / t.one)}, as required.`,
  ];
}
const wayOf = (n: number) => `${fig(Math.abs(n), 0)} rev/min ${way(n)}`;
const given = (s: Settings): string[] => [
  ...s.stages.map((g, i) => g.idler ? `Then the ${g.driver}-tooth gear drives ${g.driven} teeth` : `Stage ${i + 1}: ${g.driver} teeth drive ${g.mesh === 'internal' ? `a ring with ${g.driven} teeth, from the inside` : `${g.driven} teeth`}, module ${g.moduleMm} mm`),
  `Shaft 1 turns at ${wayOf(s.rpm)}`,
];
const speedFields = (s: Shown) => s.n.slice(1).map((_, i) => speed(s, i + 1)), speedReplies = (s: Shown) => Object.fromEntries(s.n.slice(1).map((_, i) => ['n' + (i + 2), speedAdvice(s, i + 1)]));
const revertedFields = (s: Shown) => [distance(s, 0), distance(s, 1), speed(s, 2), value(s)], revertedReplies = (s: Shown) => ({ a1: distanceAdvice(s, 0), a2: distanceAdvice(s, 1), n3: speedAdvice(s, 2), e: valueAdvice(s) });
const designFields = (z: FourGears) => [num('S', 'Tooth sum of each stage, S', 'teeth', z[0] + z[1], 0, EXACT), ...z.map((t, i) => num('z' + (i + 1), `z${i + 1}, ${i % 2 ? 'driven' : 'driver'} of stage ${i < 2 ? 1 : 2}`, 'teeth', t, 0, EXACT))];
function designReplies(t: Design, z: FourGears): Readonly<Record<string, Advice>> {
  const S = z[0] + z[1], gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a), p = t.first[0] + t.first[1], q = t.second[0] + t.second[1], step = (p * q) / gcd(p, q), swapped = 'driver and driven are swapped. The train slows the motion down, so in each stage the driver has fewer teeth.';
  const share = 'find S first. Then cut it into equal parts in the ratio of this stage.';
  return {
    S: wrong(`it must be a multiple of ${p} for stage 1 and of ${q} for stage 2, and no gear may have fewer than ${t.min} teeth.`, [S - step, `this sum is a multiple of both numbers of parts, but one gear would have fewer than ${t.min} teeth.`], [S + step, 'this sum works, but a smaller one works too.']),
    ...Object.fromEntries(z.map((_, i) => ['z' + (i + 1), wrong(share, [z[i ^ 1]!, swapped], [z[(i + 2) % 4]!, 'this gear belongs to the other stage. Use the ratio of its own stage.'])])),
  };
}

export const solved: readonly GearProblem[] = [
  { id: 'G05-W1', kind: 'worked', prompt: 'Three gears with outside teeth stand in a row, each on its own shaft. The middle gear is an idler. Find the speeds of shafts 2 and 3.', given: given(CASES.W1), figure: 'simple',
    fields: speedFields(w1), methods: [{ name: 'Solution', steps: [...speedSteps(w1), cancelStep(w1), `Two reversals bring back the first direction, so shaft 3 turns ${way(w1.n[2]!)} like shaft 1.`] }], slip: '', explanation: '' },
  { id: 'G05-P1', kind: 'practice', prompt: 'Four gears with outside teeth stand in a row, each on its own shaft. Find the speeds of shafts 2, 3 and 4.', given: given(CASES.P1),
    fields: speedFields(p1), advice: speedReplies(p1), methods: [{ name: 'Solution', steps: [...speedSteps(p1), cancelStep(p1)] }], hint: 'Write the clockwise input as a negative number. Then change the sign once for every mesh.', slip: '', explanation: 'Three meshes reverse the direction three times, so the last shaft turns the opposite way to the first.' },
  { id: 'G05-W2', kind: 'worked', prompt: 'In this compound train the middle shaft carries two gears. Find the speeds of shafts 2 and 3 and the train value.', given: given(CASES.W2), figure: 'compound',
    fields: [...speedFields(w2), value(w2, 5)], methods: [{ name: 'Solution', steps: [...speedSteps(w2), valueStep(w2)] }], slip: '', explanation: '' },
  { id: 'G05-P2', kind: 'practice', prompt: 'The last gear of this compound train is a ring. Find the speeds of shafts 2 and 3 and the train value.', given: given(CASES.P2),
    fields: [...speedFields(p2), value(p2)], advice: { ...speedReplies(p2), e: valueAdvice(p2) }, methods: [{ name: 'Solution', steps: [...speedSteps(p2), valueStep(p2)] }], hint: 'Only one of the two meshes reverses the direction.', slip: '', explanation: 'The outside pair reverses the direction once. The ring turns the same way as the gear inside it.' },
  { id: 'G05-W3', kind: 'worked', prompt: 'Show that the last shaft of this train can lie in line with the first. Then find the speed of the last shaft and the train value.', given: given(CASES.W3), figure: 'reverted',
    fields: revertedFields(w3), methods: [{ name: 'Solution', steps: revertedSteps(w3) }], slip: '', explanation: '' },
  { id: 'G05-P3', kind: 'practice', prompt: 'The two stages of this train have different modules. Find both centre distances, the speed of shaft 3 and the train value.', given: given(CASES.P3),
    fields: revertedFields(p3), advice: revertedReplies(p3), methods: [{ name: 'Solution', steps: revertedSteps(p3) }], hint: 'Do not compare the tooth sums, because the modules differ. Compare the centre distances.', slip: '', explanation: 'The tooth sums differ, but the centre distances are equal. So the last shaft can lie in line with the first.' },
  { id: 'G05-W4', kind: 'worked', prompt: `Design a reverted train with train value +1/${DESIGNS.W4.one}. Every gear has outside teeth and the same module. Let stage 1 give 3/10 and stage 2 give 1/3, and use the smallest gears allowed.`, given: [`From ${DESIGNS.W4.min} to ${DESIGNS.W4.max} teeth on every gear`],
    fields: designFields(w4.answer), methods: [{ name: 'Solution', steps: [...designSteps(DESIGNS.W4, w4.answer), `Other shares give other answers. A search of all tooth counts finds ${w4.count} trains, and the smallest is ${w4.smallest[0]} to ${w4.smallest[1]}, then ${w4.smallest[2]} to ${w4.smallest[3]}.`] }], slip: '', explanation: '' },
  { id: 'G05-P4', kind: 'practice', prompt: `Design a reverted train with train value +1/${DESIGNS.P4.one}. Every gear has outside teeth and the same module. Let stage 1 give 1/3 and stage 2 give 1/4, and use the smallest gears allowed.`, given: [`From ${DESIGNS.P4.min} to ${DESIGNS.P4.max} teeth on every gear`],
    fields: designFields(p4.answer), advice: designReplies(DESIGNS.P4, p4.answer), methods: [{ name: 'Solution', steps: designSteps(DESIGNS.P4, p4.answer) }], hint: 'Both stages have the same tooth sum. Find the parts of each stage, then the smallest sum that is a multiple of both.', slip: '', explanation: `A search finds ${p4.count} trains with this value. Yours has the smallest gears for these two shares.` },
];

const t1 = show('T1'), t2 = show('T2'), t3a = show('T3a'), t3b = show('T3b'), t4 = show('T4'), t5 = show('T5'), t6 = show('T6'), least = (LIMITS.min / LIMITS.max) ** 2;
const g3 = t3b.stages[0]!, g6 = t6.stages, sum6 = (2 * t6.a[0]!) / g6[1]!.moduleMm;
export const items: readonly GearProblem[] = [
  { id: 'G05-T1', kind: 'item', lo: 'LO1', prompt: 'The middle shaft of a train carries two gears. All teeth are outside. Find the train value and the speed of the last shaft.', given: given(CASES.T1),
    fields: [value(t1), speed(t1, 2)], advice: { e: valueAdvice(t1), n3: speedAdvice(t1, 2) }, slip: '', explanation: `Two reversals give a positive train value, so the last shaft turns ${way(t1.n[2]!)} like the first.` },
  { id: 'G05-T2', kind: 'item', lo: 'LO1', prompt: 'A train has three stages, and each inner shaft carries two gears. The gears of stages 1 and 2 have outside teeth. How fast does the last shaft turn, and which way?', given: given(CASES.T2),
    fields: [num('size', 'Speed of the last shaft, without a sign', 'rev/min', Math.abs(t2.n[3]!), 1, FINE), choice('way', 'The last shaft turns', ['clockwise', 'anticlockwise'], t2.n[3]! > 0 ? 1 : 0)],
    advice: { size: wrong('multiply the input speed by driver teeth over driven teeth, once for each of the three meshes.', [-Math.abs(t2.n[3]!), 'this box is for the size only. Give the direction in the next answer.'], [Math.abs(t2.n[2]!), 'this is the speed of shaft 3. One more mesh follows.'], [Math.abs(t2.rpm / t2.e), UPSIDE], [t2.rpm * sum(t2.r.map(Math.abs)), ADDED]),
      way: ['count the reversals again. A gear inside a ring does not reverse the direction, so only the first two stages count.', ''] }, slip: '', explanation: 'The two outside pairs reverse the direction twice, and the ring does not reverse it.' },
  { id: 'G05-T3', kind: 'item', lo: 'LO2', prompt: `A gear with ${t3a.stages[0]!.driver} teeth drives an idler with ${t3a.stages[0]!.driven} teeth, and the idler drives a gear with ${t3a.stages[1]!.driven} teeth. All teeth are outside. The idler is replaced by one with ${g3.driven} teeth. The first gear still turns at ${wayOf(t3b.rpm)}.`,
    fields: [num('n3', 'Speed of the last gear with the new idler' + POSITIVE, 'rev/min', t3b.n[2]!, 1, FINE), choice('what', 'What changes in the motion?', ['Only the speed of the idler', 'The last gear turns slower', 'The last gear turns the other way', 'Nothing: all three speeds stay the same'], 0)],
    advice: { n3: wrong('the teeth of the idler cancel. Use the first and the last gear, and count two reversals.', [-t3b.n[2]!, SIGN], [t3b.n[1]!, 'this is the speed of the idler, not of the last gear.'], [Math.abs(t3b.n[1]!), 'this is the size of the idler\'s speed. The last gear comes after one more mesh.'], [t3b.rpm / t3b.e, UPSIDE]),
      what: ['', 'a larger idler turns slower, but it passes on the same number of teeth. So the last gear keeps its speed.', 'there is still one idler, so there are still two reversals. Its size has no effect on them.', 'the last gear does keep its speed. But the same number of teeth must now pass on a gear with more teeth.'] }, slip: '', explanation: 'The idler passes on every tooth it receives. Its size changes its own speed only, and the space between the shafts.' },
  { id: 'G05-T4', kind: 'item', lo: 'LO2', prompt: `A gear with ${t4.stages[0]!.driver} teeth must drive a gear with ${t4.stages[1]!.driven} teeth on another shaft, and both must turn the same way. All gears have outside teeth. Only idlers may be added between them.`,
    fields: [num('count', 'Smallest number of idlers needed', '', t4.stages.length - 1, 0, EXACT), num('e', 'Train value with these idlers, with its sign', '', t4.e, 3, FINE)],
    advice: { count: wrong('count the meshes. Each one reverses the direction, and an even number of reversals is needed.', [0, 'two gears with outside teeth in mesh turn opposite ways.'], [2, 'this makes three meshes, so three reversals. The two gears would turn opposite ways again.'], [3, 'this gives the right direction, but fewer idlers do it too.']),
      e: wrong('the idlers cancel, so divide the teeth of the first gear by the teeth of the last.', [-t4.e, 'the size is right but the sign is not. The two gears must turn the same way.'], [1 / t4.e, UPSIDE]) }, slip: '', explanation: 'One idler makes two meshes. Two reversals bring back the first direction, whatever the size of the idler.' },
  { id: 'G05-T5', kind: 'item', lo: 'LO3', prompt: 'The last shaft of a two-stage train must be in line with the first. All teeth are outside. Find the centre distance of each stage and decide whether these gears can do it.', given: given(CASES.T5).slice(0, 2),
    fields: [distance(t5, 0), distance(t5, 1), choice('can', 'Can these gears make a reverted train?', ['Yes', 'No, because the tooth sums differ', 'No, because the modules differ'], 0)],
    advice: { a1: distanceAdvice(t5, 0), a2: distanceAdvice(t5, 1), can: ['', 'the tooth sums do differ. But teeth of different size need different sums to fill the same distance.', 'only two gears that mesh need the same module. The two stages may have different modules.'] }, slip: '', explanation: 'Both stages need the same centre distance, so the last shaft can lie in line with the first. The modules and the tooth sums may differ.' },
  { id: 'G05-T6', kind: 'item', lo: 'LO3', prompt: `All gears of a reverted train have module ${g6[0]!.moduleMm} mm. In stage 1, ${g6[0]!.driver} teeth drive ${g6[0]!.driven} teeth, both outside. In stage 2, a gear with ${g6[1]!.driver} teeth drives a ring from the inside. How many teeth must the ring have?`,
    fields: [distance(t6, 0), num('ring', 'Teeth of the ring', '', g6[1]!.driven, 0, EXACT)],
    advice: { a1: distanceAdvice(t6, 0), ring: wrong('the centre distance of stage 2 is half of the module times the difference of the teeth. Set it equal to that of stage 1.', [sum6 - g6[1]!.driver, 'this makes the tooth sums equal. That rule is for two outside pairs, and here stage 2 has a ring.'], [sum6, 'this is the difference between the ring and its gear. Add the teeth of the gear.'], [sum6 / 2 + g6[1]!.driver, 'the 2 is missing. The centre distance is half of the module times the difference.']) },
    slip: '', explanation: `For a ring the teeth are subtracted: ${g6[1]!.driven} − ${g6[1]!.driver} equals ${g6[0]!.driver} + ${g6[0]!.driven}.` },
  { id: 'G05-T7', kind: 'item', lo: 'LO4', prompt: `Design a reverted train with train value +1/${DESIGNS.T7.one}. Every gear has outside teeth, the same module and at least ${DESIGNS.T7.min} teeth. Stage 1 gives 1/3 and stage 2 gives 1/5. Use the smallest gears that fit.`,
    fields: designFields(t7.answer), advice: designReplies(DESIGNS.T7, t7.answer), slip: '', explanation: 'Both stages have the same tooth sum, and the two shares multiply to the train value.' },
  { id: 'G05-T8', kind: 'item', lo: 'LO4', prompt: `Every gear of a two-stage train has outside teeth and from ${LIMITS.min} to ${LIMITS.max} teeth. The last shaft may be anywhere.`,
    fields: [num('least', 'Smallest train value that two stages can give', '', least, 4, FINE), choice('none', 'Which train value can no such train give?', LIMITS.offered.map((n) => '1/' + n), 3)],
    advice: { least: wrong('use the smallest driver and the largest driven gear in both stages, and multiply.', [LIMITS.min / LIMITS.max, 'this is one stage only. The second stage reduces the speed again.'], [1 / least, UPSIDE], [(2 * LIMITS.min) / LIMITS.max, ADDED]),
      none: ['this one is possible. For example, 15 to 45 in both stages gives it.', 'this one is possible. For example, 15 to 45 and then 15 to 60 gives it.', 'this one is possible. For example, 15 to 60 and then 16 to 60 gives it.', ''] }, slip: '', explanation: `The smallest value is ${LIMITS.min}/${LIMITS.max} in both stages, which is 1/16. A smaller value needs a third stage or wider limits.` },
];
export const ASSESSMENT_NOTE = 'Anticlockwise is positive, with every shaft seen from the same end. Shaft 1 is always the input. Draft questions, faculty review pending.';
