// D04 written problems: seven worked examples, five practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the D04 model. tests/content.test.ts compares them with
// draft/fixtures.json and tests/content-reference.json, both written by Python without the model. Wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { d04HalfTurnWorksJ, d04SwingComparison } from './model';
import type { D04Run } from './model';
import { CYCLE_2, at, delayed, delaysDeg, evenSumText, fig4, fourStroke, ordered, params, runOf, swing, waves, wavesText, whole } from './view';
import type { Single } from './view';

const SECOND = [-40, -260, 1300, -60], ITEM = [-35, -210, 1100, -45];
/** The engine rig: 40 mm crank, 140 mm rod, 0.8 kg, 100 rad/s, a 1200 N gas load that drives on both strokes. */
export const RIG: Single = { kind: 'engine', engine: { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'per-half-turn', towardShaftN: [1200, -1200] } } };
export const WAVES_THREE: Single = waves(400, [[1, 0, 250], [2, -90, 0], [3, 0, 60], [6, 25, 0]]);
export const WAVES_TWO: Single = waves(300, [[1, 0, 120], [2, 80, 0], [3, 0, -40], [4, 0, 30]]);

const even = (n: number, works?: readonly number[]) => runOf(params(n, { kind: 'even' }, fourStroke(works)));
const late = (works: readonly number[] | undefined, ...delays: number[]) => runOf(params(delays.length, delayed(...delays), fourStroke(works)));
const harmonic = (n: number, single: Single) => runOf(params(n, { kind: 'even' }, single, CYCLE_2));

const one = even(1), two = even(2), larger = even(2, SECOND), largerOne = even(1, SECOND);
const groups = [1, 2, 3, 4, 6].map((n) => even(n));
const [three, four, six] = [groups[2]!, groups[3]!, groups[4]!];
const w3one = harmonic(1, WAVES_THREE), w3 = harmonic(3, WAVES_THREE), p3one = harmonic(1, WAVES_TWO), p3 = harmonic(2, WAVES_TWO);
const rig = runOf(params(1, { kind: 'even' }, RIG, CYCLE_2)), rigs = runOf(params(2, delayed(0, 90), RIG, CYCLE_2));
const close = late(undefined, 0, 180), bunched = late(undefined, 0, 180, 360), together = late(undefined, 0, 0);
const order6 = runOf(params(6, ordered(1, 5, 3, 6, 2, 4)));
const itemOne = even(1, ITEM), itemTwo = even(2, ITEM), itemThree = even(3, ITEM);
const itemNinety = late(ITEM, 0, 90, 180, 270), itemSpread = even(4, ITEM);
const five = even(5);
const order132 = runOf(params(3, ordered(1, 3, 2))), order123 = runOf(params(3, ordered(1, 2, 3)));

/** The runs behind the problems, so that the test can check them all. */
export const numbers = { one, two, larger, largerOne, groups, w3one, w3, p3one, p3, rig, rigs, close, bunched, together, order6, itemOne, itemTwo, itemThree, itemNinety, itemSpread, five, order132, order123 };

// ── Fields and feedback ──────────────────────────────────────────────────────────────────────────────────────────────
/** Accepted: a fixed allowance for the quantity plus a share of it. */
const within = (value: number, atol: number) => ({ abs: atol + 0.005 * Math.abs(value) });
const torque = (id: string, label: string, value: number, decimals: number) => num(id, label, 'N·m', value, decimals, within(value, 0.05));
const energy = (id: string, label: string, value: number, decimals: number) => num(id, label, 'J', value, decimals, within(value, 0.5));
const ratio = (id: string, label: string, value: number, decimals: number) => num(id, label, '', value, decimals, within(value, 0.005));
const coefficient = (value: number) => num('CE', 'Coefficient of fluctuation of energy', '', value, 4, { abs: 0.005 });
const degrees = (id: string, label: string, value: number) => num(id, label, '°', value, 0, { abs: 0.5 });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const method = (...steps: string[]) => [{ name: 'Solution', steps }];
const signedWhole = (x: number) => (x > 0 ? '+' : '') + whole(x);
const signed4 = (x: number) => (x > 0 ? '+' : '') + fig4(x);
const listed = (run: D04Run) => delaysDeg(run).map((d) => `${d}°`).join(', ');
const delayFields = (run: D04Run, prefix: string, label: string) => delaysDeg(run).map((d, i) => degrees(`${prefix}${i + 1}`, `${label} ${i + 1}`, d));
const delayAdvice = (run: D04Run, prefix: string, otherwise: string, ...slips: readonly (readonly [(d: number, i: number) => number, string])[]): Record<string, Advice> =>
  Object.fromEntries(delaysDeg(run).map((d, i) => [`${prefix}${i + 1}`, wrong(otherwise, ...slips.flatMap(([f, says]): [number, string][] => (Math.abs(f(d, i) - d) > 1 ? [[f(d, i), says]] : [])))]));
const delayChoice = (id: string, label: string, right: string, wrongList: string) => choice(id, label, [wrongList, right], 1);
/** How many times one arrangement swings compared with another. */
const times = (run: D04Run, against: D04Run) => d04SwingComparison(run, against).times.valueSI!;
const storedEnds = (run: D04Run) => [0, 180, 360, 540, 720].map((deg) => at(run, deg % 720).energyJ);
const list = (values: readonly number[], f: (x: number) => string) => `${values.slice(0, -1).map(f).join(', ')} and ${f(values.at(-1)!)}`;
const extreme = (run: D04Run, which: 'energyMin' | 'energyMax') => { const e = run.energy[which] as { angleRad: number; valueJ: number }; return { deg: (e.angleRad * 180) / Math.PI, valueJ: e.valueJ }; };
const coeff = (run: D04Run) => run.energy.coefficientOfFluctuationOfEnergy.valueSI!;

export const solved: readonly GearProblem[] = [
  {
    id: 'D04-P001', kind: 'worked',
    prompt: 'A four-stroke cylinder with stroke works −30, −220, +1050 and −50 J, drawn as triangles, has a twin on the same shaft that fires 360° after it. Find the shaft torque at 90°, 450°, 540° and 630°, the work per cycle and the mean torque.',
    fields: [torque('T90', 'Shaft torque at 90°', at(two, 90).torqueNm, 1), torque('T450', 'Shaft torque at 450°', at(two, 450).torqueNm, 1), num('T540', 'Shaft torque at 540°', 'N·m', Math.abs(at(two, 540).torqueNm) < 1e-6 ? 0 : at(two, 540).torqueNm, 0, { abs: 0.05 }), torque('T630', 'Shaft torque at 630°', at(two, 630).torqueNm, 1), energy('W', 'Work per cycle', two.energy.workPerCycleJ, 0), torque('Tm', 'Mean torque', two.energy.meanTorqueNm, 1)],
    methods: method(
      'Cylinder 2 is 360° behind. At θ it is where cylinder 1 is at θ − 360° (the same as θ + 360° on a 720° cycle).',
      `At 90°: cylinder 1 is in suction, ${fig4(at(two, 90).partsNm[0]!)} N·m; cylinder 2 is at 450°, in expansion, ${signed4(at(two, 90).partsNm[1]!)} N·m. The sum is ${signed4(at(two, 90).torqueNm)} N·m.`,
      `At 450° the two swap, so the sum is again ${signed4(at(two, 450).torqueNm)} N·m.`, 'At 540° both are at the end of a stroke: the sum is 0.',
      `At 630°: ${fig4(at(two, 630).partsNm[0]!)} + (${fig4(at(two, 630).partsNm[1]!)}) = ${fig4(at(two, 630).torqueNm)} N·m, the smallest value of the sum.`,
      `Work per cycle = 2 × ${whole(one.energy.workPerCycleJ)} = ${whole(two.energy.workPerCycleJ)} J. Mean torque = ${whole(two.energy.workPerCycleJ)} / 4π = ${fig4(two.energy.meanTorqueNm)} N·m.`,
    ),
    slip: '', explanation: 'The shaft feels the two cylinders added at the same angle, each read at its own point of the cycle.',
  },
  {
    id: 'D04-P002', kind: 'practice', figure: 'hints-D04-P002',
    prompt: 'A cylinder has stroke works −40, −260, +1300 and −60 J, as triangles. Two of them on one shaft fire 360° apart. Find the shaft torque at 450°, the work per cycle, the mean torque and the fluctuation of energy.',
    fields: [torque('T450', 'Shaft torque at 450°', at(larger, 450).torqueNm, 1), energy('W', 'Work per cycle', larger.energy.workPerCycleJ, 0), torque('Tm', 'Mean torque', larger.energy.meanTorqueNm, 1), energy('dE', 'Fluctuation of energy', swing(larger), 1)],
    advice: {
      T450: wrong('read cylinder 1 at 450° and cylinder 2 at 90°, then add with signs.', [2 * at(larger, 450).partsNm[0]!, 'the second cylinder is 360° behind. Read it at 90°.']),
      W: wrong('the work per cycle is the number of cylinders times one cylinder’s.', [larger.energy.workPerCycleJ / 2, 'there are two cylinders.']),
      Tm: wrong('divide the work per cycle by 4π.', [larger.energy.meanTorqueNm / 2, 'there are two cylinders.'], [2 * larger.energy.meanTorqueNm, 'a cycle is two turns. Divide by 4π, not 2π.']),
      dE: wrong('the part of the tall triangle above the mean line is a smaller triangle of the same shape.', [swing(largerOne), 'that is one cylinder on its own. There are two, a whole turn apart.']),
    },
    methods: method(
      `At 450° cylinder 1 is at its expansion peak and cylinder 2 is in suction at 90°: the sum is ${fig4(at(larger, 450).torqueNm)} N·m. Work ${whole(larger.energy.workPerCycleJ)} J, mean ${fig4(larger.energy.meanTorqueNm)} N·m.`,
      `In every turn the shaft torque is a triangle of area ${SECOND[2]} − ${-SECOND[0]!} = ${whole(d04HalfTurnWorksJ(larger)[0]!)} J and peak ${fig4(at(larger, 450).torqueNm)} N·m, then one of ${whole(SECOND[1]!)} − ${-SECOND[3]!} = ${whole(d04HalfTurnWorksJ(larger)[1]!)} J. The part of the tall triangle above the mean is a smaller triangle of the same shape, so ΔE = ${whole(d04HalfTurnWorksJ(larger)[0]!)} × (1 − ${fig4(larger.energy.meanTorqueNm)}/${fig4(at(larger, 450).torqueNm)})² = ${fig4(swing(larger))} J.`,
    ),
    slip: '', explanation: 'With the cylinders a whole turn apart, a working stroke comes in every turn.',
  },
  {
    id: 'D04-P003', kind: 'worked',
    prompt: 'Find the firing delays for (a) three, four and six cylinders evenly spaced on a four-stroke cycle; (b) three and two cylinders on a 360° cycle; (c) four cylinders on 720° firing in the order 1-3-4-2.',
    fields: [
      delayChoice('a3', 'Three on 720°', listed(three), '0°, 120°, 240°'), delayChoice('a4', 'Four on 720°', listed(four), '0°, 90°, 180°, 270°'), delayChoice('a6', 'Six on 720°', listed(six), '0°, 60°, 120°, 180°, 240°, 300°'),
      delayChoice('b3', 'Three on 360°', listed(w3), '0°, 240°, 480°'), delayChoice('b2', 'Two on 360°', listed(p3), '0°, 360°'), delayChoice('c', 'Order 1-3-4-2, cylinders 1 to 4', listed(runOf(params(4, ordered(1, 3, 4, 2)))), listed(four)),
    ],
    methods: method(
      'Even spacing is the cycle divided by the number of cylinders.',
      `(a) 720°/3 = 240°: ${listed(three)}. 720°/4 = 180°: ${listed(four)}. 720°/6 = 120°: ${listed(six)}.`, `(b) 360°/3 = 120°: ${listed(w3)}. 360°/2 = 180°: ${listed(p3)}.`,
      `(c) The order gives the places: cylinder 1 fires first (0°), cylinder 3 second (180°), cylinder 4 third (360°), cylinder 2 fourth (540°). Listed by cylinder number: ${listed(runOf(params(4, ordered(1, 3, 4, 2))))}.`,
      `The order 1-2-4-3 gives ${listed(runOf(params(4, ordered(1, 2, 4, 3))))}: the same four delays, so the same combined curve.`,
    ),
    slip: '', explanation: 'For four-stroke cylinders divide 720°, never 360°.',
  },
  {
    id: 'D04-P004', kind: 'practice', figure: 'hints-D04-P004',
    prompt: 'Six cylinders on a 720° cycle fire in the order 1-5-3-6-2-4. Give the firing delays of cylinders 1 to 6.',
    fields: delayFields(order6, 'd', 'Delay of cylinder'),
    advice: delayAdvice(order6, 'd', 'the delay of a cylinder comes from its place in the order, times 720°/6.',
      [(_d, i) => 120 * i, 'those are the delays in the order of firing. Cylinder 5 fires second, so cylinder 5 gets the second delay. List them by cylinder number.'],
      [(d) => d / 2, 'the cycle is 720°, not 360°, so the step is 120°, not 60°.']),
    methods: method(`Places: 1 first (0°), 5 second (120°), 3 third (240°), 6 fourth (360°), 2 fifth (480°), 4 sixth (600°). By cylinder: ${listed(order6)}.`),
    slip: '', explanation: 'The swing of energy is the same as for six evenly spaced cylinders in any order.',
  },
  {
    id: 'D04-P005', kind: 'worked', figure: 'plot-D04-P005',
    prompt: `One cylinder’s torque on a 360° cycle is ${wavesText(WAVES_THREE)} N·m. Three such cylinders have cranks 120° apart. Find the combined torque, the fluctuations of energy and the equal-basis ratio. Read the fluctuation of one cylinder from the table under the plot.`,
    fields: [energy('dE1', 'Fluctuation of one', swing(w3one), 1), energy('dE3', 'Fluctuation of three', swing(w3), 1), energy('dEeq', 'Equal-basis fluctuation', w3.equalBasis.singleFluctuationJ, 0), ratio('r', 'Equal-basis ratio', w3.equalBasis.ratio.valueSI!, 2)],
    methods: method(
      'Moving a wave that repeats k times by 120° turns it by k × 120°. Three copies cancel unless k × 120° is a whole number of turns, that is unless k is a multiple of 3.',
      `So the survivors are k = 3 and k = 6: the shaft torque is ${evenSumText(WAVES_THREE, 3)} N·m.`,
      `One cylinder: work ${whole(w3one.energy.workPerCycleJ)} J, fluctuation ${fig4(swing(w3one))} J (from the table under the plot), coefficient ${fig4(coeff(w3one))}.`,
      `Three: work ${whole(w3.energy.workPerCycleJ)} J. The stored energy of the two surviving waves is E = 60(1 − cos 3θ) + 12.5 sin 6θ, from ${fig4(extreme(w3, 'energyMin').valueJ)} J to ${fig4(extreme(w3, 'energyMax').valueJ)} J. It turns where the torque crosses its mean, at sin 3θ = ${fig4(Math.sin((3 * extreme(w3, 'energyMax').deg * Math.PI) / 180))}. So the fluctuation is ${fig4(swing(w3))} J and the coefficient ${fig4(coeff(w3))}.`,
      `One cylinder doing the same work swings by 3 × ${fig4(swing(w3one))} = ${fig4(w3.equalBasis.singleFluctuationJ)} J, ${fig4(w3.equalBasis.ratio.valueSI!)} times as much.`,
    ),
    slip: '', explanation: 'Only the waves that repeat a multiple of three times a cycle survive.',
  },
  {
    id: 'D04-P006', kind: 'practice', figure: 'hints-D04-P006',
    prompt: `One cylinder gives ${wavesText(WAVES_TWO)} N·m on a 360° cycle. Two such cylinders are 180° apart. Find the fluctuation of energy of the shaft and of one cylinder, and the equal-basis ratio. Read the fluctuation of one cylinder from the table under the plot.`,
    fields: [energy('dE2', 'Fluctuation of two', swing(p3), 1), energy('dE1', 'Fluctuation of one', swing(p3one), 1), ratio('r', 'Equal-basis ratio', p3.equalBasis.ratio.valueSI!, 3)],
    advice: {
      dE2: wrong('keep only the waves with even k, then find the highest and lowest stored energy.', [swing(p3one), 'the sin θ and sin 3θ waves are kept there. With two cylinders only even values of k survive.']),
      dE1: wrong('read the highest and lowest stored energy of one cylinder from the table.', [swing(p3), 'that is the shaft with two cylinders. Read one cylinder on its own.']),
      r: wrong('divide the swing of one cylinder doing the same work by the swing of the two.', [swing(p3one) / swing(p3), 'the fair comparison is one cylinder doing the same work: twice one cylinder’s fluctuation.']),
    },
    methods: method(
      `The shaft torque is ${evenSumText(WAVES_TWO, 2)} N·m. The stored energy 80 sin 2θ + 15(1 − cos 4θ) runs from ${whole(extreme(p3, 'energyMin').valueJ)} J to ${whole(extreme(p3, 'energyMax').valueJ)} J, so the fluctuation is ${fig4(swing(p3))} J.`,
      `One cylinder swings by ${fig4(swing(p3one))} J (from the table under the plot), so the equal-basis ratio is 2 × ${fig4(swing(p3one))} / ${whole(swing(p3))} = ${fig4(p3.equalBasis.ratio.valueSI!)}.`,
    ),
    slip: '', explanation: 'Two cylinders half a turn apart cancel the waves that repeat an odd number of times.',
  },
  {
    id: 'D04-P007', kind: 'worked', figure: 'plot-D04-P007',
    prompt: 'The cylinder with stroke works −30, −220, +1050 and −50 J is used in groups of 1, 2, 3, 4 and 6, evenly spaced on 720°. Find each fluctuation of energy and its ratio to one cylinder doing the same work.',
    fields: [ratio('r2', 'Ratio, two cylinders', two.equalBasis.ratio.valueSI!, 3), ratio('r3', 'Ratio, three cylinders', three.equalBasis.ratio.valueSI!, 3), ratio('r4', 'Ratio, four cylinders', four.equalBasis.ratio.valueSI!, 2), ratio('r6', 'Ratio, six cylinders', six.equalBasis.ratio.valueSI!, 2)],
    methods: method(
      'The delays are 360°, 240°, 180° and 120° apart.', `The work per cycle is ${list(groups.map((r) => r.energy.workPerCycleJ), whole)} J.`,
      `Read each fluctuation from the table under the plot of that arrangement: ${list(groups.map(swing), fig4)} J.`,
      `One cylinder of the same work swings by n × ${fig4(swing(one))} J: ${list(groups.map((r) => r.equalBasis.singleFluctuationJ), fig4)} J.`,
      `The ratios are ${list(groups.map((r) => r.equalBasis.ratio.valueSI!), fig4)}.`,
      `Check for four cylinders: the half turns add to one triangle each, and the swing is ${whole(one.energy.workPerCycleJ)}/4 = ${fig4(swing(four))} J. Check for two cylinders: every turn has a triangle of ${whole(d04HalfTurnWorksJ(two)[0]!)} J and peak ${fig4(at(two, 450).torqueNm)} N·m, so the swing is ${whole(d04HalfTurnWorksJ(two)[0]!)} × (1 − ${fig4(two.energy.meanTorqueNm)}/${fig4(at(two, 450).torqueNm)})² = ${fig4(swing(two))} J.`,
    ),
    slip: '', explanation: 'More cylinders, evenly spaced, swing far less than one large cylinder doing the same work.',
  },
  {
    id: 'D04-P012', kind: 'practice', figure: 'hints-D04-P012',
    prompt: `Two cylinders with stroke works −40, −260, +1300 and −60 J, as triangles, fire 360° apart. Their shaft swings by ${fig4(swing(larger))} J. One such cylinder alone swings by ${fig4(swing(largerOne))} J. Find the swing of one cylinder doing the same work as the two, and how many times smaller the swing of the two is.`,
    fields: [energy('dEeq', 'Equal-basis fluctuation', larger.equalBasis.singleFluctuationJ, 0), ratio('r', 'Equal-basis ratio', larger.equalBasis.ratio.valueSI!, 3)],
    advice: {
      dEeq: wrong('one cylinder doing all the work of the two swings twice as much as one of them.', [swing(largerOne), `one cylinder doing all ${whole(larger.energy.workPerCycleJ)} J swings twice as much as one doing ${whole(largerOne.energy.workPerCycleJ)} J.`]),
      r: wrong('divide the equal-basis swing by the swing of the two.', [swing(largerOne) / swing(larger), 'that compares with one small cylinder, which does half the work.']),
    },
    methods: method(`The equal-basis cylinder swings by 2 × ${fig4(swing(largerOne))} = ${fig4(larger.equalBasis.singleFluctuationJ)} J. The ratio is ${fig4(larger.equalBasis.singleFluctuationJ)} / ${fig4(swing(larger))} = ${fig4(larger.equalBasis.ratio.valueSI!)}.`),
    slip: '', explanation: 'Compare with one cylinder doing the same work, not with one of the small cylinders.',
  },
  {
    id: 'D04-P009', kind: 'worked',
    prompt: 'Two cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, share a shaft. The second fires 180° after the first. Find the fluctuation of energy and compare it with one cylinder and with even spacing.',
    fields: [energy('dE', 'Fluctuation of energy', swing(close), 0), coefficient(coeff(close)), energy('extra', 'More than one cylinder alone', d04SwingComparison(close, one).extraJ, 1)],
    methods: method(
      'Delays 0° and 180°: the working strokes run from 360° to 540° and from 540° to 720°. Both are in the second turn.',
      `Each half turn holds one triangle, the sum of the two strokes there: ${list(d04HalfTurnWorksJ(close), signedWhole)} J. The mean work in a half turn is ${whole(close.energy.workPerCycleJ / 4)} J, so the stored energy at the ends of the half turns is ${list(storedEnds(close), whole)} J. It is lowest where the third triangle climbs to the mean torque, ${whole(extreme(close, 'energyMin').valueJ)} J at ${extreme(close, 'energyMin').deg.toFixed(1)}°. It is highest where the fourth falls back to the mean, ${signed4(extreme(close, 'energyMax').valueJ)} J at ${extreme(close, 'energyMax').deg.toFixed(1)}°.`,
      `ΔE = ${fig4(swing(close))} J. The coefficient is ${fig4(coeff(close))}.`,
      `One cylinder alone swings by ${fig4(swing(one))} J, so the pair swings by ${fig4(d04SwingComparison(close, one).extraJ)} J more. Even spacing gives ${fig4(swing(two))} J.`,
    ),
    slip: '', explanation: 'Working strokes that come one after the other leave a whole turn with no drive.',
  },
  {
    id: 'D04-P010', kind: 'practice', figure: 'hints-D04-P010',
    prompt: 'Three cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, fire at 0°, 180° and 360°. Find the fluctuation of energy, its coefficient, and how many times it is that of three evenly spaced cylinders.',
    fields: [energy('dE', 'Fluctuation of energy', swing(bunched), 1), coefficient(coeff(bunched)), ratio('times', 'Times the evenly spaced value', times(bunched, three), 3)],
    advice: {
      dE: wrong('find the stored energy at the end of each half turn, then where the torque crosses its mean.', [swing(three), 'that is the evenly spaced value. These delays are 0°, 180° and 360°, not 0°, 240° and 480°.']),
      CE: wrong('divide the fluctuation of energy by the work per cycle.', [coeff(three), 'that is the evenly spaced value. These delays are 0°, 180° and 360°.']),
      times: wrong('divide the bunched swing by the evenly spaced one.', [times(three, bunched), 'the ratio is upside down. Divide the bunched swing by the even one.']),
    },
    methods: method(
      `The triangles of the four half turns are ${list(d04HalfTurnWorksJ(bunched), signedWhole)} J, against a mean of ${(bunched.energy.workPerCycleJ / 4).toFixed(1)} J per half turn. The stored energy at the ends is ${list(storedEnds(bunched), (x) => (Math.abs(x) < 1e-6 ? '0' : x % 1 ? fig4(x) : whole(x)))} J.`,
      `It is highest, ${fig4(extreme(bunched, 'energyMax').valueJ)} J, where the first triangle falls back to the mean, and lowest, ${fig4(extreme(bunched, 'energyMin').valueJ)} J, where the third climbs to it. So ΔE = ${fig4(swing(bunched))} J and C_E = ${fig4(coeff(bunched))}, ${fig4(times(bunched, three))} times the ${fig4(swing(three))} J of three evenly spaced cylinders.`,
    ),
    slip: '', explanation: 'Bunched cylinders swing more than evenly spaced ones doing the same work.',
  },
  {
    id: 'D04-P008', kind: 'worked', figure: 'plot-D04-P008',
    prompt: 'Two engine rigs (crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s, a 1200 N gas load that drives on both strokes) share one shaft, their cranks 90° apart, on a 360° cycle. Compare two rigs with one.',
    given: [`One rig: ${whole(rig.energy.workPerCycleJ)} J per turn, mean torque ${fig4(rig.energy.meanTorqueNm)} N·m, fluctuation ${fig4(swing(rig))} J, coefficient ${fig4(coeff(rig))}`],
    fields: [torque('Tm2', 'Mean torque of two', rigs.energy.meanTorqueNm, 2), energy('dE2', 'Fluctuation of two', swing(rigs), 2), ratio('r', 'Equal-basis ratio', rigs.equalBasis.ratio.valueSI!, 3)],
    methods: method(
      'The two curves are added angle by angle, the second 90° later.',
      `The table of the combined curve gives, for the two rigs, a mean torque of ${fig4(rigs.energy.meanTorqueNm)} N·m, a fluctuation of ${fig4(swing(rigs))} J and a coefficient of ${fig4(coeff(rigs))}.`,
      `One rig doing the same work would swing by ${fig4(rigs.equalBasis.singleFluctuationJ)} J.`, `The equal-basis ratio is ${fig4(rigs.equalBasis.singleFluctuationJ)} / ${fig4(swing(rigs))} = ${fig4(rigs.equalBasis.ratio.valueSI!)}.`,
    ),
    slip: '', explanation: 'Cranks at right angles smooth the two engines even though each drives on both strokes.',
  },
  {
    id: 'D04-P011', kind: 'worked',
    prompt: 'Two cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, have the same firing delay. Find the fluctuation of energy and the equal-basis ratio.',
    fields: [energy('dE', 'Fluctuation of energy', swing(together), 0), num('r', 'Equal-basis ratio', '', together.equalBasis.ratio.valueSI!, 3, { abs: 0.005 })],
    methods: method(
      'With equal delays the sum is twice one curve: one cylinder of twice the size.', `ΔE = 2 × ${fig4(swing(one))} = ${fig4(swing(together))} J. The coefficient stays ${fig4(coeff(together))}.`,
      `One cylinder doing the same work is the same thing, so the ratio is ${fig4(together.equalBasis.ratio.valueSI!)}. Nothing is gained.`,
    ),
    slip: '', explanation: 'Cylinders that fire together act like one larger cylinder.',
  },
];

/** The hints of each practice problem and question, opened one at a time (topic SSOT 3.4 and 3.5; wording of the manuscript). */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D04-P002': ['At 450° the second cylinder is where the first is at 90°.', 'The peak of a triangle is twice its area divided by π.', 'The work per cycle is twice one cylinder’s.', 'The shaft torque is the same in every turn: a tall triangle above zero, then a shallow one below. The swing is the part of the tall triangle above the mean line.'],
  'D04-P004': ['The step is 720°/6.', 'A cylinder’s place in the order gives its delay.', 'Write the delays by cylinder number, not by place.'],
  'D04-P006': ['Which values of k are multiples of 2?', 'The stored energy of the sum is 80 sin 2θ + 15(1 − cos 4θ); the torque crosses its mean at 45°, 135°, 225° and 315°.', 'On an equal basis compare with twice one cylinder’s fluctuation.'],
  'D04-P012': ['The two cylinders do twice the work of one.', 'Make one cylinder twice as strong: its swing doubles.', 'Divide by the swing of the two.'],
  'D04-P010': ['Even spacing would be 240°.', 'In each half turn the three strokes add to one triangle. Find the stored energy at the end of each half turn, then where the torque crosses its mean.', `Compare with the ${fig4(swing(three))} J of three evenly spaced cylinders.`],
  'D04-P101': ['Read cylinder 1 at 420°.', 'The second cylinder is 360° behind: read it at 60°.', 'Add with signs.'],
  'D04-P102': ['The work per cycle of one cylinder is the sum of its four stroke works.', 'Divide the work by the angle of one cycle in radians.'],
  'D04-P103': ['How long is one four-stroke cycle?', 'Divide it by the number of cylinders.'],
  'D04-P104': ['The step is 720°/3.', 'Compare the two sets of delays, not their order.'],
  'D04-P105': ['The fluctuation is the highest stored energy minus the lowest.', 'The coefficient is the fluctuation divided by the work per cycle.'],
  'D04-P106': ['One cylinder doing the same work does three times the work.', 'Its swing is three times as large.'],
  'D04-P107': ['In which turn do the two working strokes fall?', 'How long does the shaft go without one?'],
  'D04-P108': ['The even spacing for four cylinders is 720°/4.', 'With 90° spacing, which part of the cycle has no working stroke?', 'For 180° spacing you can use one cylinder’s net work divided by 4.'],
};

const half = (id: string) => `the four-stroke cycle is 720°, not 360°: divide 720° by ${id}.`;
export const items: readonly GearProblem[] = [
  {
    id: 'D04-P101', kind: 'item', lo: 'LO1', figure: 'hints-D04-P101', prompt: 'A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Two such cylinders fire 360° apart. Find the shaft torque at 420°.',
    fields: [torque('T420', 'Shaft torque at 420°', at(itemTwo, 420).torqueNm, 1)],
    advice: { T420: wrong('read cylinder 1 at 420°, cylinder 2 at 60°, and add with signs.', [2 * at(itemTwo, 420).partsNm[0]!, 'the second cylinder is 360° behind. At 420° it is where the first was at 60°.']) },
    slip: '',
    explanation: `${fig4(at(itemTwo, 420).partsNm[0]!)} − ${fig4(-at(itemTwo, 420).partsNm[1]!)} = ${fig4(at(itemTwo, 420).torqueNm)} N·m.`,
  },
  {
    id: 'D04-P102', kind: 'item', lo: 'LO1', figure: 'hints-D04-P102', prompt: 'A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Three such cylinders fire 240° apart. Find the work per cycle and the mean torque of the shaft.',
    fields: [energy('W', 'Work per cycle', itemThree.energy.workPerCycleJ, 0), torque('Tm', 'Mean torque', itemThree.energy.meanTorqueNm, 1)],
    advice: {
      W: wrong('add the four stroke works of one cylinder, then multiply by three.', [itemOne.energy.workPerCycleJ, 'that is one cylinder. There are three.']),
      Tm: wrong('divide the work per cycle by the angle of one cycle in radians.', [2 * itemThree.energy.meanTorqueNm, 'the cycle is 720°. Divide the work by 4π, not 2π.']),
    },
    slip: '',
    explanation: `3 × ${whole(itemOne.energy.workPerCycleJ)} = ${whole(itemThree.energy.workPerCycleJ)} J; ${whole(itemThree.energy.workPerCycleJ)} / 4π = ${fig4(itemThree.energy.meanTorqueNm)} N·m.`,
  },
  {
    id: 'D04-P103', kind: 'item', lo: 'LO2', figure: 'hints-D04-P103', prompt: 'Five cylinders on a four-stroke cycle are evenly spaced. Give their firing delays.',
    fields: delayFields(five, 'd', 'Delay of cylinder'),
    advice: delayAdvice(five, 'd', 'divide the cycle by the number of cylinders and take that step each time.', [(d) => d / 2, half('five')]),
    slip: '', explanation: `720°/5 = ${delaysDeg(five)[1]}°.`,
  },
  {
    id: 'D04-P104', kind: 'item', lo: 'LO2', figure: 'hints-D04-P104', prompt: 'Three cylinders on a 720° cycle fire in the order 1-3-2, or in the order 1-2-3. Give the delays of cylinders 1, 2 and 3 for each order. Does the shaft torque curve change?',
    fields: [...delayFields(order132, 'a', 'Order 1-3-2: cylinder'), ...delayFields(order123, 'b', 'Order 1-2-3: cylinder'), choice('change', 'Does the shaft curve change?', ['yes', 'no'], 1)],
    advice: {
      ...delayAdvice(order132, 'a', 'a cylinder’s place in the order, times the step of 720°/3, gives its delay.', [(d) => d / 2, half('three')]),
      ...delayAdvice(order123, 'b', 'a cylinder’s place in the order, times the step of 720°/3, gives its delay.', [(d) => d / 2, half('three')]),
      change: ['the order only says which cylinder fires at each delay. The shaft adds the same three curves.', ''],
    },
    slip: '', explanation: `Both orders use ${listed(order123)}, so the curve is the same.`,
  },
  {
    id: 'D04-P105', kind: 'item', lo: 'LO3', figure: 'hints-D04-P105', prompt: 'A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Three such cylinders fire 240° apart. Read the fluctuation of energy of the shaft from the table under the plot, and find its coefficient.',
    fields: [energy('dE', 'Fluctuation of energy', swing(itemThree), 1), coefficient(coeff(itemThree))],
    advice: {
      dE: wrong('take the highest stored energy in the table minus the lowest.', [swing(itemOne), 'that is one cylinder on its own. Read the table for all three.']),
      CE: wrong('divide the fluctuation by the work per cycle of the shaft.', [swing(itemThree) / itemOne.energy.workPerCycleJ, 'divide by the work of all three cylinders, not of one.']),
    },
    slip: '',
    explanation: `ΔE = ${fig4(swing(itemThree))} J and C_E = ${fig4(swing(itemThree))} / ${whole(itemThree.energy.workPerCycleJ)} = ${fig4(coeff(itemThree))}.`,
  },
  {
    id: 'D04-P106', kind: 'item', lo: 'LO3', figure: 'hints-D04-P106', prompt: `A cylinder with stroke works −35, −210, +1100 and −45 J as triangles on 720° swings by ${fig4(swing(itemOne))} J on its own. Three such cylinders, 240° apart, swing by ${fig4(swing(itemThree))} J. How many times smaller is the swing of the three than that of one cylinder doing the same work?`,
    fields: [ratio('r', 'Equal-basis ratio', itemThree.equalBasis.ratio.valueSI!, 3)],
    advice: { r: wrong('one cylinder doing the same work swings three times as much as one of the three.', [swing(itemOne) / swing(itemThree), `that compares with the one small cylinder. The fair comparison is one cylinder doing all ${whole(itemThree.energy.workPerCycleJ)} J.`]) },
    slip: '',
    explanation: `3 × ${fig4(swing(itemOne))} = ${fig4(itemThree.equalBasis.singleFluctuationJ)} J, and ${fig4(itemThree.equalBasis.singleFluctuationJ)} / ${fig4(swing(itemThree))} = ${fig4(itemThree.equalBasis.ratio.valueSI!)}.`,
  },
  {
    id: 'D04-P107', kind: 'item', lo: 'LO4', figure: 'hints-D04-P107', prompt: 'Take cylinders with stroke works −30, −220, +1050 and −50 J, as triangles on 720°. One pair of them fires 360° apart, another 180° apart. Which shaft runs smoother, and why?',
    fields: [choice('pick', 'The answer', ['A. The pair 360° apart, because the working strokes are spread over the cycle.', 'B. The pair 180° apart, because the two strokes come one straight after the other.', 'C. Both the same, because they do the same work.', 'D. The pair 180° apart, because it has the smaller delay.'], 0)],
    advice: { pick: ['', 'the two working strokes come one after the other, so a whole turn has none.', 'the work is the same, but not when it comes.', 'the two working strokes come one after the other, so a whole turn has none.'] },
    slip: '', explanation: `360° apart swings by ${fig4(swing(two))} J, 180° apart by ${fig4(swing(close))} J.`,
  },
  {
    id: 'D04-P108', kind: 'item', lo: 'LO4', figure: 'hints-D04-P108', prompt: 'A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Four such cylinders run on one shaft, first spaced 90° apart, then 180° apart. Find both fluctuations of energy, from the table under the plot or by hand, and their ratio.',
    fields: [energy('dE90', 'Fluctuation, 90° apart', swing(itemNinety), 0), energy('dE180', 'Fluctuation, 180° apart', swing(itemSpread), 1), ratio('ratio', '90° value ÷ 180° value', times(itemNinety, itemSpread), 3)],
    advice: {
      dE90: wrong('with 90° spacing a long part of the cycle has no working stroke, so the swing is large.', [swing(itemSpread), 'that is the value for 180° apart.']),
      dE180: wrong('with 180° spacing every half turn has the same triangle: use one cylinder’s net work divided by 4.', [swing(itemNinety), 'that is the value for 90° apart.']),
      ratio: wrong('divide the 90° value by the 180° value.', [times(itemSpread, itemNinety), 'the ratio is upside down: divide the 90° value by the 180° value.']),
    },
    slip: '',
    explanation: `${fig4(swing(itemNinety))} J against ${fig4(swing(itemSpread))} J (${whole(itemOne.energy.workPerCycleJ)} J ÷ 4): a ratio of ${fig4(times(itemNinety, itemSpread))}.`,
  },
];
