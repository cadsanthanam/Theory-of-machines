// D10 worked examples, practice and questions. The wording is the audited lesson manuscript (draft/content.md), with point
// and link numbers written as subscripts. Every number a learner reads or is marked against is computed from model.ts and
// compared with draft/fixtures.json by tests/content.test.ts. A wrong answer quoted in feedback is the model on wrong
// inputs, or the same plain arithmetic.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { singleBody, slenderBarInertiaKgM2 } from './model';
import type { D10Params, D10Query, Vec } from './model';
import { DEG, decimalsFor, fig, paramsOf, queryOf, sig, turnOf } from './view';

// ---- The cases, as inputs of the model.
export interface PinCase { readonly params: D10Params; readonly thetaDeg: number }
export interface BarCase { readonly massKg: number; readonly lengthM: number; readonly accelerationMS2: Vec; readonly angularAccelerationRadS2: number }

const preset = paramsOf({ speedRadS: 100, load: false, plane: 'horizontal' });
const linkage = (crankMm: number, couplerMm: number, rockerMm: number, frameMm: number, speedRadS: number, coupler: number, rocker: number, change: Partial<D10Params> = {}, crank = 0): D10Params => ({
  crankM: crankMm / 1000, couplerM: couplerMm / 1000, rockerM: rockerMm / 1000, frameM: frameMm / 1000, branch: 1, crankSpeedRadPerS: speedRadS, crankMassKg: crank,
  couplerMassKg: coupler, couplerInertiaKgM2: slenderBarInertiaKgM2(coupler, couplerMm / 1000),
  rockerMassKg: rocker, rockerInertiaKgM2: slenderBarInertiaKgM2(rocker, rockerMm / 1000), plane: 'horizontal', rockerLoadCoupleNm: 0, ...change,
});
const P004_PARAMS = linkage(50, 120, 100, 150, 40, 0.4, 0.3, { rockerLoadCoupleNm: -3 });
const P103_PARAMS = linkage(40, 100, 90, 110, 60, 0.3, 0.25);
const P104_PARAMS = linkage(45, 110, 85, 120, 6, 0.35, 0.28, { plane: 'vertical' }, 0.2);
const P106_PARAMS = linkage(50, 120, 100, 150, 0, 0, 0, { rockerLoadCoupleNm: -4 });

export const CASES = {
  P001: { params: preset, thetaDeg: 90 },
  P002: { params: { ...preset, plane: 'vertical', crankSpeedRadPerS: 10 }, thetaDeg: 90 },
  P003: { params: preset, thetaDeg: 180 },
  P004: { params: P004_PARAMS, thetaDeg: 45 },
  P005: { params: { ...preset, crankSpeedRadPerS: 0, rockerLoadCoupleNm: -1.5 }, thetaDeg: 90 },
  P006: { params: { ...preset, crankSpeedRadPerS: 50, rockerLoadCoupleNm: -1.5 }, thetaDeg: 90 },
  P103: { params: P103_PARAMS, thetaDeg: 60 },
  P104: { params: P104_PARAMS, thetaDeg: 200 },
  P105: { params: { ...preset, rockerLoadCoupleNm: 1 }, thetaDeg: 300 },
  P106: { params: P106_PARAMS, thetaDeg: 45 },
  P107: { params: { ...preset, crankSpeedRadPerS: 150 }, thetaDeg: 90 },
  P108: { params: { ...preset, rockerLoadCoupleNm: -1.5 }, thetaDeg: 90 },
} as const satisfies Readonly<Record<string, PinCase>>;
export const BARS = {
  P101: { massKg: 0.3, lengthM: 0.09, accelerationMS2: [-40, 25], angularAccelerationRadS2: -1500 },
  P102: { massKg: 0.25, lengthM: 0.1, accelerationMS2: [5, -120], angularAccelerationRadS2: 800 },
} as const satisfies Readonly<Record<string, BarCase>>;

// ---- The model's answers.
const at = (c: PinCase, change: Partial<D10Params> = {}): D10Query => queryOf({ ...c.params, ...change }, c.thetaDeg * DEG);
const bar = (b: BarCase) => {
  const inertia = slenderBarInertiaKgM2(b.massKg, b.lengthM);
  return { inertia, ...singleBody(b.massKg, b.accelerationMS2, inertia, b.angularAccelerationRadS2) };
};

// Plain arithmetic of the taught solution on the model's vectors.
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]];
const times = (k: number, p: Vec): Vec => [k * p[0], k * p[1]];
const cross = (p: Vec, q: Vec): number => p[0] * q[1] - p[1] * q[0];
const size = (p: Vec): number => Math.hypot(p[0], p[1]);
/** The numbers of the rocker-first solution that the model does not report one by one. */
function steps(c: PinCase) {
  const q = at(c), O4: Vec = [c.params.frameM, 0];
  const P3 = add(q.weights.coupler, q.inertiaForce3.vectorN), P4 = add(q.weights.rocker, q.inertiaForce4.vectorN);
  const C3 = q.inertiaCouple3Nm, C4 = q.inertiaCouple4Nm + c.params.rockerLoadCoupleNm;
  const u = sub(q.B, O4), w = sub(q.B, q.A), G4 = sub(q.G4, O4), G3 = sub(q.G3, q.A);
  const crossG4 = cross(G4, P4), crossG3 = cross(G3, P3), k1 = crossG4 + C4, k2 = -(crossG3 + C3);
  return { q, O4, P3, P4, C3, C4, u, w, G3, G4, crossG3, crossG4, k1, k2, D: cross(u, w), nx: k1 * w[0] - u[0] * k2, ny: k1 * w[1] - u[1] * k2 };
}

// ---- Words for numbers.
const s4 = (x: number) => sig(x, 4);
const plus = (x: number) => (x > 0 ? '+' : '') + s4(x);
/** A vector part: a whole number is written whole, anything else to four significant figures. */
const part = (x: number) => (Math.abs(x - Math.round(x)) < 1e-9 ? fig(x, 0) : s4(x));
const pair = (p: Vec) => `(${part(p[0])}, ${part(p[1])})`;
/** A place or an arrow of the linkage, in millimetres. */
const mm = (p: Vec) => pair(times(1000, p));

// ---- Fields and feedback.
/** A number marked within atol + rtol of its size, printed to three significant figures. */
const field = (id: string, label: string, unit: string, expected: number, atol: number, rtol: number): NumberField =>
  num(id, label, unit, expected, decimalsFor(expected), { abs: atol + rtol * Math.abs(expected) });
const force = (id: string, label: string, expected: number, rtol = 0.02) => field(id, label, 'N', expected, 0.01, rtol);
const torque = (id: string, label: string, expected: number, rtol = 0.02) => field(id, label, 'N·m', expected, 0.001, rtol);
const wrong = (otherwise: string, ...slips: (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

export const TITLES: Readonly<Record<string, string>> = {
  'D10-P001': 'The linkage at speed', 'D10-P002': 'Standing upright at low speed', 'D10-P003': 'The crank at 180°', 'D10-P004': 'A new linkage with a load',
  'D10-P005': 'Turned very slowly against a load', 'D10-P006': 'Half speed with the load',
  'D10-P101': 'The inertia load of a rocker', 'D10-P102': 'Where does it act?', 'D10-P103': 'A force at B and the torque', 'D10-P104': 'An upright linkage',
  'D10-P105': 'The torque from a power balance', 'D10-P106': 'A slow turn against a load', 'D10-P107': 'A faster crank', 'D10-P108': 'Over one turn',
};

const loadPower105 = at(CASES.P105).loadPowerW;
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D10-P003': ['Start with the rocker about O₄: the force at O₄ drops out. After F₄₃, use one force sum for each link, then T = −A × F₃₂.', 'The rocker’s inertia couple is counter-clockwise here, because α₄ is clockwise.'],
  'D10-P004': ['Add the load couple to the rocker’s inertia couple before you take moments; the load is clockwise, so it is −3 N·m.', 'In the power check the load takes power: M₄ ω₄ is negative.'],
  'D10-P006': ['Half the speed gives a quarter of the inertia forces; the load part does not change with speed.', 'Add force parts, x with x and y with y, not sizes.'],
  'D10-P101': ['I = m L² / 12 for a uniform bar, with L in metres.', 'Both the force and the couple point against: −m a_G and −I α.'],
  'D10-P102': ['The inertia force always acts at the mass centre.', 'The couple is −I α with I = m L² / 12.'],
  'D10-P103': ['Rocker about O₄ and coupler about A give two equations for the two parts of F₄₃.', 'T = −A × F₃₂, with F₃₂ = F₄₃ + the coupler’s inertia force.'],
  'D10-P104': ['Upright, add each link’s weight to its inertia force: P = m g − m a_G.', 'The frame also carries the crank’s weight: F₁₂ = −F₃₂ − m₂ g.'],
  'D10-P105': ['T ω₂ + M₄ ω₄ = sum of m a_G · v_G + I α ω.', `Here M₄ ω₄ = 1.0 × (${sig(loadPower105, 4)}) W: the load takes power.`],
  'D10-P106': ['Turning slowly, T ω₂ + M₄ ω₄ = 0.', 'ω₄ / ω₂ = 0.9813 / 8.'],
  'D10-P107': ['At a fixed angle, forces grow with the square of the speed.', '(150 / 100)² = 2.25.'],
  'D10-P108': ['After a turn the linkage is back where it started, with the same kinetic energy and the same rocker angle.', 'A negative T means the shaft is being pushed round and holds back.'],
};
const hintOf = (id: string) => HINTS[id]!.join(' ');

// ---- Worked example 1.
const s1 = steps(CASES.P001), q1 = s1.q;
const F43_1 = q1.F43.vectorN, T100 = q1.torqueNm;
const terms1 = q1.powerTermsW;

// ---- Worked example 2: the weights (very slowly, upright), the inertia part (100 rad/s flat, times 0.01) and both together.
const weightsCase: PinCase = { params: { ...CASES.P002.params, crankSpeedRadPerS: 0 }, thetaDeg: 90 };
const w2 = steps(weightsCase), q2w = w2.q, q2 = at(CASES.P002);
const ratio = 10 / 100, quarterOf = ratio ** 2;
const inertia2 = (v: Vec) => times(quarterOf, v);
const T2i = quarterOf * T100;

// ---- Worked example 3.
const s5 = steps(CASES.P005), q5 = s5.q;
const sine5 = Math.abs(s5.D) / (size(s5.u) * size(s5.w));
const ratio5 = q5.omega4OverOmega2;

export const worked: readonly GearProblem[] = [
  { id: 'D10-P001', kind: 'worked', figure: 'three-diagrams',
    prompt: 'The four-bar has crank 30 mm, coupler 60 mm, rocker 70 mm and frame 80 mm, and lies flat. The crank turns at a steady 100 rad/s counter-clockwise and is at 90°. Its mass centre is at O₂. The coupler is a uniform bar of 0.20 kg and the rocker one of 0.24 kg. There is no load. Find the inertia force and couple of each link, the pin forces and the driving torque.',
    given: [`A = ${mm(q1.A)} mm, B = ${mm(q1.B)} mm, O₄ = ${mm(s1.O4)} mm`, `G₃ = ${mm(q1.G3)} mm, G₄ = ${mm(q1.G4)} mm`,
      `ω₃ = ${plus(q1.omega3)} rad/s, ω₄ = ${plus(q1.omega4)} rad/s`, `α₃ = ${plus(q1.alpha3)} rad/s², α₄ = ${plus(q1.alpha4)} rad/s²`, `a_A = ${pair(q1.aA)} m/s², a_B = ${pair(q1.aB)} m/s²`],
    fields: [force('fi3', 'Size of the coupler’s inertia force', q1.inertiaForce3.sizeN, 0.01), torque('ci3', 'Coupler’s inertia couple', q1.inertiaCouple3Nm, 0.01),
      force('fi4', 'Size of the rocker’s inertia force', q1.inertiaForce4.sizeN, 0.01), torque('ci4', 'Rocker’s inertia couple', q1.inertiaCouple4Nm, 0.01),
      force('f43', 'Size of F₄₃', q1.F43.sizeN), force('f12', 'Size of F₁₂', q1.F12.sizeN), force('f14', 'Size of F₁₄', q1.F14.sizeN), torque('torque', 'Driving torque T', T100)],
    methods: [
      { name: 'Solution', steps: [
        'The steps keep more figures than they print. If you work from the printed numbers, the last figures can differ a little.',
        `Mass centres: a_G₃ = (a_A + a_B) / 2 = ${pair(q1.aG3)} m/s².`,
        `The rocker’s mass centre: a_G₄ = a_B / 2 = ${pair(q1.aG4)} m/s².`,
        `Inertias: I₃ = 0.20 × 0.060² / 12 = ${fig(preset.couplerInertiaKgM2, 6)} kg·m².`,
        `Rocker: I₄ = 0.24 × 0.070² / 12 = ${fig(preset.rockerInertiaKgM2, 6)} kg·m².`,
        `Coupler inertia force P₃ = −0.20 a_G₃ = ${pair(s1.P3)} N, size ${s4(size(s1.P3))} N.`,
        `Coupler inertia couple C₃ = −I₃ α₃ = ${s4(s1.C3)} N·m, clockwise.`,
        `Rocker: P₄ = −0.24 a_G₄ = ${pair(s1.P4)} N, size ${s4(size(s1.P4))} N.`,
        `Its couple C₄ = −I₄ α₄ = ${s4(s1.C4)} N·m, clockwise.`,
        `Arrows: u = B − O₄ = ${mm(s1.u)} mm, w = B − A = ${mm(s1.w)} mm.`,
        `Rocker about O₄: (G₄ − O₄) = ${mm(s1.G4)} mm, so (G₄ − O₄) × P₄ = ${s4(s1.crossG4)} N·m.`,
        `So k1 = ${s4(s1.crossG4)} − ${s4(-s1.C4)} = ${s4(s1.k1)} N·m.`,
        `Coupler about A: (G₃ − A) = ${mm(s1.G3)} mm, so (G₃ − A) × P₃ = ${s4(s1.crossG3)} N·m.`,
        `So k2 = −(${s4(s1.crossG3)} − ${s4(-s1.C3)}) = ${s4(s1.k2)} N·m.`,
        `D = u × w = ${sig(s1.D, 5)} m².`,
        `F₄₃x = ${sig(s1.nx, 5)} / ${sig(s1.D, 5)} = ${s4(F43_1[0])} N and F₄₃y = ${sig(s1.ny, 5)} / ${sig(s1.D, 5)} = ${s4(F43_1[1])} N.`,
        `So F₄₃ has size ${s4(q1.F43.sizeN)} N.`,
        `Rocker forces: F₁₄ = F₄₃ − P₄ = ${pair(q1.F14.vectorN)} N, size ${s4(q1.F14.sizeN)} N.`,
        `Coupler forces: F₃₂ = F₄₃ + P₃ = ${pair(q1.F32.vectorN)} N, size ${s4(q1.F32.sizeN)} N.`,
        `Crank forces: F₁₂ = −F₃₂ = ${pair(q1.F12.vectorN)} N, size ${s4(q1.F12.sizeN)} N.`,
        `Crank moment: T = −A × F₃₂ = ${plus(T100)} N·m, counter-clockwise.`,
        `Check. With no load at all the crank needs ${sig(T100)} N·m here, and pin A carries ${sig(q1.F32.sizeN)} N, only because the links are accelerating.`,
      ] },
      { name: 'Solution, another way', steps: [
        `Power check: the velocities of the mass centres are v_G₃ = ${pair(q1.vG3)} m/s and v_G₄ = ${pair(q1.vG4)} m/s.`,
        `Coupler terms: ${s4(terms1.couplerMoving)} W for moving and ${s4(terms1.couplerTurning)} W for turning.`,
        `Rocker terms: ${s4(terms1.rockerMoving)} W for moving and ${s4(terms1.rockerTurning)} W for turning.`,
        `The four add to ${s4(q1.kineticEnergyRateW)} W.`,
        `No load and no weight, so T = ${s4(q1.kineticEnergyRateW)} / 100 = ${s4(q1.torqueByPowerNm)} N·m.`,
      ] },
    ], slip: '', explanation: '' },
  { id: 'D10-P002', kind: 'worked',
    prompt: 'The lesson’s linkage now stands upright and turns at a steady 10 rad/s, with the crank at 90°. The crank has 0.15 kg with its mass centre at O₂. There is no load. Find the pin forces and the torque, and say whether the weights or the inertia matter more.',
    given: ['m₂ = 0.15 kg, m₃ = 0.20 kg, m₄ = 0.24 kg, g = 9.80665 m/s² downward', 'the worked answers at 100 rad/s with the linkage flat'],
    fields: [force('f12', 'Size of F₁₂', q2.F12.sizeN), force('f32', 'Size of F₃₂', q2.F32.sizeN), force('f43', 'Size of F₄₃', q2.F43.sizeN), force('f14', 'Size of F₁₄', q2.F14.sizeN),
      torque('torque', 'Driving torque T', q2.torqueNm), choice('which', 'Which matters more for the torque here?', ['the inertia of the links', 'the weights of the links'], Math.abs(q2w.torqueNm) > Math.abs(T2i) ? 1 : 0)],
    methods: [
      { name: 'Solution', steps: [
        'Split the problem into a weight part and an inertia part, then add them.',
        `The weights are ${s4(size(q2w.weights.crank))} N for the crank, ${s4(size(q2w.weights.coupler))} N for the coupler and ${s4(size(q2w.weights.rocker))} N for the rocker.`,
        `Weight part, rocker about O₄: k1 = ${s4(w2.k1)} N·m.`,
        `Coupler about A: k2 = ${s4(w2.k2)} N·m.`,
        `With D = ${s4(w2.D)} m², F₄₃ = ${pair(q2w.F43.vectorN)} N.`,
        `Rocker: F₁₄ = ${pair(q2w.F14.vectorN)} N.`,
        `Coupler: F₃₂ = ${pair(q2w.F32.vectorN)} N.`,
        `Crank, with its weight: F₁₂ = ${pair(q2w.F12.vectorN)} N.`,
        `Crank moment: T = ${s4(q2w.torqueNm)} N·m.`,
        `The inertia part is the answer at 100 rad/s times (10 / 100)² = ${fig(quarterOf, 2)}.`,
        `So it has F₁₂ = ${pair(inertia2(q1.F12.vectorN))} N and F₄₃ = ${pair(inertia2(F43_1))} N.`,
        `It has F₁₄ = ${pair(inertia2(q1.F14.vectorN))} N, F₃₂ = ${pair(inertia2(q1.F32.vectorN))} N and T = ${s4(T2i)} N·m.`,
        `Add the parts: F₁₂ = ${pair(q2.F12.vectorN)} N, size ${s4(q2.F12.sizeN)} N.`,
        `F₃₂ = ${pair(q2.F32.vectorN)} N, size ${s4(q2.F32.sizeN)} N.`,
        `F₄₃ = ${pair(q2.F43.vectorN)} N, size ${s4(q2.F43.sizeN)} N.`,
        `F₁₄ = ${pair(q2.F14.vectorN)} N, size ${s4(q2.F14.sizeN)} N.`,
        `T = ${s4(q2w.torqueNm)} + ${s4(T2i)} = ${s4(q2.torqueNm)} N·m.`,
        `Compare: ${s4(Math.abs(q2w.torqueNm))} / ${s4(T2i)} = ${sig(Math.abs(q2w.torqueNm / T2i))}, so the weights matter more.`,
        `Check. The torque is negative: the falling links push the crank round, and its shaft holds it back. The two parts would be equal in size at ${sig(10 * Math.sqrt(Math.abs(q2w.torqueNm / T2i)))} rad/s.`,
      ] },
      { name: 'Solution, another way', steps: [
        `Power check: the links gain kinetic energy at ${s4(q2.kineticEnergyRateW)} W.`,
        `Gravity gives them ${s4(q2.weightPowerW)} W as they move down.`,
        `So T ω₂ = ${s4(q2.kineticEnergyRateW)} − ${s4(q2.weightPowerW)} = ${s4(q2.torquePowerW)} W.`,
        `Then T = ${s4(q2.torquePowerW)} / 10 = ${s4(q2.torqueByPowerNm)} N·m.`,
      ] },
    ], slip: '', explanation: '' },
  { id: 'D10-P005', kind: 'worked',
    prompt: 'The lesson’s linkage lies flat with the crank at 90° and is turned very slowly. A couple of 1.5 N·m turns the rocker clockwise. Find the driving torque and the pin forces.',
    given: ['M₄ = −1.5 N·m', `ω₃ / ω₂ = ${s4(q5.omega3OverOmega2)}, ω₄ / ω₂ = +${sig(ratio5, 5)}`,
      `the coupler and rocker lines meet at B at an angle whose sine is ${s4(sine5)}`],
    fields: [torque('torque', 'Driving torque T', q5.torqueNm), force('pin', 'Force carried by each pin', q5.F32.sizeN)],
    methods: [
      { name: 'Solution', steps: [
        'Turning very slowly there are no inertia forces or couples, and lying flat no weights act.',
        'Power balance: T ω₂ + M₄ ω₄ = 0.',
        `So T = 1.5 × ${sig(ratio5, 5)} = ${plus(q5.torqueNm)} N·m.`,
      ] },
      { name: 'Solution, another way', steps: [
        'The coupler has forces only at A and B, so they lie along AB.',
        'Rocker about O₄: the force at B times its arm equals the load couple.',
        `So the force is 1.5 / (0.070 × ${s4(sine5)}) = ${s4(q5.F43.sizeN)} N.`,
        `It points from A to B: F₄₃ = ${pair(q5.F43.vectorN)} N.`,
        `Then F₁₄ = F₄₃, F₃₂ = F₄₃ and F₁₂ = −F₃₂, so every pin carries ${s4(q5.F32.sizeN)} N.`,
        `Crank moment: T = −A × F₃₂ = ${s4(q5.torqueNm)} N·m.`,
        'Check. Both ways give the same torque. The crank puts in exactly the power the load takes.',
      ] },
    ], slip: '', explanation: '' },
];

// ---- Practice.
const s3 = steps(CASES.P003), q3 = s3.q;
const bare = (c: PinCase) => at(c, { couplerInertiaKgM2: 0, rockerInertiaKgM2: 0 });
const bare3 = bare(CASES.P003);
const COUPLES_3 = 'You left out the inertia couples. Each link needs −I α in its moment equation.';

const s4p = steps(CASES.P004), q4 = s4p.q;
const noLoad = at(CASES.P004, { rockerLoadCoupleNm: 0 }), signed = at(CASES.P004, { rockerLoadCoupleNm: 3 }), bare4 = bare(CASES.P004);
const NO_LOAD = 'The load couple on the rocker is missing.', LOAD_SIGN = 'The load turns clockwise, so M₄ = −3 N·m, not +3 N·m.', NO_COUPLES = 'The inertia couples are missing.';
const fourSlips = (otherwise: string, pick: (q: D10Query) => number): Advice => wrong(otherwise, [pick(noLoad), NO_LOAD], [pick(signed), LOAD_SIGN], [pick(bare4), NO_COUPLES]);

const q6 = at(CASES.P006), inertiaT6 = 0.25 * T100, inertiaF6 = times(0.25, F43_1);
const halved = add(q5.F43.vectorN, times(0.5, F43_1));

export const practice: readonly GearProblem[] = [
  { id: 'D10-P003', kind: 'practice',
    prompt: 'The lesson’s linkage lies flat and turns at 100 rad/s. The crank is at 180°. Find the pin forces and the driving torque.',
    given: [`A = ${mm(q3.A)} mm, B = ${mm(q3.B)} mm, O₄ = ${mm(s3.O4)} mm`, `G₃ = ${mm(q3.G3)} mm, G₄ = ${mm(q3.G4)} mm`,
      `ω₃ = ω₄ = ${plus(q3.omega3)} rad/s, α₃ = ${plus(q3.alpha3)} rad/s², α₄ = ${plus(q3.alpha4)} rad/s²`, `a_G₃ = ${pair(q3.aG3)} m/s², a_G₄ = ${pair(q3.aG4)} m/s²`,
      `v_G₃ = ${pair(q3.vG3)} m/s, v_G₄ = ${pair(q3.vG4)} m/s`, 'm₃ = 0.20 kg, I₃ = 0.000060 kg·m²; m₄ = 0.24 kg, I₄ = 0.000098 kg·m²'],
    fields: [force('f12', 'Size of F₁₂', q3.F12.sizeN), force('f43', 'Size of F₄₃', q3.F43.sizeN), force('f14', 'Size of F₁₄', q3.F14.sizeN), torque('torque', 'Driving torque T', q3.torqueNm, 0.01)],
    advice: {
      f12: wrong('F₁₂ is opposite to F₃₂, and F₃₂ = F₄₃ + the coupler’s inertia force.', [bare3.F12.sizeN, COUPLES_3]),
      f43: wrong('Take moments about O₄ for the rocker and about A for the coupler.', [bare3.F43.sizeN, COUPLES_3]),
      f14: wrong('F₁₄ = F₄₃ − the rocker’s inertia force.', [bare3.F14.sizeN, COUPLES_3]),
      torque: wrong('T = −A × F₃₂, with A in metres.', [-q3.torqueNm, 'Check the sign. The links are giving back energy, so the crank holds back.'], [bare3.torqueNm, 'You left out the inertia couples.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `P₃ = −0.20 a_G₃ = ${pair(s3.P3)} N and C₃ = ${s4(s3.C3)} N·m.`,
      `P₄ = −0.24 a_G₄ = ${pair(s3.P4)} N and C₄ = ${plus(s3.C4)} N·m.`,
      `Arrows: u = ${mm(s3.u)} mm and w = ${mm(s3.w)} mm.`,
      `Rocker: (G₄ − O₄) × P₄ = ${s4(s3.crossG4)} N·m, so k1 = ${s4(s3.k1)} N·m.`,
      `Coupler: (G₃ − A) × P₃ = ${sig(s3.crossG3, 5)} N·m and C₃ = ${sig(s3.C3, 5)} N·m, so k2 = −(${sig(s3.crossG3, 5)} − ${sig(-s3.C3, 5)}) = ${sig(s3.k2, 5)} N·m.`,
      `D = u × w = ${s4(s3.D)} m².`,
      `F₄₃ = ${pair(q3.F43.vectorN)} N, size ${s4(q3.F43.sizeN)} N.`,
      `F₁₄ = F₄₃ − P₄ = ${pair(q3.F14.vectorN)} N, size ${s4(q3.F14.sizeN)} N.`,
      `F₃₂ = F₄₃ + P₃ = ${pair(q3.F32.vectorN)} N.`,
      `F₁₂ = −F₃₂ = ${pair(q3.F12.vectorN)} N, size ${s4(q3.F12.sizeN)} N.`,
      `T = −A × F₃₂ = ${s4(q3.torqueNm)} N·m, so the crank holds back.`,
      `Check by power: the links lose kinetic energy at ${s4(Math.abs(q3.kineticEnergyRateW))} W, so T = ${s4(q3.torqueByPowerNm)} N·m.`,
    ] }],
    hint: hintOf('D10-P003'), slip: '', explanation: 'At 180° the coupler and the rocker turn at the same rate. That is no special case for the forces. The torque is negative because the links are giving back kinetic energy.' },
  { id: 'D10-P004', kind: 'practice',
    prompt: 'A four-bar has crank 50 mm, coupler 120 mm, rocker 100 mm and frame 150 mm, and lies flat. The crank turns at a steady 40 rad/s and is at 45°; its mass centre is at O₂. A couple of 3 N·m turns the rocker clockwise. Find the pin forces and the torque, and check the torque by power.',
    given: [`A = ${mm(q4.A)} mm, B = ${mm(q4.B)} mm, O₄ = ${mm(s4p.O4)} mm`, `G₃ = ${mm(q4.G3)} mm, G₄ = ${mm(q4.G4)} mm`,
      `ω₃ = ${plus(q4.omega3)} rad/s, ω₄ = ${plus(q4.omega4)} rad/s, α₃ = ${plus(q4.alpha3)} rad/s², α₄ = ${plus(q4.alpha4)} rad/s²`, `a_G₃ = ${pair(q4.aG3)} m/s², a_G₄ = ${pair(q4.aG4)} m/s²`,
      `v_G₃ = ${pair(q4.vG3)} m/s, v_G₄ = ${pair(q4.vG4)} m/s`, `m₃ = 0.40 kg, I₃ = ${fig(P004_PARAMS.couplerInertiaKgM2, 5)} kg·m²; m₄ = 0.30 kg, I₄ = ${fig(P004_PARAMS.rockerInertiaKgM2, 5)} kg·m²`],
    fields: [force('f12', 'Size of F₁₂', q4.F12.sizeN), force('f43', 'Size of F₄₃', q4.F43.sizeN), force('f14', 'Size of F₁₄', q4.F14.sizeN), torque('torque', 'Driving torque T', q4.torqueNm)],
    advice: {
      f12: fourSlips('F₁₂ is opposite to F₃₂, and F₃₂ = F₄₃ + the coupler’s inertia force.', (q) => q.F12.sizeN),
      f43: fourSlips('Rocker about O₄ and coupler about A give two equations for F₄₃.', (q) => q.F43.sizeN),
      f14: fourSlips('F₁₄ = F₄₃ − the rocker’s inertia force.', (q) => q.F14.sizeN),
      torque: fourSlips('T = −A × F₃₂, and check it by power.', (q) => q.torqueNm),
    },
    methods: [{ name: 'Full solution', steps: [
      `P₃ = −0.40 a_G₃ = ${pair(s4p.P3)} N and C₃ = ${s4(s4p.C3)} N·m.`,
      `P₄ = −0.30 a_G₄ = ${pair(s4p.P4)} N, and its inertia couple is ${s4(q4.inertiaCouple4Nm)} N·m.`,
      `With the load, C₄ = ${s4(q4.inertiaCouple4Nm)} − 3 = ${s4(s4p.C4)} N·m.`,
      `Arrows: u = ${mm(s4p.u)} mm and w = ${mm(s4p.w)} mm.`,
      `Rocker: (G₄ − O₄) × P₄ = ${s4(s4p.crossG4)} N·m, so k1 = ${s4(s4p.k1)} N·m.`,
      `Coupler: (G₃ − A) × P₃ = ${s4(s4p.crossG3)} N·m, so k2 = ${s4(s4p.k2)} N·m.`,
      `D = u × w = ${s4(s4p.D)} m².`,
      `F₄₃ = ${pair(q4.F43.vectorN)} N, size ${s4(q4.F43.sizeN)} N.`,
      `F₁₄ = F₄₃ − P₄ = ${pair(q4.F14.vectorN)} N, size ${s4(q4.F14.sizeN)} N.`,
      `F₃₂ = F₄₃ + P₃ = ${pair(q4.F32.vectorN)} N.`,
      `F₁₂ = −F₃₂ = ${pair(q4.F12.vectorN)} N, size ${s4(q4.F12.sizeN)} N.`,
      `T = −A × F₃₂ = ${plus(q4.torqueNm)} N·m.`,
      `Power: kinetic energy rises at ${s4(q4.kineticEnergyRateW)} W and the load power is ${s4(q4.loadPowerW)} W.`,
      `So T = (${s4(q4.kineticEnergyRateW)} + ${s4(-q4.loadPowerW)}) / 40 = ${s4(q4.torqueByPowerNm)} N·m.`,
    ] }],
    hint: hintOf('D10-P004'), slip: '', explanation: `Here the load (${s4(-q4.loadPowerW)} W) and the links’ kinetic energy (${s4(q4.kineticEnergyRateW)} W) both draw on the crank.` },
  { id: 'D10-P006', kind: 'practice',
    prompt: 'The lesson’s linkage lies flat with the crank at 90°. It now turns at 50 rad/s, with a couple of 1.5 N·m clockwise on the rocker. Use only the worked answer at 100 rad/s and the slow-turning answer with the load to find T and the size of F₄₃.',
    given: [`at 100 rad/s with no load: T = ${s4(T100)} N·m, F₄₃ = ${pair(F43_1)} N`, `very slowly with the load: T = ${s4(q5.torqueNm)} N·m, F₄₃ = ${pair(q5.F43.vectorN)} N`],
    fields: [torque('torque', 'Driving torque T', q6.torqueNm), force('f43', 'Size of F₄₃', q6.F43.sizeN)],
    advice: {
      torque: wrong('Take a quarter of the worked torque at 100 rad/s and add the slow-turning torque with the load.', [q5.torqueNm + 0.5 * T100, 'You halved the inertia part. Half the speed gives a quarter.']),
      f43: wrong('Add a quarter of the force at 100 rad/s to the slow-turning force with the load, part by part.',
        [size(inertiaF6) + q5.F43.sizeN, 'You added the sizes. The two forces point different ways, so add their parts.'], [size(halved), 'You halved the inertia part. Half the speed gives a quarter.']),
    },
    methods: [{ name: 'Full solution', steps: [
      'Speed ratio squared: (50 / 100)² = 0.25.',
      `Inertia part: T = 0.25 × ${s4(T100)} = ${s4(inertiaT6)} N·m.`,
      `Inertia part: F₄₃ = 0.25 × ${pair(F43_1)} = ${pair(inertiaF6)} N.`,
      `Add the load part: T = ${s4(inertiaT6)} + ${s4(q5.torqueNm)} = ${s4(q6.torqueNm)} N·m.`,
      `F₄₃ = (${sig(inertiaF6[0], 5)} + ${sig(q5.F43.vectorN[0], 6)}, ${sig(inertiaF6[1], 4)} + ${sig(q5.F43.vectorN[1], 6)}) = ${pair(q6.F43.vectorN)} N.`,
      `Its size is ${s4(q6.F43.sizeN)} N.`,
    ] }],
    hint: hintOf('D10-P006'), slip: '', explanation: 'At 50 rad/s the load gives the bigger part of the torque. At 100 rad/s the inertia gives the bigger part.' },
];

// ---- Questions.
const b1 = bar(BARS.P101), b2 = bar(BARS.P102);
const AGAINST = 'The inertia force points against the acceleration: −m a_G.';
const s103 = steps(CASES.P103), q103 = s103.q, bare103 = bare(CASES.P103);
const s104 = steps(CASES.P104), q104 = s104.q, flat104 = at(CASES.P104, { plane: 'horizontal' });
const slow104 = at(CASES.P104, { crankSpeedRadPerS: 0 });
const q105 = at(CASES.P105), t105 = q105.powerTermsW;
const q106 = at(CASES.P106);
const omega4At8 = at(CASES.P106, { crankSpeedRadPerS: 8 }).omega4;
const given106 = Number(omega4At8.toFixed(4)), ratio106 = given106 / 8;
const q107 = at(CASES.P107);
const turn108 = turnOf(CASES.P108.params);
const mean108 = turn108.meanTorqueNm.valueSI!;
const presetAt = (deg: number) => queryOf(preset, deg * DEG).torqueNm;
const loadSlowT = q5.torqueNm;

const item = (id: string, lo: string, prompt: string, given: readonly string[], fields: GearProblem['fields'], advice: Readonly<Record<string, Advice>>, solution: readonly string[], explanation: string): GearProblem =>
  ({ id, kind: 'item', lo, prompt, given, fields, advice, methods: [{ name: 'Full solution', steps: solution }], hint: hintOf(id), slip: '', explanation });

export const items: readonly GearProblem[] = [
  item('D10-P101', 'LO1', 'A rocker is a uniform bar of 0.30 kg and 90 mm. Its mass centre has acceleration (−40, 25) m/s² and the rocker has angular acceleration −1500 rad/s². Find its inertia force, both parts, and its inertia couple.',
    ['m = 0.30 kg, L = 90 mm', 'a_G = (−40, 25) m/s²', 'α = −1500 rad/s²'],
    [force('fx', 'Inertia force, x part', b1.inertiaForceN[0], 0.01), force('fy', 'Inertia force, y part', b1.inertiaForceN[1], 0.01), torque('couple', 'Inertia couple', b1.inertiaCoupleNm, 0.01)],
    { fx: wrong('Use −m a_G with m in kilograms.', [-b1.inertiaForceN[0], AGAINST]), fy: wrong('Use −m a_G with m in kilograms.', [-b1.inertiaForceN[1], AGAINST]),
      couple: wrong('Find I first, then use −I α.', [-b1.inertiaCoupleNm, 'α is clockwise, so the inertia couple is counter-clockwise.'],
        [-(BARS.P101.massKg * BARS.P101.lengthM ** 2 / 3) * BARS.P101.angularAccelerationRadS2, 'That uses m L²/3, the inertia about one end. Use the mass centre: m L²/12.']) },
    [`I = 0.30 × 0.090² / 12 = ${fig(b1.inertia, 7)} kg·m².`, `Fx = −0.30 × (−40) = ${fig(b1.inertiaForceN[0], 1)} N.`, `Fy = −0.30 × 25 = ${fig(b1.inertiaForceN[1], 2)} N.`,
      `Couple: −I α = −${fig(b1.inertia, 7)} × (−1500) = ${plus(b1.inertiaCoupleNm * (1 + 1e-12))} N·m, counter-clockwise.`],
    `The force has size ${s4(size(b1.inertiaForceN))} N and acts at the middle of the bar.`),
  item('D10-P102', 'LO1', 'A coupler is a uniform bar of 0.25 kg and 100 mm, from A to B. Its angular acceleration is +800 rad/s² and its mass centre has acceleration (5, −120) m/s². Find the inertia couple and the inertia force, and say where the force acts.',
    ['m = 0.25 kg, L = 100 mm', 'a_G = (5, −120) m/s², α = +800 rad/s²'],
    [torque('couple', 'Inertia couple', b2.inertiaCoupleNm, 0.01), force('fx', 'Inertia force, x part', b2.inertiaForceN[0], 0.01), force('fy', 'Inertia force, y part', b2.inertiaForceN[1], 0.01),
      choice('place', 'Where the inertia force acts', ['at A', 'at the middle, 50 mm from A', 'at B'], 1)],
    { couple: wrong('Find I = m L²/12 first, then use −I α.', [-b2.inertiaCoupleNm, 'The inertia couple turns against α.']), fx: wrong('Use −m a_G.'), fy: wrong('Use −m a_G.'),
      place: ['The inertia force acts at the mass centre, the middle of a uniform bar, not at a pin.', '', 'The inertia force acts at the mass centre, the middle of a uniform bar, not at a pin.'] },
    [`I = 0.25 × 0.100² / 12 = ${fig(b2.inertia, 7)} kg·m².`, `Couple: −I α = −${fig(b2.inertia, 7)} × 800 = ${s4(b2.inertiaCoupleNm)} N·m, clockwise.`,
      `Force: −m a_G = (${fig(b2.inertiaForceN[0], 2)}, ${fig(b2.inertiaForceN[1], 1)}) N.`, 'It acts at the mass centre, the middle of the bar.'],
    `The force has size ${s4(size(b2.inertiaForceN))} N.`),
  item('D10-P103', 'LO2', 'A four-bar has crank 40 mm, coupler 100 mm, rocker 90 mm and frame 110 mm, and lies flat. The crank is at 60° and turns at a steady 60 rad/s counter-clockwise; its mass centre is at O₂. The coupler is a uniform bar of 0.30 kg, the rocker one of 0.25 kg; there is no load. Find the size of the force of the rocker on the coupler, and the driving torque.',
    [`A = ${mm(q103.A)} mm, B = ${mm(q103.B)} mm, O₄ = ${mm(s103.O4)} mm`, `α₃ = ${plus(q103.alpha3)} rad/s², α₄ = ${plus(q103.alpha4)} rad/s²`, `a_G₃ = ${pair(q103.aG3)} m/s², a_G₄ = ${pair(q103.aG4)} m/s²`],
    [force('f43', 'Size of F₄₃', q103.F43.sizeN), torque('torque', 'Driving torque T', q103.torqueNm, 0.01)],
    { f43: wrong('Take moments for the rocker about O₄ and for the coupler about A.', [bare103.F43.sizeN, 'Each link also needs its inertia couple −I α in its moment equation.']),
      torque: wrong('Find F₃₂ = F₄₃ + the coupler’s inertia force, then T = −A × F₃₂.', [-q103.torqueNm, 'Check the sign of A × F₃₂: T is counter-clockwise positive.'], [bare103.torqueNm, 'Each link also needs its inertia couple −I α in its moment equation.']) },
    [`I₃ = 0.30 × 0.100² / 12 = ${fig(P103_PARAMS.couplerInertiaKgM2, 5)} kg·m²; I₄ = 0.25 × 0.090² / 12 = ${fig(P103_PARAMS.rockerInertiaKgM2, 8)} kg·m².`,
      `P₃ = ${pair(s103.P3)} N and C₃ = ${s4(s103.C3)} N·m.`, `P₄ = ${pair(s103.P4)} N and C₄ = ${s4(s103.C4)} N·m.`,
      `The mass centres give (G₃ − A) = ${mm(s103.G3)} mm and (G₄ − O₄) = ${mm(s103.G4)} mm.`, `Arrows: u = ${mm(s103.u)} mm and w = ${mm(s103.w)} mm.`,
      `Rocker: k1 = ${s4(s103.crossG4)} − ${s4(-s103.C4)} = ${s4(s103.k1)} N·m.`, `Coupler: (G₃ − A) × P₃ = ${s4(s103.crossG3)} N·m, so k2 = ${s4(s103.k2)} N·m.`,
      `D = u × w = ${s4(s103.D)} m².`, `F₄₃ = ${pair(q103.F43.vectorN)} N, size ${s4(q103.F43.sizeN)} N.`, `F₃₂ = F₄₃ + P₃ = ${pair(q103.F32.vectorN)} N.`, `T = −A × F₃₂ = ${plus(q103.torqueNm)} N·m.`],
    'The crank pushes here, with no load at all.'),
  item('D10-P104', 'LO2', 'A four-bar has crank 45 mm, coupler 110 mm, rocker 85 mm and frame 120 mm, and stands upright. The crank is at 200°, turning at a steady 6 rad/s; it has 0.20 kg with its mass centre at O₂. The coupler is a uniform bar of 0.35 kg, the rocker one of 0.28 kg; there is no load. Find the size of the force of the frame on the crank, and the torque.',
    [`A = ${mm(q104.A)} mm, B = ${mm(q104.B)} mm, O₄ = ${mm(s104.O4)} mm`, `α₃ = ${plus(q104.alpha3)} rad/s², α₄ = ${plus(q104.alpha4)} rad/s²`, `a_G₃ = ${pair(q104.aG3)} m/s², a_G₄ = ${pair(q104.aG4)} m/s²`, 'g = 9.80665 m/s² downward'],
    [force('f12', 'Size of F₁₂', q104.F12.sizeN), torque('torque', 'Driving torque T', q104.torqueNm)],
    { f12: wrong('Add weight and inertia force for each link, and do not forget the crank’s weight.', [q104.F32.sizeN, `That is the force at A. The frame at O₂ also holds up the crank’s own weight, ${sig(size(q104.weights.crank))} N.`]),
      torque: wrong('The weights are part of P₃ and P₄.', [flat104.torqueNm, 'The weights matter here: at 6 rad/s they give almost all of T.']) },
    [`The weights are ${s4(size(q104.weights.crank))} N, ${s4(size(q104.weights.coupler))} N and ${s4(size(q104.weights.rocker))} N for crank, coupler and rocker.`,
      `I₃ = ${fig(P104_PARAMS.couplerInertiaKgM2, 6)} kg·m² and I₄ = ${fig(P104_PARAMS.rockerInertiaKgM2, 6)} kg·m².`,
      `P₃ = m g − m a_G = ${pair(s104.P3)} N.`, `P₄ = ${pair(s104.P4)} N.`, `Couples: C₃ = ${s4(s104.C3)} N·m and C₄ = ${s4(s104.C4)} N·m.`,
      `Arrows: u = ${mm(s104.u)} mm and w = ${mm(s104.w)} mm.`, `Rocker: k1 = ${s4(s104.k1)} N·m.`, `Coupler: k2 = ${s4(s104.k2)} N·m.`, `D = u × w = ${s4(s104.D)} m².`,
      `F₄₃ = ${pair(q104.F43.vectorN)} N.`, `F₃₂ = F₄₃ + P₃ = ${pair(q104.F32.vectorN)} N.`, `F₁₂ = −F₃₂ − m₂ g = ${pair(q104.F12.vectorN)} N, size ${s4(q104.F12.sizeN)} N.`,
      `T = −A × F₃₂ = ${s4(q104.torqueNm)} N·m, so the crank holds back.`],
    `At this low speed the weights do most of the work: alone they give ${s4(slow104.torqueNm)} N·m.`),
  item('D10-P105', 'LO3', 'The linkage of the lesson lies flat and runs at a steady 100 rad/s. At crank 300° a couple of +1.0 N·m acts on the rocker. Find the driving torque by a power balance.',
    ['coupler 0.20 kg, I₃ = 0.000060 kg·m²; rocker 0.24 kg, I₄ = 0.000098 kg·m²',
      `v_G₃ = ${pair(q105.vG3)} m/s, a_G₃ = ${pair(q105.aG3)} m/s², ω₃ = ${plus(q105.omega3)} rad/s, α₃ = ${plus(q105.alpha3)} rad/s²`,
      `v_G₄ = ${pair(q105.vG4)} m/s, a_G₄ = ${pair(q105.aG4)} m/s², ω₄ = ${plus(q105.omega4)} rad/s, α₄ = ${plus(q105.alpha4)} rad/s²`],
    [torque('torque', 'Driving torque T', q105.torqueNm)],
    { torque: wrong('Add m a_G · v_G and I α ω for both links, then take away M₄ ω₄ and divide by ω₂.',
      [(q105.kineticEnergyRateW + q105.loadPowerW) / 100, 'The load term has the wrong sign: T = (rate of kinetic energy − M₄ ω₄) / ω₂.'],
      [q105.kineticEnergyRateW / 100, `Include the load: it takes ${s4(-q105.loadPowerW)} W.`]) },
    [`Coupler: m a_G · v_G = ${s4(t105.couplerMoving)} W and I α ω = ${s4(t105.couplerTurning)} W.`, `Rocker: m a_G · v_G = ${s4(t105.rockerMoving)} W and I α ω = ${s4(t105.rockerTurning)} W.`,
      `Rate of kinetic energy: ${s4(q105.kineticEnergyRateW)} W.`, `Load power: M₄ ω₄ = ${s4(q105.loadPowerW)} W.`,
      `T = (${s4(q105.kineticEnergyRateW)} + ${s4(-q105.loadPowerW)}) / 100 = ${s4(q105.torqueByPowerNm)} N·m.`],
    'The load is resisting here, because the rocker turns clockwise while the couple is counter-clockwise.'),
  item('D10-P106', 'LO3', `A four-bar of 50, 120, 100 and 150 mm has its crank at 45° and is turned very slowly in a flat plane. Its links are light. A couple of 4 N·m clockwise acts on the rocker. When the crank turns at 8 rad/s, the rocker turns at ${plus(omega4At8)} rad/s. What driving torque is needed?`,
    ['M₄ = −4 N·m', `ω₄ = ${plus(omega4At8)} rad/s when ω₂ = 8 rad/s`],
    [torque('torque', 'Driving torque T', q106.torqueNm, 0.01)],
    { torque: wrong('T = −M₄ × ω₄ / ω₂.', [4 / q106.omega4OverOmega2, 'Multiply by the speed ratio, do not divide.'], [-q106.torqueNm, 'The load is clockwise and the rocker turns counter-clockwise, so the crank must push: T is positive.']) },
    [`ω₄ / ω₂ = ${s4(given106)} / 8 = ${sig(ratio106, 7)}.`, `T = −M₄ × ω₄ / ω₂ = 4 × ${sig(ratio106, 7)} = ${sig(4 * ratio106, 5)} N·m.`],
    `Here the rocker turns about ${fig(1 / q106.omega4OverOmega2, 0)} times more slowly than the crank. So the crank torque is about ${fig(1 / q106.omega4OverOmega2, 0)} times smaller than the load.`),
  item('D10-P107', 'LO4', `The linkage of the lesson lies flat with no load, crank at 90°. At 100 rad/s it needs T = ${s4(T100)} N·m and has F₄₃ of size ${s4(q1.F43.sizeN)} N. Without solving again, find both at 150 rad/s.`,
    [`at 100 rad/s: T = ${s4(T100)} N·m, size of F₄₃ = ${s4(q1.F43.sizeN)} N`],
    [torque('torque', 'Driving torque T', q107.torqueNm, 0.01), force('f43', 'Size of F₄₃', q107.F43.sizeN, 0.01)],
    { torque: wrong('Multiply by the square of the speed ratio.', [1.5 * T100, 'Not 1.5 times: the square of 1.5 is 2.25.']), f43: wrong('Multiply by the square of the speed ratio.', [1.5 * q1.F43.sizeN, 'Not 1.5 times: the square of 1.5 is 2.25.']) },
    ['The speed ratio is 1.5, and its square is 2.25.', `T = 2.25 × ${s4(T100)} = ${s4(q107.torqueNm)} N·m.`, `F₄₃ = 2.25 × ${s4(q1.F43.sizeN)} = ${s4(q107.F43.sizeN)} N.`],
    'The rule works only because there is no weight and no load.'),
  item('D10-P108', 'LO4', `The linkage of the lesson runs at a steady 100 rad/s with a couple of 1.5 N·m clockwise on the rocker. (a) What is the average driving torque over one whole turn? (b) With no load, the torque curve shows ${sig(presetAt(15))} N·m at 15° and +${sig(presetAt(330))} N·m at 330°. At which of these angles does the crank hold back?`,
    ['flat linkage, steady speed, no friction'],
    [num('mean', 'Average torque over one turn', 'N·m', Math.abs(mean108) < 1e-9 ? 0 : mean108, 0, { abs: 0.01 }), choice('hold', 'Where the crank holds back', ['at 15°', 'at 330°'], presetAt(15) < 0 ? 0 : 1)],
    { mean: wrong('Ask how much work the load does over one whole turn.', [loadSlowT, 'A steady couple on the rocker resists on one swing and helps on the way back. Over a whole turn its work is zero.']),
      hold: ['', 'At 330° the torque is positive, so the crank pushes.'] },
    ['After a turn the links have the same speeds and the rocker is at the same angle.', 'So the net work is zero and the average torque is 0 N·m.', 'At 15° the torque is negative, so there the crank holds back.'],
    'Friction would change this: a real motor must supply the losses.'),
];
