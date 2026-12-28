// F01 written problems: three worked examples, four practice problems and six assessment questions, two for each objective.
// Every answer a learner is marked against comes from model.ts through view.ts. Some working lines of the solutions and some values of
// the common slips are arithmetic written here, on model values and given data (SSOT 5.5-F38). tests/content.test.ts compares each
// number with draft/fixtures.json, which the independent reference wrote without the model. All cases are newly authored; the wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { DEG, FAMILIES, LAB_LINK, dataOf, effortsOf, familyOf, fig, force, upOrDown, two, valueOf } from './view';
import type { Case } from './view';

/** A problem with its two hints kept apart, for a page that can show one at a time. `hint` holds both. */
export type F01Problem = GearProblem & { readonly hints?: readonly [string, string] };

// Answer margins: a number is accepted within a fixed part plus a part of the unrounded value.
export type Quantity = 'force' | 'rate' | 'angle' | 'coefficient';
export const MARGINS: Readonly<Record<Quantity, { readonly fixed: number; readonly part: number }>> = {
  force: { fixed: 0.05, part: 0.01 }, rate: { fixed: 0.005, part: 0.01 }, angle: { fixed: 0.05, part: 0.002 }, coefficient: { fixed: 0.0005, part: 0.005 },
};
/** The two close forces of the third practice problem, and the small push down the ramp of the second worked example. */
export const CLOSE_FORCES = { fixed: 0.05, part: 0.003 } as const;
export const SMALL_PUSH = { fixed: 0.2, part: 0.01 } as const;
const margin = (value: number, m: { readonly fixed: number; readonly part: number }): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });

const newtonField = (id: string, label: string, value: number, m: { readonly fixed: number; readonly part: number } = MARGINS.force) => num(id, label, 'N', value, 1, margin(value, m));
const rateField = (id: string, label: string, unit: 'm/s' | 'm/s²', value: number) => num(id, label, unit, value, 2, margin(value, MARGINS.rate));
const angleField = (id: string, label: string, value: number, decimals: number) => num(id, label, '°', value, decimals, margin(value, MARGINS.angle));

const STATES = [...FAMILIES];
const WAYS = ['up the slope', 'down the slope'] as const;
const stateField = (id: string, label: string, c: Case) => choice(id, label, STATES, STATES.indexOf(familyOf(dataOf(c).state)));
const wayField = (id: string, label: string, signed: number) => choice(id, label, WAYS, WAYS.indexOf(upOrDown(signed)));

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const size = (x: number): number => Math.abs(x);
const N1 = (x: number): string => force(size(x));
const fixed = (x: number, decimals: number): string => fig(size(x), decimals);
const deg = (x_rad: number, decimals: number): string => fig(x_rad / DEG, decimals);
const g = 9.81;

// The cases. Slopes in degrees, forces in newtons.

/** The slope at which the box of the board test starts to slide, and the coefficient at rest that the model reads from it. */
export const BOARD_SLIDE_DEG = 25;
const MU_BOARD = effortsOf({ slopeDeg: BOARD_SLIDE_DEG }).steepestSlopeCoefficient;

/** Every case of the problems, so that a test can check each of them. */
export const CASES = {
  P001: { slopeDeg: 20 },
  P002: { slopeDeg: 12, massKg: 60, muStatic: 0.25, muKinetic: 0.25, ropeDeg: 25 },
  P003: { slopeDeg: 15, massKg: 8, muStatic: MU_BOARD, muKinetic: MU_BOARD },
  P004: { slopeDeg: 35, massKg: 25, muStatic: 0.4, muKinetic: 0.4 },
  P005: { slopeDeg: 10, massKg: 15, muStatic: 0.35, muKinetic: 0.3, runLengthM: 1.5 },
  P006: { slopeDeg: 10, massKg: 35, muStatic: 0.15, muKinetic: 0.15, ropeDeg: 30 },
  P007: { slopeDeg: 30, massKg: 2.5, muStatic: 0.62, muKinetic: 0.62 },
  P101: { slopeDeg: 25, massKg: 30, muStatic: 0.55, muKinetic: 0.45, pushN: 50 },
  P101b: { slopeDeg: 0, massKg: 20, muStatic: 0.5, muKinetic: 0.45, pushN: 98.1 },
  P102: { slopeDeg: 8, massKg: 12, muStatic: 0.4, muKinetic: 0.32, pushN: 80, ropeDeg: 30 },
  P103: { slopeDeg: 30, massKg: 50, muStatic: 0.2, muKinetic: 0.2 },
  P104: { slopeDeg: 25, massKg: 20, muStatic: 0.3, muKinetic: 0.3 },
  P105: { slopeDeg: 15, massKg: 45, muStatic: 0.36, muKinetic: 0.36 },
  P106: { slopeDeg: 26, massKg: 1, muStatic: 0.45, muKinetic: 0.45 },
} as const satisfies Readonly<Record<string, Case>>;
/** Forces along the ramp that hold and start a block, and the same for a horizontal push. */
function efforts(c: Case) {
  const along = effortsOf({ ...c, ropeDeg: 0, pushN: 0 }), atRope = effortsOf({ ...c, pushN: 0 });
  return {
    weight: along.weightN, phi: along.frictionAngleRad,
    holdAlong: valueOf(along.effortLimitDownN), upAlong: valueOf(along.effortStartUpN),
    holdHor: valueOf(along.horizontalLimitDownN), upHor: valueOf(along.horizontalStartUpN),
    least: valueOf(along.leastEffortStartUpN), leastAngle: valueOf(along.leastEffortAngleRad),
    upRope: () => valueOf(atRope.effortStartUpN), normalRope: () => valueOf(atRope.normalAtStartUpN),
  };
}
/** W tan(α) and μs W: what the two common wrong formulas for a horizontal push are made of. */
const tanParts = (c: Case) => ({
  weightTan: valueOf(effortsOf({ ...c, muStatic: 0, muKinetic: 0, pushN: 0, ropeDeg: 0 }).horizontalStartUpN),
  muWeight: valueOf(effortsOf({ ...c, slopeDeg: 0, pushN: 0, ropeDeg: 0 }).effortStartUpN),
});
/** The same case with no push and no rope. */
const unpushed = (c: Case): Case => ({ ...c, pushN: 0, ropeDeg: 0 });
const pushed = (c: Case, pushN: number): Case => ({ ...c, pushN, ropeDeg: 0 });

// Worked example 1
const c1 = CASES.P001, free1 = dataOf(c1), e1 = efforts(c1);
const a1 = size(free1.accelerationMPerS2!), v1 = size(free1.speedAtRunEndMPerS!);
const need1 = size(free1.frictionNeededN!), lim1 = free1.frictionLimitN!, slideF1 = size(free1.frictionN!);

// Worked example 2
const c2 = CASES.P002, held2 = dataOf(unpushed(c2)), e2 = efforts(c2);
const frope2 = e2.upRope(), nrope2 = e2.normalRope(), down2 = size(e2.holdAlong);

// Worked example 3
const c3 = CASES.P003, board = dataOf(c3), double3 = dataOf({ ...c3, massKg: 2 * c3.massKg });
const mu3 = c3.muStatic;

// Practice
const c4 = CASES.P004, e4 = efforts(c4), t4 = tanParts(c4), free4 = dataOf(c4);
const c5 = CASES.P005, light = dataOf(pushed(c5, 20)), hard = dataOf(pushed(c5, 90)), free5 = dataOf(pushed(c5, 0)), against = dataOf(pushed(c5, -20));
const accel5 = (patch: Partial<Case>) => size(dataOf({ ...pushed(c5, 90), ...patch }).accelerationMPerS2!);
const a5 = accel5({}), smooth5 = accel5({ muStatic: 0, muKinetic: 0 });
const e5 = efforts(c5);
/** The net force with 90 N, taken from the two values as the line above it prints them, so that the printed subtraction repeats. */
const printed3 = (x: number): number => Number(fixed(x, 3));
const net5 = fixed(90 - printed3(free5.frictionNeededN!) - printed3(hard.frictionN!), 3);
const c6 = CASES.P006, e6 = efforts(c6), rope6 = e6.upRope(), norope6 = dataOf(unpushed(c6));
const c7 = CASES.P007, block = dataOf(c7), e7 = efforts(c7), flat7 = effortsOf({ ...c7, slopeDeg: 0 });

export const PROBLEM_FIGURES: Readonly<Record<string, { readonly title: string; readonly alt: string; readonly labels: readonly string[] }>> = {
  p001: {
    title: 'The crate of this problem',
    alt: `The 40 kg crate drawn alone on a ${c1.slopeDeg}° ramp. Its weight acts straight down and the ramp pushes at right angles to its surface. Friction acts along the ramp in a direction still to be found. A push of unknown size may act along the ramp. The coefficients are 0.30 at rest and 0.25 while sliding.`,
    labels: ['40 kg', 'W', 'N', 'friction: which way?', 'F = ?', `${c1.slopeDeg}°`, 'μs = 0.30, μk = 0.25'],
  },
  p002: {
    title: 'The box and its rope',
    alt: `The ${c2.massKg} kg box drawn alone on a ${c2.slopeDeg}° ramp with a rope at ${c2.ropeDeg}° above the ramp. Its weight acts straight down and the ramp pushes at right angles to its surface. Friction acts along the ramp. The pull, the normal force and the friction are unknown. The coefficient is ${fixed(c2.muStatic, 2)}.`,
    labels: [`${c2.massKg} kg`, 'W', 'N = ?', 'friction = ?', 'F = ?', `${c2.slopeDeg}°`, `${c2.ropeDeg}°`, `μ = ${fixed(c2.muStatic, 2)}`],
  },
  p003: {
    title: 'The board test',
    alt: `A board raised at one end with a box on it, drawn twice: at ${BOARD_SLIDE_DEG}°, where the box starts to slide, and at ${c3.slopeDeg}°, where an ${c3.massKg} kg box lies and the friction on it is unknown.`,
    labels: ['starts to slide here', `${c3.massKg} kg`, 'friction = ?', `${BOARD_SLIDE_DEG}°`, `${c3.slopeDeg}°`],
  },
};

const worked: readonly F01Problem[] = [
  {
    id: 'F01-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    prompt: `A crate of 40 kg rests on a loading ramp at ${c1.slopeDeg}°. Between crate and ramp μs = 0.30 and μk = 0.25. (a) Will it stay with no push? (b) If not, what is its acceleration, and how fast is it moving after it has slid 2 m? (c) What push along the ramp just holds it? (d) What push along the ramp starts it up?`,
    given: ['m = 40 kg, g = 9.81 m/s²', `α = ${c1.slopeDeg}°`, 'μs = 0.30, μk = 0.25', 'push along the ramp, θ = 0'],
    fields: [
      stateField('state', 'With no push, the crate is', c1), rateField('a', 'Acceleration (size)', 'm/s²', a1), wayField('adir', 'The acceleration points', free1.accelerationMPerS2!),
      rateField('v', 'Speed after 2 m', 'm/s', v1), newtonField('Fhold', 'Push along the ramp that just holds it', e1.holdAlong), newtonField('Fup', 'Push along the ramp that starts it up', e1.upAlong),
    ],
    methods: [{ name: 'Solution', steps: [
      `Weight: W = m g = 40 × ${g} = ${N1(e1.weight)} N. Draw the crate alone: W down, N away from the ramp, friction along it.`,
      `Across the ramp, with no push: N = W cos α = ${N1(e1.weight)} × cos ${c1.slopeDeg}° = ${N1(free1.normalForceN!)} N.`,
      `With no push the crate would slip down, so friction must act ${upOrDown(free1.frictionN!)}. Needed: W sin α = ${N1(need1)} N.`,
      `Most available: μs N = 0.30 × ${N1(free1.normalForceN!)} = ${N1(lim1)} N. The need, ${N1(need1)} N, is more: it slides down.`,
      `Sliding friction: μk N = 0.25 × ${N1(free1.normalForceN!)} = ${N1(slideF1)} N, up the slope, against the sliding.`,
      `Net force down the slope: ${N1(need1)} − ${N1(slideF1)} = ${N1(need1 - slideF1)} N. So a = ${N1(need1 - slideF1)} / 40 = ${two(a1)} m/s² down the slope.`,
      `From rest over 2 m: v = √(2 a s) = √(2 × ${fixed(a1, 3)} × 2) = ${two(v1)} m/s down the slope, reached after ${two(free1.timeToRunEndS!)} s.`,
      `Just holding with a push P up the ramp: the crate is about to slip down, so friction is at its limit and acts up. P + ${N1(lim1)} = ${N1(need1)}, so P = ${N1(e1.holdAlong)} N.`,
      `Starting it up: the crate is about to move up, so friction is at its limit and acts down. P = ${N1(need1)} + ${N1(lim1)} = ${N1(e1.upAlong)} N.`,
      `Check with the friction angle: W sin(α + φs) / cos φs = ${N1(e1.weight)} × sin ${fixed(c1.slopeDeg + e1.phi / DEG, 2)}° / cos ${deg(e1.phi, 2)}° = ${N1(e1.upAlong)} N.`,
      `Meaning: every push between ${N1(e1.holdAlong)} N and ${N1(e1.upAlong)} N holds the crate. Below ${N1(need1)} N friction acts up the slope; above it, down the slope.`,
    ] }],
  },
  {
    id: 'F01-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    prompt: `A box of ${c2.massKg} kg is on a ramp at ${c2.slopeDeg}°. Between box and ramp μ = ${fixed(c2.muStatic, 2)}, at rest and sliding. (a) Does it stay by itself? (b) A rope pulls it at ${c2.ropeDeg}° above the ramp. What pull starts it up, and what is the normal force then? (c) Compare a pull along the ramp and a horizontal push. (d) What is the least pull, and in which direction? (e) What push along the ramp starts it down?`,
    given: [`m = ${c2.massKg} kg, g = ${g} m/s²`, `α = ${c2.slopeDeg}°`, `μs = μk = ${fixed(c2.muStatic, 2)}`, `rope at θ = ${c2.ropeDeg}° above the ramp`],
    fields: [
      stateField('state', 'With no rope, the box is', unpushed(c2)), newtonField('Frope', `Rope pull at ${c2.ropeDeg}° that starts it up`, frope2), newtonField('Nrope', 'Normal force with that pull', nrope2),
      newtonField('Falong', 'Pull along the ramp that starts it up', e2.upAlong), newtonField('Fhor', 'Horizontal push that starts it up', e2.upHor), newtonField('Fmin', 'Least pull that starts it up', e2.least),
      angleField('thmin', 'Its angle above the ramp', e2.leastAngle / DEG, 2), newtonField('Fdown', 'Push down the ramp that starts it down', down2, SMALL_PUSH),
    ],
    methods: [{ name: 'Solution', steps: [
      `W = ${c2.massKg} × ${g} = ${N1(e2.weight)} N. Friction angle: φ = tan⁻¹ ${fixed(c2.muStatic, 2)} = ${deg(e2.phi, 2)}°.`,
      `${c2.slopeDeg}° is less than ${deg(e2.phi, 2)}°, so the box is held: it stays by itself. Friction is W sin ${c2.slopeDeg}° = ${N1(held2.frictionN!)} N up the slope, of a possible ${N1(held2.frictionLimitN!)} N.`,
      `Rope at θ = ${c2.ropeDeg}°, about to move up: friction μN acts down the slope.`,
      'Across the ramp: N = W cos α − F sin θ. Along it: F cos θ = W sin α + μ (W cos α − F sin θ).',
      `So F = W (sin α + μ cos α) / (cos θ + μ sin θ). With μ = tan φ this is F = W sin(α + φ) / cos(θ − φ) = ${N1(e2.weight)} × ${fixed(Math.sin(c2.slopeDeg * DEG + e2.phi), 5)} / ${fixed(Math.cos(c2.ropeDeg * DEG - e2.phi), 5)} = ${N1(frope2)} N.`,
      `Then N = ${N1(held2.normalForceN!)} − ${N1(frope2)} × sin ${c2.ropeDeg}° = ${N1(held2.normalForceN!)} − ${N1(frope2 * Math.sin(c2.ropeDeg * DEG))} = ${N1(nrope2)} N. The rope carries part of the weight, so friction is smaller.`,
      `Along the ramp (θ = 0): F = W sin(α + φ) / cos φ = ${N1(e2.upAlong)} N.`,
      `Horizontal push (θ = −α = −${c2.slopeDeg}°): F = W tan(α + φ) = ${N1(e2.weight)} × tan ${fixed(c2.slopeDeg + e2.phi / DEG, 3)}° = ${N1(e2.upHor)} N, the largest, because it presses the box onto the ramp.`,
      `Least pull: with θ = φ, cos(θ − φ) = 1, so F = W sin(α + φ) = ${N1(e2.least)} N, at ${deg(e2.leastAngle, 2)}° above the ramp.`,
      `Starting it down: the formula F_d = W sin(α − φ) / cos φ comes out negative, ${fig(e2.holdAlong, 1)} N. The minus sign means the push must be the other way: ${N1(down2)} N down the ramp starts it down.`,
      `Meaning: the rope at ${c2.ropeDeg}° is close to the best angle of ${deg(e2.leastAngle, 2)}°, so it needs only ${N1(frope2 - e2.least)} N more than the least pull. The horizontal push needs about ${fixed(e2.upHor - e2.least, 0)} N more than the least pull.`,
    ] }],
  },
  {
    id: 'F01-P003', kind: 'worked', figure: 'p003', slip: '', explanation: '',
    prompt: `A box is put on a board, and one end of the board is raised slowly. The box starts to slide when the board reaches ${BOARD_SLIDE_DEG}°. (a) Find μs between box and board. (b) An ${c3.massKg} kg box of the same kind lies on the same board at ${c3.slopeDeg}°. What friction acts on it, and what is the most the board could give? (c) Would a ${2 * c3.massKg} kg box start to slide at a different angle?`,
    given: [`slope at which sliding starts: ${BOARD_SLIDE_DEG}°`, `second case: m = ${c3.massKg} kg on ${c3.slopeDeg}°, g = ${g} m/s²`, 'no push'],
    fields: [
      num('mu', 'Coefficient at rest μs, to three decimals', '', mu3, 3, margin(mu3, MARGINS.coefficient)),
      newtonField('Ff', `Friction on the ${c3.massKg} kg box at ${c3.slopeDeg}°`, size(board.frictionN!)), newtonField('lim', 'Most friction the board could give', board.frictionLimitN!),
      choice('heavier', `The ${2 * c3.massKg} kg box starts to slide`, ['at a gentler slope', 'at a steeper slope', `at ${BOARD_SLIDE_DEG}°, the same angle`], 2),
    ],
    methods: [{ name: 'Solution', steps: [
      `At ${BOARD_SLIDE_DEG}° the box is about to slip down with no push. So friction is at its limit: μs N = W sin α, while N = W cos α.`,
      `Divide: μs = tan ${BOARD_SLIDE_DEG}° = ${fixed(mu3, 3)}. The friction angle of this pair is ${deg(board.frictionAngleRad, 0)}°.`,
      `At ${c3.slopeDeg}°: W = ${c3.massKg} × ${g} = ${fixed(board.weightN, 2)} N, and N = W cos ${c3.slopeDeg}° = ${N1(board.normalForceN!)} N.`,
      `Friction needed: W sin ${c3.slopeDeg}° = ${N1(board.frictionNeededN!)} N, up the slope.`,
      `Most available: μs N = ${fixed(mu3, 3)} × ${N1(board.normalForceN!)} = ${N1(board.frictionLimitN!)} N.`,
      `The need is less than the limit: the box is held, and friction is ${N1(board.frictionN!)} N up the slope, not ${N1(board.frictionLimitN!)} N. It uses ${fixed(board.frictionN!, 2)} / ${fixed(board.frictionLimitN!, 2)}, about ${fixed((100 * board.frictionN!) / board.frictionLimitN!, 0)} %, of the limit.`,
      `In tan α = μs the weight does not appear. The ${2 * c3.massKg} kg box also starts at ${BOARD_SLIDE_DEG}°.`,
      `Check at ${c3.slopeDeg}°: for ${2 * c3.massKg} kg, friction is ${N1(double3.frictionN!)} N and the limit ${N1(double3.frictionLimitN!)} N. Both double, so their ratio is the same.`,
      `Meaning: at ${c3.slopeDeg}° the board's total push on the box leans ${deg(board.reactionTiltRad!, 0)}° from the normal, less than the friction angle of ${deg(board.frictionAngleRad, 0)}°.`,
    ] }],
  },
];

const practice = (p: Omit<F01Problem, 'kind' | 'slip' | 'hint'> & { readonly hints: readonly [string, string] }): F01Problem =>
  ({ ...p, kind: 'practice', slip: '', hint: p.hints.join(' ') });

const practices: readonly F01Problem[] = [
  practice({
    id: 'F01-P004',
    prompt: `A box of ${c4.massKg} kg (W = ${fixed(e4.weight, 2)} N) sits on a plane at ${c4.slopeDeg}°, with μs = ${fixed(c4.muStatic, 2)}. Find the push along the plane that just holds it and the push along the plane that starts it up. Then find the same two for a horizontal push.`,
    given: [`m = ${c4.massKg} kg, W = ${fixed(e4.weight, 2)} N`, `α = ${c4.slopeDeg}°`, `μs = ${fixed(c4.muStatic, 2)}`],
    fields: [
      newtonField('holdAlong', 'Push along the plane that just holds it', e4.holdAlong), newtonField('upAlong', 'Push along the plane that starts it up', e4.upAlong),
      newtonField('holdHor', 'Horizontal push that just holds it', e4.holdHor), newtonField('upHor', 'Horizontal push that starts it up', e4.upHor),
    ],
    hints: [`Is ${c4.slopeDeg}° steeper than the friction angle? Find φ = tan⁻¹ μs first.`, 'Along the plane: W sin α − μs W cos α holds it and W sin α + μs W cos α starts it up. Horizontal: W tan(α − φ) and W tan(α + φ).'],
    advice: {
      holdAlong: wrong('Find N = W cos α and μs N first, then take μs N away from W sin α.',
        [size(free4.frictionNeededN!), "That is the weight's pull down the slope alone. Friction at its limit helps you hold the box, so subtract μs N."],
        [e4.upAlong, 'That push starts the box up. To hold it, friction helps you: subtract μs N instead of adding it.']),
      upAlong: wrong("Add the weight's pull down the slope, W sin α, and the limit μs N.",
        [size(free4.frictionNeededN!), 'Starting it up, friction acts down the slope against you, so add μs N.'],
        [e4.holdAlong, 'That push only holds it. To start it up, friction acts against you: add μs N.']),
      holdHor: wrong(`Use W tan(α − φ), with φ = tan⁻¹ ${fixed(c4.muStatic, 2)}.`,
        [t4.weightTan - t4.muWeight, 'W (tan α − μs) leaves out how the horizontal push changes N. Use W tan(α − φ).'],
        [e4.holdAlong, 'That is the push along the plane. A horizontal push has a part across the plane too.']),
      upHor: wrong(`Use W tan(α + φ), with φ = tan⁻¹ ${fixed(c4.muStatic, 2)}.`,
        [t4.weightTan + t4.muWeight, 'W (tan α + μs) leaves out the extra normal force from the push. Use W tan(α + φ).'],
        [e4.upAlong, 'That is the push along the plane. A horizontal push presses the box on, so it needs more.']),
    },
    methods: [{ name: 'Solution', steps: [
      `φ = tan⁻¹ ${fixed(c4.muStatic, 2)} = ${deg(e4.phi, 2)}°. The plane at ${c4.slopeDeg}° is steeper, so the box would slide down by itself.`,
      `Along the plane: N = W cos ${c4.slopeDeg}° = ${N1(free4.normalForceN!)} N, so μs N = ${fixed(free4.frictionLimitN!, 2)} N. The weight's pull down the slope: W sin ${c4.slopeDeg}° = ${fixed(free4.frictionNeededN!, 2)} N.`,
      `Just holding: friction at its limit acts up and helps. Push = ${fixed(free4.frictionNeededN!, 2)} − ${fixed(free4.frictionLimitN!, 2)} = ${N1(e4.holdAlong)} N.`,
      `Starting up: friction at its limit acts down. Push = ${fixed(free4.frictionNeededN!, 2)} + ${fixed(free4.frictionLimitN!, 2)} = ${N1(e4.upAlong)} N.`,
      `Horizontal, holding: W tan(${c4.slopeDeg}° − ${deg(e4.phi, 2)}°) = ${fixed(e4.weight, 2)} × tan ${fixed(c4.slopeDeg - e4.phi / DEG, 2)}° = ${N1(e4.holdHor)} N.`,
      `Horizontal, starting up: W tan(${c4.slopeDeg}° + ${deg(e4.phi, 2)}°) = ${fixed(e4.weight, 2)} × tan ${fixed(c4.slopeDeg + e4.phi / DEG, 2)}° = ${N1(e4.upHor)} N.`,
    ] }],
    explanation: 'The horizontal push to start the box up is much larger than the push along the plane, because it presses the box onto the plane and so raises friction.',
  }),
  practice({
    id: 'F01-P005',
    prompt: `A box of ${c5.massKg} kg is on a ramp at ${c5.slopeDeg}°, with μs = ${fixed(c5.muStatic, 2)} and μk = ${fixed(c5.muKinetic, 2)}. It is pushed up along the ramp with 20 N. Then, from rest again, it is pushed with 90 N. In each case, is it held or does it slide, and what is the friction force (size and direction)? With 90 N, if it moves, find its acceleration and its speed after it has moved ${c5.runLengthM} m. What push along the ramp would just start it up?`,
    given: [`m = ${c5.massKg} kg, g = ${g} m/s²`, `α = ${c5.slopeDeg}°`, `μs = ${fixed(c5.muStatic, 2)}, μk = ${fixed(c5.muKinetic, 2)}`, `pushes along the ramp: 20 N, then 90 N; distance ${c5.runLengthM} m`],
    fields: [
      stateField('state20', 'With 20 N the box is', pushed(c5, 20)), newtonField('Ff20', 'Friction with 20 N (size)', size(light.frictionN!)), wayField('dir20', 'Friction with 20 N acts', light.frictionN!),
      stateField('state90', 'With 90 N the box is', pushed(c5, 90)), newtonField('Ff90', 'Friction with 90 N (size)', size(hard.frictionN!)), wayField('dir90', 'Friction with 90 N acts', hard.frictionN!),
      rateField('a90', 'Acceleration with 90 N (size)', 'm/s²', a5), wayField('adir90', 'With 90 N the acceleration points', hard.accelerationMPerS2!),
      rateField('v90', `Speed after ${c5.runLengthM} m`, 'm/s', size(hard.speedAtRunEndMPerS!)), newtonField('Fstart', 'Push along the ramp that just starts it up', e5.upAlong),
    ],
    hints: ['N = W cos α, and the most friction can give is μs N.', 'Friction needed = W sin α − push. Its sign tells you which way friction acts; its size against μs N tells you the state.'],
    advice: {
      state20: ['', 'Compare the friction needed with the limit μs N: here the need is far below it.', 'Compare the friction needed with the limit μs N. Here the need is much smaller.'],
      Ff20: wrong('Friction needed = W sin α − 20 N.',
        [light.frictionLimitN!, 'That is the most friction could give, μs N. First find what balance needs: W sin α − 20 N.'],
        [size(free5.frictionNeededN!), 'Remember the 20 N push: it does part of the holding.'],
        [size(against.frictionNeededN!), 'The push acts up the slope and helps, so subtract it from W sin α.']),
      dir20: ['', `Without friction the weight's ${N1(free5.frictionNeededN!)} N down the slope beats your 20 N push, so the box would slip down. Which way must friction act to stop that?`],
      state90: [`The need, ${N1(hard.frictionNeededN!)} N, is more than the limit ${N1(hard.frictionLimitN!)} N, so friction cannot hold it.`, 'The need is more than the limit, not equal to it.', ''],
      Ff90: wrong('Decide the state first, then use the rule for that state, with N = W cos α.',
        [hard.frictionLimitN!, 'That is μs N, the limit at rest. Decide the state first: it applies only on the point of slipping.'],
        [size(hard.frictionNeededN!), 'That is the friction balance would need. Compare it with the limit before you use it.']),
      dir90: ["Friction acts against the way the box moves or would move. Find that way from the sign of W sin α − 90 N.", ''],
      a90: wrong('Add the forces along the ramp, each with its direction, then divide by the mass.',
        [accel5({ muKinetic: c5.muStatic }), 'While sliding use μk N, not the limit μs N.'],
        [2 * smooth5 - a5, 'Friction acts against the sliding, so it takes away from the net force.'],
        [smooth5, 'Friction still acts while the box slides: μk N against the sliding.']),
      adir90: ['', 'Compare the push up the slope with W sin α and the friction.'],
      v90: wrong(`From rest, v = √(2 a s) with s = ${c5.runLengthM} m.`, [a5, `That is the acceleration. The speed after ${c5.runLengthM} m is √(2 a s).`]),
      Fstart: wrong('On the point of moving up, push = W sin α + μs N.',
        [size(free5.frictionNeededN!), "That only balances the weight's pull. Friction at its limit acts down the slope too."],
        [size(hard.frictionNeededN!), 'Starting up, friction reaches its limit μs N and acts down the slope, so add it to W sin α.']),
    },
    methods: [{ name: 'Solution', steps: [
      `W = ${c5.massKg} × ${g} = ${fixed(free5.weightN, 2)} N. N = W cos ${c5.slopeDeg}° = ${N1(free5.normalForceN!)} N. Limit: μs N = ${fixed(c5.muStatic, 2)} × ${N1(free5.normalForceN!)} = ${N1(free5.frictionLimitN!)} N.`,
      `The weight's pull down the slope: W sin ${c5.slopeDeg}° = ${N1(free5.frictionNeededN!)} N.`,
      `With 20 N: friction needed = ${N1(free5.frictionNeededN!)} − 20 = ${N1(light.frictionNeededN!)} N, positive, so up the slope. ${N1(light.frictionNeededN!)} N is less than ${N1(light.frictionLimitN!)} N: held, friction ${N1(light.frictionN!)} N up the slope.`,
      `With 90 N: friction needed = ${N1(free5.frictionNeededN!)} − 90 = ${fig(hard.frictionNeededN!, 1)} N, so friction would have to act down the slope. ${N1(hard.frictionNeededN!)} N is more than ${N1(hard.frictionLimitN!)} N: the box slides up.`,
      `Sliding friction: μk N = ${fixed(c5.muKinetic, 2)} × ${N1(hard.normalForceN!)} = ${N1(hard.frictionN!)} N down the slope.`,
      `Net force up the slope: 90 − ${fixed(free5.frictionNeededN!, 3)} − ${fixed(hard.frictionN!, 3)} = ${net5} N. So a = ${net5} / ${c5.massKg} = ${two(a5)} m/s² up the slope.`,
      `After ${c5.runLengthM} m from rest: v = √(2 × ${fixed(a5, 3)} × ${c5.runLengthM}) = ${two(size(hard.speedAtRunEndMPerS!))} m/s, reached in ${two(hard.timeToRunEndS!)} s.`,
      `Just starting up: push = ${N1(free5.frictionNeededN!)} + ${N1(free5.frictionLimitN!)} = ${N1(e5.upAlong)} N.`,
    ] }],
    explanation: `A push of 20 N leaves friction only ${N1(light.frictionN!)} N to supply. A push of 90 N is more than the ${N1(e5.upAlong)} N needed to start the box, so it slides, and friction drops to μk N.`,
  }),
  practice({
    id: 'F01-P006',
    prompt: `A sledge of ${c6.massKg} kg is on a snow slope at ${c6.slopeDeg}°, with μs = ${fixed(c6.muStatic, 2)} (a teaching value). (a) A rope pulls it at ${c6.ropeDeg}° above the slope. What pull starts it up, and what is the normal force then? (b) What is the least pull, and in which direction? (c) How does it compare with a pull along the slope?`,
    given: [`m = ${c6.massKg} kg, g = ${g} m/s²`, `α = ${c6.slopeDeg}°`, `μs = ${fixed(c6.muStatic, 2)}`, `rope at θ = ${c6.ropeDeg}° above the slope`],
    fields: [
      newtonField('Frope', `Rope pull at ${c6.ropeDeg}° that starts it up`, rope6), newtonField('Nrope', 'Normal force with that pull', e6.normalRope()),
      newtonField('Fmin', 'Least pull that starts it up', e6.least, CLOSE_FORCES), angleField('thmin', 'Its angle above the slope', e6.leastAngle / DEG, 2),
      newtonField('Falong', 'Pull along the slope that starts it up', e6.upAlong, CLOSE_FORCES),
    ],
    hints: ['Resolve across the slope first: the rope lifts part of the weight.', 'F = W sin(α + φ) / cos(θ − φ), and it is least when θ = φ.'],
    advice: {
      Frope: wrong(`Find φ = tan⁻¹ ${fixed(c6.muStatic, 2)}, then use F = W sin(α + φ) / cos(θ − φ).`,
        [e6.upAlong / Math.cos(c6.ropeDeg * DEG), 'N is not W cos α here: the rope lifts the sledge a little. Use F = W sin(α + φ) / cos(θ − φ).'],
        [e6.upAlong, `That is the pull along the slope. The rope is at ${c6.ropeDeg}°.`]),
      Nrope: wrong('N = W cos α − F sin θ, with F the pull you found.',
        [norope6.normalForceN!, `That is W cos α. The rope's pull has a part across the slope, F sin ${c6.ropeDeg}°, which lifts the sledge.`]),
      Fmin: wrong('The least pull is W sin(α + φ).', [e6.upAlong, 'That is along the slope. Tilt the rope up by the friction angle to do better.']),
      thmin: wrong('The best angle above the slope is the friction angle.',
        [c6.slopeDeg, `The best angle is set by friction, not by the slope: θ = φ = tan⁻¹ ${fixed(c6.muStatic, 2)}.`],
        [c6.ropeDeg, `At ${c6.ropeDeg}° the rope tilts too far. The best angle is the friction angle.`]),
      Falong: wrong('Along the slope, F = W (sin α + μs cos α).',
        [size(norope6.frictionNeededN!), 'Starting it up, friction at its limit acts down the slope too: add μs W cos α.']),
    },
    methods: [{ name: 'Solution', steps: [
      `W = ${c6.massKg} × ${g} = ${fixed(e6.weight, 2)} N. φ = tan⁻¹ ${fixed(c6.muStatic, 2)} = ${deg(e6.phi, 2)}°.`,
      `(a) F = ${fixed(e6.weight, 2)} × sin ${fixed(c6.slopeDeg + e6.phi / DEG, 2)}° / cos ${fixed(c6.ropeDeg - e6.phi / DEG, 2)}° = ${N1(rope6)} N.`,
      `N = W cos ${c6.slopeDeg}° − F sin ${c6.ropeDeg}° = ${N1(norope6.normalForceN!)} − ${N1(rope6 * Math.sin(c6.ropeDeg * DEG))} = ${N1(e6.normalRope())} N.`,
      `(b) The least pull is with the rope at θ = φ: F = W sin(α + φ) = ${N1(e6.least)} N, at ${deg(e6.leastAngle, 2)}° above the slope.`,
      `(c) Along the slope: F = W (sin α + μs cos α) = ${N1(e6.upAlong)} N.`,
    ] }],
    explanation: `The ${c6.ropeDeg}° rope needs ${N1(rope6)} N, more than the ${N1(e6.upAlong)} N along the slope: it tilts too far and loses more along the slope than it saves in friction.`,
  }),
  practice({
    id: 'F01-P007',
    prompt: `Wooden blocks on a wooden ramp have μs = ${fixed(c7.muStatic, 2)} (a teaching value). (a) What is the steepest slope a block stays on with no push? (b) A ${c7.massKg} kg block lies on this ramp at ${c7.slopeDeg}°. Is it held? What friction acts, and what is the most available?`,
    given: [`μs = ${fixed(c7.muStatic, 2)}`, `second part: m = ${c7.massKg} kg on ${c7.slopeDeg}°, g = ${g} m/s², no push`],
    fields: [
      angleField('steepest', 'Steepest slope it stays on', e7.phi / DEG, 1), stateField('state', `At ${c7.slopeDeg}° the block is`, c7),
      newtonField('Ff', `Friction at ${c7.slopeDeg}°`, size(block.frictionN!)), newtonField('lim', `Most friction available at ${c7.slopeDeg}°`, block.frictionLimitN!),
    ],
    hints: ['The steepest slope is the friction angle: tan φs = μs.', `At ${c7.slopeDeg}°, find the friction that balance needs, W sin α, and compare it with the most friction can give, μs W cos α.`],
    advice: {
      steepest: wrong('The steepest slope is tan⁻¹ μs.',
        [c7.muStatic / DEG, `${fixed(c7.muStatic, 2)} is a tangent, not an angle in radians: the slope is tan⁻¹ ${fixed(c7.muStatic, 2)}.`]),
      state: ['', 'It would be about to slip only at exactly the steepest slope.', `Compare ${c7.slopeDeg}° with the steepest slope of part (a): below it, friction can hold the block.`],
      Ff: wrong('Find what balance needs along the ramp.',
        [block.frictionLimitN!, 'That is the most friction could give. Unless the block is on the point of slipping or sliding, friction is only what balance needs.']),
      lim: wrong('Limit = μs × W cos α.', [valueOf(flat7.effortStartUpN), 'The limit is μs N, and N = W cos α, not W.']),
    },
    methods: [{ name: 'Solution', steps: [
      `(a) The steepest slope is the friction angle: tan⁻¹ ${fixed(c7.muStatic, 2)} = ${deg(e7.phi, 1)}°.`,
      `(b) W = ${c7.massKg} × ${g} = ${fixed(block.weightN, 3)} N. N = W cos ${c7.slopeDeg}° = ${fixed(block.normalForceN!, 2)} N.`,
      `Friction needed: W sin ${c7.slopeDeg}° = ${fixed(block.frictionNeededN!, 2)} N, up the slope.`,
      `Limit: ${fixed(c7.muStatic, 2)} × ${fixed(block.normalForceN!, 2)} = ${fixed(block.frictionLimitN!, 2)} N. The need is smaller: held, friction ${N1(block.frictionN!)} N up the slope, of a possible ${N1(block.frictionLimitN!)} N.`,
    ] }],
    explanation: `The block is close to its limit because ${c7.slopeDeg}° is close to the friction angle of ${deg(e7.phi, 1)}°.`,
  }),
];

export const solved: readonly F01Problem[] = [...worked, ...practices];

/** The four methods taught, and where each is practised. */
export const METHODS_INTRO = 'Four methods are taught here.';
export const METHODS: readonly { readonly name: string; readonly text: string }[] = [
  { name: 'Friction state', text: 'Find N, compare the friction needed with the limit, name the state, and give friction with its direction. If the block slides, find the acceleration and the speed (Worked examples 1 and 3; Practice 2 and 4).' },
  { name: 'Force along the ramp at the point of slipping', text: 'Worked example 1; Practice 1 and 2.' },
  { name: 'Force in another direction', text: 'A rope at an angle, a horizontal push, and the least force (Worked example 2; Practice 1 and 3).' },
  { name: 'Friction angle', text: 'The steepest slope from μs, and μs from the steepest slope (Worked example 3; Practice 4).' },
];
export const SIZES_NOTE = 'Enter every number as a size: a positive number. Where a direction matters, you choose it separately. A worked solution may get a negative value from a formula; it says what the sign means.';
export const MARKING_NOTE = 'How answers are marked. Your number is compared with the value worked out with no rounding on the way. A force is accepted within 0.05 N plus 1 % of that value. An acceleration or a speed is accepted within 0.005 plus 1 %, an angle within 0.05° plus 0.2 %, and a coefficient within 0.0005 plus 0.5 %. Two forces in Practice 3, the least pull and the pull along the slope, are close together, so each is accepted within 0.05 N plus 0.3 %. The push down the ramp in Worked example 2 is accepted within 0.2 N plus 1 %. A choice is marked on its own, apart from the numbers. If a wrong number is within the same margin of the value that a common slip gives, you see the note for that slip. If two slips fit, you see the note for the closer one.';
export const WORKED_LAB_LINK = LAB_LINK;

// Assessment
export const ASSESSMENT_NOTE = 'Answer the questions one at a time. Check your answer, ask for a hint, and try again as often as you like. Enter every number as a size; choose a direction separately. Your number is compared with the value worked out with no rounding on the way. A force is accepted within 0.05 N plus 1 % of that value. An acceleration is accepted within 0.005 plus 1 %, and an angle within 0.05° plus 0.2 %. A choice is marked on its own, apart from the numbers. If a wrong number is within the same margin of the value that a common slip gives, you see the note for that slip, the closer one if two fit.';

const q1 = CASES.P101, d1 = dataOf(q1), free8 = dataOf(pushed(q1, 0)), opposed = dataOf(pushed(q1, -q1.pushN)), floor = CASES.P101b, dFloor = dataOf(floor);
const q2 = CASES.P102, d2 = dataOf(q2), noPull = dataOf(unpushed(q2)), rope80 = q2.pushN;
const across2 = noPull.normalForceN!, lift2 = rope80 * Math.sin(q2.ropeDeg * DEG), along2 = rope80 * Math.cos(q2.ropeDeg * DEG), pull2 = size(noPull.frictionNeededN!);
/** The same pull along the ramp, with no part across it: what a solution finds when it takes N as W cos α. */
const flatPull2: Case = { ...q2, pushN: along2, ropeDeg: 0 };
const q3 = CASES.P103, e9 = efforts(q3), free9 = dataOf(q3), swapped = efforts({ ...q3, slopeDeg: 90 - q3.slopeDeg });
const q4 = CASES.P104, e10 = efforts(q4), t10 = tanParts(q4);
const q5 = CASES.P105, e11 = efforts(q5), at = (ropeDeg: number) => valueOf(effortsOf({ ...q5, ropeDeg }).effortStartUpN);
/** The four ways of the fifth question, in the order of its options. */
export const WAYS_OF_FIVE = () => [at(0), at(20), at(35), e11.upHor] as const;
const best5 = WAYS_OF_FIVE().indexOf(Math.min(...WAYS_OF_FIVE()));
const q6 = CASES.P106, pad = dataOf(q6), e12 = efforts(q6);

const item = (p: Omit<F01Problem, 'kind' | 'slip' | 'hint'> & { readonly hints: readonly [string, string] }): F01Problem => ({ ...p, kind: 'item', slip: '', hint: p.hints.join(' ') });

export const items: readonly F01Problem[] = [
  item({
    id: 'F01-P101', lo: 'LO1',
    prompt: `(a) A ${q1.massKg} kg box rests on a ramp at ${q1.slopeDeg}°. Between box and ramp μs = ${fixed(q1.muStatic, 2)} and μk = ${fixed(q1.muKinetic, 2)}. A worker pushes up along the ramp with ${q1.pushN} N. Is the box held, about to slip, or sliding? Give the size and direction of the friction force on the box. (b) In a second test, a ${floor.massKg} kg box rests on a level floor with μs = ${fixed(floor.muStatic, 2)} and is pushed along the floor with ${floor.pushN} N. Is it held, about to slip, or sliding?`,
    given: [`m = ${q1.massKg} kg, g = ${g} m/s²`, `α = ${q1.slopeDeg}°`, `μs = ${fixed(q1.muStatic, 2)}, μk = ${fixed(q1.muKinetic, 2)}`, `push ${q1.pushN} N up along the ramp`, `(b): m = ${floor.massKg} kg on a level floor, μs = ${fixed(floor.muStatic, 2)}, push ${floor.pushN} N along the floor`],
    fields: [
      stateField('state', '(a) The box is', q1), newtonField('Ff', 'Friction on the box (size)', size(d1.frictionN!)), wayField('dir', 'Friction acts', d1.frictionN!),
      stateField('state2', '(b) The box on the floor is', floor),
    ],
    hints: ['Find the friction that balance needs: W sin α minus the push.', 'Compare it with the most friction can give, μs N.'],
    advice: {
      state: ['', 'Compare the friction needed with the limit μs N: here the need is well below it.', 'Friction can give more than balance needs here, so nothing moves.'],
      Ff: wrong(`Friction needed = W sin α − ${q1.pushN} N.`,
        [d1.frictionLimitN!, 'That is the most friction could give, μs N. Unless the box is on the point of slipping or sliding, friction is only what balance needs.'],
        [size(opposed.frictionN!), 'μk N applies only while the box slides.'],
        [size(free8.frictionNeededN!), `Remember the ${q1.pushN} N push: friction need only make up W sin α − ${q1.pushN} N.`],
        [size(opposed.frictionNeededN!), 'The push helps hold the box, so subtract it.']),
      dir: ['', `Without friction the box would slip down (${N1(free8.frictionNeededN!)} N down against ${q1.pushN} N up). Which way must friction act to stop that?`],
      state2: ['On a level floor N = W. Work out the most friction can give, μs N, and compare it with the push.', '', 'The push is equal to the limit, not more than it.'],
    },
    explanation: `(a) W = ${N1(d1.weightN)} N; N = W cos ${q1.slopeDeg}° = ${N1(d1.normalForceN!)} N; limit μs N = ${N1(d1.frictionLimitN!)} N. Friction needed = ${N1(free8.frictionNeededN!)} − ${q1.pushN} = ${N1(d1.frictionNeededN!)} N, up the slope. It is less than the limit: held, friction ${N1(d1.frictionN!)} N up the slope. (b) N = W = ${N1(dFloor.normalForceN!)} N, and μs N = ${fixed(floor.muStatic, 2)} × ${N1(dFloor.normalForceN!)} = ${N1(dFloor.frictionLimitN!)} N, exactly the push: about to slip.`,
  }),
  item({
    id: 'F01-P102', lo: 'LO1',
    prompt: `A ${q2.massKg} kg crate on a ramp at ${q2.slopeDeg}° (μs = ${fixed(q2.muStatic, 2)}, μk = ${fixed(q2.muKinetic, 2)}) is pulled by a rope with ${rope80} N at ${q2.ropeDeg}° above the ramp. Is it held, about to slip, or sliding? Give the friction force (size and direction) and, if it moves, its acceleration.`,
    given: [`m = ${q2.massKg} kg, g = ${g} m/s²`, `α = ${q2.slopeDeg}°`, `μs = ${fixed(q2.muStatic, 2)}, μk = ${fixed(q2.muKinetic, 2)}`, `rope ${rope80} N at θ = ${q2.ropeDeg}° above the ramp`],
    fields: [
      stateField('state', 'The crate is', q2), newtonField('Ff', 'Friction on the crate (size)', size(d2.frictionN!)), wayField('dir', 'Friction acts', d2.frictionN!),
      rateField('a', 'Acceleration (size)', 'm/s²', size(d2.accelerationMPerS2!)), wayField('adir', 'The acceleration points', d2.accelerationMPerS2!),
    ],
    hints: ['The rope lifts the crate a little: N = W cos α − F sin θ.', 'If it slides, friction is μk N against the sliding.'],
    advice: {
      state: [`The need, ${N1(d2.frictionNeededN!)} N, is more than the limit, ${N1(d2.frictionLimitN!)} N.`, 'The need is more than the limit, not equal to it.', ''],
      Ff: wrong('Decide the state first, then use the rule for that state, with N = W cos α − F sin θ.',
        [size(dataOf(flatPull2).frictionN!), `The rope pulls partly away from the ramp, so N is less than W cos α: ${N1(across2)} − ${N1(lift2)} = ${N1(d2.normalForceN!)} N.`],
        [d2.frictionLimitN!, `While sliding use μk = ${fixed(q2.muKinetic, 2)}, not μs.`],
        [size(d2.frictionNeededN!), 'That is what balance would need. Compare it with the limit before you use it.']),
      dir: ['Friction acts against the way the crate moves or would move. Find that way first.', ''],
      a: wrong('Add the forces along the ramp, each with its direction, then divide by the mass.',
        [dataOf(flatPull2).accelerationMPerS2!, `The rope pulls partly away from the ramp, so N is less than W cos α: ${N1(across2)} − ${N1(lift2)} = ${N1(d2.normalForceN!)} N.`],
        [size(dataOf({ ...q2, muKinetic: q2.muStatic }).accelerationMPerS2!), `While sliding use μk = ${fixed(q2.muKinetic, 2)}, not μs.`]),
      adir: ['', `The rope's ${N1(along2)} N along the ramp beats the weight's ${N1(pull2)} N down the slope. The larger of the two sets the direction.`],
    },
    explanation: `W = ${fixed(d2.weightN, 2)} N. N = ${N1(across2)} − ${rope80} sin ${q2.ropeDeg}° = ${N1(across2)} − ${N1(lift2)} = ${N1(d2.normalForceN!)} N; limit ${fixed(q2.muStatic, 2)} × ${N1(d2.normalForceN!)} = ${N1(d2.frictionLimitN!)} N. Friction needed = ${N1(pull2)} − ${N1(along2)} = ${fig(d2.frictionNeededN!, 1)} N: it would have to act down the slope, and ${N1(d2.frictionNeededN!)} N is more than ${N1(d2.frictionLimitN!)} N, so the crate slides up. Friction μk N = ${N1(d2.frictionN!)} N down the slope; a = (${N1(along2)} − ${N1(pull2)} − ${N1(d2.frictionN!)}) / ${q2.massKg} = ${two(d2.accelerationMPerS2!)} m/s² up the slope.`,
  }),
  item({
    id: 'F01-P103', lo: 'LO2',
    prompt: `A ${q3.massKg} kg block lies on a plane at ${q3.slopeDeg}°, with μs = ${fixed(q3.muStatic, 2)}. Find the push along the plane that just keeps it from sliding down, and the push along the plane that starts it up.`,
    given: [`m = ${q3.massKg} kg, g = ${g} m/s²`, `α = ${q3.slopeDeg}°`, `μs = ${fixed(q3.muStatic, 2)}`, 'push along the plane'],
    fields: [newtonField('Fhold', 'Push that just keeps it from sliding down', e9.holdAlong), newtonField('Fup', 'Push that starts it up', e9.upAlong)],
    hints: ['About to slip down, friction μs N acts up the slope and helps you.', 'Starting up, friction acts down the slope and works against you.'],
    advice: {
      Fhold: wrong('Push = W sin α − μs W cos α.',
        [size(free9.frictionNeededN!), `That is W sin α alone; friction μs W cos α = ${fixed(free9.frictionLimitN!, 2)} N must be subtracted here.`],
        [swapped.holdAlong, "Along the plane the weight's part is W sin α and N = W cos α; sin and cos are swapped."],
        [e9.upAlong, 'The smaller push holds it; the larger starts it up.']),
      Fup: wrong('Push = W sin α + μs W cos α.',
        [size(free9.frictionNeededN!), `That is W sin α alone; friction μs W cos α = ${fixed(free9.frictionLimitN!, 2)} N must be added here.`],
        [swapped.upAlong, "Along the plane the weight's part is W sin α and N = W cos α; sin and cos are swapped."],
        [e9.holdAlong, 'The smaller push holds it; the larger starts it up.']),
    },
    explanation: `W = ${N1(e9.weight)} N. W sin ${q3.slopeDeg}° = ${fixed(free9.frictionNeededN!, 2)} N; N = W cos ${q3.slopeDeg}° = ${N1(free9.normalForceN!)} N, so μs N = ${fixed(free9.frictionLimitN!, 2)} N. Holding: ${fixed(free9.frictionNeededN!, 2)} − ${fixed(free9.frictionLimitN!, 2)} = ${N1(e9.holdAlong)} N. Starting up: ${fixed(free9.frictionNeededN!, 2)} + ${fixed(free9.frictionLimitN!, 2)} = ${N1(e9.upAlong)} N.`,
  }),
  item({
    id: 'F01-P104', lo: 'LO2',
    prompt: `A ${q4.massKg} kg box on a ramp at ${q4.slopeDeg}° (μs = ${fixed(q4.muStatic, 2)}) is pushed horizontally toward the ramp. Find the horizontal push that starts it up the ramp, and the horizontal push that just stops it sliding down.`,
    given: [`m = ${q4.massKg} kg, g = ${g} m/s²`, `α = ${q4.slopeDeg}°`, `μs = ${fixed(q4.muStatic, 2)}`, 'horizontal push toward the ramp'],
    fields: [newtonField('Fup', 'Horizontal push that starts it up', e10.upHor), newtonField('Fhold', 'Horizontal push that just stops it sliding down', e10.holdHor)],
    hints: ['A horizontal push also presses the box onto the ramp, so N grows.', 'F = W tan(α + φ) and W tan(α − φ), with φ = tan⁻¹ μs.'],
    advice: {
      Fup: wrong(`Find φ = tan⁻¹ ${fixed(q4.muStatic, 2)}, then F = W tan(α + φ).`,
        [t10.weightTan + t10.muWeight, 'W (tan α + μs) leaves out the extra normal force from the push; use W tan(α + φ).'],
        [e10.upAlong, 'That is a push along the ramp; this push is horizontal.']),
      Fhold: wrong(`F = W tan(α − φ), with φ = tan⁻¹ ${fixed(q4.muStatic, 2)}.`,
        [t10.weightTan - t10.muWeight, 'W (tan α − μs) leaves out the extra normal force from the push; use W tan(α − φ).'],
        [e10.holdAlong, 'That is a push along the ramp; this push is horizontal.']),
    },
    explanation: `W = ${N1(e10.weight)} N; φ = tan⁻¹ ${fixed(q4.muStatic, 2)} = ${deg(e10.phi, 2)}°. Starting up: ${N1(e10.weight)} × tan ${fixed(q4.slopeDeg + e10.phi / DEG, 2)}° = ${N1(e10.upHor)} N. Holding: ${N1(e10.weight)} × tan ${fixed(q4.slopeDeg - e10.phi / DEG, 2)}° = ${N1(e10.holdHor)} N.`,
  }),
  item({
    id: 'F01-P105', lo: 'LO3',
    prompt: `A ${q5.massKg} kg crate is on a ramp at ${q5.slopeDeg}°, with μs = ${fixed(q5.muStatic, 2)}. You can start it up the ramp in one of four ways: a rope (a) along the ramp, (b) at 20° above the ramp or (c) at 35° above the ramp, or (d) a horizontal push towards the ramp. Which needs the least force? What pull does the rope at 35° need? What is the least possible pull, and at what angle above the ramp?`,
    given: [`m = ${q5.massKg} kg, g = ${g} m/s²`, `α = ${q5.slopeDeg}°`, `μs = ${fixed(q5.muStatic, 2)}`, 'four directions: along, 20° above, 35° above, horizontal'],
    fields: [
      choice('best', 'Least force of the four', ['(a) a rope along the ramp', '(b) a rope at 20° above the ramp', '(c) a rope at 35° above the ramp', '(d) a horizontal push'], best5),
      newtonField('F35', 'Pull with the rope at 35°', at(35)), newtonField('Fmin', 'Least possible pull', e11.least), angleField('thmin', 'Its angle above the ramp', e11.leastAngle / DEG, 1),
    ],
    hints: ['The easiest direction is tilted above the ramp by the friction angle.', 'The least pull is W sin(α + φs).'],
    advice: {
      best: ['Tilting the rope a little lifts the crate and reduces friction.', '', 'At 35° you lift more than you save.', 'A horizontal push presses the crate onto the ramp, so it needs the most of the four.'],
      F35: wrong('F = W sin(α + φs) / cos(θ − φs), with θ = 35°.',
        [e11.upAlong, 'That is the pull along the ramp. Here the rope is at 35°.'],
        [e11.upAlong / Math.cos(35 * DEG), 'The rope also lifts the crate, so N is less than W cos α.']),
      Fmin: wrong(`Fₘᵢₙ = W sin(α + φs), with φs = tan⁻¹ ${fixed(q5.muStatic, 2)}.`, [e11.upAlong, 'That is along the ramp. The least pull has the rope tilted by the friction angle.']),
      thmin: wrong('The best angle above the ramp is φs = tan⁻¹ μs.',
        [q5.slopeDeg, `The best angle is set by friction, φs = tan⁻¹ ${fixed(q5.muStatic, 2)}, not by the slope.`],
        [20, `Close, but the best angle is exactly the friction angle, tan⁻¹ ${fixed(q5.muStatic, 2)}.`]),
    },
    explanation: `φs = tan⁻¹ ${fixed(q5.muStatic, 2)} = ${deg(e11.phi, 1)}°, so the rope at 20° is nearly the best: ${N1(at(20))} N. At 35° the pull is ${fixed(e11.weight, 2)} × sin ${fixed(q5.slopeDeg + e11.phi / DEG, 2)}° / cos ${fixed(35 - e11.phi / DEG, 2)}° = ${N1(at(35))} N. The least pull is W sin(α + φs) = ${fixed(e11.weight, 2)} × sin ${fixed(q5.slopeDeg + e11.phi / DEG, 2)}° = ${N1(e11.least)} N, at ${deg(e11.leastAngle, 1)}° above the ramp.`,
  }),
  item({
    id: 'F01-P106', lo: 'LO3',
    prompt: `Rubber pads on a steel ramp have μs = ${fixed(q6.muStatic, 2)} (a teaching value). What is the steepest slope a pad stays on with no push? Does a pad stay on a ramp at ${q6.slopeDeg}°?`,
    given: [`μs = ${fixed(q6.muStatic, 2)}`, `ramp at ${q6.slopeDeg}°, no push`],
    fields: [
      angleField('steepest', 'Steepest slope it stays on', e12.phi / DEG, 1),
      choice('stays', `On the ${q6.slopeDeg}° ramp the pad`, ['stays', 'does not stay: it slides', "it depends on the pad's mass"], familyOf(pad.state) === 'sliding' ? 1 : 0),
    ],
    hints: ['On the steepest slope the pad is about to slip: tan α = μs.', `Compare ${q6.slopeDeg}° with that angle.`],
    advice: {
      steepest: wrong('The steepest slope is tan⁻¹ μs.', [q6.muStatic / DEG, `${fixed(q6.muStatic, 2)} is a tangent, not an angle in radians: α = tan⁻¹ ${fixed(q6.muStatic, 2)}.`]),
      stays: [`Compare ${q6.slopeDeg}° with your steepest slope: friction cannot hold a pad on a steeper ramp.`, '', 'The weight cancels: every pad starts to slide at the same slope.'],
    },
    explanation: `The steepest slope is tan⁻¹ ${fixed(q6.muStatic, 2)} = ${deg(e12.phi, 1)}°. ${q6.slopeDeg}° is steeper, so the pad slides, whatever its mass.`,
  }),
];
