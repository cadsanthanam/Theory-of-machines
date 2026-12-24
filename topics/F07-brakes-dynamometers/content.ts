// F07 written problems: three worked examples, four practice problems and eight questions, two for each objective.
// The wording is the audited lesson manuscript (draft/content.md). Each case states its givens once; every other number a learner reads
// or is marked against is computed from them by model.ts (a moment as a force times its arm and the net pull W - S are plain
// arithmetic on those). tests/content.test.ts compares each one with draft/fixtures.json, which the independent Python reference writes
// without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import type { BandInput, BlockInput, DrumSense, F07Data, F07Input, RopeInput } from './model';
import { coefficientText, dataOf, fig, forceNumber, kilowatts, mm, numberOf, radians, ratioText, speedOf, torqueNumber, trimmed } from './view';

// ---- The givens ----------------------------------------------------------------------------------------------------------------------

/** Forces in N, lengths in mm (a rope's drum in m), angles in degrees, speeds in rev/min. */
export const CASES = {
  P001: { F: 180, a: 600, b: 240, c: 40, r: 160, mu: 0.35, rpm: 300 },
  P002: { F: 120, a: 500, b: 100, r: 200, wrap: 225, mu: 0.25, rpm: 300, wanted: 150 },
  P003: { W: 400, S: 35, D: 1.2, d: 20, rpm: 250, turns: 1.5 },
  P004: { M: 60, r: 150, mu: 0.3, a: 750, b: 300, c: 50 },
  P005: { M: 400, r: 250, wrap: 270, mu: 0.3, a: 800, b: 120 },
  P006: { W: 650, S: 48, D: 1.5, d: 25, rpm: 180, turns: 1 },
  P007: { F: 100, a: 700, b: 250, c: 80, r: 150, mu: 0.4, lowered: 600, newMu: 0.42 },
  P101: { F: 200, a: 800, b: 300, c: 60, r: 200, mu: 0.3, rpm: 400 },
  P102: { M: 45, r: 180, mu: 0.35, a: 600, b: 250, c: 50 },
  P103: { F: 80, a: 500, b: 150, c: 100, r: 100, mu: 0.4, newMu: 0.6 },
  /** The pivot is `below` mm under the rubbing face. */
  P104: { F: 120, a: 600, b: 200, below: 80, r: 150, mu: 0.3 },
  P105: { F: 150, a: 600, b: 120, r: 250, wrap: 240, mu: 0.3 },
  P106: { M: 300, r: 300, wrap: 210, mu: 0.25, a: 900, b: 100 },
  P107: { W: 500, S: 60, D: 0.9, d: 18, rpm: 300 },
  P108: { W: 300, S: 40, D: 0.5, d: 10, rpm: 600, turns: 2 },
} as const;

// ---- The model's inputs for them ---------------------------------------------------------------------------------------------------

type Effort = { readonly F?: number; readonly M?: number };
const effort = (g: Effort) =>
  g.M === undefined ? ({ effortMode: 'given-pull', pullN: g.F! } as const) : ({ effortMode: 'given-torque', targetTorqueNm: g.M } as const);
type BlockGiven = Effort & { readonly a: number; readonly b: number; readonly r: number; readonly mu: number; readonly rpm?: number };
export const blockInput = (g: BlockGiven, faceMm: number, sense: DrumSense): BlockInput => ({
  device: 'block', drumSense: sense, drumSpeedRadS: speedOf(g.rpm ?? 0), ...effort(g), leverArmM: g.a / 1000, blockArmM: g.b / 1000,
  faceHeightM: faceMm / 1000, drumRadiusM: g.r / 1000, mu: g.mu,
});
type BandGiven = Effort & { readonly a: number; readonly b: number; readonly r: number; readonly mu: number; readonly wrap: number; readonly rpm?: number };
export const bandInput = (g: BandGiven, sense: DrumSense): BandInput => ({
  device: 'band', drumSense: sense, drumSpeedRadS: speedOf(g.rpm ?? 0), ...effort(g), leverArmM: g.a / 1000, bandArmM: g.b / 1000,
  drumRadiusM: g.r / 1000, mu: g.mu, wrapRad: radians(g.wrap),
});
type RopeGiven = { readonly W: number; readonly S: number; readonly D: number; readonly d: number; readonly rpm: number; readonly turns?: number };
export const ropeInput = (g: RopeGiven): RopeInput => ({
  device: 'rope', drumSpeedRadS: speedOf(g.rpm), ropeMode: 'readings', deadWeightN: g.W, springReadingN: g.S,
  ...(g.turns === undefined ? {} : { ropeTurns: g.turns }), drumDiameterM: g.D, ropeDiameterM: g.d / 1000,
});

// ---- What the model gives for them -------------------------------------------------------------------------------------------------

/** A block case both ways: the data, and the few numbers the working prints. */
function both(g: BlockGiven, faceMm: number) {
  const one = (sense: DrumSense) => {
    const d = dataOf(blockInput(g, faceMm, sense));
    return { d, arm: numberOf(d.leverArmOfNormalM), N: numberOf(d.normalForceN), M: numberOf(d.brakingTorqueNm), heat: numberOf(d.heatRateW) };
  };
  return { ccw: one('ccw'), cw: one('cw') };
}
/** A band case both ways. In this layout a drum turning clockwise runs in at the pin end, which leaves the lever end slack. */
function bandBoth(g: BandGiven) {
  const one = (sense: DrumSense) => {
    const d = dataOf(bandInput(g, sense));
    return { d, ratio: numberOf(d.tensionRatio), T1: numberOf(d.tightTensionN), T2: numberOf(d.slackTensionN), M: numberOf(d.brakingTorqueNm), heat: numberOf(d.heatRateW) };
  };
  return { cw: one('cw'), ccw: one('ccw') };
}
/** A rope case: the data, its readings and arm, and the radius and net pull the working prints. */
function rope(g: RopeGiven) {
  const d = dataOf(ropeInput(g));
  return {
    d, net: g.W - g.S, arm: (g.D + g.d / 1000) / 2, omega: speedOf(g.rpm), M: numberOf(d.brakingTorqueNm), P: numberOf(d.heatRateW),
    thin: numberOf(d.heatRateThinW), theta: 2 * Math.PI * (g.turns ?? 0),
  };
}
const pullFor = (g: BlockGiven, faceMm: number, sense: DrumSense): number => numberOf(dataOf(blockInput(g, faceMm, sense)).pullN);
const bandPull = (g: BandGiven, sense: DrumSense): number => numberOf(dataOf(bandInput(g, sense)).pullN);
const height = (d: F07Data): number => Math.abs(numberOf(d.selfLockHeightM));

const c1 = CASES.P001, s1 = both(c1, c1.c);
const c2 = CASES.P002, s2 = bandBoth(c2);
const want2 = { g: { ...c2, M: c2.wanted }, cw: dataOf(bandInput({ ...c2, M: c2.wanted }, 'cw')), ccw: dataOf(bandInput({ ...c2, M: c2.wanted }, 'ccw')) };
const c3 = CASES.P003, s3 = rope(c3);
const c4 = CASES.P004, s4 = both(c4, c4.c);
const c5 = CASES.P005, s5 = bandBoth(c5);
const c6 = CASES.P006, s6 = rope(c6), double6 = rope({ ...c6, D: 2 * c6.D, d: 2 * c6.d });
const c7 = CASES.P007, s7 = both(c7, c7.c);
const low7 = dataOf(blockInput(c7, c7.lowered, 'ccw')), level7 = dataOf(blockInput(c7, 0, 'ccw')), new7 = dataOf(blockInput({ ...c7, mu: c7.newMu }, c7.lowered, 'ccw'));
const c101 = CASES.P101, s101 = both(c101, c101.c);
const c102 = CASES.P102, s102 = both(c102, c102.c);
const pull102 = { ccw: pullFor(c102, c102.c, 'ccw'), cw: pullFor(c102, c102.c, 'cw'), level: pullFor(c102, 0, 'ccw') };
const c103 = CASES.P103, s103 = both(c103, c103.c), level103 = dataOf(blockInput(c103, 0, 'ccw'));
const new103 = dataOf(blockInput({ ...c103, mu: c103.newMu }, c103.c, 'ccw'));
const ratio103 = s103.ccw.N / s103.cw.N;
const c104 = CASES.P104, s104 = both(c104, -c104.below);
const c105 = CASES.P105, s105 = bandBoth(c105);
/** The exponent taken in degrees: the model's ratio raised to the number of degrees in a radian. */
const degrees105 = s105.cw.T2 * s105.cw.ratio ** (180 / Math.PI);
const c106 = CASES.P106, s106 = bandBoth(c106);
const pull106 = { slack: bandPull(c106, 'cw'), tight: bandPull(c106, 'ccw') };
const c107 = CASES.P107, s107 = rope(c107);
/** The slips of question 7: the rope's thickness left out, W in place of W − S, the diameter in place of the radius. */
const slip107 = {
  thin: s107.thin, weight: rope({ ...c107, S: Number.MIN_VALUE }).P, diameter: rope({ ...c107, D: 2 * c107.D, d: 2 * c107.d }).P,
};
const c108 = CASES.P108, s108 = rope(c108);
/** θ taken as the number of turns, and one turn in place of two. */
const slip108 = { turns: numberOf(s108.d.inferredMu) * 2 * Math.PI, one: numberOf(rope({ ...c108, turns: 1 }).d.inferredMu) };

// ---- Words from the numbers ------------------------------------------------------------------------------------------------------

const F = forceNumber, T = torqueNumber, kW = kilowatts, ratio = ratioText, mu = coefficientText;
const n = (x: number, decimals: number): string => fig(x, decimals);
/** A length of the lever in metres, as the working writes it. */
const m3 = (mmValue: number): string => n(mmValue / 1000, 3);
const sizeOf = (metres: number): string => n(mm(metres), 1);
const theta = (deg: number): string => n(radians(deg), 3);
/** A moment or a product of the working, to two decimals with no noughts on the end. */
const product = (x: number): string => trimmed(x, 2);
const layout = 'The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.';

// ---- Fields, tolerances and feedback -----------------------------------------------------------------------------------------------

/** The answer rule of SSOT 3.6, in the unit of the box: within atol plus rtol of the answer. */
export const RULE = {
  force: [0.05, 0.01], torque: [0.005, 0.01], power: [0.0005, 0.01], length: [0.05, 0.002], ratio: [0.0005, 0.002], coefficient: [0.0005, 0.005],
} as const;
type Kind = keyof typeof RULE;
const field = (id: string, label: string, unit: string, kind: Kind, expected: number, decimals: number): NumberField =>
  num(id, label, unit, expected, decimals, { abs: RULE[kind][0] + RULE[kind][1] * Math.abs(expected) });
const force = (id: string, label: string, N: number): NumberField => field(id, label, 'N', 'force', N, Math.abs(N) >= 1000 ? 0 : 1);
const torque = (id: string, label: string, Nm: number): NumberField => field(id, label, 'N·m', 'torque', Nm, Math.abs(Nm) >= 100 ? 1 : 2);
const power = (id: string, label: string, watts: number): NumberField => field(id, label, 'kW', 'power', watts / 1000, 2);
const coefficient = (id: string, label: string, value: number): NumberField => field(id, label, '', 'coefficient', value, 3);
/** A worked example shows its heat in watts, as its text does; nothing is typed there. */
const watts = (id: string, label: string, value: number): NumberField => num(id, label, 'W', value, 0, { abs: 0.5 + 0.01 * Math.abs(value) });

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const SENSES = ['counter-clockwise', 'clockwise'] as const;
const SIDES = ['toward the pivot', 'away from the pivot'] as const;
const YES_NO = ['Yes', 'No'] as const;

export const TITLES: Readonly<Record<string, string>> = {
  'F07-P001': 'A block brake, both directions', 'F07-P002': 'A band brake, both directions', 'F07-P003': 'A rope brake dynamometer',
  'F07-P004': 'The pull for a wanted torque', 'F07-P005': 'A band brake for a wanted torque', 'F07-P006': 'A rope brake', 'F07-P007': 'Close to gripping by itself',
  'F07-P101': 'Friction, torque and heat', 'F07-P102': 'The pull for a torque', 'F07-P103': 'How much does friction help?', 'F07-P104': 'The pivot below the face',
  'F07-P105': 'Which end is tight?', 'F07-P106': 'The pull each way', 'F07-P107': 'Torque and power from a rope brake', 'F07-P108': 'What does the dynamometer measure?',
};
/** Said under a worked example: the activity of the Experiment that has the same machine. */
export const TRY_IN_LAB: Readonly<Record<string, string>> = {
  'F07-P001': 'Try it in the lab. Activity 1 has this brake.',
  'F07-P002': 'Try it in the lab. Activity 2 has this brake.',
  'F07-P003': 'Try it in the lab. Activity 3 has this rope brake.',
};
/** Which way the arrow on a drum is drawn: `both` when the problem asks for both, `hidden` when it would give the answer. */
export const FIGURE_CASES: Readonly<Record<string, { readonly input: F07Input; readonly turning: DrumSense | 'both' | 'hidden' }>> = {
  p001Block: { input: blockInput(c1, c1.c, 'ccw'), turning: 'both' },
  p002Band: { input: bandInput(c2, 'cw'), turning: 'both' },
  p003Rope: { input: ropeInput(c3), turning: 'ccw' },
  p004Block: { input: blockInput(c4, c4.c, 'ccw'), turning: 'both' },
  p007Block: { input: blockInput(c7, c7.c, 'ccw'), turning: 'both' },
  p101Block: { input: blockInput(c101, c101.c, 'cw'), turning: 'cw' },
  p102Block: { input: blockInput(c102, c102.c, 'ccw'), turning: 'both' },
  p103Block: { input: blockInput(c103, c103.c, 'ccw'), turning: 'hidden' },
  p104Cranked: { input: blockInput(c104, -c104.below, 'ccw'), turning: 'hidden' },
};

/** Hints in order of help. A practice problem shows them on request; a question keeps them behind its hint control. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'F07-P004': ['Start from the torque: N = M / (μ r).', 'Then take moments about the pivot: F a = N (b − μ c) when friction helps, and N (b + μ c) when it fights.'],
  'F07-P005': ['T₁ − T₂ = M / r and T₁/T₂ = e^(μθ), with θ in radians.', 'The lever holds whichever end is fixed to it.'],
  'F07-P006': ['The radius to the middle of the rope is (D + d)/2.', 'P = M ω, and μ = ln(W/S)/θ with θ in radians.'],
  'F07-P007': ['The brake grips by itself when b − μ c reaches zero.', 'Near that point a tiny pull gives a huge N.'],
  'F07-P101': [`Turning clockwise, the top of the drum moves away from the pivot.`, 'Here friction fights the pull: F a = N (b + μ c).'],
  'F07-P102': ['First N = M / (μ r).', 'Counter-clockwise, friction helps: F a = N (b − μ c).'],
  'F07-P103': ['Friction helps when it turns the lever the same way as the pull.', 'The brake grips by itself when b − μ c is zero or less.'],
  'F07-P104': ['Friction’s line is now above the pivot, so its moment has changed sense.', `F a = N (b − μ c) when friction helps and N (b + μ c) when it fights, with c the ${c104.below} mm between pivot and face.`],
  'F07-P105': ['The lever holds the slack end here: T₂ = F a / b.', 'T₁ = T₂ e^(μθ), with θ in radians.'],
  'F07-P106': [`T₁ − T₂ = M / r = ${F(c106.M / (c106.r / 1000))} N, and T₁/T₂ = ${ratio(s106.cw.ratio)}.`, 'The lever holds the end that is fixed to it.'],
  'F07-P107': ['The radius to the middle of the rope is (D + d)/2.', 'P = M ω, with ω = 2π × the speed in rev/min ÷ 60.'],
  'F07-P108': [`W/S = e^(μθ), with θ = ${c108.turns} × 2π.`, 'P = (W − S)(D + d)/2 × ω.'],
};
const hintOf = (id: string): string => HINTS[id]!.join(' ');

// ---- Worked examples -----------------------------------------------------------------------------------------------------------------

const pull1 = c1.F * (c1.a / 1000), muC1 = c1.mu * (c1.c / 1000);
const w3 = s3.d, spring3 = `${c3.W} − ${c3.S}`;

export const worked: readonly GearProblem[] = [
  {
    id: 'F07-P001', kind: 'worked', figure: 'p001Block', slip: 'Find which way the drum’s surface moves first, then take moments about the pivot.',
    prompt: `A block brake. Pull F = ${c1.F} N at a = ${c1.a} mm from the pivot. The block is b = ${c1.b} mm from the pivot. Its rubbing face is c = ${c1.c} mm below the pivot. Drum radius r = ${c1.r} mm. μ = ${c1.mu}. ${layout} Find (a) the normal force and the braking torque with the drum turning counter-clockwise; (b) the same with the drum turning clockwise; (c) how far below the pivot the face would have to be for the brake to grip by itself; (d) the rate at which heat is made at ${c1.rpm} rev/min, both ways.`,
    fields: [
      force('normalCcw', 'Normal force, counter-clockwise', s1.ccw.N), torque('torqueCcw', 'Braking torque, counter-clockwise', s1.ccw.M),
      force('normalCw', 'Normal force, clockwise', s1.cw.N), torque('torqueCw', 'Braking torque, clockwise', s1.cw.M),
      field('height', 'Grips by itself with the face below the pivot by', 'mm', 'length', mm(height(s1.ccw.d)), 1),
      watts('heatCcw', 'Heat rate, counter-clockwise', s1.ccw.heat), watts('heatCw', 'Heat rate, clockwise', s1.cw.heat),
    ],
    methods: [{ name: 'Moments about the pivot', steps: [
      'Principle. Find which way the drum’s surface moves, then which way friction acts on the block. Then take moments about the pivot. Then M = μ N r and P = M ω.',
      '(a) The forces on the block: the body is the block. The top of the drum moves toward the pivot, so the block slips over the drum away from the pivot. Friction on the block acts toward the pivot. Friction on the drum acts away from the pivot, against its turning.',
      `Moments about the pivot, counter-clockwise positive: −${c1.F} × ${m3(c1.a)} + N × ${m3(c1.b)} − ${c1.mu} N × ${m3(c1.c)} = 0. So N (${m3(c1.b)} − ${n(muC1, 3)}) = ${product(pull1)}, and N = ${product(pull1)} / ${n(s1.ccw.arm, 3)} = ${F(s1.ccw.N)} N.`,
      'Friction’s moment is clockwise, the same way as the pull’s. Friction helps.',
      `M = ${c1.mu} × ${F(s1.ccw.N)} × ${m3(c1.r)} = ${T(s1.ccw.M)} N·m, against the rotation.`,
      `(b) Clockwise, friction on the block acts away from the pivot and fights the pull: N = ${product(pull1)} / ${n(s1.cw.arm, 3)} = ${F(s1.cw.N)} N, and M = ${c1.mu} × ${F(s1.cw.N)} × ${m3(c1.r)} = ${T(s1.cw.M)} N·m.`,
      `(c) The brake grips by itself when ${m3(c1.b)} − ${c1.mu} c is zero or less: c = ${m3(c1.b)} / ${c1.mu} = ${n(height(s1.ccw.d), 4)} m = ${sizeOf(height(s1.ccw.d))} mm, and only with the drum counter-clockwise.`,
      `(d) ω = ${c1.rpm} × π/30 = ${n(speedOf(c1.rpm), 2)} rad/s. Heat rate: ${T(s1.ccw.M)} × ${n(speedOf(c1.rpm), 2)} = ${n(s1.ccw.heat, 0)} W counter-clockwise and ${T(s1.cw.M)} × ${n(speedOf(c1.rpm), 2)} = ${n(s1.cw.heat, 0)} W clockwise.`,
      `Answer. Counter-clockwise: N = ${F(s1.ccw.N)} N, M = ${T(s1.ccw.M)} N·m, ${n(s1.ccw.heat, 0)} W. Clockwise: N = ${F(s1.cw.N)} N, M = ${T(s1.cw.M)} N·m, ${n(s1.cw.heat, 0)} W. Grips by itself at ${sizeOf(height(s1.ccw.d))} mm, drum counter-clockwise only.`,
      `What it means. The counter-clockwise drum gets ${ratio(s1.ccw.M / s1.cw.M)} times the torque of the clockwise one. The direction matters only because c is not zero: with the face level with the pivot both ways give ${T(both(c1, 0).ccw.M)} N·m.`,
    ] }],
    explanation: '',
  },
  {
    id: 'F07-P002', kind: 'worked', figure: 'p002Band', slip: 'Find the tight end from the way the drum turns, then balance the lever with the tension at its lever end.',
    prompt: `A simple band brake. One end of the band is on the pivot pin, the other on the lever b = ${c2.b} mm from the pivot. Pull F = ${c2.F} N at a = ${c2.a} mm. Drum radius r = ${c2.r} mm. Wrap ${c2.wrap}°. μ = ${c2.mu}. Going from the pin end, round the band, to the lever end is clockwise round the drum. Find (a) with the drum turning clockwise: which end is tight, the two tensions and the braking torque; (b) the same with the drum reversed; (c) the pull that gives ${c2.wanted} N·m each way; (d) the heat rates at ${c2.rpm} rev/min.`,
    fields: [
      force('tightCw', 'Tight tension, clockwise (pin end)', s2.cw.T1), force('slackCw', 'Slack tension, clockwise (lever end)', s2.cw.T2), torque('torqueCw', 'Braking torque, clockwise', s2.cw.M),
      force('tightCcw', 'Tight tension, counter-clockwise (lever end)', s2.ccw.T1), force('slackCcw', 'Slack tension, counter-clockwise (pin end)', s2.ccw.T2), torque('torqueCcw', 'Braking torque, counter-clockwise', s2.ccw.M),
      force('pullCw', `Pull for ${c2.wanted} N·m, slack end on the lever`, numberOf(want2.cw.pullN)), force('pullCcw', `Pull for ${c2.wanted} N·m, tight end on the lever`, numberOf(want2.ccw.pullN)),
      power('heatCw', 'Heat rate, clockwise', s2.cw.heat), power('heatCcw', 'Heat rate, counter-clockwise', s2.ccw.heat),
    ],
    methods: [{ name: 'Tight end, then the lever', steps: [
      'Principle. The tight end is where the drum’s surface runs in under the band. T₁/T₂ = e^(μθ). The lever holds only the lever end: F a = (lever-end tension) × b. M = (T₁ − T₂) r.',
      `Ratio: θ = ${c2.wrap}° = ${theta(c2.wrap)} rad, so e^(μθ) = e^(${c2.mu} × ${theta(c2.wrap)}) = ${ratio(s2.cw.ratio)} (carry ${n(s2.cw.ratio, 5)} into the next steps).`,
      '(a) Clockwise, the surface runs in at the pin end. So the pin end is tight and the lever end slack.',
      `Lever: ${c2.F} × ${m3(c2.a)} = T₂ × ${m3(c2.b)}, so T₂ = ${F(s2.cw.T2)} N. Then T₁ = ${n(s2.cw.ratio, 5)} × ${F(s2.cw.T2)} = ${F(s2.cw.T1)} N (keep an extra figure while working: ${n(s2.cw.T1, 2)} N).`,
      `M = (${n(s2.cw.T1, 2)} − ${n(s2.cw.T2, 2)}) × ${m3(c2.r)} = ${T(s2.cw.M)} N·m.`,
      `(b) Reversed, the lever end is tight: T₁ = ${F(s2.ccw.T1)} N, T₂ = ${F(s2.ccw.T1)} / ${n(s2.ccw.ratio, 5)} = ${F(s2.ccw.T2)} N, M = (${F(s2.ccw.T1)} − ${F(s2.ccw.T2)}) × ${m3(c2.r)} = ${T(s2.ccw.M)} N·m.`,
      `(c) For ${c2.wanted} N·m, T₁ − T₂ = M / r = ${product(c2.wanted / (c2.r / 1000))} N. Then T₂ = ${product(c2.wanted / (c2.r / 1000))} / (${n(s2.cw.ratio, 5)} − 1) = ${n(numberOf(want2.cw.slackTensionN), 1)} N and T₁ = ${F(numberOf(want2.cw.tightTensionN))} N. Slack end on the lever: F = ${n(numberOf(want2.cw.slackTensionN), 1)} × ${m3(c2.b)} / ${m3(c2.a)} = ${F(numberOf(want2.cw.pullN))} N. Tight end on the lever: F = ${n(numberOf(want2.ccw.tightTensionN), 1)} × ${m3(c2.b)} / ${m3(c2.a)} = ${F(numberOf(want2.ccw.pullN))} N.`,
      `(d) M × ω: ${T(s2.cw.M)} × ${n(speedOf(c2.rpm), 2)} = ${kW(s2.cw.heat)} kW clockwise, and ${T(s2.ccw.M)} × ${n(speedOf(c2.rpm), 2)} = ${kW(s2.ccw.heat)} kW counter-clockwise.`,
      `Answer. Clockwise: pin end tight, T₁ = ${F(s2.cw.T1)} N, T₂ = ${F(s2.cw.T2)} N, M = ${T(s2.cw.M)} N·m. Reversed: lever end tight, T₁ = ${F(s2.ccw.T1)} N, T₂ = ${F(s2.ccw.T2)} N, M = ${T(s2.ccw.M)} N·m. For ${c2.wanted} N·m: ${F(numberOf(want2.cw.pullN))} N or ${F(numberOf(want2.ccw.pullN))} N. Heat: ${kW(s2.cw.heat)} kW or ${kW(s2.ccw.heat)} kW.`,
      `What it means. Reversing the drum from clockwise to counter-clockwise divides the torque by ${ratio(s2.cw.ratio)}, the tension ratio. To get the same torque counter-clockwise you need ${ratio(s2.cw.ratio)} times the pull.`,
    ] }],
    explanation: '',
  },
  {
    id: 'F07-P003', kind: 'worked', figure: 'p003Rope', slip: 'Use the net pull W − S at the radius to the middle of the rope.',
    prompt: `A rope brake dynamometer. Dead weight W = ${c3.W} N, spring balance reading S = ${c3.S} N, drum ${c3.D} m across, rope ${c3.d} mm thick, ${c3.rpm} rev/min. Find the torque and the power absorbed. How much would leaving out the rope’s thickness change the answer? The rope makes one and a half turns: what is μ between rope and drum?`,
    fields: [
      torque('torque', 'Torque, M', s3.M), power('power', 'Power, P', s3.P), power('thin', 'Power leaving out the rope’s thickness', s3.thin),
      coefficient('mu', 'μ between rope and drum', numberOf(w3.inferredMu)),
    ],
    methods: [{ name: 'Two readings and the speed', steps: [
      'Principle. M = (W − S)(D + d)/2, P = M ω, and W/S = e^(μθ) for a rope that is slipping.',
      `Net pull on the rope: ${spring3} = ${s3.net} N. It acts at the middle of the rope: (${c3.D} + ${n(c3.d / 1000, 2)})/2 = ${n(s3.arm, 3)} m. So M = ${s3.net} × ${n(s3.arm, 3)} = ${T(s3.M)} N·m.`,
      `ω = ${c3.rpm} × π/30 = ${n(s3.omega, 2)} rad/s. P = ${n(s3.M, 2)} × ${n(s3.omega, 2)} = ${kW(s3.P)} kW, all turned into heat.`,
      `Check another way: one turn of the drum does ${s3.net} × π × ${n(2 * s3.arm, 2)} = ${n(numberOf(w3.workPerTurnJ), 0)} J of work, and there are ${n(c3.rpm / 60, 3)} turns a second.`,
      `Without the rope’s thickness: ${s3.net} × ${n(c3.D / 2, 3)} × ${n(s3.omega, 2)} = ${kW(s3.thin)} kW, which is ${n((100 * (s3.P - s3.thin)) / s3.P, 1)} % low.`,
      `θ = ${c3.turns} × 2π = ${n(s3.theta, 3)} rad. μ = ln(${c3.W}/${c3.S}) / ${n(s3.theta, 3)} = ln(${n(c3.W / c3.S, 2)}) / ${n(s3.theta, 3)} = ${mu(numberOf(w3.inferredMu))}.`,
      `Answer. M = ${T(s3.M)} N·m, P = ${kW(s3.P)} kW (${kW(s3.thin)} kW without the rope’s thickness), μ = ${mu(numberOf(w3.inferredMu))}.`,
      'What it means. The dynamometer gave two forces and a speed. The power came from a calculation. Leaving out the thickness of the rope makes a small but real error.',
    ] }],
    explanation: '',
  },
];

// ---- Practice problems ---------------------------------------------------------------------------------------------------------------

const answers4 = { N: s4.ccw.N, ccw: pullFor(c4, c4.c, 'ccw'), cw: pullFor(c4, c4.c, 'cw') };
const pulls5 = { pin: bandPull(c5, 'cw'), lever: bandPull(c5, 'ccw') };
const SWAPPED4 = 'Friction helps with the drum counter-clockwise, so that way needs the smaller pull.';
const SWAPPED5 = 'The drum running in at the pin end makes the pin end tight, so the lever holds the slack end.';
const RADIUS = 'Use the radius, not the diameter.';
const HELPS_BALANCE = 'Friction helps with the drum counter-clockwise: F a = N (b − μ c).';
const FIGHTS_BALANCE = 'Friction fights with the drum clockwise: F a = N (b + μ c).';
const GRIP_ZERO = 'The brake grips by itself when b − μ c reaches zero.';

export const practice: readonly GearProblem[] = [
  {
    id: 'F07-P004', kind: 'practice', figure: 'p004Block', slip: 'Start from the torque, then take moments about the pivot.',
    prompt: `A block brake must give ${c4.M} N·m. Drum radius ${c4.r} mm; μ = ${c4.mu.toFixed(2)}; the pull is at ${c4.a} mm, the block at ${c4.b} mm, the face ${c4.c} mm below the pivot. ${layout} Find the normal force, and the pull needed with the drum counter-clockwise and with it clockwise.`,
    fields: [force('normal', 'Normal force', answers4.N), force('pullCcw', 'Pull, drum counter-clockwise', answers4.ccw), force('pullCw', 'Pull, drum clockwise', answers4.cw)],
    hint: hintOf('F07-P004'),
    methods: [{ name: 'Torque first', steps: [
      `N = ${c4.M} / (${c4.mu.toFixed(2)} × ${m3(c4.r)}) = ${n(answers4.N, 1)} N.`,
      `Counter-clockwise, friction helps: F = ${n(answers4.N, 1)} × (${m3(c4.b)} − ${m3(c4.mu * c4.c)}) / ${m3(c4.a)} = ${F(answers4.ccw)} N.`,
      `Clockwise, friction fights: F = ${n(answers4.N, 1)} × (${m3(c4.b)} + ${m3(c4.mu * c4.c)}) / ${m3(c4.a)} = ${F(answers4.cw)} N.`,
    ] }],
    explanation: `N = ${F(answers4.N)} N; pull ${F(answers4.ccw)} N counter-clockwise, ${F(answers4.cw)} N clockwise.`,
    advice: {
      normal: wrong('Start from the torque: N = M / (μ r).'),
      pullCcw: wrong(HELPS_BALANCE, [answers4.cw, SWAPPED4]),
      pullCw: wrong(FIGHTS_BALANCE, [answers4.ccw, SWAPPED4]),
    },
  },
  {
    id: 'F07-P005', kind: 'practice', slip: 'Find the two tensions first, then give the lever the end it holds.',
    prompt: `A simple band brake must give ${c5.M} N·m. Drum radius ${c5.r} mm; wrap ${c5.wrap}°; μ = ${c5.mu.toFixed(2)}; pull at ${c5.a} mm; the band’s lever end ${c5.b} mm from the pivot. Find the two tensions, and the pull when the drum’s surface runs in under the band at the pin end, and when it runs in at the lever end.`,
    fields: [force('tight', 'Tight tension', s5.cw.T1), force('slack', 'Slack tension', s5.cw.T2), force('pullPin', 'Pull, drum running in at the pin end', pulls5.pin), force('pullLever', 'Pull, drum running in at the lever end', pulls5.lever)],
    hint: hintOf('F07-P005'),
    methods: [{ name: 'Tensions first', steps: [
      `θ = ${c5.wrap}° = ${theta(c5.wrap)} rad, so e^(μθ) = ${ratio(s5.cw.ratio)}. T₁ − T₂ = ${c5.M} / ${m3(c5.r)} = ${product(c5.M / (c5.r / 1000))} N.`,
      `So T₂ = ${product(c5.M / (c5.r / 1000))} / (${n(s5.cw.ratio, 4)} − 1) = ${n(s5.cw.T2, 1)} N and T₁ = ${F(s5.cw.T1)} N.`,
      `Running in at the pin end, the lever holds the slack end: F = ${n(s5.cw.T2, 2)} × ${m3(c5.b)} / ${m3(c5.a)} = ${F(pulls5.pin)} N.`,
      `Running in at the lever end, it holds the tight end: F = ${n(s5.cw.T1, 2)} × ${m3(c5.b)} / ${m3(c5.a)} = ${F(pulls5.lever)} N.`,
    ] }],
    explanation: `T₁ = ${F(s5.cw.T1)} N, T₂ = ${F(s5.cw.T2)} N; pull ${F(pulls5.pin)} N or ${F(pulls5.lever)} N.`,
    advice: {
      tight: wrong('T₁ − T₂ = M / r and T₁/T₂ = e^(μθ), with θ in radians.'),
      slack: wrong('T₁ − T₂ = M / r and T₁/T₂ = e^(μθ), with θ in radians.'),
      pullPin: wrong('The lever holds whichever end is fixed to it.', [pulls5.lever, SWAPPED5]),
      pullLever: wrong('The lever holds whichever end is fixed to it.', [pulls5.pin, SWAPPED5]),
    },
  },
  {
    id: 'F07-P006', kind: 'practice', slip: 'Use the net pull W − S at the radius to the middle of the rope.',
    prompt: `A rope brake. Dead weight ${c6.W} N, spring balance ${c6.S} N, drum ${c6.D} m, rope ${c6.d} mm thick, ${c6.rpm} rev/min. The rope makes one turn. Find the torque; the power absorbed, with and without the rope’s thickness; and μ.`,
    fields: [torque('torque', 'Torque', s6.M), power('power', 'Power', s6.P), power('thin', 'Power leaving out the rope’s thickness', s6.thin), coefficient('mu', 'μ', numberOf(s6.d.inferredMu))],
    hint: hintOf('F07-P006'),
    methods: [{ name: 'Two readings and the speed', steps: [
      `W − S = ${s6.net} N; (D + d)/2 = ${n(s6.arm, 4)} m; M = ${s6.net} × ${n(s6.arm, 4)} = ${T(s6.M)} N·m.`,
      `ω = ${c6.rpm} × π/30 = ${n(s6.omega, 2)} rad/s; P = ${n(s6.M, 3)} × ${n(s6.omega, 3)} = ${kW(s6.P)} kW. Without the thickness: ${s6.net} × ${n(c6.D / 2, 3)} × ${n(s6.omega, 3)} = ${kW(s6.thin)} kW.`,
      `μ = ln(${c6.W}/${c6.S}) / (2π) = ${mu(numberOf(s6.d.inferredMu))}.`,
    ] }],
    explanation: `M = ${T(s6.M)} N·m; P = ${kW(s6.P)} kW (${kW(s6.thin)} kW without the thickness); μ = ${mu(numberOf(s6.d.inferredMu))}.`,
    advice: {
      torque: wrong('The radius to the middle of the rope is (D + d)/2.'),
      power: wrong('P = M ω, with ω in rad/s.', [double6.P / 1000, RADIUS]),
      thin: wrong('Without the thickness the radius is D/2.', [double6.thin / 1000, RADIUS]),
      mu: wrong('μ = ln(W/S)/θ, with θ in radians.', [numberOf(s6.d.inferredMu) * 2 * Math.PI, 'θ is in radians: one turn is 2π.']),
    },
  },
  {
    id: 'F07-P007', kind: 'practice', figure: 'p007Block', slip: 'Work out b − μ c for each case first.',
    prompt: `A block brake: pull ${c7.F} N at ${c7.a} mm, block at ${c7.b} mm, face ${c7.c} mm below the pivot, drum radius ${c7.r} mm, μ = ${c7.mu.toFixed(2)}. ${layout} (a) Find N and the torque both ways. (b) How far below the pivot would the face have to be for the brake to grip by itself? What μ would make it grip by itself with the face at ${c7.c} mm? (c) The face is lowered to ${c7.lowered} mm below the pivot. Find the torque with the drum counter-clockwise, and compare it with a face level with the pivot. What happens if a new lining raises μ to ${c7.newMu}?`,
    fields: [
      force('normalCcw', '(a) Counter-clockwise: N', s7.ccw.N), torque('torqueCcw', '(a) Counter-clockwise: torque', s7.ccw.M),
      force('normalCw', '(a) Clockwise: N', s7.cw.N), torque('torqueCw', '(a) Clockwise: torque', s7.cw.M),
      field('height', '(b) Height below the pivot', 'mm', 'length', mm(height(s7.ccw.d)), 0),
      coefficient('mu', '(b) μ', numberOf(s7.ccw.d.selfLockMu)),
      torque('torqueLow', `(c) Torque, face at ${c7.lowered} mm`, numberOf(low7.brakingTorqueNm)),
      field('times', '(c) How many times the torque with a level face', '', 'ratio', numberOf(low7.selfEnergisingFactor), 0),
      choice('lining', `(c) With μ = ${c7.newMu}`, ['still needs a pull', 'grips by itself'], new7.frictionRole === 'self-locking' ? 1 : 0),
    ],
    hint: hintOf('F07-P007'),
    methods: [{ name: 'The arm b − μ c', steps: [
      `(a) F a = ${c7.F} × ${m3(c7.a)} = ${product(c7.F * (c7.a / 1000))} N·m. Counter-clockwise, friction helps: N = ${product(c7.F * (c7.a / 1000))} / ${n(s7.ccw.arm, 3)} = ${F(s7.ccw.N)} N, M = ${c7.mu.toFixed(2)} × ${F(s7.ccw.N)} × ${m3(c7.r)} = ${T(s7.ccw.M)} N·m. Clockwise: N = ${product(c7.F * (c7.a / 1000))} / ${n(s7.cw.arm, 3)} = ${F(s7.cw.N)} N, M = ${T(s7.cw.M)} N·m.`,
      `(b) The brake grips by itself when b − μ c reaches zero. With μ = ${c7.mu.toFixed(2)} that needs c = b/μ = ${c7.b} / ${c7.mu.toFixed(2)} = ${n(mm(height(s7.ccw.d)), 0)} mm. With the face where it is, ${c7.c} mm below the pivot, it would need μ = b/c = ${c7.b}/${c7.c} = ${mu(numberOf(s7.ccw.d.selfLockMu))}, far above any coefficient used in this topic.`,
      `(c) b − μ c = ${m3(c7.b)} − ${m3(c7.mu * c7.lowered)} = ${n(numberOf(low7.leverArmOfNormalM), 3)} m, so N = ${F(numberOf(low7.normalForceN))} N and M = ${T(numberOf(low7.brakingTorqueNm))} N·m. With the face level with the pivot, N = ${F(numberOf(level7.normalForceN))} N and M = ${T(numberOf(level7.brakingTorqueNm))} N·m, so the face at ${c7.lowered} mm gives ${n(numberOf(low7.selfEnergisingFactor), 0)} times as much torque.`,
      `With μ = ${c7.newMu}, b − μ c = ${n(numberOf(new7.leverArmOfNormalM), 3)} m: the brake grips by itself.`,
    ] }],
    explanation: `So close to the limit, a small change of lining turns a strong brake into one that jams.`,
    advice: {
      normalCcw: wrong(HELPS_BALANCE), torqueCcw: wrong('M = μ N r, with N from the balance with friction helping.'),
      normalCw: wrong(FIGHTS_BALANCE), torqueCw: wrong('M = μ N r, with N from the balance with friction fighting.'),
      height: wrong(GRIP_ZERO), mu: wrong(GRIP_ZERO),
      torqueLow: wrong('Work out b − μ c for the new face height first.'),
      times: wrong('Compare with the face level with the pivot, where c = 0.'),
      lining: ['Work out b − μ c first. It is now below zero.', ''],
    },
  },
];

// ---- Assessment ----------------------------------------------------------------------------------------------------------------------

export const ASSESSMENT_NOTE = 'Eight questions, two for each thing you set out to learn. Answer one at a time. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.';
export const SOLVE_NOTE: readonly string[] = [
  'Five methods are taught here, each with a worked problem and at least one practice problem: the block brake (which way friction acts, moments about the pivot, braking torque, both directions); when a block brake grips by itself; the band brake (the tight end, the tensions, the torque and the pull); the rope brake (torque, power, and the coefficient of friction from two readings); and the rate at which heat is made.',
  'How answers are checked: each number has a small allowance (about 1 % for forces, torques and powers). A direction or a yes/no is checked on its own. Type answers in the unit shown beside the box.',
];

const question = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], slip: string, explanation: string,
  advice: NonNullable<GearProblem['advice']>, figure?: string): GearProblem =>
  ({ id, kind: 'item', lo, prompt, fields, slip, explanation, advice, hint: hintOf(id), ...(figure ? { figure } : {}) });

const HELPED = 'You took friction as helping. Clockwise, the drum drags the block away from the pivot, which eases it off.';
const LEFT_OUT = 'You left out friction’s moment about the pivot.';
const BELOW = 'With the pivot below the face, the helping direction is clockwise.';
const LEVER_SLACK = 'The lever end is slack here: the band is tight where the drum runs in under it, at the pin end.';
const SMALLER = 'With the slack end on the lever it holds T₂, so it needs the smaller pull.';
const helped101 = s101.ccw;

export const items: readonly GearProblem[] = [
  question('F07-P101', 'LO1',
    `A block brake: pull ${c101.F} N at ${c101.a} mm from the pivot, block at ${c101.b} mm, face ${c101.c} mm below the pivot, drum radius ${c101.r} mm, μ = ${c101.mu.toFixed(2)}. ${layout} The drum turns clockwise at ${c101.rpm} rev/min.`,
    [
      choice('onBlock', 'Friction on the block acts', SIDES, s101.cw.d.frictionOnBlock === 'toward-pivot' ? 0 : 1),
      choice('onDrum', 'Friction on the drum acts', SIDES, s101.cw.d.frictionOnDrum === 'toward-pivot' ? 0 : 1),
      force('normal', 'Normal force', s101.cw.N), torque('torque', 'Braking torque', s101.cw.M), power('heat', 'Heat rate', s101.cw.heat),
    ],
    'Find which way the top of the drum moves, then take moments about the pivot.',
    `Friction on the block acts away from the pivot, and on the drum toward the pivot, against its turning. N = ${product(c101.F * (c101.a / 1000))} / (${m3(c101.b)} + ${m3(c101.mu * c101.c)}) = ${F(s101.cw.N)} N; M = ${c101.mu.toFixed(2)} × ${F(s101.cw.N)} × ${m3(c101.r)} = ${T(s101.cw.M)} N·m; heat rate ${T(s101.cw.M)} × ${n(speedOf(c101.rpm), 2)} = ${kW(s101.cw.heat)} kW.`,
    {
      onBlock: ['That is the friction on the drum. On the block, friction acts the way the drum’s surface moves.', ''],
      onDrum: ['', 'Friction on the drum acts against its turning, the opposite way to the friction on the block.'],
      normal: wrong('Here friction fights the pull: F a = N (b + μ c).', [helped101.N, HELPED]),
      torque: wrong('M = μ N r.', [helped101.M, HELPED]),
      heat: wrong('Heat rate P = M ω, with ω in rad/s. The box is in kW.'),
    }, 'p101Block'),
  question('F07-P102', 'LO1',
    `A block brake must give ${c102.M} N·m. Drum radius ${c102.r} mm, μ = ${c102.mu}, pull at ${c102.a} mm, block at ${c102.b} mm, face ${c102.c} mm below the pivot. ${layout}`,
    [force('pullCcw', 'Pull with the drum counter-clockwise', pull102.ccw), force('pullCw', 'Pull with the drum clockwise', pull102.cw)],
    'First N = M / (μ r), then take moments about the pivot.',
    `N = ${c102.M} / (${c102.mu} × ${m3(c102.r)}) = ${F(s102.ccw.N)} N. Counter-clockwise F = ${F(s102.ccw.N)} × (${m3(c102.b)} − ${n((c102.mu * c102.c) / 1000, 4)}) / ${m3(c102.a)} = ${F(pull102.ccw)} N; clockwise F = ${F(s102.cw.N)} × (${m3(c102.b)} + ${n((c102.mu * c102.c) / 1000, 4)}) / ${m3(c102.a)} = ${F(pull102.cw)} N.`,
    {
      pullCcw: wrong('First N = M / (μ r). Counter-clockwise, friction helps: F a = N (b − μ c).',
        [pull102.cw, 'That is the clockwise pull. Counter-clockwise, friction helps, so less pull is needed.'], [pull102.level, LEFT_OUT]),
      pullCw: wrong(FIGHTS_BALANCE, [pull102.level, LEFT_OUT]),
    }, 'p102Block'),
  question('F07-P103', 'LO2',
    `A block brake: pull ${c103.F} N at ${c103.a} mm, block at ${c103.b} mm, face ${c103.c} mm below the pivot, drum radius ${c103.r} mm, μ = ${c103.mu.toFixed(2)}. ${layout} A new lining has μ = ${c103.newMu.toFixed(2)}.`,
    [
      choice('helps', 'With the drum turning which way does friction help?', SENSES, s103.ccw.d.frictionRole === 'helps' ? 0 : 1),
      field('times', 'How many times larger is N that way than the other way?', '', 'ratio', ratio103, 3),
      field('height', 'How far below the pivot would the face have to be for the brake to grip by itself?', 'mm', 'length', mm(height(s103.ccw.d)), 0),
      choice('grips', 'With the new lining, does the brake grip by itself now?', YES_NO, new103.frictionRole === 'self-locking' ? 0 : 1),
      torque('torque', 'With the new lining, braking torque with the drum turning the helping way', numberOf(new103.brakingTorqueNm)),
    ],
    'Friction helps when it turns the lever the same way as the pull.',
    `Counter-clockwise. N = ${product(c103.F * (c103.a / 1000))} / ${n(s103.ccw.arm, 2)} = ${F(s103.ccw.N)} N that way and ${product(c103.F * (c103.a / 1000))} / ${n(s103.cw.arm, 2)} = ${F(s103.cw.N)} N the other way: ${ratio(ratio103)} times. It grips by itself at c = b/μ = ${n(mm(height(s103.ccw.d)), 0)} mm. With μ = ${c103.newMu.toFixed(2)} it does not yet (it would at μ = ${trimmed(numberOf(s103.ccw.d.selfLockMu), 2)}), and the torque is ${T(numberOf(new103.brakingTorqueNm))} N·m.`,
    {
      helps: ['', 'Clockwise, the top of the drum moves away from the pivot, and friction works against the pull.'],
      times: wrong('N = F a / (b − μ c) one way and F a / (b + μ c) the other.', [s103.ccw.N / numberOf(level103.normalForceN), 'Compare the two ways of turning with each other, not with a level face.']),
      height: wrong(GRIP_ZERO),
      grips: [`b − μ c = ${n(c103.b / 1000, 2)} − ${n((c103.newMu * c103.c) / 1000, 2)} = ${n(numberOf(new103.leverArmOfNormalM), 2)} m, still above zero, so a pull is still needed.`, ''],
      torque: wrong('Use the new μ in N = F a / (b − μ c), then M = μ N r.'),
    }, 'p103Block'),
  question('F07-P104', 'LO2',
    `The lever of a block brake is cranked so that the pivot is ${c104.below} mm below the rubbing face. The pivot is still at the left end of the lever, with the block on top of the drum and the pull downward at the right end. Pull ${c104.F} N at ${c104.a} mm, block at ${c104.b} mm, drum radius ${c104.r} mm, μ = ${c104.mu.toFixed(2)}.`,
    [
      choice('helps', 'With the drum turning which way does friction help now?', SENSES, s104.cw.d.frictionRole === 'helps' ? 1 : 0),
      torque('torqueCw', 'Braking torque, drum clockwise', s104.cw.M), torque('torqueCcw', 'Braking torque, drum counter-clockwise', s104.ccw.M),
      field('height', 'How far below the face would the pivot have to be for the brake to grip by itself?', 'mm', 'length', mm(height(s104.cw.d)), 1),
    ],
    'Friction’s line is now above the pivot, so its moment has changed sense.',
    `Clockwise helps. N = ${product(c104.F * (c104.a / 1000))} / (${m3(c104.b)} − ${m3(c104.mu * c104.below)}) = ${F(s104.cw.N)} N and M = ${T(s104.cw.M)} N·m clockwise; N = ${product(c104.F * (c104.a / 1000))} / (${m3(c104.b)} + ${m3(c104.mu * c104.below)}) = ${F(s104.ccw.N)} N and M = ${T(s104.ccw.M)} N·m counter-clockwise. It grips by itself when the pivot is b/μ = ${sizeOf(height(s104.cw.d))} mm below the face.`,
    {
      helps: ['Friction’s line is now above the pivot, so its moment has changed sense.', ''],
      torqueCw: wrong('F a = N (b − μ c) when friction helps and N (b + μ c) when it fights.', [s104.ccw.M, BELOW]),
      torqueCcw: wrong('F a = N (b − μ c) when friction helps and N (b + μ c) when it fights.', [s104.cw.M, BELOW]),
      height: wrong('The brake grips by itself when b − μ c is zero or less, with c the distance between pivot and face.'),
    }, 'p104Cranked'),
  question('F07-P105', 'LO3',
    `A simple band brake: pull ${c105.F} N at ${c105.a} mm, the band’s lever end ${c105.b} mm from the pivot, drum radius ${c105.r} mm, wrap ${c105.wrap}°, μ = ${c105.mu.toFixed(2)}. The drum’s surface runs in under the band at the pin end.`,
    [
      choice('end', 'Which end is tight?', ['the pin end', 'the lever end'], s105.cw.d.tightEnd === 'pin' ? 0 : 1),
      force('tight', 'Tight tension', s105.cw.T1), force('slack', 'Slack tension', s105.cw.T2), torque('torque', 'Braking torque', s105.cw.M),
    ],
    'The band is tight where the drum runs in under it.',
    `T₂ = ${c105.F} × ${c105.a} / ${c105.b} = ${F(s105.cw.T2)} N. θ = ${theta(c105.wrap)} rad, e^(μθ) = ${n(s105.cw.ratio, 4)}, T₁ = ${n(s105.cw.ratio, 4)} × ${F(s105.cw.T2)} = ${F(s105.cw.T1)} N. M = (${n(s105.cw.T1, 1)} − ${F(s105.cw.T2)}) × ${m3(c105.r)} = ${T(s105.cw.M)} N·m.`,
    {
      end: ['', LEVER_SLACK],
      tight: wrong('T₁ = T₂ e^(μθ), with θ in radians.', [degrees105, `Change ${c105.wrap}° to radians first.`]),
      slack: wrong('The lever holds the slack end here: T₂ = F a / b.'),
      torque: wrong('M = (T₁ − T₂) r.', [s105.ccw.M, LEVER_SLACK]),
    }),
  question('F07-P106', 'LO3',
    `A simple band brake must give ${c106.M} N·m. Drum radius ${c106.r} mm, wrap ${c106.wrap}°, μ = ${c106.mu}, pull at ${c106.a} mm, the band’s lever end ${c106.b} mm from the pivot.`,
    [force('pullSlack', 'Pull when the slack end is on the lever', pull106.slack), force('pullTight', 'Pull when the tight end is on the lever', pull106.tight)],
    'Find the two tensions first, then give the lever the end it holds.',
    `θ = ${theta(c106.wrap)} rad, e^(μθ) = ${ratio(s106.cw.ratio)}. With T₁ − T₂ = ${F(c106.M / (c106.r / 1000))} N, T₂ = ${n(s106.cw.T2, 1)} N and T₁ = ${n(s106.cw.T1, 1)} N. Slack end on the lever: ${n(s106.cw.T2, 1)} × ${c106.b} / ${c106.a} = ${F(pull106.slack)} N. Tight end on the lever: ${n(s106.cw.T1, 1)} × ${c106.b} / ${c106.a} = ${F(pull106.tight)} N.`,
    {
      pullSlack: wrong('T₁ − T₂ = M / r and T₁/T₂ = e^(μθ); the lever holds the end that is fixed to it.', [pull106.tight, SMALLER]),
      pullTight: wrong('T₁ − T₂ = M / r and T₁/T₂ = e^(μθ); the lever holds the end that is fixed to it.', [pull106.slack, SMALLER]),
    }),
  question('F07-P107', 'LO4',
    `A rope brake: dead weight ${c107.W} N, spring balance ${c107.S} N, drum ${c107.D * 1000} mm, rope ${c107.d} mm thick, ${c107.rpm} rev/min.`,
    [torque('torque', 'Torque', s107.M), power('power', 'Power absorbed', s107.P)],
    'Use the net pull W − S at the radius to the middle of the rope.',
    `M = (${c107.W} − ${c107.S}) × (${n(c107.D, 3)} + ${n(c107.d / 1000, 3)})/2 = ${s107.net} × ${n(s107.arm, 3)} = ${n(s107.M, 2)} N·m, or ${T(s107.M)} N·m to one decimal. ω = ${n(s107.omega, 3)} rad/s. P = ${n(s107.M, 2)} × ${n(s107.omega, 3)} = ${n(s107.P, 0)} W = ${kW(s107.P)} kW.`,
    {
      torque: wrong('The radius to the middle of the rope is (D + d)/2.'),
      power: wrong('P = M ω, with ω = 2π × the speed in rev/min ÷ 60.',
        [slip107.thin / 1000, 'Include the rope’s thickness: its tension acts along its middle.'], [slip107.weight / 1000, 'Use W − S, not W.'], [slip107.diameter / 1000, RADIUS]),
    }),
  question('F07-P108', 'LO4',
    `A rope brake reads ${c108.W} N on the dead weight and ${c108.S} N on the spring balance. The rope makes two turns. Drum ${c108.D * 1000} mm, rope ${c108.d} mm thick, ${c108.rpm} rev/min.`,
    [
      coefficient('mu', 'μ between rope and drum', numberOf(s108.d.inferredMu)), power('power', 'Power absorbed', s108.P),
      choice('direct', 'Does the dynamometer measure that power directly?', YES_NO, 1),
    ],
    'W/S = e^(μθ), then P = M ω.',
    `θ = ${n(s108.theta, 3)} rad; μ = ln(${trimmed(c108.W / c108.S, 2)})/${n(s108.theta, 3)} = ${mu(numberOf(s108.d.inferredMu))}. M = ${s108.net} × ${n(s108.arm, 3)} = ${trimmed(s108.M, 1)} N·m; ω = ${n(s108.omega, 2)} rad/s; P = ${kW(s108.P)} kW. It does not measure the power directly: it measures two forces and the speed, and the power is worked out.`,
    {
      mu: wrong(`W/S = e^(μθ), with θ = ${c108.turns} × 2π.`, [slip108.turns, 'θ must be in radians: two turns are 4π.'], [slip108.one, 'Two turns, not one.']),
      power: wrong('P = (W − S)(D + d)/2 × ω.'),
      direct: ['It measures two forces and a speed. The power is calculated from them.', ''],
    }),
];
