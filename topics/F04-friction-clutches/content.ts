// F04 written problems: four worked examples, four practice problems and nine assessment questions.
// Every answer a learner is marked against, every common-slip value and every computed number in the text comes from model.ts; only
// the given data of a case, and arithmetic on it or on the model's outputs, is written here. tests/content.test.ts compares each
// number with draft/fixtures.json, which the independent reference wrote without the model. The wording is the draft manuscript's.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { coneRadii, size as sizeClutch } from './model';
import type { F04Data, F04Input, F04SizeData, F04SizeInput } from './model';
import { BADGES, DEG, angle, dataOf, energy, fig, force, gain, mm, mmFine, power, pressure, size, speed, time, torque, trim, valueOf } from './view';

/** A problem with its two hints kept apart, for a page that can show one at a time. `hint` holds both. */
export type F04Problem = GearProblem & { readonly hints?: readonly [string, string] };

// Answer margins of SSOT 3.6: a fixed part plus a part of the unrounded value.
type Margin = { readonly fixed: number; readonly part: number };
export const MARGINS = {
  torque: { fixed: 0.005, part: 0.01 }, torqueFine: { fixed: 0.005, part: 0.001 }, torqueFinest: { fixed: 0.005, part: 0.0005 },
  force: { fixed: 0.05, part: 0.01 }, powerKW: { fixed: 0.0005, part: 0.01 }, pressure: { fixed: 0.0005, part: 0.005 },
  size: { fixed: 0.05, part: 0.002 }, ratio: { fixed: 0.005, part: 0.005 }, share: { fixed: 0.05, part: 0.005 },
  speed: { fixed: 0.05, part: 0.002 }, time: { fixed: 0.0005, part: 0.005 }, energy: { fixed: 0.5, part: 0.01 },
} as const satisfies Readonly<Record<string, Margin>>;
const margin = (value: number, m: Margin): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });

const field = (id: string, label: string, unit: string, value: number, decimals: number, m: Margin) => num(id, label, unit, value, decimals, margin(value, m));
const torqueField = (id: string, label: string, m_Nm: number, m: Margin = MARGINS.torque) => field(id, label, 'N·m', m_Nm, Math.abs(m_Nm) >= 99.995 ? 1 : 2, m);
const forceField = (id: string, label: string, x_N: number, decimals = 0) => field(id, label, 'N', x_N, decimals, MARGINS.force);
const kilowattField = (id: string, label: string, p_W: number) => field(id, label, 'kW', p_W / 1000, 2, MARGINS.powerKW);
const pressureField = (id: string, label: string, p_Pa: number) => field(id, label, 'MPa', p_Pa / 1e6, 3, MARGINS.pressure);
const sizeField = (id: string, label: string, x_m: number, decimals = 1) => field(id, label, 'mm', 1000 * x_m, decimals, MARGINS.size);
const speedField = (id: string, label: string, w: number) => field(id, label, 'rad/s', w, 1, MARGINS.speed);
const timeField = (id: string, label: string, t_s: number) => field(id, label, 's', t_s, 3, MARGINS.time);
const energyField = (id: string, label: string, e_J: number) => field(id, label, 'J', e_J, 0, MARGINS.energy);
const countField = (id: string, label: string, value: number) => num(id, label, '', value, 0, { integer: true });

const STATES = [BADGES['engaged-no-slip'], BADGES['on-the-point-of-slipping'], BADGES['engaged-slipping']];
const stateChoice = (id: string, label: string, d: F04Data) => {
  if (d.clutchState.status !== 'valid') throw new Error('F04 content: no state');
  return choice(id, label, STATES, STATES.indexOf(BADGES[d.clutchState.value]));
};
/** One reply for each wrong state. */
const stateAdvice = (d: F04Data, says: string): Advice => {
  const right = stateChoice('state', '', d).answer;
  return STATES.map((_, i) => (i === right ? '' : says));
};

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const F2 = (x: number): string => fig(x, 2);
const nm = (x: number): string => `${torque(x)} N·m`;
const newton = (x: number): string => `${force(x)} N`;
const MPa = (p_Pa: number): string => `${pressure(p_Pa)} MPa`;
const kW = (p_W: number): string => power(p_W);
/** A length in metres, as the working puts it into a formula. */
const metres = (x_m: number, decimals: number): string => fig(x_m, decimals);
/** ω = 2π n / 60, as the working writes it. */
const omega = (revPerMin: number): number => (2 * Math.PI * revPerMin) / 60;

// The cases. Rings in millimetres, as the problems give them.

export interface ProblemCase {
  readonly engine: number;
  readonly gearbox: number;
  readonly loadN: number;
  readonly mu: number;
  readonly innerMm: number;
  readonly outerMm: number;
  readonly halfAngleDeg?: number;
  readonly newFaces?: boolean;
  readonly demandNm?: number;
  readonly revPerMin?: number;
}
export interface SlipCase {
  readonly inertia1: number;
  readonly speed1: number;
  readonly inertia2: number;
  readonly speed2: number;
  readonly torqueNm: number;
}
export interface SizeCase {
  readonly torqueNm: number;
  readonly mu: number;
  readonly allowedMPa: number;
  readonly ratio: number;
}

/** The car clutch of the topic, with its demand and speed. */
const CAR: ProblemCase = { engine: 2, gearbox: 1, loadN: 3200, mu: 0.3, innerMm: 80, outerMm: 120, demandNm: 250, revPerMin: 2400 };
export const CASES = {
  P001: CAR,
  P004: { engine: 3, gearbox: 2, loadN: 1500, mu: 0.1, innerMm: 60, outerMm: 90, demandNm: 40, revPerMin: 3000 },
  P007: { engine: 1, gearbox: 1, loadN: 400, mu: 0.3, innerMm: 70, outerMm: 90, halfAngleDeg: 15, demandNm: 40, revPerMin: 1500 },
  // Rings and μ of P101, and rings of P102, are stand-ins: the answers asked for do not depend on them (P102 gives R_f, the middle of its ring).
  P101: { engine: 5, gearbox: 4, loadN: 2000, mu: 0.3, innerMm: 50, outerMm: 100 },
  P102: { engine: 2, gearbox: 2, loadN: 1500, mu: 0.25, innerMm: 50, outerMm: 70 },
  P103: { engine: 2, gearbox: 1, loadN: 4000, mu: 0.28, innerMm: 100, outerMm: 150, demandNm: 250, revPerMin: 3000 },
  // The push is what P104 asks for; the value here is a stand-in that does not change it.
  P104: { engine: 2, gearbox: 1, loadN: 3000, mu: 0.32, innerMm: 90, outerMm: 140, newFaces: true, demandNm: 300 },
  P105: { engine: 1, gearbox: 1, loadN: 500, mu: 0.3, innerMm: 110, outerMm: 130, halfAngleDeg: 20, newFaces: true },
  // The rings and μ of P106 are stand-ins: the force asked for does not depend on them.
  P106: { engine: 1, gearbox: 1, loadN: 300, mu: 0.3, innerMm: 70, outerMm: 90, halfAngleDeg: 18 },
} as const satisfies Readonly<Record<string, ProblemCase>>;
/** The cone given by its mean radius and face width. */
export const P005 = { halfAngleDeg: 12.5, meanMm: 100, faceMm: 50, loadN: 600, mu: 0.25 } as const;
export const SLIPS = {
  P003: { inertia1: 0.5, speed1: 150, inertia2: 1.5, speed2: 0, torqueNm: 120 },
  P006: { inertia1: 0.8, speed1: 120, inertia2: 2.4, speed2: 30, torqueNm: 90 },
  P107: { inertia1: 0.4, speed1: 200, inertia2: 1.2, speed2: 40, torqueNm: 100 },
  // The engine holds its speed, so the inertia of its side does not enter.
  P108: { inertia1: 1, speed1: 150, inertia2: 2, speed2: 0, torqueNm: 150 },
} as const satisfies Readonly<Record<string, SlipCase>>;
export const SIZES = {
  P002: { torqueNm: 120, mu: 0.3, allowedMPa: 0.1, ratio: 1.5 },
  P008: { torqueNm: 300, mu: 0.35, allowedMPa: 0.15, ratio: 1.4 },
  P109: { torqueNm: 200, mu: 0.3, allowedMPa: 0.12, ratio: 1.6 },
} as const satisfies Readonly<Record<string, SizeCase>>;
/** The radii that the second worked problem rounds to, in mm. */
export const P002_ROUNDED = { innerMm: 80, outerMm: 120 } as const;

/** The model's input for a case. */
export function inputFor(c: ProblemCase, change: Partial<ProblemCase> = {}): F04Input {
  const p: ProblemCase = { ...c, ...change };
  return {
    clutch: p.halfAngleDeg === undefined ? 'plate' : 'cone', discsDrivingSide: p.engine, discsDrivenSide: p.gearbox, springForceN: p.loadN, mu: p.mu,
    innerRadiusM: p.innerMm / 1000, outerRadiusM: p.outerMm / 1000, faceCondition: p.newFaces ? 'new' : 'run-in', engaged: true,
    ...(p.halfAngleDeg === undefined ? {} : { halfAngleRad: p.halfAngleDeg * DEG }),
    ...(p.demandNm === undefined ? {} : { demandedTorqueNm: p.demandNm }),
    ...(p.revPerMin === undefined ? {} : { speedRevPerMin: p.revPerMin }),
  };
}
const of = (c: ProblemCase, change: Partial<ProblemCase> = {}): F04Data => dataOf(inputFor(c, change));
/** The same case with flat faces. */
export const flatOf = (c: ProblemCase, change: Partial<ProblemCase> = {}): F04Data => {
  const { halfAngleDeg: _, ...flat } = c;
  void _;
  return of(flat, change);
};
export function slipInputFor(c: SlipCase, driving: 'free' | 'held' = 'free'): F04Input {
  const { demandedTorqueNm: _, speedRevPerMin: __, ...base } = inputFor(CAR);
  void _;
  void __;
  return { ...base, slip: { inertiaDrivingKgM2: c.inertia1, speedDrivingRadPerS: c.speed1, inertiaDrivenKgM2: c.inertia2, speedDrivenRadPerS: c.speed2, driving, slipTorque: 'given', slipTorqueNm: c.torqueNm } };
}
const slipOf = (c: SlipCase, driving: 'free' | 'held' = 'free'): F04Data => dataOf(slipInputFor(c, driving));
export function sizeInputFor(c: SizeCase, pairs: number = 2): F04SizeInput {
  return { targetTorqueNm: c.torqueNm, pairs, mu: c.mu, pressureLimitPa: c.allowedMPa * 1e6, radiusRatio: c.ratio };
}
function sized(c: SizeCase, pairs: number = 2): F04SizeData {
  const r = sizeClutch(sizeInputFor(c, pairs));
  if (r.status !== 'valid') throw new Error('F04 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The push at which the inner edge of a run-in ring reaches the allowed pressure: the pressure grows in step with the push. */
const loadAtLimit = (d: F04Data, loadN: number, allowedMPa: number): number => (loadN * allowedMPa * 1e6) / valueOf(d.innerEdgePressurePa.uniformWear);
/** The force of an even pressure at the limit over the sized ring: a slip (load = pressure × area). */
const evenForce = (s: F04SizeData, c: SizeCase): number => c.allowedMPa * 1e6 * Math.PI * (s.outerRadiusM ** 2 - s.innerRadiusM ** 2);

const M = (d: F04Data) => d.capacityNm;
const Rf = (d: F04Data) => d.frictionRadiusM;
const Ppeak = (d: F04Data) => d.powerAtCapacityW!;
const pin = (d: F04Data): number => valueOf(d.innerEdgePressurePa.uniformWear);
const pout = (d: F04Data): number => d.outerEdgePressurePa.uniformWear;
const peven = (d: F04Data): number => d.innerEdgePressurePa.uniformPressure;
const need = (d: F04Data) => d.springForceForDemandN!;

// Worked problem 1 and the car clutch
const d1 = of(CASES.P001);
// Worked problem 2
const s2 = sized(SIZES.P002), ring2 = { engine: 2, gearbox: 1, loadN: s2.springForceN, mu: SIZES.P002.mu, ...P002_ROUNDED, demandNm: SIZES.P002.torqueNm };
const w2r = loadAtLimit(of(ring2), ring2.loadN, SIZES.P002.allowedMPa), d2r = of(ring2, { loadN: w2r });
// Worked problem 3
const f3 = slipOf(SLIPS.P003), h3 = slipOf(SLIPS.P003, 'held');
// Worked problem 4 (the small cone)
const d7 = of(CASES.P007), flat7 = flatOf(CASES.P007), sin7 = Math.sin(CASES.P007.halfAngleDeg * DEG);
// Practice problem 1 (the motorcycle)
const d4 = of(CASES.P004);
const w60 = need(of(CASES.P004, { demandNm: 60 })).uniformWear, d460 = of(CASES.P004, { loadN: valueOf(w60), demandNm: 60 });
const onePair4 = of(CASES.P004, { engine: 1, gearbox: 1, demandNm: 60 }), five4 = of(CASES.P004, { engine: 3, gearbox: 3 });
// Practice problem 2 (the cone from its mean radius)
const radii5 = (() => {
  const r = coneRadii(P005.meanMm / 1000, P005.faceMm / 1000, P005.halfAngleDeg * DEG);
  if (r.status !== 'valid') throw new Error('F04 content: ' + r.status);
  return r.data;
})();
const c5: ProblemCase = { engine: 1, gearbox: 1, loadN: P005.loadN, mu: P005.mu, innerMm: 1000 * radii5.innerRadiusM, outerMm: 1000 * radii5.outerRadiusM, halfAngleDeg: P005.halfAngleDeg };
const d5 = of(c5), flat5 = flatOf(c5), sin5 = Math.sin(P005.halfAngleDeg * DEG);
// Practice problem 3 (rotors already turning)
const f6 = slipOf(SLIPS.P006), h6 = slipOf(SLIPS.P006, 'held'), rest6 = slipOf({ ...SLIPS.P006, speed2: 0 }, 'held');
const mean6 = (SLIPS.P006.speed1 + SLIPS.P006.speed2) / 2;
// Practice problem 4 (size for 300 N·m)
const s8 = sized(SIZES.P008), s8one = sized(SIZES.P008, 1);

const w1 = CASES.P001.loadN;
const q = (d: F04Data) => valueOf(d.heatJ);
const rotor = (c: SlipCase) => `I₁ = ${c.inertia1} kg·m², ω₁ = ${c.speed1} rad/s`;

const worked: readonly F04Problem[] = [
  {
    id: 'F04-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    prompt: `A car’s clutch has a friction plate gripped between the flywheel and the pressure plate. The rubbing rings run from ${CASES.P001.innerMm} mm to ${CASES.P001.outerMm} mm radius; the springs give ${trim(fig(w1 / 1000, 1))} kN; μ = ${F2(CASES.P001.mu)}; the engine turns at ${CASES.P001.revPerMin} rev/min. (a) How many pairs of faces rub, and what force does each carry? (b) Find the torque the clutch can carry and the most power it can pass at ${CASES.P001.revPerMin} rev/min, with run-in faces (uniform wear) and with new faces (uniform pressure). (c) The engine asks for ${CASES.P001.demandNm} N·m. Does the clutch hold? What spring force would it need?`,
    given: [`W = ${w1} N`, `r_i = ${CASES.P001.innerMm} mm, r_o = ${CASES.P001.outerMm} mm`, `μ = ${F2(CASES.P001.mu)}, n = ${CASES.P001.revPerMin} rev/min, M_d = ${CASES.P001.demandNm} N·m`],
    fields: [
      countField('pairs', 'Pairs of rubbing faces', d1.pairs), forceField('force', 'Force on each pair', d1.forcePerPairN),
      torqueField('muw', 'Torque, uniform wear', M(d1).uniformWear), torqueField('mup', 'Torque, uniform pressure', M(d1).uniformPressure),
      kilowattField('powuw', 'Power it can pass, uniform wear', Ppeak(d1).uniformWear), kilowattField('powup', 'Power it can pass, uniform pressure', Ppeak(d1).uniformPressure),
      stateChoice('state', `At ${CASES.P001.demandNm} N·m`, d1), forceField('wneed', `Spring force to hold ${CASES.P001.demandNm} N·m, run in`, valueOf(need(d1).uniformWear)),
    ],
    methods: [{ name: 'Solution', steps: [
      `Count. Engine side: flywheel and pressure plate, n₁ = ${CASES.P001.engine}. Gearbox side: one plate, n₂ = ${CASES.P001.gearbox}. n_p = ${CASES.P001.engine} + ${CASES.P001.gearbox} − 1 = ${d1.pairs} pairs. Each pair carries the whole ${newton(d1.forcePerPairN)}.`,
      `Friction radius. Uniform wear: (${CASES.P001.outerMm} + ${CASES.P001.innerMm})/2 = ${mmFine(Rf(d1).uniformWear)} mm. Uniform pressure: (2/3)(${CASES.P001.outerMm ** 3 - CASES.P001.innerMm ** 3})/(${CASES.P001.outerMm ** 2 - CASES.P001.innerMm ** 2}) = ${mmFine(Rf(d1).uniformPressure)} mm, where ${CASES.P001.outerMm ** 3 - CASES.P001.innerMm ** 3} = ${CASES.P001.outerMm}³ − ${CASES.P001.innerMm}³ and ${CASES.P001.outerMm ** 2 - CASES.P001.innerMm ** 2} = ${CASES.P001.outerMm}² − ${CASES.P001.innerMm}².`,
      `Capacity. M = n_p μ W R_f. Uniform wear: ${d1.pairs} × ${F2(CASES.P001.mu)} × ${w1} × ${metres(Rf(d1).uniformWear, 3)} = ${nm(M(d1).uniformWear)}. Uniform pressure: ${d1.pairs} × ${F2(CASES.P001.mu)} × ${w1} × ${metres(Rf(d1).uniformPressure, 5)} = ${nm(M(d1).uniformPressure)}.`,
      `Power it can pass. ω = 2π × ${CASES.P001.revPerMin}/60 = ${speed(omega(CASES.P001.revPerMin!))} rad/s. P = M ω: ${kW(Ppeak(d1).uniformWear)} (uniform wear) and ${kW(Ppeak(d1).uniformPressure)} (uniform pressure). The torque is the same at any speed; the power grows with speed.`,
      `State. ${CASES.P001.demandNm} N·m is more than ${nm(M(d1).uniformWear)}, so the run-in clutch slips. A new one, ${nm(M(d1).uniformPressure)}, would slip too.`,
      `Spring force. W = M_d / (n_p μ R_f) = ${CASES.P001.demandNm}/(${d1.pairs} × ${F2(CASES.P001.mu)} × ${metres(Rf(d1).uniformWear, 3)}) = ${newton(valueOf(need(d1).uniformWear))} (run in).`,
      `Meaning. This clutch is too weak for ${CASES.P001.demandNm} N·m. A stronger spring, or one more pair of faces, would let it hold. Under uniform wear the pressure is ${MPa(pin(d1))} at the inner edge and ${MPa(pout(d1))} at the outer edge; under uniform pressure it is ${MPa(peven(d1))} everywhere.`,
    ] }],
  },
  {
    id: 'F04-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    prompt: `Size a single-plate clutch (two pairs) to carry ${SIZES.P002.torqueNm} N·m with μ = ${F2(SIZES.P002.mu)}. The pressure may not exceed ${SIZES.P002.allowedMPa} MPa (run in, uniform wear), and the outer radius is to be ${SIZES.P002.ratio} times the inner. (a) Find the radii and the spring force. (b) Round the radii to ${P002_ROUNDED.innerMm} mm and ${P002_ROUNDED.outerMm} mm and set the spring at the pressure limit. What can the clutch carry, and does it hold ${SIZES.P002.torqueNm} N·m?`,
    given: [`M = ${SIZES.P002.torqueNm} N·m, n_p = 2, μ = ${F2(SIZES.P002.mu)}`, `p_max = ${SIZES.P002.allowedMPa} MPa, k = r_o / r_i = ${SIZES.P002.ratio}`],
    fields: [
      sizeField('ri', 'Inner radius', s2.innerRadiusM), sizeField('ro', 'Outer radius', s2.outerRadiusM), forceField('w', 'Spring force', s2.springForceN),
      forceField('wr', 'Spring force, rounded radii', w2r), torqueField('mr', 'Torque it can carry, rounded radii', M(d2r).uniformWear),
      stateChoice('state', `At ${SIZES.P002.torqueNm} N·m`, d2r),
    ],
    methods: [{ name: 'Solution', steps: [
      'Where the pressure is highest. Run in, it is at the inner edge. So W = 2π p_max r_i (r_o − r_i).',
      `Torque. M = n_p μ W (r_o + r_i)/2 = n_p μ π p_max r_i (r_o² − r_i²). With r_o = ${SIZES.P002.ratio} r_i this is n_p μ π p_max (${SIZES.P002.ratio}² − 1) r_i³.`,
      `Inner radius. r_i³ = ${SIZES.P002.torqueNm} / (2 × ${F2(SIZES.P002.mu)} × π × ${SIZES.P002.allowedMPa * 1e6} × ${F2(SIZES.P002.ratio ** 2 - 1)}) = ${SIZES.P002.torqueNm} / ${fig(2 * SIZES.P002.mu * Math.PI * SIZES.P002.allowedMPa * 1e6 * (SIZES.P002.ratio ** 2 - 1), 0)} = ${fig(s2.innerRadiusM ** 3, 7)} m³. So r_i = ${mm(s2.innerRadiusM)} mm and r_o = ${mm(s2.outerRadiusM)} mm.`,
      `Spring force. W = 2π × ${SIZES.P002.allowedMPa * 1e6} × ${metres(s2.innerRadiusM, 5)} × ${metres(s2.outerRadiusM - s2.innerRadiusM, 5)} = ${newton(s2.springForceN)}.`,
      `Rounded. W = 2π × ${SIZES.P002.allowedMPa * 1e6} × ${metres(P002_ROUNDED.innerMm / 1000, 3)} × ${metres((P002_ROUNDED.outerMm - P002_ROUNDED.innerMm) / 1000, 3)} = ${newton(w2r)}. M = 2 × ${F2(SIZES.P002.mu)} × ${fig(w2r, 1)} × ${metres(Rf(d2r).uniformWear, 3)} = ${nm(M(d2r).uniformWear)}. That is more than ${SIZES.P002.torqueNm} N·m, so it holds.`,
      `Meaning. The rounded ring, with the spring at the limit, has a small margin above ${SIZES.P002.torqueNm} N·m. A spring force of ${newton(valueOf(need(d2r).uniformWear))} gives exactly ${SIZES.P002.torqueNm} N·m on these rings.`,
    ] }],
  },
  {
    id: 'F04-P003', kind: 'worked', figure: 'p003', slip: '', explanation: '',
    prompt: `The engine’s side of a clutch (${SLIPS.P003.inertia1} kg·m², turning at ${SLIPS.P003.speed1} rad/s) is joined by a clutch carrying ${SLIPS.P003.torqueNm} N·m to a gearbox side at rest (${SLIPS.P003.inertia2} kg·m²). (a) With no other torque, when and at what speed do the sides meet, and how much energy becomes heat? (b) If the engine holds ${SLIPS.P003.speed1} rad/s instead, how long does the clutch slip, and where does the engine’s work go?`,
    given: [rotor(SLIPS.P003), `I₂ = ${SLIPS.P003.inertia2} kg·m², ω₂ = ${SLIPS.P003.speed2}, M = ${SLIPS.P003.torqueNm} N·m`],
    fields: [
      speedField('wc', 'Speed where they meet', valueOf(f3.commonSpeedRadPerS)), timeField('t', 'Slip time', valueOf(f3.slipTimeS)), energyField('q', 'Heat', q(f3)),
      field('frac', 'Share of the starting energy', '%', 100 * valueOf(f3.heatFraction), 1, MARGINS.share),
      timeField('th', 'Slip time, engine held', valueOf(h3.slipTimeS)), energyField('work', 'Engine’s work, held', valueOf(h3.workByEngineJ)),
      energyField('gain', 'Energy given to the load, held', valueOf(h3.energyToDrivenJ)), energyField('qh', 'Heat, engine held', q(h3)),
    ],
    methods: [{ name: 'Solution', steps: [
      `Angular momentum is kept with no outside torque: ω_c = (${SLIPS.P003.inertia1} × ${SLIPS.P003.speed1} + ${SLIPS.P003.inertia2} × ${SLIPS.P003.speed2})/(${SLIPS.P003.inertia1} + ${SLIPS.P003.inertia2}) = ${SLIPS.P003.inertia1 * SLIPS.P003.speed1 + SLIPS.P003.inertia2 * SLIPS.P003.speed2}/${SLIPS.P003.inertia1 + SLIPS.P003.inertia2} = ${speed(valueOf(f3.commonSpeedRadPerS))} rad/s.`,
      `Time. The gearbox side speeds up at ${SLIPS.P003.torqueNm}/${SLIPS.P003.inertia2} = ${SLIPS.P003.torqueNm / SLIPS.P003.inertia2} rad/s². (The engine side slows at ${SLIPS.P003.torqueNm / SLIPS.P003.inertia1} rad/s².) So t = ${speed(valueOf(f3.commonSpeedRadPerS))}/${SLIPS.P003.torqueNm / SLIPS.P003.inertia2} = ${time(valueOf(f3.slipTimeS))} s.`,
      `Energy. Before: ½ × ${SLIPS.P003.inertia1} × ${SLIPS.P003.speed1}² = ${energy(valueOf(f3.kineticEnergyBeforeJ))} J. After: ½ × ${fig(SLIPS.P003.inertia1 + SLIPS.P003.inertia2, 1)} × ${speed(valueOf(f3.commonSpeedRadPerS))}² = ${energy(valueOf(f3.kineticEnergyAfterJ))} J. Heat: ${energy(q(f3))} J, which is ${fig(100 * valueOf(f3.heatFraction), 1)} % of the start.`,
      `Engine held. The load must reach ${SLIPS.P003.speed1} rad/s at ${SLIPS.P003.torqueNm / SLIPS.P003.inertia2} rad/s²: t = ${time(valueOf(h3.slipTimeS))} s.`,
      `Energy when held. The engine puts in M ω₁ t = ${SLIPS.P003.torqueNm} × ${SLIPS.P003.speed1} × ${time(valueOf(h3.slipTimeS))} = ${energy(valueOf(h3.workByEngineJ))} J. The load gains ½ × ${SLIPS.P003.inertia2} × ${SLIPS.P003.speed1}² = ${energy(valueOf(h3.energyToDrivenJ))} J. The other ${energy(q(h3))} J is heat: half the work put in.`,
      'Meaning. A clutch that joins a still load to a running engine always wastes energy as heat. Start the load from rest, hold the engine at its speed, and let nothing else resist the load: then the heat is as much as the energy the load gets.',
    ] }],
  },
  {
    id: 'F04-P007', kind: 'worked', figure: 'p007', slip: '', explanation: '',
    prompt: `A small cone clutch has its face from ${CASES.P007.innerMm} mm to ${CASES.P007.outerMm} mm radius at a half-angle of ${CASES.P007.halfAngleDeg}°. It is held engaged by a force of ${CASES.P007.loadN} N along the shaft; μ = ${F2(CASES.P007.mu)}; the speed is ${CASES.P007.revPerMin} rev/min. (a) Find the normal force on the face, the torque it can carry with run-in and new faces, and the most power it can pass with run-in faces. (b) The drive asks for ${CASES.P007.demandNm} N·m. Does it hold? What force along the shaft would it need (run in)? (c) How much would a flat pair of the same rings carry?`,
    given: [`β = ${CASES.P007.halfAngleDeg}°, r_i = ${CASES.P007.innerMm} mm, r_o = ${CASES.P007.outerMm} mm`, `W = ${CASES.P007.loadN} N, μ = ${F2(CASES.P007.mu)}, n = ${CASES.P007.revPerMin} rev/min, M_d = ${CASES.P007.demandNm} N·m`],
    fields: [
      forceField('norm', 'Normal force', d7.normalForcePerPairN), torqueField('muw', 'Torque, uniform wear', M(d7).uniformWear, MARGINS.torqueFine),
      torqueField('mup', 'Torque, uniform pressure', M(d7).uniformPressure, MARGINS.torqueFine),
      kilowattField('pow', `Power it can pass at ${CASES.P007.revPerMin} rev/min, uniform wear`, Ppeak(d7).uniformWear),
      stateChoice('state', `At ${CASES.P007.demandNm} N·m`, d7), forceField('wneed', 'Force needed along the shaft, run in', valueOf(need(d7).uniformWear), 1),
      torqueField('flat', 'Flat pair, uniform wear', M(flat7).uniformWear),
    ],
    methods: [{ name: 'Solution', steps: [
      `Normal force. N = W / sin ${CASES.P007.halfAngleDeg}° = ${CASES.P007.loadN}/${fig(sin7, 5)} = ${newton(d7.normalForcePerPairN)}, ${gain(d7.coneGain)} times the force along the shaft.`,
      `Friction radius. Run in: (${CASES.P007.outerMm} + ${CASES.P007.innerMm})/2 = ${size(Rf(d7).uniformWear)} mm. New: ${fig(1000 * Rf(d7).uniformPressure, 3)} mm.`,
      `Torque. μ W R_f / sin β. Run in: ${F2(CASES.P007.mu)} × ${CASES.P007.loadN} × ${metres(Rf(d7).uniformWear, 3)} / ${fig(sin7, 5)} = ${nm(M(d7).uniformWear)}. New: ${F2(CASES.P007.mu)} × ${CASES.P007.loadN} × ${metres(Rf(d7).uniformPressure, 6)} / ${fig(sin7, 5)} = ${nm(M(d7).uniformPressure)}.`,
      `Power. ω = 2π × ${CASES.P007.revPerMin}/60 = ${speed(omega(CASES.P007.revPerMin))} rad/s. At the capacity, run in: ${kW(Ppeak(d7).uniformWear)}.`,
      `State. ${CASES.P007.demandNm} N·m is more than ${nm(M(d7).uniformWear)}: it slips. New faces would slip too.`,
      `Force needed along the shaft. W = ${CASES.P007.demandNm} × ${fig(sin7, 5)}/(${F2(CASES.P007.mu)} × ${metres(Rf(d7).uniformWear, 3)}) = ${newton(valueOf(need(d7).uniformWear))}.`,
      `Flat pair. ${F2(CASES.P007.mu)} × ${CASES.P007.loadN} × ${metres(Rf(d7).uniformWear, 3)} = ${nm(M(flat7).uniformWear)}. The cone carries ${gain(d7.coneGain)} times as much with the same force along the shaft.`,
      `Meaning. The half-angle, ${angle(d7.halfAngleRad!)}°, is smaller than the friction angle, ${angle(d7.frictionAngleRad!)}°. Whether this cone lets go by itself is not worked out here.`,
    ] }],
  },
];

const SIZE_ONE_PAIR = 'You used one pair of faces. A single plate has two.';
const KINETIC = 'With no other torque, angular momentum before equals angular momentum after, and the heat is the kinetic energy lost.';

// In the order of the worked problems they follow, so that each pair of cards shares its method.
const practice: readonly F04Problem[] = [
  {
    id: 'F04-P004', kind: 'practice', slip: '',
    prompt: `A motorcycle clutch has three discs on the engine side and two on the gearbox side, taking turns. The rings run from ${CASES.P004.innerMm} mm to ${CASES.P004.outerMm} mm radius; μ = ${F2(CASES.P004.mu)}; the spring gives ${fig(CASES.P004.loadN / 1000, 1)} kN. (a) How many pairs rub? Find the torque it can carry with run-in and with new faces, and the greatest pressure run in. (b) What spring force would let it carry 60 N·m run in, and what is the greatest pressure then? (c) Now use the ${fig(CASES.P004.loadN / 1000, 1)} kN spring again, run in, at ${CASES.P004.revPerMin} rev/min with ${CASES.P004.demandNm} N·m asked. Does the clutch hold, and what power does it pass?`,
    given: [`n₁ = ${CASES.P004.engine}, n₂ = ${CASES.P004.gearbox}`, `r_i = ${CASES.P004.innerMm} mm, r_o = ${CASES.P004.outerMm} mm, μ = ${F2(CASES.P004.mu)}, W = ${CASES.P004.loadN} N`, `For (c): n = ${CASES.P004.revPerMin} rev/min, M_d = ${CASES.P004.demandNm} N·m`],
    fields: [
      countField('pairs', 'Pairs of rubbing faces', d4.pairs), torqueField('muw', 'Torque, uniform wear', M(d4).uniformWear), torqueField('mup', 'Torque, uniform pressure', M(d4).uniformPressure),
      pressureField('pin', 'Greatest pressure, run in', pin(d4)), forceField('w60', 'Spring force for 60 N·m', valueOf(w60)), pressureField('p60', 'Greatest pressure then', pin(d460)),
      stateChoice('stc', `At ${CASES.P004.demandNm} N·m`, d4), kilowattField('powc', `Power passed at ${CASES.P004.revPerMin} rev/min`, d4.powerTransmittedW!),
    ],
    hints: ['Pairs = n₁ + n₂ − 1, and each pair carries the whole spring force.', 'M = n_p μ W R_f. The spring force for a wanted torque is W = M / (n_p μ R_f). Run in, the greatest pressure is W / (2π r_i (r_o − r_i)). A clutch that holds passes what is asked: P = M_d ω, with ω = 2π n / 60.'],
    advice: {
      pairs: wrong('n₁ + n₂ − 1.', [CASES.P004.engine + CASES.P004.gearbox, 'Five is the number of discs. Count the places where neighbours touch.']),
      muw: wrong(`M = n_p μ W R_f with R_f = ${size(Rf(d4).uniformWear)} mm.`,
        [M(of(CASES.P004, { loadN: CASES.P004.loadN / d4.pairs })).uniformWear, `The spring force is not shared. Every pair carries all ${CASES.P004.loadN} N.`],
        [M(five4).uniformWear, `Use ${d4.pairs} pairs, not ${CASES.P004.engine + CASES.P004.gearbox} discs.`]),
      mup: wrong(`R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) = ${size(Rf(d4).uniformPressure)} mm.`, [M(d4).uniformWear, 'That is the uniform-wear torque. New faces use the uniform-pressure friction radius.']),
      pin: wrong('p = W / (2π r_i (r_o − r_i)).', [pout(d4) / 1e6, 'That is the outer edge. Run in, the pressure is highest at the inner edge.'], [peven(d4) / 1e6, 'That is the even pressure of new faces.']),
      w60: wrong('W = M / (n_p μ R_f).', [valueOf(need(onePair4).uniformWear), 'You used one pair. There are four.']),
      p60: wrong('The inner-edge pressure grows in step with W.', [pin(d4) / 1e6, `That is with the ${fig(CASES.P004.loadN / 1000, 1)} kN spring. Use the new spring force.`]),
      stc: stateAdvice(d4, `Compare the ${CASES.P004.demandNm} N·m asked with your run-in torque from (a).`),
      powc: wrong('P = M_d ω.', [Ppeak(d4).uniformWear / 1000, 'That is the most it could pass. A clutch that holds passes only what is asked.'],
        [(CASES.P004.demandNm! * CASES.P004.revPerMin!) / 1000, 'Change rev/min to rad/s with 2π/60 before you multiply.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `n_p = ${CASES.P004.engine} + ${CASES.P004.gearbox} − 1 = ${d4.pairs}.`,
      `Run in: R_f = (${CASES.P004.outerMm} + ${CASES.P004.innerMm})/2 = ${size(Rf(d4).uniformWear)} mm. M = ${d4.pairs} × ${F2(CASES.P004.mu)} × ${CASES.P004.loadN} × ${metres(Rf(d4).uniformWear, 3)} = ${nm(M(d4).uniformWear)}.`,
      `New: R_f = ${size(Rf(d4).uniformPressure)} mm. M = ${d4.pairs} × ${F2(CASES.P004.mu)} × ${CASES.P004.loadN} × ${metres(Rf(d4).uniformPressure, 3)} = ${nm(M(d4).uniformPressure)}.`,
      `Greatest pressure run in: ${CASES.P004.loadN}/(2π × ${metres(CASES.P004.innerMm / 1000, 3)} × ${metres((CASES.P004.outerMm - CASES.P004.innerMm) / 1000, 3)}) = ${MPa(pin(d4))}, at the inner edge.`,
      `For 60 N·m: W = 60/(${d4.pairs} × ${F2(CASES.P004.mu)} × ${metres(Rf(d4).uniformWear, 3)}) = ${newton(valueOf(w60))}. The inner-edge pressure is then ${MPa(pin(d460))}.`,
      `${CASES.P004.demandNm} N·m is less than the ${nm(M(d4).uniformWear)} it can carry (uniform wear), so it holds. ω = 2π × ${CASES.P004.revPerMin}/60 = ${F2(omega(CASES.P004.revPerMin!))} rad/s. P = M_d ω = ${CASES.P004.demandNm} × ${F2(omega(CASES.P004.revPerMin!))} = ${kW(d4.powerTransmittedW!)}.`,
    ] }],
    explanation: 'Four pairs let a light spring carry a useful torque. To raise the torque, the designer can raise the spring force, but the pressure rises with it.',
  },
  {
    id: 'F04-P008', kind: 'practice', slip: '',
    prompt: `Size a single-plate clutch (two pairs) for ${SIZES.P008.torqueNm} N·m with μ = ${F2(SIZES.P008.mu)}. The greatest pressure is ${SIZES.P008.allowedMPa} MPa (run in), and the outer radius is ${SIZES.P008.ratio} times the inner. Find the radii and the spring force.`,
    given: [`M = ${SIZES.P008.torqueNm} N·m, n_p = 2, μ = ${F2(SIZES.P008.mu)}`, `p_max = ${SIZES.P008.allowedMPa} MPa, k = ${SIZES.P008.ratio}`],
    fields: [sizeField('ri', 'Inner radius', s8.innerRadiusM), sizeField('ro', 'Outer radius', s8.outerRadiusM), forceField('w', 'Spring force', s8.springForceN)],
    hints: ['M = n_p μ π p_max (k² − 1) r_i³, with k = r_o / r_i.', 'Then W = 2π p_max r_i (r_o − r_i).'],
    advice: {
      ri: wrong('r_i³ = M / (n_p μ π p_max (k² − 1)), in metres and pascals.', [1000 * s8one.innerRadiusM, SIZE_ONE_PAIR]),
      ro: wrong(`r_o = ${SIZES.P008.ratio} r_i.`, [1000 * s8one.outerRadiusM, SIZE_ONE_PAIR]),
      w: wrong('W = 2π p_max r_i (r_o − r_i).', [evenForce(s8, SIZES.P008), 'That is the force for an even pressure. Run in, only the inner edge reaches the limit.'], [s8one.springForceN, 'You used one pair of faces.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `k² − 1 = ${SIZES.P008.ratio}² − 1 = ${F2(SIZES.P008.ratio ** 2 - 1)}.`,
      `r_i³ = ${SIZES.P008.torqueNm} / (2 × ${F2(SIZES.P008.mu)} × π × ${SIZES.P008.allowedMPa * 1e6} × ${F2(SIZES.P008.ratio ** 2 - 1)}) = ${SIZES.P008.torqueNm} / ${fig(2 * SIZES.P008.mu * Math.PI * SIZES.P008.allowedMPa * 1e6 * (SIZES.P008.ratio ** 2 - 1), 0)} = ${fig(s8.innerRadiusM ** 3, 8)} m³. So r_i = ${mm(s8.innerRadiusM)} mm.`,
      `r_o = ${SIZES.P008.ratio} × r_i = ${mm(s8.outerRadiusM)} mm.`,
      `W = 2π × ${SIZES.P008.allowedMPa * 1e6} × ${metres(s8.innerRadiusM, 6)} × ${metres(s8.outerRadiusM - s8.innerRadiusM, 6)} = ${newton(s8.springForceN)}.`,
    ] }],
    explanation: 'A higher torque, a larger ring and a bigger spring go together, as long as the faces stay at the same pressure.',
  },
  {
    id: 'F04-P006', kind: 'practice', slip: '',
    prompt: `A ${SLIPS.P006.inertia1} kg·m² rotor at ${SLIPS.P006.speed1} rad/s is joined to a ${SLIPS.P006.inertia2} kg·m² rotor at ${SLIPS.P006.speed2} rad/s, turning the same way, by a clutch carrying ${SLIPS.P006.torqueNm} N·m. (a) With no other torque, find the common speed, the slip time and the heat. (b) If the first rotor is held at ${SLIPS.P006.speed1} rad/s by its engine, find the slip time, the engine’s work, the energy given to the second rotor and the heat.`,
    given: [rotor(SLIPS.P006), `I₂ = ${SLIPS.P006.inertia2} kg·m², ω₂ = ${SLIPS.P006.speed2} rad/s, M = ${SLIPS.P006.torqueNm} N·m`],
    fields: [
      speedField('wc', 'Common speed', valueOf(f6.commonSpeedRadPerS)), timeField('t', 'Slip time', valueOf(f6.slipTimeS)), energyField('q', 'Heat', q(f6)),
      timeField('th', 'Slip time, held', valueOf(h6.slipTimeS)), energyField('work', 'Engine’s work, held', valueOf(h6.workByEngineJ)),
      energyField('gain', 'Energy given to the second rotor', valueOf(h6.energyToDrivenJ)), energyField('qh', 'Heat, held', q(h6)),
    ],
    hints: [KINETIC, `With the engine held, only the second rotor speeds up, at M / I₂, from ${SLIPS.P006.speed2} rad/s to ${SLIPS.P006.speed1} rad/s.`],
    advice: {
      wc: wrong('ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂).', [mean6, 'That is the plain average. Weigh each speed by its moment of inertia.']),
      t: wrong('t = (ω_c − ω₂) / (M/I₂).',
        [(SLIPS.P006.inertia1 * (SLIPS.P006.speed1 - mean6)) / SLIPS.P006.torqueNm, 'That used the plain average speed. Use the common speed.'],
        [(SLIPS.P006.inertia2 * (mean6 - SLIPS.P006.speed2)) / SLIPS.P006.torqueNm, 'That used the plain average speed. Use the common speed.']),
      q: wrong('Heat = kinetic energy before minus after.', [q(h6), 'That is the held case. Here the first rotor slows down.']),
      th: wrong('t = I₂(ω₁ − ω₂)/M.', [valueOf(rest6.slipTimeS), `The second rotor already turns at ${SLIPS.P006.speed2} rad/s.`], [valueOf(f6.slipTimeS), 'That is the free case.']),
      work: wrong('Work = M ω₁ t.', [valueOf(h6.energyToDrivenJ), 'That is what the second rotor gains. The engine also feeds the heat.'],
        [valueOf(rest6.workByEngineJ), `The second rotor already turns at ${SLIPS.P006.speed2} rad/s, so the slip is shorter.`]),
      gain: wrong('Gain = ½ I₂ (ω₁² − ω₂²).', [valueOf(rest6.energyToDrivenJ), 'Subtract the energy the rotor already had.']),
      qh: wrong('Heat = engine’s work minus the rotor’s gain.', [valueOf(h6.workByEngineJ) - valueOf(rest6.energyToDrivenJ), 'The second rotor already had energy before the slip.'],
        [q(f6), 'That is the free case.'], [q(rest6), `The second rotor already turns at ${SLIPS.P006.speed2} rad/s. Use the shorter slip time.`]),
    },
    methods: [{ name: 'Full solution', steps: [
      `Angular momentum: (${SLIPS.P006.inertia1} × ${SLIPS.P006.speed1} + ${SLIPS.P006.inertia2} × ${SLIPS.P006.speed2})/${fig(SLIPS.P006.inertia1 + SLIPS.P006.inertia2, 1)} = ${fig(SLIPS.P006.inertia1 * SLIPS.P006.speed1 + SLIPS.P006.inertia2 * SLIPS.P006.speed2, 0)}/${fig(SLIPS.P006.inertia1 + SLIPS.P006.inertia2, 1)} = ${speed(valueOf(f6.commonSpeedRadPerS))} rad/s.`,
      `The second rotor speeds up at ${SLIPS.P006.torqueNm}/${SLIPS.P006.inertia2} = ${trim(fig(SLIPS.P006.torqueNm / SLIPS.P006.inertia2, 1))} rad/s². t = (${speed(valueOf(f6.commonSpeedRadPerS))} − ${SLIPS.P006.speed2})/${trim(fig(SLIPS.P006.torqueNm / SLIPS.P006.inertia2, 1))} = ${time(valueOf(f6.slipTimeS))} s.`,
      `Kinetic energy falls from ${energy(valueOf(f6.kineticEnergyBeforeJ))} J to ${energy(valueOf(f6.kineticEnergyAfterJ))} J. Heat ${energy(q(f6))} J.`,
      `Held: t = ${SLIPS.P006.inertia2} × (${SLIPS.P006.speed1} − ${SLIPS.P006.speed2})/${SLIPS.P006.torqueNm} = ${time(valueOf(h6.slipTimeS))} s.`,
      `Engine work ${SLIPS.P006.torqueNm} × ${SLIPS.P006.speed1} × ${trim(time(valueOf(h6.slipTimeS)))} = ${energy(valueOf(h6.workByEngineJ))} J. Rotor gain ½ × ${SLIPS.P006.inertia2} × (${SLIPS.P006.speed1}² − ${SLIPS.P006.speed2}²) = ${energy(valueOf(h6.energyToDrivenJ))} J. Heat ${energy(q(h6))} J.`,
    ] }],
    explanation: `Holding the engine at speed makes the slip four times as long and the heat four times as large here, because the load must be brought all the way up to ${SLIPS.P006.speed1} rad/s.`,
  },
  {
    id: 'F04-P005', kind: 'practice', slip: '',
    prompt: `A cone clutch has a half-angle of ${P005.halfAngleDeg}°, a mean radius of ${P005.meanMm} mm and a face ${P005.faceMm} mm wide along the cone. It is held engaged by a force of ${P005.loadN} N along the shaft; μ = ${F2(P005.mu)}. Find the end radii, the normal force on the face, the torque it can carry with run-in and with new faces, the torque of a flat pair with the same force and mean radius (run in), and how many times more the cone carries.`,
    given: [`β = ${P005.halfAngleDeg}°, R_m = ${P005.meanMm} mm, b = ${P005.faceMm} mm`, `W = ${P005.loadN} N, μ = ${F2(P005.mu)}`],
    fields: [
      sizeField('ri', 'Inner radius', radii5.innerRadiusM, 2), sizeField('ro', 'Outer radius', radii5.outerRadiusM, 2), forceField('norm', 'Normal force', d5.normalForcePerPairN),
      torqueField('muw', 'Torque, uniform wear', M(d5).uniformWear, MARGINS.torqueFinest), torqueField('mup', 'Torque, uniform pressure', M(d5).uniformPressure, MARGINS.torqueFinest),
      torqueField('flat', 'Flat pair, uniform wear', M(flat5).uniformWear),
      field('gain', 'Cone torque divided by flat torque', '', M(d5).uniformWear / M(flat5).uniformWear, 2, MARGINS.ratio),
    ],
    hints: ['The face rises (b/2) sin β on each side of the mean radius.', 'The cone presses with W / sin β. Its torque is a flat pair’s torque divided by sin β.'],
    advice: {
      ri: wrong('r_i = R_m − (b/2) sin β.', [P005.meanMm - P005.faceMm / 2, `The ${P005.faceMm} mm runs along the tilted face. Only (b/2) sin β is measured from the mean radius.`]),
      ro: wrong('r_o = R_m + (b/2) sin β.', [P005.meanMm + P005.faceMm / 2, `The ${P005.faceMm} mm runs along the tilted face. Only (b/2) sin β is measured from the mean radius.`]),
      norm: wrong('N = W / sin β.', [P005.loadN * sin5, 'Divide by sin β, do not multiply.']),
      muw: wrong(`M = μ W R_f / sin β, with R_f = ${size(Rf(d5).uniformWear)} mm.`, [M(flat5).uniformWear, 'That is the flat pair. Divide by sin β.'],
        [M(flat5).uniformWear * sin5, 'Divide by sin β, do not multiply.'], [M(flat5).uniformWear / Math.cos(P005.halfAngleDeg * DEG), 'Use sin β, the angle from the shaft, not cos β.']),
      mup: wrong('Use the uniform-pressure friction radius, then divide by sin β.', [M(flat5).uniformPressure, 'That is the flat pair. Divide by sin β.']),
      flat: wrong(`M = μ W R_f with R_f = ${size(Rf(d5).uniformWear)} mm.`, [M(d5).uniformWear, 'That is the cone. A flat pair has no sin β.']),
      gain: wrong('Divide the cone’s torque by the flat pair’s.', [sin5, 'That is sin β. The gain is 1 / sin β.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `sin ${P005.halfAngleDeg}° = ${fig(sin5, 5)}. (b/2) sin β = ${P005.faceMm / 2} × ${fig(sin5, 5)} = ${mmFine((radii5.outerRadiusM - radii5.innerRadiusM) / 2)} mm. So r_i = ${mmFine(radii5.innerRadiusM)} mm and r_o = ${mmFine(radii5.outerRadiusM)} mm.`,
      `N = ${P005.loadN} / ${fig(sin5, 5)} = ${newton(d5.normalForcePerPairN)}.`,
      `Run in: R_f = ${mmFine(Rf(d5).uniformWear)} mm. M = μ W R_f / sin β = ${F2(P005.mu)} × ${P005.loadN} × ${metres(Rf(d5).uniformWear, 3)} / ${fig(sin5, 5)} = ${nm(M(d5).uniformWear)}.`,
      `New: R_f = ${mmFine(Rf(d5).uniformPressure)} mm, so M = ${nm(M(d5).uniformPressure)}.`,
      `Flat pair, run in: ${F2(P005.mu)} × ${P005.loadN} × ${metres(Rf(flat5).uniformWear, 3)} = ${nm(M(flat5).uniformWear)}.`,
      `Gain: ${torque(M(d5).uniformWear)} / ${torque(M(flat5).uniformWear)} = ${gain(M(d5).uniformWear / M(flat5).uniformWear)}.`,
    ] }],
    explanation: `The half-angle, ${angle(d5.halfAngleRad!)}°, is smaller than the friction angle, ${fig(d5.frictionAngleRad! / DEG, 1)}°. Whether this cone lets go by itself is not worked out here. The two assumptions nearly agree because the ring is narrow.`,
  },
];

const bothHints = (p: F04Problem): F04Problem => ({ ...p, hint: p.hints!.join(' ') });
export const solved: readonly F04Problem[] = [...worked, ...practice.map(bothHints)];

const question = (p: Omit<F04Problem, 'kind' | 'slip' | 'hint'> & { readonly slip?: string }): F04Problem => ({ slip: '', ...p, kind: 'item', hint: p.hints!.join(' ') });

const d101 = of(CASES.P101);
const d102 = of(CASES.P102), one102 = of(CASES.P102, { engine: 1, gearbox: 1 }), four102 = of(CASES.P102, { engine: 3, gearbox: 2 });
const d103 = of(CASES.P103), one103 = of(CASES.P103, { engine: 1, gearbox: 1 });
const d104 = of(CASES.P104), w104 = valueOf(need(d104).uniformPressure), onePair104 = of(CASES.P104, { engine: 1, gearbox: 1 });
const runIn104 = of(CASES.P104, { loadN: w104, newFaces: false });
const s109 = sized(SIZES.P109), s109one = sized(SIZES.P109, 1);
/** The radii found when k − 1 stands where k² − 1 belongs: the same sizing with the factor put back. */
const notSquared109 = s109.innerRadiusM * Math.cbrt((SIZES.P109.ratio ** 2 - 1) / (SIZES.P109.ratio - 1));
const d105 = of(CASES.P105), flat105 = flatOf(CASES.P105), sin105 = Math.sin(CASES.P105.halfAngleDeg * DEG), cos105 = Math.cos(CASES.P105.halfAngleDeg * DEG);
const d106 = of(CASES.P106), flat106 = flatOf(CASES.P106, { demandNm: M(d106).uniformWear }), w106 = valueOf(need(flat106).uniformWear);
const f107 = slipOf(SLIPS.P107), h108 = slipOf(SLIPS.P108, 'held');
const mean107 = (SLIPS.P107.speed1 + SLIPS.P107.speed2) / 2;

const WHY_OPTIONS = ['Its faces press with W / sin β, more than the force along the shaft', 'It has a larger rubbing area', 'It has two pairs of rubbing faces'] as const;

export const items: readonly F04Problem[] = [
  question({
    id: 'F04-P101', lo: 'LO1',
    prompt: `A clutch pack has five discs on the engine shaft and four on the gearbox shaft, taking turns. The spring pushes with ${trim(fig(CASES.P101.loadN / 1000, 1))} kN. How many pairs of faces rub, and what force presses each pair?`,
    given: [`n₁ = ${CASES.P101.engine}, n₂ = ${CASES.P101.gearbox}, W = ${CASES.P101.loadN} N`],
    fields: [countField('pairs', 'Pairs of rubbing faces', d101.pairs), forceField('force', 'Force on each pair', d101.forcePerPairN)],
    hints: ['Pairs = n₁ + n₂ − 1.', 'Take one disc on its own: what pushes on its two sides?'],
    advice: {
      pairs: wrong('n₁ + n₂ − 1.', [CASES.P101.engine + CASES.P101.gearbox, 'Count the places where faces of the two shafts touch, not the discs.']),
      force: wrong('The spring force passes through every pair.', [CASES.P101.loadN / d101.pairs, `The force is not shared. Each disc passes the whole push on to the next, so every pair carries ${trim(fig(CASES.P101.loadN / 1000, 1))} kN.`]),
    },
    explanation: `${CASES.P101.engine} + ${CASES.P101.gearbox} − 1 = ${d101.pairs} pairs, each pressed with ${newton(d101.forcePerPairN)}.`,
  }),
  question({
    id: 'F04-P102', lo: 'LO1',
    prompt: `Two discs on each shaft take turns in a pack. The spring gives ${trim(fig(CASES.P102.loadN / 1000, 1))} kN, μ = ${F2(CASES.P102.mu)} and the friction radius is ${size(Rf(d102).uniformWear)} mm. How many pairs rub, and what torque can the clutch carry?`,
    given: [`n₁ = n₂ = ${CASES.P102.engine}, W = ${CASES.P102.loadN} N, μ = ${F2(CASES.P102.mu)}, R_f = ${size(Rf(d102).uniformWear)} mm`],
    fields: [countField('pairs', 'Pairs of rubbing faces', d102.pairs), torqueField('m', 'Torque it can carry', M(d102).uniformWear)],
    hints: ['Count the places where neighbouring discs touch: n₁ + n₂ − 1.', 'M = n_p μ W R_f.'],
    advice: {
      pairs: wrong('n₁ + n₂ − 1.', [CASES.P102.engine + CASES.P102.gearbox, 'Two and two make three meeting places, not four.']),
      m: wrong('M = n_p μ W R_f.', [M(four102).uniformWear, 'Two and two make three meeting places, not four.'], [M(one102).uniformWear, 'Each pair carries the whole spring force, so multiply by the number of pairs.']),
    },
    explanation: `${d102.pairs} pairs; ${d102.pairs} × ${F2(CASES.P102.mu)} × ${CASES.P102.loadN} × ${metres(Rf(d102).uniformWear, 3)} = ${nm(M(d102).uniformWear)}.`,
  }),
  question({
    id: 'F04-P103', lo: 'LO2',
    prompt: `A run-in single-plate clutch has rings from ${CASES.P103.innerMm} mm to ${CASES.P103.outerMm} mm radius, ${trim(fig(CASES.P103.loadN / 1000, 1))} kN of spring force and μ = ${F2(CASES.P103.mu)}. The engine gives ${CASES.P103.demandNm} N·m at ${CASES.P103.revPerMin} rev/min. What torque can the clutch carry, does it hold, and what power does it pass?`,
    given: [`r_i = ${CASES.P103.innerMm} mm, r_o = ${CASES.P103.outerMm} mm, W = ${CASES.P103.loadN} N, μ = ${F2(CASES.P103.mu)}`, `M_d = ${CASES.P103.demandNm} N·m, n = ${CASES.P103.revPerMin} rev/min`],
    fields: [torqueField('m', 'Torque it can carry', M(d103).uniformWear), stateChoice('state', 'With the engine’s torque', d103), kilowattField('pow', 'Power passed', d103.powerTransmittedW!)],
    hints: ['Run in means uniform wear, so the friction radius is (r_o + r_i)/2. A single plate gives two pairs.', 'While it holds, the clutch passes the engine’s torque: P = M_d ω.'],
    advice: {
      m: wrong('M = n_p μ W R_f, with two pairs.', [M(one103).uniformWear, 'A single plate has two pairs of faces.']),
      state: stateAdvice(d103, `Work out what the clutch can carry, then compare it with the ${CASES.P103.demandNm} N·m the engine gives.`),
      pow: wrong('P = M_d ω.', [Ppeak(d103).uniformWear / 1000, `That is the most it could pass. It passes what the engine gives, ${CASES.P103.demandNm} N·m.`],
        [(CASES.P103.demandNm! * CASES.P103.revPerMin!) / 1000, 'Change rev/min to rad/s with 2π/60 before you multiply.']),
    },
    explanation: `R_f = ${size(Rf(d103).uniformWear)} mm; M = 2 × ${F2(CASES.P103.mu)} × ${CASES.P103.loadN} × ${metres(Rf(d103).uniformWear, 3)} = ${nm(M(d103).uniformWear)}, which is more than ${CASES.P103.demandNm}, so it holds; ω = ${F2(omega(CASES.P103.revPerMin!))} rad/s; P = ${CASES.P103.demandNm} × ${F2(omega(CASES.P103.revPerMin!))} = ${kW(d103.powerTransmittedW!)}.`,
  }),
  question({
    id: 'F04-P104', lo: 'LO2',
    prompt: `A new single-plate clutch has rings from ${CASES.P104.innerMm} mm to ${CASES.P104.outerMm} mm radius and μ = ${F2(CASES.P104.mu)}. What spring force lets it carry ${CASES.P104.demandNm} N·m?`,
    given: [`r_i = ${CASES.P104.innerMm} mm, r_o = ${CASES.P104.outerMm} mm, μ = ${F2(CASES.P104.mu)}, M = ${CASES.P104.demandNm} N·m`],
    fields: [forceField('w', 'Spring force', w104)],
    hints: ['New faces: use the uniform-pressure friction radius.', 'W = M / (n_p μ R_f), with two pairs.'],
    advice: {
      w: wrong('Find R_f for uniform pressure, then W = M / (2 μ R_f).', [valueOf(need(d104).uniformWear), 'That is for run-in faces (uniform wear). New faces press evenly: use uniform pressure.'],
        [valueOf(need(onePair104).uniformPressure), 'A single plate has two pairs of faces.']),
    },
    explanation: `R_f = ${mmFine(Rf(d104).uniformPressure)} mm; W = ${CASES.P104.demandNm} / (2 × ${F2(CASES.P104.mu)} × ${metres(Rf(d104).uniformPressure, 5)}) = ${newton(w104)}. These faces will run in. Uniform wear then gives the smaller torque, so it is the safer figure: with this spring the run-in clutch carries 2 × ${F2(CASES.P104.mu)} × ${fig(w104, 1)} × ${metres(Rf(d104).uniformWear, 3)} = ${nm(M(runIn104).uniformWear)}, below the ${CASES.P104.demandNm} N·m asked.`,
  }),
  question({
    id: 'F04-P109', lo: 'LO2',
    prompt: `Size a single-plate clutch (two pairs) for ${SIZES.P109.torqueNm} N·m with μ = ${F2(SIZES.P109.mu)}. The faces are run in (uniform wear), the pressure may not exceed ${SIZES.P109.allowedMPa} MPa, and the outer radius is to be ${SIZES.P109.ratio} times the inner. Find the two radii and the spring force.`,
    given: [`M = ${SIZES.P109.torqueNm} N·m, n_p = 2, μ = ${F2(SIZES.P109.mu)}`, `p_max = ${SIZES.P109.allowedMPa} MPa, k = r_o / r_i = ${SIZES.P109.ratio}`],
    fields: [sizeField('ri', 'Inner radius', s109.innerRadiusM), sizeField('ro', 'Outer radius', s109.outerRadiusM), forceField('w', 'Spring force', s109.springForceN)],
    hints: [`Run in, the pressure is highest at the inner edge. Write the torque with p_max and r_o = ${SIZES.P109.ratio} r_i.`, 'M = n_p μ π p_max (k² − 1) r_i³, then W = 2π p_max r_i (r_o − r_i).'],
    advice: {
      ri: wrong('r_i³ = M / (n_p μ π p_max (k² − 1)), in metres and pascals.', [1000 * s109one.innerRadiusM, SIZE_ONE_PAIR], [1000 * notSquared109, 'Use k² − 1, not k − 1.']),
      ro: wrong(`r_o = ${SIZES.P109.ratio} r_i.`, [1000 * s109one.outerRadiusM, SIZE_ONE_PAIR], [1000 * SIZES.P109.ratio * notSquared109, 'Use k² − 1, not k − 1.']),
      w: wrong('W = 2π p_max r_i (r_o − r_i).', [evenForce(s109, SIZES.P109), 'That is the force for an even pressure. Run in, only the inner edge reaches the limit.'], [s109one.springForceN, 'You used one pair of faces.']),
    },
    explanation: `r_i³ = ${SIZES.P109.torqueNm} / (2 × ${F2(SIZES.P109.mu)} × π × ${SIZES.P109.allowedMPa * 1e6} × ${F2(SIZES.P109.ratio ** 2 - 1)}) = ${fig(s109.innerRadiusM ** 3, 8)} m³, so r_i = ${mm(s109.innerRadiusM)} mm and r_o = ${mm(s109.outerRadiusM)} mm. W = 2π × ${SIZES.P109.allowedMPa * 1e6} × ${metres(s109.innerRadiusM, 6)} × ${metres(s109.outerRadiusM - s109.innerRadiusM, 6)} = ${newton(s109.springForceN)}.`,
  }),
  question({
    id: 'F04-P105', lo: 'LO3',
    prompt: `A new cone clutch has its face from ${CASES.P105.innerMm} mm to ${CASES.P105.outerMm} mm radius at a half-angle of ${CASES.P105.halfAngleDeg}°. It is held engaged by a force of ${CASES.P105.loadN} N along the shaft; μ = ${F2(CASES.P105.mu)}. Find the normal force on the face and the torque it can carry.`,
    given: [`r_i = ${CASES.P105.innerMm} mm, r_o = ${CASES.P105.outerMm} mm, β = ${CASES.P105.halfAngleDeg}°, W = ${CASES.P105.loadN} N, μ = ${F2(CASES.P105.mu)}`],
    fields: [forceField('norm', 'Normal force', d105.normalForcePerPairN), torqueField('m', 'Torque it can carry', M(d105).uniformPressure, MARGINS.torqueFine)],
    hints: ['Normal force = W / sin β.', 'Torque = μ W R_f / sin β, with the uniform-pressure friction radius.'],
    advice: {
      norm: wrong('N = W / sin β.', [CASES.P105.loadN * sin105, 'Divide by sin β, do not multiply.'], [CASES.P105.loadN / cos105, 'Use sin β, the angle from the shaft, not cos β.']),
      m: wrong('M = μ W R_f / sin β.', [M(flat105).uniformPressure, 'That is a flat pair. The cone presses harder than its push: divide by sin β.'],
        [M(flat105).uniformPressure * sin105, 'Divide by sin β, do not multiply.'], [M(flat105).uniformPressure / cos105, 'Use sin β, the angle from the shaft, not cos β.']),
    },
    explanation: `N = ${CASES.P105.loadN} / sin ${CASES.P105.halfAngleDeg}° = ${fig(d105.normalForcePerPairN, 1)} N (${newton(d105.normalForcePerPairN)}); R_f = ${mmFine(Rf(d105).uniformPressure)} mm; M = ${F2(CASES.P105.mu)} × ${fig(d105.normalForcePerPairN, 1)} × ${metres(Rf(d105).uniformPressure, 5)} = ${nm(M(d105).uniformPressure)}.`,
  }),
  question({
    id: 'F04-P106', lo: 'LO3', slip: 'Think about the force at right angles to the face.',
    prompt: `A cone clutch of half-angle ${CASES.P106.halfAngleDeg}° is held engaged by a force of ${CASES.P106.loadN} N along the shaft. A flat single pair with the same rings and μ is to carry the same torque. What force along the shaft does the flat pair need, and why does the cone need less?`,
    given: [`β = ${CASES.P106.halfAngleDeg}°, W = ${CASES.P106.loadN} N (cone)`],
    fields: [forceField('flatw', 'Force for the flat pair', w106), choice('why', 'Why the cone needs less', WHY_OPTIONS, 0)],
    hints: ['The cone’s torque is a flat pair’s divided by sin β.', 'So the flat pair needs a force of W / sin β.'],
    advice: {
      flatw: wrong('Flat-pair force = W / sin β.', [CASES.P106.loadN * Math.sin(CASES.P106.halfAngleDeg * DEG), 'The flat pair needs more force, not less: divide by sin β.']),
      why: ['', 'The area does not set the torque; the wedge raises the normal force.', 'A cone clutch has one pair.'],
    },
    explanation: `${CASES.P106.loadN} / sin ${CASES.P106.halfAngleDeg}° = ${fig(w106, 0)} N, which is ${gain(d106.coneGain)} times the force on the cone. The cone’s faces press with W / sin β.`,
  }),
  question({
    id: 'F04-P107', lo: 'LO4',
    prompt: `A ${SLIPS.P107.inertia1} kg·m² rotor at ${SLIPS.P107.speed1} rad/s is joined to a ${SLIPS.P107.inertia2} kg·m² rotor at ${SLIPS.P107.speed2} rad/s, turning the same way, by a clutch carrying ${SLIPS.P107.torqueNm} N·m, with no other torque. Find the common speed, the slip time and the heat.`,
    given: [rotor(SLIPS.P107), `I₂ = ${SLIPS.P107.inertia2} kg·m², ω₂ = ${SLIPS.P107.speed2} rad/s, M = ${SLIPS.P107.torqueNm} N·m`],
    fields: [speedField('wc', 'Common speed', valueOf(f107.commonSpeedRadPerS)), timeField('t', 'Slip time', valueOf(f107.slipTimeS)), energyField('q', 'Heat', q(f107))],
    hints: ['Angular momentum: (I₁ω₁ + I₂ω₂)/(I₁ + I₂).', 'Heat = kinetic energy before minus after.'],
    advice: {
      wc: wrong('Keep the total angular momentum the same.', [mean107, 'The common speed is not the mean of the speeds; it is weighted by the inertias.']),
      t: wrong('Time = change of speed of one rotor ÷ (M / I of that rotor).',
        [(SLIPS.P107.inertia1 * (SLIPS.P107.speed1 - mean107)) / SLIPS.P107.torqueNm, 'That used the mean of the speeds. Use the common speed.'],
        [(SLIPS.P107.inertia2 * (mean107 - SLIPS.P107.speed2)) / SLIPS.P107.torqueNm, 'That used the mean of the speeds. Use the common speed.']),
      q: wrong('Kinetic energy before minus after, both rotors.',
        [0.5 * SLIPS.P107.inertia1 * (SLIPS.P107.speed1 ** 2 - valueOf(f107.commonSpeedRadPerS) ** 2), 'Part of the faster rotor’s lost energy goes to the slower one. The heat is the total kinetic energy lost.']),
    },
    explanation: `ω_c = ${fig(SLIPS.P107.inertia1 * SLIPS.P107.speed1 + SLIPS.P107.inertia2 * SLIPS.P107.speed2, 0)}/${fig(SLIPS.P107.inertia1 + SLIPS.P107.inertia2, 1)} = ${speed(valueOf(f107.commonSpeedRadPerS))} rad/s; t = ${SLIPS.P107.inertia1} × (${SLIPS.P107.speed1} − ${trim(speed(valueOf(f107.commonSpeedRadPerS)))})/${SLIPS.P107.torqueNm} = ${time(valueOf(f107.slipTimeS))} s; kinetic energy falls from ${energy(valueOf(f107.kineticEnergyBeforeJ))} J to ${energy(valueOf(f107.kineticEnergyAfterJ))} J, so ${energy(q(f107))} J is heat.`,
  }),
  question({
    id: 'F04-P108', lo: 'LO4',
    prompt: `An engine holds its side at ${SLIPS.P108.speed1} rad/s while a clutch carrying ${SLIPS.P108.torqueNm} N·m speeds up a ${SLIPS.P108.inertia2} kg·m² load from rest. Nothing else resists the load. How long does it slip, how much work does the engine do, and how much energy becomes heat?`,
    given: [`ω₁ = ${SLIPS.P108.speed1} rad/s (held), I₂ = ${SLIPS.P108.inertia2} kg·m², ω₂ = ${SLIPS.P108.speed2}, M = ${SLIPS.P108.torqueNm} N·m`],
    fields: [timeField('t', 'Slip time', valueOf(h108.slipTimeS)), energyField('work', 'Engine’s work', valueOf(h108.workByEngineJ)), energyField('q', 'Heat', q(h108))],
    hints: ['Only the load speeds up, at M / I₂.', 'Engine work = M ω₁ t; heat = work minus the energy the load gains.'],
    advice: {
      t: wrong(`The load speeds up at M / I₂ until it reaches ${SLIPS.P108.speed1} rad/s.`),
      work: wrong('Work = M ω₁ t.', [valueOf(h108.energyToDrivenJ), 'That is what the load gains. The engine also feeds the heat.']),
      q: wrong('Heat = engine’s work minus the load’s gain.', [0, `The engine keeps its speed, but the faces still slide for ${trim(time(valueOf(h108.slipTimeS)))} s: half its work becomes heat.`],
        [valueOf(h108.workByEngineJ), 'Half of the work goes into the load’s motion.']),
    },
    explanation: `The load speeds up at ${SLIPS.P108.torqueNm / SLIPS.P108.inertia2} rad/s², so t = ${time(valueOf(h108.slipTimeS))} s; work = ${SLIPS.P108.torqueNm} × ${SLIPS.P108.speed1} × ${trim(time(valueOf(h108.slipTimeS)))} = ${energy(valueOf(h108.workByEngineJ))} J; the load gains ${energy(valueOf(h108.energyToDrivenJ))} J, and ${energy(q(h108))} J is heat.`,
  }),
];

export const ASSESSMENT_NOTE = 'Answer the questions one at a time. Check your answer, ask for a hint, and try again as often as you like. A torque is accepted within 0.005 N·m plus 1 % of the answer (in Question 6, within 0.005 N·m plus 0.1 %), a force within 0.05 N plus 1 %, a power within 0.0005 kW plus 1 %, a length within 0.05 mm plus 0.2 %, a speed within 0.05 rad/s plus 0.2 %, a time within 0.0005 s plus 0.5 %, and an energy within 0.5 J plus 1 %. A number of pairs must be exact. A choice is marked on its own, apart from the numbers. Draft questions, faculty review pending.';
