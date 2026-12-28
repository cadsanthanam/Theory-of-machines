// D12 written problems: three worked examples, three practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares them with
// draft/fixtures.json and tests/content-reference.json, both written by Python without the model. Wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { STANDARD_GRAVITY, discRadiusOfGyrationM, solveTurnRate, solveVehicle, solveWheel, solveWheelSpin } from './model';
import type { PrecessionAxis, SpinFromRateInput, SpinSense, Tendency, VehicleInput, VehicleRun, WheelInput } from './model';
import { axisName, dataOf, radPerS, ship } from './view';

const rotor = (rotorMassKg: number, radiusOfGyrationM: number, rpm: number, precessionRateRadPerS: number, precessionAxis: PrecessionAxis, spinSense: SpinSense = 1, bearingSpanM?: number): VehicleInput =>
  ({ rotorMassKg, radiusOfGyrationM, spinRateRadPerS: radPerS(rpm), spinSense, precessionRateRadPerS, precessionAxis, ...(bearingSpanM === undefined ? {} : { bearingSpanM }) });
const run = (p: VehicleInput): VehicleRun => dataOf(solveVehicle(p));
export const airRate = dataOf(solveTurnRate({ speedMPerS: 60, radiusM: 150 })).turnRateRadPerS;
export const shipRate = dataOf(solveTurnRate({ speedMPerS: 12, radiusM: 240 })).turnRateRadPerS;
/** The turntable's uniform disc, 150 mm in radius. */
const DISC_K = discRadiusOfGyrationM(0.15);

/** The cases of the problems and questions, so that the test can check all of them. */
export const CASES = {
  W1: ship('port'),
  W2: rotor(40, 0.25, 2400, airRate, '-z'),
  W3: { wheelMassKg: 2.2, radiusOfGyrationM: 0.3, pivotDistanceM: 0.18, spinRateRadPerS: radPerS(240), spinSense: 1 } as WheelInput,
  P1: ship('bow-rising'),
  P2: rotor(5, DISC_K, 1500, radPerS(30), '+z', 1, 0.3),
  /** The toy gyroscope: its spin is what is asked for, from 0.5 revolutions a second round the pivot. */
  P3: { wheelMassKg: 0.15, radiusOfGyrationM: 0.025, pivotDistanceM: 0.04, precessionRateRadPerS: 0.5 * 2 * Math.PI, precessionSense: 'clockwise-from-above' } as SpinFromRateInput,
  T1: rotor(600, 0.25, 1500, 0.02, '+z'),
  T2a: { wheelMassKg: 2.5, radiusOfGyrationM: 0.12, pivotDistanceM: 0.15, spinRateRadPerS: radPerS(1200), spinSense: 1 } as WheelInput,
  T3: { rotorMassKg: 1, radiusOfGyrationM: 1, spinRateRadPerS: 40, spinSense: 1, precessionRateRadPerS: 0.5, precessionAxis: '+y' } as VehicleInput,
  T4a: rotor(1, 1, 60, 1, '+z', -1), T4b: rotor(1, 1, 60, 1, '-z', 1), T4c: rotor(1, 1, 60, 1, '-z', -1),
  T5: rotor(1, 1, 60, 1, '-z', -1),
  T6: rotor(1, 1, 60, 1, '-y', 1),
  T7: rotor(250, 0.2, 3000, 0.04, '+z', 1, 0.8),
  T8: rotor(24, 0.25, 6000, 0.1, '-y', 1, 0.5),
} as const;

const wheelData = (p: WheelInput) => dataOf(solveWheel(p));
const w1 = run(CASES.W1), w2 = run(CASES.W2), w3 = wheelData(CASES.W3), p1 = run(CASES.P1), p2 = run(CASES.P2);
const p3 = dataOf(solveWheelSpin(CASES.P3));
const p3Rpm = p3.spinRateRadPerS / radPerS(1);
const t1 = run(CASES.T1), t2a = wheelData(CASES.T2a), t2b = wheelData({ ...CASES.T2a, spinRateRadPerS: radPerS(600) }), t3 = run(CASES.T3), t7 = run(CASES.T7), t8 = run(CASES.T8);
export const numbers = { w1, w2, w3, p1, p2, p3: { ...p3, rpm: p3Rpm }, t1, t2a, t2b, t3, t7, t8 };

// ── Words for the model's directions ────────────────────────────────────────────────────────────────────────────────────
export const AXES = ['+x', '−x', '+y', '−y', '+z', '−z'] as const;
const axisIndex = (a: string | null) => AXES.indexOf(axisName(a ?? '') as (typeof AXES)[number]);
const ORDER: readonly Tendency[] = ['pitch-up', 'pitch-down', 'yaw-port', 'yaw-starboard', 'none'];
export const BOW = ['rises', 'falls', 'swings to port', 'swings to starboard', 'nothing'] as const;
export const NOSE = ['rises', 'drops', 'swings left', 'swings right', 'nothing'] as const;
const tendencyIndex = (p: VehicleInput) => ORDER.indexOf(run(p).tendency);
export const WAYS = ['up', 'down', 'to port', 'to starboard'] as const;
const wayIndex = (v: readonly number[]) => (v[1] !== 0 ? (v[1]! > 0 ? 2 : 3) : v[2]! > 0 ? 0 : 1);

/** Accepted: a fixed allowance for the quantity plus one percent. */
const within = (value: number, atol = 0) => ({ abs: atol + 0.01 * Math.abs(value) });
const field = (id: string, label: string, unit: string, value: number, decimals: number, atol = 0) => num(id, label, unit, value, decimals, within(value, atol));
const axisField = (id: string, label: string, axis: string | null) => choice(id, label, AXES, axisIndex(axis));
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
/** One reply per option; the right option's entry is never shown. */
const replies = (options: readonly string[], answer: number, says: (option: string) => string): Advice => options.map((o, i) => (i === answer ? '' : says(o)));
const axisReplies = (answer: number, other: string, opposite: string): Advice =>
  AXES.map((a, i) => (i === answer ? '' : a[1] === AXES[answer]![1] ? opposite : `${other} The couple is at right angles to both the spin and the turn.`));
const method = (...steps: string[]) => [{ name: 'Solution', steps }];
const f = (x: number, d: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
const big = (x: number) => Math.round(x).toString().replace(/(\d)(?=\d{3}$)/, x >= 10000 ? '$1 ' : '$1');
const g = STANDARD_GRAVITY;
const AXES_NOTE = 'Axes: x forward, y to port, z up.';
const w1F = w1.bearingCouplePairN!, w1W = w1.weightSharePerBearingN!;

export const solved: readonly GearProblem[] = [
  {
    id: 'D12-P001', kind: 'worked', figure: 'case-turbine',
    prompt: 'A ship turns to port. Find the gyroscopic couple on its turbine, which way it acts on the turbine and on the ship, what the bow does, and the loads on the two bearings.',
    given: ['Rotor mass 1800 kg, radius of gyration 0.35 m', '3600 rev/min, clockwise seen from the stern', 'The ship turns to port at 12 m/s on a circle of 240 m radius', 'Bearings 1.5 m apart, the rotor midway', AXES_NOTE],
    fields: [field('I', 'Moment of inertia', 'kg·m²', w1.inertiaKgM2, 1), field('H', 'Angular momentum', 'N·m·s', w1.angularMomentum.size, 0), field('Om', 'Turn rate', 'rad/s', w1.precession.size, 2), field('M', 'Size of the couple', 'N·m', w1.activeCouple.size, 0),
      axisField('axisRotor', 'Axis of the couple on the rotor', w1.activeCoupleAxis.value), axisField('axisShip', 'Axis of the couple on the ship', w1.reactiveCoupleAxis.value), choice('bow', 'What the bow does', BOW, ORDER.indexOf(w1.tendency)),
      field('F', 'Gyroscopic force on each bearing', 'N', w1F, 0), field('front', 'Downward load on the front bearing', 'N', w1.downwardLoadFrontN!, 0), field('back', 'Downward load on the back bearing', 'N', w1.downwardLoadBackN!, 0)],
    methods: method(
      'Clockwise seen from the stern: by the right-hand rule the spin arrow points forward, along +x.',
      `I = m k² = 1800 × 0.35² = ${f(w1.inertiaKgM2, 1)} kg·m².`,
      `ω = 3600 × π/30 = ${f(CASES.W1.spinRateRadPerS, 3)} rad/s, so H = I ω = ${f(w1.inertiaKgM2, 1)} × ${f(CASES.W1.spinRateRadPerS, 3)} = ${big(w1.angularMomentum.size)} N·m·s, along +x.`,
      `Ω = v / R = 12 / 240 = ${f(shipRate, 2)} rad/s. A turn to port is anticlockwise seen from above, so Ω is about +z.`,
      `The couple on the rotor is M = Ω × H = ${f(shipRate, 2)} × ${big(w1.angularMomentum.size)} (ẑ × x̂) = ${big(w1.activeCouple.size)} N·m, about +y.`,
      `On the ship it is ${big(w1.activeCouple.size)} N·m about −y. A turn about −y carries the bow upward, so the bow rises and the stern dips.`,
      `The gyroscopic force on each bearing is M / s = ${big(w1.activeCouple.size)} / 1.5 = ${big(w1F)} N. For a couple about +y the front bearing pushes the rotor down and the back bearing pushes it up. So the rotor lifts on the front bearing and presses harder on the back one.`,
      `The weight is 1800 × 9.80665 = ${big(w1W + w1W)} N, so ${big(w1W)} N on each bearing. Downward load: front ${big(w1W)} − ${big(w1F)} = ${big(w1.downwardLoadFrontN!)} N, back ${big(w1W)} + ${big(w1F)} = ${big(w1.downwardLoadBackN!)} N. The rotor lifts at the front, as the bow does. This answer leaves out a sideways force: about 1080 N is needed to carry the rotor’s centre round the turn, 540 N on each bearing, toward port.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D12-P002', kind: 'worked', figure: 'case-aircraft',
    prompt: 'Find the gyroscopic couple on an aircraft’s engine and propeller in a right turn, and what it does to the aircraft.',
    given: ['Engine and propeller together: mass 40 kg, radius of gyration 0.25 m', '2400 rev/min, clockwise seen from the cockpit', 'The aircraft turns right at 60 m/s on a 150 m radius', 'The turn is taken as flat: the bank of a real turn is left out', 'Axes: x toward the nose, y to the left wing, z up'],
    fields: [field('I', 'Moment of inertia', 'kg·m²', w2.inertiaKgM2, 1), field('H', 'Angular momentum', 'N·m·s', w2.angularMomentum.size, 1), field('Om', 'Turn rate', 'rad/s', w2.precession.size, 1), field('M', 'Size of the couple', 'N·m', w2.activeCouple.size, 1),
      axisField('axisRotor', 'Axis of the couple on the rotor', w2.activeCoupleAxis.value), choice('nose', 'What the nose does', NOSE, ORDER.indexOf(w2.tendency))],
    methods: method(
      'Clockwise seen from the cockpit, looking forward, gives a spin arrow pointing forward, +x.',
      `I = 40 × 0.25² = ${f(w2.inertiaKgM2, 1)} kg·m² and ω = 2400 × π/30 = ${f(CASES.W2.spinRateRadPerS, 2)} rad/s, so H = I ω = ${f(w2.inertiaKgM2, 1)} × ${f(CASES.W2.spinRateRadPerS, 2)} = ${f(w2.angularMomentum.size, 1)} N·m·s along +x.`,
      `Ω = 60 / 150 = ${f(airRate, 1)} rad/s. A right turn is clockwise seen from above, so Ω is about −z.`,
      `On the rotor, M = Ω × H = ${f(airRate, 1)} × ${f(w2.angularMomentum.size, 1)} ((−ẑ) × x̂) = ${f(w2.activeCouple.size, 1)} N·m along −y.`,
      `On the aircraft it is ${f(w2.reactiveCouple.size, 1)} N·m about +y. A turn about +y carries the nose downward: the nose drops. In this turn the pilot must hold the nose up a little.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D12-P003', kind: 'worked', figure: 'case-string',
    prompt: 'A bicycle wheel’s axle is held level by a string tied near one end. Find how fast, and which way, the axle swings round the string, and how long one turn takes.',
    given: ['Wheel mass 2.2 kg, radius of gyration 0.30 m', 'Spin 240 rev/min. Seen from the string end, looking along the axle at the wheel, it turns clockwise', 'The string is tied 0.18 m from the wheel’s centre'],
    fields: [field('I', 'Moment of inertia', 'kg·m²', w3.inertiaKgM2, 3), field('H', 'Angular momentum', 'N·m·s', w3.angularMomentumSize, 3), field('Mw', 'Weight couple', 'N·m', w3.weightCoupleNm, 3), field('Om', 'Rate of turning round the string', 'rad/s', Math.abs(w3.precessionRateRadPerS), 3),
      field('N', 'The same rate', 'rev/min', Math.abs(w3.precessionRevPerMin), 2), choice('sense', 'Sense, seen from above', ['anticlockwise', 'clockwise'], w3.precessionSense === 'anticlockwise-from-above' ? 0 : 1), field('T', 'Time of one turn', 's', w3.turnPeriodS, 2)],
    methods: method(
      'Put x along the axle from the string to the wheel, with z up. Clockwise seen looking along +x means the spin arrow points along +x, away from the string.',
      `I = 2.2 × 0.30² = ${f(w3.inertiaKgM2, 3)} kg·m² and ω = 240 × π/30 = ${f(CASES.W3.spinRateRadPerS, 2)} rad/s, so H = ${f(w3.angularMomentumSize, 3)} N·m·s along +x.`,
      `The weight acts 0.18 m out. Its couple about the knot is m g d = 2.2 × 9.80665 × 0.18 = ${f(w3.weightCoupleNm, 3)} N·m, about +y.`,
      'For steady turning, Ω × H must equal this couple. With H along +x, ẑ × x̂ = ŷ, so Ω is about +z: anticlockwise seen from above.',
      `Ω = m g d / (I ω) = ${f(w3.weightCoupleNm, 3)} / ${f(w3.angularMomentumSize, 3)} = ${f(Math.abs(w3.precessionRateRadPerS), 4)} rad/s, which is ${f(Math.abs(w3.precessionRateRadPerS), 4)} × 30/π = ${f(Math.abs(w3.precessionRevPerMin), 2)} rev/min.`,
      `One turn takes 2π / Ω = 2π / ${f(Math.abs(w3.precessionRateRadPerS), 4)} = ${f(w3.turnPeriodS, 2)} s. The weight does not pull the wheel down. It swings the axle round. A real wheel let go like this dips about 3° and nods as it goes round.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D12-P004', kind: 'practice', figure: 'case-pitch',
    prompt: 'The ship of the first worked problem pitches. At the moment the bow is rising fastest, it is pitching at 0.03 rad/s. Find the gyroscopic couple, what it does to the ship, and the extra force on each bearing with its direction.',
    given: [`H = ${big(p1.angularMomentum.size)} N·m·s along +x`, 'Bow rising at 0.03 rad/s', `Bearings 1.5 m apart, the rotor midway; ${big(p1.weightSharePerBearingN!)} N of weight on each`, AXES_NOTE],
    fields: [field('M', 'Size of the couple', 'N·m', p1.activeCouple.size, 0), axisField('axisRotor', 'Axis of the couple on the rotor', p1.activeCoupleAxis.value), choice('bow', 'What the bow does', BOW, ORDER.indexOf(p1.tendency)), field('F', 'Gyroscopic force on each bearing', 'N', p1.bearingCouplePairN!, 0), choice('frontWay', 'Which way the rotor pushes the front bearing', WAYS, wayIndex(p1.rotorOnFrontBearingN!))],
    advice: {
      M: wrong('use M = I ω Ω, which is H Ω.'), F: wrong('divide the couple by the distance between the bearings.', [2 * p1.bearingCouplePairN!, 'the two forces are the whole distance between the bearings apart, so each is M / s.']),
      axisRotor: axisReplies(axisIndex(p1.activeCoupleAxis.value), 'Check the turn: the bow rising is a turn about −y.', 'that is the couple on the ship. The rotor’s couple is Ω × H, in that order.'),
      bow: ['pitching turns the axis about the side-to-side axis. The couple is then about the vertical, so the bow swings sideways.', 'pitching turns the axis about the side-to-side axis. The couple is then about the vertical, so the bow swings sideways.', 'check the order. The rotor’s couple is Ω × H, about +z. The ship feels the opposite, about −z.', '', 'the spin axis is turned, so there is a couple and the ship feels it.'],
      frontWay: ['the couple is about the vertical, so the bearing forces are sideways.', 'the couple is about the vertical, so the bearing forces are sideways.', 'that is the push of the bearing on the rotor. The rotor pushes the bearing the opposite way.', ''],
    },
    methods: method(
      'The bow rising carries +x upward, which is a turn about −y. So Ω = 0.03 rad/s about −y.',
      `On the rotor, M = Ω × H = 0.03 × ${big(p1.angularMomentum.size)} ((−ŷ) × x̂) = ${big(p1.activeCouple.size)} N·m, along +z.`,
      `On the ship it is ${big(p1.reactiveCouple.size)} N·m about −z, which is a turn to starboard. The bow swings to starboard.`,
      `The gyroscopic force on each bearing is ${big(p1.activeCouple.size)} / 1.5 = ${big(p1.bearingCouplePairN!)} N.`,
      `To give the rotor a couple about +z, the front bearing pushes it toward port. So the rotor pushes the front bearing to starboard and the back one to port, each with ${big(p1.bearingCouplePairN!)} N, sideways. The weight on each bearing does not change.`,
    ),
    hint: 'The bow rising is a turn about which axis? Use the right-hand rule on the bow going up. Then work out M = Ω × H with H along +x.', slip: '', explanation: 'Pitching turns the axis about the side-to-side axis, so the couple is about the vertical and the bow swings sideways.',
  },
  {
    id: 'D12-P005', kind: 'practice', figure: 'case-turntable',
    prompt: 'A disc spins on a level axle in two bearings, and the frame stands on a turntable. Find the gyroscopic couple and its direction on the disc, the force each bearing must add, and the total vertical force between the axle and each bearing.',
    given: ['A uniform disc of 5 kg and radius 150 mm, at 1500 rev/min', 'Looking along the axle from the back bearing to the front bearing, the disc turns clockwise', 'Bearings 300 mm apart, the disc midway', 'The turntable turns at 30 rev/min, anticlockwise seen from above', 'Axes: x along the axle from the back bearing to the front bearing, z up, y level at right angles to the axle'],
    fields: [field('I', 'Moment of inertia', 'kg·m²', p2.inertiaKgM2, 5), field('H', 'Angular momentum', 'N·m·s', p2.angularMomentum.size, 3), field('Om', 'Turntable speed', 'rad/s', p2.precession.size, 3), field('M', 'Size of the couple', 'N·m', p2.activeCouple.size, 2), axisField('axisDisc', 'Axis of the couple on the disc', p2.activeCoupleAxis.value),
      field('F', 'Gyroscopic force on each bearing', 'N', p2.bearingCouplePairN!, 2), field('share', 'Half the weight', 'N', p2.weightSharePerBearingN!, 2), field('front', 'Net vertical push of the axle on the front bearing (up positive)', 'N', p2.rotorOnFrontBearingN![2], 2), field('back', 'Net vertical push of the axle on the back bearing (up positive)', 'N', p2.rotorOnBackBearingN![2], 2)],
    advice: {
      I: wrong('for a uniform disc I = ½ m a².', [2 * p2.inertiaKgM2, 'a uniform disc has I = ½ m a², not m a².']), H: wrong('use H = I ω with ω in rad/s.'),
      Om: wrong('change the turntable speed to rad/s: multiply by π/30.'), M: wrong('use M = I ω Ω with both speeds in rad/s.', [p2.activeCouple.size / radPerS(1), 'change the turntable speed to rad/s first.']),
      F: wrong('divide the couple by the distance between the bearings.'), share: wrong('each bearing carries half the disc’s weight, m g / 2.'),
      front: wrong('add the gyroscopic force and the weight share with their directions.', [p2.rotorOnBackBearingN![2], 'the front and back are swapped. The couple on the disc is about +y, so the disc lifts on the front bearing.'], [-p2.rotorOnFrontBearingN![2], 'check the sign. Up is positive here.']),
      back: wrong('add the gyroscopic force and the weight share with their directions.', [p2.rotorOnFrontBearingN![2], 'the front and back are swapped. The disc presses harder on the back bearing.'], [-p2.rotorOnBackBearingN![2], 'check the sign. Up is positive here.']),
      axisDisc: axisReplies(axisIndex(p2.activeCoupleAxis.value), 'Check the two arrows: H is along +x and Ω along +z.', 'that is the couple on the frame. The couple on the disc is Ω × H, in that order.'),
    },
    methods: method(
      `I = ½ × 5 × 0.15² = ${f(p2.inertiaKgM2, 5)} kg·m² and ω = 1500 × π/30 = ${f(CASES.P2.spinRateRadPerS, 2)} rad/s, so H = I ω = ${f(p2.inertiaKgM2, 5)} × ${f(CASES.P2.spinRateRadPerS, 2)} = ${f(p2.angularMomentum.size, 3)} N·m·s along +x.`,
      `Ω = 30 × π/30 = ${f(p2.precession.size, 3)} rad/s, about +z.`,
      `On the disc, M = Ω × H = ${f(p2.precession.size, 3)} × ${f(p2.angularMomentum.size, 3)} = ${f(p2.activeCouple.size, 2)} N·m about +y. On the frame it is about −y: it tries to lift the front end.`,
      `The gyroscopic force on each bearing is M / s = ${f(p2.activeCouple.size, 2)} / 0.300 = ${f(p2.bearingCouplePairN!, 2)} N. The disc pushes the front bearing up and the back bearing down.`,
      `Half the weight is 5 × 9.80665 / 2 = ${f(p2.weightSharePerBearingN!, 2)} N.`,
      `Front: ${f(p2.bearingCouplePairN!, 2)} − ${f(p2.weightSharePerBearingN!, 2)} = ${f(p2.rotorOnFrontBearingN![2], 2)} N upward on the bearing, so the front bearing must hold the axle down.`,
      `Back, keeping more decimals: ${f(p2.bearingCouplePairN!, 3)} + ${f(p2.weightSharePerBearingN!, 4)} = ${f(-p2.rotorOnBackBearingN![2], 2)} N downward.`,
    ),
    hint: 'For a uniform disc I = ½ m a², where a is its radius. Work out M = Ω × H. The force on each bearing is M / s, and each bearing also carries half the weight.', slip: '',
    explanation: 'Here the gyroscopic force is larger than the weight on the bearing. An open bearing would let the axle lift out.',
  },
  {
    id: 'D12-P006', kind: 'practice', figure: 'case-gyro',
    prompt: 'A toy gyroscope rests with one end of its axle on a pivot and its axle level. It goes round the pivot at 0.5 rev/s, clockwise seen from above. Find its spin speed, and which way it spins seen from the outer end of the axle, looking toward the pivot.',
    given: ['Rotor mass 0.15 kg, radius of gyration 25 mm', 'The rotor’s centre is 40 mm from the pivot', 'It goes round at 0.5 rev/s, clockwise seen from above', 'Axes: x along the axle from the pivot to the rotor, z up, y level at right angles to the axle', `g = ${g} m/s²`],
    fields: [field('I', 'Moment of inertia', 'kg·m²', p3.inertiaKgM2, 8), field('Om', 'Rate of going round', 'rad/s', CASES.P3.precessionRateRadPerS, 3), field('Mw', 'Weight couple', 'N·m', p3.weightCoupleNm, 5), field('w', 'Spin speed', 'rad/s', p3.spinRateRadPerS, 1), field('N', 'Spin speed', 'rev/min', p3Rpm, 0),
      // A spin vector toward the pivot points away from someone looking from the outer end: clockwise.
      choice('sense', 'Spin seen from the outer end, looking toward the pivot', ['clockwise', 'anticlockwise'], p3.spinSense === -1 ? 0 : 1)],
    advice: {
      I: wrong('I = m k², with k in metres.'), Om: wrong('change 0.5 rev/s to rad/s: multiply by 2π.'), Mw: wrong('the weight couple is m g d, with d in metres.'), w: wrong('use ω = m g d / (I Ω).'),
      N: wrong('change the spin speed from rad/s to rev/min.', [p3Rpm * 2 * Math.PI, '0.5 rev/s was used as if it were rad/s. Multiply by 2π first.']),
      sense: ['', 'find the arrow first: Ω × H about +y needs H toward the pivot. Then look along it from the outer end.'],
    },
    methods: method(
      `I = 0.15 × 0.025² = ${f(p3.inertiaKgM2, 8)} kg·m².`,
      `Ω = 0.5 × 2π = ${f(CASES.P3.precessionRateRadPerS, 3)} rad/s, about −z.`,
      `The weight couple is m g d = 0.15 × 9.80665 × 0.040 = ${f(p3.weightCoupleNm, 5)} N·m, about +y.`,
      `ω = m g d / (I Ω) = ${f(p3.weightCoupleNm, 5)} / (${f(p3.inertiaKgM2, 8)} × ${f(CASES.P3.precessionRateRadPerS, 3)}) = ${f(p3.spinRateRadPerS, 1)} rad/s, which is ${f(p3.spinRateRadPerS, 1)} × 30/π = ${f(p3Rpm, 0)} rev/min.`,
      'Ω × H must be about +y, and (−ẑ) × (−x̂) = +ŷ, so H points toward the pivot. Seen from the outer end, looking toward the pivot, the arrow points away from you, so the rotor turns clockwise.',
    ),
    hint: 'Change 0.5 rev/s to rad/s first; clockwise seen from above is about −z. Use ω = m g d / (I Ω). For the direction, Ω × H must point the same way as the weight couple, about +y.', slip: '', explanation: 'A small light rotor needs a fast spin to go round slowly.',
  },
];

const t4 = [CASES.T4a, CASES.T4b, CASES.T4c].map((p) => axisIndex(run(p).activeCoupleAxis.value)) as [number, number, number];
const t7F = t7.bearingCouplePairN!, t7W = t7.weightSharePerBearingN!;
export const items: readonly GearProblem[] = [
  { id: 'D12-P101', kind: 'item', lo: 'LO1', prompt: 'A ship’s generator rotor of 600 kg has a radius of gyration of 0.25 m and runs at 1500 rev/min. The ship turns at a steady 0.02 rad/s. Find the size of the gyroscopic couple.',
    fields: [field('M', 'Size of the couple', 'N·m', t1.activeCouple.size, 1, 0.001)],
    advice: { M: wrong('find I = m k² and ω in rad/s, then M = I ω Ω.', [t1.activeCouple.size / radPerS(1), 'change rev/min to rad/s first: multiply by π/30.'], [t1.activeCouple.size / 0.25, 'the radius of gyration is squared: I = m k².']) },
    hint: 'I = m k², and ω in rad/s. M = I ω Ω.', slip: '', explanation: `I = ${f(t1.inertiaKgM2, 1)} kg·m² and ω = ${f(CASES.T1.spinRateRadPerS, 1)} rad/s, so M = ${f(t1.activeCouple.size, 1)} N·m.` },
  { id: 'D12-P102', kind: 'item', lo: 'LO1', prompt: `A wheel of 2.5 kg with a radius of gyration of 0.12 m spins at 1200 rev/min. Its axle is level, one end on a pivot, with the wheel’s centre 0.15 m from the pivot. How fast does it go round the pivot, in rev/min? How fast if it spins at 600 rev/min instead? (g = ${g} m/s²)`,
    fields: [field('N1200', 'Rate round the pivot at 1200 rev/min', 'rev/min', Math.abs(t2a.precessionRevPerMin), 2, 0.001), field('N600', 'Rate round the pivot at 600 rev/min', 'rev/min', Math.abs(t2b.precessionRevPerMin), 2, 0.001)],
    advice: {
      N1200: wrong('use Ω = m g d / (I ω), then change it to rev/min.', [Math.abs(t2a.precessionRateRadPerS), 'that is in rad/s. Multiply by 30/π for rev/min.'], [1 / Math.abs(t2a.precessionRateRadPerS), 'you have Ω upside down. Ω = m g d / (I ω).']),
      N600: wrong('use the same formula with the smaller spin.', [Math.abs(t2a.precessionRevPerMin) / 2, 'less spin means less H, so the weight turns it faster: half the spin, twice the turning.'], [Math.abs(t2b.precessionRateRadPerS), 'that is in rad/s. Multiply by 30/π for rev/min.']),
    },
    hint: 'The weight couple is m g d. Ω = m g d / (I ω): less spin, faster turning.', slip: '', explanation: `m g d = ${f(t2a.weightCoupleNm, 3)} N·m and H = ${f(t2a.angularMomentumSize, 3)} N·m·s, so Ω = ${f(Math.abs(t2a.precessionRateRadPerS), 4)} rad/s = ${f(Math.abs(t2a.precessionRevPerMin), 2)} rev/min. Half the spin doubles it.` },
  { id: 'D12-P103', kind: 'item', lo: 'LO2', prompt: `A rotor’s angular momentum is 40 N·m·s along +x. Its frame turns it at 0.5 rad/s about +y. Give the size of the couple on the rotor and its axis, and the axis of the couple on the frame. ${AXES_NOTE}`,
    fields: [field('M', 'Size of the couple', 'N·m', t3.activeCouple.size, 0, 0.001), axisField('axisRotor', 'Axis of the couple on the rotor', t3.activeCoupleAxis.value), axisField('axisFrame', 'Axis of the couple on the frame', t3.reactiveCoupleAxis.value)],
    advice: {
      M: wrong('the size is I ω Ω, which is H Ω.'),
      axisRotor: axisReplies(axisIndex(t3.activeCoupleAxis.value), 'Use ŷ × x̂ = −ẑ.', 'that is the frame’s couple. The rotor’s couple is Ω × H, not H × Ω.'),
      axisFrame: axisReplies(axisIndex(t3.reactiveCoupleAxis.value), 'The frame’s couple is opposite to the rotor’s.', 'that is the couple on the rotor. The frame feels the opposite one.'),
    },
    hint: 'M = Ω × H, in that order. ŷ × x̂ = −ẑ.', slip: '', explanation: `M = 0.5 × 40 = ${f(t3.activeCouple.size, 0)} N·m about −z on the rotor, so +z on the frame.` },
  { id: 'D12-P104', kind: 'item', lo: 'LO2', prompt: 'A rotor spins about +x and is turned about +z, so the couple on it is about +y. Which way is the couple on the rotor when (a) only the spin is reversed, (b) only the turn is reversed, (c) both are reversed?',
    fields: [choice('a', 'Spin reversed', AXES, t4[0]), choice('b', 'Turn reversed', AXES, t4[1]), choice('c', 'Both reversed', AXES, t4[2])],
    advice: {
      a: axisReplies(t4[0], 'Reversing an arrow does not tip the couple onto another axis.', 'reversing one arrow in Ω × H reverses the product.'),
      b: axisReplies(t4[1], 'Reversing an arrow does not tip the couple onto another axis.', 'reversing one arrow in Ω × H reverses the product.'),
      c: axisReplies(t4[2], 'Reversing an arrow does not tip the couple onto another axis.', 'each reversal flips the couple once. Two flips bring it back.'),
    },
    hint: 'Reversing H or Ω changes the sign of Ω × H. Two reversals make two sign changes.', slip: '', explanation: 'One reversal flips the couple; two reversals cancel.' },
  { id: 'D12-P105', kind: 'item', lo: 'LO3', prompt: 'A ship’s turbine spins anticlockwise when seen from the stern. The ship turns to starboard. What does the turbine make the bow do?',
    fields: [choice('bow', 'What the bow does', BOW, tendencyIndex(CASES.T5))],
    advice: { bow: replies(BOW, tendencyIndex(CASES.T5), (o) => (o === 'falls' ? 'two things are reversed from the usual ship, the spin and the turn, so the effect is the usual one.' : 'a turn about the vertical gives a couple about the side-to-side axis, so the bow rises or falls.')) },
    hint: 'Anticlockwise from the stern: the spin arrow points backward, −x. To starboard: about −z. Find Ω × H; the ship feels the opposite.', slip: '', explanation: '(−ẑ) × (−x̂) = +ŷ on the rotor, so −y on the ship: the bow rises.' },
  { id: 'D12-P106', kind: 'item', lo: 'LO3', prompt: 'An aircraft’s propeller turns clockwise when seen from the pilot’s seat. The pilot pulls the nose up. What does the propeller make the nose do?',
    fields: [choice('nose', 'What the nose does', NOSE, tendencyIndex(CASES.T6))],
    advice: { nose: replies(NOSE, tendencyIndex(CASES.T6), (o) => (o === 'swings left' ? 'check the order. The rotor’s couple is Ω × H, about +z. The aircraft feels the opposite, about −z.' : 'pitching turns the axis about the side-to-side axis, so the couple is about the vertical: the nose swings sideways.')) },
    hint: 'The nose rising is a turn about −y. Ω × H is then about +z; the aircraft feels −z.', slip: '', explanation: '(−ŷ) × x̂ = +ẑ on the propeller, so −z on the aircraft: the nose swings right.' },
  { id: 'D12-P107', kind: 'item', lo: 'LO4', prompt: `A ship’s rotor of 250 kg, radius of gyration 0.20 m, runs at 3000 rev/min clockwise when seen from the stern, in two bearings 0.8 m apart with the rotor midway. The ship turns to port at 0.04 rad/s. Find the downward load on the front bearing and on the back bearing. (g = ${g} m/s²)`,
    fields: [field('front', 'Downward load on the front bearing', 'N', t7.downwardLoadFrontN!, 1, 0.01), field('back', 'Downward load on the back bearing', 'N', t7.downwardLoadBackN!, 1, 0.01)],
    advice: {
      front: wrong('find M = I ω Ω and the force M / s. The rotor lifts on its front bearing.', [t7.downwardLoadBackN!, 'the front and back are swapped. Turning to port, the rotor lifts on the front bearing.'], [t7W - 2 * t7F, 'the two forces are s apart, so each is M / s, not M / (s/2).']),
      back: wrong('the back bearing carries half the weight plus M / s.', [t7.downwardLoadFrontN!, 'the front and back are swapped. Turning to port, the rotor presses harder on the back bearing.'], [t7W + 2 * t7F, 'the two forces are s apart, so each is M / s, not M / (s/2).']),
    },
    hint: 'First find M = I ω Ω and the force M / s. Turning to port the bow rises: the rotor lifts on the front bearing.', slip: '', explanation: `M = ${f(t7.activeCouple.size, 1)} N·m, M / s = ${f(t7F, 1)} N, half the weight ${f(t7W, 1)} N: front ${f(t7W, 1)} − ${f(t7F, 1)}, back ${f(t7W, 1)} + ${f(t7F, 1)}.` },
  { id: 'D12-P108', kind: 'item', lo: 'LO4', prompt: 'A pump rotor of 24 kg, radius of gyration 0.25 m, runs at 6000 rev/min clockwise when seen from the stern, in bearings 0.5 m apart. At the moment the boat’s bow is rising fastest, at 0.1 rad/s, find the extra force on each bearing and say which way the rotor pushes the front bearing.',
    fields: [field('F', 'Extra force on each bearing', 'N', t8.bearingCouplePairN!, 1, 0.01), choice('frontWay', 'Which way the rotor pushes the front bearing', WAYS, wayIndex(t8.rotorOnFrontBearingN!))],
    advice: {
      F: wrong('find M = I ω Ω, then divide by the distance between the bearings.', [2 * t8.bearingCouplePairN!, 'the two forces are the whole distance between the bearings apart, so each is M / s.']),
      frontWay: ['pitching makes the couple about the vertical, so the bearing forces are sideways, not up and down.', 'pitching makes the couple about the vertical, so the bearing forces are sideways, not up and down.', 'that is the push of the bearing on the rotor. The rotor pushes the bearing the opposite way.', ''],
    },
    hint: 'The bow rising is a turn about −y, so the couple on the rotor is about +z. To make a couple about +z the front bearing pushes the rotor toward port.', slip: '',
    explanation: `I = ${f(t8.inertiaKgM2, 1)} kg·m², H = ${f(t8.angularMomentum.size, 1)} N·m·s, M = ${f(t8.activeCouple.size, 2)} N·m about +z, and ${f(t8.bearingCouplePairN!, 1)} N on each bearing, sideways.` },
];
export const ASSESSMENT_NOTE = 'Axes: x forward, y to port, z up. Draft questions, faculty review pending.';
