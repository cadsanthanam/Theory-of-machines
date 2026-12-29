// D11 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares them with
// draft/fixtures.json and tests/content-reference.json, both written by Python without the model. Wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { armHeight, ballPullN, designHartnell, meanSpeed, solveSleeveResponse, wattHeightM, wattRiseM, wattSpeed, weightN } from './model';
import type { DesignInput, HartnellInput, PorterInput, WattInput } from './model';
import { dataOf, fig, pointOf, radPerS, rpmOf, runOf } from './view';

const mm = (m: number) => m * 1000;
const porter = (ballMassKg: number, sleeveMassKg: number, armLengthM: number, radiusLowM: number, radiusHighM: number, sleeveFrictionN = 0): PorterInput => ({ governorType: 'porter', ballMassKg, sleeveMassKg, armLengthM, radiusLowM, radiusHighM, sleeveFrictionN });
const watt = (armLengthM: number, radiusM: number): WattInput => ({ governorType: 'watt', ballMassKg: 2, armLengthM, radiusLowM: radiusM, radiusHighM: radiusM + 0.01 });
const design = (ballMassKg: number, sleeveMassKg: number, ballArmM: number, sleeveArmM: number, radiusLowM: number, rpmLow: number, radiusHighM: number, rpmHigh: number): DesignInput => ({ ballMassKg, sleeveMassKg, ballArmM, sleeveArmM, radiusLowM, speedLowRadPerS: radPerS(rpmLow), radiusHighM, speedHighRadPerS: radPerS(rpmHigh) });

/** The cases of the problems and questions, so that the test can check all of them. */
export const CASES = {
  W1: porter(2.5, 20, 0.3, 0.18, 0.22),
  W2: porter(2.5, 20, 0.3, 0.18, 0.22, 30),
  W3: design(2.5, 6, 0.15, 0.1, 0.12, 280, 0.15, 300),
  P4: { armLengthM: 0.3, rpm: [75, 80] },
  P5: porter(4, 30, 0.35, 0.2, 0.21, 40),
  P6: design(1.8, 4, 0.1, 0.06, 0.09, 300, 0.12, 315),
  T1: watt(0.2, 0.12),
  T2: porter(3, 25, 0.25, 0.15, 0.18),
  T3: porter(2, 18, 0.3, 0.2, 0.21, 25),
  T4: { governorType: 'hartnell', ballMassKg: 1.5, sleeveMassKg: 3, ballArmM: 0.1, sleeveArmM: 0.07, fulcrumRadiusM: 0.1, springStiffnessNPerM: 10_000, springForceLowN: 600, radiusLowM: 0.1, radiusHighM: 0.12, sleeveFrictionN: 15 } as HartnellInput,
  T5: design(2, 8, 0.12, 0.09, 0.1, 360, 0.13, 380),
  T6: { governorType: 'hartnell', ballMassKg: 1.6, sleeveMassKg: 4, ballArmM: 0.1, sleeveArmM: 0.08, fulcrumRadiusM: 0.1, springStiffnessNPerM: 15_000, springForceLowN: 900, radiusLowM: 0.09, radiusHighM: 0.11, sleeveFrictionN: 0 } as HartnellInput,
} as const;

// ── The numbers, in the units of the page ───────────────────────────────────────────────────────────────────────────────
export function porterNumbers(p: PorterInput) {
  const r = runOf({ ...p, sleeveFrictionN: 0 }), low = pointOf(p, p.radiusLowM), high = pointOf(p, p.radiusHighM);
  return { h1: mm(low.heightM!), h2: mm(high.heightM!), N1: rpmOf(r.speedLow), N2: rpmOf(r.speedHigh), w1: r.speedLow, w2: r.speedHigh, lift: mm(r.sleeveLiftM!), range: rpmOf(r.speedRange), mean: rpmOf(meanSpeed(r.speedLow, r.speedHigh)), sens: r.sensitiveness! };
}
export function frictionNumbers(p: PorterInput) {
  const q = pointOf(p, p.radiusLowM), rise = q.riseSpeed!, fall = q.fallSpeed!.valueSI!;
  return { h: mm(q.heightM!), Nr: rpmOf(rise), Nf: rpmOf(fall), wr: rise, wf: fall, N0: rpmOf(q.equilibriumSpeed), band: rpmOf(q.deadBand!.valueSI!), mean: rpmOf(meanSpeed(rise, fall)), share: q.deadBandShare!.valueSI! };
}
export function designNumbers(d: DesignInput) {
  const r = dataOf(designHartnell(d));
  return { S1: r.springForceLowN, S2: r.springForceHighN, lift: mm(r.liftM), k: r.springStiffnessNPerM, iso: r.isochronousSpringForceN, cls: r.designClass };
}
const wattRpm = (heightM: number) => rpmOf(wattSpeed(heightM));
/** Watt read backwards: where the balls stand at a speed, and the height of the pivot above them. */
export function wattAt(rpm: number) {
  const L = CASES.P4.armLengthM, p: WattInput = { governorType: 'watt', ballMassKg: 2, armLengthM: L, radiusLowM: 0.01, radiusHighM: 0.299 };
  const r = dataOf(solveSleeveResponse({ ...p, currentRadiusM: 0.01, speedRadPerS: radPerS(rpm) })).equilibriumRadiusM!.valueSI!;
  return { r: mm(r), h: mm(armHeight(L, r)), w: radPerS(rpm) };
}
const w3at = { wLow: CASES.W3.speedLowRadPerS, wHigh: CASES.W3.speedHighRadPerS, sleeve: weightN(CASES.W3.sleeveMassKg), pullLow: ballPullN(CASES.W3.ballMassKg, CASES.W3.speedLowRadPerS, CASES.W3.radiusLowM), pullHigh: ballPullN(CASES.W3.ballMassKg, CASES.W3.speedHighRadPerS, CASES.W3.radiusHighM) };
const w1 = porterNumbers(CASES.W1), w1watt = wattRpm(armHeight(CASES.W1.armLengthM, CASES.W1.radiusLowM)), w2 = frictionNumbers(CASES.W2), w3 = designNumbers(CASES.W3);
const p4rise = mm(wattRiseM(radPerS(CASES.P4.rpm[0]), radPerS(CASES.P4.rpm[1])));
const p4 = CASES.P4.rpm.map(wattAt) as [ReturnType<typeof wattAt>, ReturnType<typeof wattAt>], p5 = frictionNumbers(CASES.P5), p6 = designNumbers(CASES.P6);
/** The speed of the Hartnell of Worked problem 3 with the balls half way between the two stated places. */
export const w3Middle = rpmOf(pointOf({ governorType: 'hartnell', ballMassKg: 2.5, sleeveMassKg: 6, ballArmM: 0.15, sleeveArmM: 0.1, fulcrumRadiusM: 0.135, springStiffnessNPerM: w3.k, springForceLowN: w3.S1, radiusLowM: 0.12, radiusHighM: 0.15, sleeveFrictionN: 0 }, 0.135).equilibriumSpeed);

const t1h = armHeight(CASES.T1.armLengthM, CASES.T1.radiusLowM), t2 = porterNumbers(CASES.T2), t3 = frictionNumbers(CASES.T3);
const t4q = pointOf(CASES.T4, CASES.T4.radiusLowM), t4 = { Nr: rpmOf(t4q.riseSpeed!), Nf: rpmOf(t4q.fallSpeed!.valueSI!) };
const t5 = designNumbers(CASES.T5), t6 = runOf(CASES.T6), t6iso = t6.isochronousSpringForceN!, t6b = runOf({ ...CASES.T6, springForceLowN: 1200 });
export const numbers = { w1, w1watt, w2, w3, p4, p5, p6, t1: { h: mm(t1h), w: wattSpeed(t1h), N: wattRpm(t1h) }, t2, t3, t4, t5, t6: { iso: t6iso, a: t6.stabilityClass, b: t6b.stabilityClass, low: rpmOf(t6.speedLow), high: rpmOf(t6.speedHigh) } };

// ── The problems ────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Accepted: a fixed allowance for the quantity plus one percent. */
const within = (value: number, atol: number) => ({ abs: atol + 0.01 * Math.abs(value) });
const field = (id: string, label: string, unit: string, value: number, decimals: number, atol: number) => num(id, label, unit, value, decimals, within(value, atol));
const len = (id: string, label: string, v: number, d = 1) => field(id, label, 'mm', v, d, 0.1);
const spd = (id: string, label: string, v: number) => field(id, label, 'rev/min', v, 1, 0.1);
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const CLASSES = ['stable', 'isochronous', 'unstable'] as const;
const DEVICES = ['the flywheel', 'the governor'] as const;
const method = (...steps: string[]) => [{ name: 'Solution', steps }];
const n = (x: number, d = 1) => fig(x, d);
const GV = 'g = 9.80665 m/s²';
const bandSteps = (p: PorterInput, s: ReturnType<typeof frictionNumbers>) => {
  const load = weightN(p.ballMassKg + p.sleeveMassKg), mh = p.ballMassKg * (s.h / 1000);
  return [
    `Rising, friction acts down with the weight: ω² = (${n(load, 2)} + ${p.sleeveFrictionN}) / ${n(mh, 4)} = ${n(s.wr ** 2)}, so ω = ${n(s.wr, 2)} rad/s = ${n(s.Nr)} rev/min.`,
    `Falling, friction acts up: ω² = (${n(load, 2)} − ${p.sleeveFrictionN}) / ${n(mh, 4)} = ${n(s.wf ** 2)}, so ω = ${n(s.wf, 2)} rad/s = ${n(s.Nf)} rev/min.`,
  ];
};
const porterGiven = (p: PorterInput) => [`Balls of ${p.ballMassKg} kg each`, `Sleeve of ${p.sleeveMassKg} kg`, `Four arms of ${mm(p.armLengthM)} mm, pinned on the spindle axis`];

export const solved: readonly GearProblem[] = [
  {
    id: 'D11-P001', kind: 'worked', figure: 'pair',
    prompt: 'A Porter governor’s balls move from 180 mm to 220 mm from the axis. Find the speeds at the two stops, the sleeve’s lift, the range and the sensitiveness. How fast would a Watt governor with the same arms run at 180 mm?',
    given: [...porterGiven(CASES.W1), `${GV}.`],
    fields: [len('h1', 'Height at 180 mm', w1.h1), len('h2', 'Height at 220 mm', w1.h2), spd('N1', 'Speed at 180 mm', w1.N1), spd('N2', 'Speed at 220 mm', w1.N2), len('lift', 'Sleeve lift', w1.lift), field('range', 'Range', 'rev/min', w1.range, 1, 1), field('sens', 'Sensitiveness', '', w1.sens, 4, 0.005), spd('watt', 'Watt speed at 180 mm', w1watt)],
    methods: method(
      `The height is h = √(L² − r²). At 180 mm it is √(300² − 180²) = ${n(w1.h1)} mm, and at 220 mm it is √(300² − 220²) = ${n(w1.h2)} mm.`,
      `Porter at 180 mm: ω² = (m + mₛ) g / (m h) = 22.5 × 9.80665 / (2.5 × ${n(w1.h1 / 1000, 3)}) = ${n(w1.w1 ** 2)}, so ω = ${n(w1.w1, 2)} rad/s = ${n(w1.N1)} rev/min.`,
      `At 220 mm: ω² = 22.5 × 9.80665 / (2.5 × ${n(w1.h2 / 1000, 4)}) = ${n(w1.w2 ** 2)}, so ω = ${n(w1.w2, 2)} rad/s = ${n(w1.N2)} rev/min.`,
      `The sleeve hangs 2h below the top pivot, so it rises ${n(w1.lift)} mm.`,
      `The range is ${n(w1.range)} rev/min and the average speed is ${n(w1.mean)} rev/min. The sensitiveness is range over average, ${n(w1.sens, 4)}, from the unrounded speeds.`,
      `For a Watt governor ω² = g/h, which gives ${n(w1watt)} rev/min at 180 mm. That is one third of the Porter speed, because the heavy sleeve makes the governor run faster. The balls move out only 40 mm while the speed changes by about 8 %.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D11-P002', kind: 'worked', figure: 'lab-D11-P002',
    prompt: 'The governor of the first worked problem has 30 N of friction at its sleeve. With the balls at 180 mm, at what speeds does the sleeve start to rise and to fall? What is the dead band, and what share of the average speed is it?',
    given: [...porterGiven(CASES.W2), 'Friction at the sleeve 30 N', 'Balls 180 mm from the axis', `${GV}.`],
    fields: [spd('Nr', 'Speed at which it starts to rise', w2.Nr), spd('Nf', 'Speed at which it starts to fall', w2.Nf), field('band', 'Dead band', 'rev/min', w2.band, 1, 1), field('share', 'Share of the average speed', '', w2.share, 3, 0.005)],
    methods: method(
      ...bandSteps(CASES.W2, w2),
      `The dead band is ${n(w2.band)} rev/min. The average of the two speeds is ${n(w2.mean)} rev/min, so the share is ${n(w2.share, 3)}.`,
      `Without friction the speed is ${n(w2.N0)} rev/min, between the two. The gap is the same on each side in ω², but not quite in rev/min. Inside the band the engine’s speed can wander and the throttle does not move.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D11-P003', kind: 'worked', figure: 'hartnell',
    prompt: 'A Hartnell governor must run at 280 rev/min with the balls 120 mm from the axis, and at 300 rev/min with them 150 mm from the axis. Find the spring force at each place, the sleeve’s lift and the spring’s stiffness. Is the governor stable?',
    given: ['Balls of 2.5 kg each', 'Ball arm a = 150 mm, sleeve arm b = 100 mm', 'Sleeve of 6 kg', `${GV}.`],
    fields: [field('S1', 'Spring force at 120 mm', 'N', w3.S1, 0, 1), field('S2', 'Spring force at 150 mm', 'N', w3.S2, 0, 1), len('lift', 'Sleeve lift', w3.lift), field('k', 'Spring stiffness', 'N/m', w3.k, 0, 10), choice('class', 'The governor is', CLASSES, CLASSES.indexOf(w3.cls))],
    methods: method(
      'One crank carries half the sleeve load: m ω² r a = ½ (mₛ g + S) b, so S = 2 a m ω² r / b − mₛ g.',
      `At 120 mm: ω = 280 × π/30 = ${n(w3at.wLow, 3)} rad/s and m ω² r = 2.5 × ${n(w3at.wLow, 3)}² × 0.120 = ${n(w3at.pullLow, 2)} N. So S₁ = 2 × 0.150 × ${n(w3at.pullLow, 2)} / 0.100 − 6 × 9.80665 = ${n(w3.S1 + w3at.sleeve, 2)} − ${n(w3at.sleeve, 2)} = ${n(w3.S1, 0)} N.`,
      `At 150 mm: ω = 300 × π/30 = ${n(w3at.wHigh, 3)} rad/s and m ω² r = 2.5 × ${n(w3at.wHigh, 3)}² × 0.150 = ${n(w3at.pullHigh, 2)} N. So S₂ = 2 × 0.150 × ${n(w3at.pullHigh, 2)} / 0.100 − ${n(w3at.sleeve, 2)} = ${n(w3.S2 + w3at.sleeve, 2)} − ${n(w3at.sleeve, 2)} = ${n(w3.S2, 0)} N.`,
      `The sleeve lifts (b/a)(r₂ − r₁) = (100/150) × 30 = ${n(w3.lift)} mm. The stiffness k is the change of spring force over the lift, ${n(w3.k, 0)} N/m, from the unrounded forces.`,
      `The speed rises as the balls go out, from 280 to 300 rev/min, so it is stable. Check: S₁* = k (b/a) r₁ − mₛ g = ${n(w3.iso, 0)} N, and S₁ = ${n(w3.S1, 0)} N is below it. The same spring gives ${n(w3Middle)} rev/min with the balls at 135 mm, between the two.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D11-P004', kind: 'practice', figure: 'hints-D11-P004',
    prompt: 'A Watt governor’s arms are pinned on the spindle axis. Find the height h and the ball position when it runs at 75 rev/min and at 80 rev/min. By how much do the balls rise?',
    given: ['Arms of 300 mm', 'Speeds 75 rev/min, then 80 rev/min', `${GV}.`],
    fields: [len('h75', 'Height at 75 rev/min', p4[0].h), len('r75', 'Ball position at 75 rev/min', p4[0].r), len('h80', 'Height at 80 rev/min', p4[1].h), len('r80', 'Ball position at 80 rev/min', p4[1].r), len('rise', 'Rise of the balls', p4rise, 2)],
    advice: {
      h75: wrong('use ω² = g/h, with ω in rad/s and h in metres.', [mm(wattHeightM(75)), 'you used rev/min as if it were rad/s. Multiply by π/30 first.']),
      r75: wrong('use r = √(L² − h²) with the height you found.'), h80: wrong('use ω² = g/h again, with the second speed in rad/s.', [mm(wattHeightM(80)), 'you used rev/min as if it were rad/s. Multiply by π/30 first.']),
      r80: wrong('use r = √(L² − h²) with the second height.'), rise: wrong('the balls rise as much as the height h falls.'),
    },
    methods: method(
      `75 rev/min = ${n(p4[0].w, 3)} rad/s, so h = 9.80665 / ${n(p4[0].w, 3)}² = ${n(p4[0].h)} mm, and r = √(300² − ${n(p4[0].h)}²) = ${n(p4[0].r)} mm.`,
      `80 rev/min = ${n(p4[1].w, 3)} rad/s, so h = ${n(p4[1].h)} mm and r = ${n(p4[1].r)} mm.`,
      `The height falls by ${n(p4rise, 2)} mm, from the unrounded heights, so the balls rise ${n(p4rise, 2)} mm.`,
    ),
    slip: '',
    explanation: `At these slow speeds 5 rev/min more lifts the balls ${n(p4rise, 2)} mm, which is easy to use. The movement shrinks quickly as the speed rises: from 300 to 320 rev/min the height changes only from ${n(mm(wattHeightM(radPerS(300))), 2)} mm to ${n(mm(wattHeightM(radPerS(320))), 2)} mm. At high speed a Watt governor hardly moves at all, so it suits only slow engines.`,
  },
  {
    id: 'D11-P005', kind: 'practice', figure: 'hints-D11-P005',
    prompt: 'A Porter governor has friction at its sleeve. With the balls 200 mm out, find the height h, the speeds at which the sleeve starts to rise and to fall, the dead band and its share of the average speed.',
    given: [...porterGiven(CASES.P5), 'Friction at the sleeve 40 N', 'Balls 200 mm from the axis', `${GV}.`],
    fields: [len('h', 'Height', p5.h), spd('Nr', 'Speed at which it starts to rise', p5.Nr), spd('Nf', 'Speed at which it starts to fall', p5.Nf), field('band', 'Dead band', 'rev/min', p5.band, 2, 1), field('share', 'Share of the average speed', '', p5.share, 3, 0.005)],
    advice: {
      h: wrong('the height is √(L² − r²).'), Nr: wrong('rising, friction adds to the weight: ω² = (m g + mₛ g + F) / (m h).', [p5.Nf, 'the two speeds are the wrong way round. Rising needs the larger speed.'], [p5.N0, 'this is the speed without friction.']),
      Nf: wrong('falling, friction takes away from the weight: ω² = (m g + mₛ g − F) / (m h).', [p5.Nr, 'the two speeds are the wrong way round. Falling needs the smaller speed.'], [p5.N0, 'this is the speed without friction.']),
      band: wrong('the band is the rising speed minus the falling speed.', [p5.Nr - p5.N0, 'that is only the gap above the no-friction speed. The band runs from the falling speed to the rising speed.']),
      share: wrong('divide the band by the average of the two speeds.'),
    },
    methods: method(
      `The height is h = √(350² − 200²) = ${n(p5.h)} mm.`,
      ...bandSteps(CASES.P5, p5),
      `The dead band is ${n(p5.band, 2)} rev/min, from the unrounded speeds, which is ${n(p5.share, 3)} of the average.`,
    ),
    slip: '',
    explanation: `Without friction it would run at ${n(p5.N0)} rev/min, inside the band.`,
  },
  {
    id: 'D11-P006', kind: 'practice', figure: 'hints-D11-P006',
    prompt: 'A Hartnell governor must run at 300 rev/min with the balls 90 mm out, and at 315 rev/min with them 120 mm out. Find the two spring forces, the stiffness and the sleeve’s lift. Is the setting stable?',
    given: ['Balls of 1.8 kg each', 'Ball arm a = 100 mm, sleeve arm b = 60 mm', 'Sleeve of 4 kg', `${GV}.`],
    fields: [field('S1', 'Spring force at 90 mm', 'N', p6.S1, 1, 1), field('S2', 'Spring force at 120 mm', 'N', p6.S2, 1, 1), len('lift', 'Sleeve lift', p6.lift), field('k', 'Spring stiffness', 'N/m', p6.k, 0, 10), choice('class', 'The setting is', CLASSES, CLASSES.indexOf(p6.cls))],
    advice: {
      S1: wrong('use S = 2 a m ω² r / b − mₛ g with ω in rad/s and r in metres.', [(CASES.P6.sleeveArmM / CASES.P6.ballArmM) ** 2 * (p6.S1 + weightN(4)) - weightN(4), 'the arms are the wrong way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load.'], [p6.S1 + weightN(4), 'the sleeve’s own weight does part of the work: take away mₛ g.']),
      S2: wrong('use S = 2 a m ω² r / b − mₛ g at the second place.', [p6.S2 + weightN(4), 'the sleeve’s own weight does part of the work: take away mₛ g.']),
      lift: wrong('the sleeve lifts (b/a)(r₂ − r₁).', [30, 'that is how far the balls move out. The sleeve moves (b/a) times as far.']),
      k: wrong('divide the change of spring force by the sleeve’s lift in metres.', [(p6.S2 - p6.S1) / 0.03, 'the spring moves with the sleeve: divide by the lift, not by the movement of the balls.']),
      class: ['', 'an isochronous setting needs one speed at both places. These speeds differ.', 'the speed rises as the balls go out, so the setting is not unstable.'],
    },
    methods: method(
      `At 90 mm and 300 rev/min, S = 2 a m ω² r / b − mₛ g gives S₁ = ${n(p6.S1)} N.`,
      `At 120 mm and 315 rev/min it gives S₂ = ${n(p6.S2)} N.`,
      `The lift is (b/a)(r₂ − r₁) = ${n(p6.lift)} mm. The stiffness is the change of force over the lift, ${n(p6.k, 0)} N/m, from the unrounded forces.`,
      `The speed rises as the balls go out, so it is stable. The isochronous setting would be ${n(p6.iso)} N, and S₁ is below it.`,
    ),
    slip: '', explanation: 'A force that rises with the lift, below the isochronous force at the start, gives a stable governor.',
  },
  {
    id: 'D11-P007', kind: 'worked', figure: 'speed-rises',
    prompt: 'A one-cylinder diesel engine drives a generator for a workshop. Its speed rises and falls a little in every engine cycle, and when the welding machine is switched on, the speed drops and stays low. What does a flywheel do here, and what does a governor do?',
    fields: [choice('ripple', 'Which evens out the speed inside each cycle', DEVICES, 0), choice('mean', 'Which brings back the average speed', DEVICES, 1)],
    methods: method(
      'In each cycle the engine pushes in one stroke, but the generator takes power all the time. So the speed rises and falls once each cycle.',
      'A flywheel stores energy when the engine pushes and gives it back between pushes, so the rise and fall get smaller.',
      'The welding machine raises the load for minutes, so the average speed falls and stays down. No flywheel can bring it back: it only lends energy and takes it back inside a cycle.',
      'A governor feels the lower average speed. Its balls move in, and through the sleeve it gives the engine more fuel, so the engine settles near its old speed. A generator set needs both.',
    ),
    slip: '', explanation: '',
  },
  {
    id: 'D11-P008', kind: 'practice', figure: 'hints-D11-P008',
    prompt: 'A water pump is driven by a small petrol engine. When a second hose is opened the pump needs more power for an hour. The engine also has a slight speed ripple in every cycle. Which device keeps the pump at nearly the same speed, and which makes the ripple smaller?',
    fields: [choice('mean', 'Keeps the speed after the second hose opens', DEVICES, 1), choice('ripple', 'Makes the ripple smaller', DEVICES, 0)],
    advice: { mean: ['the extra load lasts an hour. A flywheel only lends energy inside a cycle.', ''], ripple: ['', 'the ripple happens inside one cycle. A governor cannot act that fast; it deals with the average speed.'] },
    methods: method('The second hose is a lasting change of load, so the governor deals with it by opening the throttle.', 'The ripple inside each cycle is evened out by the flywheel.'),
    slip: '', explanation: 'A lasting change of load is the governor’s job, and the ripple inside a cycle is the flywheel’s.',
  },
];

const M = numbers;
export const items: readonly GearProblem[] = [
  { id: 'D11-P101', kind: 'item', lo: 'LO1', figure: 'hints-D11-P101', prompt: `A Watt governor’s arms are 200 mm long, pinned on the spindle axis. The balls run 120 mm from the axis. At what speed, in rev/min? (${GV})`,
    fields: [spd('N', 'Speed', M.t1.N)], advice: { N: wrong('first find the height h = √(L² − r²), then use ω² = g/h.', [wattRpm(CASES.T1.armLengthM), 'h is the height of the pivot above the balls, not the arm’s length.'], [wattRpm(CASES.T1.radiusLowM), 'h is not the radius: h = √(L² − r²).']) },
    slip: '', explanation: `h = ${n(M.t1.h, 0)} mm, ω = √(9.80665 / ${n(M.t1.h / 1000, 3)}) = ${n(M.t1.w, 3)} rad/s = ${n(M.t1.N)} rev/min.` },
  { id: 'D11-P102', kind: 'item', lo: 'LO1', figure: 'hints-D11-P102', prompt: `A Porter governor has balls of 3 kg, a sleeve of 25 kg and four arms of 250 mm pinned on the axis. The balls move from 150 mm to 180 mm. Find the speeds at the two stops, the range and the sensitiveness. (${GV})`,
    fields: [spd('N1', 'Speed at 150 mm', t2.N1), spd('N2', 'Speed at 180 mm', t2.N2), field('range', 'Range', 'rev/min', t2.range, 1, 1), field('sens', 'Sensitiveness', '', t2.sens, 4, 0.005)],
    advice: {
      N1: wrong('find h at 150 mm, then use ω² = (m + mₛ) g / (m h).', [wattRpm(armHeight(0.25, 0.15)), 'that is the Watt speed. The sleeve’s weight must be held up too: multiply by √((m + mₛ)/m).']),
      N2: wrong('find h at 180 mm, then use the same formula.', [wattRpm(armHeight(0.25, 0.18)), 'that is the Watt speed. The sleeve’s weight must be held up too: multiply by √((m + mₛ)/m).']),
      range: wrong('the range is the speed at the outer stop minus the speed at the inner stop.'), sens: wrong('divide the range by the average of the two speeds.'),
    },
    slip: '', explanation: `${n(t2.N1)} and ${n(t2.N2)} rev/min; range ${n(t2.range)}, taken from the unrounded speeds; average ${n(t2.mean)}; sensitiveness ${n(t2.sens, 4)}.` },
  { id: 'D11-P103', kind: 'item', lo: 'LO2', figure: 'hints-D11-P103', prompt: `A Porter governor has balls of 2 kg, a sleeve of 18 kg and arms of 300 mm pinned on the axis. With the balls 200 mm out there is 25 N of friction at the sleeve. At what speeds does the sleeve start to rise and to fall? (${GV})`,
    fields: [spd('Nr', 'Starts to rise at', t3.Nr), spd('Nf', 'Starts to fall at', t3.Nf)],
    advice: {
      Nr: wrong('rising, friction acts down with the sleeve’s weight.', [t3.N0, 'that is the speed without friction. Friction gives two speeds, one each side.'], [t3.Nf, 'the two answers are swapped. Rising, friction pushes the sleeve down, so it needs the larger speed.']),
      Nf: wrong('falling, friction acts up against the weight.', [t3.N0, 'that is the speed without friction. Friction gives two speeds, one each side.'], [t3.Nr, 'the two answers are swapped. Falling, friction holds the sleeve up, so it needs the smaller speed.']),
    },
    slip: '', explanation: `h = ${n(t3.h)} mm; rising ${n(t3.Nr)} rev/min, falling ${n(t3.Nf)} rev/min.` },
  { id: 'D11-P104', kind: 'item', lo: 'LO2', figure: 'hints-D11-P104', prompt: `A Hartnell governor has balls of 1.5 kg, a ball arm of 100 mm and a sleeve arm of 70 mm; the sleeve is 3 kg. With the balls 100 mm out the spring pushes the sleeve down with 600 N, and there is 15 N of friction at the sleeve. At what speeds does the sleeve start to rise and to fall? (${GV})`,
    fields: [spd('Nr', 'Starts to rise at', t4.Nr), spd('Nf', 'Starts to fall at', t4.Nf)],
    advice: {
      Nr: wrong('use m ω² r a = ½ (mₛ g + S + F) b.', [t4.Nr / 0.7, 'the arms are the other way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load.'], [t4.Nr * Math.SQRT2, 'each crank carries half the sleeve load: ½ (mₛ g + S ± F).']),
      Nf: wrong('use m ω² r a = ½ (mₛ g + S − F) b.', [t4.Nf / 0.7, 'the arms are the other way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load.'], [t4.Nf * Math.SQRT2, 'each crank carries half the sleeve load: ½ (mₛ g + S ± F).']),
    },
    slip: '', explanation: `Rising ${n(t4.Nr)} rev/min, falling ${n(t4.Nf)} rev/min.` },
  { id: 'D11-P105', kind: 'item', lo: 'LO3', figure: 'hints-D11-P105', prompt: `A Hartnell governor has balls of 2 kg, a ball arm of 120 mm, a sleeve arm of 90 mm and a sleeve of 8 kg. It must run at 360 rev/min with the balls 100 mm out, and at 380 rev/min with them 130 mm out. Find the two spring forces and the stiffness. (${GV})`,
    fields: [field('S1', 'Spring force at 100 mm', 'N', t5.S1, 0, 1), field('S2', 'Spring force at 130 mm', 'N', t5.S2, 0, 1), field('k', 'Spring stiffness', 'N/m', t5.k, 0, 10)],
    advice: {
      S1: wrong('use S = 2 a m ω² r / b − mₛ g.', [t5.S1 + weightN(8), 'the sleeve’s own weight does part of the work: take away mₛ g.']), S2: wrong('use S = 2 a m ω² r / b − mₛ g at the second place.', [t5.S2 + weightN(8), 'the sleeve’s own weight does part of the work: take away mₛ g.']),
      k: wrong('divide the change of spring force by the sleeve’s lift in metres.', [(t5.S2 - t5.S1) / 0.03, 'the spring moves with the sleeve: divide by the lift (b/a)(r₂ − r₁), not by r₂ − r₁.']),
    },
    slip: '', explanation: `S₁ = ${n(t5.S1, 0)} N, S₂ = ${n(t5.S2, 0)} N, lift ${n(t5.lift)} mm, k = ${n(t5.k, 0)} N/m, using the unrounded forces.` },
  { id: 'D11-P106', kind: 'item', lo: 'LO3', figure: 'hints-D11-P106', prompt: `A Hartnell governor has balls of 1.6 kg, a ball arm of 100 mm, a sleeve arm of 80 mm, a sleeve of 4 kg and a spring of 15000 N/m. The balls’ inner stop is 90 mm out. Find the spring force at the inner stop that makes it isochronous. Then say whether it is stable, isochronous or unstable with a spring force of (a) 900 N, (b) 1200 N at the inner stop. (${GV})`,
    fields: [field('Siso', 'Isochronous spring force', 'N', t6iso, 0, 1), choice('a', 'With 900 N', CLASSES, CLASSES.indexOf(M.t6.a)), choice('b', 'With 1200 N', CLASSES, CLASSES.indexOf(M.t6.b))],
    advice: {
      Siso: wrong('it is isochronous when S₁ = k (b/a) r_low − mₛ g.', [t6iso + weightN(4), 'take away the sleeve’s weight, mₛ g.']),
      a: ['', 'one speed everywhere needs exactly the isochronous force.', `check with speeds: with 900 N it runs at ${n(M.t6.low, 0)} rev/min at 90 mm and ${n(M.t6.high, 0)} rev/min at 110 mm, faster further out.`],
      b: ['a spring force above the isochronous force makes the speed fall as the balls go out.', 'one speed everywhere needs exactly the isochronous force.', ''],
    },
    slip: '', explanation: `S₁* = 15000 × 0.8 × 0.090 − 4 × 9.80665 = ${n(t6iso, 0)} N. 900 N is below it, so stable; 1200 N is above it, so unstable.` },
  { id: 'D11-P107', kind: 'item', lo: 'LO4', figure: 'hints-D11-P107', prompt: 'A punching press is driven by a small motor. Each punch takes a large burst of energy once every two seconds; the speed dips during the punch and recovers before the next. Which keeps this dip small?',
    fields: [choice('dev', 'Keeps the dip small', ['a heavier flywheel', 'a governor', 'both equally'], 0)],
    advice: { dev: ['', 'the average speed does not change. The dip is inside each cycle, which is a flywheel’s job.', 'a governor cannot act inside one cycle; it corrects the average speed.'] },
    slip: '', explanation: 'The flywheel gives the punch its energy and takes it back before the next punch.' },
  { id: 'D11-P108', kind: 'item', lo: 'LO4', figure: 'hints-D11-P108', prompt: 'A hostel’s generator: in the evening the load rises from 20 % to 90 % over a few minutes, and the engine’s average speed falls by 8 % unless something opens the throttle. Which brings the average speed back? And can a heavier flywheel alone bring it back?',
    fields: [choice('dev', 'Brings the average speed back', ['a heavier flywheel', 'a governor', 'both'], 1), choice('fly', 'A heavier flywheel alone can', ['yes', 'no'], 1)],
    advice: { dev: ['a flywheel cannot change the average speed: the energy it lends must be paid back.', '', 'the flywheel plays no part in bringing the average back. The governor opens the throttle.'], fly: ['a flywheel cannot change the average speed: the energy it lends must be paid back.', ''] },
    slip: '', explanation: 'A lasting change of load needs more fuel, and only the governor gives that.' },
];
/** Two hints for each practice problem and question, opened one at a time (topic SSOT 3.4 and 3.5). */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D11-P004': ['For a Watt governor ω² = g/h, with ω in rad/s and h in metres.', 'Then r = √(L² − h²).'],
  'D11-P005': ['h = √(L² − r²). Rising, friction adds to the sleeve’s weight; falling, it takes away.', 'ω² = (m g + mₛ g ± F) / (m h).'],
  'D11-P006': ['S = 2 a m ω² r / b − mₛ g at each radius.', 'The sleeve lifts (b/a)(r₂ − r₁). The stiffness is the change of force divided by the lift.'],
  'D11-P008': ['Is the change inside one cycle, or does it last?', 'A flywheel cannot change the average speed.'],
  'D11-P101': ['First find the height h = √(L² − r²).', 'Then ω² = g/h.'],
  'D11-P102': ['Find h at each stop, then ω² = (m + mₛ) g / (m h).', 'Sensitiveness = range ÷ average of the two speeds.'],
  'D11-P103': ['Rising, friction acts down with the sleeve’s weight.', 'ω² = (m g + mₛ g ± F) / (m h).'],
  'D11-P104': ['m ω² r a = ½ (mₛ g + S ± F) b.', 'Rising: + F.'],
  'D11-P105': ['S = 2 a m ω² r / b − mₛ g.', 'The spring is squeezed by the sleeve’s lift (b/a)(r₂ − r₁), not by r₂ − r₁.'],
  'D11-P106': ['It is isochronous when S₁ = k (b/a) r_low − mₛ g.', 'Less spring force than that: stable.'],
  'D11-P107': ['Does the dip happen inside each cycle, or does the average speed change for good?', 'Which device stores energy and gives it back inside a cycle?'],
  'D11-P108': ['Is this a change inside each cycle or a lasting change of load?', 'A flywheel only lends energy inside a cycle.'],
};
export const ASSESSMENT_NOTE = 'g = 9.80665 m/s². Draft questions, faculty review pending.';
