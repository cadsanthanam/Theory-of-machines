// D08 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// The wording is the audited lesson manuscript (draft/content.md). Each case states its givens once. Every marked answer is computed from
// them by model.ts; some working figures and slip values are arithmetic in this file on the givens and the model's values.
// tests/content.test.ts compares the numbers with draft/fixtures.json, which the independent Python reference writes without the model.
// All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { onePlaneBalance } from './model';
import type { Params, ShaftMass, TrialMass } from './model';
import {
  arrowHint, at, constructionOf, degrees, fig, kgmm, kgmm2, mm, numberOf, radians, sig, solved, speedOf, wrapDeg,
} from './view';

// ---- The givens ----------------------------------------------------------------------------------------------------------------------

/** A mass of a case as the text states it: kilograms, millimetres from the axis, degrees counter-clockwise, millimetres along the shaft. */
export interface Given { readonly kg: number; readonly mm: number; readonly deg: number; readonly z: number }
const given = (kg: number, radiusMm: number, deg: number, zMm: number): Given => ({ kg, mm: radiusMm, deg, z: zMm });
const shaftMass = (g: Given): ShaftMass => ({ massKg: g.kg, radiusM: g.mm / 1000, angleRad: radians(g.deg), axialM: g.z / 1000 });

/** The givens of every problem. Planes are [L, M] and bearings [A, B] along the shaft, in mm; the balance masses go at `balanceMm`. */
export const CASES = {
  P001: { masses: [given(2, 120, 0, 150), given(1.5, 100, 90, 300), given(1.8, 80, 200, 450), given(1, 140, 300, 600)], planes: [0, 750], bearings: [0, 750], balanceMm: 150, rpm: 600 },
  P002: { masses: [given(1, 120, 30, 150), given(1.5, 100, 150, 300), given(1.2, 90, 260, 450)], planes: [0, 600], balanceMm: 100, rpm: 0, unitKgmm: 2, unitKgmm2: 1000 },
  P003: { masses: [given(1, 100, 0, -100), given(1.5, 120, 150, 250)], planes: [0, 500], bearings: [0, 500], balanceMm: 100, rpm: 1000 },
  P004: { masses: [given(0.6, 125, 40, 100), given(0.5, 150, 220, 400)], planes: [0, 500], bearings: [0, 500], balanceMm: 100, rpm: 1500 },
  P005: { masses: [given(0.9, 150, 45, 100), given(1.2, 110, 160, 350), given(0.7, 130, 280, 500)], planes: [0, 600], bearings: [0, 600], balanceMm: 120, rpm: 750 },
  P006: { masses: [given(0.8, 150, 70, 100), given(1.1, 100, 190, 350), given(0.9, 120, 310, 550)], planes: [0, 700], balanceMm: 120, rpm: 0, unitKgmm: 2, unitKgmm2: 1000 },
  P007: { masses: [given(1.2, 100, 20, 150), given(0.8, 150, 110, 400), given(0.6, 120, 240, 700)], planes: [50, 550], bearings: [0, 800], balanceMm: 100, rpm: 0 },
  P008: { masses: [given(0.5, 100, 0, 100), given(0.5, 100, 120, 300), given(0.5, 100, 240, 500)], planes: [0, 600], bearings: [0, 600], balanceMm: 100, rpm: 1200 },
  P101: {
    P: [given(0.4, 150, 60, 200), given(0.6, 100, 240, 200)],
    Q: [given(0.5, 120, 0, 100), given(0.3, 200, 180, 400)],
    R: [given(0.5, 100, 0, 300), given(0.5, 140, 180, 300)],
  },
  P102: { masses: [given(0.9, 100, 30, 100), given(0.6, 150, 150, 250), given(0.75, 120, 270, 500)], planes: [0, 600], unitKgmm: 1.5, unitKgmm2: 500, slipArrow: 3 },
  P103: { masses: [given(1.4, 90, 15, 120), given(0.9, 130, 135, 380), given(1.1, 110, 245, 520)], planes: [50, 650], balanceMm: 120 },
  P104: { masses: [given(0.8, 120, 70, 700), given(1.2, 100, 200, 250)], planes: [0, 600], balanceMm: 100 },
  P105: { masses: [given(0.6, 150, 0, 150), given(0.9, 100, 100, 500)], bearings: [0, 600], rpm: 1500 },
  P106: { masses: [given(0.25, 160, 0, 100), given(0.25, 160, 180, 500)], bearings: [0, 600], rpm: 1800 },
  P107: { masses: [given(1, 100, 0, 200), given(0.8, 125, 90, 500)], planes: [100, 600], bearings: [0, 700], balanceMm: 100, rpm: 1000 },
  P108: { masses: [given(0.5, 100, 0, 200), given(0.5, 100, 180, 400)], wide: [0, 600], close: [250, 350], balanceMm: 100 },
} as const;

interface Setup {
  readonly planes?: readonly number[];
  readonly bearings?: readonly number[];
  readonly balanceMm?: number;
  readonly rpm?: number;
  readonly referenceMm?: number;
  readonly trial?: { readonly l?: TrialMass; readonly m?: TrialMass };
}
/** The model's case for a list of givens. */
export function paramsOf(masses: readonly Given[], s: Setup = {}): Params {
  const [lM, mM] = (s.planes ?? [0, 600]) as [number, number], [aM, bM] = (s.bearings ?? s.planes ?? [0, 600]) as [number, number];
  return {
    masses: masses.map(shaftMass),
    planes: { lM: lM / 1000, mM: mM / 1000 },
    correctionRadii: { lM: (s.balanceMm ?? 100) / 1000, mM: (s.balanceMm ?? 100) / 1000 },
    bearings: { aM: aM / 1000, bM: bM / 1000 },
    speedRadPerS: speedOf(s.rpm ?? 0),
    ...(s.referenceMm === undefined ? {} : { referenceM: s.referenceMm / 1000 }),
    ...(s.trial ? { trial: s.trial } : {}),
  };
}

// ---- What the model gives for them ---------------------------------------------------------------------------------------------------

/** A case solved, with its numbers in the units of the page. Angles are in degrees. */
function shaft(masses: readonly Given[], s: Setup = {}) {
  const p = paramsOf(masses, s), d = solved(p), deg = (v: unknown) => (typeof v === 'number' ? degrees(v) : NaN);
  return {
    p, d,
    mr: d.massRadius.map(kgmm), xs: d.massRadiusX.map(kgmm), ys: d.massRadiusY.map(kgmm), arm: d.arm.map(mm),
    mrArm: d.massRadiusArm.map(kgmm2), ax: d.massRadiusArmX.map(kgmm2), ay: d.massRadiusArmY.map(kgmm2),
    u: kgmm(d.unbalance), uDeg: deg(d.unbalanceAngle), ux: kgmm(d.unbalanceX), uy: kgmm(d.unbalanceY),
    uz: kgmm2(d.couple), uzDeg: deg(d.coupleAngle), uzx: kgmm2(d.coupleX), uzy: kgmm2(d.coupleY), uzM: d.couple,
  };
}
/** The two balance masses of a solved case: m r in kg·mm (and kg·m), mass in kg, angle in degrees. */
function balance(c: ReturnType<typeof shaft>) {
  const one = (plane: 'L' | 'M') => {
    const d = c.d;
    return {
      kg: numberOf(d[`correctionMass${plane}`]), deg: degrees(numberOf(d[`correctionAngle${plane}`])), mr: kgmm(numberOf(d[`correction${plane}`])),
      mrKgM: numberOf(d[`correction${plane}`]), x: kgmm(numberOf(d[`correction${plane}X`])), y: kgmm(numberOf(d[`correction${plane}Y`])),
    };
  };
  return { L: one('L'), M: one('M') };
}
/** The forces on the two bearings at rotor angle 0, with their angles on the shaft, and their total. */
function loads(c: ReturnType<typeof shaft>) {
  const q = at(c.p, 0);
  return {
    a: numberOf(c.d.bearingForceA), b: numberOf(c.d.bearingForceB),
    aDeg: degrees(numberOf(c.d.bearingForceAAngle)), bDeg: degrees(numberOf(c.d.bearingForceBAngle)),
    total: q.totalForce,
  };
}
const caseOf = <C extends { readonly masses: readonly Given[] } & Setup>(c: C) => {
  const s = shaft(c.masses, c);
  return { ...s, given: c.masses };
};

const c1 = CASES.P001, s1 = caseOf(c1), b1 = balance(s1), f1 = loads(s1);
const c2 = CASES.P002, s2 = caseOf(c2), b2 = balance(s2), k2 = constructionOf(s2.p, c2.unitKgmm, c2.unitKgmm2);
const c3 = CASES.P003, s3 = caseOf(c3), b3 = balance(s3), f3 = loads(s3), s3M = shaft(c3.masses, { ...c3, referenceMm: c3.planes[1] });
/** The overhung mass of the same problem, alone: what it puts on each plane. */
const overhung3 = balance(shaft([c3.masses[0]], c3));
const c4 = CASES.P004, s4 = caseOf(c4), b4 = balance(s4), f4 = loads(s4);
const c5 = CASES.P005, s5 = caseOf(c5), b5 = balance(s5), f5 = loads(s5);
const c6 = CASES.P006, s6 = caseOf(c6), b6 = balance(s6), k6 = constructionOf(s6.p, c6.unitKgmm, c6.unitKgmm2);
const c7 = CASES.P007, s7 = shaft(c7.masses, { ...c7, referenceMm: c7.planes[1] }), b7 = balance(s7), s7L = shaft(c7.masses, c7);
const c8 = CASES.P008, s8 = caseOf(c8), b8 = balance(s8), f8 = loads(s8);
/** The balance arrow of plane M on the force polygon, from the model: the head after the masses and that mass. */
function headAfterM(c: ReturnType<typeof shaft>, b: ReturnType<typeof balance>, unitKgmm: number): readonly [number, number] {
  const d = solved({ ...c.p, trial: { m: { massKg: b.M.kg, angleRad: radians(b.M.deg) } } });
  return [kgmm(d.residualUnbalanceX!) / unitKgmm, kgmm(d.residualUnbalanceY!) / unitKgmm];
}

// The slips of the practice problems and questions, each as the model gives it.
/** Problem 1 of the practice with the couple divided by the z of the last mass instead of the gap between the planes. */
const slip5 = balance(shaft(c5.masses, { ...c5, planes: [0, c5.masses[2].z] }));
/** The same with the M balance left out of the force sum: the one-plane rule in plane L. */
const slip5NoM = onePlaneBalance(s5.p)!;
/** Practice problem 3 with z itself used as the arm: planes the same distance apart with M at z = 0. */
const slip7 = balance(shaft(c7.masses, { ...c7, planes: [c7.planes[0] - c7.planes[1], 0] }));

const c101 = CASES.P101;
const s101 = { P: shaft(c101.P, { planes: [0, 500] }), Q: shaft(c101.Q, { planes: [0, 500] }), R: shaft(c101.R, { planes: [0, 500] }) };
const c102 = CASES.P102, s102 = shaft(c102.masses, { planes: c102.planes }), k102 = constructionOf(s102.p, c102.unitKgmm, c102.unitKgmm2);
/** Question 2 with one couple arrow turned round, as if its arm had the other sign. */
const slip102 = shaft(c102.masses.map((g, i) => (i === c102.slipArrow - 1 ? given(g.kg, g.mm, g.deg, -g.z) : g)), { planes: c102.planes });
const c103 = CASES.P103, s103 = shaft(c103.masses, c103), b103 = balance(s103);
/** Arms measured from z = 0 instead of plane L. */
const slip103 = balance(shaft(c103.masses, { ...c103, planes: [0, c103.planes[1] - c103.planes[0]] }));
const slip103NoM = onePlaneBalance(s103.p)!;
const c104 = CASES.P104, s104 = shaft(c104.masses, { ...c104, referenceMm: c104.planes[1] }), b104 = balance(s104);
/** Every arm taken as positive from plane M: each mass moved to the far side of M by its distance from it. */
const slip104 = balance(shaft(c104.masses.map((g) => given(g.kg, g.mm, g.deg, c104.planes[1] + Math.abs(g.z - c104.planes[1]))), c104));
const c105 = CASES.P105, s105 = shaft(c105.masses, c105), f105 = loads(s105);
/** Question 5 after balancing: the same shaft with the model's two balance masses on it. */
const b105 = balance(s105);
const after105 = solved({ ...s105.p, trial: { l: { massKg: b105.L.kg, angleRad: radians(b105.L.deg) }, m: { massKg: b105.M.kg, angleRad: radians(b105.M.deg) } } });
const c106 = CASES.P106, s106 = shaft(c106.masses, c106), f106 = loads(s106);
/** rev/min put in as rad/s: the force goes with the square of the speed. */
const slip106Speed = f106.a * (c106.rpm / speedOf(c106.rpm)) ** 2;
/** The bearing span taken as the arm of the couple: the two masses moved to the bearings. */
const slip106Arm = loads(shaft(c106.masses.map((g, i) => given(g.kg, g.mm, g.deg, c106.bearings[i]!)), c106)).a;
const c107 = CASES.P107, one107 = onePlaneBalance(paramsOf(c107.masses, c107))!;
const s107 = shaft(c107.masses, c107), after107 = solved({ ...s107.p, trial: { l: one107 } }), q107 = at({ ...s107.p, trial: { l: one107 } }, 0);
const c108 = CASES.P108;
const wide108 = balance(shaft(c108.masses, { planes: c108.wide, balanceMm: c108.balanceMm }));
const close108 = balance(shaft(c108.masses, { planes: c108.close, balanceMm: c108.balanceMm }));
const s108 = shaft(c108.masses, { planes: c108.close, balanceMm: c108.balanceMm });
/** Both planes at one place: the model gives no balance mass there. */
const middle108 = (c108.close[0] + c108.close[1]) / 2, one108 = shaft(c108.masses, { planes: [middle108, middle108], bearings: c108.wide, balanceMm: c108.balanceMm });

// ---- Words from the numbers ------------------------------------------------------------------------------------------------------------

const massKg = (kg: number): string => `${Math.abs(kg * 10 - Math.round(kg * 10)) < 1e-9 ? fig(kg, 1) : String(kg)} kg`;
const massLine = (g: Given): string => `${massKg(g.kg)} at ${g.mm} mm, at ${g.deg}°, at z = ${fig(g.z, 0)} mm`;
const massLines = (masses: readonly Given[]): string[] => masses.map((g, i) => `Mass ${i + 1}: ${massLine(g)}`);
const list = (parts: readonly string[]): string => (parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);
const whole = (values: readonly number[]): string => values.map((v) => fig(v, 0)).join(', ');
/** One term of a sum: a value that is zero prints as 0. */
const term = (v: number, show: (x: number) => string): string => (Math.abs(v) < 1e-9 ? '0' : show(v));
/** "a + b − c", each term as `show` prints it. */
const added = (values: readonly number[], show: (x: number) => string): string =>
  values.map((v, i) => {
    const said = term(Math.abs(v), show);
    return i === 0 ? term(v, show) : `${v < -1e-9 ? '− ' : '+ '}${said}`;
  }).join(' ');
const places = (n: number) => (v: number) => fig(v, n);
const figures = (n: number) => (v: number) => sig(v, n);
const omega = (rpm: number, decimals: number): string => fig(speedOf(rpm), decimals);
const deg1 = places(1);
/** "a kg at b° in L" for the answer lines. */
const inPlane = (b: { kg: number; deg: number }, plane: 'L' | 'M'): string => `${sig(b.kg)} kg at ${deg1(b.deg)}° in ${plane}`;

// ---- Fields, tolerances and feedback ---------------------------------------------------------------------------------------------------

/** The answer rule of SSOT 3.6: within atol plus 0.5 % of the answer. */
const RTOL = 0.005;
const ATOL = { kgmm2: 5, kg: 0.0005, deg: 0.5, newtons: 0.05, newtonMetres: 0.05 } as const;
const field = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number): NumberField =>
  num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
/** An angle is marked on the circle within 0.5°, with no relative part: the same direction a turn back or on is the same answer. */
const angle = (id: string, label: string, expected: number): NumberField =>
  num(id, label, '°', expected, Number.isInteger(Math.round(expected * 1e6) / 1e6) ? 0 : 1, { abs: ATOL.deg, also: [expected - 360, expected + 360] });
/** Three figures: 0.740, 0.469, 1.06, 1.23. */
const massDecimals = (kg: number): number => (kg < 1 ? 3 : 2);
const massField = (plane: 'L' | 'M', kg: number): NumberField => field(`mass${plane}`, `Mass in ${plane}`, 'kg', kg, massDecimals(kg), ATOL.kg);
const balanceFields = (b: ReturnType<typeof balance>): NumberField[] =>
  [massField('L', b.L.kg), angle('angleL', 'Angle in L', b.L.deg), massField('M', b.M.kg), angle('angleM', 'Angle in M', b.M.deg)];
const forceField = (id: string, label: string, newtons: number): NumberField => field(id, label, 'N', newtons, 0, ATOL.newtons);
const loadFields = (f: { a: number; b: number }): NumberField[] => [forceField('forceA', 'Force on bearing A', f.a), forceField('forceB', 'Force on bearing B', f.b)];
const DIRECTIONS = ['In the same direction', 'In opposite directions'] as const;
const YES_NO = ['Yes', 'No'] as const;
const yesNo = (yes: boolean): number => (yes ? 0 : 1);
/** The two bearing forces add to ω² U, so where the model finds the forces balanced they are equal and opposite. */
const directionIndex = (forcesBalanced: boolean | undefined): number => (forcesBalanced ? 1 : 0);
const STATES = ['Unbalanced', 'Balanced at rest only', 'Fully balanced'] as const;
const stateIndex = (state: string): number => (state === 'unbalanced' ? 0 : state === 'balanced-at-rest-only' ? 1 : 2);

/** Replies to a wrong choice end before the right one (the page never states it for the learner). */
const DIRECTION_HELP = 'The two bearing forces, added as arrows, make ω² times U. Work out U, then think what that says about their directions.';
const ONE_MASS_HELP = 'Think what any one mass, of any size at any angle, does to U.';
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const MASS_HELP = 'Fill the table first, then close the couple polygon for the M mass and the force polygon for the L mass.';
const ANGLE_HELP = 'The balance arrow closes its polygon: take the quarter from the signs of its two parts, counter-clockwise from the 0° line.';
const FORCE_HELP = 'Share each pull between the two bearings, add the shares, and multiply by ω², with m r in kg·m.';
const DRAW_HELP = 'Check each arrow’s length and angle, then measure the closing side.';
const balanceAdvice = (): Record<string, Advice> => ({ massL: wrong(MASS_HELP), angleL: wrong(ANGLE_HELP), massM: wrong(MASS_HELP), angleM: wrong(ANGLE_HELP) });
const drawnAdvice = (): Record<string, Advice> => ({ massL: wrong(DRAW_HELP), angleL: wrong(DRAW_HELP), massM: wrong(DRAW_HELP), angleM: wrong(DRAW_HELP) });

export const TITLES: Readonly<Record<string, string>> = {
  'D08-P001': 'Four masses, by parts', 'D08-P002': 'Three masses, by drawing to scale', 'D08-P003': 'An overhung mass', 'D08-P004': 'Quiet on knife edges, not when running',
  'D08-P005': 'Three masses, by parts', 'D08-P006': 'Three masses, by drawing to scale', 'D08-P007': 'Take moments about plane M', 'D08-P008': 'Three equal masses',
  'D08-P101': 'Three shafts', 'D08-P102': 'Build both polygons', 'D08-P103': 'Two balance masses', 'D08-P104': 'A mass beyond plane M',
  'D08-P105': 'The force on each bearing', 'D08-P106': 'Two masses and two bearings', 'D08-P107': 'Balanced in one plane', 'D08-P108': 'Planes close together',
};
/** Shown under a problem only if the page can open that case in the Experiment; in a practice problem, after a correct answer or the solution. */
export const TRY_IN_LAB: Readonly<Record<string, string>> = {
  'D08-P001': `Open this case in the Experiment: the four masses, the planes and ${c1.rpm} rev/min are loaded, and the third activity works on it.`,
  'D08-P003': `Open this case in the Experiment: the two masses, the planes and ${c3.rpm} rev/min are loaded.`,
  'D08-P005': 'After a correct answer, or after you show the solution, you can open this case in the Experiment.',
  'D08-P008': 'After a correct answer, or after you show the solution, you can open this case in the Experiment.',
};

/** Hints in order of help. A practice problem shows them on request; a question keeps them behind its hint control. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D08-P005': ['Fill the table: m r, arm and m r × arm, then the x and y parts of each.', 'Find the M mass from the couple polygon first, then add its m r to the force sum.'],
  'D08-P006': [`Couple arrow lengths: m r × arm divided by ${c6.unitKgmm2} kg·mm² per unit.`, `Divide the closing side of the couple polygon by ${fig(k6.gapMm, 0)} mm before you draw the M arrow in the force polygon.`],
  'D08-P007': [`About M the arms are ${list(s7.arm.map((v) => (v > 0 ? '+' : '') + fig(v, 0)))} mm: the first two couple arrows are turned round.`, 'About M the M mass has no arm, so the couple polygon gives the L mass: its m r = U_z divided by the distance from L to M, along U_z.'],
  'D08-P008': ['Three equal m r 120° apart: the force polygon is a closed triangle.', 'A shaft balanced at rest sends a pure couple: equal and opposite forces at the bearings.'],
  'D08-P101': ['Compare the m r first: does the force polygon close?', 'If it does, are the two masses in the same plane?'],
  'D08-P102': [arrowHint(k102, 'couple', 2), 'The arrow and the tool you need are highlighted.', 'The correct arrow is drawn faintly for you to copy.'],
  'D08-P103': [`Measure the arms from plane L: ${list(s103.arm.map((v) => fig(v, 0)))} mm.`, `M mass: m r = −U_z ÷ ${c103.planes[1] - c103.planes[0]} mm. Then L mass: m r = −U − (M mass m r).`],
  'D08-P104': [`About M the arms are ${list(s104.arm.map((v) => (v > 0 ? '+' : '') + fig(v, 0)))} mm.`, `About M the couple polygon gives the L mass: its m r = U_z ÷ ${c104.planes[1] - c104.planes[0]} mm, along U_z.`],
  'D08-P105': [`Share each pull like a load on a beam: B takes z ÷ ${c105.bearings[1]} of it, A the rest.`, `ω = ${omega(c105.rpm, 1)} rad/s; m r in kg·m.`],
  'D08-P106': [`The m r cancel: only a couple is left, with U_z = m r × ${c106.masses[1].z - c106.masses[0].z} mm.`, `Each bearing force = couple ÷ ${fig((c106.bearings[1] - c106.bearings[0]) / 1000, 1)} m, where the couple is ω² U_z with U_z in kg·m².`],
  'D08-P107': ['After the one-plane rule U = 0, so U_z, and with it the couple, is the same about every plane.', 'Take it about L, where the new mass has no arm.'],
  'D08-P108': [`U_z, ${sig(s108.uz, 4)} kg·mm², must now be made over ${c108.close[1] - c108.close[0]} mm instead of ${c108.wide[1] - c108.wide[0]} mm.`, 'What arm does a pair of masses in one plane have?'],
};
const hintOf = (id: string): string => HINTS[id]!.join(' ');

// ---- Worked problems -------------------------------------------------------------------------------------------------------------------

const armLine = (c: ReturnType<typeof shaft>) => `m r = ${whole(c.mr)} kg·mm; m r × arm = ${c.mrArm.map((v) => sig(v, 4)).join(', ')} kg·mm²`;

export const worked: readonly GearProblem[] = [
  {
    id: 'D08-P001', kind: 'worked', figure: 'p001Shaft', slip: 'Take moments about L: close the couple polygon first, then the force polygon.',
    prompt: `Four masses on a shaft. The balance planes are at the bearings: L at ${c1.planes[0]} and M at ${c1.planes[1]} mm. The balance masses go at ${c1.balanceMm} mm. Speed ${c1.rpm} rev/min. Find the two balance masses and their angles, and the force on each bearing before balancing.`,
    given: massLines(c1.masses),
    fields: [...balanceFields(b1), ...loadFields(f1)],
    methods: [{ name: 'By parts', steps: [
      'Principle. Take moments about L. Close the couple polygon to get the M mass, then the force equation to get the L mass.',
      `Table about L, at z = 0, so each arm equals z: ${armLine(s1)}.`,
      `Parts of the couple polygon, (m r × arm) cos θ and (m r × arm) sin θ: x: ${added(s1.ax, figures(4))} = ${sig(s1.uzx, 4)} kg·mm²; y: ${added(s1.ay, figures(4))} = ${sig(s1.uzy, 4)} kg·mm². So U_z = ${sig(s1.uz, 4)} kg·mm² at ${deg1(s1.uzDeg)}°.`,
      `The M mass closes the couple polygon: its m r = U_z ÷ ${c1.planes[1]} = ${sig(b1.M.mr, 4)} kg·mm, at ${deg1(s1.uzDeg)}° − 180° = ${deg1(b1.M.deg)}°. Mass: ${sig(b1.M.mr, 4)} ÷ ${c1.balanceMm} = ${sig(b1.M.kg)} kg.`,
      `Force parts, m r cos θ and m r sin θ: x: ${added(s1.xs, places(2))} = ${sig(s1.ux, 4)} kg·mm; y: ${added(s1.ys, places(2))} = ${fig(s1.uy, 2)} kg·mm. So U = ${sig(s1.u, 4)} kg·mm at ${deg1(s1.uDeg)}°.`,
      `The L mass closes the forces: L = −U − M, with one more figure. x: ${added([-s1.ux, -b1.M.x], places(2))} = ${fig(b1.L.x, 2)} kg·mm; y: ${added([-s1.uy, -b1.M.y], places(3))} = ${fig(b1.L.y, 3)} kg·mm. That is ${sig(b1.L.mr, 4)} kg·mm at ${deg1(b1.L.deg)}°. Mass: ${sig(b1.L.mr, 4)} ÷ ${c1.balanceMm} = ${sig(b1.L.kg)} kg.`,
      `The bearings are in the balance planes, so each feels ω² times its plane's balance m r. ω = ${c1.rpm} × π/30 = ${omega(c1.rpm, 2)} rad/s. A: ${omega(c1.rpm, 2)}² × ${sig(b1.L.mrKgM, 4)} = ${fig(f1.a, 1)} N. B: ${omega(c1.rpm, 2)}² × ${sig(b1.M.mrKgM, 4)} = ${fig(f1.b, 1)} N. (m r in kg·m here.)`,
      `Answer. Balance masses ${inPlane(b1.L, 'L')} (to the left, a little below) and ${inPlane(b1.M, 'M')} (upward, a little left). Force on the bearings before balancing: ${fig(f1.a, 0)} N at A and ${fig(f1.b, 0)} N at B, each opposite to its plane's balance mass.`,
      'What it means. The balance masses sit in planes that hold none of the four masses. The L mass is more than twice the M mass.',
    ] }],
    explanation: '',
  },
  {
    id: 'D08-P002', kind: 'worked', figure: 'p002Drawing', slip: 'Draw each arrow from the head of the one before.',
    prompt: `Three masses on a shaft. Balance planes L at ${c2.planes[0]} and M at ${c2.planes[1]} mm. The balance masses go at ${c2.balanceMm} mm. Find the two balance masses, by drawing.`,
    given: [...massLines(c2.masses), `Couple polygon: ${k2.coupleScaleText}`, `Force polygon: ${k2.forceScaleText}`],
    fields: balanceFields(b2),
    methods: [{ name: 'By drawing to scale', steps: [
      'Principle. Couple polygon about L first; its closing side gives the M mass. Then the force polygon with that mass in it; its closing side gives the L mass. The drawing kit is a squared page on the screen on which you place arrows head to tail, by length and angle, and measure between points.',
      `Table about L: ${armLine(s2)}. At ${c2.unitKgmm2} kg·mm² per unit the couple arrows are ${list(k2.couple.map((t) => fig(t.lengthU, 1)))} units long.`,
      `From the start O, draw them head to tail at ${list(c2.masses.map((g) => `${g.deg}°`))}. The heads are at ${list(k2.coupleHeads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`))} units.`,
      `Draw the closing side from the last head back to O. It measures ${fig(s2.uz / c2.unitKgmm2, 1)} units at ${deg1(b2.M.deg)}° (${fig(s2.uz / c2.unitKgmm2, 2)} with one more figure), that is ${sig(s2.uz, 4)} kg·mm². This is the M mass's m r times ${fig(k2.gapMm, 0)} mm, so m r = ${sig(b2.M.mr)} kg·mm at ${deg1(b2.M.deg)}°.`,
      `Force polygon: arrows of ${list(k2.force.map((t) => fig(t.lengthU, 0)))} units at ${list(c2.masses.map((g) => `${g.deg}°`))} (${c2.unitKgmm} kg·mm per unit), then the M balance arrow, ${fig(b2.M.mr / c2.unitKgmm, 1)} units at ${deg1(b2.M.deg)}°. The heads are at ${list([...k2.forceHeads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`), `(${headAfterM(s2, b2, c2.unitKgmm).map((v) => fig(v, 2)).join(', ')})`])} units.`,
      `The closing side from the last head back to O is the L mass's m r: ${fig(b2.L.mr / c2.unitKgmm, 2)} units at ${deg1(b2.L.deg)}°, so ${fig(b2.L.mr, 2)} kg·mm. Mass: ${fig(b2.L.mr, 2)} ÷ ${c2.balanceMm} = ${sig(b2.L.kg)} kg.`,
      `Check by parts: U = ${sig(s2.u)} kg·mm at ${deg1(s2.uDeg)}°, U_z = ${sig(s2.uz, 4)} kg·mm² at ${deg1(s2.uzDeg)}°; the M mass's m r is ${sig(b2.M.mr)} kg·mm, its mass ${sig(b2.M.kg)} kg. The drawing agrees.`,
      `Answer. ${sig(b2.L.kg)} kg at ${deg1(b2.L.deg)}° in L (almost straight down) and ${sig(b2.M.kg)} kg at ${deg1(b2.M.deg)}° in M (up and to the right).`,
      'What it means. A careful drawing comes close to the exact answer. If every arrow is within 1° and within 1 % (or half a drawing unit) of its length, the M mass\'s m r comes out within about 4 kg·mm of the exact value and the L mass\'s within about 12 kg·mm. Reading the closing sides adds a little to this. The errors of the first polygon pass into the second, so draw the couple polygon with care. Working by parts gives the values exactly.',
    ] }],
    explanation: '',
  },
  {
    id: 'D08-P003', kind: 'worked', figure: 'p003Overhung', slip: 'A mass on the other side of the reference plane has a negative arm: its couple arrow is turned round.',
    prompt: `A mass hangs outside the bearings, on the left. Balance planes and bearings at ${c3.planes[0]} and ${c3.planes[1]} mm. The balance masses go at ${c3.balanceMm} mm. Speed ${c3.rpm} rev/min. Find the balance masses and the force on each bearing before balancing.`,
    given: massLines(c3.masses),
    fields: [...balanceFields(b3), ...loadFields(f3)],
    methods: [{ name: 'Signed arms', steps: [
      'Principle. A mass on the other side of the reference plane has a negative arm: its couple arrow is turned round.',
      `Arms about L: ${list(s3.arm.map((v) => fig(v, 0)))} mm. ${armLine(s3).replace(', ', ' and ').replace(', ', ' and ')}. The first couple arrow points at ${c3.masses[0].deg}° + 180° = ${fig(wrapDeg(c3.masses[0].deg + 180), 0)}°.`,
      `Couple parts: x: ${added(s3.ax, figures(4))} = ${sig(s3.uzx, 4)}; y: ${added(s3.ay, figures(4))} = ${sig(s3.uzy, 4)} kg·mm². U_z = ${sig(s3.uz, 4)} kg·mm² at ${deg1(s3.uzDeg)}°.`,
      `M mass: m r = U_z ÷ ${c3.planes[1]} = ${sig(b3.M.mr, 4)} kg·mm at ${deg1(b3.M.deg)}°; mass ${sig(b3.M.mr, 4)} ÷ ${c3.balanceMm} = ${sig(b3.M.kg)} kg.`,
      `Force parts: x: ${fig(s3.xs[0]!, 1)} ${added([0, s3.xs[1]!], places(2)).slice(2)} = ${fig(s3.ux, 2)}; y: ${added(s3.ys, places(2))} = ${fig(s3.uy, 2)} kg·mm. U = ${sig(s3.u, 4)} kg·mm at ${deg1(s3.uDeg)}°.`,
      `L mass: L = −U − M. x: ${added([-s3.ux, -b3.M.x], places(2))} = ${fig(b3.L.x, 2)}; y: ${added([-s3.uy, -b3.M.y], places(2))} = ${fig(b3.L.y, 2)} kg·mm. That is ${sig(b3.L.mr)} kg·mm at ${deg1(b3.L.deg)}°; mass ${sig(b3.L.kg)} kg.`,
      `Bearings at the planes, ω = ${omega(c3.rpm, 1)} rad/s: A: ${omega(c3.rpm, 1)}² × ${sig(b3.L.mrKgM, 4)} = ${fig(f3.a, 0)} N; B: ${omega(c3.rpm, 1)}² × ${sig(b3.M.mrKgM, 4)} = ${fig(f3.b, 0)} N.`,
      `The same by moments about plane M. The arms from M are z − ${c3.planes[1]}, that is ${list(s3M.arm.map((v) => fig(v, 0)))} mm, so m r × arm = ${list(s3M.mrArm.map((v) => fig(v, 0)))} kg·mm². Both arrows are turned round: ${list(c3.masses.map((g, i) => `${fig(Math.abs(s3M.mrArm[i]!), 0)} at ${fig(wrapDeg(g.deg + 180), 0)}°`))}. x: ${added(s3M.ax, places(0))} = ${fig(s3M.uzx, 0)}; y: ${added(s3M.ay, places(0))} = ${fig(s3M.uzy, 0)} kg·mm². So U_z = ${fig(s3M.uz, 0)} kg·mm² at ${deg1(s3M.uzDeg)}°. About M the M mass has no arm, so this gives the L mass: m r = ${fig(s3M.uz, 0)} ÷ ${c3.planes[1]} = ${fig(b3.L.mr, 2)} kg·mm at ${deg1(b3.L.deg)}°, as found before. Then M = −U − L gives the M mass as before.`,
      `Answer. ${inPlane(b3.L, 'L')} (down and to the left) and ${inPlane(b3.M, 'M')} (down and to the right); forces on the bearings ${fig(f3.a, 0)} N at A and ${sig(f3.b)} N at B.`,
      `What it means. The overhung mass puts ${fig(overhung3.L.mr / s3.mr[0]!, 1)} times its m r on plane L and ${fig(overhung3.M.mr / s3.mr[0]!, 1)} times the other way on plane M.`,
    ] }],
    explanation: '',
  },
  {
    id: 'D08-P004', kind: 'worked', figure: 'p004Pair', slip: 'First the force polygon. If it closes, find the couple.',
    prompt: `Two masses on a shaft. Bearings and balance planes at ${c4.planes[0]} and ${c4.planes[1]} mm. The balance masses go at ${c4.balanceMm} mm. Speed ${c4.rpm} rev/min. Is the shaft balanced at rest? Running? Find the force on each bearing, and the balance masses.`,
    given: massLines(c4.masses),
    fields: [
      choice('rest', 'Is it balanced at rest?', YES_NO, yesNo(s4.d.forceBalanced)),
      choice('running', 'Is it balanced when running?', YES_NO, yesNo(s4.d.forceBalanced && s4.d.coupleBalanced)),
      forceField('force', 'Force on each bearing', f4.a), choice('direction', 'The two forces are', DIRECTIONS, directionIndex(s4.d.forceBalanced)),
      ...balanceFields(b4),
    ],
    methods: [{ name: 'Polygons first', steps: [
      'Principle. First the force polygon. If it closes, find the couple: the shaft sends it to the bearings as equal and opposite forces.',
      `m r = ${list(s4.mr.map((v) => fig(v, 0)))} kg·mm, at ${list(c4.masses.map((g) => `${g.deg}°`))}: equal and opposite, so U = 0. The shaft stays where it is put on knife edges.`,
      `About L, the two m r × arm arrows are ${list(c4.masses.map((g, i) => `${fig(Math.abs(s4.mrArm[i]!), 0)} kg·mm² at ${g.deg}°`))}. U_z = ${sig(s4.uz, 4)} kg·mm² at ${fig(s4.uzDeg, 0)}°. The couple polygon does not close: balanced at rest only.`,
      'Since U = 0, U_z is the same about every plane, and so is the couple.',
      `ω = ${omega(c4.rpm, 1)} rad/s; couple = ${omega(c4.rpm, 1)}² × ${sig(s4.uzM)} = ${fig(s4.d.coupleMoment, 0)} N·m. (U_z in kg·m² here.)`,
      `Each bearing: couple ÷ ${fig((c4.bearings[1] - c4.bearings[0]) / 1000, 1)} m = ${fig(f4.a, 0)} N, in opposite directions: A toward ${fig(f4.aDeg, 0)}°, B toward ${fig(f4.bDeg, 0)}° on the rotor at rotor angle 0.`,
      `Balance: M mass m r = U_z ÷ ${c4.planes[1]} = ${fig(b4.M.mr, 0)} kg·mm at ${fig(b4.M.deg, 0)}°; L mass the opposite, ${fig(b4.L.mr, 0)} kg·mm at ${fig(b4.L.deg, 0)}°. At ${c4.balanceMm} mm: ${fig(b4.L.kg, 2)} kg each. One mass would not do: it would add to U, and the shaft would roll on the knife edges again.`,
      `Answer. Balanced at rest, not when running. ${fig(f4.a, 0)} N at each bearing, opposite. Balance ${fig(b4.L.kg, 3)} kg at ${fig(b4.L.deg, 0)}° in L and ${fig(b4.M.kg, 3)} kg at ${fig(b4.M.deg, 0)}° in M.`,
      `What it means. The knife-edge test passed, yet each bearing is pushed with ${fig(f4.a, 0)} N, and the direction of that push goes round ${fig(c4.rpm / 60, 0)} times a second.`,
    ] }],
    explanation: '',
  },
];

// ---- Practice problems -----------------------------------------------------------------------------------------------------------------

export const practice: readonly GearProblem[] = [
  {
    id: 'D08-P005', kind: 'practice', slip: 'Fill the table first: m r, arm and m r × arm, then the x and y parts of each.',
    prompt: `Three masses on a shaft. Balance planes and bearings at ${c5.planes[0]} and ${c5.planes[1]} mm. The balance masses go at ${c5.balanceMm} mm. Speed ${c5.rpm} rev/min. Find the balance masses and their angles, and the force on each bearing before balancing.`,
    given: massLines(c5.masses),
    fields: [...balanceFields(b5), ...loadFields(f5)],
    hint: hintOf('D08-P005'),
    methods: [{ name: 'Full solution', steps: [
      `${armLine(s5)}.`,
      `Couple polygon: x = ${added(s5.ax, places(0))} = ${fig(s5.uzx, 0)}; y = ${added(s5.ay, figures(4))} = ${sig(s5.uzy, 4)} kg·mm²: U_z = ${sig(s5.uz, 4)} kg·mm² at ${deg1(s5.uzDeg)}°.`,
      `M mass: ${sig(s5.uz, 4)} ÷ ${c5.planes[1]} = ${sig(b5.M.mr, 4)} kg·mm at ${deg1(b5.M.deg)}°; ${sig(b5.M.mr, 4)} ÷ ${c5.balanceMm} = ${sig(b5.M.kg)} kg.`,
      `Force: x = ${added(s5.xs, places(2))} = ${fig(s5.ux, 2)}; y = ${added(s5.ys, places(2))} = ${fig(s5.uy, 2)} kg·mm: U = ${sig(s5.u, 4)} kg·mm at ${deg1(s5.uDeg)}°.`,
      `L mass: −U − M = ${sig(b5.L.mr, 4)} kg·mm at ${deg1(b5.L.deg)}°; ${fig(b5.L.kg, 3)} kg.`,
      `Bearings, at ω = ${omega(c5.rpm, 2)} rad/s: ${fig(f5.a, 0)} N at A and ${fig(f5.b, 0)} N at B.`,
    ] }],
    explanation: 'The couple polygon gives the M mass and the force polygon, with that mass in it, gives the L mass.',
    advice: {
      massL: wrong(MASS_HELP,
        [slip5.L.kg, `Divide U_z by the distance from L to M, ${c5.planes[1]} mm, not by the z of the last mass, ${c5.masses[2].z} mm.`],
        [slip5NoM.massKg, 'Put the M balance arrow into the force sum before you close it.']),
      angleL: wrong(ANGLE_HELP, [degrees(slip5NoM.angleRad), 'Put the M balance arrow into the force sum before you close it.']),
      massM: wrong(MASS_HELP, [slip5.M.kg, `Divide U_z by the distance from L to M, ${c5.planes[1]} mm, not by the z of the last mass, ${c5.masses[2].z} mm.`]),
      angleM: wrong(ANGLE_HELP), forceA: wrong(FORCE_HELP), forceB: wrong(FORCE_HELP),
    },
  },
  {
    id: 'D08-P006', kind: 'practice', slip: DRAW_HELP,
    prompt: `Three masses on a shaft. Balance planes L at ${c6.planes[0]} and M at ${c6.planes[1]} mm. The balance masses go at ${c6.balanceMm} mm. Build both polygons with the drawing kit and find the two balance masses and their angles.`,
    given: [...massLines(c6.masses), `Couple polygon: ${k6.coupleScaleText}`, `Force polygon: ${k6.forceScaleText}`],
    fields: balanceFields(b6),
    hint: hintOf('D08-P006'),
    methods: [{ name: 'Full solution', steps: [
      `${armLine(s6)}. Couple arrows ${list(k6.couple.map((t) => fig(t.lengthU, 1)))} units at ${list(c6.masses.map((g) => `${g.deg}°`))}, heads at ${list(k6.coupleHeads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`))} units.`,
      `The closing side back to O measures ${fig(s6.uz / c6.unitKgmm2, 1)} units at ${deg1(b6.M.deg)}° (${fig(s6.uz / c6.unitKgmm2, 3)} with one more figure): ${fig(s6.uz, 0)} kg·mm², and ÷ ${fig(k6.gapMm, 0)} = ${fig(b6.M.mr, 2)} kg·mm.`,
      `Force arrows ${list(k6.force.map((t) => fig(t.lengthU, 0)))} units at ${list(c6.masses.map((g) => `${g.deg}°`))}, then the M arrow, ${fig(b6.M.mr / c6.unitKgmm, 1)} units at ${deg1(b6.M.deg)}°; heads at ${list([...k6.forceHeads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`), `(${headAfterM(s6, b6, c6.unitKgmm).map((v) => fig(v, 1)).join(', ')})`])} units.`,
      `The closing side back to O measures ${fig(b6.L.mr / c6.unitKgmm, 2)} units at ${deg1(b6.L.deg)}°: ${fig(b6.L.mr, 2)} kg·mm.`,
      `Masses: ${fig(b6.L.mr, 2)} ÷ ${c6.balanceMm} = ${fig(b6.L.kg, 3)} kg in L, and ${fig(b6.M.mr, 2)} ÷ ${c6.balanceMm} = ${fig(b6.M.kg, 3)} kg in M.`,
    ] }],
    explanation: 'The closing side of each polygon, drawn back to the start, is the balance in the other plane.',
    advice: drawnAdvice(),
  },
  {
    id: 'D08-P007', kind: 'practice', slip: 'About plane M the arm of a mass is its z minus the z of plane M.',
    prompt: `Three masses on a shaft. Balance planes L at ${c7.planes[0]} and M at ${c7.planes[1]} mm. The balance masses go at ${c7.balanceMm} mm. Find both balance masses and their angles, taking moments about plane M.`,
    given: massLines(c7.masses),
    fields: balanceFields(b7),
    hint: hintOf('D08-P007'),
    methods: [{ name: 'Full solution', steps: [
      `m r = ${whole(s7.mr)} kg·mm; m r × arm about M = ${s7.mrArm.map((v) => fig(v, 0)).join(', ')} kg·mm².`,
      `Couple polygon: x = ${added(s7.ax, figures(4))} = ${sig(s7.uzx, 4)}; y = ${added(s7.ay, figures(4))} = ${sig(s7.uzy, 4)} kg·mm²: U_z = ${sig(s7.uz, 4)} kg·mm² at ${deg1(s7.uzDeg)}°.`,
      `L mass: ${sig(s7.uz, 4)} ÷ ${c7.planes[1] - c7.planes[0]} = ${sig(b7.L.mr, 4)} kg·mm at ${deg1(b7.L.deg)}°; ${sig(b7.L.mr, 4)} ÷ ${c7.balanceMm} = ${sig(b7.L.kg)} kg.`,
      `Force: U = ${sig(s7.u)} kg·mm at ${deg1(s7.uDeg)}°. M mass: −U − L = ${sig(b7.M.mr)} kg·mm at ${deg1(b7.M.deg)}°; ${sig(b7.M.kg)} kg.`,
      `Moments about L give the same two masses, although U_z about L, ${sig(s7L.uz, 4)} kg·mm² at ${deg1(s7L.uzDeg)}°, is not U_z about M.`,
    ] }],
    explanation: 'About plane M the couple polygon gives the L mass, and the same two masses come out as about any plane.',
    advice: {
      massL: wrong(MASS_HELP, [slip7.L.kg, `The arm is z minus ${c7.planes[1]} mm, the distance from plane M. You have used z itself.`]),
      angleL: wrong(ANGLE_HELP, [wrapDeg(b7.L.deg + 180), 'About M the L mass has a negative arm, so it points along U_z, not along the closing side of the couple polygon.']),
      massM: wrong(MASS_HELP), angleM: wrong(ANGLE_HELP),
    },
  },
  {
    id: 'D08-P008', kind: 'practice', slip: 'Three equal m r 120° apart: the force polygon is a closed triangle.',
    prompt: `Three equal masses on a shaft. Balance planes and bearings at ${c8.planes[0]} and ${c8.planes[1]} mm. The balance masses go at ${c8.balanceMm} mm. Speed ${c8.rpm} rev/min. Is the shaft balanced at rest, and when running? Find the force on each bearing and how the two forces are directed, then the balance masses and their angles, and say why one mass would not do.`,
    given: massLines(c8.masses),
    fields: [
      choice('rest', '(a) Is it balanced at rest?', YES_NO, yesNo(s8.d.forceBalanced)),
      choice('running', '(b) Is it balanced when running?', YES_NO, yesNo(s8.d.forceBalanced && s8.d.coupleBalanced)),
      forceField('force', '(c) Force on each bearing', f8.a), choice('direction', '(c) The two forces are', DIRECTIONS, directionIndex(s8.d.forceBalanced)),
      ...balanceFields(b8).map((f) => ({ ...f, label: `(d) ${f.label}` })),
      choice('reason', '(d) Why would one mass not do?', [
        'One mass would add to U, so the force polygon, now closed, would open again.',
        'One mass would have to be too heavy to fit.',
        'One mass cannot be set at the angle that is needed.',
      ], 0),
    ],
    hint: hintOf('D08-P008'),
    methods: [{ name: 'Full solution', steps: [
      `(a) m r = ${fig(s8.mr[0]!, 0)} kg·mm each, 120° apart, so U = 0: yes.`,
      `(b) m r × arm about L = ${list(s8.mrArm.map((v) => fig(v, 0)))} kg·mm²: U_z = ${sig(s8.uz, 4)} kg·mm² at ${fig(s8.uzDeg, 0)}°, not zero: no.`,
      `(c) ω = ${omega(c8.rpm, 2)} rad/s; couple = ${omega(c8.rpm, 2)}² × ${sig(s8.uzM, 5)} = ${fig(s8.d.coupleMoment, 2)} N·m; each bearing ${fig(s8.d.coupleMoment, 2)} ÷ ${fig((c8.bearings[1] - c8.bearings[0]) / 1000, 3)} = ${fig(f8.a, 1)} N, in opposite directions.`,
      `(d) The M mass: m r = ${sig(s8.uz, 4)} ÷ ${c8.planes[1]} = ${sig(b8.M.mr, 4)} kg·mm at ${fig(b8.M.deg, 0)}°; the L mass the opposite, at ${fig(b8.L.deg, 0)}°. At ${c8.balanceMm} mm: ${fig(b8.L.kg, 3)} kg each. One mass would add to U and open the force polygon again (choice 1).`,
    ] }],
    explanation: 'Balanced at rest but not running: a pure couple, which needs two balance masses.',
    advice: {
      rest: ['', 'Draw the three m r arrows head to tail, and see where the last head lands.'],
      running: ['Running needs the couple polygon to close as well. Work out m r × arm for each mass and add the arrows.', ''],
      force: wrong('Work out the couple first, then divide it by the distance between the bearings.'),
      direction: [DIRECTION_HELP, ''],
      ...balanceAdvice(),
      reason: ['', ONE_MASS_HELP, ONE_MASS_HELP],
    },
  },
];

// ---- Assessment ------------------------------------------------------------------------------------------------------------------------

export const ASSESSMENT_NOTE = 'Eight questions, two for each thing you set out to learn. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.';
export const SOLVE_NOTE: readonly string[] = [
  'The methods of this topic, and where each is worked and practised: two balance masses from a table of m r and m r × arm, by parts (worked example 1, practice 1); two balance masses by drawing the couple polygon, then the force polygon (worked example 2, practice 2); masses outside the planes, and moments about another plane (worked example 3, practice 3); the force on each bearing, by sharing each pull in Concept 6, and with the bearings in the balance planes (worked examples 1, 3 and 4, practice 1 and 4); telling whether a shaft is unbalanced, balanced at rest only, or fully balanced (worked example 4, practice 4).',
  'In every problem z is the position of a mass along the shaft, measured from z = 0 (at bearing A, where there are bearings), positive to the right; a mass to the left of that point has a negative z. The arm of a mass is its z minus the z of the reference plane. Angles are measured counter-clockwise from the 0° line, seen from the right-hand end.',
  'Working values are shown to about four figures but carried in full, so your last figure may differ by one.',
  'How answers are checked: a number is accepted if it is within 0.5 % of the answer plus a small fixed amount; an angle within 0.5° either way. Type answers in the unit shown beside the box. Drawing readings are checked against your own drawing.',
];

const AFTER_HELP = 'Balancing in two planes closes both polygons. Think what two closed polygons send to the bearings.';

const question = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], slip: string, explanation: string, advice: NonNullable<GearProblem['advice']>, given?: string[]): GearProblem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, advice, hint: hintOf(id), ...(given ? { given } : {}) });

/** The two masses of a shaft of question 1, which share one plane when their z agree. */
const pairLine = (name: string, masses: readonly Given[]): string => {
  const [a, b] = [masses[0]!, masses[1]!];
  return a.z === b.z
    ? `Shaft ${name}: ${massKg(a.kg)} at ${a.mm} mm, ${a.deg}°, and ${massKg(b.kg)} at ${b.mm} mm, ${b.deg}°, both at z = ${a.z} mm.`
    : `Shaft ${name}: ${massKg(a.kg)} at ${a.mm} mm, ${a.deg}°, at z = ${a.z} mm, and ${massKg(b.kg)} at ${b.mm} mm, ${b.deg}°, at ${b.z} mm.`;
};
const COMPARE_FIRST = 'Compare the m r first: does the force polygon close?';
/** One reply for each wrong option of a shaft of question 1; the right one has none. */
const shaftReplies = (name: 'P' | 'Q' | 'R'): readonly string[] => {
  const replies = {
    P: [COMPARE_FIRST, 'Look where the two masses are along the shaft, and work out the arm between them.', ''],
    Q: [COMPARE_FIRST, '', 'Fully balanced needs the couple to vanish too. Look where the two masses are along the shaft.'],
    R: ['', 'Equal masses are not enough: work out m r for each of the two.', 'Equal masses are not enough: work out m r for each of the two.'],
  };
  return replies[name];
};
const shaftNames = ['P', 'Q', 'R'] as const;

export const items: readonly GearProblem[] = [
  question('D08-P101', 'LO1',
    'Classify each shaft as unbalanced, balanced at rest only, or fully balanced.',
    shaftNames.map((n) => choice(`shaft${n}`, `Shaft ${n}`, STATES, stateIndex(s101[n].d.balanceState))),
    COMPARE_FIRST,
    `P: m r ${list(s101.P.mr.map((v) => fig(v, 0)))} kg·mm, opposite and in one plane: fully balanced. Q: m r ${list(s101.Q.mr.map((v) => fig(v, 0)))} kg·mm, opposite but ${c101.Q[1].z - c101.Q[0].z} mm apart: balanced at rest only, with U_z = ${sig(s101.Q.uz, 4)} kg·mm². R: m r ${list(s101.R.mr.map((v) => fig(v, 0)))} kg·mm: unbalanced, U = ${fig(s101.R.u, 0)} kg·mm at ${fig(s101.R.uDeg, 0)}°.`,
    Object.fromEntries(shaftNames.map((n) => [`shaft${n}`, shaftReplies(n)])),
    shaftNames.map((n) => pairLine(n, c101[n]))),
  question('D08-P102', 'LO1',
    `Build the force polygon at ${k102.forceScaleText} and the couple polygon about the plane at z = ${c102.planes[0]} at ${k102.coupleScaleText} for these three masses, with the drawing kit. Say whether each polygon closes, give U_z from the start to the last head, and classify the shaft.`,
    [
      choice('forceCloses', 'Does the force polygon close?', YES_NO, yesNo(s102.d.forceBalanced)),
      choice('coupleCloses', 'Does the couple polygon close?', YES_NO, yesNo(s102.d.coupleBalanced)),
      field('couple', 'Size of U_z, from the start to the last head', 'kg·mm²', s102.uz, 0, ATOL.kgmm2),
      angle('coupleAngle', 'Angle of U_z', s102.uzDeg),
      choice('state', 'The shaft is', STATES, stateIndex(s102.d.balanceState)),
    ],
    'Turn an arrow round only when its arm is negative.',
    `Force arrows ${list(k102.force.map((t) => fig(t.lengthU, 0)))} units at ${list(c102.masses.map((g) => `${g.deg}°`))}: they close. Couple arrows ${list(k102.couple.map((t) => fig(t.lengthU, 0)))} units, heads at ${list(k102.coupleHeads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`))} units: from the start to the last head is ${fig(s102.uz / c102.unitKgmm2, 1)} units at ${deg1(s102.uzDeg)}°, so U_z = ${fig(s102.uz, 0)} kg·mm². Balanced at rest only.`,
    {
      forceCloses: ['', 'Add the three m r arrows head to tail and see where the last head lands.'],
      coupleCloses: ['Draw the couple arrows head to tail, and see whether the last head comes back to the start.', ''],
      couple: wrong('Check each couple arrow: its length is m r × arm, and it is turned round only for a negative arm.',
        [slip102.uz, `Its arm is positive, so its arrow points along the mass, at ${c102.masses[c102.slipArrow - 1]!.deg}°.`]),
      coupleAngle: wrong('Measure from the start to the last head, counter-clockwise from the 0° line.',
        [slip102.uzDeg, `Its arm is positive, so its arrow points along the mass, at ${c102.masses[c102.slipArrow - 1]!.deg}°.`]),
      state: ['A shaft is unbalanced only if its force polygon does not close. Look at yours.', '', 'Fully balanced needs both polygons to close. Look at your couple polygon.'],
    },
    massLines(c102.masses)),
  question('D08-P103', 'LO2',
    `The balance planes are L at ${c103.planes[0]} mm and M at ${c103.planes[1]} mm; both balance masses go at ${c103.balanceMm} mm. Find the two balance masses and their angles.`,
    balanceFields(b103),
    'Measure the arms from plane L, and add the M balance arrow before you close the force polygon.',
    `m r ${list(s103.mr.map((v) => fig(v, 0)))} kg·mm. U_z about L = ${sig(s103.uz, 4)} kg·mm² at ${deg1(s103.uzDeg)}°, so M: ${fig(b103.M.mr, 2)} kg·mm at ${deg1(b103.M.deg)}°, ${fig(b103.M.kg, 3)} kg. U = ${sig(s103.u, 4)} kg·mm at ${deg1(s103.uDeg)}°, so L: ${fig(b103.L.mr, 2)} kg·mm at ${deg1(b103.L.deg)}°, ${fig(b103.L.kg, 3)} kg.`,
    {
      massL: wrong(MASS_HELP, [slip103NoM.massKg, 'Add the M balance arrow to the force polygon before you close it.']),
      angleL: wrong(ANGLE_HELP, [wrapDeg(b103.L.deg + 180), 'The balance arrow closes the polygon: it points back to the start.']),
      massM: wrong(MASS_HELP, [slip103.M.kg, 'Measure the arms from plane L, not from z = 0.']),
      angleM: wrong(ANGLE_HELP, [wrapDeg(b103.M.deg + 180), 'The balance arrow closes the polygon: it points back to the start.']),
    },
    massLines(c103.masses)),
  question('D08-P104', 'LO2',
    `One mass sits beyond plane M, which is at ${c104.planes[1]} mm. Plane L is at ${c104.planes[0]}. Both balance masses go at ${c104.balanceMm} mm. Taking moments about plane M, find both.`,
    balanceFields(b104),
    'About plane M the arm of a mass is its z minus the z of plane M.',
    `m r ${list(s104.mr.map((v) => fig(v, 0)))} kg·mm; m r × arm about M = ${list(s104.mrArm.map((v) => fig(v, 0)))} kg·mm²; U_z = ${fig(s104.uz, 1)} kg·mm² at ${deg1(s104.uzDeg)}°. L: ${fig(b104.L.mr, 2)} kg·mm at ${deg1(b104.L.deg)}°, ${fig(b104.L.kg, 3)} kg. U = ${sig(s104.u, 4)} kg·mm at ${deg1(s104.uDeg)}°, so M: ${fig(b104.M.mr, 2)} kg·mm at ${deg1(b104.M.deg)}°, ${fig(b104.M.kg, 3)} kg.`,
    {
      massL: wrong('Check the arithmetic: any reference plane gives the same balance masses.',
        [slip104.L.kg, `The ${massKg(c104.masses[1].kg)} mass is on the L side of plane M: its arm is ${fig(s104.arm[1]!, 0)} mm and its couple arrow points the other way.`]),
      angleL: wrong(ANGLE_HELP, [slip104.L.deg, `The ${massKg(c104.masses[1].kg)} mass is on the L side of plane M: its arm is ${fig(s104.arm[1]!, 0)} mm and its couple arrow points the other way.`]),
      massM: wrong('Check the arithmetic: any reference plane gives the same balance masses.'), angleM: wrong(ANGLE_HELP),
    },
    massLines(c104.masses)),
  question('D08-P105', 'LO3',
    `A shaft on bearings at ${c105.bearings[0]} and ${c105.bearings[1]} mm runs at ${c105.rpm} rev/min. Find the force on each bearing. After the shaft is balanced in two planes, what does each bearing feel at the same speed?`,
    [
      forceField('forceA', `Force on bearing A (at ${c105.bearings[0]})`, f105.a), forceField('forceB', `Force on bearing B (at ${c105.bearings[1]} mm)`, f105.b),
      choice('after', 'After balancing in two planes, each bearing feels', ['Nothing', 'Half as much', 'The same as before'], after105.residualForceBalanced && after105.residualCoupleBalanced ? 0 : 2),
    ],
    'Share each pull between the two bearings like a load on a beam.',
    `m r ${list(s105.mr.map((v) => fig(v, 0)))} kg·mm. Shares on B: ${list(c105.masses.map((g) => fig((g.z - c105.bearings[0]) / (c105.bearings[1] - c105.bearings[0]), 3)))}. Added as arrows, B carries an m r of ${sig(kgmm(f105.b / speedOf(c105.rpm) ** 2), 4)} kg·mm and A ${sig(kgmm(f105.a / speedOf(c105.rpm) ** 2), 4)} kg·mm. Times ${omega(c105.rpm, 1)}²: ${sig(f105.a)} N at A, ${sig(f105.b)} N at B. After two-plane balancing each bearing feels nothing.`,
    {
      forceA: wrong(FORCE_HELP,
        [f105.b, `The mass at ${c105.masses[1].z} mm is near bearing B, so B takes most of its pull.`],
        [f105.total / 2, 'The pulls are not shared equally: it depends where each mass is.']),
      forceB: wrong(FORCE_HELP,
        [f105.a, `The mass at ${c105.masses[1].z} mm is near bearing B, so B takes most of its pull.`],
        [f105.total / 2, 'The pulls are not shared equally: it depends where each mass is.']),
      after: ['', AFTER_HELP, AFTER_HELP],
    },
    massLines(c105.masses)),
  question('D08-P106', 'LO3',
    `Two equal masses are on a shaft with bearings at ${c106.bearings[0]} and ${c106.bearings[1]} mm. Find the force on each bearing at ${c106.rpm} rev/min, and say how the two forces are directed.`,
    [forceField('force', 'Force on each bearing', f106.a), choice('direction', 'The two forces are', DIRECTIONS, directionIndex(s106.d.forceBalanced))],
    'The m r cancel: only a couple is left.',
    `m r = ${fig(s106.mr[0]!, 0)} kg·mm each; U_z = ${fig(s106.mr[0]!, 0)} × ${c106.masses[1].z - c106.masses[0].z} = ${fig(s106.uz, 0)} kg·mm². ω = ${omega(c106.rpm, 1)} rad/s; couple ${fig(s106.d.coupleMoment, 0)} N·m; ÷ ${fig((c106.bearings[1] - c106.bearings[0]) / 1000, 1)} m = ${fig(f106.a, 0)} N at each bearing, in opposite directions.`,
    {
      force: wrong('Each bearing force is the couple divided by the distance between the bearings.',
        [slip106Speed, 'Change rev/min to rad/s first.'],
        [slip106Arm, `The couple arm is the distance between the masses, ${c106.masses[1].z - c106.masses[0].z} mm; the bearing span is ${c106.bearings[1] - c106.bearings[0]} mm.`]),
      direction: [DIRECTION_HELP, ''],
    },
    massLines(c106.masses)),
  question('D08-P107', 'LO4',
    `A worker balances this shaft with one mass in plane L at z = ${c107.planes[0]} mm, using the one-plane rule, so that the force polygon closes: ${sig(one107.massKg, 4)} kg at ${c107.balanceMm} mm, ${fig(degrees(one107.angleRad), 0)}°. The bearings are at ${c107.bearings[0]} and ${c107.bearings[1]} mm; the speed is ${c107.rpm} rev/min. Does the shaft now roll on knife edges? What couple is left, and what force does each bearing feel?`,
    [
      choice('rolls', 'Does the shaft now roll on knife edges?', YES_NO, yesNo(!after107.residualForceBalanced)),
      field('couple', 'Couple that is left', 'N·m', q107.residualCoupleVector!, 0, ATOL.newtonMetres),
      forceField('force', 'Force on each bearing', numberOf(after107.residualBearingForceA)),
      choice('direction', 'The two forces are', DIRECTIONS, directionIndex(after107.residualForceBalanced)),
    ],
    'The one-plane rule removes the force, not the couple.',
    `U = 0, so it does not roll. About L: m r × arm = ${list(s107.mrArm.map((v, i) => `${fig(v, 0)} kg·mm² at ${c107.masses[i]!.deg}°`))}, U_z = ${sig(kgmm2(after107.residualCouple!), 4)} kg·mm². ω = ${omega(c107.rpm, 1)} rad/s; couple ${fig(q107.residualCoupleVector!, 0)} N·m; ÷ ${fig((c107.bearings[1] - c107.bearings[0]) / 1000, 1)} m = ${fig(numberOf(after107.residualBearingForceA), 0)} N at each bearing, in opposite directions.`,
    {
      rolls: ['Gravity can turn a shaft only if its m r arrows leave a total. Think what the one-plane mass does to that total.', ''],
      couple: wrong('Take the couple about L, where the new mass has no arm, then multiply U_z by ω².',
        [0, 'The force polygon closes, but the masses are at different places along the shaft: a couple remains.']),
      force: wrong('Each bearing force is the couple divided by the distance between the bearings.'),
      direction: [DIRECTION_HELP, ''],
    },
    massLines(c107.masses)),
  question('D08-P108', 'LO4',
    `With balance planes at ${c108.wide[0]} and ${c108.wide[1]} mm, each balance mass at ${c108.balanceMm} mm is ${fig(wide108.L.kg, 3)} kg. What is each balance mass if the planes are moved to ${c108.close[0]} and ${c108.close[1]} mm? Can the two planes both be at ${(c108.close[0] + c108.close[1]) / 2} mm?`,
    [
      field('mass', 'Each balance mass', 'kg', close108.L.kg, 2, ATOL.kg),
      choice('same', `Can the two planes both be at ${(c108.close[0] + c108.close[1]) / 2} mm?`, [
        'No: two masses in one plane can only add a force there; they cannot make a couple.',
        'Yes, with large enough masses.',
      ], typeof one108.d.correctionMassL === 'number' ? 1 : 0),
    ],
    'The closer the planes, the larger the masses must be to make the same couple.',
    `m r = ${sig(s108.uz, 4)} ÷ ${c108.close[1] - c108.close[0]} = ${fig(close108.L.mr, 0)} kg·mm in each plane: ${fig(close108.L.kg, 2)} kg, ${fig(close108.L.kg / wide108.L.kg, 0) === '6' ? 'six' : fig(close108.L.kg / wide108.L.kg, 0)} times as much. At ${(c108.close[0] + c108.close[1]) / 2} mm, no: the first answer.`,
    {
      mass: wrong('U_z must now be made over the shorter distance between the planes.', [wide108.L.kg, 'The closer the planes, the larger the masses must be to make the same couple.']),
      same: ['', 'Think what arm the two balance masses would have between them if both stood in one plane.'],
    },
    massLines(c108.masses)),
];
