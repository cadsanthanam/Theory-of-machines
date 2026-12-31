// D09 written problems: four worked examples, four practice problems and six questions, two for each objective.
// The wording is the audited lesson manuscript (draft/content.md). Each case states its givens once; every answer marked and every result
// stated is a value of model.ts for them. The factors printed inside a line of working (a cosine, a length in metres, 1 - c) are formed
// here from the givens. tests/content.test.ts compares every printed number with draft/fixtures.json, which the independent Python
// reference writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { exactFormulaParts } from './model';
import type { Params, RunData } from './model';
import { at, degrees, fig, mm, numberOf, radians, rowOfCylinders, sig, solved, speedOf, terms, trimmed } from './view';

// ---- The givens ----------------------------------------------------------------------------------------------------------------------

/** A case as the text states it: kilograms, millimetres, rev/min and degrees. `share` and `rcMm` are a counterweight's. */
export interface Given {
  readonly kg: number;
  readonly rMm: number;
  readonly lMm: number;
  readonly rpm: number;
  readonly deg?: number;
  readonly share?: number;
  readonly rcMm?: number;
  /** Several cylinders in a row: their crank angles and spacing, and a second arrangement of the same cranks. */
  readonly cranks?: readonly number[];
  readonly pitchMm?: number;
  readonly other?: readonly number[];
}
export const CASES = {
  P001: { kg: 2.4, rMm: 60, lMm: 240, rpm: 600, share: 2 / 3, rcMm: 80, deg: 30 },
  P002: { kg: 1.6, rMm: 50, lMm: 200, rpm: 1500, share: 0.6, rcMm: 80, deg: 45 },
  P003: { kg: 1.5, rMm: 50, lMm: 200, rpm: 1200, cranks: [0, 90], pitchMm: 120 },
  P004: { kg: 1, rMm: 40, lMm: 160, rpm: 2000, cranks: [0, 120, 240], pitchMm: 150 },
  P005: { kg: 1.8, rMm: 50, lMm: 225, rpm: 900, deg: 45 },
  P006: { kg: 2, rMm: 45, lMm: 180, rpm: 1200, share: 0.5, rcMm: 60, deg: 120 },
  P007: { kg: 1.2, rMm: 45, lMm: 160, rpm: 3000, cranks: [0, 180, 180, 0], pitchMm: 110, other: [0, 180, 0, 180] },
  P008: { kg: 1, rMm: 40, lMm: 150, rpm: 1800, cranks: [0, 90, 270, 180], pitchMm: 100 },
  P101: { kg: 1.5, rMm: 55, lMm: 220, rpm: 1000, deg: 60 },
  P102: { kg: 1, rMm: 40, lMm: 120, rpm: 1500, deg: 90 },
  P103: { kg: 3, rMm: 60, lMm: 300, rpm: 600, share: 0.75, deg: 60 },
  P104: { kg: 2, rMm: 50, lMm: 200, rpm: 1200, rcMm: 75 },
  P105: { kg: 1, rMm: 45, lMm: 150, rpm: 2400, cranks: [0, 180, 0, 180], pitchMm: 90, other: [0, 180, 180, 0] },
  P106: { kg: 1.2, rMm: 40, lMm: 140, rpm: 3000, cranks: [0, 120], pitchMm: 100 },
} as const;
/** The model's case for the givens. `cranksDeg` picks the arrangement of an engine. */
export function paramsOf(c: Given, cranksDeg: readonly number[] | undefined = c.cranks): Params {
  return {
    crankRadiusM: c.rMm / 1000,
    rodLengthM: c.lMm / 1000,
    reciprocatingMassKg: c.kg,
    crankSpeedRadS: speedOf(c.rpm),
    cylinders: cranksDeg ? rowOfCylinders(cranksDeg, c.pitchMm! / 1000) : [{ crankAngleRad: 0 }],
    ...(c.share === undefined ? {} : { counterweight: { share: c.share, ...(c.rcMm === undefined ? {} : { radiusM: c.rcMm / 1000 }) } }),
  };
}

// ---- What the model gives for them ---------------------------------------------------------------------------------------------------

/** One cylinder solved, with its forces at the crank angle of the case. */
function single(c: Given) {
  const p = paramsOf(c), d = solved(p), theta = radians(c.deg ?? 0), q = at(p, theta), cylinder = q.cylinders[0]!;
  return { p, d, q, cylinder, P: d.primaryAmplitude, S: d.secondaryAmplitude, n: d.rodToCrankRatio, parts: exactFormulaParts(d.rodToCrankRatio, theta) };
}
/** An engine solved, with the arrows of both orders and their sums. */
function row(c: Given, cranksDeg?: readonly number[]) {
  const p = paramsOf(c, cranksDeg), d = solved(p);
  return { p, d, P: d.primaryAmplitude, S: d.secondaryAmplitude, one: terms(p, '1'), two: terms(p, '2') };
}

const c1 = CASES.P001, s1 = single(c1), left1 = s1.q.counterweightLeft!, weight1 = s1.d.counterweight!;
const c2 = CASES.P002, s2 = single(c2), left2 = s2.q.counterweightLeft!;
const bare2 = solved(paramsOf({ ...c2, share: 0 })), half2 = solved(paramsOf({ ...c2, share: 0.5 }));
const c3 = CASES.P003, s3 = row(c3);
const c4 = CASES.P004, s4 = row(c4);
const c5 = CASES.P005, s5 = single(c5);
const c6 = CASES.P006, s6 = single(c6), left6 = s6.q.counterweightLeft!;
const c7 = CASES.P007, s7a = row(c7), s7b = row(c7, c7.other);
const c8 = CASES.P008, s8 = row(c8);
const c101 = CASES.P101, s101 = single(c101);
const c102 = CASES.P102, s102 = single(c102);
const c103 = CASES.P103, s103 = single(c103), left103 = s103.q.counterweightLeft!;
/** The best share is the model's answer, and the case of question 4 is then solved with it. */
const c104 = CASES.P104, best104 = single({ ...c104, share: 0 }).d.bestShare!, s104 = single({ ...c104, share: best104 });
const c105 = CASES.P105, s105a = row(c105), s105b = row(c105, c105.other);
const c106 = CASES.P106, s106 = row(c106);

// ---- Zeros -----------------------------------------------------------------------------------------------------------------------------

/** A value the model calls balanced is asked for and printed as a plain zero, not as the rounding left over from the arrows. */
function amplitudesOf(d: RunData) {
  return {
    force1: d.primaryForceBalanced ? 0 : d.primaryForce, couple1: d.primaryCoupleBalanced ? 0 : d.primaryCouple,
    force2: d.secondaryForceBalanced ? 0 : d.secondaryForce, couple2: d.secondaryCoupleBalanced ? 0 : d.secondaryCouple,
  };
}
/** A force that is zero at its angle (the secondary at 45°) reads as a plain zero too: `scale` is the size it is rounding against. */
const noiseless = (value: number, scale: number): number => (Math.abs(value) < 1e-9 * scale ? 0 : value);
/** Which of the four amplitudes is balanced in `now` and not in `before`, as the index of REMOVES. */
function removedBy(before: RunData, now: RunData): number {
  const flags = (d: RunData) => [d.primaryForceBalanced, d.primaryCoupleBalanced, d.secondaryForceBalanced, d.secondaryCoupleBalanced];
  return flags(now).findIndex((balanced, i) => balanced && !flags(before)[i]);
}

// The slips of the practice problems and questions.
/** rev/min put in as rad/s: every force goes with the square of the speed. */
const speedSlip = (c: Given): number => (c.rpm / speedOf(c.rpm)) ** 2;
/** r put in as millimetres: m r ω² comes out 1000 times too big. */
const MM_SLIP = 1000;

// ---- Words from the numbers ------------------------------------------------------------------------------------------------------------

const massText = (kg: number): string => `${Math.abs(kg * 10 - Math.round(kg * 10)) < 1e-9 ? fig(kg, 1) : String(kg)} kg`;
const listed = (parts: readonly string[]): string => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);
const commas = (values: readonly number[], show: (v: number) => string = (v) => trimmed(v)): string => values.map(show).join(', ');
const signed = (v: number, decimals: number): string => (v > 0 ? '+' : '') + fig(v, decimals);
const degList = (values: readonly number[]): string => values.map((v) => `${v}°`).join(', ');
/** ω in rad/s, to five figures; a line that would not repeat from five prints more. */
const omega = (c: Given, figures = 5): string => sig(speedOf(c.rpm), figures);
const metres = (lengthMm: number): string => fig(lengthMm / 1000, 3);
/** The arms of an engine, "−150, −50, +50 and +150 mm". */
const armsText = (c: Given): string => `${listed(terms(paramsOf(c), '1').map((t) => signed(t.zMm, 0)))} mm`;
const zCos = (arrows: readonly { zCos: number }[]): string => commas(arrows.map((t) => t.zCos), (v) => trimmed(v, 1));
const zSin = (arrows: readonly { zSin: number }[]): string => commas(arrows.map((t) => t.zSin), (v) => trimmed(v, 1));
const phasorDeg = (angle: unknown, decimals = 0): string => `${fig(degrees(numberOf(angle)), decimals)}°`;

// ---- Fields, tolerances and feedback ---------------------------------------------------------------------------------------------------

/** The answer rule of SSOT 3.6: within atol plus 0.5 % of the answer (0.1 % for the two forces of practice 1 that lie close). */
const RTOL = 0.005;
const CLOSE_RTOL = 0.001;
const ATOL = { newtons: 0.05, newtonMetres: 0.05, kg: 0.0005, share: 0.005, percent: 0.05 } as const;
const field = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number, rtol = RTOL): NumberField =>
  num(id, label, unit, expected, decimals, { abs: atol + rtol * Math.abs(expected) });
/** Three figures, and whole newtons from 100 up, as the manuscript prints its answers. */
const places = (v: number): number => (Math.abs(v) >= 100 || v === 0 ? 0 : 1);
const force = (id: string, label: string, newtons: number, decimals = places(newtons), rtol = RTOL): NumberField => field(id, label, 'N', newtons, decimals, ATOL.newtons, rtol);
const couple = (id: string, label: string, newtonMetres: number, decimals = places(newtonMetres)): NumberField => field(id, label, 'N·m', newtonMetres, decimals, ATOL.newtonMetres);
const mass = (id: string, label: string, kg: number): NumberField => field(id, label, 'kg', kg, kg < 1 ? 3 : 2, ATOL.kg);

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const AMPLITUDE_NAMES = ['Once-a-turn force', 'Once-a-turn couple', 'Twice-a-turn force', 'Twice-a-turn couple'] as const;
const REMOVES = ['the once-a-turn force', 'the once-a-turn couple', 'the twice-a-turn force', 'the twice-a-turn couple'] as const;
/** One reply for each wrong option of "which does the change remove"; the right one has none. */
const REMOVES_REPLIES: readonly string[] = [
  'Work out that force for both arrangements before you choose: add the arrows at the crank angles.',
  '',
  'Work out that force for both arrangements before you choose: draw each arrow at twice its crank angle.',
  'Work out that couple for both arrangements before you choose: multiply each arrow at twice the crank angle by its arm.',
];
const ARM_HELP = 'Measure z from the middle of the engine and keep the minus signs.';
const TWICE_HELP = 'Twice 180° is 360°: all four twice-a-turn arrows point the same way.';
const ADD_ARROWS = 'Add the four arrows at the crank angles, head to tail.';
const PRODUCT_HELP = 'The forces cancel, but multiply each arrow by its arm before you add.';

export const TITLES: Readonly<Record<string, string>> = {
  'D09-P001': 'One cylinder with a counterweight', 'D09-P002': 'How much counterweight?', 'D09-P003': 'Two cylinders, cranks at right angles',
  'D09-P004': 'Three cylinders: forces cancel, couples do not', 'D09-P005': 'One cylinder at 45°', 'D09-P006': 'Half a counterweight',
  'D09-P007': 'Four cylinders in line', 'D09-P008': 'Which amplitudes are zero?', 'D09-P101': 'Primary and secondary', 'D09-P102': 'Exact or short form?',
  'D09-P103': 'A counterweight at 60°', 'D09-P104': 'The best share', 'D09-P105': 'Rearranging four cranks', 'D09-P106': 'Two cylinders, 120° apart',
};
/** Shown under a problem only if the page can open that case in the Experiment; in a practice problem, after a correct answer or the solution. */
export const TRY_IN_LAB: Readonly<Record<string, string>> = {
  'D09-P001': `Open this case in the Experiment: the engine, the counterweight and ${c1.rpm} rev/min are loaded, with their own printed scale.`,
  'D09-P007': 'After a correct answer, or after you show the solution, you can open this case in the Experiment.',
};
/** The exact cases those links open. */
export const LAB_CASES: Readonly<Record<string, Params>> = { 'D09-P001': paramsOf(c1), 'D09-P007': paramsOf(c7) };

/** Hints in order of help. A practice problem shows them on request; a question keeps them behind its hint control. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D09-P005': ['n = l ÷ r; P = m r ω² with ω in rad/s.', `cos(2 × ${c5.deg}°) = cos ${2 * c5.deg}° = 0. For the ends of the stroke the force is P + S and −P + S.`],
  'D09-P006': [`m_c r_c = c m r; then divide by ${c6.rcMm} mm.`, 'Along: (1 − c) P cos θ. Across: −c P sin θ.'],
  'D09-P007': [`The arms are z = ${armsText(c7)}.`, 'Twice every crank angle is 0° or 360°.'],
  'D09-P008': [`The arms are z = ${armsText(c8)}.`, `Twice the angles: ${listed(c8.cranks.map((a) => `${2 * a}°`)).replace('540°', '540° (the same as 180°)').replace('360°', '360° (the same as 0°)')}.`],
  'D09-P101': [`ω = ${omega(c101)} rad/s; n = ${trimmed(s101.n)}.`, `The secondary uses cos ${2 * c101.deg}°.`],
  'D09-P102': [`At ${c102.deg}° the primary is zero, so the short form is −S.`, 'The exact force is F = P [ cos θ + (n² cos 2θ + sin⁴θ) ÷ (n² − sin²θ)^1.5 ].'],
  'D09-P103': [`P = ${sig(s103.P, 4)} N.`, 'Across: −c P sin θ. Largest: the larger of (1 − c) P and c P.'],
  'D09-P104': ['The largest left is the larger of (1 − c) P and c P.', 'm_c r_c = c m r.'],
  'D09-P105': [`The arms are z = ${armsText(c105)}.`, 'Twice every crank angle is 0° or 360°.'],
  'D09-P106': [`The two unit arrows add to one arrow of length ${trimmed(s106.d.forcePhasor['1'].size)}, at ${phasorDeg(s106.d.forcePhasor['1'].angleRad)}.`, `The arms are z = ${armsText(c106)}.`],
};
const hintOf = (id: string): string => HINTS[id]!.join(' ');

// ---- Worked problems -------------------------------------------------------------------------------------------------------------------

const stops1 = s1.d.stopForces;
export const worked: readonly GearProblem[] = [
  {
    id: 'D09-P001', kind: 'worked', figure: 'p001SideView', slip: 'Once a turn first, then the exact force, then what the counterweight leaves.',
    prompt: `One cylinder: crank ${c1.rMm} mm, rod ${c1.lMm} mm, piston mass ${massText(c1.kg)}, ${c1.rpm} rev/min. A counterweight at ${c1.rcMm} mm carries ⅔ of m r. Crank angle ${c1.deg}°. Find the primary, secondary and exact forces at ${c1.deg}°, the counterweight mass, and the once-a-turn force left along and across the stroke.`,
    fields: [
      force('primary', `Primary force at ${c1.deg}°`, s1.cylinder.primary), force('secondary', `Secondary force at ${c1.deg}°`, s1.cylinder.secondary),
      force('short', `Short form at ${c1.deg}°`, s1.cylinder.shortForm), force('exact', `Exact force at ${c1.deg}°`, s1.cylinder.exactForce),
      mass('mass', 'Counterweight mass', weight1.massKg!),
      force('along', `Once a turn, left along the stroke at ${c1.deg}°`, left1.alongPrimary), force('across', `Once a turn, left across the stroke at ${c1.deg}° (positive upward)`, left1.across),
    ],
    methods: [{ name: 'Forces, then the counterweight', steps: [
      'Principle. P = m r ω², S = P ÷ n. The counterweight takes c P cos θ away along the stroke and adds −c P sin θ across it.',
      `n = ${c1.lMm} ÷ ${c1.rMm} = ${trimmed(s1.n)}. ω = ${c1.rpm} × π ÷ 30 = ${omega(c1)} rad/s. P = ${c1.kg} × ${metres(c1.rMm)} × ${omega(c1)}² = ${sig(s1.P, 5)} N. S = ${sig(s1.P, 5)} ÷ ${trimmed(s1.n)} = ${sig(s1.S, 5)} N.`,
      `At ${c1.deg}°: primary ${sig(s1.P, 5)} × cos ${c1.deg}° = ${sig(s1.cylinder.primary, 5)} N; secondary ${sig(s1.S, 6)} × cos ${2 * c1.deg}° = ${sig(s1.cylinder.secondary, 5)} N. Short form ${sig(s1.cylinder.primary, 5)} + ${sig(s1.cylinder.secondary, 5)} = ${sig(s1.cylinder.shortForm, 5)} N, away from the shaft.`,
      `Exact force: n² cos ${2 * c1.deg}° + sin⁴${c1.deg}° = ${sig(s1.parts.a, 4)}; (n² − sin²${c1.deg}°)^1.5 = ${sig(s1.parts.b, 4)}; their ratio is ${sig(s1.parts.a / s1.parts.b, 3)}. So F = ${sig(s1.P, 5)} × (cos ${c1.deg}° + ${sig(s1.parts.a / s1.parts.b, 3)}) = ${sig(s1.cylinder.exactForce, 4)} N. The short form is ${fig(numberOf(s1.cylinder.shortFormMiss.percentOfExact), 2)} % low here. At the two ends of the stroke the exact force is ${signed(stops1.extendedN, 1)} N and ${signed(stops1.foldedN, 1)} N.`,
      `m_c r_c = ⅔ × ${c1.kg} kg × ${c1.rMm} mm = ${sig(weight1.massRadiusKgM * 1000, 2)} kg·mm. At ${c1.rcMm} mm: m_c = ${sig(weight1.massRadiusKgM * 1000, 2)} ÷ ${c1.rcMm} = ${fig(weight1.massKg!, 2)} kg.`,
      `Once-a-turn force left at ${c1.deg}°: along (1 − ⅔) × ${sig(s1.cylinder.primary, 5)} = ${sig(left1.alongPrimary, 5)} N; across −⅔ × ${sig(s1.P, 5)} × sin ${c1.deg}° = ${fig(left1.across, 2)} N, that is, downward. Together ${sig(left1.primarySize, 4)} N.`,
      `Over a whole turn the once-a-turn force left is at most ${fig(s1.d.primaryLeftLargest!.along, 1)} N along and ${fig(s1.d.primaryLeftLargest!.across, 1)} N across, so ${fig(s1.d.primaryLeftLargest!.any, 1)} N in any direction. With every part included, the largest force left in any direction is ${sig(s1.d.exactLeftLargest!.any.value, 4)} N, when the crank is at ${phasorDeg(s1.d.exactLeftLargest!.any.angleRad, 1)}. The secondary, ${sig(s1.S, 4)} N, is untouched.`,
      `Answer. Primary ${sig(s1.cylinder.primary)} N, secondary ${sig(s1.cylinder.secondary)} N, short form ${sig(s1.cylinder.shortForm)} N, exact ${sig(s1.cylinder.exactForce)} N; counterweight ${fig(weight1.massKg!, 2)} kg; once-a-turn force left at ${c1.deg}°: ${sig(left1.alongPrimary)} N along and ${sig(-left1.across)} N across, downward.`,
      'What it means. Two thirds of a counterweight moves most of the once-a-turn shake across the stroke.',
    ] }],
    explanation: '',
  },
  {
    id: 'D09-P002', kind: 'worked', figure: 'p002Curves', slip: 'Left along (1 − c) P cos θ, across −c P sin θ.',
    prompt: `One cylinder: crank ${c2.rMm} mm, rod ${c2.lMm} mm, ${massText(c2.kg)}, ${c2.rpm} rev/min. A counterweight at ${c2.rcMm} mm carries ${fig(100 * c2.share, 0)} % of m r. Find its mass, the once-a-turn force left at ${c2.deg}°, the largest once-a-turn force left over a turn, and compare with no counterweight and with a share of ½.`,
    fields: [
      mass('mass', 'Counterweight mass', s2.d.counterweight!.massKg!),
      force('along', `Once a turn, left along the stroke at ${c2.deg}°`, left2.alongPrimary), force('across', `Once a turn, left across the stroke at ${c2.deg}° (positive upward)`, left2.across),
      force('largest', 'Largest once-a-turn force left in any direction', s2.d.primaryLeftLargest!.any), force('half', 'The same with a share of ½', half2.primaryLeftLargest!.any),
    ],
    methods: [{ name: 'Left along and across', steps: [
      'Principle. Left along (1 − c) P cos θ, across −c P sin θ. Over a turn the largest in any direction is the larger of (1 − c) P and c P.',
      `ω = ${omega(c2)} rad/s. P = ${c2.kg} × ${metres(c2.rMm)} × ${omega(c2)}² = ${sig(s2.P, 5)} N. S = ${sig(s2.P, 5)} ÷ ${trimmed(s2.n)} = ${sig(s2.S, 5)} N.`,
      `m_c r_c = ${c2.share} × ${c2.kg} × ${c2.rMm} = ${sig(s2.d.counterweight!.massRadiusKgM * 1000, 2)} kg·mm. At ${c2.rcMm} mm: ${fig(s2.d.counterweight!.massKg!, 3)} kg.`,
      `At ${c2.deg}°: along ${trimmed(1 - c2.share)} × ${sig(s2.P, 5)} × ${sig(Math.cos(radians(c2.deg)), 5)} = ${sig(left2.alongPrimary, 5)} N; across −${c2.share} × ${sig(s2.P, 5)} × ${sig(Math.sin(radians(c2.deg)), 5)} = ${fig(left2.across, 2)} N, downward; together ${sig(left2.primarySize, 5)} N.`,
      `Largest once a turn: along ${fig(s2.d.primaryLeftLargest!.along, 1)} N, across ${sig(s2.d.primaryLeftLargest!.across, 4)} N, so ${sig(s2.d.primaryLeftLargest!.any, 4)} N in any direction, which is ${c2.share} P.`,
      `With no counterweight the once-a-turn force is ${sig(bare2.primaryLeftLargest!.any, 4)} N, all along the stroke (${sig(bare2.exactLeftLargest!.along.value, 4)} N with the secondary, at the outer end). With a share of ½ it is ${sig(half2.primaryLeftLargest!.any)} N in every direction, the smallest largest value that any share can give.`,
      `The secondary, ${sig(s2.S, 4)} N twice a turn, is the same in all three.`,
      `Answer. ${fig(s2.d.counterweight!.massKg!, 3)} kg; at ${c2.deg}° ${sig(left2.alongPrimary)} N along and ${sig(-left2.across)} N downward; largest once-a-turn force left ${sig(s2.d.primaryLeftLargest!.any, 4)} N. A share of ½ would give ${sig(half2.primaryLeftLargest!.any)} N.`,
      `What it means. More than half the counterweight makes the once-a-turn shake across the stroke the larger one. With every part included, the shake along the stroke is still the larger: ${sig(s2.d.exactLeftLargest!.along.value, 4)} N, against ${sig(s2.d.exactLeftLargest!.across.value, 4)} N across.`,
    ] }],
    explanation: '',
  },
  {
    id: 'D09-P003', kind: 'worked', figure: 'p003Diagrams', slip: 'Unit arrows at α for once a turn and at 2α for twice a turn.',
    prompt: `Two cylinders with cranks at ${listed(c3.cranks.map((a) => `${a}°`))}, ${c3.pitchMm} mm apart; each ${massText(c3.kg)}, crank ${c3.rMm} mm, rod ${c3.lMm} mm; ${c3.rpm} rev/min. Find the once-a-turn and twice-a-turn forces and couples about the middle of the engine.`,
    fields: [
      force('force1', AMPLITUDE_NAMES[0], amplitudesOf(s3.d).force1), couple('couple1', AMPLITUDE_NAMES[1], amplitudesOf(s3.d).couple1, 1),
      force('force2', AMPLITUDE_NAMES[2], amplitudesOf(s3.d).force2), couple('couple2', AMPLITUDE_NAMES[3], amplitudesOf(s3.d).couple2),
    ],
    methods: [{ name: 'Arrows at α and 2α', steps: [
      'Principle. Add unit arrows at α for once a turn and at 2α for twice a turn; multiply each by its arm z for the couples.',
      `ω = ${omega(c3, 6)} rad/s. P = ${c3.kg} × ${metres(c3.rMm)} × ${omega(c3, 6)}² = ${sig(s3.P, 5)} N. S = ${sig(s3.P, 5)} ÷ ${trimmed(s3.d.rodToCrankRatio)} = ${sig(s3.S, 4)} N. The arms are z = ${armsText(c3)}.`,
      `${s3.one.map((t) => `Cylinder ${t.number}: α = ${fig(t.angleDeg, 0)}°, z = ${trimmed(t.zMm, 1)} mm, cos α = ${trimmed(t.cos)}, sin α = ${trimmed(t.sin)}, z cos α = ${trimmed(t.zCos, 1)}, z sin α = ${trimmed(t.zSin, 1)}.`).join(' ')}`,
      `Once a turn: the arrows add to (${trimmed(s3.d.forcePhasor['1'].x)}, ${trimmed(s3.d.forcePhasor['1'].y)}), length ${sig(s3.d.forcePhasor['1'].size, 5)} at ${phasorDeg(s3.d.forcePhasor['1'].angleRad)}. The z arrows add to (${trimmed(mm(s3.d.couplePhasor['1'].x), 1)}, ${trimmed(mm(s3.d.couplePhasor['1'].y), 1)}) mm, length ${sig(mm(s3.d.couplePhasor['1'].size), 5)} mm at ${phasorDeg(s3.d.couplePhasor['1'].angleRad)}. Force ${sig(s3.P, 5)} × ${sig(s3.d.forcePhasor['1'].size, 5)} = ${sig(s3.d.primaryForce, 4)} N. Couple ${sig(s3.P, 5)} × ${sig(s3.d.couplePhasor['1'].size, 5)} = ${sig(s3.d.primaryCouple, 5)} N·m.`,
      `Twice a turn: 2α = ${listed(s3.two.map((t) => `${fig(t.angleDeg, 0)}°`))}, with cosines ${listed(s3.two.map((t) => trimmed(t.cos)))} and sines 0. The arrows cancel: no twice-a-turn force. z cos 2α = ${listed(s3.two.map((t) => trimmed(t.zCos, 1)))}, sum ${trimmed(mm(s3.d.couplePhasor['2'].x), 1)} mm, so the couple is ${sig(s3.S, 4)} × ${fig(s3.d.couplePhasor['2'].size, 3)} = ${sig(s3.d.secondaryCouple, 4)} N·m.`,
      `Neither kind is fully balanced. The once-a-turn force is not zero, so its couple of ${sig(s3.d.primaryCouple, 4)} N·m is about the middle of the engine only.`,
      `Answer. Once a turn: force ${sig(s3.d.primaryForce, 4)} N, couple ${sig(s3.d.primaryCouple, 4)} N·m. Twice a turn: force ${sig(s3.d.secondaryForce)}, couple ${sig(s3.d.secondaryCouple)} N·m. With every part included the force reaches ${sig(s3.d.exactLargestForce.value, 4)} N and the couple ${sig(s3.d.exactLargestCouple.value, 4)} N·m.`,
      'What it means. Cranks at right angles cancel the twice-a-turn force but not its couple.',
    ] }],
    explanation: '',
  },
  {
    id: 'D09-P004', kind: 'worked', figure: 'p004Diagrams', slip: 'Forces: add the arrows. Couples: add the arrows multiplied by z.',
    prompt: `Three cylinders, cranks at ${listed(c4.cranks.map((a) => `${a}°`))}, ${c4.pitchMm} mm apart; each ${massText(c4.kg)}, crank ${c4.rMm} mm, rod ${c4.lMm} mm; ${c4.rpm} rev/min. Which forces and couples cancel? Find those that do not.`,
    fields: [
      force('force1', AMPLITUDE_NAMES[0], amplitudesOf(s4.d).force1), couple('couple1', AMPLITUDE_NAMES[1], amplitudesOf(s4.d).couple1),
      force('force2', AMPLITUDE_NAMES[2], amplitudesOf(s4.d).force2), couple('couple2', AMPLITUDE_NAMES[3], amplitudesOf(s4.d).couple2),
    ],
    methods: [{ name: 'Arrows at α and 2α', steps: [
      'Principle. Forces: add the arrows. Couples: add the arrows multiplied by z.',
      `ω = ${omega(c4)} rad/s. P = ${fig(c4.kg, 1)} × ${metres(c4.rMm)} × ${omega(c4)}² = ${sig(s4.P, 5)} N. S = ${sig(s4.P, 5)} ÷ ${trimmed(s4.d.rodToCrankRatio)} = ${sig(s4.S, 5)} N. The arms are z = ${armsText(c4)}.`,
      `Once a turn: cos α = ${commas(s4.one.map((t) => t.cos))} and sin α = ${commas(s4.one.map((t) => t.sin))}. Both columns add to zero: no force. z cos α = ${zCos(s4.one)} (sum ${trimmed(mm(s4.d.couplePhasor['1'].x), 1)}) and z sin α = ${zSin(s4.one)} (sum ${trimmed(mm(s4.d.couplePhasor['1'].y), 1)}): length ${sig(mm(s4.d.couplePhasor['1'].size), 5)} mm at ${phasorDeg(s4.d.couplePhasor['1'].angleRad)}. Couple ${sig(s4.P, 5)} × ${sig(s4.d.couplePhasor['1'].size, 5)} = ${sig(s4.d.primaryCouple, 4)} N·m.`,
      `Twice a turn: 2α = ${s4.two.map((t) => `${fig(t.angleDeg, 0)}°`).join(', ')}. Both sums are zero: no force. z cos 2α = ${zCos(s4.two)} and z sin 2α = ${zSin(s4.two)}: length ${sig(mm(s4.d.couplePhasor['2'].size), 5)} mm at ${phasorDeg(s4.d.couplePhasor['2'].angleRad)}. Couple ${sig(s4.S, 5)} × ${sig(s4.d.couplePhasor['2'].size, 5)} = ${fig(s4.d.secondaryCouple, 1)} N·m.`,
      'Both forces balance; neither couple does. Because both forces are zero, these couples are the same about every plane.',
      `A small force of about ${sig(s4.d.exactLargestForce.value, 2)} N, repeating six times a turn, is left.`,
      `Answer. Both forces ${sig(s4.d.primaryForce)}; once-a-turn couple ${sig(s4.d.primaryCouple)} N·m; twice-a-turn couple ${sig(s4.d.secondaryCouple)} N·m.`,
      'What it means. This engine does not push itself along its cylinders but it rocks end to end, once and twice a turn.',
    ] }],
    explanation: '',
  },
];

// ---- Practice problems -----------------------------------------------------------------------------------------------------------------

const P005_HELP = 'Work out P = m r ω² and S = P ÷ n first, with r in metres and ω in rad/s.';
const END_HELP = 'At the two ends of the stroke the force is P + S and −P + S.';
const scaleSlips = (value: number, c: Given): readonly (readonly [number, string])[] =>
  [[value * MM_SLIP, 'Put r in metres.'], [value * speedSlip(c), 'Change rev/min to rad/s before you square the speed.']];
const EXACT_SLIP = 'The exact force needs the full formula. The short form is not the same value.';

export const practice: readonly GearProblem[] = [
  {
    id: 'D09-P005', kind: 'practice', slip: P005_HELP,
    prompt: `One cylinder: crank ${c5.rMm} mm, rod ${c5.lMm} mm, ${massText(c5.kg)}, ${c5.rpm} rev/min. At ${c5.deg}°, find the primary, the secondary, their sum (the short form) and the exact force. Also find the exact force at each end of the stroke. Give each force with its sign: positive away from the shaft, negative toward it.`,
    fields: [
      force('primary', `Primary at ${c5.deg}°`, s5.cylinder.primary), force('secondary', `Secondary at ${c5.deg}°`, noiseless(s5.cylinder.secondary, s5.P)),
      force('short', `Short form at ${c5.deg}°`, s5.cylinder.shortForm, 0, CLOSE_RTOL), force('exact', `Exact force at ${c5.deg}°`, s5.cylinder.exactForce, 0, CLOSE_RTOL),
      force('outer', 'Exact force at the outer end', s5.d.stopForces.extendedN), force('inner', 'Exact force at the inner end', s5.d.stopForces.foldedN),
    ],
    hint: hintOf('D09-P005'),
    methods: [{ name: 'Full solution', steps: [
      `n = ${trimmed(s5.n)}; ω = ${omega(c5)} rad/s; P = ${c5.kg} × ${metres(c5.rMm)} × ${omega(c5)}² = ${sig(s5.P, 5)} N; S = ${sig(s5.P, 5)} ÷ ${trimmed(s5.n)} = ${sig(s5.S, 5)} N.`,
      `At ${c5.deg}°: primary ${sig(s5.P, 5)} × ${sig(Math.cos(radians(c5.deg)), 5)} = ${sig(s5.cylinder.primary, 5)} N; secondary 0; short form ${sig(s5.cylinder.shortForm, 5)} N.`,
      `Exact: n² cos ${2 * c5.deg}° + sin⁴${c5.deg}° = ${trimmed(s5.parts.a)}; (n² − sin²${c5.deg}°)^1.5 = ${sig(s5.parts.b, 4)}; F = ${sig(s5.P, 5)} × (cos ${c5.deg}° + ${trimmed(s5.parts.a)} ÷ ${sig(s5.parts.b, 4)}) = ${sig(s5.cylinder.exactForce, 4)} N, which is ${fig(s5.cylinder.shortFormMiss.forceN, 2)} N more than the short form.`,
      `At the outer end ${signed(s5.d.stopForces.extendedN, 1)} N; at the inner end ${signed(s5.d.stopForces.foldedN, 1)} N.`,
    ] }],
    explanation: 'The twice-a-turn wave is zero here, so the short form is the primary alone, a little below the exact force.',
    advice: {
      primary: wrong(P005_HELP, ...scaleSlips(s5.cylinder.primary, c5)),
      secondary: wrong(`Twice ${c5.deg}° is ${2 * c5.deg}°: take the cosine of that angle.`),
      short: wrong('Add the primary and the secondary, keeping their signs.', ...scaleSlips(s5.cylinder.shortForm, c5), [s5.cylinder.exactForce, EXACT_SLIP]),
      exact: wrong('Use the full formula for the exact force, with n = l ÷ r.', ...scaleSlips(s5.cylinder.exactForce, c5), [s5.cylinder.shortForm, EXACT_SLIP]),
      outer: wrong(END_HELP, ...scaleSlips(s5.d.stopForces.extendedN, c5)),
      inner: wrong(END_HELP, [-s5.d.stopForces.foldedN, 'At 180° the primary is negative and the secondary is positive, and the primary is the larger.'], ...scaleSlips(s5.d.stopForces.foldedN, c5)),
    },
  },
  {
    id: 'D09-P006', kind: 'practice', slip: 'The counterweight is opposite the crank and carries a share c of m r.',
    prompt: `One cylinder: crank ${c6.rMm} mm, rod ${c6.lMm} mm, ${massText(c6.kg)}, ${c6.rpm} rev/min, with a counterweight at ${c6.rcMm} mm carrying half of m r. Find the counterweight mass, the once-a-turn force left along and across at ${c6.deg}°, and the largest once-a-turn force left in any direction. Give the two forces at ${c6.deg}° with their signs: along the stroke positive away from the shaft, across the stroke positive upward.`,
    fields: [
      mass('mass', 'Counterweight mass', s6.d.counterweight!.massKg!),
      force('along', `Once a turn, along at ${c6.deg}°`, left6.alongPrimary), force('across', `Once a turn, across at ${c6.deg}°`, left6.across),
      force('largest', 'Largest once a turn, any direction', s6.d.primaryLeftLargest!.any),
    ],
    hint: hintOf('D09-P006'),
    methods: [{ name: 'Full solution', steps: [
      `ω = ${omega(c6, 6)} rad/s; P = ${fig(c6.kg, 1)} × ${metres(c6.rMm)} × ${omega(c6, 6)}² = ${sig(s6.P, 5)} N; S = ${sig(s6.S, 5)} N.`,
      `m_c = ${c6.share} × ${fig(c6.kg, 1)} × ${c6.rMm} ÷ ${c6.rcMm} = ${fig(s6.d.counterweight!.massKg!, 3)} kg.`,
      `At ${c6.deg}°: along ${c6.share} × ${sig(s6.P, 5)} × (${trimmed(Math.cos(radians(c6.deg)))}) = ${sig(left6.alongPrimary, 4)} N, toward the shaft; across −${c6.share} × ${sig(s6.P, 5)} × ${sig(Math.sin(radians(c6.deg)), 5)} = ${sig(left6.across, 4)} N, downward; together ${sig(left6.primarySize, 4)} N.`,
      `With c = ½ the once-a-turn force left is ${sig(s6.d.primaryLeftLargest!.any, 4)} N, half of P, at every angle.`,
      `With the secondary, ${sig(s6.cylinder.secondary, 4)} N at ${c6.deg}°, the short form along the stroke is ${fig(left6.alongShort, 1)} N. With every part included the force along the stroke at ${c6.deg}° is ${sig(left6.alongExact, 4)} N, and over a whole turn the largest force left in any direction is ${fig(s6.d.exactLeftLargest!.any.value, 1)} N.`,
    ] }],
    explanation: 'Half a counterweight leaves a once-a-turn force of steady size that turns the opposite way to the crank.',
    advice: {
      mass: wrong('The counterweight carries a share c of m r: m_c r_c = c m r.'),
      along: wrong('Along the stroke the once-a-turn force left is (1 − c) P cos θ.', [-left6.alongPrimary, `cos ${c6.deg}° is negative.`]),
      across: wrong('Across the stroke the once-a-turn force left is −c P sin θ.', [-left6.across, `The counterweight is opposite the crank. At ${c6.deg}° the crank is above the line of stroke, so the counterweight is below it.`]),
      largest: wrong('Take the larger of (1 − c) P and c P.'),
    },
  },
  {
    id: 'D09-P007', kind: 'practice', slip: 'Twice a turn, draw each arrow at twice its crank angle.',
    prompt: `Four cylinders, cranks at ${degList(c7.cranks)}, ${c7.pitchMm} mm apart; each ${massText(c7.kg)}, crank ${c7.rMm} mm, rod ${c7.lMm} mm; ${c7.rpm} rev/min. (a) Find the once-a-turn force and couple and the twice-a-turn force and couple. (b) Find the same four for the cranks at ${degList(c7.other)} instead, and say what setting them at ${degList(c7.cranks)} removes. Give each as a size, without a sign.`,
    fields: [
      force('aForce1', `(a) ${AMPLITUDE_NAMES[0]}`, amplitudesOf(s7a.d).force1), couple('aCouple1', `(a) ${AMPLITUDE_NAMES[1]}`, amplitudesOf(s7a.d).couple1),
      force('aForce2', `(a) ${AMPLITUDE_NAMES[2]}`, amplitudesOf(s7a.d).force2), couple('aCouple2', `(a) ${AMPLITUDE_NAMES[3]}`, amplitudesOf(s7a.d).couple2),
      force('bForce1', `(b) ${AMPLITUDE_NAMES[0]}`, amplitudesOf(s7b.d).force1), couple('bCouple1', `(b) ${AMPLITUDE_NAMES[1]}`, amplitudesOf(s7b.d).couple1),
      force('bForce2', `(b) ${AMPLITUDE_NAMES[2]}`, amplitudesOf(s7b.d).force2), couple('bCouple2', `(b) ${AMPLITUDE_NAMES[3]}`, amplitudesOf(s7b.d).couple2),
      choice('removes', 'Setting the cranks as in (a) removes', REMOVES, removedBy(s7b.d, s7a.d)),
    ],
    hint: hintOf('D09-P007'),
    methods: [{ name: 'Full solution', steps: [
      `ω = ${omega(c7)} rad/s; P = ${c7.kg} × ${metres(c7.rMm)} × ${omega(c7)}² = ${sig(s7a.P, 5)} N; S = ${sig(s7a.P, 5)} ÷ (${c7.lMm} ÷ ${c7.rMm}) = ${sig(s7a.S, 5)} N.`,
      `(a) Once a turn: cos α = ${commas(s7a.one.map((t) => t.cos))} adds to zero, and z cos α = ${zCos(s7a.one)} adds to zero: no force, no couple.`,
      `Twice a turn: all four arrows point at 0°, so the force is ${s7a.two.length} × S = ${sig(s7a.d.secondaryForce, 5)} N. z cos 2α = ${zCos(s7a.two)} adds to zero: no couple.`,
      `(b) Once a turn: cos α = ${commas(s7b.one.map((t) => t.cos))} adds to zero, so no force. z cos α = ${zCos(s7b.one)} adds to ${trimmed(mm(s7b.d.couplePhasor['1'].x), 1)} mm, so the couple is ${sig(s7b.P, 5)} × ${fig(s7b.d.couplePhasor['1'].size, 3)} = ${sig(s7b.d.primaryCouple, 5)} N·m.`,
      `Twice a turn: all four arrows point at 0° again, so the force is ${sig(s7b.d.secondaryForce, 5)} N and the couple 0.`,
      `So the arrangement in (a) removes the once-a-turn couple and leaves the twice-a-turn force as it was. With every part included the force in (a) reaches ${sig(s7a.d.exactLargestForce.value, 4)} N.`,
    ] }],
    explanation: `Setting the cranks at ${degList(c7.cranks)} takes away the once-a-turn couple and leaves the twice-a-turn force.`,
    advice: {
      aForce1: wrong(ADD_ARROWS),
      aCouple1: wrong(ARM_HELP),
      aForce2: wrong('Draw the four arrows at twice the crank angles.', [0, TWICE_HELP]),
      aCouple2: wrong(ARM_HELP),
      bForce1: wrong(ADD_ARROWS),
      bCouple1: wrong(ARM_HELP, [0, PRODUCT_HELP]),
      bForce2: wrong('Draw the four arrows at twice the crank angles.', [0, TWICE_HELP]),
      bCouple2: wrong(ARM_HELP),
      removes: REMOVES_REPLIES,
    },
  },
  {
    id: 'D09-P008', kind: 'practice', slip: 'Add the arrows for the forces, and the arrows times z for the couples.',
    prompt: `Four cylinders, cranks at ${degList(c8.cranks)}, ${c8.pitchMm} mm apart; each ${massText(c8.kg)}, crank ${c8.rMm} mm, rod ${c8.lMm} mm; ${c8.rpm} rev/min. For each of the four amplitudes, say whether it is zero. Type a value, as a size, for each one; type 0 for one that is zero.`,
    fields: ([
      ['force1', s8.d.primaryForceBalanced, amplitudesOf(s8.d).force1, force], ['couple1', s8.d.primaryCoupleBalanced, amplitudesOf(s8.d).couple1, couple],
      ['force2', s8.d.secondaryForceBalanced, amplitudesOf(s8.d).force2, force], ['couple2', s8.d.secondaryCoupleBalanced, amplitudesOf(s8.d).couple2, couple],
    ] as const).flatMap(([id, balanced, value, make], i) => [
      choice(`${id}Zero`, AMPLITUDE_NAMES[i]!, ['zero', 'not zero'], balanced ? 0 : 1),
      make(id, `${AMPLITUDE_NAMES[i]}, its value`, value),
    ]),
    hint: hintOf('D09-P008'),
    methods: [{ name: 'Full solution', steps: [
      `ω = ${omega(c8)} rad/s; P = ${sig(s8.P, 5)} N, S = ${sig(s8.S, 5)} N.`,
      `Once a turn: the arrows at ${degList(c8.cranks)} cancel in pairs, so no force.`,
      `z cos α = ${zCos(s8.one)} (sum ${trimmed(mm(s8.d.couplePhasor['1'].x), 1)} mm) and z sin α = ${zSin(s8.one)} (sum ${trimmed(mm(s8.d.couplePhasor['1'].y), 1)} mm): length ${sig(mm(s8.d.couplePhasor['1'].size), 5)} mm at ${phasorDeg(s8.d.couplePhasor['1'].angleRad, 1)}, so the couple is ${sig(s8.P, 5)} × ${sig(s8.d.couplePhasor['1'].size, 5)} = ${sig(s8.d.primaryCouple, 4)} N·m.`,
      `Twice a turn: cos 2α = ${commas(s8.two.map((t) => t.cos))} adds to zero, and z cos 2α = ${zCos(s8.two)} adds to zero: no force, no couple.`,
      `A force of ${sig(s8.d.exactLargestForce.value)} N, mostly four times a turn, is left.`,
    ] }],
    explanation: 'Only the once-a-turn couple is left: the forces of both kinds cancel, and so does the twice-a-turn couple.',
    advice: {
      force1Zero: ['', 'Add the four unit arrows at the crank angles head to tail, and see where the last one ends.'],
      force1: wrong('If the arrows of that kind close, its value is 0.'),
      couple1Zero: ['Multiply each arrow by its arm before you add them, and see where the last one ends.', ''],
      couple1: wrong('Multiply each arrow by its arm before you add, then multiply the length by P, with z in metres.', [0, 'Check the sum after you multiply each arrow by its arm.']),
      force2Zero: ['', 'Draw each arrow at twice its crank angle and add them head to tail.'],
      force2: wrong('If the arrows of that kind close, its value is 0.'),
      couple2Zero: ['', 'Multiply each arrow at twice the crank angle by its arm, then add them head to tail.'],
      couple2: wrong('If the arrows times z close, the couple is 0.'),
    },
  },
];

// ---- Assessment ------------------------------------------------------------------------------------------------------------------------

export const ASSESSMENT_NOTE = 'Six questions, two for each thing you set out to learn. Answer one at a time. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears. Forces along the stroke are positive away from the shaft; forces across it are positive upward.';
export const SOLVE_NOTE: readonly string[] = [
  'Three methods are taught here, each with worked and practice problems: the once-a-turn and twice-a-turn forces of one cylinder, and the exact force; a counterweight: its mass, the force left along and across the stroke, and the largest left; an engine with several cylinders: a table of α, 2α and z, then the four amplitudes.',
  'In every problem θ is measured counter-clockwise from the outer end of the stroke, forces along the stroke are positive away from the shaft, forces across it are positive upward, and z is measured from the middle of the engine. First change rev/min to rad/s: ω = rev/min × π ÷ 30.',
  'Working values are shown to four or five figures but carried in full, so your last figure may differ by one.',
  'How answers are checked: a number is accepted if it differs from the correct value by no more than 0.5 % of that value plus a small fixed amount (the small amount lets values near zero pass). In Practice 1 the short form and the exact force are marked more closely, 0.1 % plus the small amount, so that the two are told apart. Type answers in the unit shown beside the box, with their sign where asked.',
];

const question = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], slip: string, explanation: string, advice: NonNullable<GearProblem['advice']>): GearProblem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, advice, hint: hintOf(id) });
/** S taken as P times n instead of P divided by n. */
const sTimesN = (s: { P: number; n: number }): number => s.P * s.n;

export const items: readonly GearProblem[] = [
  question('D09-P101', 'LO1',
    `One cylinder: crank ${c101.rMm} mm, rod ${c101.lMm} mm, piston mass ${massText(c101.kg)}, ${c101.rpm} rev/min. Find the primary and secondary amplitudes, and then, at a crank angle of ${c101.deg}°, the primary, the secondary and their sum (the short form), with their signs.`,
    [
      force('P', 'Primary amplitude P', s101.P, 1), force('S', 'Secondary amplitude S', s101.S, 1),
      force('primary', `Primary at ${c101.deg}°`, s101.cylinder.primary, 1), force('secondary', `Secondary at ${c101.deg}°`, s101.cylinder.secondary, 1),
      // The exact force differs from the sum by far less than the tolerance can see, and this item asks for one of them: either is accepted (SSOT 3.6).
      { ...force('sum', `Sum at ${c101.deg}° (the short form)`, s101.cylinder.shortForm, 1), also: [s101.cylinder.exactForce] },
    ],
    'P = m r ω², S = P ÷ n.',
    `P = ${c101.kg} × ${metres(c101.rMm)} × ${omega(c101, 7)}² = ${sig(s101.P, 5)} N; S = ${sig(s101.P, 5)} ÷ ${trimmed(s101.n)} = ${sig(s101.S, 5)} N. At ${c101.deg}°: primary ${sig(s101.cylinder.primary, 5)} N, secondary ${sig(s101.cylinder.secondary, 5)} N, sum ${sig(s101.cylinder.shortForm, 5)} N.`,
    {
      P: wrong('Use P = m r ω², with r in metres and ω in rad/s.'),
      S: wrong('S is P divided by n = l ÷ r.', [sTimesN(s101), 'Divide P by n, do not multiply.']),
      primary: wrong('The primary is P cos θ.'),
      secondary: wrong('The secondary is S cos 2θ.', [-s101.cylinder.secondary, `Twice ${c101.deg}° is ${2 * c101.deg}°, and cos ${2 * c101.deg}° is negative.`]),
      sum: wrong('Add the two parts, keeping their signs.'),
    }),
  question('D09-P102', 'LO1',
    `One cylinder: crank ${c102.rMm} mm, rod ${c102.lMm} mm, ${massText(c102.kg)}, ${c102.rpm} rev/min. At a quarter turn (${c102.deg}°), find the exact force on the frame and the short-form force, with their signs, and say how far apart they are as a percentage of P.`,
    [
      force('exact', 'Exact force', s102.cylinder.exactForce, 1), force('short', 'Short-form force', s102.cylinder.shortForm, 1),
      field('apart', 'Apart, as a percentage of P (a positive number)', '%', numberOf(s102.cylinder.shortFormMiss.percentOfP), 2, ATOL.percent),
    ],
    'Use the full formula for the exact force and P cos θ + S cos 2θ for the short form.',
    `n = ${trimmed(s102.n)}, ω = ${omega(c102)} rad/s, P = ${sig(s102.P, 5)} N, S = ${sig(s102.S, 5)} N. Short form ${sig(s102.cylinder.shortForm, 5)} N. Exact: n² cos ${2 * c102.deg}° + sin⁴${c102.deg}° = ${trimmed(s102.parts.a)}; (n² − 1)^1.5 = ${sig(s102.parts.b, 5)}; F = ${sig(s102.P, 5)} × (${sig(s102.parts.a / s102.parts.b, 5)}) = ${sig(s102.cylinder.exactForce, 5)} N. Apart by ${fig(numberOf(s102.cylinder.shortFormMiss.percentOfP), 2)} % of P.`,
    {
      exact: wrong('Put n, θ = 90° and P into the full formula.', [s102.cylinder.shortForm, 'That is the short form. With a rod this short the exact force is not the same.']),
      short: wrong(`At ${c102.deg}° the primary is zero.`, [-sTimesN(s102), `S is P divided by n = ${trimmed(s102.n)}.`]),
      apart: wrong('Divide the difference between the two forces by P and write it as a percentage.'),
    }),
  question('D09-P103', 'LO2',
    `One cylinder: crank ${c103.rMm} mm, rod ${c103.lMm} mm, ${massText(c103.kg)}, ${c103.rpm} rev/min, with a counterweight carrying ${fig(100 * c103.share, 0)} % of m r. At ${c103.deg}°, find the once-a-turn force left along the stroke and across it, with their signs. What is the largest once-a-turn force left in any direction over a turn?`,
    [
      force('along', `Along at ${c103.deg}°`, left103.alongPrimary, 2), force('across', `Across at ${c103.deg}°`, left103.across, 1),
      force('largest', 'Largest in any direction', s103.d.primaryLeftLargest!.any, 1),
    ],
    'Along (1 − c) P cos θ, across −c P sin θ.',
    `P = ${fig(c103.kg, 1)} × ${metres(c103.rMm)} × ${omega(c103)}² = ${sig(s103.P, 5)} N. Along (1 − ${c103.share}) × ${sig(s103.P, 5)} × ${trimmed(Math.cos(radians(c103.deg)))} = ${sig(left103.alongPrimary, 4)} N; across −${c103.share} × ${sig(s103.P, 5)} × ${sig(Math.sin(radians(c103.deg)), 5)} = ${sig(left103.across, 4)} N; largest ${c103.share} × ${sig(s103.P, 5)} = ${fig(s103.d.primaryLeftLargest!.any, 1)} N.`,
    {
      along: wrong('Along the stroke the once-a-turn force left is (1 − c) P cos θ.'),
      across: wrong('Across the stroke the once-a-turn force left is −c P sin θ.',
        [left103.across * (1 - c103.share) / c103.share, 'Across the stroke it is the counterweight’s share c, not 1 − c.'],
        [-left103.across * (1 - c103.share) / c103.share, 'Across the stroke it is the counterweight’s share c, not 1 − c.'],
        [-left103.across, 'The counterweight is opposite the crank, so here it pulls downward.']),
      largest: wrong('Take the larger of (1 − c) P and c P.'),
    }),
  question('D09-P104', 'LO2',
    `One cylinder: crank ${c104.rMm} mm, rod ${c104.lMm} mm, ${massText(c104.kg)}, ${c104.rpm} rev/min. (a) Which counterweight share makes the largest once-a-turn force left, in any direction, as small as possible? Give it as a decimal between 0 and 1, and give that largest force. (b) What counterweight mass at ${c104.rcMm} mm gives that share?`,
    [
      field('share', '(a) Share', '', best104, 1, ATOL.share), force('largest', '(a) Largest force left', s104.d.primaryLeftLargest!.any, 1),
      mass('mass', '(b) Counterweight mass', s104.d.counterweight!.massKg!),
    ],
    'The largest left is the larger of (1 − c) P and c P.',
    `(a) The larger of (1 − c) P and c P is smallest when they are equal: c = ½, leaving ${fig(s104.d.primaryLeftLargest!.any, 1)} N. (b) m_c = ${best104} × ${fig(c104.kg, 1)} × ${c104.rMm} ÷ ${c104.rcMm} = ${fig(s104.d.counterweight!.massKg!, 3)} kg.`,
    {
      share: wrong('Make (1 − c) P and c P equal.', [1, `A full counterweight leaves ${sig(s104.P, 4)} N across the stroke.`]),
      largest: wrong('Take the larger of (1 − c) P and c P at your share.'),
      mass: wrong('Use m_c r_c = c m r with your share.'),
    }),
  question('D09-P105', 'LO3',
    `Four cylinders, each ${massText(c105.kg)}, crank ${c105.rMm} mm, rod ${c105.lMm} mm, ${c105.pitchMm} mm apart, run at ${c105.rpm} rev/min. The cranks are at ${degList(c105.cranks)}. They are then rearranged to ${degList(c105.other)}. For both arrangements, find the once-a-turn force and couple and the twice-a-turn force and couple, as sizes, and say which one the change removes.`,
    [
      force('beforeForce1', `Before: ${AMPLITUDE_NAMES[0]!.toLowerCase()}`, amplitudesOf(s105a.d).force1), couple('beforeCouple1', `Before: ${AMPLITUDE_NAMES[1]!.toLowerCase()}`, amplitudesOf(s105a.d).couple1, 1),
      force('beforeForce2', `Before: ${AMPLITUDE_NAMES[2]!.toLowerCase()}`, amplitudesOf(s105a.d).force2), couple('beforeCouple2', `Before: ${AMPLITUDE_NAMES[3]!.toLowerCase()}`, amplitudesOf(s105a.d).couple2),
      force('afterForce1', `After: ${AMPLITUDE_NAMES[0]!.toLowerCase()}`, amplitudesOf(s105b.d).force1), couple('afterCouple1', `After: ${AMPLITUDE_NAMES[1]!.toLowerCase()}`, amplitudesOf(s105b.d).couple1),
      force('afterForce2', `After: ${AMPLITUDE_NAMES[2]!.toLowerCase()}`, amplitudesOf(s105b.d).force2), couple('afterCouple2', `After: ${AMPLITUDE_NAMES[3]!.toLowerCase()}`, amplitudesOf(s105b.d).couple2),
      choice('removes', 'The change removes', REMOVES, removedBy(s105a.d, s105b.d)),
    ],
    'Twice a turn, draw each arrow at twice its crank angle.',
    `P = ${sig(s105a.P, 5)} N, S = ${sig(s105a.S, 5)} N. Before: once-a-turn force ${sig(s105a.d.primaryForce)}, couple ${sig(s105a.d.primaryCouple, 4)} N·m; twice-a-turn force ${sig(s105a.d.secondaryForce, 4)} N, couple ${sig(s105a.d.secondaryCouple)}. After: ${sig(s105b.d.primaryForce)}, ${sig(s105b.d.primaryCouple)}, ${sig(s105b.d.secondaryForce, 4)} N, ${sig(s105b.d.secondaryCouple)}. The change removes the once-a-turn couple; the twice-a-turn force stays.`,
    {
      beforeForce1: wrong(ADD_ARROWS),
      beforeCouple1: wrong(ARM_HELP),
      beforeForce2: wrong('Draw the four arrows at twice the crank angles.', [0, TWICE_HELP]),
      beforeCouple2: wrong(ARM_HELP),
      afterForce1: wrong(ADD_ARROWS),
      afterCouple1: wrong(ARM_HELP, [s105a.d.primaryCouple, `With ${degList(c105.other)} the z cos α values are ${zCos(s105b.one)} mm: add them again, each with its sign.`]),
      afterForce2: wrong('Draw the four arrows at twice the crank angles.', [0, TWICE_HELP]),
      afterCouple2: wrong(ARM_HELP),
      removes: REMOVES_REPLIES,
    }),
  question('D09-P106', 'LO3',
    `Two cylinders ${c106.pitchMm} mm apart, cranks at ${listed(c106.cranks.map((a) => `${a}°`))}; each ${massText(c106.kg)}, crank ${c106.rMm} mm, rod ${c106.lMm} mm; ${c106.rpm} rev/min. Find the once-a-turn force and the once-a-turn couple about the middle of the engine.`,
    [force('force', 'Once-a-turn force', amplitudesOf(s106.d).force1), couple('couple', 'Once-a-turn couple', amplitudesOf(s106.d).couple1, 1)],
    'Add the unit arrows head to tail, then the arrows times z.',
    `ω = ${omega(c106)} rad/s; P = ${sig(s106.P, 5)} N. The arrows add to length ${trimmed(s106.d.forcePhasor['1'].size)}: force ${sig(s106.d.primaryForce, 4)} N. The z arrows add to ${sig(mm(s106.d.couplePhasor['1'].size))} mm: couple ${sig(s106.P, 5)} × ${sig(s106.d.couplePhasor['1'].size, 5)} = ${sig(s106.d.primaryCouple, 4)} N·m.`,
    {
      force: wrong('Add the two unit arrows head to tail, then multiply the length of the sum by P.',
        [c106.cranks.length * s106.P, `The arrows are ${c106.cranks[1]}° apart, so their lengths do not simply add. Add them head to tail.`]),
      couple: wrong('Multiply each arrow by its arm, add them head to tail, then multiply the length by P, with z in metres.',
        [2 * s106.d.primaryCouple, `Each cylinder is ${c106.pitchMm / 2} mm from the middle, not ${c106.pitchMm} mm.`],
        [s106.P * s106.one.reduce((sum, t) => sum + Math.abs(t.zMm), 0) / 1000, `The two arm arrows point different ways, so their lengths do not add to ${c106.pitchMm} mm. Add them head to tail: ${sig(mm(s106.d.couplePhasor['1'].size))} mm.`]),
    }),
];
