// D02 worked examples, practice and questions. The wording is the audited lesson manuscript (draft/content.md).
// Every number a learner reads or is marked against is computed from model.ts and compared with draft/fixtures.json
// by tests/content.test.ts.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import type { AreasCurve, D02Params, HarmonicCurve, PolylineCurve } from './model';
import { decimalsFor, fig, ledgerRunOf, plain, readingAt, sig, signed, signedPlain, solve } from './view';

const TWO_PI = 2 * Math.PI;
/** A torque written as a mean and terms of [waves in one turn, cosine part, sine part]. */
const H = (meanTorqueNm: number, ...terms: (readonly [number, number, number])[]): HarmonicCurve =>
  ({ kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm, harmonics: terms.map(([order, cosNm, sinNm]) => ({ order, cosNm, sinNm })) });
/** A torque made of straight lines through [degrees, N·m]; the cycle ends at the last corner. */
const P = (...corners: (readonly [number, number])[]): PolylineCurve =>
  ({ kind: 'polyline', cycleSpanRad: corners[corners.length - 1]![0] * DEG, vertices: corners.map(([deg, torqueNm]) => [deg * DEG, torqueNm] as const) });
const L = (torqueScaleNmPerMm: number, degPerMm: number, ...signedAreasMm2: number[]): AreasCurve =>
  ({ kind: 'areas', signedAreasMm2, torqueScaleNmPerMm, angleScaleRadPerMm: degPerMm * DEG });
const steady = (curve: HarmonicCurve | PolylineCurve): D02Params => ({ curve, load: { kind: 'mean' } });
const against = (curve: HarmonicCurve, torqueNm: number): D02Params => ({ curve, load: { kind: 'constant', torqueNm } });

/** The first torque curve of the lesson. */
export const CURVE = H(1000, [2, 0, 400], [4, -150, 0]);
/** The curve and load of every problem, as inputs of the model. */
export const CASES = {
  P001: steady(P([0, 0], [60, 900], [150, 400], [180, 0], [240, -300], [330, -100], [360, 0])),
  P002: steady(P([0, 200], [90, 1100], [180, 200], [270, -300], [360, 200])),
  P011: steady(P([0, 100], [180, 1300], [360, 100], [540, -500], [720, 100])),
  P003: { curve: H(1500, [3, 0, 450]), load: { kind: 'curve', curve: H(1500, [1, 0, 180]) } } as D02Params,
  P004: steady(H(800, [1, 200, 0], [2, 0, 300])),
  P005: steady(CURVE),
  P006: steady(H(600, [1, 0, 250], [2, -100, 0])),
  P007: { curve: L(400, 5, 320, -410, 280, -350, 490, -330) } as D02Params,
  P008: { curve: L(250, 4, 180, -260, 410, -150, 90, -270) } as D02Params,
  P009: against(CURVE, 1600),
  P010: against(H(1200, [2, 0, 500]), 1300),
  P101: steady(H(450, [1, 0, 180], [2, 90, 0])),
  P102: steady(P([0, 0], [180, 2200], [360, 0], [540, -480], [720, 0])),
  P103: { curve: H(900, [2, 0, 240]), load: { kind: 'curve', curve: H(900, [1, 0, 120]) } } as D02Params,
  P104: steady(P([0, 300], [90, 900], [180, 300], [270, 0], [360, 300])),
  P105: steady(H(1800, [1, 0, 600], [2, 0, -200])),
  P106: { curve: L(500, 6, 240, -380, 310, -120, 150, -200) } as D02Params,
  P107: against(H(800, [2, 0, 200]), 1100),
  P108: steady(H(0, [1, 0, 300])),
} as const satisfies Readonly<Record<string, D02Params>>;
export type CaseId = keyof typeof CASES;

const run = (id: CaseId) => solve(CASES[id]);
const ledger = (id: 'P007' | 'P008' | 'P106') => ledgerRunOf(CASES[id].curve as AreasCurve);
/** The work of the engine torque alone from 0 to an angle: the stored energy with no load at all. */
const workTo = (id: CaseId, deg: number): number => readingAt(solve({ curve: CASES[id].curve, load: { kind: 'constant', torqueNm: 0 } }), deg).energyJ;
const piece = (id: CaseId, from: number, to: number) => workTo(id, to) - workTo(id, from);
const E = (id: CaseId, deg: number) => readingAt(run(id), deg).energyJ;
const cornersOf = (id: CaseId): readonly (readonly [number, number])[] => (CASES[id].curve as PolylineCurve).vertices.map(([a, t]) => [Math.round(a / DEG), t] as const);
const averageOfCorners = (id: CaseId) => cornersOf(id).reduce((sum, [, t]) => sum + t, 0) / cornersOf(id).length;
const crossingDeg = (id: CaseId, i: number) => run(id).crossingsRad[i]! / DEG;
const swingJ = (id: CaseId) => run(id).fluctuationOfEnergyJ.valueSI!;
const coefficientOf = (id: CaseId) => run(id).coefficientOfFluctuationOfEnergy.valueSI!;
const highest = (id: CaseId) => { const m = run(id).energyMax; if (m.status !== 'valid') throw new Error('D02: no highest energy'); return { deg: m.angleRad / DEG, value: m.valueJ }; };
const lowest = (id: CaseId) => { const m = run(id).energyMin; if (m.status !== 'valid') throw new Error('D02: no lowest energy'); return { deg: m.angleRad / DEG, value: m.valueJ }; };

const ENERGY = 0.5, TORQUE = 0.05, RATIO = 0.0005;
/** A numeric answer printed to four significant figures and marked within atol + 0.5 % of its size. */
const field = (id: string, label: string, unit: string, expected: number, atol: number): NumberField => num(id, label, unit, expected, decimalsFor(expected), { abs: atol + 0.005 * Math.abs(expected) });
/** An angle: marked within half a degree, with no share of its size. */
const angle = (id: string, label: string, expected: number, also: readonly number[] = []): NumberField => num(id, label, '°', expected, decimalsFor(expected), { abs: 0.5, ...(also.length ? { also: [...also] } : {}) });
/** A running total in mm²: exact. */
const area = (id: string, label: string, expected: number): NumberField => num(id, label, 'mm²', expected, 0, { abs: 0 });
const wrong = (otherwise: string, ...slips: (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const solution = (steps: readonly string[]) => [{ name: 'Solution', steps }];
const rad = (deg: number) => fig(deg * DEG, 4);
const three = (x: number) => fig(Number(x.toPrecision(3)), 0);
const totalsText = (totals: readonly number[]) => `${totals.slice(0, -1).map(signedPlain).join(', ')} and ${plain(totals[totals.length - 1]!)} mm²`;
const areasText = (id: 'P007' | 'P008' | 'P106') => (CASES[id].curve as AreasCurve).signedAreasMm2.map(signedPlain).join(', ');
const RAD_PER_DEG = sig(DEG, 6);

const l1 = [[0, 60], [60, 150], [150, 180], [180, 240], [240, 330], [330, 360]].map(([a, b]) => piece('P001', a!, b!));
const r1 = run('P001'), r2 = run('P002'), r11 = run('P011'), r3 = run('P003'), r4 = run('P004'), r5 = run('P005'), r6 = run('P006');
const p7 = ledger('P007'), p8 = ledger('P008'), p106 = ledger('P106');
const r9 = run('P009'), r10 = run('P010'), r101 = run('P101'), r102 = run('P102'), r103 = run('P103'), r104 = run('P104'), r105 = run('P105'), r107 = run('P107');
const gap = (id: CaseId, deg: number) => { const p = readingAt(run(id), deg); return p.torqueNm - p.loadNm; };
const dropped = (x: number) => fig(Math.abs(x), 2);
const totalsMax = (t: readonly number[]) => Math.max(...t), totalsMin = (t: readonly number[]) => Math.min(...t);

export const TITLES: Readonly<Record<string, string>> = {
  'D02-P001': 'Work and mean of a straight-line curve', 'D02-P002': 'Work, mean and crossings, new corners', 'D02-P011': 'Work and mean over two turns',
  'D02-P003': 'Engine and load both change', 'D02-P004': 'Highs and lows with a steady load', 'D02-P005': 'Fluctuation by integration',
  'D02-P006': 'Fluctuation by integration, a new curve', 'D02-P007': 'Fluctuation from a table of areas', 'D02-P008': 'A table of areas with new scales',
  'D02-P009': 'A load the engine never reaches', 'D02-P010': 'Engine and steady load: is the swing steady?',
  'D02-P101': 'Work and mean of a formula curve', 'D02-P102': 'The mean torque from a plot', 'D02-P103': 'Where is the stored energy highest?',
  'D02-P104': 'Mark the highest point', 'D02-P105': 'Fluctuation and coefficient', 'D02-P106': 'Complete the ledger', 'D02-P107': 'An engine and its load', 'D02-P108': 'A torque and no load',
};

const WORK = 'Work per turn', MEAN = 'Mean torque', NET = 'Work in less work out, per turn', SWING = 'Fluctuation of energy', COEFFICIENT = 'Coefficient of fluctuation of energy';
const LINES_DIAGRAM = 'A torque diagram over one turn is made of straight lines through';
const pointsText = (id: CaseId) => cornersOf(id).map(([d, t], i, all) => `(${d}°, ${fig(t, 0)}${i === all.length - 1 ? ' N·m' : ''})`);
const through = (id: CaseId) => { const all = pointsText(id); return `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`; };
const corners = (id: CaseId) => `Corners: ${pointsText(id).join(', ')}`;

export const worked: readonly GearProblem[] = [
  { id: 'D02-P001', kind: 'worked', figure: 'corners',
    prompt: `${LINES_DIAGRAM} ${through('P001')}. Find the work per turn and the mean torque.`,
    given: [corners('P001'), `One cycle is one turn, 360° = ${fig(TWO_PI, 4)} rad`],
    fields: [field('work', WORK, 'J', r1.workPerCycleJ, ENERGY), field('mean', MEAN, 'N·m', r1.meanTorqueNm, TORQUE)],
    methods: solution([
      `Turn each width into radians: 60° is ${rad(60)}, 90° is ${rad(90)}, 30° is ${rad(30)}.`,
      `First piece, a triangle from 0° to 60°: ½ × 900 × ${rad(60)} = ${fig(l1[0]!, 2)} J.`,
      `From 60° to 150°, a trapezium: ½ × (900 + 400) × ${rad(90)} = ${fig(l1[1]!, 2)} J.`,
      `From 150° to 180°, a triangle: ½ × 400 × ${rad(30)} = ${fig(l1[2]!, 2)} J.`,
      `From 180° to 240°, below zero: ½ × (−300) × ${rad(60)} = ${fig(l1[3]!, 2)} J.`,
      `From 240° to 330°: ½ × (−300 − 100) × ${rad(90)} = ${fig(l1[4]!, 2)} J.`,
      `From 330° to 360°: ½ × (−100) × ${rad(30)} = ${fig(l1[5]!, 2)} J.`,
      `Add all six pieces with their signs: W = ${fig(r1.workPerCycleJ, 2)} J, that is ${sig(r1.workPerCycleJ)} J.`,
      `The mean torque is W divided by one turn: ${fig(r1.workPerCycleJ, 2)} / ${fig(TWO_PI, 4)} = ${sig(r1.meanTorqueNm)} N·m.`,
      `Check. With the widths left in degrees the same sum gives ${fig(r1.workPerCycleJ / DEG, 0)}, which is not a work in joules.`,
    ]), slip: '', explanation: '' },
  { id: 'D02-P003', kind: 'worked', figure: 'engine-load',
    prompt: 'An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes T_L = 1500 + 180 sin θ N·m. Find where the stored energy has its highs and lows, and the fluctuation of energy.',
    given: ['Engine torque: 1500 + 450 sin 3θ N·m', 'Load torque: 1500 + 180 sin θ N·m', 'One cycle is one turn'],
    fields: [angle('highAngle', 'First angle of the highest energy', highest('P003').deg), field('high', 'Highest stored energy', 'J', highest('P003').value, ENERGY),
      angle('lowAngle', 'First angle of the lowest energy', lowest('P003').deg), field('dE', SWING, 'J', swingJ('P003'), ENERGY),
      choice('at180', 'At 180° the stored energy is', ['a high', 'a low', 'neither'], r3.crossingKinds[r3.crossingsRad.findIndex((a) => Math.abs(a - Math.PI) < 1e-6)] === 'high' ? 0 : 1)],
    methods: solution([
      'The net torque is T − T_L = 450 sin 3θ − 180 sin θ, in N·m.',
      'Use the identity sin 3θ = 3 sin θ − 4 sin³ θ.',
      `The net torque becomes sin θ × (${3 * 450 - 180} − ${4 * 450} sin² θ).`,
      'It is zero when sin θ = 0, at 0° and 180°.',
      `It is also zero when sin² θ = ${3 * 450 - 180} / ${4 * 450} = ${sig((3 * 450 - 180) / (4 * 450), 2)}.`,
      `Those angles are ${[1, 2, 4].map((i) => sig(crossingDeg('P003', i)) + '°').join(', ')} and ${sig(crossingDeg('P003', 5))}°.`,
      'Integrate each term from 0 to θ: E = 150 (1 − cos 3θ) − 180 (1 − cos θ) joules.',
      `E is ${signed(E('P003', crossingDeg('P003', 1)), 5)} J at ${sig(crossingDeg('P003', 1))}°, and again at ${sig(crossingDeg('P003', 5))}°. It is ${signed(E('P003', crossingDeg('P003', 2)), 5)} J at ${sig(crossingDeg('P003', 2))}°, and again at ${sig(crossingDeg('P003', 4))}°.`,
      `E is ${sig(E('P003', 180), 2)} J at 180°.`,
      `Just after ${sig(crossingDeg('P003', 1))}° the net torque turns negative, so ${sig(crossingDeg('P003', 1))}° is a high.`,
      `Just after ${sig(crossingDeg('P003', 2))}° the net torque turns positive, so ${sig(crossingDeg('P003', 2))}° is a low.`,
      `The fluctuation is ${fig(highest('P003').value, 2)} + ${fig(-lowest('P003').value, 2)} = ${fig(swingJ('P003'), 2)}, that is ${sig(swingJ('P003'))} J.`,
      `Check. At 180° the net torque goes from positive to negative, so 180° is a high, even though its energy is ${sig(E('P003', 180), 2)} J.`,
    ]), slip: '', explanation: '' },
  { id: 'D02-P005', kind: 'worked', figure: 'pair-crossings',
    prompt: 'An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m. The load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient, the coefficient to at least three significant figures.',
    given: ['T = 1000 + 400 sin 2θ − 150 cos 4θ N·m', 'Steady load equal to the mean torque', 'One cycle is one turn', 'This is the curve of Figure 1: torque above, stored energy below.'],
    fields: [field('dE', SWING, 'J', swingJ('P005'), ENERGY), field('CE', COEFFICIENT, '', coefficientOf('P005'), RATIO)],
    methods: solution([
      `Over a whole turn the sine and cosine terms do no work, so W = 1000 × ${fig(TWO_PI, 4)} = ${fig(r5.workPerCycleJ, 1)} J and the mean torque is ${sig(r5.meanTorqueNm)} N·m.`,
      'The net torque is 400 sin 2θ − 150 cos 4θ.',
      'Use cos 4θ = 1 − 2 sin² 2θ and write s for sin 2θ.',
      'The crossings then satisfy 300 s² + 400 s − 150 = 0.',
      `Only s = ${sig(Math.sin(2 * r5.crossingsRad[0]!))} lies between −1 and 1.`,
      `So 2θ is ${fig(2 * crossingDeg('P005', 0), 3)}° or ${fig(2 * crossingDeg('P005', 1), 3)}°, and θ is ${sig(crossingDeg('P005', 0))}° or ${sig(crossingDeg('P005', 1))}°.`,
      `Adding 180° gives the other two crossings, ${sig(crossingDeg('P005', 2))}° and ${sig(crossingDeg('P005', 3))}°.`,
      'Integrate each term from 0 to θ: E = 200 (1 − cos 2θ) − 37.5 sin 4θ.',
      `E is ${fig(lowest('P005').value, 2)} J at ${sig(crossingDeg('P005', 0))}° and ${signed(highest('P005').value, 5)} J at ${sig(crossingDeg('P005', 1))}°.`,
      `The fluctuation is ${fig(highest('P005').value, 2)} + ${dropped(lowest('P005').value)} = ${sig(swingJ('P005'))} J.`,
      `The coefficient is ${sig(swingJ('P005'))} / ${fig(r5.workPerCycleJ, 1)} = ${sig(coefficientOf('P005'))}.`,
      `Check. A fine numerical sum of the area, on 7200 small steps, also gives ${sig(swingJ('P005'))} J.`,
    ]), slip: '', explanation: '' },
  { id: 'D02-P007', kind: 'worked', figure: 'ledger',
    prompt: `A printed torque diagram has 1 mm = 400 N·m and 1 mm = 5°. The areas between the torque curve and the mean torque line, + above and − below, are in turn ${areasText('P007')} mm². Find the fluctuation of energy.`,
    given: [`Areas in turn: ${areasText('P007')} mm²`, 'Torque scale 1 mm = 400 N·m; angle scale 1 mm = 5°', 'Figure 3 shows these six areas as bars, with the running total.'],
    fields: [field('dE', SWING, 'J', p7.fluctuationOfEnergyJ.valueSI!, ENERGY)],
    methods: solution([
      `Keep a running total: ${totalsText(p7.runningTotalsMm2)}.`,
      'The total ends at 0, so the areas agree with each other.',
      `The highest total is ${signedPlain(totalsMax(p7.runningTotalsMm2))} mm², after the fifth area.`,
      `The lowest total is ${signedPlain(totalsMin(p7.runningTotalsMm2))} mm², after the fourth area.`,
      `The swing is ${plain(totalsMax(p7.runningTotalsMm2))} + ${plain(-totalsMin(p7.runningTotalsMm2))} = ${plain(p7.fluctuationMm2)} mm².`,
      `One mm² is 400 × 5 × ${RAD_PER_DEG} = ${sig(p7.joulesPerMm2, 5)} J.`,
      `The fluctuation is ${plain(p7.fluctuationMm2)} × ${sig(p7.joulesPerMm2, 5)} = ${fig(p7.fluctuationOfEnergyJ.valueSI!, 0)} J, that is ${three(p7.fluctuationOfEnergyJ.valueSI!)} J.`,
      `Check. With the angle left in degrees the answer would be ${fig(p7.fluctuationOfEnergyJ.valueSI! / DEG, 0)}, too large by the factor ${fig(1 / DEG, 2)}.`,
    ]), slip: '', explanation: '' },
  { id: 'D02-P009', kind: 'worked', figure: 'never-met',
    prompt: 'An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m to a machine that needs a steady 1600 N·m. Is there a steady fluctuation of energy?',
    given: ['T = 1000 + 400 sin 2θ − 150 cos 4θ N·m', 'Load torque 1600 N·m, steady', 'Figure 4 shows this curve and load.'],
    fields: [field('net', NET, 'J', r9.netWorkPerCycleJ, ENERGY), choice('steady', 'Is there a steady fluctuation?', [`Yes, ΔE = ${sig(swingJ('P005'))} J`, 'No, the machine slows down every turn', `Yes, ΔE = ${fig(Math.abs(r9.netWorkPerCycleJ), 0)} J`], 1)],
    methods: solution([
      `The largest engine torque is ${sig(readingAt(r9, 45).torqueNm)} N·m, at 45°.`,
      'The load, 1600 N·m, is always higher, so the curve never meets it.',
      `The engine gives ${fig(r9.workPerCycleJ, 1)} J in each turn.`,
      `The load takes 1600 × ${fig(TWO_PI, 4)} = ${fig(r9.workPerCycleJ - r9.netWorkPerCycleJ, 0)} J in each turn.`,
      `Work in less work out is ${fig(r9.workPerCycleJ, 1)} − ${fig(r9.workPerCycleJ - r9.netWorkPerCycleJ, 0)} = ${fig(r9.netWorkPerCycleJ, 0)} J.`,
      'The shaft loses this energy every turn and slows down.',
      'No turn repeats the one before, so no steady fluctuation can be given.',
      `Check. A steady cycle needs a load equal to the mean torque, ${sig(r9.meanTorqueNm)} N·m. This load is ${fig(1600 - r9.meanTorqueNm, 0)} N·m more.`,
    ]), slip: '', explanation: '' },
];

/** Hints in order. Practice shows them as one; a question offers them after a wrong check, one at a time. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D02-P002': [`Each quarter turn is ${rad(90)} rad.`, 'Each piece is a trapezium: the average of its two end torques times its width.', `Divide the work by ${fig(TWO_PI, 4)}, the angle of one turn.`, 'On a straight piece the crossing divides the width in the ratio of the two gaps to the mean line.'],
  'D02-P011': [`Each half of a turn is ${rad(180)} rad.`, 'Each piece is a trapezium.', 'Divide the work by the angle of the whole cycle.'],
  'D02-P004': [`The mean torque is ${fig(r4.meanTorqueNm, 0)} N·m, so the net torque is 300 sin 2θ + 200 cos θ.`, 'Write sin 2θ as 2 sin θ cos θ and take out 200 cos θ.', 'A high is where the net torque goes from positive to negative.'],
  'D02-P006': ['Write cos 2θ as 1 − 2 sin² θ to get a quadratic in sin θ.', 'The stored energy is E = 250 (1 − cos θ) − 50 sin 2θ.', `The work per turn is ${sig(r6.workPerCycleJ)} J.`],
  'D02-P008': ['Start the running total at 0.', `One mm² is worth ${sig(p8.joulesPerMm2, 5)} J.`, 'The fluctuation is the highest total less the lowest total.'],
  'D02-P010': ['Find the mean torque of the engine.', 'Compare it with the load.', 'Crossings alone do not make a steady cycle.'],
  'D02-P101': ['Over a whole turn a sine or cosine term does no work.', `A turn is ${fig(TWO_PI, 4)} rad.`, 'The mean torque is the work divided by the turn.'],
  'D02-P102': ['The curve makes two triangles, one above zero and one below.', 'Each triangle is one turn wide.', 'Divide by the whole cycle angle.'],
  'D02-P103': ['The net torque is the engine torque less the load torque.', 'Factor out 120 sin θ.', 'E is highest where the net torque goes from positive to negative.'],
  'D02-P104': ['First find the mean torque.', 'Draw the load line and find where the curve crosses it.', 'The energy rises while the curve is above the line.'],
  'D02-P105': ['Write sin 2θ as 2 sin θ cos θ.', 'Find where the net torque is zero.', 'Divide ΔE by the work per turn.'],
  'D02-P106': ['Start at 0 and add each area with its sign.', `One mm² is worth ${sig(p106.joulesPerMm2)} J.`, 'The fluctuation is the highest total less the lowest.'],
  'D02-P107': ['Compare the largest engine torque with the load.', 'Find the work in and the work out in one turn.', 'Ask whether the energy comes back to where it started.'],
  'D02-P108': ['Write the definition of the coefficient.', 'Find the work of this torque over one turn.', 'Ask what dividing by that work means.'],
};
const hintOf = (id: string) => HINTS[id]!.map((x, i) => `${i + 1}. ${x}`).join(' ');

const AVERAGE_SLIP = 'That is the average of the five listed torques. The mean is the work divided by the angle.';
const TWO_TURNS_SLIP = 'This cycle is two turns. Divide the work by 4π, not 2π.';
const zeroCrossings = solve({ curve: CASES.P002.curve, load: { kind: 'constant', torqueNm: 0 } }).crossingsRad.map((a) => a / DEG);

export const practice: readonly GearProblem[] = [
  { id: 'D02-P002', kind: 'practice',
    prompt: `${LINES_DIAGRAM} ${through('P002')}. Find the work per turn and the mean torque. Then find the two angles where the curve crosses the mean torque line.`,
    given: [corners('P002'), `One cycle is one turn, 360° = ${fig(TWO_PI, 4)} rad`],
    fields: [field('work', WORK, 'J', r2.workPerCycleJ, ENERGY), field('mean', MEAN, 'N·m', r2.meanTorqueNm, TORQUE),
      angle('crossUp', 'Angle where the curve goes up through the mean line', crossingDeg('P002', r2.crossingKinds.indexOf('low'))),
      angle('crossDown', 'Angle where the curve goes down through the mean line', crossingDeg('P002', r2.crossingKinds.indexOf('high')))],
    hint: hintOf('D02-P002'), slip: '',
    advice: {
      work: wrong(`Add the four quarter turns with their signs. Each width is ${rad(90)} rad.`, [r2.workPerCycleJ / DEG, 'The angles went in as degrees. Turn each width into radians.'],
        [[0, 90, 180, 270].reduce((sum, d) => sum + Math.abs(piece('P002', d, d + 90)), 0), 'The parts below zero count as negative work. Subtract them, do not add them.']),
      mean: wrong(`The mean torque is the work per turn divided by ${fig(TWO_PI, 4)}.`, [averageOfCorners('P002'), AVERAGE_SLIP]),
      crossUp: wrong('Find the gaps to the mean line at 0° and at 90°, then divide the 90° in that ratio.', [zeroCrossings[1]!, 'That is where the torque is zero. The line to cross is the mean torque.']),
      crossDown: wrong('Find the gaps to the mean line at 90° and at 180°, then divide that quarter turn in that ratio.', [zeroCrossings[0]!, 'That is where the torque is zero. The line to cross is the mean torque.']),
    },
    explanation: 'The curve dips below zero, so on balance the engine drives, but for part of each turn it holds the shaft back.',
    methods: solution([
      `Each quarter turn is ${rad(90)} rad.`,
      `From 0° to 90°: ½ × (200 + 1100) × ${rad(90)} = ${fig(piece('P002', 0, 90), 2)} J.`,
      `From 90° to 180°: the same size, ${fig(piece('P002', 90, 180), 2)} J.`,
      `From 180° to 270°: ½ × (200 − 300) × ${rad(90)} = ${fig(piece('P002', 180, 270), 2)} J.`,
      `From 270° to 360°: the same again, ${fig(piece('P002', 270, 360), 2)} J.`,
      `The work per turn is ${fig(piece('P002', 0, 90), 2)} + ${fig(piece('P002', 90, 180), 2)} − ${dropped(piece('P002', 180, 270))} − ${dropped(piece('P002', 270, 360))} = ${sig(r2.workPerCycleJ)} J.`,
      `The mean torque is ${sig(r2.workPerCycleJ)} / ${fig(TWO_PI, 4)} = ${sig(r2.meanTorqueNm)} N·m.`,
      `The gaps to the mean line are ${fig(gap('P002', 0), 0)} at 0° and ${signedPlain(gap('P002', 90))} at 90°. The curve goes up through it at ${fig(-gap('P002', 0), 0)} / ${fig(gap('P002', 90) - gap('P002', 0), 0)} × 90° = ${sig(crossingDeg('P002', 0))}°.`,
      `The gaps are ${signedPlain(gap('P002', 90))} at 90° and ${fig(gap('P002', 180), 0)} at 180°. The curve goes down through it at 90° + ${fig(gap('P002', 90), 0)} / ${fig(gap('P002', 90) - gap('P002', 180), 0)} × 90° = ${sig(crossingDeg('P002', 1))}°.`,
    ]) },
  { id: 'D02-P011', kind: 'practice',
    prompt: `A torque diagram over a cycle of two turns is made of straight lines through ${through('P011')}. Find the work per cycle and the mean torque.`,
    given: [corners('P011'), `One cycle is two turns, 720° = ${sig(2 * TWO_PI, 5)} rad`],
    fields: [field('work', 'Work per cycle', 'J', r11.workPerCycleJ, ENERGY), field('mean', MEAN, 'N·m', r11.meanTorqueNm, TORQUE)],
    hint: hintOf('D02-P011'), slip: '',
    advice: {
      work: wrong('Add the four trapeziums with their signs, with widths in radians.'),
      mean: wrong(`Divide the work of the cycle by ${sig(2 * TWO_PI, 5)} rad.`, [r11.workPerCycleJ / TWO_PI, TWO_TURNS_SLIP], [averageOfCorners('P011'), AVERAGE_SLIP]),
    },
    explanation: 'The angle to divide by is always the angle of one whole cycle.',
    methods: solution([
      `Each width is 180°, or ${rad(180)} rad.`,
      `From 0° to 180°: ½ × (100 + 1300) × ${rad(180)} = ${fig(piece('P011', 0, 180), 1)} J.`,
      `From 180° to 360°: the same size, ${fig(piece('P011', 180, 360), 1)} J.`,
      `From 360° to 540°: ½ × (100 − 500) × ${rad(180)} = ${fig(piece('P011', 360, 540), 1)} J.`,
      `From 540° to 720°: the same again, ${fig(piece('P011', 540, 720), 1)} J.`,
      `The work per cycle is ${fig(piece('P011', 0, 180), 1)} + ${fig(piece('P011', 180, 360), 1)} − ${fig(-piece('P011', 360, 540), 1)} − ${fig(-piece('P011', 540, 720), 1)} = ${fig(r11.workPerCycleJ, 1)} J, that is ${sig(r11.workPerCycleJ)} J.`,
      `The mean torque is ${fig(r11.workPerCycleJ, 1)} / ${sig(2 * TWO_PI, 5)} = ${sig(r11.meanTorqueNm)} N·m.`,
    ]) },
  { id: 'D02-P004', kind: 'practice',
    prompt: 'An engine torque is T = 800 + 300 sin 2θ + 200 cos θ N·m. The load is steady and equal to the mean torque. Find where the curve crosses the load line, and say at each crossing whether the stored energy is at a high or a low.',
    given: ['T = 800 + 300 sin 2θ + 200 cos θ N·m', 'Steady load equal to the mean torque', 'One cycle is one turn'],
    fields: [angle('cross', 'The crossing between 180° and 270°', crossingDeg('P004', 1)), choice('at90', 'At 90° the stored energy is', ['a high', 'a low'], r4.crossingKinds[0] === 'high' ? 0 : 1),
      choice('atCross', 'At that crossing between 180° and 270° the stored energy is', ['a high', 'a low'], r4.crossingKinds[1] === 'high' ? 0 : 1),
      field('energy', 'Stored energy at that crossing', 'J', r4.energyAtCrossingsJ[1]!, ENERGY)],
    hint: hintOf('D02-P004'), slip: '',
    advice: {
      cross: wrong('Solve 200 cos θ (1 + 3 sin θ) = 0 and pick the angle between 180° and 270°.', [Math.asin(1 / 3) / DEG, 'The sine is −1/3, not +1/3. A negative sine puts the angle past 180°.'],
        [crossingDeg('P004', 3), 'That crossing is real, but it lies between 270° and 360°.']),
      at90: ['', 'Just before 90° the net torque is positive, so the energy is rising up to that point.'],
      atCross: ['Just before this angle the net torque is negative, so the energy is falling up to that point.', ''],
      energy: wrong('Integrate the net torque from 0 to the angle: E = 150 (1 − cos 2θ) + 200 sin θ.', [-r4.energyAtCrossingsJ[1]!, 'Check the sign. The stored energy at this crossing is below its starting value.']),
    },
    explanation: `The highest energy is ${signed(highest('P004').value)} J, at 90°. The lowest, ${sig(lowest('P004').value)} J, comes at ${sig(crossingDeg('P004', 1))}° and again at ${sig(crossingDeg('P004', 3))}°. So ΔE = ${sig(highest('P004').value)} + ${sig(-lowest('P004').value)} = ${sig(swingJ('P004'))} J.`,
    methods: solution([
      `The mean torque is ${fig(r4.meanTorqueNm, 0)} N·m, because the sine and cosine terms average to zero.`,
      'The net torque is 300 sin 2θ + 200 cos θ.',
      'With sin 2θ = 2 sin θ cos θ it becomes 200 cos θ × (1 + 3 sin θ).',
      'The factor cos θ is zero at 90° and 270°.',
      `The factor (1 + 3 sin θ) is zero at ${sig(crossingDeg('P004', 1))}° and ${sig(crossingDeg('P004', 3))}°.`,
      'At 90° and 270° the net torque goes from positive to negative: highs.',
      `At ${sig(crossingDeg('P004', 1))}° and ${sig(crossingDeg('P004', 3))}° it goes from negative to positive: lows.`,
      'Integrate each term from 0 to θ: E = 150 (1 − cos 2θ) + 200 sin θ joules.',
      `E is ${signed(r4.energyAtCrossingsJ[0]!)} J at 90° and ${sig(r4.energyAtCrossingsJ[1]!)} J at ${sig(crossingDeg('P004', 1))}°.`,
      `E is ${signed(r4.energyAtCrossingsJ[2]!)} J at 270° and ${sig(r4.energyAtCrossingsJ[3]!)} J at ${sig(crossingDeg('P004', 3))}°.`,
    ]) },
  { id: 'D02-P006', kind: 'practice',
    prompt: 'An engine gives T = 600 + 250 sin θ − 100 cos 2θ N·m. The load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient, the coefficient to at least three significant figures.',
    given: ['T = 600 + 250 sin θ − 100 cos 2θ N·m', 'Steady load equal to the mean torque', 'One cycle is one turn'],
    fields: [field('dE', SWING, 'J', swingJ('P006'), ENERGY), field('CE', COEFFICIENT, '', coefficientOf('P006'), RATIO)],
    hint: hintOf('D02-P006'), slip: '',
    advice: {
      dE: wrong('Find E at both crossings and take the highest less the lowest.', [highest('P006').value, 'That is the highest energy alone. The lowest is below zero, so take it away too.'],
        [solve(steady(H(600, [1, 0, 250]))).fluctuationOfEnergyJ.valueSI!, 'That is the swing of the sine term alone. The cos 2θ term changes it.']),
      CE: wrong('Divide the fluctuation by the work per turn, and give at least three significant figures.', [swingJ('P006') / r6.meanTorqueNm, `That divides by the mean torque. Divide by the work per turn, ${sig(r6.workPerCycleJ)} J.`]),
    },
    explanation: `About ${fig(100 * coefficientOf('P006'), 0)} % of the work of a turn goes into the shaft and comes back out.`,
    methods: solution([
      `The mean torque is ${fig(r6.meanTorqueNm, 0)} N·m, so the net torque is 250 sin θ − 100 cos 2θ.`,
      'With cos 2θ = 1 − 2 sin² θ the crossings satisfy 200 s² + 250 s − 100 = 0.',
      `Here s = sin θ = ${sig(Math.sin(r6.crossingsRad[0]!))}, so θ is ${sig(crossingDeg('P006', 0))}° or ${sig(crossingDeg('P006', 1))}°.`,
      'Integrate each term from 0 to θ: E = 250 (1 − cos θ) − 50 sin 2θ.',
      `E is ${fig(lowest('P006').value, 2)} J at ${sig(crossingDeg('P006', 0))}° and ${signed(highest('P006').value, 5)} J at ${sig(crossingDeg('P006', 1))}°.`,
      `The fluctuation is ${fig(highest('P006').value, 2)} + ${dropped(lowest('P006').value)} = ${sig(swingJ('P006'))} J.`,
      `The work per turn is ${fig(r6.meanTorqueNm, 0)} × ${fig(TWO_PI, 4)} = ${fig(r6.workPerCycleJ, 1)} J.`,
      `The coefficient is ${sig(swingJ('P006'))} / ${fig(r6.workPerCycleJ, 1)} = ${sig(coefficientOf('P006'))}.`,
    ]) },
  { id: 'D02-P008', kind: 'practice',
    prompt: `A printed torque diagram has 1 mm = 250 N·m and 1 mm = 4°. The areas between the torque curve and the mean torque line, + above and − below, are in turn ${areasText('P008')} mm². Find the fluctuation of energy.`,
    given: [`Areas in turn: ${areasText('P008')} mm²`, 'Torque scale 1 mm = 250 N·m; angle scale 1 mm = 4°'],
    fields: [field('dE', SWING, 'J', p8.fluctuationOfEnergyJ.valueSI!, ENERGY)],
    hint: hintOf('D02-P008'), slip: '',
    advice: {
      dE: wrong('Take the highest running total less the lowest, then multiply by the joules in one mm².', [p8.fluctuationOfEnergyJ.valueSI! / DEG, 'The angle scale was left in degrees. Turn 4° into radians.'],
        [totalsMax(p8.runningTotalsMm2) * p8.joulesPerMm2, `That uses the highest total only. The total also goes down to ${plain(totalsMin(p8.runningTotalsMm2))} mm².`],
        [(CASES.P008.curve as AreasCurve).signedAreasMm2.filter((a) => a > 0).reduce((s, a) => s + a, 0) * p8.joulesPerMm2, 'That adds all the positive areas. Use the running total, not the sum of the areas.']),
    },
    explanation: 'The total ends at 0, which shows the areas are consistent with the mean line.',
    methods: solution([
      `The running totals are ${totalsText(p8.runningTotalsMm2)}.`,
      `The highest is ${signedPlain(totalsMax(p8.runningTotalsMm2))} mm² and the lowest is ${plain(totalsMin(p8.runningTotalsMm2))} mm².`,
      `The swing is ${plain(p8.fluctuationMm2)} mm².`,
      `One mm² is 250 × 4 × ${RAD_PER_DEG} = ${sig(p8.joulesPerMm2, 5)} J.`,
      `The fluctuation is ${plain(p8.fluctuationMm2)} × ${sig(p8.joulesPerMm2, 5)} = ${sig(p8.fluctuationOfEnergyJ.valueSI!)} J.`,
    ]) },
  { id: 'D02-P010', kind: 'practice',
    prompt: 'An engine gives T = 1200 + 500 sin 2θ N·m to a machine that needs a steady 1300 N·m. Is there a steady fluctuation of energy?',
    given: ['T = 1200 + 500 sin 2θ N·m', 'Load torque 1300 N·m, steady'],
    fields: [field('net', NET, 'J', r10.netWorkPerCycleJ, ENERGY), choice('steady', 'Is there a steady fluctuation?', ['Yes, because the curve crosses the load four times', 'No, the machine slows down every turn', 'No, because the torque is steady'], 1)],
    hint: hintOf('D02-P010'), slip: '',
    advice: {
      net: wrong('Subtract the work the load takes in one turn from the work the engine gives.', [-r10.netWorkPerCycleJ, 'Check the sign. The load takes more than the engine gives, so the result is negative.'],
        [r10.workPerCycleJ, 'That is the work of the engine alone. Take away the work of the load.']),
      steady: ['The curve does cross the load, but the shaft ends each turn with less energy than it began.', '', 'The torque is not steady: it swings by 500 N·m each way.'],
    },
    explanation: 'Crossings show where the energy turns; only a balanced cycle makes it repeat.',
    methods: solution([
      `The mean torque is ${fig(r10.meanTorqueNm, 0)} N·m, below the load of 1300 N·m.`,
      `The curve crosses the load at ${[0, 1, 2].map((i) => sig(crossingDeg('P010', i)) + '°').join(', ')} and ${sig(crossingDeg('P010', 3))}°.`,
      `Work in less work out is (${fig(r10.meanTorqueNm, 0)} − 1300) × ${fig(TWO_PI, 4)} = ${sig(r10.netWorkPerCycleJ)} J.`,
      'The shaft slows down every turn, so no steady fluctuation exists.',
    ]) },
];

/** The corner of the largest torque, where a learner may stop too early. */
const peakAngle104 = cornersOf('P104').reduce((best, c) => (c[1] > best[1] ? c : best))[0];
export const items: readonly GearProblem[] = [
  { id: 'D02-P101', kind: 'item', lo: 'LO1',
    prompt: 'An engine gives T = 450 + 180 sin θ + 90 cos 2θ N·m over one turn. Find the work per turn and the mean torque.',
    given: ['T = 450 + 180 sin θ + 90 cos 2θ N·m', 'One cycle is one turn'],
    fields: [field('work', WORK, 'J', r101.workPerCycleJ, ENERGY), field('mean', MEAN, 'N·m', r101.meanTorqueNm, TORQUE)],
    slip: '',
    advice: {
      work: wrong('Integrate the whole curve over one turn, in radians.', [workTo('P101', 180), 'That is half a turn. A cycle here is the whole 360°.'], [r101.workPerCycleJ / DEG, 'The angle went in as degrees. Use radians.']),
      mean: wrong('Divide the work by the angle of one turn.', [r101.workPerCycleJ / Math.PI, 'That divides by π. One turn is 2π radians.']),
    },
    explanation: 'The mean torque is the constant part of the formula.',
    methods: solution([
      'The sine and cosine terms add no work over a whole turn.',
      `The work is 450 × ${fig(TWO_PI, 4)} = ${sig(r101.workPerCycleJ)} J.`,
      `The mean torque is ${fig(r101.workPerCycleJ, 1)} / ${fig(TWO_PI, 4)} = ${sig(r101.meanTorqueNm)} N·m.`,
    ]) },
  { id: 'D02-P102', kind: 'item', lo: 'LO1', figure: 'two-turns',
    prompt: `The plot shows a torque curve made of straight lines over a cycle of two turns, through ${through('P102')}. What is the mean torque over the cycle?`,
    given: [corners('P102'), `One cycle is two turns, 720° = ${sig(2 * TWO_PI, 5)} rad`],
    fields: [field('mean', MEAN, 'N·m', r102.meanTorqueNm, TORQUE)],
    slip: '',
    advice: {
      mean: wrong(`Find the two triangle areas with their signs, add them, and divide by ${sig(2 * TWO_PI, 5)} rad.`, [r102.workPerCycleJ / TWO_PI, TWO_TURNS_SLIP],
        [averageOfCorners('P102'), 'That is the average of the listed torques. The mean is the work divided by the angle.']),
    },
    explanation: 'A four-stroke engine has a cycle of two turns, so this division by 4π matters there.',
    methods: solution([
      `The first triangle, one turn wide, is ½ × 2200 × ${fig(TWO_PI, 4)} = ${fig(piece('P102', 0, 360), 0)} J.`,
      `The second is ½ × (−480) × ${fig(TWO_PI, 4)} = ${fig(piece('P102', 360, 720), 0)} J.`,
      `The work per cycle is ${fig(piece('P102', 0, 360), 0)} − ${fig(-piece('P102', 360, 720), 0)} = ${sig(r102.workPerCycleJ)} J.`,
      `The mean torque is ${sig(r102.workPerCycleJ)} / ${sig(2 * TWO_PI, 5)} = ${sig(r102.meanTorqueNm)} N·m.`,
    ]) },
  { id: 'D02-P103', kind: 'item', lo: 'LO2',
    prompt: 'An engine gives 900 + 240 sin 2θ N·m to a machine that takes 900 + 120 sin θ N·m. At what angle is the stored energy highest, and what is it?',
    given: ['Engine torque 900 + 240 sin 2θ N·m', 'Load torque 900 + 120 sin θ N·m', 'E = 0 at θ = 0'],
    fields: [angle('angle', 'Angle of the highest energy', highest('P103').deg, [crossingDeg('P103', 3)]), field('energy', 'Highest stored energy', 'J', highest('P103').value, ENERGY)],
    slip: '',
    advice: {
      angle: wrong('Solve 120 sin θ (4 cos θ − 1) = 0, then see where the net torque turns negative.', [lowest('P103').deg, 'At 180° the curve goes up through the load line: that is the lowest point.'],
        [45, 'At 45° the engine torque is greatest, but the energy is still rising there.']),
      energy: wrong('Put the angle into E = 120 (1 − cos 2θ) − 120 (1 − cos θ).', [lowest('P103').value, 'That is the lowest stored energy, at 180°.']),
    },
    explanation: `ΔE = ${sig(highest('P103').value)} + ${sig(-lowest('P103').value)} = ${sig(swingJ('P103'))} J here.`,
    methods: solution([
      'The net torque is 240 sin 2θ − 120 sin θ = 120 sin θ (4 cos θ − 1).',
      `It is zero at 0°, ${sig(crossingDeg('P103', 1))}°, 180° and ${sig(crossingDeg('P103', 3))}°.`,
      'Integrate each term from 0 to θ: E = 120 (1 − cos 2θ) − 120 (1 − cos θ).',
      `E at these angles is 0, ${signed(r103.energyAtCrossingsJ[1]!)}, ${sig(r103.energyAtCrossingsJ[2]!)} and ${signed(r103.energyAtCrossingsJ[3]!)} J.`,
      `The highest is ${signed(highest('P103').value)} J, at ${sig(crossingDeg('P103', 1))}° and again at ${sig(crossingDeg('P103', 3))}°.`,
    ]) },
  { id: 'D02-P104', kind: 'item', lo: 'LO2', figure: 'mark',
    prompt: `A torque curve is made of straight lines through ${through('P104')}. The load is steady and equal to the mean. Mark where the stored energy is highest.`,
    given: [corners('P104'), 'Steady load equal to the mean torque'],
    fields: [angle('angle', 'Angle of the highest stored energy (mark the point, or type the angle)', highest('P104').deg)],
    slip: '',
    advice: {
      angle: wrong('Find the mean torque, then the two points where the curve crosses it.', [peakAngle104, 'That is where the torque is greatest. The energy keeps rising until the curve comes down to the load line.'],
        [lowest('P104').deg, 'There the curve goes up through the line: that is the lowest energy.']),
    },
    explanation: `The lowest energy is ${sig(lowest('P104').value)} J, so ΔE = ${sig(highest('P104').value)} + ${sig(-lowest('P104').value)} = ${sig(swingJ('P104'))} J.`,
    methods: solution([
      `The four pieces are trapeziums, each ${rad(90)} rad wide: ${[0, 90, 180].map((d) => fig(piece('P104', d, d + 90), 2)).join(', ')} and ${fig(piece('P104', 270, 360), 2)} J. The work per turn is ${fig(r104.workPerCycleJ, 1)} J, so the mean torque is ${fig(r104.workPerCycleJ, 1)} / ${fig(TWO_PI, 4)} = ${sig(r104.meanTorqueNm)} N·m.`,
      `The net torque at the corners is ${[0, 90, 180, 270].map((d) => signed(gap('P104', d), 2)).join(', ')} and ${signed(gap('P104', 360), 2)} N·m.`,
      `The curve goes up through the line at ${fig(-gap('P104', 0), 0)} / ${fig(gap('P104', 90) - gap('P104', 0), 0)} × 90° = ${fig(lowest('P104').deg, 2)}°. It goes down through it at 90° + ${fig(gap('P104', 90), 0)} / ${fig(gap('P104', 90) - gap('P104', 180), 0)} × 90° = ${fig(highest('P104').deg, 2)}°.`,
      `The stored energy rises from ${fig(lowest('P104').deg, 2)}° to ${fig(highest('P104').deg, 2)}°, so it is highest at ${fig(highest('P104').deg, 2)}°, or ${sig(highest('P104').deg)}°.`,
      `The area from 0° to ${fig(lowest('P104').deg, 2)}° is ${sig(lowest('P104').value)} J. From ${fig(lowest('P104').deg, 2)}° to 90°, and again from 90° to ${fig(highest('P104').deg, 2)}°, the area is a triangle: ½ × ${fig(gap('P104', 90), 0)} × ${rad(90 - lowest('P104').deg)} = ${sig(E('P104', 90) - lowest('P104').value)} J. So E at the high is ${sig(lowest('P104').value)} + ${sig(E('P104', 90) - lowest('P104').value)} + ${sig(highest('P104').value - E('P104', 90))} = ${sig(highest('P104').value)} J.`,
    ]) },
  { id: 'D02-P105', kind: 'item', lo: 'LO3',
    prompt: 'An engine gives T = 1800 + 600 sin θ − 200 sin 2θ N·m, and the load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient, the coefficient to at least three significant figures.',
    given: ['T = 1800 + 600 sin θ − 200 sin 2θ N·m', 'Steady load equal to the mean torque', 'One cycle is one turn'],
    fields: [field('dE', SWING, 'J', swingJ('P105'), ENERGY), field('CE', COEFFICIENT, '', coefficientOf('P105'), RATIO)],
    slip: '',
    advice: {
      dE: wrong('Find E at each crossing and take the highest less the lowest.', [swingJ('P105') / DEG, 'The angle went in as degrees. Use radians.'],
        [swingJ('P105') / 2, 'Over half a turn the sine term gives twice its size. Check the integral of 600 sin θ.']),
      CE: wrong('Divide the fluctuation by the work per turn, and give at least three significant figures.', [swingJ('P105') / r105.meanTorqueNm, 'That divides by the mean torque. Divide by the work per turn.']),
    },
    explanation: 'The 200 sin 2θ term changes where the energy rises, but not ΔE here.',
    methods: solution([
      `The mean torque is ${fig(r105.meanTorqueNm, 0)} N·m, so the net torque is sin θ (600 − 400 cos θ).`,
      'The bracket is never zero, so the curve crosses only at 0° and 180°.',
      'Integrate each term from 0 to θ: E = 600 (1 − cos θ) − 100 (1 − cos 2θ).',
      `E is ${sig(E('P105', 0))} at 0° and ${sig(E('P105', 180))} J at 180°.`,
      `The fluctuation of energy is ${sig(swingJ('P105'))} J.`,
      `The work per turn is ${fig(r105.meanTorqueNm, 0)} × ${fig(TWO_PI, 4)} = ${sig(r105.workPerCycleJ)} J.`,
      `The coefficient is ${sig(swingJ('P105'))} / ${sig(r105.workPerCycleJ)} = ${sig(coefficientOf('P105'))}.`,
    ]) },
  { id: 'D02-P106', kind: 'item', lo: 'LO3',
    prompt: `A printed diagram has 1 mm = 500 N·m and 1 mm = 6°. The areas between the torque curve and the mean torque line, + above and − below, are in turn ${areasText('P106')} mm². Complete the running total and find the fluctuation of energy.`,
    given: [`Areas in turn: ${areasText('P106')} mm²`, 'Torque scale 1 mm = 500 N·m; angle scale 1 mm = 6°'],
    fields: [area('high', 'Highest running total', totalsMax(p106.runningTotalsMm2)), area('low', 'Lowest running total', totalsMin(p106.runningTotalsMm2)),
      field('dE', SWING, 'J', p106.fluctuationOfEnergyJ.valueSI!, ENERGY)],
    slip: '',
    advice: {
      high: wrong('Read the largest value in your running total.'),
      low: wrong('Read the smallest value in your running total, with its sign.'),
      dE: wrong('Multiply the swing of the running total by the joules in one mm².', [p106.fluctuationOfEnergyJ.valueSI! / DEG, 'The angle scale must be in radians per mm.'],
        [p106.fluctuationMm2, 'That is the swing in mm². Turn it into joules.'],
        [Math.max(...(CASES.P106.curve as AreasCurve).signedAreasMm2) * p106.joulesPerMm2, 'That uses one area. Use the swing of the running total.']),
    },
    explanation: 'The total returns to 0, so the reading is consistent.',
    methods: solution([
      `The running totals are ${totalsText(p106.runningTotalsMm2)}.`,
      `The highest is ${signedPlain(totalsMax(p106.runningTotalsMm2))} and the lowest is ${plain(totalsMin(p106.runningTotalsMm2))}, a swing of ${plain(p106.fluctuationMm2)} mm².`,
      `One mm² is 500 × 6 × ${RAD_PER_DEG} = ${sig(p106.joulesPerMm2, 5)} J.`,
      `The fluctuation is ${plain(p106.fluctuationMm2)} × ${sig(p106.joulesPerMm2, 5)} = ${fig(p106.fluctuationOfEnergyJ.valueSI!, 0)} J, that is ${three(p106.fluctuationOfEnergyJ.valueSI!)} J.`,
    ]) },
  { id: 'D02-P107', kind: 'item', lo: 'LO4',
    prompt: 'An engine gives T = 800 + 200 sin 2θ N·m to a machine needing a steady 1100 N·m. What happens, and can a fluctuation of energy be given?',
    given: ['T = 800 + 200 sin 2θ N·m', 'Load torque 1100 N·m, steady'],
    fields: [field('net', NET, 'J', r107.netWorkPerCycleJ, ENERGY),
      choice('what', 'What happens?', ['The speed repeats every turn and ΔE = 200 J', 'The machine slows every turn and no ΔE can be given', 'The machine speeds up every turn and no ΔE can be given', 'The speed stays the same and ΔE = 0'], 1)],
    slip: '',
    advice: {
      net: wrong(`The work in is ${fig(r107.meanTorqueNm, 0)} × ${fig(TWO_PI, 4)} J and the work out is 1100 × ${fig(TWO_PI, 4)} J.`, [-r107.netWorkPerCycleJ, 'Check the sign. The load takes more than the engine gives.']),
      what: ['The machine slows down every turn, so there is no steady swing to measure.', '', 'The load takes more than the engine gives, so the shaft loses energy and slows.', 'A load the curve never reaches is not balanced: the shaft gives up energy all the time.'],
    },
    explanation: 'A flywheel would slow the fall of speed, but it could not stop it.',
    methods: solution([
      `The largest engine torque is ${sig(readingAt(r107, 45).torqueNm)} N·m, below the load of 1100 N·m.`,
      `Work in less work out is (${fig(r107.meanTorqueNm, 0)} − 1100) × ${fig(TWO_PI, 4)} = ${sig(r107.netWorkPerCycleJ)} J.`,
      'The shaft loses this energy in every turn and slows down.',
      'So no steady fluctuation of energy can be given.',
    ]) },
  { id: 'D02-P108', kind: 'item', lo: 'LO4', figure: 'stored-energy',
    prompt: `The plot shows the stored energy for the torque T = 300 sin θ N·m with no load. The fluctuation of energy is ${fig(swingJ('P108'), 0)} J. What is its coefficient of fluctuation of energy?`,
    given: ['T = 300 sin θ N·m, load 0', `ΔE = ${fig(swingJ('P108'), 0)} J`],
    fields: [choice('CE', 'Coefficient of fluctuation of energy', ['0', fig(swingJ('P108'), 0), 'It has no value', '2'], run('P108').coefficientOfFluctuationOfEnergy.status === 'valid' ? 0 : 2)],
    slip: '',
    advice: {
      CE: ['The coefficient is the fluctuation divided by the work per turn, and here the work is zero.', 'That is the fluctuation itself, in joules. The coefficient divides it by the work per turn.', '',
        `Dividing ${fig(swingJ('P108'), 0)} J by the torque size gives a number with no meaning. Divide by the work per turn.`],
    },
    explanation: `The energy still swings, from 0 to ${fig(swingJ('P108'), 0)} J, so the fluctuation itself is real.`,
    methods: solution([
      'The work per turn of 300 sin θ is zero.',
      'The coefficient is ΔE divided by the work per turn.',
      'Dividing by zero has no value, so the coefficient is not defined.',
    ]) },
];
