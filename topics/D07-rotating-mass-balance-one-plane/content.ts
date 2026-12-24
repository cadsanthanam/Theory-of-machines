// D07 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// The wording is the audited lesson manuscript (draft/content.md). Each case states its givens once; every other number a learner reads
// or is marked against is computed from them by model.ts. tests/content.test.ts compares each one with draft/fixtures.json, which the
// independent Python reference writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { ChoiceField, NumberField } from '../../src/shared/learning/grade';
import { forceAtSpeed, speedForForce, unbalanceFromForce } from './model';
import type { Correction, Params, PointMass } from './model';
import { arrowHint, at, constructionOf, degrees, fig, kgmm, mm, numberOf, radians, rpmOf, sig, solved, speedOf, wrapDeg } from './view';

// ---- The givens ----------------------------------------------------------------------------------------------------------------------

/** A mass of a case as the text states it: kilograms, millimetres from the axis, degrees counter-clockwise from the 0° line. */
export interface Given { readonly kg: number; readonly mm: number; readonly deg: number }
const given = (kg: number, radiusMm: number, deg: number): Given => ({ kg, mm: radiusMm, deg });
const point = (g: Given): PointMass => ({ massKg: g.kg, radiusM: g.mm / 1000, angleRad: radians(g.deg) });
/** An unbalance that a question gives whole, as one effective mass with that m r on a 100 mm circle. */
const measured = (gmm: number, deg: number): Given => given(gmm / 1e5, 100, deg);
const ON_RADIUS = (radiusMm: number, kind: Correction['kind'] = 'add'): Correction => ({ kind, given: 'radius', radiusM: radiusMm / 1000 });
const OF_MASS = (massKg: number): Correction => ({ kind: 'add', given: 'mass', massKg });

/** The givens of every problem. */
export const CASES = {
  P001: { masses: [given(1.2, 100, 30), given(0.8, 140, 100), given(1.5, 90, 200), given(0.6, 120, 300)], balanceMm: 150, rpm: 450 },
  P002: { masses: [given(1.5, 80, 20), given(1.0, 90, 75), given(0.8, 100, 160)], balanceMm: 120, unitKgmm: 2 },
  P003: { gmm: 2400, deg: 75, removeMm: 90, addMm: 120, readyG: 30, rpm: 3000 },
  P004: { forceN: 45, rpm: 900, newRpm: [1800, 600], targetN: 125 },
  P005: { masses: [given(0.5, 200, 0), given(0.7, 150, 135), given(0.4, 250, 250)], balanceMm: 180, rpm: 900 },
  P006: { masses: [given(1.2, 70, 300), given(0.9, 100, 10), given(0.6, 150, 100)], balanceMm: 100, unitKgmm: 1.5 },
  P007: { masses: [given(3, 120, 40), given(2, 150, 160)], balanceKg: 2.5, balanceMm: 100 },
  P008: { gmm: 850, deg: 130, rpm: 3000, raise: 0.2, limitN: 50, drillMm: 100 },
  P101: { masses: [given(0.6, 110, 25), given(0.45, 140, 150), given(0.8, 75, 290)] },
  P102: { masses: [given(1.0, 80, 40), given(1.2, 60, 130), given(0.5, 140, 215)], unitKgmm: 1 },
  P103: { masses: [given(2.5, 90, 70), given(1.8, 110, 200)], balanceMm: 140 },
  P104: { masses: [given(0.4, 150, 0), given(0.3, 200, 90)], options: [given(0.566, 150, 225), given(0.566, 150, 45), given(0.7, 150, 225), given(0.566, 150, 180), given(0.283, 300, 225)] },
  P105: { forceN: 96, rpm: 1500, newRpm: [2250, 750] },
  P106: { kgmm: 18, limitN: 200 },
  P107: { discA: [given(0.3, 100, 0), given(0.2, 150, 180)], discB: [given(0.3, 100, 0), given(0.2, 100, 180)] },
  P108: { kgmm: 12, deg: 0 },
} as const;

/** The model's case for a list of givens. */
export const paramsOf = (masses: readonly Given[], correction: Correction = ON_RADIUS(150), rpm = 0, trial?: PointMass): Params =>
  ({ masses: masses.map(point), speedRadPerS: speedOf(rpm), correction, ...(trial ? { trialMass: trial } : {}) });

// ---- What the model gives for them ---------------------------------------------------------------------------------------------------

/** The unbalance of a case in the units of the page. */
function unbalanceOf(masses: readonly Given[]) {
  const d = solved(paramsOf(masses));
  return {
    mr: d.massRadius.map(kgmm), xs: d.massRadiusX.map(kgmm), ys: d.massRadiusY.map(kgmm), sum: kgmm(d.sumMassRadius),
    x: kgmm(d.unbalanceX), y: kgmm(d.unbalanceY), size: kgmm(d.unbalance), deg: d.balanced ? NaN : degrees(numberOf(d.unbalanceAngle)), kgM: d.unbalance,
  };
}
/** The balance mass at a radius: its mass in kg and its angle. */
function balanceAt(masses: readonly Given[], radiusMm: number, kind: Correction['kind'] = 'add') {
  const d = solved(paramsOf(masses, ON_RADIUS(radiusMm, kind)));
  return { kg: numberOf(d.correctionMass), deg: degrees(numberOf(d.correctionAngle)) };
}
const forceOf = (masses: readonly Given[], rpm: number): number => solved(paramsOf(masses, ON_RADIUS(150), rpm)).rotatingForce;
const momentOf = (masses: readonly Given[]): number => solved(paramsOf(masses)).greatestWeightMoment;
const unbalanceAt = (forceN: number, rpm: number): number => numberOf(unbalanceFromForce(forceN, speedOf(rpm)));

const c1 = CASES.P001, u1 = unbalanceOf(c1.masses), b1 = balanceAt(c1.masses, c1.balanceMm), f1 = forceOf(c1.masses, c1.rpm);
/** The exact balance mass of problem 1 fitted: its two parts close the arrows. */
const closed1 = solved(paramsOf(c1.masses, ON_RADIUS(c1.balanceMm), c1.rpm, { massKg: b1.kg, radiusM: c1.balanceMm / 1000, angleRad: radians(b1.deg) }));
const bx1 = kgmm(closed1.residualX!) - u1.x, by1 = kgmm(closed1.residualY!) - u1.y;
const c2 = CASES.P002, u2 = unbalanceOf(c2.masses), b2 = balanceAt(c2.masses, c2.balanceMm), k2 = constructionOf(paramsOf(c2.masses), c2.unitKgmm);
const c3 = CASES.P003, m3 = [measured(c3.gmm, c3.deg)], remove3 = balanceAt(m3, c3.removeMm, 'remove'), add3 = balanceAt(m3, c3.addMm);
const ready3 = solved(paramsOf(m3, OF_MASS(c3.readyG / 1000))), readyMm3 = mm(numberOf(ready3.correctionRadius));
const force3 = forceOf(m3, c3.rpm), moment3 = momentOf(m3), rest3 = at(paramsOf(m3), 0), turn3 = Math.abs(degrees(numberOf(rest3.turnToRest)));
const c4 = CASES.P004, u4 = unbalanceAt(c4.forceN, c4.rpm), force4 = c4.newRpm.map((n) => forceAtSpeed(u4, speedOf(n))), rpm4 = rpmOf(numberOf(speedForForce(u4, c4.targetN)));
const c5 = CASES.P005, u5 = unbalanceOf(c5.masses), b5 = balanceAt(c5.masses, c5.balanceMm), f5 = forceOf(c5.masses, c5.rpm);
const c6 = CASES.P006, u6 = unbalanceOf(c6.masses), b6 = balanceAt(c6.masses, c6.balanceMm), k6 = constructionOf(paramsOf(c6.masses), c6.unitKgmm);
const c7 = CASES.P007, u7 = unbalanceOf(c7.masses), given7 = solved(paramsOf(c7.masses, OF_MASS(c7.balanceKg)));
const radius7 = mm(numberOf(given7.correctionRadius)), deg7 = degrees(numberOf(given7.correctionAngle)), b7 = balanceAt(c7.masses, c7.balanceMm), moment7 = momentOf(c7.masses);
const c8 = CASES.P008, m8 = [measured(c8.gmm, c8.deg)], u8 = unbalanceOf(m8).kgM, f8 = forceOf(m8, c8.rpm), f8b = forceOf(m8, c8.rpm * (1 + c8.raise));
const w8 = numberOf(speedForForce(u8, c8.limitN)), rpm8 = rpmOf(w8), drill8 = balanceAt(m8, c8.drillMm, 'remove');
const a1 = unbalanceOf(CASES.P101.masses);
const c102 = CASES.P102, a2 = unbalanceOf(c102.masses), k102 = constructionOf(paramsOf(c102.masses), c102.unitKgmm);
const c103 = CASES.P103, a3 = unbalanceOf(c103.masses), b103 = balanceAt(c103.masses, c103.balanceMm);
const c104 = CASES.P104, a4 = unbalanceOf(c104.masses), want104 = balanceAt(c104.masses, c104.options[0].mm);
/** What each offered placement leaves of the shake. An option printed to three figures leaves a hair, which counts as balanced. */
const shares104 = c104.options.map((g) => numberOf(solved(paramsOf(c104.masses, ON_RADIUS(150), 0, point(g))).residualShare));
const BALANCES_BELOW = 0.01;
const c105 = CASES.P105, u105 = unbalanceAt(c105.forceN, c105.rpm), force105 = c105.newRpm.map((n) => forceAtSpeed(u105, speedOf(n)));
const c106 = CASES.P106, w106 = numberOf(speedForForce(c106.kgmm / 1000, c106.limitN)), rpm106 = rpmOf(w106);
const c107 = CASES.P107, discA = paramsOf(c107.discA), discB = paramsOf(c107.discB), uA = unbalanceOf(c107.discA), uB = unbalanceOf(c107.discB);
const releaseB = at(discB, 0), turnB = Math.abs(degrees(numberOf(releaseB.turnToRest)));
/** Where the 0° line of disc B comes to rest, in the fixed frame: 270° is straight down. */
const restLineB = wrapDeg(degrees(numberOf(solved(discB).restRotorAngle)));
const staysAnswer = solved(discA).balanced ? 0 : 1;
const lineAnswer = Math.abs(restLineB - 270) < 1 ? 0 : 1;
const c108 = CASES.P108, m108 = [measured(c108.kgmm * 1000, c108.deg)], release108 = at(paramsOf(m108), 0), moment108 = Math.abs(release108.weightMoment);
const balance108 = balanceAt(m108, 100);
const after108 = Math.abs(at(paramsOf(m108, ON_RADIUS(100), 0, { massKg: balance108.kg, radiusM: 0.1, angleRad: radians(balance108.deg) }), 0).weightMoment);
const senseIndex = (sense: string): number => (sense === 'clockwise' ? 0 : 1);

// ---- Fields, tolerances and feedback ---------------------------------------------------------------------------------------------------

/** The answer rule of SSOT 3.6: within atol plus 0.5 % of the answer. */
const RTOL = 0.005;
const ATOL = { kgmm: 0.05, kg: 0.0005, g: 0.5, mm: 0.5, deg: 0.5, newtons: 0.05, rpm: 0.5, newtonMetres: 0.0005 } as const;
const field = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number): NumberField =>
  num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
/** An angle is marked on the circle within 0.5°, with no relative part: the same direction a turn back or on is the same answer. */
const angle = (id: string, label: string, expected: number): NumberField =>
  num(id, label, '°', expected, Number.isInteger(Math.round(expected * 1e6) / 1e6) ? 0 : 1, { abs: ATOL.deg, also: [expected - 360, expected + 360] });
const sizeField = (value: number, decimals: number, label = 'Size of the unbalance') => field('unbalance', label, 'kg·mm', value, decimals, ATOL.kgmm);
const massField = (value: number, decimals: number, label = 'Balance mass') => field('balanceMass', label, 'kg', value, decimals, ATOL.kg);
const SENSES = ['Clockwise', 'Counter-clockwise'] as const;

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
/** A slip value as a learner may type it, rounded to figures that the tolerance of the field would miss. */
const rounded = (value: number, figures: number): number => Number(value.toPrecision(figures));
const SIZE_HELP = 'Work out m r for each mass first, then add the x parts and the y parts.';
const ANGLE_HELP = 'Take the quarter from the signs of the two parts, and measure counter-clockwise from the 0° line.';
const FORCE_HELP = 'The force is ω² |U|, with ω in rad/s and |U| in kg·m.';
const MASS_HELP = 'Only m r is fixed: divide |U| by the balance radius.';
const BALANCE_ANGLE_HELP = 'An added mass goes opposite U: turn the angle of U through 180°.';

// ---- Words from the numbers ------------------------------------------------------------------------------------------------------------

const kgText = (kg: number): string => (kg === 1 ? '1.0' : String(kg));
const massLine = (g: Given): string => `${kgText(g.kg)} kg at ${g.mm} mm, at ${g.deg}°`;
const list = (parts: readonly string[]): string => `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
/** "a + b − c", each to the same number of places. */
const added = (values: readonly number[], places: number): string =>
  values.map((v, i) => (i === 0 ? fig(v, places) : `${v < 0 ? ' − ' : ' + '}${fig(Math.abs(v), places)}`)).join('');
const products = (masses: readonly Given[], mr: readonly number[]): string => masses.map((g, i) => `${kgText(g.kg)} × ${g.mm} = ${fig(mr[i]!, 0)}`).join(', ');
/** ω in rad/s as the working prints it. */
const omega = (rpm: number): number => speedOf(rpm);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** A ratio of two whole givens in its lowest terms, as numerator and denominator. */
const lowest = (a: number, b: number): readonly [number, number] => [a / gcd(a, b), b / gcd(a, b)];
const PARTS_HINT = 'Make a table: m r, then m r cos θ and m r sin θ for each mass.';

export const TITLES: Readonly<Record<string, string>> = {
  'D07-P001': 'Four masses, by parts', 'D07-P002': 'Three masses, by drawing to scale', 'D07-P003': 'Add or remove?', 'D07-P004': 'A new speed, without finding U',
  'D07-P005': 'Three masses, by parts', 'D07-P006': 'Three masses, by drawing to scale', 'D07-P007': 'The mass is given, find the radius', 'D07-P008': 'A grinding wheel',
  'D07-P101': 'The unbalance of three masses', 'D07-P102': 'Build the polygon', 'D07-P103': 'Where does the balance go?', 'D07-P104': 'Which placements balance?',
  'D07-P105': 'A new speed', 'D07-P106': 'How fast may it run?', 'D07-P107': 'Two discs on knife edges', 'D07-P108': 'The turning moment on knife edges',
};
/** Shown under worked problem 1 only if the page can open that case in the Experiment. */
export const TRY_IN_LAB: Readonly<Record<string, string>> = {
  'D07-P001': `Open this case in the Experiment to watch the disc with these four masses turn at ${c1.rpm} rev/min. Then choose another speed and watch how the force changes.`,
};

/** Hints in order of help. A practice problem shows them on request; a question keeps them behind its hint control. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D07-P005': [PARTS_HINT, 'Both sums come out negative. Which quarter is the angle in?'],
  'D07-P006': [`Arrow lengths: m r divided by ${c6.unitKgmm} kg·mm per unit.`, 'The balance is the closing side drawn from the last head back to the start.'],
  'D07-P007': ['Only m r is fixed: r = |U| / m.', 'On knife edges the largest moment is g |U|, with |U| in kg·m.'],
  'D07-P008': [`Turn ${c8.gmm} g·mm into kg·m, and rev/min into rad/s, first.`, `${fig(1 + c8.raise, 1)} times the speed: how many times the force? For (d): taking material away is done on the heavy side.`],
  'D07-P101': ['m r first, then the x parts and the y parts.', 'Both sums are positive, so the angle is between 0° and 90°.'],
  'D07-P102': [arrowHint(k102, 2), 'The arrow and the tool you need are highlighted.', 'The correct arrow is drawn faintly for you to copy.'],
  'D07-P103': ['Find U by its parts first.', 'm_c = |U| / r_c, at the angle of U plus 180°.'],
  'D07-P104': [`Find U: it is ${sig(a4.size)} kg·mm at ${fig(a4.deg, 0)}°.`, 'What m r must the balance have, and at what angle?'],
  'D07-P105': ['The unbalance does not change; the force goes with ω².', `${c105.newRpm[0]} is ${fig(c105.newRpm[0] / c105.rpm, 1)} times ${c105.rpm}.`],
  'D07-P106': [`${c106.limitN} = ω² × ${fig(c106.kgmm / 1000, 3)}, with |U| in kg·m.`, 'Then rev/min = ω × 30/π.'],
  'D07-P107': ['Compare the m r of the two masses on each disc, not the masses.', 'An unbalanced disc comes to rest with U pointing down.'],
  'D07-P108': ['Moment = g × |U| when the heavy side is level with the axis.', `|U| in kg·m: ${fig(c108.kgmm / 1000, 3)}.`],
};
const hintOf = (id: string): string => HINTS[id]!.join(' ');

// ---- Worked problems -------------------------------------------------------------------------------------------------------------------

const calculator1 = degrees(Math.atan(u1.y / u1.x)), calculator5 = degrees(Math.atan(u5.y / u5.x));

const slower4 = lowest(c4.newRpm[1], c4.rpm).join('/'), [over4, under4] = lowest(c4.targetN, c4.forceN);

export const worked: readonly GearProblem[] = [
  {
    id: 'D07-P001', kind: 'worked', figure: 'fourMasses', slip: 'The balance goes opposite U, not opposite the heaviest mass.',
    prompt: `Four masses are fixed in one plane of a disc. The balance mass is to go at ${c1.balanceMm} mm. The disc turns at ${c1.rpm} rev/min. Find the unbalance (size and angle), the force on the two bearings together, and the balance mass and its angle.`,
    given: c1.masses.map(massLine),
    fields: [sizeField(u1.size, 1), angle('unbalanceAngle', 'Angle of the unbalance', u1.deg), field('force', 'Force on the two bearings together', 'N', f1, 0, ATOL.newtons), massField(b1.kg, 3), angle('balanceAngle', 'Angle of the balance mass', b1.deg)],
    methods: [{ name: 'By parts', steps: [
      'Principle. Add m r as arrows, by their x and y parts. The force is ω² |U|. The balance is m_c r_c = |U|, opposite U.',
      `Work out m r for each mass: ${products(c1.masses, u1.mr)} kg·mm.`,
      `The x parts, m r cos θ: ${list(u1.xs.map((v) => fig(v, 4)))} kg·mm. Their sum is U_x = ${fig(u1.x, 3)} kg·mm.`,
      `The y parts, m r sin θ: ${list(u1.ys.map((v) => fig(v, 4)))} kg·mm. Their sum is U_y = ${fig(u1.y, 2)} kg·mm.`,
      `Size: |U| = √(${fig(Math.abs(u1.x), 3)}² + ${fig(u1.y, 2)}²) = ${fig(u1.size, 2)} kg·mm.`,
      `Angle: a calculator gives tan⁻¹(${fig(u1.y, 2)} / ${fig(u1.x, 3)}) = ${fig(calculator1, 2)}°. But U_x is negative and U_y positive, so U points up and to the left, in the second quarter. Add 180°: ${fig(calculator1, 2)}° + 180° = ${fig(u1.deg, 2)}°.`,
      `Speed: ω = ${c1.rpm} × π/30 = ${fig(omega(c1.rpm), 2)} rad/s. Force on the bearings = ω² |U| = ${fig(omega(c1.rpm), 2)}² × ${fig(u1.kgM, 5)} = ${fig(f1, 1)} N. (|U| must be in kg·m here: ${fig(u1.size, 2)} kg·mm = ${fig(u1.kgM, 5)} kg·m.)`,
      `Balance: m_c = |U| / r_c = ${fig(u1.size, 2)} / ${c1.balanceMm} = ${fig(b1.kg, 4)} kg, at ${fig(u1.deg, 2)}° + 180° = ${fig(b1.deg, 2)}°.`,
      `Check that the arrows close. The balance arrow is ${fig(b1.kg, 4)} × ${c1.balanceMm} = ${fig(u1.size, 2)} kg·mm at ${fig(b1.deg, 2)}°. Its parts are ${fig(u1.size, 2)} × cos ${fig(b1.deg, 2)}° = ${fig(bx1, 2)} and ${fig(u1.size, 2)} × sin ${fig(b1.deg, 2)}° = ${fig(by1, 2)} kg·mm. Added to U_x and U_y: ${added([u1.x, bx1], 2)} = 0 and ${added([u1.y, by1], 2)} = 0. Nothing is left over.`,
      `What it means. The balance goes almost straight down on the disc. It does not go opposite the heaviest mass, the ${kgText(c1.masses[2].kg)} kg at ${c1.masses[2].deg}°, which would be ${fig(wrapDeg(c1.masses[2].deg + 180), 0)}°.`,
    ] }],
    explanation: '',
  },
  {
    id: 'D07-P002', kind: 'worked', figure: 'drawnPolygon', slip: 'Draw each arrow from the head of the one before.',
    prompt: `Three masses in one plane. The balance mass is to go at ${c2.balanceMm} mm. Find the unbalance and the balance mass, by drawing the polygon to scale.`,
    given: [...c2.masses.map(massLine), `Scale: ${k2.scaleText}`],
    fields: [sizeField(u2.size, 0), angle('unbalanceAngle', 'Angle of the unbalance', u2.deg), massField(b2.kg, 2), angle('balanceAngle', 'Angle of the balance mass', b2.deg)],
    methods: [{ name: 'By drawing to scale', steps: [
      'Principle. Draw each m r as an arrow, head to tail, at the printed scale. The side from the start to the last head is U. The balance is the same side drawn the other way.',
      `m r: ${products(c2.masses, u2.mr)} kg·mm. At ${c2.unitKgmm} kg·mm per unit the arrows are ${list(k2.targets.map((t) => fig(t.lengthU, 0)))} units long.`,
      `From the start O, draw arrow 1: ${fig(k2.targets[0]!.lengthU, 0)} units at ${c2.masses[0].deg}°. Its head is at (${fig(k2.heads[0]![0], 1)}, ${fig(k2.heads[0]![1], 1)}) units.`,
      `From that head, draw arrow 2: ${fig(k2.targets[1]!.lengthU, 0)} units at ${c2.masses[1].deg}°. Its head is at (${fig(k2.heads[1]![0], 1)}, ${fig(k2.heads[1]![1], 1)}).`,
      `From there, draw arrow 3: ${fig(k2.targets[2]!.lengthU, 0)} units at ${c2.masses[2].deg}°. Its head is at (${fig(k2.heads[2]![0], 1)}, ${fig(k2.heads[2]![1], 1)}).`,
      `Draw the closing side from O to the last head. Measure it: ${fig(u2.size / c2.unitKgmm, 1)} units at ${fig(u2.deg, 1)}°. So U = ${fig(u2.size / c2.unitKgmm, 1)} × ${c2.unitKgmm} = ${fig(u2.size, 1)} kg·mm at ${fig(u2.deg, 1)}°.`,
      `The balance is the closing side drawn from the last head back to O: ${fig(u2.size, 1)} kg·mm at ${fig(u2.deg, 1)}° + 180° = ${fig(b2.deg, 1)}°. At ${c2.balanceMm} mm, m_c = ${fig(u2.size, 1)} / ${c2.balanceMm} = ${fig(b2.kg, 2)} kg.`,
      `Check by parts. x parts: ${added(u2.xs, 3)} = ${fig(u2.x, 2)} kg·mm. y parts: ${added(u2.ys, 3)} = ${fig(u2.y, 1)} kg·mm. Size ${fig(u2.size, 1)} kg·mm, angle ${fig(u2.deg, 2)}°. The drawing agrees.`,
      'What it means. A careful drawing gives the answer to a few per cent. If every arrow is within 1° and within 1 % (or half a drawing unit) of its length, the closing side ends within about 6 kg·mm of the exact U: about 3 % in size or 2° in angle. Reading the closing side adds a little to this. Working by parts gives it exactly.',
    ] }],
    explanation: '',
  },
  {
    id: 'D07-P003', kind: 'worked', figure: 'addOrRemove', slip: 'Material is removed on the heavy side; a mass is added opposite it.',
    prompt: `A rotor is found to have ${c3.gmm} g·mm of unbalance at ${c3.deg}°. It can be balanced by drilling material out at ${c3.removeMm} mm, or by adding a mass at ${c3.addMm} mm. A ready-made ${c3.readyG} g mass is also to hand. It runs at ${c3.rpm} rev/min. Find the material to remove and where; the mass to add and where; where the ${c3.readyG} g mass would have to sit; the force on the two bearings together at ${c3.rpm} rev/min before balancing; the largest turning moment gravity gives it on level knife edges; and where it comes to rest on them.`,
    fields: [
      field('removeMass', 'Material to remove', 'g', remove3.kg * 1000, 1, ATOL.g), angle('removeAngle', 'Where to remove it', remove3.deg),
      field('addMass', 'Mass to add', 'g', add3.kg * 1000, 1, ATOL.g), angle('addAngle', 'Where to add it', add3.deg),
      field('readyRadius', `Radius for the ${c3.readyG} g mass`, 'mm', readyMm3, 0, ATOL.mm), angle('readyAngle', `Angle for the ${c3.readyG} g mass`, add3.deg),
      field('force', 'Force on the two bearings before balancing', 'N', force3, 0, ATOL.newtons), field('moment', 'Largest moment on knife edges', 'N·m', moment3, 4, ATOL.newtonMetres),
      num('turn', 'Turn to rest', '°', turn3, 0, { abs: ATOL.deg }), choice('way', 'Sense of that turn', SENSES, senseIndex(rest3.senseAtRelease)),
    ],
    methods: [{ name: 'Add or remove', steps: [
      'Principle. Removing material takes an arrow away, so it is done on the heavy side, at the angle of U. Adding puts an arrow in, so it goes opposite U. Either way m r = |U|.',
      `|U| = ${c3.gmm} g·mm = ${fig(c3.gmm / 1e6, 4)} kg·m, at ${c3.deg}°.`,
      `Remove: the material comes out on the heavy side, at ${c3.deg}°. m = ${c3.gmm} / ${c3.removeMm} = ${fig(remove3.kg * 1000, 1)} g, at ${c3.removeMm} mm.`,
      `Add: the mass goes opposite U, at ${c3.deg}° + 180° = ${fig(add3.deg, 0)}°. m = ${c3.gmm} / ${c3.addMm} = ${fig(add3.kg * 1000, 1)} g, at ${c3.addMm} mm.`,
      `The ${c3.readyG} g mass instead: only m r is fixed, so it goes at r = |U| / m = ${c3.gmm} / ${c3.readyG} = ${fig(readyMm3, 0)} mm, at ${fig(add3.deg, 0)}°.`,
      `Speed: ω = ${c3.rpm} × π/30 = ${fig(omega(c3.rpm), 1)} rad/s. Force before balancing = ω² |U| = ${fig(omega(c3.rpm), 1)}² × ${fig(c3.gmm / 1e6, 4)} = ${fig(force3, 1)} N.`,
      `Knife edges: the largest moment is g |U| = 9.81 × ${fig(c3.gmm / 1e6, 4)} = ${sig(moment3)} N·m, when the heavy side is level with the axis.`,
      `Where it rests: let it go with its 0° mark pointing right, so the heavy side is at ${c3.deg}°. It comes to rest with the heavy side straight down, at 270°. The heavy side starts a little to the right of the top, so it falls to the right: ${rest3.senseAtRelease}, through ${c3.deg}° + 90° = ${fig(turn3, 0)}°.`,
      'What it means. Removing on the heavy side and adding on the light side are the same correction. The radius only sets how much mass it takes.',
    ] }],
    explanation: '',
  },
  {
    id: 'D07-P004', kind: 'worked', figure: 'forceGraph', slip: 'The force goes with the square of the speed.',
    prompt: `A fan pushes on its two bearings together with ${c4.forceN} N at ${c4.rpm} rev/min. Find the force at ${c4.newRpm[0]} rev/min and at ${c4.newRpm[1]} rev/min, and the speed at which the force reaches ${c4.targetN} N.`,
    fields: [
      field('force1', `Force at ${c4.newRpm[0]} rev/min`, 'N', force4[0]!, 0, ATOL.newtons), field('force2', `Force at ${c4.newRpm[1]} rev/min`, 'N', force4[1]!, 1, ATOL.newtons),
      field('speed', `Speed for ${c4.targetN} N`, 'rev/min', rpm4, 0, ATOL.rpm),
    ],
    methods: [{ name: 'Square of the speed ratio', steps: [
      'Principle. The force is ω² |U|, and |U| does not change. So the force goes with the square of the speed: F₂ / F₁ = (N₂ / N₁)².',
      `${c4.newRpm[0]} rev/min is twice ${c4.rpm}. Force = ${c4.forceN} × 2² = ${fig(force4[0]!, 0)} N.`,
      `${c4.newRpm[1]} rev/min is ${slower4} of ${c4.rpm}. Force = ${c4.forceN} × (${slower4})² = ${fig(force4[1]!, 1)} N.`,
      `For ${c4.targetN} N: (N / ${c4.rpm})² = ${c4.targetN} / ${c4.forceN} = ${over4}/${under4}, so N / ${c4.rpm} = ${Math.sqrt(over4)}/${Math.sqrt(under4)} and N = ${fig(rpm4, 0)} rev/min.`,
      `Check: at ${c4.rpm} rev/min, ω = ${c4.rpm} × π/30 = ${fig(omega(c4.rpm), 2)} rad/s, so |U| = ${c4.forceN} / ${fig(omega(c4.rpm), 2)}² = ${fig(u4, 6)} kg·m = ${fig(kgmm(u4), 2)} kg·mm. At ${fig(rpm4, 0)} rev/min, ω = ${fig(omega(rpm4), 1)} rad/s, and ${fig(u4, 6)} × ${fig(omega(rpm4), 1)}² = ${c4.targetN} N.`,
      'What it means. You never needed the masses. Once you know the force at one speed, the square of the speed ratio gives it at any other.',
    ] }],
    explanation: '',
  },
];
/** The points marked on the graph of worked problem 4. */
export const FORCE_GRAPH: readonly { readonly rpm: number; readonly newtons: number }[] =
  [c4.newRpm[1], c4.rpm, rpm4, c4.newRpm[0]].map((rpm) => ({ rpm, newtons: forceAtSpeed(u4, speedOf(rpm)) }));

// ---- Practice problems -----------------------------------------------------------------------------------------------------------------

export const practice: readonly GearProblem[] = [
  {
    id: 'D07-P005', kind: 'practice', slip: 'Make a table of m r and its two parts, and take the quarter from their signs.',
    prompt: `The balance mass goes at ${c5.balanceMm} mm. The speed is ${c5.rpm} rev/min. Find the unbalance (size in kg·mm and angle in degrees), the force on the two bearings together (N), and the balance mass (kg) and its angle (degrees).`,
    given: c5.masses.map(massLine),
    fields: [sizeField(u5.size, 1), angle('unbalanceAngle', 'Angle of the unbalance', u5.deg), field('force', 'Force on the two bearings together', 'N', f5, 0, ATOL.newtons), massField(b5.kg, 3), angle('balanceAngle', 'Angle of the balance mass', b5.deg)],
    hint: hintOf('D07-P005'),
    methods: [{ name: 'Full solution', steps: [
      `m r: ${list(u5.mr.map((v) => fig(v, 0)))} kg·mm.`,
      `x parts: ${u5.xs.map((v) => fig(v, 3)).join(', ')}; sum U_x = ${fig(u5.x, 3)} kg·mm.`,
      `y parts: ${u5.ys.map((v) => fig(v, Math.abs(v) < 1e-9 ? 0 : 3)).join(', ')}; sum U_y = ${fig(u5.y, 3)} kg·mm.`,
      `|U| = ${fig(u5.size, 2)} kg·mm.`,
      `A calculator gives tan⁻¹(${fig(u5.y, 3)} / ${fig(u5.x, 3)}) = ${fig(calculator5, 2)}°; both parts are negative, so U is in the third quarter: ${fig(calculator5, 2)}° + 180° = ${fig(u5.deg, 2)}°.`,
      `ω = ${c5.rpm} × π/30 = ${fig(omega(c5.rpm), 2)} rad/s; force = ${fig(omega(c5.rpm), 2)}² × ${fig(u5.kgM, 5)} = ${fig(f5, 1)} N.`,
      `Balance: ${fig(u5.size, 2)} / ${c5.balanceMm} = ${fig(b5.kg, 4)} kg, at ${fig(u5.deg, 2)}° − 180° = ${fig(b5.deg, 2)}°.`,
    ] }],
    explanation: 'The balance mass goes opposite U, and the force follows from |U| in kg·m.',
    advice: {
      unbalance: wrong(SIZE_HELP),
      unbalanceAngle: wrong(ANGLE_HELP, [calculator5, 'That is the calculator’s angle. Both parts are negative, so add 180°.']),
      force: wrong(FORCE_HELP, [f5 * 1000, 'Change kg·mm to kg·m before multiplying by ω².'], [rounded(f5 * 1000, 3), 'Change kg·mm to kg·m before multiplying by ω².']),
      balanceMass: wrong(MASS_HELP), balanceAngle: wrong(BALANCE_ANGLE_HELP),
    },
  },
  {
    id: 'D07-P006', kind: 'practice', slip: 'Check each arrow’s length and angle, then measure the closing side.',
    prompt: `The balance mass goes at ${c6.balanceMm} mm. Build the polygon with the drawing kit (see worked problem 2) and find the unbalance (kg·mm and degrees) and the balance mass (kg and degrees).`,
    given: [...c6.masses.map(massLine), `Scale: ${k6.scaleText}`],
    fields: [sizeField(u6.size, 0), angle('unbalanceAngle', 'Angle of the unbalance', u6.deg), massField(b6.kg, 2), angle('balanceAngle', 'Angle of the balance mass', b6.deg)],
    hint: hintOf('D07-P006'),
    methods: [{ name: 'Full solution', steps: [
      `m r: ${list(u6.mr.map((v) => fig(v, 0)))} kg·mm, so the arrows are ${list(k6.targets.map((t) => fig(t.lengthU, 0)))} units.`,
      `Draw them head to tail: the heads are at ${list(k6.heads.map((h) => `(${fig(h[0], 1)}, ${fig(h[1], 1)})`))} units.`,
      `The closing side from the start to the last head measures ${fig(u6.size / c6.unitKgmm, 1)} units at ${fig(u6.deg, 1)}°, so U = ${fig(u6.size / c6.unitKgmm, 1)} × ${c6.unitKgmm} = ${fig(u6.size, 0)} kg·mm at ${fig(u6.deg, 1)}°.`,
      `The balance: ${fig(u6.size, 1)} / ${c6.balanceMm} = ${fig(b6.kg, 2)} kg at ${fig(u6.deg, 1)}° + 180° = ${fig(b6.deg, 1)}°.`,
      `Check by parts: x = ${fig(u6.xs[0]!, 1)} + ${fig(u6.xs[1]!, 2)} − ${fig(Math.abs(u6.xs[2]!), 2)} = ${fig(u6.x, 1)}; y = ${added(u6.ys, 2)} = ${fig(u6.y, 2)} kg·mm.`,
    ] }],
    explanation: 'The closing side is U; drawn from the last head back to the start it is the balance.',
    advice: { unbalance: wrong(SIZE_HELP), unbalanceAngle: wrong(ANGLE_HELP), balanceMass: wrong(MASS_HELP), balanceAngle: wrong(BALANCE_ANGLE_HELP) },
  },
  {
    id: 'D07-P007', kind: 'practice', slip: 'Only m r is fixed: r = |U| / m.',
    prompt: `(a) A single ${c7.balanceKg} kg mass is to balance the two masses. Find its radius (mm) and its angle (degrees). (b) If the balance must sit at ${c7.balanceMm} mm instead, what mass is needed (kg)? (c) Before balancing, the rotor is put on level knife edges. What is the largest turning moment gravity gives it (N·m)?`,
    given: c7.masses.map(massLine),
    fields: [
      field('radius', `(a) Radius of the ${c7.balanceKg} kg mass`, 'mm', radius7, 0, ATOL.mm), angle('balanceAngle', '(a) Its angle', deg7),
      massField(b7.kg, 2, `(b) Mass at ${c7.balanceMm} mm`), field('moment', '(c) Largest turning moment', 'N·m', moment7, 2, ATOL.newtonMetres),
    ],
    hint: hintOf('D07-P007'),
    methods: [{ name: 'Full solution', steps: [
      `m r: ${list(u7.mr.map((v) => fig(v, 0)))} kg·mm.`,
      `x parts ${list(u7.xs.map((v) => fig(v, 3)))}, so U_x = ${fig(u7.x, 3)} kg·mm; y parts ${list(u7.ys.map((v) => fig(v, 3)))}, so U_y = ${fig(u7.y, 1)} kg·mm.`,
      `|U| = ${fig(u7.size, 1)} kg·mm at ${fig(u7.deg, 2)}° (U_x negative, U_y positive: second quarter).`,
      `(a) r = ${fig(u7.size, 1)} / ${c7.balanceKg} = ${fig(radius7, 1)} mm, at ${fig(u7.deg, 2)}° + 180° = ${fig(deg7, 2)}°.`,
      `(b) m = ${fig(u7.size, 1)} / ${c7.balanceMm} = ${fig(b7.kg, 2)} kg.`,
      `(c) g |U| = 9.81 × ${fig(u7.kgM, 4)} = ${fig(moment7, 2)} N·m.`,
    ] }],
    explanation: 'For a balance of a given mass, the radius follows from m r; on knife edges the largest moment is g |U|.',
    advice: {
      radius: wrong('Only m r is fixed: find |U| first, then use the mass that is given.', [u7.kgM * c7.balanceKg * 1000, 'You multiplied |U| by the mass. Divide instead: r = |U| / m.']),
      balanceAngle: wrong(BALANCE_ANGLE_HELP), balanceMass: wrong(MASS_HELP),
      moment: wrong('The largest moment is g |U|, with |U| in kg·m.'),
    },
  },
  {
    id: 'D07-P008', kind: 'practice', slip: 'The force goes with the square of the speed.',
    prompt: `A grinding wheel has ${c8.gmm} g·mm of unbalance. Its heavy side is at ${c8.deg}°. Find: (a) the force on its two bearings together at ${c8.rpm} rev/min (N); (b) the force if the speed is raised by ${fig(100 * c8.raise, 0)} % (N); (c) the highest speed at which the force stays at or below ${c8.limitN} N (rev/min); (d) to balance the wheel by drilling at ${c8.drillMm} mm from the axis, the mass of material to take out (g) and the angle where it comes out (degrees).`,
    fields: [
      field('force', `(a) Force at ${c8.rpm} rev/min`, 'N', f8, 1, ATOL.newtons), field('forceRaised', `(b) Force at ${fig(100 * c8.raise, 0)} % more speed`, 'N', f8b, 0, ATOL.newtons),
      field('speed', `(c) Highest speed for ${c8.limitN} N`, 'rev/min', rpm8, 0, ATOL.rpm),
      field('drillMass', '(d) Material to take out', 'g', drill8.kg * 1000, 1, ATOL.g), angle('drillAngle', '(d) Where it comes out', drill8.deg),
    ],
    hint: hintOf('D07-P008'),
    methods: [{ name: 'Full solution', steps: [
      `|U| = ${c8.gmm} g·mm = ${fig(u8, 5)} kg·m.`,
      `ω = ${c8.rpm} × π/30 = ${fig(omega(c8.rpm), 1)} rad/s. Force = ${fig(omega(c8.rpm), 1)}² × ${fig(u8, 5)} = ${fig(f8, 1)} N.`,
      `At ${fig(100 * c8.raise, 0)} % more speed, ${fig(c8.rpm * (1 + c8.raise), 0)} rev/min, the force is ${fig(1 + c8.raise, 1)}² = ${fig((1 + c8.raise) ** 2, 2)} times as much: ${fig(f8b, 1)} N.`,
      `For ${c8.limitN} N: ω² = ${c8.limitN} / ${fig(u8, 5)}, so ω = ${fig(w8, 2)} rad/s, which is ${fig(w8, 2)} × 30/π = ${fig(rpm8, 0)} rev/min.`,
      `Drilling: m = |U| / r = ${c8.gmm} / ${c8.drillMm} = ${fig(drill8.kg * 1000, 1)} g, taken out on the heavy side, at ${fig(drill8.deg, 0)}°.`,
    ] }],
    explanation: 'The force goes with the square of the speed, and material comes out on the heavy side.',
    advice: {
      force: wrong(FORCE_HELP),
      forceRaised: wrong('Square the ratio of the speeds, then multiply the force by it.', [f8 * (1 + c8.raise), `The force goes with the square of the speed: ${fig(1 + c8.raise, 1)}² = ${fig((1 + c8.raise) ** 2, 2)}, not ${fig(1 + c8.raise, 1)}.`]),
      speed: wrong('Find ω from F = ω² |U|, then change rad/s to rev/min.'),
      drillMass: wrong('The m r taken out equals |U|: divide by the drilling radius.'),
      drillAngle: wrong('Material is taken out on the heavy side.', [wrapDeg(drill8.deg + 180), `That is where a mass would be added. Material is taken out on the heavy side, at ${fig(drill8.deg, 0)}°.`]),
    },
  },
];

// ---- Assessment ------------------------------------------------------------------------------------------------------------------------

export const ASSESSMENT_NOTE = 'Eight questions, two for each thing you set out to learn. Answer one at a time. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.';
export const SOLVE_NOTE: readonly string[] = [
  'Five methods are taught here, each with a worked problem and a practice problem: adding m r by parts (a table of x and y parts); adding m r by drawing the polygon to scale; choosing the balance (add or remove, radius given or mass given); the force on the bearings, and the force at a new speed from the square of the speed ratio; and the turning moment on knife edges, g |U| (inside the third worked problem and the third practice problem).',
  'How answers are checked: a number is accepted if it is within 0.5 % of the answer plus a small fixed amount; an angle within 0.5° either way. Type answers in the unit shown beside the box.',
  'Working values are shown to four figures but carried in full, so your last figure may differ by one.',
];

const question = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], slip: string, explanation: string, advice: NonNullable<GearProblem['advice']>): GearProblem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, advice, hint: hintOf(id) });
const balanceChoices = ['Balances it', 'Does not balance it'] as const;
const LETTERS = ['a', 'b', 'c', 'd', 'e'] as const;
const optionText = (g: Given, i: number): string => `(${LETTERS[i]}) ${g.kg.toFixed(3)} kg at ${g.mm} mm, ${g.deg}°`;
const optionFields: ChoiceField[] = c104.options.map((g, i) => choice(`option_${LETTERS[i]}`, optionText(g, i), balanceChoices, shares104[i]! < BALANCES_BELOW ? 0 : 1));
/** What to say to each option marked the wrong way, in the order of the options. */
const optionReplies: readonly string[] = [
  'Compare its m r and its angle with what the balance needs.',
  `That doubles the shake: the balance goes opposite U, at ${fig(want104.deg, 0)}°.`,
  `${kgText(c104.options[2].kg)} kg is the two masses added as numbers; the balance needs m r = ${sig(a4.size)} kg·mm.`,
  `${c104.options[3].deg}° is opposite the heavier mass only; three quarters of the shake is left.`,
  `${c104.options[4].kg} kg at ${c104.options[4].mm} mm has the same m r as ${c104.options[0].kg} kg at ${c104.options[0].mm} mm, so it balances too.`,
];

export const items: readonly GearProblem[] = [
  question('D07-P101', 'LO1',
    `Three masses are fixed in one plane of a disc: ${CASES.P101.masses.map((g, i) => `${i === 2 ? 'and ' : ''}${kgText(g.kg)} kg at ${g.mm} mm ${i === 0 ? 'on the ' + g.deg + '° line' : 'at ' + g.deg + '°'}`).join(', ')}. Find the size and the angle of the unbalance.`,
    [sizeField(a1.size, 1), angle('unbalanceAngle', 'Its angle (counter-clockwise from the 0° line)', a1.deg)],
    'Add the m r values as arrows.',
    `m r ${list(a1.mr.map((v) => fig(v, 0)))} kg·mm; x parts ${added(a1.xs, 3)} = ${fig(a1.x, 2)}; y parts ${added(a1.ys, 3)} = ${fig(a1.y, 3)} kg·mm; |U| = ${fig(a1.size, 1)} kg·mm at ${fig(a1.deg, 1)}°.`,
    {
      unbalance: wrong(SIZE_HELP, [a1.sum, 'Add the m r values as arrows, with their directions, not as plain numbers.']),
      unbalanceAngle: wrong(ANGLE_HELP,
        [unbalanceOf(CASES.P101.masses.map((g) => given(g.kg, 100, g.deg))).deg, 'Multiply each mass by its radius first: a mass far out counts for more.'],
        [a1.deg + 180, 'Check the quarter: x and y are both positive.']),
    }),
  question('D07-P102', 'LO1',
    `Draw the polygon of m r arrows, head to tail, to the scale ${k102.scaleText} for these masses: ${c102.masses.map((g) => `${kgText(g.kg)} kg at ${g.mm} mm, ${g.deg}°`).join('; ')}. Measure the closing side and give the unbalance, its size and its angle.`,
    [sizeField(a2.size, 1), angle('unbalanceAngle', 'Its angle', a2.deg)],
    'Put each arrow’s tail on the head of the one before.',
    `Arrows ${list(k102.targets.map((t) => fig(t.lengthU, 0)))} units at ${list(c102.masses.map((g) => g.deg + '°'))}, head to tail; heads at ${list(k102.heads.map((h, i) => `(${fig(h[0], i === 1 ? 1 : 2)}, ${fig(h[1], i === 1 ? 1 : 2)})`))} units. The closing side from the start to the last head measures ${fig(a2.size / c102.unitKgmm, 1)} units at ${fig(a2.deg, 1)}°: U = ${fig(a2.size, 1)} kg·mm at ${fig(a2.deg, 1)}°.`,
    { unbalance: wrong('Check each arrow’s length and angle, then measure the closing side.'), unbalanceAngle: wrong('Measure the closing side counter-clockwise from the 0° line.') }),
  question('D07-P103', 'LO2',
    `A disc carries ${c103.masses.map((g) => `${kgText(g.kg)} kg at ${g.mm} mm at ${g.deg}°`).join(' and ')}. A balance mass is to go at ${c103.balanceMm} mm. Find its mass and its angle.`,
    [massField(b103.kg, 2), angle('balanceAngle', 'Its angle', b103.deg)],
    'The balance goes opposite U.',
    `m r ${list(a3.mr.map((v) => fig(v, 0)))} kg·mm; U_x = ${added(a3.xs, 3)} = ${fig(a3.x, 1)}, U_y = ${added(a3.ys, 3)} = ${fig(a3.y, 1)} kg·mm; |U| = ${fig(a3.size, 1)} kg·mm at ${fig(a3.deg, 1)}°. Balance ${fig(a3.size, 1)} / ${c103.balanceMm} = ${fig(b103.kg, 2)} kg at ${fig(a3.deg, 1)}° + 180° = ${fig(b103.deg, 1)}°.`,
    {
      balanceMass: wrong(MASS_HELP, [a3.kgM * (c103.balanceMm / 1000), `Divide m r by the radius: ${fig(a3.size, 1)} kg·mm ÷ ${c103.balanceMm} mm.`]),
      balanceAngle: wrong(BALANCE_ANGLE_HELP,
        [a3.deg, 'That is the direction of the unbalance itself; the balance goes opposite, 180° round.'],
        [wrapDeg(c103.masses[0].deg + 180), `Opposite the heavier mass is not opposite the unbalance: the ${kgText(c103.masses[1].kg)} kg mass pulls too.`]),
    }),
  question('D07-P104', 'LO2',
    `A disc carries ${c104.masses.map((g) => `${kgText(g.kg)} kg at ${g.mm} mm at ${g.deg}°`).join(' and ')}. For each placement below, say whether it balances the disc. Choose every placement that does.`,
    optionFields,
    'The balance needs the same m r as U, opposite to it.',
    `m r ${list(a4.mr.map((v) => fig(v, 0)))} kg·mm, so U = ${sig(a4.size)} kg·mm at ${fig(a4.deg, 0)}°. The balance needs m r = ${sig(a4.size)} kg·mm at ${fig(want104.deg, 0)}°: (a) gives ${c104.options[0].kg} × ${c104.options[0].mm} = ${fig(c104.options[0].kg * c104.options[0].mm, 1)} and (e) gives ${c104.options[4].kg} × ${c104.options[4].mm} = ${fig(c104.options[4].kg * c104.options[4].mm, 1)}, both at ${fig(want104.deg, 0)}°. (b) leaves ${sig(100 * shares104[1]!)} % of the shake, (c) ${sig(100 * shares104[2]!)} %, (d) ${sig(100 * shares104[3]!)} %.`,
    Object.fromEntries(optionFields.map((f, i) => [f.id, balanceChoices.map(() => optionReplies[i]!)]))),
  question('D07-P105', 'LO3',
    `A rotor pushes on its two bearings together with ${c105.forceN} N at ${c105.rpm} rev/min. Without finding its unbalance, find the force at ${c105.newRpm[0]} rev/min and at ${c105.newRpm[1]} rev/min.`,
    [field('force1', `Force at ${c105.newRpm[0]} rev/min`, 'N', force105[0]!, 0, ATOL.newtons), field('force2', `Force at ${c105.newRpm[1]} rev/min`, 'N', force105[1]!, 1, ATOL.newtons)],
    'The force goes with the square of the speed.',
    `${c105.forceN} × ${fig(c105.newRpm[0] / c105.rpm, 1)}² = ${fig(force105[0]!, 0)} N; ${c105.forceN} × ${fig(c105.newRpm[1] / c105.rpm, 1)}² = ${fig(force105[1]!, 1)} N.`,
    Object.fromEntries(c105.newRpm.map((n, i) => [`force${i + 1}`, wrong('Square the ratio of the speeds, then multiply the force by it.',
      [c105.forceN * (n / c105.rpm), `The force grows with the square of the speed: ${fig(c105.newRpm[0] / c105.rpm, 1)} times the speed gives ${fig((c105.newRpm[0] / c105.rpm) ** 2, 2)} times the force.`])]))),
  question('D07-P106', 'LO3',
    `A rotor has an unbalance of ${c106.kgmm} kg·mm. Its two bearings together may carry at most ${c106.limitN} N from it. What is the highest speed it may run at, in rev/min?`,
    [field('speed', 'Highest speed', 'rev/min', rpm106, 0, ATOL.rpm)],
    'The force is ω² |U|.',
    `ω² = ${c106.limitN} / ${fig(c106.kgmm / 1000, 3)} = ${fig(w106 ** 2, 1)}, so ω = ${fig(w106, 2)} rad/s, and ${fig(w106, 2)} × 30/π = ${fig(rpm106, 1)} rev/min, about ${fig(rpm106, 0)} rev/min.`,
    { speed: wrong(FORCE_HELP,
      [w106, 'That is ω in rad/s; multiply by 30/π for rev/min.'],
      [rpmOf(w106 ** 2), 'The force is ω² |U|: take a square root.'],
      [rounded(rpmOf(w106 ** 2), 3), 'The force is ω² |U|: take a square root.'],
      [rpmOf(numberOf(speedForForce(c106.kgmm, c106.limitN))), `Change ${c106.kgmm} kg·mm to ${fig(c106.kgmm / 1000, 3)} kg·m first.`]) }),
  question('D07-P107', 'LO4',
    `Disc A carries ${c107.discA.map((g) => `${g.kg} kg at ${g.mm} mm on its ${g.deg}° line`).join(' and ')}. Disc B carries ${c107.discB.map((g) => `${g.kg} kg at ${g.mm} mm at ${g.deg}°`).join(' and ')}. Each is set on level knife edges with its 0° line pointing right, and let go. You look at them from the end of the shaft.`,
    [
      choice('stays', 'Which disc stays where it is put?', ['Disc A', 'Disc B'], staysAnswer),
      choice('line', 'For the other disc, which line ends at the bottom?', ['The 0° line', 'The 180° line'], lineAnswer),
      choice('way', 'Which way does it turn?', SENSES, senseIndex(releaseB.senseAtRelease)),
    ],
    'Compare the m r of the two masses on each disc, not the masses.',
    `Disc A: m r ${list(uA.mr.map((v) => fig(v, 0)))} kg·mm, opposite each other, so U = 0 and it stays. Disc B: m r ${list(uB.mr.map((v) => fig(v, 0)))} kg·mm, so U = ${fig(uB.size, 0)} kg·mm on its 0° line. That line starts level on the right; gravity turns the disc clockwise a quarter turn, ${fig(turnB, 0)}°, until the 0° line, with the ${c107.discB[0].kg} kg mass, is at the bottom.`,
    {
      stays: ['', `The masses of disc B are at the same radius, so the heavier one wins: U = ${fig(uB.size, 0)} kg·mm at ${fig(uB.deg, 0)}°. On disc A the lighter mass is further out: ${c107.discA[1].kg} × ${c107.discA[1].mm} = ${c107.discA[0].kg} × ${c107.discA[0].mm}, so the pulls cancel.`],
      line: ['', 'An unbalanced disc comes to rest with U pointing down. Find which way U points on that disc.'],
      way: ['', 'Think which side is heavy, and which way it falls under gravity.'],
    }),
  question('D07-P108', 'LO4',
    `A disc has an unbalance of ${c108.kgmm} kg·mm. It is set on level knife edges with its heavy side level with the axis, on the right.`,
    [
      field('moment', 'Size of the turning moment gravity gives it', 'N·m', moment108, 3, ATOL.newtonMetres),
      choice('way', 'Which way does it start to turn?', SENSES, senseIndex(release108.senseAtRelease)),
      field('momentAfter', 'Size of the moment after the right balance mass is fitted', 'N·m', after108 < 1e-9 ? 0 : after108, 0, ATOL.newtonMetres),
    ],
    'Moment = g × |U|, with |U| in kg·m.',
    `9.81 × ${fig(c108.kgmm / 1000, 3)} = ${sig(moment108)} N·m, clockwise. Once balanced, U = 0, so the moment is 0.`,
    {
      moment: wrong('The moment is g × |U| when the heavy side is level with the axis.',
        [moment108 * 1000, `Change kg·mm to kg·m: ${c108.kgmm} kg·mm = ${fig(c108.kgmm / 1000, 3)} kg·m.`],
        [rounded(moment108 * 1000, 4), `Change kg·mm to kg·m: ${c108.kgmm} kg·mm = ${fig(c108.kgmm / 1000, 3)} kg·m.`],
        [c108.kgmm / 1000, 'Multiply by g to turn m r into a moment.']),
      way: ['', 'The heavy side is on the right and falls, so the disc turns clockwise.'],
      momentAfter: wrong('After balancing there is no heavy side. What is |U| then?'),
    }),
];
