// G01 written problems: three worked examples, three practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { canMesh, selectPair } from './model';
import type { Mesh } from './model';
import { fig, pairOf, rpmOf, way } from './view';
import type { Settings } from './view';

const pair = (moduleMm: number, z1: number, z2: number, mesh: Mesh, rpm: number): Settings => ({ moduleMm, z1, z2, mesh, rpm, phiDeg: 20 });
/** Every pair used in the text, so that the test can check all of them. */
export const PAIRS = {
  W1: pair(4, 18, 45, 'external', 750), P1: pair(5, 20, 32, 'external', -960),
  W2: pair(3, 24, 84, 'internal', 700), P2: pair(2, 18, 90, 'internal', -1000),
  W3: pair(2.5, 30, 50, 'external', 0), P3: pair(3, 50, 20, 'external', 0),
  T1: pair(4, 18, 45, 'external', 0), T2: pair(6, 22, 40, 'external', 0),
  T3: pair(3, 15, 40, 'external', -1200), T4: pair(2, 20, 75, 'internal', 900),
  T5e: pair(2.5, 24, 64, 'external', 0), T5i: pair(2.5, 24, 64, 'internal', 0),
  T7: pair(4, 30, 40, 'external', 0),
} as const;
export type PairId = keyof typeof PAIRS;
/** The numbers of a pair in the units of the page. */
export function show(id: PairId) {
  const s = PAIRS[id], d = pairOf(s);
  return { ...s, d1: 2000 * d.pitchRadius1_m, d2: 2000 * d.pitchRadius2_m, r1: 1000 * d.pitchRadius1_m, a: 1000 * d.centreDistance_m, p: 1000 * d.circularPitch_m, pb: 1000 * d.basePitch_m, e: d.omega2OverOmega1, n2: rpmOf(d.omega2_rad_s), w1: Math.abs((s.rpm * 2 * Math.PI) / 60), v: d.pitchLineSpeed_m_s };
}
/** The design problems: what is asked for. The tooth counts come from the model's search. */
export const DESIGNS = { W3: { moduleMm: 2.5, a: 100, driver: 3, driven: 5 }, P3: { moduleMm: 3, a: 105, driver: 5, driven: 2 }, T7: { moduleMm: 4, a: 140, driver: 3, driven: 4 }, T8: { moduleMm: 5, a: 120, driver: 2, driven: 5 } } as const;
export const design = (id: keyof typeof DESIGNS) => { const t = DESIGNS[id]; return selectPair({ module_m: t.moduleMm / 1000, centreDistance_m: t.a / 1000, targetOmega2OverOmega1Magnitude: t.driver / t.driven, mesh: 'external' }); };
const teeth = (id: 'W3' | 'P3' | 'T7') => { const r = design(id); if (r.status !== 'valid') throw new Error('G01 content: no pair for ' + id); return r.data; };
/** The gears offered in the meshing question. */
export const MATES = { A: { moduleMm: 3, z: 20, phiDeg: 20 }, B: { moduleMm: 3, z: 37, phiDeg: 20 }, C: { moduleMm: 2.5, z: 24, phiDeg: 20 }, D: { moduleMm: 3, z: 20, phiDeg: 14.5 } } as const;
export const mates = (x: 'B' | 'C' | 'D') => canMesh({ moduleA_m: MATES.A.moduleMm / 1000, moduleB_m: MATES[x].moduleMm / 1000, pressureAngleA_rad: (MATES.A.phiDeg * Math.PI) / 180, pressureAngleB_rad: (MATES[x].phiDeg * Math.PI) / 180 });

const mm = (x: number) => fig(x, 2) + ' mm', rpm = (x: number) => fig(x, 1) + ' rev/min', turnsOf = (x: number) => `${fig(Math.abs(x), 0)} rev/min ${way(x)}`;
const SIGN = ' (anticlockwise positive)';
const EXACT = { abs: 0 } as const; // tooth counts have no tolerance
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const HALF = 'this is half of the answer. m × z gives the diameter, not the radius.';
const FLIPPED = 'this is the ratio upside down. The teeth of the driver go on top, because ω2/ω1 is driven over driver.';
const ratioAdvice = (e: number, mesh: Mesh) => wrong('divide the teeth of the driver by the teeth of the driven gear, then choose the sign from the kind of mesh.',
  [-e, mesh === 'external' ? 'the size is right but the sign is not. Think about which way two gears with outside teeth turn.' : 'the size is right but the sign is not. Think about which way a ring turns when a gear inside it drives it.'], [1 / e, FLIPPED], [-1 / e, FLIPPED]);
const speedAdvice = (n1: number, e: number) => wrong('multiply the driver speed, with its sign, by ω2/ω1.', [-n1 * e, 'the size is right but the direction is not. Keep the sign of the driver speed as well as the sign of ω2/ω1.'],
  [n1 / e, 'the driver speed was divided by ω2/ω1. It should be multiplied. The gear with more teeth turns slower.'], [-n1 / e, 'the driver speed was divided by ω2/ω1. It should be multiplied. The gear with more teeth turns slower.'], [n1, 'this is the speed of the driver. Equal rim speeds do not mean equal turning speeds.']);
const distanceAdvice = (m: number, z1: number, z2: number, mesh: Mesh) => wrong('find both pitch radii first. Then think about whether the shafts are on opposite sides of the pitch point or on the same side.',
  [m * (mesh === 'external' ? z1 + z2 : z2 - z1), 'this is twice the answer. The distance is made of pitch radii, not pitch diameters.'],
  [(m * (mesh === 'external' ? z2 - z1 : z1 + z2)) / 2, mesh === 'external' ? 'the radii were subtracted. That is the rule for a gear inside a ring.' : 'the radii were added. That is the rule for two gears with outside teeth.']);

const w1 = show('W1'), p1 = show('P1'), w2 = show('W2'), p2 = show('P2'), w3 = teeth('W3'), p3 = teeth('P3'), W3 = DESIGNS.W3, P3 = DESIGNS.P3, s3 = show('W3'), q3 = show('P3');
const pairSteps = (s: ReturnType<typeof show>): string[] => {
  const ring = s.mesh === 'internal', [big, small] = [ring ? s.z2 : s.z1, ring ? s.z1 : s.z2];
  return [
    `A pitch diameter is the module times the tooth count: d1 = ${s.moduleMm} × ${s.z1} = ${mm(s.d1)} and d2 = ${s.moduleMm} × ${s.z2} = ${mm(s.d2)}.`,
    `${ring ? 'Both shafts are on the same side of the pitch point, so subtract the pitch radii' : 'The pitch point lies between the shafts, so add the pitch radii'}: a = ${s.moduleMm} × (${big} ${ring ? '−' : '+'} ${small}) / 2 = ${mm(s.a)}.`,
    `${ring ? 'A gear inside a ring turns the ring the same way, so the sign is plus' : 'Two gears with outside teeth turn opposite ways, so the sign is minus'}: ω2/ω1 = ${ring ? '' : '−'}${s.z1} / ${s.z2} = ${fig(s.e, 4)}.`,
    `Multiply the driver speed by this ratio: n2 = ${ring ? '' : '−'}${s.z1} / ${s.z2} × ${s.rpm < 0 ? `(${fig(s.rpm, 0)})` : s.rpm} = ${rpm(s.n2)}. The driven gear turns ${way(s.n2)}.`,
  ];
};
const speedSteps = (s: ReturnType<typeof show>): string[] => [
  `Speed in m/s needs the driver speed in rad/s: ω1 = 2π × ${Math.abs(s.rpm)} / 60 = ${fig(s.w1, 3)} rad/s.`,
  `The pitch-line speed is ω1 times the pitch radius in metres: v = ${fig(s.w1, 3)} × ${fig(s.r1 / 1000, 3)} = ${fig(s.v, 2)} m/s.`,
];
const designSteps = (t: { moduleMm: number; a: number; driver: number; driven: number }, z: { z1: number; z2: number }, m: { a: number }): string[] => [
  `The centre distance fixes the sum of the teeth: z1 + z2 = 2 × ${t.a} / ${t.moduleMm} = ${z.z1 + z.z2}.`,
  `The gear with fewer turns has more teeth. So z1 : z2 = ${t.driver} : ${t.driven}, which is ${t.driver} + ${t.driven} = ${t.driver + t.driven} equal parts.`,
  `One part is ${z.z1 + z.z2} / ${t.driver + t.driven} = ${(z.z1 + z.z2) / (t.driver + t.driven)} teeth. This is whole, so a pair exists.`,
  `Then z1 = ${t.driver} × ${(z.z1 + z.z2) / (t.driver + t.driven)} = ${z.z1} and z2 = ${t.driven} × ${(z.z1 + z.z2) / (t.driver + t.driven)} = ${z.z2}.`,
  `Check the distance: a = ${t.moduleMm} × (${z.z1} + ${z.z2}) / 2 = ${mm(m.a)}, as required.`,
];
const given = (s: Settings) => [`Module ${s.moduleMm} mm`, `Driver: ${s.z1} teeth`, s.mesh === 'external' ? `Driven gear: ${s.z2} teeth, external pair` : `Driven ring: ${s.z2} teeth, internal pair`, `Driver speed: ${turnsOf(s.rpm)}`];
const pairFields = (s: ReturnType<typeof show>, withSpeed: boolean) => [num('a', 'Centre distance', 'mm', s.a, 2, FINE), num('ratio', 'ω2/ω1, with its sign', '', s.e, 4, FINE), num('n2', 'Speed of the driven gear' + SIGN, 'rev/min', s.n2, 1, FINE), ...(withSpeed ? [num('v', 'Pitch-line speed', 'm/s', s.v, 2, { tol: 0.01 })] : [])];
const pairAdvice = (s: ReturnType<typeof show>) => ({ a: distanceAdvice(s.moduleMm, s.z1, s.z2, s.mesh), ratio: ratioAdvice(s.e, s.mesh), n2: speedAdvice(s.rpm, s.e),
  v: wrong('use ω1 in rad/s and the pitch radius of the driver in metres.', [2 * s.v, 'this is twice the answer. Use the pitch radius, not the pitch diameter.'], [(Math.abs(s.rpm) * s.r1) / 1000, 'the speed was left in rev/min. Change it to rad/s first.'], [s.v * 1000, 'the radius was left in millimetres. Change it to metres.']) });
const sumAdvice = (t: { moduleMm: number; a: number }): readonly [number, string] => [t.a / t.moduleMm, 'the 2 is missing. The centre distance is half of m × (z1 + z2).'];
const teethAdvice = (z: { z1: number; z2: number }): Readonly<Record<string, Advice>> => {
  const swapped = 'the two gears are swapped. The gear with more teeth makes fewer turns.', half = 'the sum of the teeth is half of what it should be. The centre distance is half of m × (z1 + z2).';
  const otherwise = 'first find z1 + z2 from the centre distance. Then share it in the ratio of the tooth counts.';
  return { z1: wrong(otherwise, [z.z2, swapped], [z.z1 / 2, half], [z.z2 / 2, half]), z2: wrong(otherwise, [z.z1, swapped], [z.z2 / 2, half], [z.z1 / 2, half]) };
};
const teethFields = (z: { z1: number; z2: number }) => [num('z1', 'Teeth on the driver', '', z.z1, 0, EXACT), num('z2', 'Teeth on the driven gear', '', z.z2, 0, EXACT)];

export const solved: readonly GearProblem[] = [
  { id: 'G01-W1', kind: 'worked', prompt: 'A small gear on a motor shaft drives a larger gear. Find the sizes, the centre distance, the driven speed and the pitch-line speed.', given: given(PAIRS.W1), figure: 'external',
    fields: [num('d1', 'Pitch diameter of the driver', 'mm', w1.d1, 2), num('d2', 'Pitch diameter of the driven gear', 'mm', w1.d2, 2), ...pairFields(w1, true)], methods: [{ name: 'Solution', steps: [...pairSteps(w1), ...speedSteps(w1)] }], slip: '', explanation: '' },
  { id: 'G01-P1', kind: 'practice', prompt: 'Two gears with outside teeth are in mesh. Find the centre distance, ω2/ω1, the driven speed and the pitch-line speed.', given: given(PAIRS.P1),
    fields: pairFields(p1, true), advice: pairAdvice(p1), methods: [{ name: 'Solution', steps: [...pairSteps(p1), ...speedSteps(p1)] }],
    hint: 'Add the pitch radii. Write the clockwise driver speed as a negative number before you multiply.', slip: '', explanation: `The driver turns clockwise, so the driven gear turns ${way(p1.n2)}.` },
  { id: 'G01-W2', kind: 'worked', prompt: 'A small gear turns inside a ring gear and drives it. Find the sizes, the centre distance and the driven speed.', given: given(PAIRS.W2), figure: 'internal',
    fields: [num('d1', 'Pitch diameter of the driver', 'mm', w2.d1, 2), num('d2', 'Pitch diameter of the ring', 'mm', w2.d2, 2), ...pairFields(w2, false)], methods: [{ name: 'Solution', steps: pairSteps(w2) }], slip: '', explanation: '' },
  { id: 'G01-P2', kind: 'practice', prompt: 'A small gear drives a ring from the inside. Find the centre distance, ω2/ω1 and the speed of the ring.', given: given(PAIRS.P2),
    fields: pairFields(p2, false), advice: pairAdvice(p2), methods: [{ name: 'Solution', steps: pairSteps(p2) }],
    hint: 'Both shafts are on the same side of the pitch point. The ring turns the same way as the gear inside it.', slip: '', explanation: `The ring turns ${way(p2.n2)}, the same way as the driver.` },
  { id: 'G01-W3', kind: 'worked', prompt: `Choose the tooth counts of an external pair. The driven gear must turn ${W3.driver} revolutions for every ${W3.driven} of the driver.`, given: [`Module ${W3.moduleMm} mm`, `Centre distance ${W3.a} mm`],
    fields: teethFields(w3), methods: [{ name: 'Solution', steps: designSteps(W3, w3, s3) }], slip: '', explanation: '' },
  { id: 'G01-P3', kind: 'practice', prompt: `Choose the tooth counts of an external pair. The driven gear must turn ${P3.driver} revolutions for every ${P3.driven} of the driver.`, given: [`Module ${P3.moduleMm} mm`, `Centre distance ${P3.a} mm`],
    fields: teethFields(p3), advice: teethAdvice(p3), methods: [{ name: 'Solution', steps: designSteps(P3, p3, q3) }],
    hint: 'Find z1 + z2 from the centre distance. The driven gear turns faster here, so it has fewer teeth.', slip: '', explanation: `The sum is ${p3.z1 + p3.z2} teeth. The driver is the larger gear, so this pair speeds the motion up.` },
];

const NAMES = ['Tip circle', 'Pitch circle', 'Base circle', 'Root circle'] as const;
/** Radii of the four circles of the drawing in question 1, from the centre outward. Letters are given in another order on purpose. */
export const LETTERS = { A: 'Pitch circle', B: 'Root circle', C: 'Tip circle', D: 'Base circle' } as const;
const picked = ['the tip circle runs along the tops of the teeth. This circle does not.', 'the pitch circle cuts the teeth where a tooth and a space are equally wide. This circle does not.', 'the base circle is where the curved side of the tooth starts. This circle is not there.', 'the root circle runs along the bottoms of the spaces. This circle does not.'];
const t2 = show('T2'), t3 = show('T3'), t4 = show('T4'), t5e = show('T5e'), t5i = show('T5i'), t7 = teeth('T7'), T7 = DESIGNS.T7, T8 = DESIGNS.T8, sum8 = (2 * T8.a) / T8.moduleMm;
const pbOf = (x: 'B' | 'D') => { const r = mates(x).data!; return 1000 * (x === 'B' ? r.basePitchA_m! : r.basePitchB_m!); };
const label = (x: 'B' | 'C' | 'D') => `Gear ${x}: module ${MATES[x].moduleMm} mm, ${MATES[x].z} teeth, pressure angle ${MATES[x].phiDeg}°`;
const T8_OPTIONS = [[12, 36], [14, 35], [14, 34]] as const;

export const items: readonly GearProblem[] = [
  { id: 'G01-T1', kind: 'item', lo: 'LO1', prompt: `The drawing shows a few teeth of a gear with ${PAIRS.T1.z1} teeth, module ${PAIRS.T1.moduleMm} mm and pressure angle 20°. Four circles carry the letters A to D. Name each circle.`, figure: 'letters',
    fields: (['A', 'B', 'C', 'D'] as const).map((l) => choice(l, `Circle ${l}`, NAMES, NAMES.indexOf(LETTERS[l]))), advice: { A: picked, B: picked, C: picked, D: picked }, slip: '', explanation: 'From the centre outward they are the root, base, pitch and tip circles.' },
  { id: 'G01-T2', kind: 'item', lo: 'LO1', prompt: `A gear has ${PAIRS.T2.z1} teeth, module ${PAIRS.T2.moduleMm} mm and pressure angle 20°. Find these three sizes.`,
    fields: [num('d', 'Pitch diameter', 'mm', t2.d1, 2, FINE), num('p', 'Circular pitch', 'mm', t2.p, 2, FINE), num('pb', 'Base pitch', 'mm', t2.pb, 2, FINE)],
    advice: { d: wrong('multiply the module by the number of teeth.', [t2.d1 / 2, HALF], [t2.d1 + 2 * t2.moduleMm, 'this is the tip diameter. It is larger by one module on each side.']),
      p: wrong('it is the length of one tooth and one space along the pitch circle.', [t2.p / 2, 'this is one tooth only. The pitch covers one tooth and one space.'], [t2.moduleMm, 'this is the module. The circular pitch is π times larger.'], [t2.pb, 'this is the base pitch. The circular pitch is measured on the pitch circle.']),
      pb: wrong('it is the circular pitch times the cosine of the pressure angle.', [t2.p, 'this is the circular pitch. On the smaller base circle the teeth are closer together.'], [t2.p * Math.sin((20 * Math.PI) / 180), 'the sine was used. The base radius is the pitch radius times the cosine.'], [t2.p / Math.cos((20 * Math.PI) / 180), 'this is larger than the circular pitch. The base circle is smaller than the pitch circle, so multiply by the cosine.']) },
    slip: '', explanation: `d = m z, p = π m, and the base pitch is p cos 20°.` },
  { id: 'G01-T3', kind: 'item', lo: 'LO2', prompt: 'Two gears with outside teeth are in mesh. Find ω2/ω1 and the speed of the driven gear.', given: given(PAIRS.T3),
    fields: [num('ratio', 'ω2/ω1, with its sign', '', t3.e, 3, FINE), num('n2', 'Speed of the driven gear' + SIGN, 'rev/min', t3.n2, 1, FINE)], advice: { ratio: ratioAdvice(t3.e, 'external'), n2: speedAdvice(t3.rpm, t3.e) }, slip: '', explanation: `The driver turns clockwise, so the driven gear turns ${way(t3.n2)} and its speed is positive.` },
  { id: 'G01-T4', kind: 'item', lo: 'LO2', prompt: 'A small gear drives a ring gear from the inside. How fast does the ring turn, and which way?', given: given(PAIRS.T4),
    fields: [num('speed', 'Speed of the ring, without a sign', 'rev/min', Math.abs(t4.n2), 1, FINE), choice('way', 'The ring turns', ['clockwise', 'anticlockwise'], 1)],
    advice: { speed: wrong('multiply the driver speed by the teeth of the driver, and divide by the teeth of the ring.', [-Math.abs(t4.n2), 'this box is for the size only. Give the direction in the next answer.'], [Math.abs(t4.rpm / t4.e), 'the tooth counts are the wrong way up. The ring has more teeth, so it turns slower.'], [Math.abs(t4.rpm), 'this is the speed of the driver.']),
      way: ['two gears turn opposite ways only when both have outside teeth. Here one works inside the other.', ''] }, slip: '', explanation: 'A gear inside a ring turns the ring the same way as itself.' },
  { id: 'G01-T5', kind: 'item', lo: 'LO3', prompt: `A gear with ${t5e.z1} teeth and module ${t5e.moduleMm} mm can work in two machines. In the first it meshes with a ${t5e.z2}-tooth external gear. In the second it runs inside a ring with ${t5i.z2} teeth. Find both centre distances.`,
    fields: [num('ae', 'Centre distance with the external gear', 'mm', t5e.a, 2, FINE), num('ai', 'Centre distance with the ring', 'mm', t5i.a, 2, FINE)], advice: { ae: distanceAdvice(t5e.moduleMm, t5e.z1, t5e.z2, 'external'), ai: distanceAdvice(t5i.moduleMm, t5i.z1, t5i.z2, 'internal') }, slip: '', explanation: 'The pitch radii are added for the external gear and subtracted for the ring.' },
  { id: 'G01-T6', kind: 'item', lo: 'LO3', prompt: `Gear A has module ${MATES.A.moduleMm} mm, ${MATES.A.z} teeth and pressure angle ${MATES.A.phiDeg}°. Which of these gears can mesh with it?`,
    fields: [choice('mate', 'The gear that can mesh with A', [label('B'), label('C'), label('D'), 'All three of them'], 0), num('pbA', 'Base pitch of gear A', 'mm', pbOf('B'), 2, { abs: 0.02 }), num('pbD', 'Base pitch of gear D', 'mm', pbOf('D'), 2, { abs: 0.02 })],
    advice: { mate: ['', 'this gear has the same pitch diameter as A, but its teeth are smaller. Equal size is not enough.', 'this gear has the same number of teeth as A, but the sides of its teeth slope differently. Compare the base pitches.', 'gears do not mesh just because they both have teeth. The teeth must be spaced alike.'],
      pbA: wrong('it is π times the module, times the cosine of the pressure angle.', [Math.PI * MATES.A.moduleMm, 'this is the circular pitch. Multiply it by the cosine of the pressure angle.']), pbD: wrong('it is π times the module, times the cosine of the pressure angle of gear D.', [Math.PI * MATES.D.moduleMm, 'this is the circular pitch. Multiply it by the cosine of the pressure angle.'], [pbOf('B'), 'this uses the pressure angle of gear A.']) },
    slip: '', explanation: 'Gears A and B have the same module and the same pressure angle, so their base pitches are equal. The number of teeth may differ.' },
  { id: 'G01-T7', kind: 'item', lo: 'LO4', prompt: `Choose the tooth counts of an external pair with module ${T7.moduleMm} mm and centre distance ${T7.a} mm. The driven gear must turn ${T7.driver} revolutions for every ${T7.driven} of the driver.`,
    fields: teethFields(t7), advice: teethAdvice(t7), slip: '', explanation: `The sum is ${t7.z1 + t7.z2} teeth, shared in the ratio ${T7.driver} to ${T7.driven}. The slower gear has more teeth.` },
  { id: 'G01-T8', kind: 'item', lo: 'LO4', prompt: `An external pair must have module ${T8.moduleMm} mm and centre distance ${T8.a} mm. The driven gear must turn ${T8.driver} revolutions for every ${T8.driven} of the driver. Which tooth counts do both, if any?`,
    fields: [num('sum', 'The sum z1 + z2 that the centre distance needs', 'teeth', sum8, 0, EXACT), choice('pick', 'Driver and driven teeth', [...T8_OPTIONS.map(([a, b]) => `${a} and ${b}`), 'No pair of whole tooth counts does both'], 3)],
    advice: { sum: wrong('the centre distance is half of m × (z1 + z2). Solve this for the sum.', sumAdvice(T8)),
      pick: [`this pair has the right centre distance, but its ratio is ${T8_OPTIONS[0][0]} to ${T8_OPTIONS[0][1]}. Compare that with the ratio asked for.`, 'this pair has the right ratio, but its teeth do not add up to the sum you need.', `this pair has the right centre distance, but its ratio is only close to ${T8.driver} to ${T8.driven}. Tooth counts give exact ratios.`, ''] },
    slip: '', explanation: `The ratio needs ${T8.driver + T8.driven} equal parts, and ${sum8} teeth cannot be shared into ${T8.driver + T8.driven} whole parts.` },
];
export const ASSESSMENT_NOTE = 'Anticlockwise is positive. Gear 1 is always the driver. Draft questions, faculty review pending.';
