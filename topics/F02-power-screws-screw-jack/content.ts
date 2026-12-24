// F02 written problems: three worked examples, four practice problems and six assessment questions, two for each objective.
// Every answer a learner is marked against, every common-slip value and every computed number in the text comes from model.ts; only
// the given data of a case, and arithmetic on it or on the model's outputs, is written here. tests/content.test.ts compares each
// number with draft/fixtures.json, which the independent reference wrote without the model. All cases are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import type { F02Data, F02Input } from './model';
import { DEG, LAB_LINKS, TURN_RAD, dataOf, fig, force, mm, percent, sampleOf, torque, valueOf, joules } from './view';

/** A problem with its two hints kept apart, for a page that can show one at a time. `hint` holds both. */
export type F02Problem = GearProblem & { readonly hints?: readonly [string, string] };

// Answer margins of SSOT 3.6: a fixed part plus a part of the unrounded value.
type Margin = { readonly fixed: number; readonly part: number };
export const MARGINS = {
  torque: { fixed: 0.005, part: 0.01 }, force: { fixed: 0.05, part: 0.01 }, angle: { fixed: 0.05, part: 0.002 }, length: { fixed: 0.05, part: 0.002 },
  efficiency: { fixed: 0.05, part: 0.005 }, work: { fixed: 0.05, part: 0.01 },
} as const satisfies Readonly<Record<string, Margin>>;
/** The fields with other limits, so that a common wrong method does not pass. */
export const TIGHT = {
  p004Torque: { fixed: 0.005, part: 0.005 }, p004Force: { fixed: 0.05, part: 0.005 }, p004Lower: { fixed: 0.01, part: 0.01 },
  p103Torque: { fixed: 0.005, part: 0.005 }, p104Raise: { fixed: 0.05, part: 0.003 }, p104Lower: { fixed: 0.05, part: 0.001 },
  p105Lower: { fixed: 0.01, part: 0.01 }, p106Holding: { fixed: 0.05, part: 0.002 },
} as const satisfies Readonly<Record<string, Margin>>;
const margin = (value: number, m: Margin): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });

const field = (id: string, label: string, unit: string, value: number, decimals: number, m: Margin) => num(id, label, unit, value, decimals, margin(value, m));
const torqueField = (id: string, label: string, value: number, m: Margin = MARGINS.torque) => field(id, label, 'N·m', value, Math.abs(value) >= 99.995 ? 1 : 2, m);
const forceField = (id: string, label: string, value: number, m: Margin = MARGINS.force) => field(id, label, 'N', value, 1, m);
const angleField = (id: string, label: string, value: number) => field(id, label, '°', value, 2, MARGINS.angle);
const lengthField = (id: string, label: string, value_m: number) => field(id, label, 'mm', 1000 * value_m, 1, MARGINS.length);
/** An efficiency, a share of 1 in the model, entered in percent. */
const effField = (id: string, label: string, share: number, m: Margin = MARGINS.efficiency) => field(id, label, '%', 100 * share, 1, m);

export const STATES = ['It holds', 'On the edge', 'It runs down'] as const;
export const SENSES = ['Turn it down', 'Hold it back'] as const;
const STATE_INDEX = { 'self-locking': 0, edge: 1, overhauling: 2, holds: 0, 'runs-back': 2 } as const;
const stateField = (id: string, label: string, state: keyof typeof STATE_INDEX) => choice(id, label, STATES, STATE_INDEX[state]);
const senseField = (id: string, label: string, lowerTorqueNm: number) => choice(id, label, SENSES, lowerTorqueNm > 0 ? 0 : 1);

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const PERCENT_PLEASE = 'Give the efficiency in percent.';
/** An efficiency field also catches a fraction typed in place of the percent. */
const effAdvice = (share: number, otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => wrong(otherwise, ...slips, [share, PERCENT_PLEASE]);
const deg = (x_rad: number, decimals: number): string => fig(x_rad / DEG, decimals);
const F2 = (x: number): string => fig(x, 2);
const F3 = (x: number): string => fig(x, 3);

// The cases. Lengths in millimetres, as the problems give them.

export interface ProblemCase {
  readonly loadN: number;
  readonly outsideMm: number;
  readonly pitchMm: number;
  readonly starts: number;
  readonly mu: number;
  readonly collar?: { readonly mu: number; readonly radiusMm: number };
  readonly handleMm?: number;
}
/** The model's input of a case. The load, the handle and the geometry of a case that does not use them are nominal. */
export function inputOfProblem(c: ProblemCase, operation: F02Input['operation'] = 'let-go'): F02Input {
  const base = {
    loadN: c.loadN, outsideDiameterM: c.outsideMm / 1000, pitchM: c.pitchMm / 1000, starts: c.starts, muThread: c.mu,
    handleLengthM: (c.handleMm ?? 400) / 1000, operation,
  };
  return c.collar ? { ...base, collar: 'given', collarMu: c.collar.mu, collarFrictionRadiusM: c.collar.radiusMm / 1000 } : { ...base, collar: 'none' };
}
const run = (c: ProblemCase): F02Data => dataOf(inputOfProblem(c));
const work = (c: ProblemCase) => sampleOf(inputOfProblem(c, 'raise'), TURN_RAD);
/** The case whose thread has this mean diameter in place of the outside diameter. */
const asMean = (c: ProblemCase, meanMm: number): ProblemCase => ({ ...c, outsideMm: meanMm + c.pitchMm / 2 });
/** The case with the pitch taken for the lead. */
const oneStart = (c: ProblemCase): ProblemCase => ({ ...c, starts: 1 });
const thread = (c: ProblemCase): ProblemCase => ({ loadN: c.loadN, outsideMm: c.outsideMm, pitchMm: c.pitchMm, starts: c.starts, mu: c.mu, ...(c.handleMm ? { handleMm: c.handleMm } : {}) });
const raise = (d: F02Data): number => valueOf(d.threadTorqueRaiseNm);
const lower = (d: F02Data): number => d.threadTorqueLowerNm;
const lead = (d: F02Data): number => d.leadM;
/** W d_m / 2: the load times the mean radius, the factor of both thread torques. */
const loadArm = (c: ProblemCase, d: F02Data): number => (c.loadN * d.meanDiameterM) / 2;
/** The raising and lowering torques from tan λ + tan φ and tan φ − tan λ, the wrong forms of the tangent of a sum or difference. */
const addedRaise = (c: ProblemCase): number => { const d = run(c); return loadArm(c, d) * (Math.tan(d.leadAngleRad) + c.mu); };
const addedLower = (c: ProblemCase): number => { const d = run(c); return loadArm(c, d) * (c.mu - Math.tan(d.leadAngleRad)); };

const jack = { loadN: 8000, outsideMm: 30, pitchMm: 6, starts: 1, mu: 0.15, handleMm: 400 } as const;
const jackCollar = { mu: 0.12, radiusMm: 20 } as const;
export const CASES = {
  P001: jack,
  P002: { ...jack, collar: jackCollar },
  P002three: { ...jack, starts: 3, collar: jackCollar },
  P004: { loadN: 25000, outsideMm: 50, pitchMm: 8, starts: 2, mu: 0.12, collar: { mu: 0.1, radiusMm: 30 }, handleMm: 600 },
  P005: { loadN: 5000, outsideMm: 50, pitchMm: 20, starts: 1, mu: 0.1 },
  P007: { loadN: 4000, outsideMm: 24, pitchMm: 5, starts: 3, mu: 0.12, collar: { mu: 0.15, radiusMm: 12 }, handleMm: 250 },
  P101: { loadN: 1000, outsideMm: 40, pitchMm: 4, starts: 3, mu: 0.1 },
  P102: { loadN: 1000, outsideMm: 31.25, pitchMm: 2.5, starts: 2, mu: 0.1 },
  P103: { loadN: 12000, outsideMm: 39, pitchMm: 6, starts: 1, mu: 0.13 },
  P104: { loadN: 20000, outsideMm: 44, pitchMm: 8, starts: 1, mu: 0.11, collar: { mu: 0.14, radiusMm: 25 }, handleMm: 500 },
  P105: { loadN: 6000, outsideMm: 35.5, pitchMm: 7, starts: 2, mu: 0.12 },
  P105collar: { loadN: 6000, outsideMm: 35.5, pitchMm: 7, starts: 2, mu: 0.12, collar: { mu: 0.1, radiusMm: 20 } },
} as const satisfies Readonly<Record<string, ProblemCase>>;
/** The coefficients of the problems that ask only about a friction angle; the geometry is nominal. */
export const BEST = { P003: { ...jack }, P006: { ...jack, mu: 0.1 }, P106: { ...jack, mu: 0.08 } } as const;
/** The travel of the second question: 50 mm in 10 turns. */
export const TRAVEL = { mm: 50, turns: 10 } as const;

// Worked example 1
const c1 = CASES.P001, d1 = run(c1), w1 = work(c1);
const lam1 = d1.leadAngleRad, phi1 = d1.frictionAngleRad;
const Mr1 = raise(d1), Ml1 = lower(d1), eta1 = valueOf(d1.threadEfficiency);
// Worked example 2
const d2 = run(CASES.P002), w2 = work(CASES.P002), d3 = run(CASES.P002three), d3bare = run(thread(CASES.P002three)), w3 = work(CASES.P002three);
const Mc = d2.collarTorqueNm!, Mrt = valueOf(d2.totalTorqueRaiseNm!), Mlt = d2.totalTorqueLowerNm!;
// Worked example 3
const best3 = run(BEST.P003), edgeLead3 = d1.unwrappedBaseM * BEST.P003.mu, twoStarts = run({ ...jack, starts: 2 });
const phi3 = best3.frictionAngleRad, lamBest3 = valueOf(best3.bestLeadAngleRad), etaBest3 = valueOf(best3.bestEfficiency);

// Practice 1
const c4 = CASES.P004, d4 = run(c4), bare4 = run(thread(c4)), w4 = work(c4), pitch4 = run(oneStart(c4)), mean4 = run(asMean(c4, c4.outsideMm));
const Mc4 = d4.collarTorqueNm!, Mr4 = raise(d4), Ml4 = lower(d4), Mrt4 = valueOf(d4.totalTorqueRaiseNm!), Mlt4 = d4.totalTorqueLowerNm!;
const Fr4 = valueOf(d4.handleForceRaiseN), Fl4 = d4.handleForceLowerN, eta4 = valueOf(d4.threadEfficiency), etao4 = valueOf(d4.overallEfficiency!);
const handle4 = c4.handleMm / 1000;
// Practice 2
const d5 = run(CASES.P005), Mr5 = raise(d5), Ml5 = lower(d5), eta5 = valueOf(d5.threadEfficiency);
// Practice 3
const d6 = run(BEST.P006), lamBest6 = valueOf(d6.bestLeadAngleRad), etaBest6 = valueOf(d6.bestEfficiency), edge6 = d6.efficiencyAtHoldingEdge;
const phi6 = d6.frictionAngleRad;
// Practice 4
const c7 = CASES.P007, d7 = run(c7), bare7 = run(thread(c7)), w7 = work(c7), pitch7 = run(oneStart(c7));
const Mc7 = d7.collarTorqueNm!, Mlt7 = d7.totalTorqueLowerNm!, Mrt7 = valueOf(d7.totalTorqueRaiseNm!);
const Fl7 = d7.handleForceLowerN, Fr7 = valueOf(d7.handleForceRaiseN), etao7 = valueOf(d7.overallEfficiency!), handle7 = c7.handleMm / 1000;

// Questions
const d101 = run(CASES.P101), pitch101 = run(oneStart(CASES.P101)), outer101 = run(asMean(CASES.P101, CASES.P101.outsideMm)), core101 = run(asMean(CASES.P101, 1000 * d101.coreDiameterM));
const d102 = run(CASES.P102), pitch102 = run(oneStart(CASES.P102)), lead102 = TRAVEL.mm / TRAVEL.turns;
const c103 = CASES.P103, d103 = run(c103), outer103 = run(asMean(c103, c103.outsideMm));
const radiusOnly103 = (tangent: number): number => (c103.loadN * c103.outsideMm) / 2000 * tangent;
const c104 = CASES.P104, d104 = run(c104), bare104 = run(thread(c104)), handle104 = c104.handleMm / 1000;
const Mc104 = d104.collarTorqueNm!, Fr104 = valueOf(d104.handleForceRaiseN), Fl104 = d104.handleForceLowerN;
const c105 = CASES.P105, d105 = run(c105), d105c = run(CASES.P105collar), pitch105 = run(oneStart(c105)), pitch105c = run(oneStart(CASES.P105collar));
const Ml105 = lower(d105), eta105 = valueOf(d105.threadEfficiency), Mc105 = d105c.collarTorqueNm!, Mlc105 = d105c.totalTorqueLowerNm!;
const d106 = run(BEST.P106), etaBest106 = valueOf(d106.bestEfficiency), lamBest106 = valueOf(d106.bestLeadAngleRad), edge106 = d106.efficiencyAtHoldingEdge;

const size = (x: number): number => Math.abs(x);
const T = (x: number): string => torque(size(x));
const N = (x: number): string => force(size(x));
const P = (share: number): string => percent(share);
/** A tangent to four decimals, as the working prints it. */
const tanOf = (x_rad: number): string => fig(Math.tan(x_rad), 4);
const nm = (x: number): string => `${T(x)} N·m`;
const newtons = (x: number): string => `${N(x)} N`;

export const PROBLEM_FIGURES: Readonly<Record<string, { readonly title: string; readonly alt: string; readonly labels: readonly string[] }>> = {
  p001: {
    title: 'The jack of this problem',
    alt: `A screw jack carrying ${c1.loadN} N. Its square thread is ${c1.outsideMm} mm across the outside, with a ${c1.pitchMm} mm pitch and one start. Beside it, one turn is unrolled into a ramp whose rise is the lead and whose run is π times the mean diameter.`,
    labels: [`load ${c1.loadN} N`, 'lead', 'π × mean diameter', 'λ', `${c1.outsideMm} mm outside, ${c1.pitchMm} mm pitch, one start, μ = ${F2(c1.mu)}`],
  },
  p002: {
    title: 'The jack with its collar and handle',
    alt: `A screw jack with a collar under its load cup and a ${c1.handleMm} mm handle. Beside it are two ramps on the same base, one for the single-start thread and a steeper one for three starts.`,
    labels: [`collar, μ_c = ${F2(jackCollar.mu)}, friction radius ${jackCollar.radiusMm} mm`, `${c1.handleMm} mm`, 'F', 'one start', 'three starts'],
  },
  p003: {
    title: 'A ramp and the friction angle',
    alt: `One turn of a thread unrolled into a ramp of rise L and run π times the mean diameter, with a dashed line at the friction angle for a coefficient of ${F2(BEST.P003.mu)}.`,
    labels: ['π d_m', 'L', 'λ', `friction angle φ (μ = ${F2(BEST.P003.mu)})`, `part (c): d_m = ${mm(d1.meanDiameterM)} mm, L = ?`],
  },
};

const worked: readonly F02Problem[] = [
  {
    id: 'F02-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    prompt: `A screw jack carries ${c1.loadN} N. Its square thread has an outside diameter of ${c1.outsideMm} mm and a pitch of ${c1.pitchMm} mm, single start; μ = ${F2(c1.mu)}. Leave out the collar. (a) Find the mean diameter, the lead and the lead angle. (b) Does the thread hold its load? (c) Find the torque to raise the load and the torque to lower it. (d) How efficient is the thread, and how much work goes to friction in one turn?`,
    given: [`W = ${c1.loadN} N`, `d_o = ${c1.outsideMm} mm, p = ${c1.pitchMm} mm, one start`, `μ = ${F2(c1.mu)}`],
    fields: [
      lengthField('dm', 'Mean diameter', d1.meanDiameterM), lengthField('lead', 'Lead', d1.leadM), angleField('lam', 'Lead angle', lam1 / DEG),
      stateField('state', 'With no torque, the load', d1.threadState), torqueField('Mr', 'Torque to raise', Mr1), torqueField('Ml', 'Torque to lower (size)', size(Ml1)),
      senseField('sense', 'To lower, you', Ml1), effField('eta', 'Thread efficiency', eta1), field('lost', 'Work lost to friction in one turn', 'J', w1.frictionWorkJ, 1, MARGINS.work),
    ],
    methods: [{ name: 'Solution', steps: [
      `A square thread is half its pitch deep, ${fig(c1.pitchMm / 2, 0)} mm here. So d_m = ${c1.outsideMm} − ${fig(c1.pitchMm / 2, 0)} = ${mm(d1.meanDiameterM)} mm. With one start, L = p = ${mm(d1.leadM)} mm.`,
      `One turn unwrapped is a ramp ${mm(d1.leadM)} mm high on a base of π × ${mm(d1.meanDiameterM)} = ${fig(1000 * d1.unwrappedBaseM, 1)} mm. tan λ = ${mm(d1.leadM)} / ${fig(1000 * d1.unwrappedBaseM, 2)} = ${fig(Math.tan(lam1), 5)}, so λ = ${deg(lam1, 2)}°.`,
      `Friction angle: φ = tan⁻¹ ${F2(c1.mu)} = ${deg(phi1, 2)}°. The slope ${deg(lam1, 2)}° is gentler than ${deg(phi1, 2)}°, so the thread holds its load.`,
      `Raising: M_r = (W d_m/2) tan(λ + φ). W d_m/2 = ${c1.loadN} N × ${fig(d1.meanDiameterM / 2, 4)} m = ${fig(loadArm(c1, d1), 0)} N·m, and λ + φ = ${deg(lam1 + phi1, 3)}°. M_r = ${fig(loadArm(c1, d1), 0)} × tan ${deg(lam1 + phi1, 3)}° = ${nm(Mr1)}.`,
      `Lowering: M_l = ${fig(loadArm(c1, d1), 0)} × tan(φ − λ) = ${fig(loadArm(c1, d1), 0)} × tan ${deg(phi1 - lam1, 3)}° = ${nm(Ml1)}. It is positive, so you turn the screw down: friction still holds the load.`,
      `Efficiency: η = tan λ / tan(λ + φ) = ${fig(Math.tan(lam1), 5)} / ${tanOf(lam1 + phi1)} = ${P(eta1)} %.`,
      `Check by work. One turn takes 2π × ${T(Mr1)} = ${joules(w1.workInJ)} J and lifts ${c1.loadN} N by ${mm(d1.leadM)} mm, which is ${joules(w1.workOnLoadJ)} J. ${joules(w1.workOnLoadJ)} / ${joules(w1.workInJ)} = ${P(eta1)} %. The other ${joules(w1.frictionWorkJ)} J goes to friction at the thread.`,
      'Meaning. The jack holds its load because its thread is flatter than the friction angle. It pays for that: about two thirds of your work is lost. The thread is an ideal one, and each value is rounded to the digits shown.',
    ] }],
  },
  {
    id: 'F02-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    prompt: `The jack of Worked problem 1 carries ${c1.loadN} N on a square thread of ${c1.outsideMm} mm outside diameter and ${c1.pitchMm} mm pitch, with one start and μ = ${F2(c1.mu)}. It also has a collar: μ_c = ${F2(jackCollar.mu)} on a friction radius of ${jackCollar.radiusMm} mm. The handle is ${c1.handleMm} mm long. (a) Find the collar torque, the total torques to raise and to lower, and the pushes on the handle. (b) Find the overall efficiency. (c) The same jack is made with three starts. Does the thread hold its load? Does the jack? What does it take to lower and to raise it now?`,
    given: [
      `W = ${c1.loadN} N, d_o = ${c1.outsideMm} mm, d_m = ${mm(d1.meanDiameterM)} mm, p = ${c1.pitchMm} mm, one start, μ = ${F2(c1.mu)}`,
      `from Worked problem 1: thread torque ${nm(Mr1)} to raise, ${nm(Ml1)} to lower; φ = ${deg(phi1, 2)}°`,
      `collar: μ_c = ${F2(jackCollar.mu)}, R_c = ${jackCollar.radiusMm} mm (given)`, `handle ℓ = ${c1.handleMm} mm`, 'part (c): three starts',
    ],
    fields: [
      torqueField('Mc', 'Collar torque', Mc), torqueField('Mrt', 'Total torque to raise', Mrt), forceField('Fr', 'Push on the handle to raise', valueOf(d2.handleForceRaiseN)),
      torqueField('Mlt', 'Total torque to lower (size)', size(Mlt)), senseField('sense', 'To lower, you', Mlt), forceField('Fl', 'Push on the handle to lower (size)', size(d2.handleForceLowerN)),
      effField('etao', 'Overall efficiency', valueOf(d2.overallEfficiency!)), stateField('thread3', 'Three starts: the thread alone', d3.threadState), stateField('jack3', 'Three starts: the whole jack', d3.jackState),
      torqueField('Ml3', 'Three starts: total torque to lower (size)', size(d3.totalTorqueLowerNm!)), senseField('sense3', 'Three starts: to lower the jack, you', d3.totalTorqueLowerNm!),
      torqueField('Mr3', 'Three starts: total torque to raise', valueOf(d3.totalTorqueRaiseNm!)), effField('etao3', 'Three starts: overall efficiency', valueOf(d3.overallEfficiency!)),
    ],
    methods: [{ name: 'Solution', steps: [
      `Collar: M_c = μ_c W R_c = ${F2(jackCollar.mu)} × ${c1.loadN} × ${fig(jackCollar.radiusMm / 1000, 3)} = ${nm(Mc)}, against the turning both ways.`,
      `Raising: thread and collar together, ${F3(Mr1)} + ${T(Mc)} = ${F3(Mrt)}, so ${nm(Mrt)}. On the ${fig(c1.handleMm / 1000, 1)} m handle: ${F3(Mrt)} / ${fig(c1.handleMm / 1000, 1)} = ${newtons(valueOf(d2.handleForceRaiseN))}.`,
      `Lowering: ${T(Ml1)} + ${T(Mc)} = ${nm(Mlt)}, turned the lowering way. On the handle: ${T(Mlt)} / ${fig(c1.handleMm / 1000, 1)} = ${newtons(d2.handleForceLowerN)}.`,
      `Overall efficiency: in one turn the load gains W × L = ${c1.loadN} × ${fig(d1.leadM, 3)} = ${joules(w2.workOnLoadJ)} J, and you put in 2π × ${F3(Mrt)} = ${fig(w2.workInJ, 1)} J. η_o = ${joules(w2.workOnLoadJ)} / ${fig(w2.workInJ, 1)} = ${P(valueOf(d2.overallEfficiency!))} %.`,
      `Three starts: L = 3 × ${c1.pitchMm} = ${mm(d3.leadM)} mm, and the run is still π × ${mm(d3.meanDiameterM)} = ${fig(1000 * d3.unwrappedBaseM, 2)} mm. tan λ = ${mm(d3.leadM)} / ${fig(1000 * d3.unwrappedBaseM, 2)}, so λ = ${deg(d3.leadAngleRad, 2)}°. That is steeper than φ = ${deg(phi1, 2)}°: the thread runs down by itself.`,
      `The thread alone, lowering: ${fig(loadArm(c1, d1), 0)} × tan(${deg(phi1, 2)}° − ${deg(d3.leadAngleRad, 2)}°) = ${fig(lower(d3bare), 2)} N·m. It would have to be held back with ${nm(lower(d3bare))}.`,
      `With the collar: ${fig(lower(d3bare), 2)} + ${T(Mc)} = +${nm(d3.totalTorqueLowerNm!)}, turned the lowering way. The jack as a whole holds its load. On the handle: ${T(d3.totalTorqueLowerNm!)} / ${fig(c1.handleMm / 1000, 1)} = ${newtons(d3.handleForceLowerN)}.`,
      `Raising with three starts: at the thread, ${fig(loadArm(c1, d1), 0)} × tan(${deg(d3.leadAngleRad, 2)}° + ${deg(phi1, 2)}°) = ${fig(loadArm(c1, d1), 0)} × tan ${deg(d3.leadAngleRad + phi1, 2)}° = ${nm(raise(d3bare))}. With the collar, ${T(raise(d3bare))} + ${T(Mc)} = ${nm(valueOf(d3.totalTorqueRaiseNm!))}, which is ${T(valueOf(d3.totalTorqueRaiseNm!))} / ${fig(c1.handleMm / 1000, 1)} = ${newtons(valueOf(d3.handleForceRaiseN))} on the handle. The load gains ${c1.loadN} × ${fig(d3.leadM, 3)} = ${joules(w3.workOnLoadJ)} J per turn and you put in 2π × ${T(valueOf(d3.totalTorqueRaiseNm!))} = ${fig(w3.workInJ, 1)} J, so η_o = ${joules(w3.workOnLoadJ)} / ${fig(w3.workInJ, 1)} = ${P(valueOf(d3.overallEfficiency!))} %.`,
      "Meaning. The collar's friction holds a load that the thread alone would let run down. It also takes a large part of your work. Whether such a jack is safe is not something this calculation can say.",
    ] }],
  },
  {
    id: 'F02-P003', kind: 'worked', figure: 'p003', slip: '', explanation: '',
    prompt: `A square thread runs with μ = ${F2(BEST.P003.mu)}. (a) At what lead angle is the thread most efficient, and how efficient is it there? Does such a thread hold its load? (b) What is the most efficient thread with this μ that still holds? (c) On the jack of Worked problem 1, with a mean diameter of ${mm(d1.meanDiameterM)} mm, what lead would put the thread on the edge of holding?`,
    given: [`μ = ${F2(BEST.P003.mu)}`, `part (c): d_m = ${mm(d1.meanDiameterM)} mm`],
    fields: [
      angleField('lamBest', 'Best lead angle', lamBest3 / DEG), effField('etaBest', 'Best efficiency', etaBest3),
      stateField('holds', 'A thread at the best lead angle', lamBest3 < phi3 ? 'self-locking' : 'overhauling'), effField('etaEdge', 'Most efficient thread that still holds', best3.efficiencyAtHoldingEdge),
      lengthField('leadEdge', `Lead on the holding edge, ${mm(d1.meanDiameterM)} mm mean diameter`, edgeLead3),
    ],
    methods: [{ name: 'Solution', steps: [
      `φ = tan⁻¹ ${F2(BEST.P003.mu)} = ${deg(phi3, 2)}°.`,
      `(a) The best lead angle is λ* = 45° − φ/2 = 45° − ${deg(phi3 / 2, 2)}° = ${deg(lamBest3, 2)}°.`,
      `The efficiency there is η* = (1 − sin φ)/(1 + sin φ) = (1 − ${fig(Math.sin(phi3), 4)})/(1 + ${fig(Math.sin(phi3), 4)}) = ${P(etaBest3)} %.`,
      `${deg(lamBest3, 2)}° is much steeper than ${deg(phi3, 2)}°: such a thread does not hold its load.`,
      `(b) A thread that holds is no steeper than φ. The efficiency rises with the lead angle all the way up to ${deg(lamBest3, 2)}°. So the best holding thread is on the edge, λ = φ.`,
      `There η = tan φ / tan 2φ = (1 − μ²)/2 = (1 − ${fig(BEST.P003.mu ** 2, 4)})/2 = ${P(best3.efficiencyAtHoldingEdge)} %, under one half.`,
      `(c) On the edge tan λ = μ, so L = π d_m μ = π × ${mm(d1.meanDiameterM)} × ${F2(BEST.P003.mu)} = ${mm(edgeLead3)} mm.`,
      `Meaning. Two starts of ${c1.pitchMm} mm pitch give a lead of ${mm(twoStarts.leadM)} mm, a slope of ${deg(twoStarts.leadAngleRad, 2)}°, just inside the edge. Its efficiency, ${P(valueOf(twoStarts.threadEfficiency))} %, is close to the best a holding thread can do with this μ.`,
    ] }],
  },
];

const PITCH_AS_LEAD_4 = `${c4.pitchMm} mm is the pitch. With two starts the lead is ${mm(d4.leadM)} mm.`;
const USE_MEAN_4 = `Use the mean diameter, ${mm(d4.meanDiameterM)} mm, not the outside diameter.`;
const PITCH_AS_LEAD_105 = `That uses the pitch as the lead. With two starts the lead is ${mm(d105.leadM)} mm.`;
const PITCH_AS_LEAD = 'That uses the pitch as the lead.';

const practice: readonly F02Problem[] = [
  {
    id: 'F02-P004', kind: 'practice', slip: '',
    prompt: `A screw jack lifts ${c4.loadN / 1000} kN. Its square thread has an outside diameter of ${c4.outsideMm} mm, a pitch of ${c4.pitchMm} mm and two starts; μ = ${F2(c4.mu)}. The collar has μ_c = ${F2(c4.collar.mu)} on a friction radius of ${c4.collar.radiusMm} mm, and the handle is ${c4.handleMm} mm long. Find the lead angle, say whether the thread holds its load, and find the thread torques to raise and to lower, the thread efficiency, the total torques, the pushes on the handle and the overall efficiency.`,
    given: [`W = 25 000 N`, `d_o = ${c4.outsideMm} mm, p = ${c4.pitchMm} mm, two starts, μ = ${F2(c4.mu)}`, `μ_c = ${F2(c4.collar.mu)}, R_c = ${c4.collar.radiusMm} mm, ℓ = ${c4.handleMm} mm`],
    fields: [
      angleField('lam', 'Lead angle', d4.leadAngleRad / DEG), stateField('state', 'The thread alone', d4.threadState),
      torqueField('Mr', 'Thread torque to raise', Mr4, TIGHT.p004Torque), torqueField('Ml', 'Thread torque to lower (size)', size(Ml4), TIGHT.p004Lower),
      senseField('sense', 'The thread alone: to lower, you', Ml4), effField('eta', 'Thread efficiency', eta4),
      torqueField('Mrt', 'Total torque to raise', Mrt4, TIGHT.p004Torque), torqueField('Mlt', 'Total torque to lower (size)', size(Mlt4), TIGHT.p004Torque),
      senseField('sensec', 'With the collar: to lower, you', Mlt4), forceField('Fr', 'Push on the handle to raise', Fr4, TIGHT.p004Force),
      forceField('Fl', 'Push on the handle to lower (size)', size(Fl4), TIGHT.p004Force), effField('etao', 'Overall efficiency', etao4),
    ],
    hints: ['Lead = pitch × starts. Mean diameter = outside diameter − pitch/2.', "M = (W d_m/2) tan(φ + λ) to raise and (W d_m/2) tan(φ − λ) to lower. Then add the collar's μ_c W R_c to both."],
    advice: {
      lam: wrong('tan λ = lead / (π × mean diameter).', [pitch4.leadAngleRad / DEG, PITCH_AS_LEAD_4], [mean4.leadAngleRad / DEG, USE_MEAN_4]),
      state: ['Compare the lead angle with tan⁻¹ ' + F2(c4.mu) + '.', 'It is close, but the two angles are not equal.', 'Compare the lead angle with the friction angle again: they are close, but one is smaller.'],
      Mr: wrong(`M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = ${fig(loadArm(c4, d4), 0)} N·m.`,
        [raise(pitch4), `That uses the pitch as the lead. With two starts the lead is ${mm(lead(d4))} mm.`], [raise(mean4), USE_MEAN_4],
        [Mrt4, 'That includes the collar. This box is the thread alone.'], [addedRaise(c4), 'tan(λ + φ) is not tan λ + tan φ. Add the angles first.']),
      Ml: wrong('M_l = (W d_m/2) tan(φ − λ).', [size(lower(pitch4)), PITCH_AS_LEAD], [addedLower(c4), 'tan(φ − λ) is not tan φ − tan λ. Subtract the angles first.'],
        [Mr4, 'Lowering, friction changes direction: use tan(φ − λ).']),
      sense: ['', 'The thread is gentler than the friction angle, so the load will not run down by itself. You must turn it down.'],
      eta: effAdvice(eta4, 'η = tan λ / tan(λ + φ).', [100 * (Math.tan(d4.leadAngleRad) / c4.mu), 'Efficiency is tan λ / tan(λ + φ), not tan λ / tan φ.'],
        [100 * valueOf(pitch4.threadEfficiency), PITCH_AS_LEAD]),
      Mrt: wrong('Total = thread torque + μ_c W R_c.', [Mr4, `Add the collar's torque, ${nm(Mc4)}.`], [addedRaise(c4) + Mc4, 'The thread part uses tan(λ + φ), not tan λ + tan φ.']),
      Mlt: wrong('Total = thread torque to lower + collar torque.', [size(Ml4), `The collar rubs when lowering too: add ${nm(Mc4)}.`],
        [size(Ml4 - Mc4), 'The collar resists turning both ways, so add it; do not subtract it.']),
      sensec: ['', 'The collar only adds friction to a thread that already holds. You must turn it down.'],
      Fr: wrong('Push = total torque / handle length, with the length in metres.', [valueOf(bare4.handleForceRaiseN), 'That leaves out the collar.'],
        [(addedRaise(c4) + Mc4) / handle4, 'The thread part uses tan(λ + φ), not tan λ + tan φ.']),
      Fl: wrong(`Push = total torque to lower / ${fig(handle4, 1)} m.`, [size(bare4.handleForceLowerN), 'That leaves out the collar.'],
        [size(Ml4 - Mc4) / handle4, 'The collar torque must be added, not subtracted.']),
      etao: effAdvice(etao4, 'η_o = W L / (2π × total torque to raise).', [100 * eta4, 'That is the thread alone. Use the total torque with the collar.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `d_m = ${c4.outsideMm} − ${fig(c4.pitchMm / 2, 0)} = ${mm(d4.meanDiameterM)} mm and L = 2 × ${c4.pitchMm} = ${mm(d4.leadM)} mm. tan λ = ${mm(d4.leadM)} / (π × ${mm(d4.meanDiameterM)}) = ${tanOf(d4.leadAngleRad)}, so λ = ${deg(d4.leadAngleRad, 2)}°.`,
      `φ = tan⁻¹ ${F2(c4.mu)} = ${deg(d4.frictionAngleRad, 2)}°. λ is less than φ: it holds, only just.`,
      `W d_m/2 = 25 000 × ${fig(d4.meanDiameterM / 2, 3)} = ${fig(loadArm(c4, d4), 0)} N·m.`,
      `M_r = ${fig(loadArm(c4, d4), 0)} × tan ${deg(d4.leadAngleRad + d4.frictionAngleRad, 2)}° = ${nm(Mr4)}. M_l = ${fig(loadArm(c4, d4), 0)} × tan ${deg(d4.frictionAngleRad - d4.leadAngleRad, 3)}° = ${nm(Ml4)}, turned down.`,
      `η = tan ${deg(d4.leadAngleRad, 2)}° / tan ${deg(d4.leadAngleRad + d4.frictionAngleRad, 2)}° = ${P(eta4)} %.`,
      `M_c = ${F2(c4.collar.mu)} × 25 000 × ${fig(c4.collar.radiusMm / 1000, 3)} = ${fig(Mc4, 2)} N·m.`,
      `Raising: ${F3(Mr4)} + ${fig(Mc4, 2)} = ${F3(Mrt4)}, so ${nm(Mrt4)}; on the handle ${F3(Mrt4)} / ${fig(handle4, 1)} = ${newtons(Fr4)}. Lowering: ${F3(Ml4)} + ${fig(Mc4, 2)} = ${nm(Mlt4)}, turned down; on the handle ${T(Mlt4)} / ${fig(handle4, 1)} = ${newtons(Fl4)}.`,
      `In one turn the load gains 25 000 × ${fig(d4.leadM, 3)} = ${joules(w4.workOnLoadJ)} J and you put in 2π × ${F3(Mrt4)} = ${fig(w4.workInJ, 1)} J. η_o = ${joules(w4.workOnLoadJ)} / ${fig(w4.workInJ, 1)} = ${P(etao4)} %.`,
    ] }],
    explanation: "The thread is very close to the holding edge, so lowering it takes little torque at the thread. Most of the lowering torque is the collar's.",
  },
  {
    id: 'F02-P005', kind: 'practice', slip: '',
    prompt: `A lead screw carries ${CASES.P005.loadN / 1000} kN. Its square thread has a mean diameter of ${mm(d5.meanDiameterM)} mm and a lead of ${mm(d5.leadM)} mm; μ = ${F2(CASES.P005.mu)}; no collar. Does it hold its load? Find the torque to raise the load, the torque needed while lowering and which way it acts, and the efficiency.`,
    given: [`W = ${CASES.P005.loadN} N`, `d_m = ${mm(d5.meanDiameterM)} mm, L = ${mm(d5.leadM)} mm`, `μ = ${F2(CASES.P005.mu)}`],
    fields: [
      stateField('state', 'With no torque, the load', d5.threadState), torqueField('Mr', 'Torque to raise', Mr5), torqueField('Ml', 'Torque while lowering (size)', size(Ml5)),
      senseField('sense', 'While lowering, you', Ml5), effField('eta', 'Efficiency', eta5),
    ],
    hints: ['Compare the lead angle with the friction angle.', 'A negative lowering torque means you must hold the load back.'],
    advice: {
      state: [`The lead angle is ${deg(d5.leadAngleRad, 2)}° and the friction angle ${deg(d5.frictionAngleRad, 2)}°. The thread is steeper than friction can hold.`, 'Compare tan⁻¹(L / (π d_m)) with tan⁻¹ μ.', 'Compare tan⁻¹(L / (π d_m)) with tan⁻¹ μ.'],
      Mr: wrong(`M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = ${fig(loadArm(CASES.P005, d5), 0)} N·m.`, [addedRaise(CASES.P005), 'tan(λ + φ) is not tan λ + tan φ. Add the angles first.'], [2 * Mr5, `Use the mean radius, half of ${mm(d5.meanDiameterM)} mm.`]),
      Ml: wrong(`M_l = ${fig(loadArm(CASES.P005, d5), 0)} × tan(φ − λ); give its size here.`, [size(2 * Ml5), `Use the mean radius, half of ${mm(d5.meanDiameterM)} mm.`], [Mr5, 'That is the torque to raise. Lowering uses tan(φ − λ).']),
      sense: ['The lowering torque is negative: the load drives the screw, so your hand holds it back.', ''],
      eta: effAdvice(eta5, 'η = tan λ / tan(λ + φ).', [100 * (Math.tan(d5.leadAngleRad) / CASES.P005.mu), 'Efficiency is tan λ / tan(λ + φ), never more than 100 %.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `λ = tan⁻¹(${mm(d5.leadM)} / (π × ${mm(d5.meanDiameterM)})) = ${deg(d5.leadAngleRad, 2)}°. φ = tan⁻¹ ${F2(CASES.P005.mu)} = ${deg(d5.frictionAngleRad, 2)}°. λ is more than φ: it runs down.`,
      `W d_m/2 = ${CASES.P005.loadN} × ${fig(d5.meanDiameterM / 2, 3)} = ${fig(loadArm(CASES.P005, d5), 0)} N·m.`,
      `Raising: ${fig(loadArm(CASES.P005, d5), 0)} × tan ${deg(d5.leadAngleRad + d5.frictionAngleRad, 2)}° = ${nm(Mr5)}.`,
      `Lowering: ${fig(loadArm(CASES.P005, d5), 0)} × tan(${deg(d5.frictionAngleRad, 2)}° − ${deg(d5.leadAngleRad, 2)}°) = ${fig(loadArm(CASES.P005, d5), 0)} × tan(${deg(d5.frictionAngleRad - d5.leadAngleRad, 2)}°) = ${fig(Ml5, 2)} N·m. Hold it back with ${nm(Ml5)}.`,
      `Efficiency: tan ${deg(d5.leadAngleRad, 2)}° / tan ${deg(d5.leadAngleRad + d5.frictionAngleRad, 2)}° = ${P(eta5)} %.`,
    ] }],
    explanation: 'This screw wastes less of your work than the jack, and the price is that it cannot hold its load by itself.',
  },
  {
    id: 'F02-P006', kind: 'practice', slip: '',
    prompt: `With μ = ${F2(BEST.P006.mu)}, at what lead angle is a square thread most efficient, and how efficient is it? Does that thread hold its load? What is the most efficient thread that still holds its load?`,
    given: [`μ = ${F2(BEST.P006.mu)}`],
    fields: [
      angleField('lamBest', 'Best lead angle', lamBest6 / DEG), effField('etaBest', 'Best efficiency', etaBest6),
      stateField('holds', 'A thread at that angle', lamBest6 < phi6 ? 'self-locking' : 'overhauling'), effField('etaEdge', 'Most efficient thread that holds', edge6),
    ],
    hints: ['The best lead angle is 45° − φ/2.', 'The best thread that holds is on the edge, λ = φ, where η = (1 − μ²)/2.'],
    advice: {
      lamBest: wrong(`Find φ = tan⁻¹ ${F2(BEST.P006.mu)}, then 45° − φ/2.`, [45 - phi6 / DEG, 'Subtract half the friction angle, not all of it.'], [45 + phi6 / DEG / 2, 'The half friction angle is subtracted from 45°, not added.']),
      etaBest: effAdvice(etaBest6, 'η* = (1 − sin φ)/(1 + sin φ).', [100 * edge6, 'That is the best thread that holds. The best of all is steeper.']),
      holds: ['Compare the best lead angle with the friction angle: it is far steeper.', 'Compare the best lead angle with the friction angle: it is far steeper.', ''],
      etaEdge: effAdvice(edge6, 'On the edge η = (1 − μ²)/2.', [100 * etaBest6, `That thread does not hold. A holding thread is no steeper than ${deg(phi6, 2)}°.`], [100 * ((1 - BEST.P006.mu) / 2), 'Square μ before you subtract it: (1 − μ²)/2.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `φ = tan⁻¹ ${F2(BEST.P006.mu)} = ${deg(phi6, 2)}°.`,
      `Best lead angle: 45° − ${deg(phi6 / 2, 2)}° = ${deg(lamBest6, 2)}°. Best efficiency: (1 − sin φ)/(1 + sin φ) = ${P(etaBest6)} %.`,
      `${deg(lamBest6, 2)}° is far steeper than ${deg(phi6, 2)}°: it does not hold.`,
      `The best holding thread is on the edge: (1 − ${fig(BEST.P006.mu ** 2, 2)})/2 = ${P(edge6)} %.`,
    ] }],
    explanation: 'Less friction makes the best thread much better, but the best holding thread can never pass one half.',
  },
  {
    id: 'F02-P007', kind: 'practice', slip: '',
    prompt: `A small press screw carries ${c7.loadN} N. Its square thread has an outside diameter of ${c7.outsideMm} mm, a pitch of ${c7.pitchMm} mm and three starts; μ = ${F2(c7.mu)}. Its collar has μ_c = ${F2(c7.collar.mu)} on a friction radius of ${c7.collar.radiusMm} mm; the handle is ${c7.handleMm} mm long. Does the thread alone hold the load? Does the press with its collar? Find the torque and the handle push to lower the load, and to raise it.`,
    given: [`W = ${c7.loadN} N`, `d_o = ${c7.outsideMm} mm, p = ${c7.pitchMm} mm, three starts, μ = ${F2(c7.mu)}`, `μ_c = ${F2(c7.collar.mu)}, R_c = ${c7.collar.radiusMm} mm, ℓ = ${c7.handleMm} mm`],
    fields: [
      stateField('thread', 'The thread alone', d7.threadState), stateField('press', 'The press with its collar', d7.jackState),
      torqueField('Mlt', 'Total torque to lower (size)', size(Mlt7)), senseField('sense', 'To lower, you', Mlt7), forceField('Fl', 'Push on the handle to lower (size)', size(Fl7)),
      torqueField('Mrt', 'Total torque to raise', Mrt7), forceField('Fr', 'Push on the handle to raise', Fr7), effField('etao', 'Overall efficiency', etao7),
    ],
    hints: ['First the thread alone: compare λ and φ, and find (W d_m/2) tan(φ − λ).', "Add the collar's μ_c W R_c to the lowering torque. If the sum is positive, the press holds."],
    advice: {
      thread: [`With three starts the lead is ${mm(d7.leadM)} mm and the slope ${deg(d7.leadAngleRad, 2)}°, steeper than ${deg(d7.frictionAngleRad, 2)}°.`, `Compare the lead angle with tan⁻¹ ${F2(c7.mu)}.`, ''],
      press: ['', 'Add the collar torque to the thread\'s lowering torque and look at the sign.', "The collar's friction torque is larger than the torque needed to hold the thread back."],
      Mlt: wrong('Total = thread torque to lower, with its sign, + collar torque.', [size(lower(bare7)), 'That is the thread alone. Add the collar.'],
        [size(lower(bare7)) + Mc7, "The thread's lowering torque is negative. Add the collar's torque to it, keeping that sign."],
        [size(pitch7.totalTorqueLowerNm!), `That uses the pitch as the lead. With three starts the lead is ${mm(d7.leadM)} mm.`]),
      sense: ['', 'With its collar the press holds the load, so you turn the screw down.'],
      Fl: wrong(`Push = total torque / ${fig(handle7, 2)} m.`, [size(bare7.handleForceLowerN), 'That is the thread without its collar.'], [size(pitch7.handleForceLowerN), PITCH_AS_LEAD]),
      Mrt: wrong("Total = (W d_m/2) tan(λ + φ) + μ_c W R_c.", [raise(bare7), `Add the collar's ${nm(Mc7)}.`], [valueOf(pitch7.totalTorqueRaiseNm!), PITCH_AS_LEAD]),
      Fr: wrong(`Push = total torque / ${fig(handle7, 2)} m.`, [valueOf(bare7.handleForceRaiseN), 'That leaves out the collar.'], [valueOf(pitch7.handleForceRaiseN), PITCH_AS_LEAD]),
      etao: effAdvice(etao7, 'η_o = W L / (2π × total torque to raise).', [100 * valueOf(bare7.threadEfficiency), 'That is the thread alone. Use the total torque with the collar.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `d_m = ${c7.outsideMm} − ${fig(c7.pitchMm / 2, 1)} = ${mm(d7.meanDiameterM)} mm, L = 3 × ${c7.pitchMm} = ${mm(d7.leadM)} mm, λ = ${deg(d7.leadAngleRad, 2)}°. φ = ${deg(d7.frictionAngleRad, 2)}°: the thread runs down.`,
      `W d_m/2 = ${c7.loadN} × ${fig(d7.meanDiameterM / 2, 5)} = ${fig(loadArm(c7, d7), 0)} N·m. Lowering, thread alone: ${fig(loadArm(c7, d7), 0)} × tan(${deg(d7.frictionAngleRad, 2)}° − ${deg(d7.leadAngleRad, 2)}°) = ${fig(lower(bare7), 2)} N·m.`,
      `Collar: ${F2(c7.collar.mu)} × ${c7.loadN} × ${fig(c7.collar.radiusMm / 1000, 3)} = ${nm(Mc7)}.`,
      `Total to lower: ${fig(lower(bare7), 2)} + ${T(Mc7)} = +${nm(Mlt7)}, turned down: the press holds. On the handle: ${T(Mlt7)} / ${fig(handle7, 2)} = ${newtons(Fl7)}.`,
      `Total to raise: the thread alone needs ${fig(loadArm(c7, d7), 0)} × tan(${deg(d7.leadAngleRad, 2)}° + ${deg(d7.frictionAngleRad, 2)}°) = ${fig(loadArm(c7, d7), 0)} × tan ${deg(d7.leadAngleRad + d7.frictionAngleRad, 2)}° = ${nm(raise(bare7))}. With the collar, ${T(raise(bare7))} + ${T(Mc7)} = ${nm(Mrt7)}, which is ${T(Mrt7)} / ${fig(handle7, 2)} = ${newtons(Fr7)} on the handle.`,
      `In one turn the load gains ${c7.loadN} × ${fig(d7.leadM, 3)} = ${joules(w7.workOnLoadJ)} J and you put in 2π × ${T(Mrt7)} = ${fig(w7.workInJ, 1)} J. η_o = ${joules(w7.workOnLoadJ)} / ${fig(w7.workInJ, 1)} = ${P(etao7)} %.`,
    ] }],
    explanation: 'Here the collar is what holds the load. If the collar were greased so that it rubbed less, the same press could start to run back.',
  },
];

export const solved: readonly F02Problem[] = [...worked, ...practice.map((p) => ({ ...p, hint: p.hints!.join(' ') }))];

const question = (p: Omit<F02Problem, 'kind' | 'slip' | 'hint'>): F02Problem => ({ ...p, kind: 'item', slip: '', hint: p.hints!.join(' ') });

export const items: readonly F02Problem[] = [
  question({
    id: 'F02-P101', lo: 'LO1',
    prompt: `A square thread has three starts, an outside diameter of ${CASES.P101.outsideMm} mm and a pitch of ${CASES.P101.pitchMm} mm. Find its lead, its mean diameter and its lead angle.`,
    given: [`three starts, d_o = ${CASES.P101.outsideMm} mm, p = ${CASES.P101.pitchMm} mm`],
    fields: [lengthField('lead', 'Lead', d101.leadM), lengthField('dm', 'Mean diameter', d101.meanDiameterM), angleField('lam', 'Lead angle', d101.leadAngleRad / DEG)],
    hints: ['Lead = pitch × number of starts.', 'Mean diameter = outside diameter − pitch/2. Then tan λ = lead / (π × mean diameter).'],
    advice: {
      lead: wrong('Lead = number of starts × pitch.', [1000 * pitch101.leadM, 'That is the pitch. With three starts the screw moves three pitches in one turn.']),
      dm: wrong('d_m = d_o − p/2.', [CASES.P101.outsideMm, 'That is the outside diameter. Take off half the pitch.'],
        [1000 * d101.coreDiameterM, 'That is the core diameter, at the bottom of the grooves. The mean diameter takes off half the pitch, not the whole pitch.']),
      lam: wrong('tan λ = lead / (π × mean diameter).', [pitch101.leadAngleRad / DEG, 'That is the pitch. With three starts the screw moves three pitches in one turn.'],
        [outer101.leadAngleRad / DEG, `Use the mean diameter, ${mm(d101.meanDiameterM)} mm, not the outside diameter.`],
        [core101.leadAngleRad / DEG, `That uses the core diameter, ${mm(d101.coreDiameterM)} mm. The thread is unwrapped at the mean diameter.`]),
    },
    explanation: `Lead 3 × ${CASES.P101.pitchMm} = ${mm(d101.leadM)} mm; mean diameter ${CASES.P101.outsideMm} − ${fig(CASES.P101.pitchMm / 2, 0)} = ${mm(d101.meanDiameterM)} mm; λ = tan⁻¹(${mm(d101.leadM)} / (π × ${mm(d101.meanDiameterM)})) = ${deg(d101.leadAngleRad, 2)}°.`,
  }),
  question({
    id: 'F02-P102', lo: 'LO1',
    prompt: `A jack screw raises its load ${TRAVEL.mm} mm in ${TRAVEL.turns} turns of the handle. Its square thread has a pitch of ${fig(CASES.P102.pitchMm, 1)} mm and a mean diameter of ${mm(d102.meanDiameterM)} mm. How many starts does it have, and what is its lead angle?`,
    given: [`${TRAVEL.mm} mm in ${TRAVEL.turns} turns`, `p = ${fig(CASES.P102.pitchMm, 1)} mm, d_m = ${mm(d102.meanDiameterM)} mm`],
    fields: [num('starts', 'Number of starts', '', lead102 / CASES.P102.pitchMm, 0, { integer: true }), angleField('lam', 'Lead angle', d102.leadAngleRad / DEG)],
    hints: ['The distance moved in one turn is the lead.', 'Starts = lead / pitch.'],
    advice: {
      starts: wrong('Find the lead first: the travel divided by the turns.', [1, 'Find how far the screw moves in one turn, then compare it with the pitch.']),
      lam: wrong(`tan λ = lead / (π × ${mm(d102.meanDiameterM)}).`, [pitch102.leadAngleRad / DEG, 'That uses the pitch as the lead. Divide the travel by the turns to get the lead.']),
    },
    explanation: `Lead ${TRAVEL.mm} / ${TRAVEL.turns} = ${mm(d102.leadM)} mm, which is ${fig(lead102 / CASES.P102.pitchMm, 0)} pitches, so ${fig(lead102 / CASES.P102.pitchMm, 0)} starts; λ = tan⁻¹(${mm(d102.leadM)} / (π × ${mm(d102.meanDiameterM)})) = ${deg(d102.leadAngleRad, 2)}°.`,
  }),
  question({
    id: 'F02-P103', lo: 'LO2',
    prompt: `A screw jack lifts ${c103.loadN / 1000} kN with a single-start square thread of ${c103.outsideMm} mm outside diameter and ${c103.pitchMm} mm pitch; μ = ${F2(c103.mu)}. Leave out the collar. Find the torque to raise the load and the torque to lower it, and say whether lowering means turning the screw down or holding it back.`,
    given: ['W = 12 000 N', `d_o = ${c103.outsideMm} mm, p = ${c103.pitchMm} mm, one start, μ = ${F2(c103.mu)}`],
    fields: [torqueField('Mr', 'Torque to raise', raise(d103), TIGHT.p103Torque), torqueField('Ml', 'Torque to lower (size)', size(lower(d103)), TIGHT.p103Torque), senseField('sense', 'To lower, you', lower(d103))],
    hints: [`The mean diameter is ${mm(d103.meanDiameterM)} mm. Find λ and φ.`, 'Raise: (W d_m/2) tan(φ + λ). Lower: (W d_m/2) tan(φ − λ).'],
    advice: {
      Mr: wrong(`M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = ${fig(loadArm(c103, d103), 0)} N·m.`,
        [addedRaise(c103), 'tan(λ + φ) is not tan λ + tan φ. Add the angles first.'],
        [radiusOnly103(Math.tan(d103.leadAngleRad + d103.frictionAngleRad)), `Use the mean radius, ${mm(d103.meanDiameterM / 2)} mm, not half of ${c103.outsideMm} mm.`],
        [raise(outer103), `Use the mean diameter, ${mm(d103.meanDiameterM)} mm, not the outside diameter, ${c103.outsideMm} mm.`]),
      Ml: wrong('M_l = (W d_m/2) tan(φ − λ).', [addedLower(c103), 'tan(φ − λ) is not tan φ − tan λ. Subtract the angles first.'],
        [raise(d103), 'Lowering is not raising backwards: friction changes direction, so use tan(φ − λ).'],
        [lower(outer103), `Use the mean diameter, ${mm(d103.meanDiameterM)} mm, not ${c103.outsideMm} mm.`],
        [radiusOnly103(Math.tan(d103.frictionAngleRad - d103.leadAngleRad)), `Use the mean radius, ${mm(d103.meanDiameterM / 2)} mm, not half of ${c103.outsideMm} mm.`],
        [0, 'Friction still holds the load: lowering needs torque.']),
      sense: ['', `λ = ${deg(d103.leadAngleRad, 2)}° is gentler than φ = ${deg(d103.frictionAngleRad, 2)}°, so the load does not run down. You must turn it down.`],
    },
    explanation: `d_m = ${mm(d103.meanDiameterM)} mm, λ = ${deg(d103.leadAngleRad, 2)}°, φ = ${deg(d103.frictionAngleRad, 2)}°, W d_m/2 = ${fig(loadArm(c103, d103), 0)} N·m. Raise ${fig(loadArm(c103, d103), 0)} × tan ${deg(d103.leadAngleRad + d103.frictionAngleRad, 3)}° = ${nm(raise(d103))}. Lower ${fig(loadArm(c103, d103), 0)} × tan ${deg(d103.frictionAngleRad - d103.leadAngleRad, 3)}° = ${nm(lower(d103))}, turned down.`,
  }),
  question({
    id: 'F02-P104', lo: 'LO2',
    prompt: `A jack lifts ${c104.loadN / 1000} kN. Its single-start square thread has an outside diameter of ${c104.outsideMm} mm and a pitch of ${c104.pitchMm} mm; μ = ${F2(c104.mu)}. The collar has μ_c = ${F2(c104.collar.mu)} on a friction radius of ${c104.collar.radiusMm} mm. The handle is ${c104.handleMm} mm long. Find the push on the end of the handle to raise the load and to lower it.`,
    given: ['W = 20 000 N', `d_o = ${c104.outsideMm} mm, p = ${c104.pitchMm} mm, one start, μ = ${F2(c104.mu)}`, `μ_c = ${F2(c104.collar.mu)}, R_c = ${c104.collar.radiusMm} mm, ℓ = ${c104.handleMm} mm`],
    fields: [forceField('Fr', 'Push to raise', Fr104, TIGHT.p104Raise), forceField('Fl', 'Push to lower (size)', size(Fl104), TIGHT.p104Lower), senseField('sense', 'To lower, you', d104.totalTorqueLowerNm!)],
    hints: ['Find the two thread torques first. Then the collar adds μ_c W R_c to both.', 'Push on the handle = total torque / handle length.'],
    advice: {
      Fr: wrong(`Push = (thread torque + collar torque) / ${fig(handle104, 1)} m.`, [(addedRaise(c104) + Mc104) / handle104, 'The thread part uses tan(λ + φ), not tan λ + tan φ.'],
        [valueOf(bare104.handleForceRaiseN), `The collar's friction is missing: it adds ${nm(Mc104)}.`]),
      Fl: wrong(`Push = (thread torque to lower + collar torque) / ${fig(handle104, 1)} m.`, [size(bare104.handleForceLowerN), "The collar's friction is missing: it rubs when lowering too."],
        [size(lower(d104) - Mc104) / handle104, 'The collar resists turning both ways, so add it when lowering too.']),
      sense: ['', 'The thread alone already holds the load, and the collar adds friction. You must turn the screw down.'],
    },
    explanation: `d_m = ${mm(d104.meanDiameterM)} mm, λ = ${deg(d104.leadAngleRad, 2)}°, φ = ${deg(d104.frictionAngleRad, 2)}°, W d_m/2 = ${fig(loadArm(c104, d104), 0)} N·m. Thread: raise ${fig(loadArm(c104, d104), 0)} × tan ${deg(d104.leadAngleRad + d104.frictionAngleRad, 4)}° = ${nm(raise(d104))}; lower ${fig(loadArm(c104, d104), 0)} × tan ${deg(d104.frictionAngleRad - d104.leadAngleRad, 3)}° = ${nm(lower(d104))}. Collar: ${F2(c104.collar.mu)} × 20 000 × ${fig(c104.collar.radiusMm / 1000, 3)} = ${fig(Mc104, 2)} N·m. Totals ${F2(raise(d104))} + ${fig(Mc104, 2)} = ${F2(valueOf(d104.totalTorqueRaiseNm!))} N·m and ${F2(lower(d104))} + ${fig(Mc104, 2)} = ${F2(d104.totalTorqueLowerNm!)} N·m. Pushes ${F2(valueOf(d104.totalTorqueRaiseNm!))} / ${fig(handle104, 1)} = ${newtons(Fr104)} and ${F2(d104.totalTorqueLowerNm!)} / ${fig(handle104, 1)} = ${newtons(Fl104)}, turned down to lower.`,
  }),
  question({
    id: 'F02-P105', lo: 'LO3',
    prompt: `A lead screw carries ${c105.loadN / 1000} kN. Its square thread has an outside diameter of ${fig(c105.outsideMm, 1)} mm, a pitch of ${c105.pitchMm} mm and two starts; μ = ${F2(c105.mu)}. (a) First without a collar: will the load stay up if you let go? What torque is needed while lowering, and which way does it act? How efficient is the thread? (b) A collar is then fitted, with μ_c = ${F2(CASES.P105collar.collar.mu)} on a friction radius of ${CASES.P105collar.collar.radiusMm} mm. Does the whole screw with its collar hold the load? What torque is needed while lowering now, and which way?`,
    given: [`W = ${c105.loadN} N`, `d_o = ${fig(c105.outsideMm, 1)} mm, p = ${c105.pitchMm} mm, two starts, μ = ${F2(c105.mu)}`, `part (b): collar μ_c = ${F2(CASES.P105collar.collar.mu)}, R_c = ${CASES.P105collar.collar.radiusMm} mm`],
    fields: [
      choice('stays', 'Let go, the load', ['stays up', 'runs down'], d105.jackState === 'runs-back' ? 1 : 0), torqueField('Ml', 'Torque while lowering (size)', size(Ml105), TIGHT.p105Lower),
      senseField('sense', 'While lowering, you', Ml105), effField('eta', 'Thread efficiency', eta105),
      choice('staysc', 'With the collar, let go: the load', ['stays up', 'runs down'], d105c.jackState === 'runs-back' ? 1 : 0), torqueField('Mlc', 'With the collar: torque while lowering (size)', size(Mlc105)),
      senseField('sensec', 'With the collar, while lowering, you', Mlc105),
    ],
    hints: [`The lead is ${mm(d105.leadM)} mm and the mean diameter ${mm(d105.meanDiameterM)} mm. Compare λ with φ.`, "A negative lowering torque is a holding-back torque. For part (b), add the collar's μ_c W R_c to it, keeping the sign."],
    advice: {
      stays: [`With two starts the lead is ${mm(d105.leadM)} mm, not ${c105.pitchMm} mm: the slope is ${deg(d105.leadAngleRad, 2)}°, steeper than ${deg(d105.frictionAngleRad, 2)}°.`, ''],
      Ml: wrong('M_l = (W d_m/2) tan(φ − λ); give its size here.', [size(addedLower(c105)), 'tan(φ − λ) is not tan φ − tan λ. Subtract the angles first.'], [size(lower(pitch105)), PITCH_AS_LEAD_105]),
      sense: ['The lowering torque is negative: the load drives the screw.', ''],
      eta: effAdvice(eta105, 'η = tan λ / tan(λ + φ).', [100 * (Math.tan(d105.leadAngleRad) / c105.mu), 'Efficiency is tan λ / tan(λ + φ), never more than 100 %.'], [100 * valueOf(pitch105.threadEfficiency), PITCH_AS_LEAD]),
      staysc: ['', "Add the collar's friction torque to the thread's lowering torque and look at the sign."],
      Mlc: wrong('Total = thread torque to lower, with its sign, + μ_c W R_c.', [size(Ml105) + Mc105, "The thread's lowering torque is negative. Add the collar's torque to it, keeping that sign."],
        [size(Ml105), "That is the thread alone. Add the collar's torque."], [size(pitch105c.totalTorqueLowerNm!), PITCH_AS_LEAD_105]),
      sensec: ['', "The collar's friction is larger than the torque that held the load back, so now you must turn the screw down."],
    },
    explanation: `d_m = ${mm(d105.meanDiameterM)} mm, L = ${mm(d105.leadM)} mm, λ = ${deg(d105.leadAngleRad, 2)}°, φ = ${deg(d105.frictionAngleRad, 2)}°: λ is larger, so it runs down. W d_m/2 = ${fig(loadArm(c105, d105), 0)} N·m. Lowering ${fig(loadArm(c105, d105), 0)} × tan(${deg(d105.frictionAngleRad, 3)}° − ${deg(d105.leadAngleRad, 3)}°) = ${fig(Ml105, 2)} N·m, so hold it back with ${nm(Ml105)}. Efficiency tan ${deg(d105.leadAngleRad, 2)}° / tan ${deg(d105.leadAngleRad + d105.frictionAngleRad, 2)}° = ${P(eta105)} %. With the collar: M_c = ${F2(CASES.P105collar.collar.mu)} × ${c105.loadN} × ${fig(CASES.P105collar.collar.radiusMm / 1000, 3)} = ${fig(Mc105, 2)} N·m, and ${fig(Ml105, 2)} + ${fig(Mc105, 2)} = ${nm(Mlc105)}. The whole screw holds the load, and you turn it down with ${nm(Mlc105)}.`,
  }),
  question({
    id: 'F02-P106', lo: 'LO3',
    prompt: `A designer wants a square-thread screw, with μ = ${F2(BEST.P106.mu)} (a teaching value), that holds its load and is 55 % efficient, the thread alone. Is it possible? Give the best efficiency of a thread that holds its load. Then give the best efficiency possible with this μ, and its lead angle.`,
    given: [`μ = ${F2(BEST.P106.mu)}`],
    fields: [
      choice('possible', 'A holding thread at 55 %', ['is possible', 'is not possible'], 0.55 <= edge106 ? 0 : 1),
      effField('etaHold', 'Best efficiency of a holding thread', edge106, TIGHT.p106Holding), effField('etaBest', 'Best efficiency possible', etaBest106), angleField('lamBest', 'Lead angle for it', lamBest106 / DEG),
    ],
    hints: ['A thread that holds is no steeper than the friction angle.', 'On the holding edge, η = (1 − μ²)/2.'],
    advice: {
      possible: [`A thread with 55 % efficiency is steeper than the friction angle of ${deg(d106.frictionAngleRad, 1)}°, so it lets the load run down.`, ''],
      etaHold: effAdvice(edge106, 'Use (1 − μ²)/2.', [100 * etaBest106, 'That is the best of all threads. It is far steeper than the friction angle, so it does not hold.'], [50, '(1 − μ²)/2 is just under one half.']),
      etaBest: effAdvice(etaBest106, 'η* = (1 − sin φ)/(1 + sin φ).', [100 * edge106, 'That is the best that holds. The best of all is steeper.']),
      lamBest: wrong('λ* = 45° − φ/2.', [45 - d106.frictionAngleRad / DEG, 'Subtract half the friction angle from 45°, not all of it.']),
    },
    explanation: `No. A thread that holds reaches at most (1 − ${F2(BEST.P106.mu)}²)/2 = ${P(edge106)} %. The best with this μ is ${P(etaBest106)} % at ${deg(lamBest106, 2)}°, and that thread does not hold.`,
  }),
];

export const METHODS_INTRO = 'Five methods are taught here.';
export const METHODS: readonly { readonly name: string; readonly text: string }[] = [
  { name: 'The shape of the thread', text: 'mean diameter, lead from pitch and starts, and lead angle (Worked problem 1; Practice problem 1).' },
  { name: 'Raising and lowering', text: 'the torque to raise and to lower, and which way your hand acts (Worked problem 1; Practice problems 1, 2 and 4).' },
  { name: 'The collar', text: "the collar's torque, the totals, the push on the handle and the overall efficiency (Worked problem 2; Practice problems 1 and 4)." },
  { name: 'Holding', text: 'whether the thread, and the whole jack with its collar, holds the load (Worked problems 1 and 2; Practice problems 2 and 4).' },
  { name: 'Efficiency', text: 'efficiency, the best lead angle and the most efficient thread that holds (Worked problem 3; Practice problem 3).' },
];
export const SIZES_NOTE = 'A lowering torque or push is entered as a size, and which way your hand acts is chosen separately. In the working, a lowering torque can come out negative: that means you hold the load back.';
export const MARKING_NOTE = 'How your answers are marked. These rules mark the practice problems and the questions. A number is accepted within a small limit either side of the correct value before it is rounded, so an answer rounded as shown is accepted. The usual limits are: a torque, 0.005 N·m plus 1 % of the value; a force, 0.05 N plus 1 %; an angle, 0.05° plus 0.2 %; a length, 0.05 mm plus 0.2 %; an efficiency, 0.05 of a percent point plus 0.5 %; a work, 0.05 J plus 1 %. A number of starts must be exact. A state or a direction is marked on its own, apart from the size. Some boxes have other limits, so that a common wrong method does not pass. Practice problem 1: the torques to raise, the total torque to lower and the pushes on the handle use 0.5 % in place of 1 %, and the small lowering torque of the thread alone uses 0.01 N·m plus 1 %. Question 3: both torques use 0.5 %. Question 4: the push to raise uses 0.05 N plus 0.3 %, and the push to lower 0.05 N plus 0.1 %. Question 5: the lowering torque of the thread alone uses 0.01 N·m plus 1 %. Question 6: the best efficiency of a holding thread uses 0.05 of a percent point plus 0.2 %. If your answer is within the box\'s limit of the value that a common mistake gives, you see a note about that mistake (the nearest one, if there are two). A correct answer is marked correct first. Give an efficiency in percent: if you type a fraction such as 0.317, you are asked for the percent.';
export const ASSESSMENT_NOTE = 'Six questions, one at a time. Check your answer, ask for a hint, and try again as often as you like. ' + MARKING_NOTE;
export const WORKED_LAB_LINKS = LAB_LINKS;
