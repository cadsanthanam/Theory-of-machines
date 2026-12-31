// G06 written problems: five worked examples, five practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from model.ts. tests/content.test.ts compares each one with
// tests/content-reference.json, which reference/make_content_reference.py writes without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { TorqueMember, TwoSunMember } from './model';
import { ringTeethFor } from './model';
import { bestCount, dataOf, fig, rpmOf, solveDouble, solveTrain, torqueOf, torquesOf, way } from './view';
import type { Cond, Double, Train } from './view';

const train = (sun: number, planet: number): Train => ({ sun, planet, ring: ringTeethFor(sun, planet), moduleMm: 2.5, planets: 3 });
const at = <M extends string>(member: M, rpm: number): Cond<M> => ({ kind: 'speed', member, rpm });
/** Every case used in the text, so that the test can check all of them. */
export const SIMPLE = {
  W1: { train: train(24, 18), given: [at('sun', 350), at('ring', 0)] }, P1: { train: train(30, 21), given: [at('sun', 0), at('ring', 255)] },
  W2: { train: train(24, 18), given: [at('sun', 350), at('ring', -70)] }, P2: { train: train(30, 21), given: [at('sun', -240), at('arm', 60)] },
  T1: { train: train(28, 16), given: [at('sun', 660), at('ring', 0)] }, T4: { train: train(26, 26), given: [at('arm', 0), at('sun', 300)] },
  UP: { train: train(30, 21), given: [at('ring', 0), at('arm', 150)] }, T6: { train: train(32, 20), given: [at('ring', 0), at('sun', 325)] },
  H1: { train: train(24, 18), given: [at('sun', 0), at('arm', 100)] }, H2: { train: train(24, 18), given: [at('arm', 0), at('sun', 350)] },
} as const satisfies Record<string, { train: Train; given: readonly Cond[] }>;
const pair = (a: number, b: number, c: number, d: number): Double => ({ a, b, c, d, moduleMm: 2 });
export const DOUBLES = {
  W4: { train: pair(40, 30, 25, 45), given: [at('A', 0), at('arm', 270)] }, P4: { train: pair(50, 25, 30, 45), given: [at('D', 0), at('arm', 120)] }, T5: { train: pair(36, 24, 20, 40), given: [at('A', 0), at('arm', 240)] },
} as const satisfies Record<string, { train: Double; given: readonly Cond<TwoSunMember>[] }>;
export const TORQUES = {
  W5: { train: train(24, 18), held: 'ring', driven: 'sun', rpm: 350, torque: 30 }, P5: { train: train(24, 18), held: 'sun', driven: 'arm', rpm: 100, torque: 40 },
  T7: { train: train(30, 30), held: 'ring', driven: 'sun', rpm: 400, torque: 20 }, T8: { train: train(28, 16), held: 'sun', driven: 'ring', rpm: 220, torque: 45 },
} as const satisfies Record<string, { train: Train; held: TorqueMember; driven: TorqueMember; rpm: number; torque: number }>;
export const FITS = { W3: train(24, 18), P3: train(24, 21), T2: train(20, 28) } as const;

/** A case in the units of the page. */
export function show(id: keyof typeof SIMPLE) {
  const { train: t, given } = SIMPLE[id], d = dataOf(solveTrain(t, given)), n = { sun: rpmOf(d.omegaSun_rad_s), ring: rpmOf(d.omegaRing_rad_s), arm: rpmOf(d.omegaArm_rad_s), planet: rpmOf(d.omegaPlanet_rad_s) };
  return { t, given, n, x: rpmOf(d.tableX_rad_s), y: rpmOf(d.tableY_rad_s), row: d.rowOne };
}
export function showDouble(id: keyof typeof DOUBLES) {
  const { train: t, given } = DOUBLES[id], d = dataOf(solveDouble(t, given));
  return { t, given, n: { A: rpmOf(d.omegaA_rad_s), D: rpmOf(d.omegaD_rad_s), arm: rpmOf(d.omegaArm_rad_s), planets: rpmOf(d.omegaPlanets_rad_s) }, x: rpmOf(d.tableX_rad_s), y: rpmOf(d.tableY_rad_s), row: d.rowOne, e: d.armHeldTrainValue };
}
export function showTorque(id: keyof typeof TORQUES) {
  const c = TORQUES[id], d = dataOf(torquesOf(c.train, c.held, c.driven, c.rpm, c.torque)), n = { sun: rpmOf(d.omegaSun_rad_s), ring: rpmOf(d.omegaRing_rad_s), arm: rpmOf(d.omegaArm_rad_s) };
  return { ...c, n, T: { sun: torqueOf(d, 'sun'), ring: torqueOf(d, 'ring'), arm: torqueOf(d, 'arm') }, output: d.outputMember };
}

const POSITIVE = ' (anticlockwise positive)', OUTSIDE = 'Torque from outside on the ';
const EXACT = { abs: 0 } as const; // tooth counts and numbers of planets have no tolerance
/** An answer copied to the printed digits, or within half a percent of it. */
const FINE = { tol: 0.005 } as const;
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const speed = (id: string, name: string, value: number) => num(id, `Speed of ${name}` + POSITIVE, 'rev/min', value, 1, FINE);
const torque = (id: string, name: string, value: number, decimals = 1) => num(id, OUTSIDE + name + POSITIVE, 'N m', value, decimals, FINE);
/** A number inside a sum: with brackets when it is negative. */
const inSum = (x: number, decimals = 0) => (x < 0 ? `(${fig(x, decimals)})` : fig(x, decimals));
const plus = (x: number, decimals = 0) => (x < 0 ? '−' : '+') + ' ' + fig(Math.abs(x), decimals);

const SIGN = 'the size is right but the sign is not. Follow the signs through the table again.';
const NO_ARM = 'the turning of the arm is left out. This is row 1 used on the given speed, as if the arm were held.';
const NO_Y = 'this is row 2, the speed as seen from the arm. Row 3 adds y to every entry.';

const RING_SIGN = 'the minus sign of the ring in row 1 is missing. With the arm held, the ring turns opposite to the sun.';

type Shown = ReturnType<typeof show>;
function simpleSteps(s: Shown): string[] {
  const { sun: zs, planet: zp, ring: zr } = s.t, rp = fig(s.row.planet, 4), rr = fig(s.row.last, 4), both = fig(1 - s.row.last, 4), told = (m: string) => { const g = s.given.find((c) => c.member === m); return g?.kind === 'speed' ? g.rpm : undefined; }, sun = told('sun')!, ring = told('ring'), x = fig(s.x, 1), y = fig(s.y, 1);
  const one = [`Row 1: hold the arm and give the sun +1 turn. The planet makes −${zs} / ${zp} = ${rp} turns and the ring −${zs} / ${zr} = ${rr}.`, 'Row 3 is row 1 times x, plus y. The arm has 0 in row 1, so y is the speed of the arm.'];
  const planet = `Planet, from row 3: ${rp} × ${inSum(s.x, 1)} ${plus(s.y, 1)} = ${fig(s.n.planet, 1)} rev/min.`, check = `Check with the one-line equation: (${zs} × ${inSum(sun)} + ${zr} × ${inSum(s.n.ring)}) / (${zs} + ${zr}) = ${y}, the speed of the arm.`;
  if (ring === undefined) return [...one, `The arm turns at ${y}, so y = ${y}. The sun gives x + y = ${fig(sun, 0)}.`, `So x = ${fig(sun, 0)} ${plus(-s.y)} = ${x}.`, `Ring, from row 3: ${rr} × ${inSum(s.x, 1)} ${plus(s.y, 1)} = ${fig(s.n.ring, 1)} rev/min.`, planet, check];
  return [...one, `The sun gives x + y = ${sun}. The ring gives ${rr}x + y = ${fig(ring, 0)}.`, `Subtract the second line from the first, so that y drops out: ${both}x = ${fig(sun - ring, 0)}.`, `So x = (${sun} − ${inSum(ring)}) / ${both} = ${x}.`, `Then y = ${sun} − ${inSum(s.x, 1)} = ${y} rev/min. This is the speed of the arm.`, planet, check];
}
type ShownDouble = ReturnType<typeof showDouble>;
function doubleSteps(s: ShownDouble): string[] {
  const { a, b, c, d } = s.t, rp = fig(s.row.planet, 4), e = fig(s.e, 4), heldA = s.given[0]!.member === 'A', x = inSum(s.x, 1), y = plus(s.y, 1);
  return [
    `Row 1: hold the arm and give sun A +1 turn. Planet B makes −${a} / ${b} = ${rp} turns, and planet C turns with it.`,
    `Sun D meshes with planet C, so the direction is reversed a second time: ${a} / ${b} × ${c} / ${d} = ${e}.`,
    `Row 3 is row 1 times x, plus y. The arm turns at ${fig(s.y, 0)} rev/min, so y = ${fig(s.y, 0)}.`,
    heldA ? `Sun A is held, so x + y = 0. This gives x = 0 − ${fig(s.y, 0)} = ${fig(s.x, 1)}.` : `Sun D is held, so ${e}x + y = 0. This gives x = −${fig(s.y, 0)} / ${e} = ${fig(s.x, 1)}.`,
    heldA ? `Sun D, from row 3: ${e} × ${x} ${y} = ${fig(s.n.D, 1)} rev/min.` : `Sun A, from row 3: x + y = ${fig(s.x, 1)} ${y} = ${fig(s.n.A, 1)} rev/min.`,
    `Planets B and C, from row 3: ${rp} × ${x} ${y} = ${fig(s.n.planets, 1)} rev/min.`,
  ];
}
const half = (n: number) => Math.sin(Math.PI / n);
function fitSteps(t: Train): string[] {
  const best = bestCount(t), total = t.sun + t.ring, room = (n: number) => `(${t.sun} + ${t.planet}) × ${fig(half(n), 4)} = ${fig((t.sun + t.planet) * half(n), 2)}`, limit = t.planet + 2, next = Array.from({ length: 40 }, (_, i) => best + 1 + i).find((n) => total % n === 0)!;
  return [
    `The planet lies between sun and ring, so the ring radius is the sun radius plus two planet radii. In teeth: ${t.sun} + 2 × ${t.planet} = ${t.ring}.`,
    `Rule 1: (sun teeth + ring teeth) / N must be a whole number, where N is the number of planets. Here ${t.sun} + ${t.ring} = ${total}.`,
    `Rule 2: neighbours must not touch. (sun teeth + planet teeth) × sin(180°/N) must be more than ${t.planet} + 2 = ${limit}.`,
    `${best} planets: ${total} / ${best} = ${total / best} is whole, and ${room(best)}. This is more than ${limit}, so they fit.`,
    `The next number that divides ${total} is ${next}. It gives ${room(next)}, which is less than ${limit}, so neighbours would overlap.`,
    `More planets leave even less room. So ${best} is the largest number of equally spaced planets.`,
  ];
}
type ShownTorque = ReturnType<typeof showTorque>;
function torqueSteps(s: ShownTorque): string[] {
  const { sun: zs, ring: zr } = s.train, n = (m: TorqueMember) => fig(s.n[m], 0), T = (m: TorqueMember, d = 2) => fig(s.T[m], d), out = s.output, tin = s.torque;
  const motion = s.held === 'ring' ? `The ring is held: arm speed = ${zs} × ${s.rpm} / (${zs} + ${zr}) = ${fig(s.n.arm, 1)} rev/min.` : `The sun is held: ring speed = (${zs} + ${zr}) × ${s.rpm} / ${zr} = ${fig(s.n.ring, 1)} rev/min.`;
  return [
    motion,
    `The ${s.held} does not turn, so its power is zero. Then the powers of the ${s.driven} and the ${out} add up to zero.`,
    `Power is torque times speed, and the unit rev/min cancels. Torque on the ${out}: −${tin} × ${s.rpm} / ${n(out)} = ${T(out)} N m.`,
    `The three torques add up to zero, because the train turns at a steady speed. Torque on the ${s.held}: −${tin} + ${fig(-s.T[out], 2)} = ${T(s.held)} N m.`,
    `Check: sun and ring torques are in the ratio of their teeth. ${T('sun')} × ${zr} / ${zs} = ${fig((Number(s.T.sun.toFixed(2)) * zr) / zs, 2)}, which agrees with the ring torque.`,
    `The train pushes back on the load. So the ${out} delivers ${fig(Math.abs(s.T[out]), 2)} N m to the load, ${way(-s.T[out])}, the way it turns.`,
  ];
}
const teethLine = (t: Train) => `Sun ${t.sun} teeth, planets ${t.planet} teeth, ring ${t.ring} teeth`;
const doubleLine = (t: Double) => [`Sun A ${t.a} teeth, in mesh with planet B, ${t.b} teeth`, `Planet C ${t.c} teeth, fixed to B on one pin, in mesh with sun D, ${t.d} teeth`];
const spoken = (name: string, rpm: number) => (rpm === 0 ? `${name} is held` : `${name} turns at ${Math.abs(rpm)} rev/min ${way(rpm)}`);
const LABEL: Record<string, string> = { sun: 'The sun', ring: 'The ring', arm: 'The arm', A: 'Sun A', D: 'Sun D' };
const givenOf = (given: readonly Cond<string>[]) => given.map((g) => (g.kind === 'speed' ? spoken(LABEL[g.member]!, g.rpm) : ''));
const torqueGiven = (s: ShownTorque) => [teethLine(s.train), spoken(LABEL[s.held]!, 0), spoken(LABEL[s.driven]!, s.rpm), `A torque of ${s.torque} N m anticlockwise acts on the ${s.driven} from outside`];

const w1 = show('W1'), p1 = show('P1'), w2 = show('W2'), p2 = show('P2'), w4 = showDouble('W4'), p4 = showDouble('P4'), w5 = showTorque('W5'), p5 = showTorque('P5');
const planetAdvice = (s: Shown, from: number): Advice => wrong('use row 3 for the planet: its entry in row 1 times x, plus y.', [-s.n.planet, SIGN], [s.row.planet * s.x, NO_Y], [s.row.planet * from, NO_ARM], [s.y - s.row.planet * s.x, 'the sign in row 1 is wrong. The planet has outside teeth and meshes with the sun, so it turns the opposite way when the arm is held.']);
const fitFields = (t: Train) => [num('ring', 'Teeth of the ring', '', t.ring, 0, EXACT), num('most', 'Largest number of equally spaced planets', '', bestCount(t), 0, EXACT)];

export const solved: readonly GearProblem[] = [
  { id: 'G06-W1', kind: 'worked', prompt: 'The ring of an epicyclic train is held and the sun is driven. Find the speeds of the arm and of the planets.', given: [teethLine(w1.t), ...givenOf(w1.given)], figure: 'parts',
    fields: [speed('arm', 'the arm', w1.n.arm), speed('planet', 'the planets', w1.n.planet)], methods: [{ name: 'Solution', steps: simpleSteps(w1) }], slip: '', explanation: '' },
  { id: 'G06-P1', kind: 'practice', prompt: 'Now the sun is held and the ring is driven. Find the speeds of the arm and of the planets.', given: [teethLine(p1.t), ...givenOf(p1.given)],
    fields: [speed('arm', 'the arm', p1.n.arm), speed('planet', 'the planets', p1.n.planet)],
    advice: { arm: wrong('write one equation for the sun and one for the ring from row 3, then subtract them.', [-p1.n.arm, SIGN], [(255 * p1.t.ring) / p1.t.sun, 'this uses only the tooth ratio of ring and sun. The arm moves, so the tooth ratio alone is not enough.'], [(255 * p1.t.sun) / p1.t.ring, 'this uses only the tooth ratio of sun and ring. The arm moves, so the tooth ratio alone is not enough.'], [(255 * p1.t.sun) / (p1.t.sun + p1.t.ring), 'the teeth of the sun are on top. The sun is at rest, so only the gear that you drive, the ring, stands on top.'], [(255 * p1.t.ring) / (p1.t.ring - p1.t.sun), RING_SIGN]), planet: planetAdvice(p1, 255) },
    methods: [{ name: 'Solution', steps: simpleSteps(p1) }], hint: 'The sun is held, so its entry in row 3 is zero. This tells you how x and y are related.', slip: '', explanation: 'With the sun held, the arm turns the same way as the ring and slower.' },
  { id: 'G06-W2', kind: 'worked', prompt: 'Sun and ring are both driven, in opposite directions. Find the speeds of the arm and of the planets.', given: [teethLine(w2.t), ...givenOf(w2.given)],
    fields: [speed('arm', 'the arm', w2.n.arm), speed('planet', 'the planets', w2.n.planet)], methods: [{ name: 'Solution', steps: simpleSteps(w2) }], slip: '', explanation: '' },
  { id: 'G06-P2', kind: 'practice', prompt: 'Sun and arm are both driven, in opposite directions. Find the speeds of the ring and of the planets.', given: [teethLine(p2.t), ...givenOf(p2.given)],
    fields: [speed('ring', 'the ring', p2.n.ring), speed('planet', 'the planets', p2.n.planet)],
    advice: { ring: wrong('y is the speed of the arm. Find x from the sun, then use row 3 for the ring.', [-p2.n.ring, SIGN], [p2.row.last * p2.x, NO_Y], [p2.row.last * -240, NO_ARM], [-p2.row.last * p2.x + p2.y, RING_SIGN], [p2.row.last * (-240 + 60) + 60, 'x is wrong. Row 3 for the sun says x + y, so subtract the arm speed from the sun speed.']), planet: planetAdvice(p2, -240) },
    methods: [{ name: 'Solution', steps: simpleSteps(p2) }], hint: 'The arm has 0 in row 1. So you know y at once.', slip: '', explanation: 'Two inputs together decide the speed of the third member.' },
  { id: 'G06-W3', kind: 'worked', prompt: 'A sun and its planets are given. All gears have one module and full-depth teeth. Find the ring that fits, and the largest number of equally spaced planets.', given: [`Sun ${FITS.W3.sun} teeth, planets ${FITS.W3.planet} teeth`],
    fields: fitFields(FITS.W3), methods: [{ name: 'Solution', steps: fitSteps(FITS.W3) }], slip: '', explanation: '' },
  { id: 'G06-P3', kind: 'practice', prompt: 'Find the ring that fits this sun and these planets, and the largest number of equally spaced planets. All gears have one module and full-depth teeth.', given: [`Sun ${FITS.P3.sun} teeth, planets ${FITS.P3.planet} teeth`],
    fields: fitFields(FITS.P3), advice: { ring: ringAdvice(FITS.P3), most: wrong('test each number with both rules: whole division first, then the room between neighbours.', [6, 'this number passes the division rule, but neighbours would overlap. Test the second rule too.'], [4, 'sun teeth plus ring teeth, divided by this number, is not a whole number.'], [3, 'this number works, but a larger one works too.']) },
    methods: [{ name: 'Solution', steps: fitSteps(FITS.P3) }], hint: 'There are two separate rules. One is about whole division, the other about room.', slip: '', explanation: 'Six planets could be put in mesh, but they would overlap. Five pass both rules.' },
  { id: 'G06-W4', kind: 'worked', prompt: 'This train has two suns and a double planet. Sun A is held and the arm is driven. Find the speeds of sun D and of the planets.', given: [...doubleLine(w4.t), ...givenOf(w4.given)], figure: 'double',
    fields: [num('e', 'Row 1 entry of sun D, with its sign', '', w4.e, 4, FINE), speed('n', 'sun D', w4.n.D), speed('planet', 'the planets', w4.n.planets)], methods: [{ name: 'Solution', steps: doubleSteps(w4) }], slip: '', explanation: '' },
  { id: 'G06-P4', kind: 'practice', prompt: 'In this train sun D is held and the arm is driven. Find the row 1 entry of sun D and the speeds of sun A and of the planets.', given: [...doubleLine(p4.t), ...givenOf(p4.given)],
    fields: [num('e', 'Row 1 entry of sun D, with its sign', '', p4.e, 4, FINE), speed('n', 'sun A', p4.n.A), speed('planet', 'the planets', p4.n.planets)],
    advice: { e: valueAdvice(p4), n: wrong('sun D is held, so its entry in row 3 is zero. Find x from it. Sun A then has x + y.', [-p4.n.A, SIGN], [p4.x, 'this is x only. Sun A has 1 in row 1, so its speed is x + y.'], [-p4.x, 'this is the size of x only. Sun A has 1 in row 1, so its speed is x + y.'], [p4.y - p4.e * p4.y, 'here x was set to minus y. That is right when sun A is held, but here sun D is held.']),
      planet: wrong('use row 3: the entry of the planets in row 1 times x, plus y.', [-p4.n.planets, SIGN], [p4.row.planet * p4.x, NO_Y], [p4.y - p4.row.planet * p4.x, 'the sign in row 1 is wrong. Planet B turns the opposite way to sun A when the arm is held.']) },
    methods: [{ name: 'Solution', steps: doubleSteps(p4) }], hint: 'Row 3 for sun D must be zero. Its row 1 entry is not 1, so x is not simply minus y.', slip: '', explanation: `Seen from the arm, sun A turns backwards at ${fig(-p4.x, 0)} rev/min. The arm adds ${fig(p4.y, 0)}, so ${fig(p4.n.A, 0)} is left.` },
  { id: 'G06-W5', kind: 'worked', prompt: 'Draft part. An ideal train has no friction and turns at a steady speed. Find the torque on the arm and the torque that holds the ring.', given: torqueGiven(w5), figure: 'torque',
    fields: [torque('out', 'arm', w5.T.arm, 2), torque('hold', 'ring', w5.T.ring, 2)], methods: [{ name: 'Solution', steps: torqueSteps(w5) }], slip: '', explanation: '' },
  { id: 'G06-P5', kind: 'practice', prompt: 'Draft part. The same kind of ideal train is driven at the arm. Find the speed of the ring, the torque on the ring and the torque that holds the sun.', given: torqueGiven(p5),
    fields: [speed('n', 'the ring', p5.n.ring), torque('out', 'ring', p5.T.ring, 2), torque('hold', 'sun', p5.T.sun, 2)],
    advice: { n: wrong('use the table, or the one-line equation with zero for the sun.', [-p5.n.ring, SIGN], [(100 * p5.train.ring) / (p5.train.sun + p5.train.ring), 'the ratio is upside down. With the sun held, the ring turns faster than the arm.'], [(100 * p5.train.ring) / p5.train.sun, 'this uses only the tooth ratio of ring and sun. The arm moves, so the tooth ratio alone is not enough.']),
      out: wrong('the powers of the arm and the ring add up to zero.', [-p5.T.ring, 'the size is right but the sign is not. The ring is the output, so the torque from outside acts against its turning.'], [-40, 'the torque was passed on unchanged. The ring turns faster than the arm, so its torque is smaller.'], [-56, 'the ratio of the speeds is upside down. A faster output has a smaller torque.']),
      hold: wrong('the three torques add up to zero.', [-p5.T.sun, SIGN], [-40 + p5.T.ring, 'the sizes were added. The torques on arm and ring have opposite signs.'], [p5.T.ring, 'this is the torque on the ring. The sun takes the rest.'], [(p5.T.ring * p5.train.ring) / p5.train.sun, 'the tooth ratio is upside down. The sun is the smaller gear, so its torque is smaller than that of the ring.']) },
    methods: [{ name: 'Solution', steps: torqueSteps(p5) }], hint: 'The held sun does not turn, so it has no power. But it does have a torque.', slip: '', explanation: 'The ring turns faster than the arm, so it carries a smaller torque. The support of the sun carries the difference.' },
];
function ringAdvice(t: Train): Advice {
  return wrong('the ring reaches from the centre across the sun radius and a whole planet.', [t.sun + t.planet, 'the planet was counted once. A whole planet lies between sun and ring, so its radius counts twice.'], [2 * (t.sun + t.planet), 'the sun was counted twice. Only the planet diameter is added to the sun radius.'], [2 * t.planet - t.sun, 'the sun was subtracted. The ring lies outside the sun and the planet, so add.']);
}
function valueAdvice(s: ShownDouble): Advice {
  return wrong('divide A by B and C by D, then multiply. Count the two outside meshes for the sign.', [-s.e, 'the size is right but the sign is not. Two outside meshes reverse the direction twice.'], [1 / s.e, 'the ratio is upside down. In each mesh the teeth of the driver go on top, starting from sun A.'], [s.t.a / s.t.d, 'B and C were treated as one gear. They have different teeth, so they do not cancel.']);
}

const t1 = show('T1'), t2 = FITS.T2, t4 = show('T4'), t5 = showDouble('T5'), t6 = show('T6'), t7 = showTorque('T7'), t8 = showTorque('T8');
const RESULTS = ['Slower, the same way', 'Faster, the same way', 'The opposite way'] as const, STATES = ['It can be solved', 'A condition is missing', 'The conditions contradict each other'] as const;
export const items: readonly GearProblem[] = [
  { id: 'G06-T1', kind: 'item', lo: 'LO1', prompt: 'Find the speeds of the arm and of the planets.', given: [teethLine(t1.t), ...givenOf(t1.given)],
    fields: [speed('arm', 'the arm', t1.n.arm), speed('planet', 'the planets', t1.n.planet)],
    advice: { arm: wrong('fill the table with the arm held first. Then use both conditions to find x and y.', [-t1.n.arm, SIGN], [(660 * t1.t.sun) / t1.t.ring, 'this uses only the tooth ratio of sun and ring. The arm moves, so the tooth ratio alone is not enough.'], [(660 * t1.t.ring) / (t1.t.sun + t1.t.ring), 'the teeth of the ring are on top. The ring is at rest, so only the gear that you drive, the sun, stands on top.'], [(660 * t1.t.sun) / (t1.t.sun - t1.t.ring), RING_SIGN]), planet: planetAdvice(t1, 660) }, slip: '', explanation: 'The arm turns slower than the sun and the same way. The planets roll on the ring and turn the opposite way.' },
  { id: 'G06-T2', kind: 'item', lo: 'LO1', prompt: `A sun has ${t2.sun} teeth and each planet has ${t2.planet} teeth. All gears have one module and full-depth teeth. Find the ring that fits. Then choose how many equally spaced planets can be used.`,
    fields: [num('ring', 'Teeth of the ring', '', t2.ring, 0, EXACT), choice('count', 'Which number of planets can be used?', ['4', '5', '6'], 0)],
    advice: { ring: ringAdvice(t2), count: ['', 'sun teeth plus ring teeth, divided by 5, is not a whole number. So five planets at equal steps would not all go into mesh.', 'the division gives a whole number. But neighbours would overlap, because these planets are large.'] }, slip: '', explanation: 'Four planets pass both rules: whole division, and room between neighbours.' },
  { id: 'G06-T3', kind: 'item', lo: 'LO2', prompt: 'A simple train has a sun, planets and a ring. For each case, say how the output turns compared with the member that you drive.',
    fields: [choice('ring', 'Ring held, arm driven. The sun turns', RESULTS, 1), choice('sun', 'Sun held, ring driven. The arm turns', RESULTS, 0), choice('arm', 'Arm held, sun driven. The ring turns', RESULTS, 2)],
    advice: { ring: ['this is the case turned round, with the sun driven. When the arm drives, the change is the other way.', '', 'the direction reverses only when the arm is held.'], sun: ['', 'with a gear held, the arm is always the slower one. Here the arm is the output.', 'the direction reverses only when the arm is held.'], arm: ['the size is right, but look at the direction. With the arm held the planet is an idler with one outside and one inside mesh.', 'the ring has more teeth than the sun, so it is not faster. Look at the direction too.', ''] }, slip: '', explanation: 'Hold the arm to reverse. Hold the sun or the ring to keep the direction, and then the arm is the slower one.' },
  { id: 'G06-T4', kind: 'item', lo: 'LO2', prompt: `A train has a sun with ${t4.t.sun} teeth, planets with ${t4.t.planet} and a ring with ${t4.t.ring}. The output must turn the opposite way to the input, and slower.`,
    fields: [choice('how', 'What do you do?', ['Hold the ring, drive the sun', 'Hold the sun, drive the ring', 'Hold the arm, drive the sun', 'Hold the arm, drive the ring'], 2), num('ratio', 'Output speed over input speed, with its sign', '', t4.n.ring / t4.n.sun, 4, FINE)],
    advice: { how: ['this makes the output slower, but it turns the same way as the input.', 'this makes the output slower, but it turns the same way as the input.', '', 'this reverses the direction. But the sun has fewer teeth than the ring, so it turns faster.'],
      ratio: wrong('with the arm held this is an ordinary train, so the planet teeth cancel.', [-t4.n.ring / t4.n.sun, 'the size is right but the sign is not. The output must turn the opposite way.'], [t4.n.sun / t4.n.ring, 'the ratio is upside down. The output is slower, so the size must be less than one.'], [t4.t.sun / (t4.t.sun + t4.t.ring), 'this is the value with the ring held. Then the output turns the same way as the input.']) }, slip: '', explanation: 'With sun, planets and ring, only a held arm reverses the direction. The gear with more teeth turns slower.' },
  { id: 'G06-T5', kind: 'item', lo: 'LO3', prompt: 'A train has two suns and a double planet. Find the row 1 entry of sun D and the speed of sun D.', given: [...doubleLine(t5.t), ...givenOf(t5.given)],
    fields: [num('e', 'Row 1 entry of sun D, with its sign', '', t5.e, 4, FINE), speed('n', 'sun D', t5.n.D)],
    advice: { e: valueAdvice(t5), n: wrong('sun A is held, so x is minus y. Then use row 3 for sun D.', [-t5.n.D, SIGN], [t5.e * t5.x, NO_Y], [t5.e * t5.y, 'the row 1 entry was multiplied by the arm speed. Multiply it by x, then add y.'], [t5.y / t5.e, 'the arm speed was divided by the row 1 entry. Go through row 3: times x, plus y.']) }, slip: '', explanation: `Seen from the arm, sun D turns backwards at ${fig(-t5.e * t5.x, 0)} rev/min. The arm adds ${fig(t5.y, 0)}, so ${fig(t5.n.D, 0)} is left.` },
  { id: 'G06-T6', kind: 'item', lo: 'LO3', prompt: `A train has a sun with ${t6.t.sun} teeth, planets with ${t6.t.planet} and a ring with ${t6.t.ring}. Judge three sets of conditions. All speeds are anticlockwise.`,
    fields: [choice('lock', 'Sun and ring are locked together. Nothing else is given.', STATES, 1), choice('three', 'The ring is held, the sun turns at 325 rev/min and the arm turns at 90 rev/min.', STATES, 2), choice('drive', 'Sun and ring are locked together. The arm turns at 120 rev/min.', STATES, 0)],
    advice: { lock: ['the lock says that all members turn alike. It does not say how fast.', '', 'nothing here contradicts anything. The train can turn as one piece at any speed.'], three: ['two of these three conditions already fix the arm. Work out its speed and compare.', 'there are enough conditions, even one too many. Check whether they agree.', ''], drive: ['', 'the lock is one condition and the speed of the arm is the second.', 'the two agree. Everything can turn at the speed of the arm.'] }, slip: '', explanation: `Two independent conditions fix the train. In the second set, the held ring and the sun already make the arm turn at ${fig(t6.n.arm, 0)} rev/min, not 90.` },
  { id: 'G06-T7', kind: 'item', lo: 'LO4', prompt: 'Draft part. Find the torque on the arm and the torque that holds the ring. The train is ideal and its speed is steady.', given: torqueGiven(t7),
    fields: [torque('out', 'arm', t7.T.arm), torque('hold', 'ring', t7.T.ring)],
    advice: { out: wrong('find the arm speed first. Then the powers of sun and arm add up to zero.', [-t7.T.arm, 'the size is right but the sign is not. The arm is the output, so the torque from outside acts against its turning.'], [-20, 'the torque was passed on unchanged. The arm turns slower than the sun, so its torque is larger.'], [-5, 'the ratio of the speeds is upside down. A slower output has a larger torque.'], [-t7.T.ring, 'this uses only the tooth ratio of sun and ring. That is the size of the ring torque.']),
      hold: wrong('the three torques add up to zero.', [-t7.T.ring, SIGN], [-t7.T.arm + 20, 'the sizes were added. The torques on sun and arm have opposite signs.'], [-t7.T.arm, 'this is the size of the torque on the arm. The sun already supplies a part of it.'], [(t7.torque * t7.train.sun) / t7.train.ring, 'the tooth ratio is upside down. The ring has more teeth than the sun, so its torque is larger.'], [0, 'the held ring has no power, because it does not turn. But its support does push on it.']) }, slip: '', explanation: 'The arm turns four times slower than the sun, so its torque is four times larger. The ring support supplies the rest.' },
  { id: 'G06-T8', kind: 'item', lo: 'LO4', prompt: 'Draft part. Find the torque on the arm, the size of the torque that holds the sun, and its direction. The train is ideal and its speed is steady.', given: torqueGiven(t8),
    fields: [torque('out', 'arm', t8.T.arm), num('hold', 'Size of the torque on the sun, without a sign', 'N m', Math.abs(t8.T.sun), 1, FINE), choice('way', 'The support pushes the sun', ['clockwise', 'anticlockwise'], t8.T.sun > 0 ? 1 : 0)],
    advice: { out: wrong('find the arm speed first. Then the powers of ring and arm add up to zero.', [-t8.T.arm, 'the size is right but the sign is not. The arm is the output, so the torque from outside acts against its turning.'], [-45, 'the torque was passed on unchanged. The arm turns slower than the ring, so its torque is larger.'], [(-45 * t8.n.arm) / 220, 'the ratio of the speeds is upside down. A slower output has a larger torque.']),
      hold: wrong('the three torques add up to zero.', [-Math.abs(t8.T.sun), 'this box is for the size only. Give the direction in the next answer.'], [45 - t8.T.arm, 'the sizes were added. The torques on ring and arm have opposite signs.'], [(45 * t8.train.ring) / t8.train.sun, 'the tooth ratio is upside down. The sun is the smaller gear, so its torque is smaller than that of the ring.']),
      way: ['a torque on the sun and a torque on the ring always have the same sign. The arm has the opposite one.', ''] }, slip: '', explanation: 'Sun and ring torques act the same way, and the arm torque balances both.' },
];
export const ASSESSMENT_NOTE = 'Anticlockwise is positive. All speeds are measured against the fixed frame. The torque questions belong to a draft part of the topic. Draft questions, faculty review pending.';
