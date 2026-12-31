// C02 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// The wording is that of draft/content.md. Every marked answer is an output of model.ts, reached here through view.ts from the given sizes;
// the working lines and the slips also do small sums on those outputs, such as a return's 1 − f. tests/content.test.ts compares each one with draft/fixtures.json, which the reference scripts write without the model.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, DEG, num, RPM } from '../../src/shared/learning/authoring';
import type { LawKey } from './model';
import { bottomDeg, fig, inputOf, LAW_NAME, motionOf, plain, positionAt, sig, sig3, START } from './view';
import type { Settings } from './view';

/** A problem with its hints in order. The shared cards show `hint`, which holds them all; a screen may show them one at a time. */
export interface MotionProblem extends GearProblem { readonly hints?: readonly string[] }
const withHint = (p: MotionProblem): MotionProblem => (p.hints ? { ...p, hint: p.hints.join(' ') } : p);

const motion = (liftMm: number, riseDeg: number, topDeg: number, returnDeg: number, rpm: number, riseLaw: LawKey = 'simple-harmonic', returnLaw: LawKey = riseLaw): Settings =>
  ({ liftMm, riseDeg, topDeg, returnDeg, rpm, riseLaw, returnLaw });
const radPerSecond = (omega: number) => omega / RPM;
/** Every motion used in the text. The test compares each with its fixture. */
export const CASES = {
  preset: START,
  P001: motion(30, 150, 30, 90, 240),
  P002: motion(36, 90, 90, 90, radPerSecond(15), 'uniform-acceleration'),
  P003: motion(25, 100, 80, 100, 300, 'cycloidal'),
  P004: motion(16, 90, 45, 135, radPerSecond(12), 'simple-harmonic', 'uniform-acceleration'),
  P006: motion(12, 80, 0, 120, radPerSecond(20), 'uniform-acceleration', 'cycloidal'),
  P007: motion(20, 120, 60, 90, 200),
  P008: motion(12, 60, 120, 60, 500),
  P101: motion(24, 150, 30, 120, 180),
  P102: motion(20, 90, 45, 90, 300),
  P103: motion(22, 120, 80, 100, 150, 'cycloidal', 'simple-harmonic'),
  P104: motion(28, 140, 40, 140, 250, 'uniform-acceleration'),
  P105: motion(18, 100, 60, 120, 240, 'cycloidal', 'simple-harmonic'),
  P106: motion(20, 60, 120, 120, 150, 'uniform-velocity', 'simple-harmonic'),
  P107: motion(15, 75, 105, 75, 400),
  P108A: motion(20, 90, 90, 90, 300),
  P108B: motion(20, 120, 60, 90, 300, 'cycloidal', 'simple-harmonic'),
} as const;
export type CaseId = keyof typeof CASES;
/** The motions of the written problems, each of which opens in the Experiment (?case=). P005 and P108 have two each. */
export const LAB_CASES = ['P001', 'P002', 'P003', 'P004', 'P005', 'P005-cycloidal', 'P006', 'P007', 'P008',
  'P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108A', 'P108B'] as const;
export type LabId = (typeof LAB_CASES)[number];
export const labStart = (id: LabId): Settings => (id === 'P005' ? CASES.preset
  : id === 'P005-cycloidal' ? { ...START, riseLaw: 'cycloidal', returnLaw: 'cycloidal' } : CASES[id]);
/** The problems that compare the laws: their view lets the law of the rise be changed. */
export const COMPARES: readonly LabId[] = ['P007', 'P008', 'P107'];
export const problemOf = (id: LabId): string => 'C02-' + id.slice(0, 4);

const omega = (s: Settings) => inputOf(s).camSpeed;
const stroke = (s: Settings, which: 'rise' | 'return' = 'rise') => motionOf(s).strokePeaks.find((p) => p.stroke === which)!;
const time = (s: Settings, kind: 'rise' | 'topDwell' | 'return' | 'bottomDwell') => motionOf(s).segments.find((g) => g.kind === kind)!.duration;
/** Displacement in millimetres and the rates in SI, at one cam angle. */
export function at(s: Settings, deg: number) {
  const p = positionAt(s, deg);
  return { shape: p.shape, s: 1000 * p.displacement.valueSI!, v: p.velocity.status === 'valid' ? p.velocity.valueSI : NaN, a: p.acceleration.status === 'valid' ? p.acceleration.valueSI : NaN };
}
export const joinsOf = (s: Settings) => motionOf(s).joins.map((j) => ({ deg: j.angle / DEG, ...j }));
/** The same program with each law in turn on the rise, for one stroke's largest values. */
export const onRise = (s: Settings, riseLaw: LawKey) => stroke({ ...s, riseLaw });
const FOUR = ['uniform-velocity', 'simple-harmonic', 'uniform-acceleration', 'cycloidal'] as const;

// The answer rule: 1 percent of the value plus a margin that depends on the quantity; a cam angle within 0.5 degrees.
const MARGIN = { mm: 0.02, 'm/s': 0.002, 'm/s²': 0.02, 'm/s³': 1, s: 0.0002, 'rev/min': 0.5, 'rad/s': 0.05 } as const;
type Unit = keyof typeof MARGIN;
const within = (value: number, unit: Unit) => ({ abs: 0.01 * Math.abs(value) + MARGIN[unit] });
const val = (id: string, label: string, unit: Unit, value: number, decimals: number) => num(id, label, unit, value, decimals, within(value, unit));
const ang = (id: string, label: string, value: number) => num(id, label, '°', value, 0, { abs: 0.5 });
/** A number shown to three significant figures. From a thousand up the key itself is rounded, so that 5760 is printed and not 5756. */
const three = (id: string, label: string, unit: Unit, value: number) =>
  val(id, label, unit, Math.abs(value) >= 1000 ? Number(value.toPrecision(3)) : value, (sig3(value).split('.')[1] ?? '').length);
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

const mm2 = (x: number) => fig(x, 2) + ' mm', d = (x: number) => plain(x, 1) + '°';
const p1 = CASES.P001, p1p = stroke(p1), p1a = at(p1, 50), p1T = time(p1, 'rise'), p1h = p1.liftMm / 1000, [p1v, p1w] = p1p.scales;
const p2 = CASES.P002, p2p = stroke(p2), p2a = at(p2, 30), p2b = at(p2, 60), p2m = joinsOf(p2), p2T = time(p2, 'rise'), [p2v, p2w] = p2p.scales;
const p3 = CASES.P003, p3p = stroke(p3), p3a = at(p3, 25), p3T = time(p3, 'rise'), [p3v, p3w, p3x] = p3p.scales;
const p4 = CASES.P004, p4r = stroke(p4), p4f = stroke(p4, 'return'), p4a = at(p4, 60), p4b = at(p4, 120), p4c = at(p4, 180), p4e = at(p4, 240);
const sh = CASES.preset, cy: Settings = { ...START, riseLaw: 'cycloidal', returnLaw: 'cycloidal' }, shJ = joinsOf(sh), cyJ = joinsOf(cy);
const p6 = CASES.P006, p6J = joinsOf(p6), p6p = stroke(p6), p6T = time(p6, 'rise');
const p7 = CASES.P007, p7T = time(p7, 'rise'), [p7v, p7w] = stroke(p7).scales, four7 = FOUR.map((law) => onRise(p7, law));
const p8 = CASES.P008, p8T = time(p8, 'rise'), [p8v, p8w] = stroke(p8).scales, four8 = FOUR.map((law) => onRise(p8, law)), p8half = onRise({ ...p8, rpm: p8.rpm / 2 }, 'cycloidal');

export const solved: readonly MotionProblem[] = ([
  { id: 'C02-P001', kind: 'worked', prompt: 'A simple harmonic rise. Find the cam speed and stroke time, the displacement, velocity and acceleration at a cam angle of 50°, and the largest velocity and acceleration.',
    given: [`Rise h = ${p1.liftMm} mm with simple harmonic motion`, `Cam angle of the rise β = ${p1.riseDeg}°`, `Cam speed N = ${p1.rpm} rev/min`], figure: 'stroke-third',
    fields: [val('omega', 'Cam speed ω', 'rad/s', omega(p1), 2), val('T', 'Stroke time T', 's', p1T, 3), val('s50', 's at 50°', 'mm', p1a.s, 2), three('v50', 'v at 50°', 'm/s', p1a.v), three('a50', 'a at 50°', 'm/s²', p1a.a),
      three('vmax', 'Largest velocity', 'm/s', p1p.velocity), ang('vmaxat', 'Cam angle of the largest velocity', (p1p.velocityAt as readonly number[])[0]! / DEG), three('amax', 'Largest acceleration', 'm/s²', p1p.acceleration)],
    methods: [{ name: 'Solution', steps: [
      `Cam speed: ω = 2π × ${p1.rpm}/60 = ${sig(omega(p1), 4)} rad/s.`,
      `Stroke angle in radians: ${p1.riseDeg}° = ${sig(p1.riseDeg * DEG, 4)} rad. Stroke time T = β/ω = ${sig(p1.riseDeg * DEG, 4)}/${sig(omega(p1), 4)} = ${sig(p1T, 4)} s.`,
      `Sizes: h/T = ${fig(p1h, 3)}/${sig(p1T, 4)} = ${sig(p1v, 4)} m/s; h/T² = ${sig(p1w, 4)} m/s².`,
      `Fraction done at 50°: u = 50/${p1.riseDeg} = 1/3, so πu = 60°.`,
      `Displacement: s = h(1 − cos 60°)/2 = ${p1.liftMm} × ${plain(p1a.shape)} = ${mm2(p1a.s)}.`,
      `Velocity: v = (h/T)(π/2) sin 60° = ${sig3(p1a.v)} m/s, upward.`,
      `Acceleration: a = (h/T²)(π²/2) cos 60° = ${sig3(p1a.a)} m/s², upward: the follower is speeding up.`,
      `Largest velocity at u = 1/2 (75°): ${sig(p1v, 4)} × π/2 = ${sig3(p1p.velocity)} m/s. Largest acceleration at the ends: ${sig(p1w, 4)} × π²/2 = ${sig3(p1p.acceleration)} m/s².`,
      'What it means. The acceleration is largest at the very start and end, which is exactly where it jumps from or to zero.',
    ] }], slip: '', explanation: '' },
  { id: 'C02-P003', kind: 'practice', prompt: 'A cycloidal rise. Find ω and T; at 25°, the displacement, velocity and acceleration; and the largest velocity, acceleration and jerk.',
    given: [`A cycloidal rise of ${p3.liftMm} mm over ${p3.riseDeg}° of cam turn`, `Cam speed ${p3.rpm} rev/min`],
    fields: [val('omega', 'Cam speed ω', 'rad/s', omega(p3), 2), val('T', 'Stroke time T', 's', p3T, 4), val('s25', 's at 25°', 'mm', p3a.s, 2), three('v25', 'v at 25°', 'm/s', p3a.v), three('a25', 'a at 25°', 'm/s²', p3a.a),
      three('vmax', 'Largest velocity', 'm/s', p3p.velocity), three('amax', 'Largest acceleration', 'm/s²', p3p.acceleration), three('jmax', 'Largest jerk', 'm/s³', p3p.jerk)],
    advice: {
      omega: wrong('ω = 2πN/60.'), T: wrong('T is the stroke angle in radians divided by ω.'), s25: wrong(`u = 25/${p3.riseDeg}, and f = u − sin(2πu)/(2π).`),
      v25: wrong('v = (h/T) f′, with f′ = 1 − cos 2πu.', [p3p.velocity, 'that is the value half way, at 50°. At 25° the slope factor f′ is 1.']),
      a25: wrong('a = (h/T²) f″, with f″ = 2π sin 2πu.', [0, 'zero is the value at 50°. At 25° the acceleration is at its largest.']),
      vmax: wrong('the largest velocity of a cycloidal stroke is 2h/T, half way.'), amax: wrong('the largest acceleration of a cycloidal stroke is 2π h/T².'),
      jmax: wrong('the largest jerk is at the ends: (h/T³) × 4π².'),
    },
    hints: [`u = 25/${p3.riseDeg}.`, 'f′ = 1 − cos 2πu and f″ = 2π sin 2πu.', 'The largest jerk is at the ends: (h/T³) × 4π².'],
    methods: [{ name: 'Solution', steps: [
      `ω = ${sig(omega(p3), 4)} rad/s; T = ${sig(p3.riseDeg * DEG, 4)}/${sig(omega(p3), 4)} = ${sig3(p3T)} s; h/T = ${sig3(p3v)} m/s; h/T² = ${sig3(p3w)} m/s²; h/T³ = ${sig(p3x, 4)} m/s³.`,
      `u = 0.25: f = 0.25 − 1/(2π) = ${sig3(p3a.shape)}, so s = ${mm2(p3a.s)}. f′ = 1, so v = ${sig3(p3a.v)} m/s. f″ = 2π, so a = ${sig3(p3a.a)} m/s², the largest.`,
      `Largest velocity 2 × ${sig3(p3v)} = ${sig3(p3p.velocity)} m/s at 50°. Largest jerk 4π² × ${sig(p3x, 4)} = ${sig3(p3p.jerk)} m/s³.`,
    ] }], slip: '', explanation: 'A quarter of the way up, the cycloidal follower has moved much less than a quarter of the lift.' },
  { id: 'C02-P002', kind: 'worked', prompt: 'Uniform acceleration and retardation. Find the displacement, velocity and acceleration at 30° and at 60°, and the largest velocity.',
    given: [`A rise of ${p2.liftMm} mm with uniform acceleration and retardation`, `Cam angle of the rise ${p2.riseDeg}°`, `Cam speed ω = ${plain(omega(p2))} rad/s`],
    fields: [val('T', 'Stroke time T', 's', p2T, 3), val('s30', 's at 30°', 'mm', p2a.s, 2), three('v30', 'v at 30°', 'm/s', p2a.v), three('a30', 'a at 30°', 'm/s²', p2a.a),
      val('s60', 's at 60°', 'mm', p2b.s, 2), three('v60', 'v at 60°', 'm/s', p2b.v), three('a60', 'a at 60°', 'm/s²', p2b.a), three('vmax', 'Largest velocity', 'm/s', p2p.velocity), ang('vmaxat', 'Cam angle of the largest velocity', (p2p.velocityAt as readonly number[])[0]! / DEG)],
    methods: [{ name: 'Solution', steps: [
      `T = (π/2)/${plain(omega(p2))} = ${sig(p2T, 4)} s; h/T = ${sig(p2v, 4)} m/s; h/T² = ${sig(p2w, 4)} m/s².`,
      `At 30°, u = 1/3, in the first half: s = 2u²h = ${p2.liftMm} × 2/9 = ${mm2(p2a.s)}. v = (h/T) × 4u = ${sig3(p2a.v)} m/s. a = +4 h/T² = +${sig3(p2a.a)} m/s².`,
      `At 60°, u = 2/3, in the second half: s = ${p2.liftMm} × (1 − 2 × (1/3)²) = ${mm2(p2b.s)}. v = (h/T) × 4(1 − u) = ${sig3(p2b.v)} m/s. a = −4 h/T² = ${sig3(p2b.a)} m/s².`,
      `Largest velocity half way (45°): 2 h/T = ${sig3(p2p.velocity)} m/s. There the acceleration jumps from +${sig3(p2m[1]!.before.a)} to ${sig3(p2m[1]!.after.a)} m/s².`,
      'What it means. The speed is the same at 30° and at 60°, but the follower is speeding up at one and slowing down at the other.',
    ] }], slip: '', explanation: '' },
  { id: 'C02-P004', kind: 'practice', prompt: 'A whole program. Find the stroke times; s, v and a at 60°, 120°, 180° and 240°; and the largest v and a on each stroke. The largest values are sizes, without a sign.',
    given: [`Lift ${p4.liftMm} mm, cam at ${plain(omega(p4))} rad/s`, `Rise over ${p4.riseDeg}° with simple harmonic motion, wait ${p4.topDeg}°`, `Return over ${p4.returnDeg}° with uniform acceleration and retardation, wait ${bottomDeg(p4)}°`],
    fields: [val('Tr', 'Rise time', 's', time(p4, 'rise'), 3), val('Tf', 'Return time', 's', time(p4, 'return'), 3),
      val('s60', 's at 60°', 'mm', p4a.s, 2), three('v60', 'v at 60°', 'm/s', p4a.v), three('a60', 'a at 60°', 'm/s²', p4a.a),
      val('s120', 's at 120°', 'mm', p4b.s, 2), val('v120', 'v at 120°', 'm/s', p4b.v, 0), val('a120', 'a at 120°', 'm/s²', p4b.a, 0),
      val('s180', 's at 180°', 'mm', p4c.s, 2), three('v180', 'v at 180°', 'm/s', p4c.v), three('a180', 'a at 180°', 'm/s²', p4c.a),
      val('s240', 's at 240°', 'mm', p4e.s, 2), three('v240', 'v at 240°', 'm/s', p4e.v), three('a240', 'a at 240°', 'm/s²', p4e.a),
      three('vr', 'Rise: largest v (size)', 'm/s', p4r.velocity), three('ar', 'Rise: largest a (size)', 'm/s²', p4r.acceleration),
      three('vf', 'Return: largest v (size)', 'm/s', p4f.velocity), three('af', 'Return: largest a (size)', 'm/s²', p4f.acceleration)],
    advice: {
      Tr: wrong('T is the stroke angle in radians divided by ω.'), Tf: wrong('T is the stroke angle in radians divided by ω.'),
      s60: wrong(`on the rise, u = θ/${p4.riseDeg}.`), v60: wrong('v = (h/T) f′ on the rise.'), a60: wrong('a = (h/T²) f″ on the rise; past half way the follower is slowing down.'),
      s120: wrong('at 120° the follower is waiting at the top.'), v120: wrong('in a wait the follower is at rest.'), a120: wrong('in a wait the follower is at rest.'),
      s180: wrong('on the return s = h(1 − f).'),
      v180: wrong('on the return the velocity is (h/T) f′ with its sign reversed.', [-p4c.v, 'on the way back down the velocity is negative.']),
      a180: wrong('on the return the acceleration is (h/T²) f″ with its sign reversed.', [-p4c.a, 'in the first half of the return the follower speeds up downward, so the acceleration is downward too.']),
      s240: wrong('at 240° the return is more than half done: f = 1 − 2(1 − u)².'),
      v240: wrong('in the second half of the return the follower is still coming down.'), a240: wrong('in the second half of the return the follower is slowing down, so the acceleration is upward.'),
      vr: wrong('a simple harmonic stroke has largest velocity (π/2) h/T.'), ar: wrong('a simple harmonic stroke has largest acceleration (π²/2) h/T².'),
      vf: wrong('uniform acceleration and retardation has largest velocity 2h/T.'), af: wrong('uniform acceleration and retardation has acceleration 4h/T² all the way.'),
    },
    hints: [`The return starts at ${p4.riseDeg}° + ${p4.topDeg}° = ${p4.riseDeg + p4.topDeg}°.`, `At 180° the return is a third done: u = 45/${p4.returnDeg}.`, 'On the return s = h(1 − f), and v and a change sign.'],
    methods: [{ name: 'Solution', steps: [
      `Rise time (π/2)/${plain(omega(p4))} = ${sig(time(p4, 'rise'), 4)} s; return time ${sig(time(p4, 'return'), 4)} s.`,
      `At 60°: u = 2/3; s = ${p4.liftMm} × (1 − cos 120°)/2 = ${mm2(p4a.s)}; v = ${sig3(p4a.v)} m/s; a = ${sig3(p4a.a)} m/s².`,
      `At 120°: the wait at the top: s = ${mm2(p4b.s)}, at rest.`,
      `At 180°: u = 1/3; f = 2/9; s = ${p4.liftMm} × (1 − 2/9) = ${mm2(p4c.s)}; v = −(${fig(p4.liftMm / 1000, 3)}/${sig(time(p4, 'return'), 4)}) × 4/3 = ${sig3(p4c.v)} m/s; a = −4 h/T² = ${sig3(p4c.a)} m/s².`,
      `At 240°: u = 7/9; f = 1 − 2 × (2/9)² = ${sig3(1 - p4e.shape)}; s = ${mm2(p4e.s)}; v = ${sig3(p4e.v)} m/s; a = +${sig3(p4e.a)} m/s², because the follower is slowing down.`,
      `Peaks: rise ${sig3(p4r.velocity)} m/s and ${sig3(p4r.acceleration)} m/s²; return ${sig3(p4f.velocity)} m/s (at ${d((p4f.velocityAt as readonly number[])[0]! / DEG)}) and ${sig3(p4f.acceleration)} m/s².`,
    ] }], slip: '', explanation: 'Each stroke has its own time, so each has its own largest values.' },
  { id: 'C02-P005', kind: 'worked', prompt: 'Joins of the motion of this topic, first with simple harmonic motion on both strokes, then with cycloidal motion on both. Find every join, what jumps there, and by how much.',
    given: [`Lift ${sh.liftMm} mm at ${sh.rpm} rev/min`, `Rise ${sh.riseDeg}°, wait ${sh.topDeg}°, return ${sh.returnDeg}°, wait ${bottomDeg(sh)}°`],
    fields: [...shJ.map((j, i) => three(`shm${i + 1}`, `Simple harmonic: jump in acceleration at ${d(j.deg)}`, 'm/s²', j.steps.a)),
      ...cyJ.map((j, i) => three(`cyc${i + 1}`, `Cycloidal: jump in jerk at ${d(j.deg)}`, 'm/s³', j.steps.j))],
    methods: [{ name: 'Solution', steps: [
      `The joins are at ${shJ.map((j) => d(j.deg)).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
      `Rise: h/T² = ${sig3(stroke(sh).scales[1])} m/s². Simple harmonic ends with f″ = ±π²/2, so the acceleration just inside the rise is +${sig3(shJ[0]!.after.a)} m/s² at its start and ${sig3(shJ[1]!.before.a)} m/s² at its end.`,
      `At 0°: from 0 to +${sig3(shJ[0]!.after.a)}, a jump of +${sig3(shJ[0]!.steps.a)} m/s². At ${d(shJ[1]!.deg)}: from ${sig3(shJ[1]!.before.a)} to 0, a jump of +${sig3(shJ[1]!.steps.a)} m/s².`,
      `Return: h/T² = ${sig3(stroke(sh, 'return').scales[1])} m/s². On a return the signs reverse: ${sig3(shJ[2]!.after.a)} m/s² just after ${d(shJ[2]!.deg)} and +${sig3(shJ[3]!.before.a)} m/s² just before ${d(shJ[3]!.deg)}. So the jumps are ${sig3(shJ[2]!.steps.a)} m/s² at ${d(shJ[2]!.deg)} and ${sig3(shJ[3]!.steps.a)} m/s² at ${d(shJ[3]!.deg)}.`,
      'Simple harmonic strokes start and end at rest, so the velocity never jumps. At all four joins the jerk is not a finite number.',
      `Cycloidal on both strokes: velocity and acceleration are zero at both ends, so neither jumps. The jerk just inside the rise is (h/T³) × 4π² = ${sig3(cyJ[0]!.after.j)} m/s³, and inside the return ${sig3(cyJ[2]!.after.j)} m/s³. So the jerk jumps by +${sig3(cyJ[0]!.steps.j)}, ${sig3(cyJ[1]!.steps.j)}, ${sig3(cyJ[2]!.steps.j)} and +${sig3(cyJ[3]!.steps.j)} m/s³ at ${cyJ.map((j) => d(j.deg)).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Every jump is a finite number.`,
      'What it means. The cycloidal law removes every jump that makes something not finite. It does not remove the jump in jerk.',
    ] }], slip: '', explanation: '' },
  { id: 'C02-P006', kind: 'practice', prompt: 'A stroke meeting a stroke. Find the four joins in order of cam angle: where each one is, which quantity jumps there and by how much (the value just after minus the value just before, with its sign). Then give the largest velocity on the rise, as a size.',
    given: [`Lift ${p6.liftMm} mm at ${plain(omega(p6))} rad/s`, `A rise of ${p6.riseDeg}° with uniform acceleration and retardation`, `Then straight into a cycloidal return of ${p6.returnDeg}° with no wait at the top, then a wait of ${bottomDeg(p6)}°`],
    fields: [...p6J.flatMap((j, i) => {
      const jerk = j.class === 'jerk-step', step = jerk ? j.steps.j : j.steps.a;
      return [ang(`angle${i + 1}`, `Join ${i + 1}: cam angle`, j.deg), choice(`what${i + 1}`, `Join ${i + 1}: quantity that jumps`, ['velocity', 'acceleration', 'jerk'], jerk ? 2 : 1),
        num(`jump${i + 1}`, `Join ${i + 1}: jump (m/s, m/s² or m/s³, to suit the quantity)`, '', step, jerk ? 0 : Math.abs(step) < 10 ? 2 : 1, within(step, jerk ? 'm/s³' : 'm/s²'))];
    }), three('vmax', 'Largest velocity on the rise (size)', 'm/s', p6p.velocity)],
    advice: Object.fromEntries([...p6J.flatMap((j, i) => {
      const n = i + 1, third = n === 3 ? 'the rise ends with a negative acceleration, and the cycloidal return starts with 0: that is a jump.' : null;
      const what = third ?? (j.class === 'jerk-step' ? 'here the acceleration is 0 on both sides, so look one level up.' : 'the velocity is the same on both sides here. Compare the accelerations.');
      return [
        [`angle${n}`, wrong('uniform acceleration and retardation has a join half way through its stroke, as well as at its ends.')],
        [`what${n}`, ['the velocity never jumps in this motion.', what, what]],
        [`jump${n}`, wrong(third ?? 'take the value just after the join minus the value just before it, with its sign.')],
      ] as [string, Advice][];
    }), ['vmax', wrong('the largest velocity of this rise is 2h/T, half way.')] as [string, Advice]]),
    hints: [`Uniform acceleration and retardation has a join half way, at ${d(p6J[1]!.deg)}.`, `At ${d(p6J[2]!.deg)} compare the end of the rise with the start of the return.`, 'Cycloidal motion starts and ends with zero velocity and acceleration.'],
    methods: [{ name: 'Solution', steps: [
      `Rise: T = ${sig(p6.riseDeg * DEG, 4)}/${plain(omega(p6))} = ${sig3(p6T)} s, so 4h/T² = ${sig3(p6J[0]!.after.a)} m/s².`,
      `At 0°: from 0 to +${sig3(p6J[0]!.after.a)}, jump +${sig3(p6J[0]!.steps.a)}; the jerk is not finite.`,
      `At ${d(p6J[1]!.deg)}: from +${sig3(p6J[1]!.before.a)} to ${sig3(p6J[1]!.after.a)}, jump ${sig3(p6J[1]!.steps.a)}; the jerk is not finite. The velocity is ${sig3(p6J[1]!.before.v)} m/s on both sides.`,
      `At ${d(p6J[2]!.deg)}: from ${sig3(p6J[2]!.before.a)} to 0, jump +${sig3(p6J[2]!.steps.a)}; the jerk is not finite. The velocity is 0 on both sides.`,
      `At ${d(p6J[3]!.deg)}: the acceleration is 0 on both sides; the jerk goes from ${sig3(p6J[3]!.before.j)} to 0, a finite jump of +${sig3(p6J[3]!.steps.j)} m/s³.`,
      'The velocity never jumps.',
    ] }], slip: '', explanation: 'Three joins make the jerk not finite; the last one only makes it jump.' },
  { id: 'C02-P007', kind: 'worked', prompt: 'Ranking the four laws. Find their order by largest velocity and by largest acceleration.',
    given: [`A lift of ${p7.liftMm} mm over ${p7.riseDeg}° of cam turn`, `Cam speed ${p7.rpm} rev/min`],
    fields: [...FOUR.map((law, i) => three(`v${i + 1}`, `Largest velocity: ${LAW_NAME[law]}`, 'm/s', four7[i]!.velocity)),
      ...[2, 1, 3].map((i) => three(`a${i + 1}`, `Largest acceleration: ${LAW_NAME[FOUR[i]!]}`, 'm/s²', four7[i]!.acceleration))],
    methods: [{ name: 'Solution', steps: [
      `T = ${sig3(p7T)} s, so h/T = ${sig3(p7v)} m/s and h/T² = ${sig3(p7w)} m/s².`,
      `Largest velocity = ${sig3(p7v)} × (1, π/2, 2, 2).`,
      `Largest acceleration = ${sig3(p7w)} × (π²/2, 4, 2π) for the simple harmonic, uniform acceleration and cycloidal laws. Uniform velocity has no acceleration inside the stroke, but at the ends it is not a finite number, so it does not belong in the order at all.`,
      'Jumps: uniform velocity in velocity; simple harmonic and uniform acceleration in acceleration; cycloidal in neither.',
      'What it means. No law is best at everything. At twice the speed every acceleration would be four times as large, and the order would not change.',
    ] }], slip: '', explanation: '' },
  { id: 'C02-P008', kind: 'practice', prompt: 'A faster cam. Rank the four laws by largest velocity and by largest acceleration. Then give the largest cycloidal acceleration at half the speed.',
    given: [`A lift of ${p8.liftMm} mm over ${p8.riseDeg}° of cam turn`, `Cam speed ${p8.rpm} rev/min`],
    fields: [three('hT', 'h/T', 'm/s', p8v), three('hT2', 'h/T²', 'm/s²', p8w),
      ...FOUR.map((law, i) => three(`v${i + 1}`, `Largest velocity: ${LAW_NAME[law]}`, 'm/s', four8[i]!.velocity)),
      ...[2, 1, 3].map((i) => three(`a${i + 1}`, `Largest acceleration: ${LAW_NAME[FOUR[i]!]}`, 'm/s²', four8[i]!.acceleration)),
      three('half', `Largest cycloidal acceleration at ${plain(p8.rpm / 2)} rev/min`, 'm/s²', p8half.acceleration)],
    advice: {
      hT: wrong('h/T is the lift in metres divided by the stroke time.'), hT2: wrong('h/T² is h/T divided by the stroke time once more.'),
      v1: wrong('uniform velocity has largest velocity h/T.'), v2: wrong('simple harmonic has largest velocity (π/2) h/T.'), v3: wrong('uniform acceleration and retardation has largest velocity 2h/T.'), v4: wrong('cycloidal has largest velocity 2h/T.'),
      a3: wrong('uniform acceleration and retardation has largest acceleration 4h/T².'), a2: wrong('simple harmonic has largest acceleration (π²/2) h/T².'), a4: wrong('cycloidal has largest acceleration 2π h/T².'),
      half: wrong('acceleration grows with the square of the speed.', [four8[3]!.acceleration / 2, 'half the speed gives a quarter of the acceleration, not a half.']),
    },
    hints: ['Work out h/T and h/T² once. Each law only multiplies them by its number.'],
    methods: [{ name: 'Solution', steps: [
      `T = ${sig3(p8T)} s, h/T = ${sig3(p8v)} m/s, h/T² = ${sig3(p8w)} m/s². Velocities ${four8.map((p) => sig3(p.velocity)).join(', ').replace(/, ([^,]*)$/, ' and $1')} m/s.`,
      `Accelerations ${sig3(four8[2]!.acceleration)} (uniform acceleration), ${sig3(four8[1]!.acceleration)} (simple harmonic) and ${sig3(four8[3]!.acceleration)} m/s² (cycloidal); uniform velocity is not finite at the ends.`,
      `At ${plain(p8.rpm / 2)} rev/min the speed is halved, so every acceleration is a quarter: cycloidal ${sig3(p8half.acceleration)} m/s².`,
    ] }], slip: '', explanation: 'The order of the laws does not depend on the speed.' },
] as readonly MotionProblem[]).map(withHint);

const q1 = CASES.P101, q2 = CASES.P102, q3 = CASES.P103, q4 = CASES.P104, q5 = CASES.P105, q6 = CASES.P106, q7 = CASES.P107, qa = CASES.P108A, qb = CASES.P108B;
const q3a = at(q3, 240), q4p = stroke(q4), q4s = at(q4, 105), q5J = joinsOf(q5), q5p = stroke(q5), q6J = joinsOf(q6);
const q7a = { sh: onRise(q7, 'simple-harmonic').acceleration, ua: onRise(q7, 'uniform-acceleration').acceleration, cy: onRise(q7, 'cycloidal').acceleration };
const q8a = stroke(qa).acceleration, q8b = stroke(qb).acceleration, q8b90 = onRise(qa, 'cycloidal').acceleration, q8fast = stroke({ ...qb, rpm: 1.5 * qb.rpm }).acceleration;
const q5jump = q5J.find((j) => j.class === 'acceleration-step')!;
/** The angles asked about in the question on the jerk, and whether it is a finite number at each. */
export const JERK_ANGLES = [0, 50, 100, 160, 220, 280] as const;
const notFinite = (deg: number) => positionAt(q5, deg).jerk.status !== 'valid';
const jerkAdvice = (deg: number): readonly string[] => {
  if (notFinite(deg)) return ['the jerk is not finite only where the acceleration jumps. Cycloidal motion starts and ends with zero acceleration; simple harmonic does not.', ''];
  const says = q5J.some((j) => Math.abs(j.deg - deg) < 1e-6) ? 'the cycloidal rise starts and ends with zero acceleration. Its jerk jumps there, but stays a number.' : 'inside a stroke nothing jumps.';
  return ['', says];
};
const ORDER = [LAW_NAME['simple-harmonic'], LAW_NAME['uniform-acceleration'], LAW_NAME.cycloidal];
const rank = [LAW_NAME['uniform-acceleration'], LAW_NAME['simple-harmonic'], LAW_NAME.cycloidal].map((name) => ORDER.indexOf(name));
const orderReplies = (place: number): readonly string[] => ORDER.map((_, k) => (k === rank[place] ? '' : place === 0 && k === 0 ? 'π²/2 = 4.93 is larger than 4.' : 'compare the numbers 4, π²/2 and 2π.'));

export const items: readonly MotionProblem[] = ([
  { id: 'C02-P101', kind: 'item', lo: 'LO1', prompt: `A follower rises ${q1.liftMm} mm over the first ${q1.riseDeg}° of cam turn, stays up for ${q1.topDeg}°, comes back over ${q1.returnDeg}° and rests for the last ${bottomDeg(q1)}°. The cam turns at ${q1.rpm} rev/min. How long does the rise take, how long does the return take, and at what cam angle is the follower back at its lowest?`,
    figure: 'diagram-reading',
    fields: [val('rise', '(a) Time of the rise', 's', time(q1, 'rise'), 3), val('fall', '(b) Time of the return', 's', time(q1, 'return'), 3), ang('low', '(c) Cam angle where it is back at its lowest', joinsOf(q1)[3]!.deg)],
    advice: {
      rise: wrong('a stroke takes its cam angle divided by the cam speed.', [time(q1, 'topDwell'), `that is the ${q1.topDeg}° wait.`]),
      fall: wrong('a stroke takes its cam angle divided by the cam speed.', [motionOf(q1).turnTime, 'that is one whole turn.']),
      low: wrong('add the angles of the rise, the wait and the return.', [joinsOf(q1)[2]!.deg, `that is where the return starts. It ends ${q1.returnDeg}° later.`]),
    },
    hints: [`One turn at ${q1.rpm} rev/min takes 60/${q1.rpm} = ${sig3(motionOf(q1).turnTime)} s.`, `The rise is ${q1.riseDeg}/360 of a turn.`],
    slip: '', explanation: 'A time is the cam angle divided by the cam speed; an angle is read along the diagram.' },
  { id: 'C02-P102', kind: 'item', lo: 'LO1', prompt: `A rise must take ${sig(time(q2, 'rise'), 2)} s and fill ${q2.riseDeg}° of cam turn. At what speed must the cam turn, and how long does the ${q2.topDeg}° wait that follows last?`,
    fields: [val('rpm', '(a) Cam speed', 'rev/min', q2.rpm, 0), val('wait', '(b) Time of the wait', 's', time(q2, 'topDwell'), 3)],
    advice: {
      rpm: wrong('find the time of one whole turn first.', [omega(q2), 'that is in rad/s. The box asks for rev/min.'], [4 * q2.rpm, `that is four times too large: one turn takes 4 × ${sig(time(q2, 'rise'), 2)} = ${sig(motionOf(q2).turnTime, 3)} s.`]),
      wait: wrong('the cam turns at a steady speed, so time goes with angle.', [time(q2, 'rise'), 'the wait is half as long as the rise in angle, so it takes half the time.']),
    },
    hints: [`${q2.riseDeg}° is a quarter turn, so a whole turn takes four times ${sig(time(q2, 'rise'), 2)} s.`, 'Revolutions per minute = 60 divided by the time for one turn.'],
    slip: '', explanation: 'One turn takes four times the rise, and the wait takes half the time of the rise.' },
  { id: 'C02-P103', kind: 'item', lo: 'LO2', prompt: `A follower comes down ${q3.liftMm} mm with simple harmonic motion while the cam turns from ${q3.riseDeg + q3.topDeg}° to ${q3.riseDeg + q3.topDeg + q3.returnDeg}°, at ${q3.rpm} rev/min. At a cam angle of 240°, give its displacement, velocity and acceleration (up is positive).`,
    fields: [val('s', 'Displacement', 'mm', q3a.s, 2), three('v', 'Velocity (with its sign)', 'm/s', q3a.v), three('a', 'Acceleration (with its sign)', 'm/s²', q3a.a)],
    advice: {
      s: wrong(`u = (240 − ${q3.riseDeg + q3.topDeg})/${q3.returnDeg}, and on a return s = h(1 − f(u)).`, [q3.liftMm - q3a.s, 'that uses the rise formula h f(u). On a return the follower comes down from h.']),
      v: wrong('v = −(h/T)(π/2) sin πu on a simple harmonic return.', [-q3a.v, 'on the way down the velocity is negative.'], [q3a.v * DEG, 'change the stroke angle to radians before dividing.']),
      a: wrong('a = −(h/T²)(π²/2) cos πu on a simple harmonic return.', [-q3a.a, 'before half way down the follower is speeding up downward, so the acceleration is negative.']),
    },
    hints: [`u = (240 − ${q3.riseDeg + q3.topDeg})/${q3.returnDeg} = ${plain((240 - q3.riseDeg - q3.topDeg) / q3.returnDeg)}. On a return s = h(1 − f(u)).`, `T is ${q3.returnDeg}° in radians divided by ω; v = −(h/T)(π/2) sin πu.`],
    slip: '', explanation: 'On a return the follower comes down from the lift, and the velocity and acceleration change sign.' },
  { id: 'C02-P104', kind: 'item', lo: 'LO2', prompt: `A follower rises ${q4.liftMm} mm with uniform acceleration and retardation while the cam turns ${q4.riseDeg}°, at ${q4.rpm} rev/min. Give the largest velocity, the cam angle where it happens, the size of the acceleration and the displacement at 105°.`,
    fields: [three('v', '(a) Largest velocity', 'm/s', q4p.velocity), ang('at', '(b) Cam angle of the largest velocity', (q4p.velocityAt as readonly number[])[0]! / DEG), three('a', '(c) Size of the acceleration', 'm/s²', q4p.acceleration), val('s', '(d) Displacement at 105°', 'mm', q4s.s, 2)],
    advice: {
      v: wrong('the largest velocity of this law is 2h/T.', [q4p.velocity / 2, 'that is h/T, the value for uniform velocity. This law peaks at twice it.']),
      at: wrong('the follower speeds up for the first half of the stroke and then slows down.', [q4.riseDeg, 'the velocity is largest half way through the rise, not at its end.']),
      a: wrong('the acceleration has the size 4h/T² all the way.', [q4p.acceleration / 2, 'the acceleration is 4h/T², not 2h/T².']),
      s: wrong('which half of the stroke is 105° in?', [2 * (105 / q4.riseDeg) ** 2 * q4.liftMm, '105° is in the second half: use 1 − 2(1 − u)².']),
    },
    hints: [`T is ${q4.riseDeg}° in radians divided by ω.`, 'Largest velocity 2h/T half way; acceleration 4h/T² all the way.'],
    slip: '', explanation: 'The velocity peaks half way, where the acceleration changes from plus to minus.' },
  { id: 'C02-P105', kind: 'item', lo: 'LO3', prompt: `A motion has lift ${q5.liftMm} mm, a cycloidal rise from 0° to ${q5.riseDeg}°, a wait to ${q5.riseDeg + q5.topDeg}°, a simple harmonic return from ${q5.riseDeg + q5.topDeg}° to ${q5.riseDeg + q5.topDeg + q5.returnDeg}° and a wait to 360°, at ${q5.rpm} rev/min. Say at each of the six cam angles whether the jerk is a finite number. Then give the size of the jump in acceleration at ${q5.riseDeg + q5.topDeg}°.`,
    fields: [...JERK_ANGLES.map((deg) => choice(`at${deg}`, `(a) Jerk at ${deg}°`, ['Finite', 'Not finite'], notFinite(deg) ? 1 : 0)), three('jump', `(b) Size of the jump in acceleration at ${q5.riseDeg + q5.topDeg}°`, 'm/s²', Math.abs(q5jump.steps.a))],
    advice: {
      ...Object.fromEntries(JERK_ANGLES.map((deg) => [`at${deg}`, jerkAdvice(deg)])),
      jump: wrong('compare the acceleration just before the join with the value just after it.', [q5p.acceleration, `that is the largest acceleration of the cycloidal rise. The jump at ${q5.riseDeg + q5.topDeg}° is where the simple harmonic return starts.`]),
    },
    hints: ['The jerk is not finite only where the acceleration jumps.', 'Cycloidal motion starts and ends with zero acceleration. Simple harmonic does not.'],
    slip: '', explanation: 'The acceleration jumps only at the two ends of the simple harmonic return.' },
  { id: 'C02-P106', kind: 'item', lo: 'LO3', prompt: `After a wait, a follower rises ${q6.liftMm} mm at uniform velocity while the cam turns ${q6.riseDeg}°, at ${q6.rpm} rev/min. By how much does its velocity jump as the rise starts, and which is right about its acceleration at that instant?`,
    fields: [three('dv', '(a) Jump in velocity', 'm/s', q6J[0]!.steps.v), choice('acc', '(b) The acceleration at that instant', ['Very large but finite', 'Not a finite number, because the velocity changes in no time at all', 'Zero, because the velocity is constant on the rise', 'The same as the jerk'], q6J[0]!.class === 'velocity-step' ? 1 : 0)],
    advice: {
      dv: wrong('the velocity goes from 0 to h/T as the rise starts.', [q6J[0]!.steps.v * DEG, `change ${q6.riseDeg}° to radians before dividing.`]),
      acc: ['however large a number you pick, a change in no time at all is larger.', '', 'inside the rise, yes. At the instant it starts, the velocity is changing from 0.', 'if the acceleration is not finite, the jerk is not finite either, but they are not the same quantity.'],
    },
    hints: [`T is ${q6.riseDeg}° in radians divided by ω; v = h/T.`, 'How long does the change from 0 to v take?'],
    slip: '', explanation: 'A jump in velocity makes the acceleration not a finite number.' },
  { id: 'C02-P107', kind: 'item', lo: 'LO4', prompt: `A follower must rise ${q7.liftMm} mm while the cam turns ${q7.riseDeg}°, at ${q7.rpm} rev/min. Put simple harmonic, uniform acceleration and retardation, and cycloidal in order of largest acceleration, smallest first. Give the cycloidal value, say which of the three has no jump in acceleration where it meets the waits, and say where uniform velocity would go.`,
    fields: [...['smallest', 'middle', 'largest'].map((word, i) => choice(`place${i + 1}`, `(a) The ${word} of the three`, ORDER, rank[i]!)),
      three('cy', '(b) Largest cycloidal acceleration', 'm/s²', q7a.cy), choice('nojump', '(c) No jump in acceleration at the waits', ORDER, ORDER.indexOf(LAW_NAME.cycloidal)),
      choice('uv', '(d) Where uniform velocity goes in the order', ['First', 'Last', 'Nowhere in the order'], joinsOf({ ...q7, riseLaw: 'uniform-velocity' }).some((j) => j.class === 'velocity-step') ? 2 : 0)],
    advice: {
      place1: orderReplies(0), place2: orderReplies(1), place3: orderReplies(2),
      cy: wrong('a cycloidal stroke has largest acceleration 2π h/T².', [q7a.sh, 'that is simple harmonic.'], [q7a.ua, 'that is uniform acceleration and retardation.']),
      nojump: ['simple harmonic motion starts and ends with a non-zero acceleration.', 'uniform acceleration and retardation starts and ends with a non-zero acceleration.', ''],
      uv: ['its acceleration is zero inside the stroke but not a finite number at the ends.', 'its acceleration is zero inside the stroke but not a finite number at the ends.', ''],
    },
    hints: ['Compare the numbers 4, π²/2 and 2π.', `Here h/T² = ${sig(stroke(q7).scales[1], 4)} m/s².`],
    slip: '', explanation: 'The law with no jump in acceleration has the largest peak. Uniform velocity has no place: its acceleration is not finite at the ends.' },
  { id: 'C02-P108', kind: 'item', lo: 'LO4', prompt: `Same lift, ${qa.liftMm} mm, and same cam speed, ${qa.rpm} rev/min. Design A is a simple harmonic rise over ${qa.riseDeg}°. Design B is a cycloidal rise over ${qb.riseDeg}° (the wait after it is ${qb.riseDeg - qa.riseDeg}° shorter). Give the largest acceleration of each, say which needs less, and give the largest acceleration of B when the cam is run at ${plain(1.5 * qb.rpm)} rev/min.`,
    fields: [three('a', '(a) Largest acceleration of A', 'm/s²', q8a), three('b', '(b) Largest acceleration of B', 'm/s²', q8b), choice('less', '(c) The design that needs less', ['A', 'B'], q8a < q8b ? 0 : 1), three('fast', `(d) Largest acceleration of B at ${plain(1.5 * qb.rpm)} rev/min`, 'm/s²', q8fast)],
    advice: {
      a: wrong('T = β/ω, and a simple harmonic stroke has largest acceleration (π²/2) h/T².'),
      b: wrong('T = β/ω, and a cycloidal stroke has largest acceleration 2π h/T².', [q8b90, `that is cycloidal over ${qa.riseDeg}°.`]),
      less: ['cycloidal has the larger number, but over 120° its time is longer, and the acceleration depends on the time squared.', ''],
      fast: wrong('acceleration grows with the square of the speed.', [1.5 * q8b, 'speed times 1.5 gives acceleration times 2.25, not times 1.5.']),
    },
    hints: ['T = β/ω for each design.', `Acceleration grows with the square of the speed: (${plain(1.5 * qb.rpm)}/${qb.rpm})² = 2.25.`],
    slip: '', explanation: 'A longer stroke angle can matter more than the number of the law.' },
] as readonly MotionProblem[]).map(withHint);
export const ASSESSMENT_NOTE = 'An answer is accepted within 1 percent of the value plus a small margin (0.02 mm, 0.002 m/s, 0.02 m/s², 1 m/s³, 0.0002 s, 0.5 rev/min), and a cam angle within 0.5°. A box for a “largest” value or a “size” takes the number with no sign; every other velocity, acceleration and jump box takes the sign. Draft questions, faculty review pending.';

const KIND_NAME = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
const PART_NAME: Partial<Record<LabId, string>> = { 'P005-cycloidal': ', cycloidal', P108A: ', design A', P108B: ', design B' };
/** The name the shared pages give the card of a case: its kind and its place among the cards of that kind. */
export function cardName(id: LabId): string {
  const all = [...solved, ...items], p = all.find((x) => x.id === problemOf(id))!;
  return `${KIND_NAME[p.kind]} ${all.filter((x) => x.kind === p.kind).indexOf(p) + 1}${PART_NAME[id] ?? ''}`;
}
