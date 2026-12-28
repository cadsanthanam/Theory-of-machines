// F03 written problems: three worked examples, four practice problems and six assessment questions, two for each objective.
// Every answer a learner is marked against comes from model.ts. Some common-slip values and some figures of the working (a load shared
// by collars, μW, a difference or a multiple of model outputs) are plain arithmetic on the given data or on model outputs, written here.
// tests/content.test.ts compares each number with draft/fixtures.json, which the independent reference wrote without the model. All cases
// are newly authored; wording is draft.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import type { F03Data, F03Input } from './model';
import { DEG, dataOf, fig, percent, power, pressure, radiusFine, sampleOf, torque, valueOf } from './view';

/** A problem with its two hints kept apart, for a page that can show one at a time. `hint` holds both. */
export type F03Problem = GearProblem & { readonly hints?: readonly [string, string] };

// Answer margins of SSOT 3.6: a fixed part plus a part of the unrounded value.
type Margin = { readonly fixed: number; readonly part: number };
export const MARGINS = {
  torque: { fixed: 0.005, part: 0.01 }, power: { fixed: 0.5, part: 0.01 }, powerKW: { fixed: 0.0005, part: 0.01 },
  pressure: { fixed: 0.0005, part: 0.005 }, radius: { fixed: 0.05, part: 0.002 }, force: { fixed: 0.5, part: 0.005 },
  percent: { fixed: 0.05, part: 0.005 }, percentFine: { fixed: 0.03, part: 0 },
} as const satisfies Readonly<Record<string, Margin>>;
const margin = (value: number, m: Margin): Partial<NumberField> => ({ abs: m.fixed + m.part * Math.abs(value) });

const field = (id: string, label: string, unit: string, value: number, decimals: number, m: Margin) => num(id, label, unit, value, decimals, margin(value, m));
const torqueField = (id: string, label: string, m_Nm: number) => field(id, label, 'N·m', m_Nm, Math.abs(m_Nm) >= 99.995 ? 1 : 2, MARGINS.torque);
const powerField = (id: string, label: string, p_W: number) => field(id, label, 'W', p_W, 0, MARGINS.power);
const kilowattField = (id: string, label: string, p_W: number) => field(id, label, 'kW', p_W / 1000, 2, MARGINS.powerKW);
const pressureField = (id: string, label: string, p_Pa: number) => field(id, label, 'MPa', p_Pa / 1e6, 3, MARGINS.pressure);
const radiusField = (id: string, label: string, x_m: number) => field(id, label, 'mm', 1000 * x_m, 2, MARGINS.radius);
const forceField = (id: string, label: string, x_N: number) => field(id, label, 'N', x_N, 0, MARGINS.force);
const percentField = (id: string, label: string, value: number) => field(id, label, '%', value, 1, MARGINS.percent);
/** A percentage asked to two decimals, so that dividing by the larger torque does not pass. */
const finePercentField = (id: string, label: string, value: number) => field(id, label, '%', value, 2, MARGINS.percentFine);
const countField = (id: string, label: string, value: number) => num(id, label, '', value, 0, { integer: true });

const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const F2 = (x: number): string => fig(x, 2);
const nm = (x: number): string => `${torque(x)} N·m`;
/** A force printed with no decimals: the given loads and the normal forces. */
const load = (x_N: number): string => fig(x_N, 0);
const MPa = (p_Pa: number): string => `${pressure(p_Pa)} MPa`;
const rfMm = (x_m: number): string => `${radiusFine(x_m)} mm`;
/** A radius in metres, as the working puts it into the torque. */
const metres = (x_m: number, decimals: number): string => fig(x_m, decimals);
const inner = (d: F03Data): number => valueOf(d.innerEdgePressurePa.uniformWear);
const outer = (d: F03Data): number => d.outerEdgePressurePa.uniformWear;
const omega = (d: F03Data, decimals: number): string => fig(d.angularSpeedRadPerS, decimals);

// The cases. Sizes in millimetres, as the problems give them.

export interface ProblemCase {
  readonly loadN: number;
  readonly innerMm: number;
  readonly outerMm: number;
  readonly mu: number;
  readonly revPerMin: number;
  readonly halfAngleDeg?: number;
  readonly collars?: number;
  readonly allowedMPa?: number;
}
export const CASES = {
  P001: { loadN: 12000, innerMm: 30, outerMm: 60, mu: 0.05, revPerMin: 240, allowedMPa: 1.0 },
  P002: { loadN: 20000, innerMm: 0, outerMm: 50, mu: 0.06, revPerMin: 150 },
  P003: { loadN: 15000, innerMm: 25, outerMm: 50, mu: 0.08, revPerMin: 200, halfAngleDeg: 60 },
  P004: { loadN: 30000, innerMm: 40, outerMm: 70, mu: 0.04, revPerMin: 120, allowedMPa: 0.4 },
  P005: { loadN: 9000, innerMm: 45, outerMm: 75, mu: 0.05, revPerMin: 300 },
  P006: { loadN: 8000, innerMm: 0, outerMm: 40, mu: 0.1, revPerMin: 120, halfAngleDeg: 45 },
  P007: { loadN: 8000, innerMm: 15, outerMm: 25, mu: 0.12, revPerMin: 0 },
  P101: { loadN: 16000, innerMm: 40, outerMm: 80, mu: 0.05, revPerMin: 0 },
  P102: { loadN: 10000, innerMm: 0, outerMm: 50, mu: 0.1, revPerMin: 0 },
  P103: { loadN: 18000, innerMm: 35, outerMm: 65, mu: 0.06, revPerMin: 360, collars: 3 },
  P104: { loadN: 10000, innerMm: 30, outerMm: 60, mu: 0.07, revPerMin: 180, halfAngleDeg: 75 },
  P105: { loadN: 12000, innerMm: 12, outerMm: 80, mu: 0.05, revPerMin: 0 },
  P106: { loadN: 5000, innerMm: 20, outerMm: 100, mu: 0.1, revPerMin: 0 },
} as const satisfies Readonly<Record<string, ProblemCase>>;
/** The inner radii of the fifth question, and the radius asked about in the second, in mm. */
export const P105_INNER_MM = [12, 32, 44] as const;
export const P102_AT_MM = 10;

/** The model's input for a case. The number of collars is that of the case unless given; the allowed pressure is not passed on. */
export function inputFor(c: ProblemCase, change: Partial<ProblemCase> = {}): F03Input {
  const p: ProblemCase = { collars: 1, ...c, ...change };
  const base = { loadN: p.loadN, innerRadiusM: p.innerMm / 1000, outerRadiusM: p.outerMm / 1000, mu: p.mu, speedRevPerMin: p.revPerMin, collars: p.collars ?? 1 };
  return p.halfAngleDeg === undefined ? { ...base, face: 'flat' } : { ...base, face: 'conical', halfAngleRad: p.halfAngleDeg * DEG };
}
const of = (c: ProblemCase, change: Partial<ProblemCase> = {}): F03Data => dataOf(inputFor(c, change));
/** The same case as a flat face. */
const flatOf = (c: ProblemCase): F03Data => {
  const { halfAngleDeg: _, ...flat } = c;
  void _;
  return dataOf(inputFor(flat));
};
/** The collars an allowed pressure calls for, and what one collar may carry. */
const sizingOf = (c: ProblemCase): F03Data => dataOf({ ...inputFor(c, { collars: 1 }), allowedPressurePa: c.allowedMPa! * 1e6 });

const d1 = of(CASES.P001), s1 = sizingOf(CASES.P001), n1 = s1.collarsNeeded!, shared1 = of(CASES.P001, { collars: n1 });
const d2 = of(CASES.P002);
const d3 = of(CASES.P003), f3 = flatOf(CASES.P003);
const s4 = sizingOf(CASES.P004), n4 = s4.collarsNeeded!, one4 = of(CASES.P004), d4 = of(CASES.P004, { collars: n4 }), few4 = of(CASES.P004, { collars: n4 - 1 });
const d5 = of(CASES.P005), noHole5 = of(CASES.P005, { innerMm: 0 }), doubled5 = of(CASES.P005, { innerMm: 2 * CASES.P005.innerMm, outerMm: 2 * CASES.P005.outerMm });
const d6 = of(CASES.P006), f6 = flatOf(CASES.P006);
const d7 = of(CASES.P007);
const d101 = of(CASES.P101), doubled101 = of(CASES.P101, { innerMm: 2 * CASES.P101.innerMm, outerMm: 2 * CASES.P101.outerMm });
const d102 = of(CASES.P102), at102 = sampleOf(inputFor(CASES.P102), P102_AT_MM / 1000);
const p10 = valueOf(at102.pressurePa.uniformWear), loadInside102 = at102.loadInsideN.uniformWear;
const d103 = of(CASES.P103, { collars: 1 }), shared103 = of(CASES.P103), oneOfThree = of(CASES.P103, { loadN: CASES.P103.loadN / CASES.P103.collars, collars: 1 });
const doubled103 = of(CASES.P103, { innerMm: 2 * CASES.P103.innerMm, outerMm: 2 * CASES.P103.outerMm, collars: 1 });
const d104 = of(CASES.P104), f104 = flatOf(CASES.P104), cosine104 = of(CASES.P104, { halfAngleDeg: 90 - CASES.P104.halfAngleDeg });
const d105 = P105_INNER_MM.map((innerMm) => of(CASES.P105, { innerMm })) as [F03Data, F03Data, F03Data];
const d106 = of(CASES.P106);

/** sin of the half-angle of a case's cone, as the ratio of the model's friction radius to its effective radius. */
const sinBeta = (d: F03Data): number => d.frictionRadiusM.uniformPressure / d.effectiveRadiusM.uniformPressure;
/** The percentage more that uniform pressure gives, divided by the larger torque: the common slip. */
const ofLarger = (d: F03Data): number => (100 * (d.frictionTorqueNm.uniformPressure - d.frictionTorqueNm.uniformWear)) / d.frictionTorqueNm.uniformPressure;
const M = (d: F03Data) => d.frictionTorqueNm;
const P = (d: F03Data) => d.powerLostW;
const Rf = (d: F03Data) => d.frictionRadiusM;
const w1 = load(CASES.P001.loadN);

const UW_PXR_P4 = 'p × r = (W / number of collars) / (2π (rₒ − rᵢ)), in N/mm with the radii in mm';
const ROUND_UP = 'Divide the load by what one collar may carry, 0.4 MPa × its area, and round up.';
const WHOLE_ON_ONE = 'That is one collar carrying the whole load.';
const REVS = 'Change rev/min to rad/s first.';
const POWER = 'P = M ω, ω = 2π n / 60.';
const UNIFORM_WEAR = 'That is uniform wear.';
const UNIFORM_PRESSURE = 'That is uniform pressure.';

const worked: readonly F03Problem[] = [
  {
    id: 'F03-P001', kind: 'worked', figure: 'p001', slip: '', explanation: '',
    prompt: `A thrust collar carries ${fig(CASES.P001.loadN / 1000, 0)} kN on a ring from ${CASES.P001.innerMm} mm to ${CASES.P001.outerMm} mm radius; μ = ${F2(CASES.P001.mu)}; the shaft turns at ${CASES.P001.revPerMin} rev/min. (a) Find the pressure under each assumption. (b) Find the friction radius, the friction torque and the power lost under each. (c) If the pressure may not exceed ${fig(CASES.P001.allowedMPa, 1)} MPa under uniform pressure, how many such collars are needed, and what is then the pressure on each? (d) Which assumption would you use for a new bearing, and how much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque?`,
    given: [`W = ${w1} N`, `rᵢ = ${CASES.P001.innerMm} mm, rₒ = ${CASES.P001.outerMm} mm`, `μ = ${F2(CASES.P001.mu)}, n = ${CASES.P001.revPerMin} rev/min`],
    fields: [
      pressureField('pup', 'Pressure, uniform pressure', d1.pressurePa.uniformPressure), pressureField('pin', 'Uniform wear, inner edge', inner(d1)), pressureField('pout', 'Uniform wear, outer edge', outer(d1)),
      radiusField('rfup', 'Friction radius, uniform pressure', Rf(d1).uniformPressure), radiusField('rfuw', 'Friction radius, uniform wear', Rf(d1).uniformWear),
      torqueField('mup', 'Torque, uniform pressure', M(d1).uniformPressure), torqueField('muw', 'Torque, uniform wear', M(d1).uniformWear),
      powerField('powup', 'Power lost, uniform pressure', P(d1).uniformPressure), powerField('powuw', 'Power lost, uniform wear', P(d1).uniformWear),
      countField('nc', 'Collars needed', n1), pressureField('pc', 'Pressure on each collar', shared1.pressurePa.uniformPressure),
      choice('lead', 'For a new bearing use', ['Uniform pressure', 'Uniform wear'], 0), percentField('pct', 'Uniform pressure gives more by', valueOf(d1.percentMore)),
    ],
    methods: [{ name: 'Solution', steps: [
      `Area of the face. π (${CASES.P001.outerMm}² − ${CASES.P001.innerMm}²) = ${fig(1e6 * d1.faceAreaM2, 0)} mm².`,
      `Pressure. Uniform pressure: p = ${w1} / ${fig(1e6 * d1.faceAreaM2, 0)} = ${MPa(d1.pressurePa.uniformPressure)} (a newton on each square millimetre is 1 MPa). Uniform wear: p × r = ${w1} / (2π × ${CASES.P001.outerMm - CASES.P001.innerMm}) = ${fig(d1.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm. So p = ${fig(d1.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P001.innerMm} = ${MPa(inner(d1))} at ${CASES.P001.innerMm} mm and ${fig(d1.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P001.outerMm} = ${MPa(outer(d1))} at ${CASES.P001.outerMm} mm.`,
      `Friction radius. Uniform pressure: R_f = (2/3)(${CASES.P001.outerMm}³ − ${CASES.P001.innerMm}³)/(${CASES.P001.outerMm}² − ${CASES.P001.innerMm}²) = (2/3) × ${fig(CASES.P001.outerMm ** 3 - CASES.P001.innerMm ** 3, 0)} / ${fig(CASES.P001.outerMm ** 2 - CASES.P001.innerMm ** 2, 0)} = ${rfMm(Rf(d1).uniformPressure)}. Uniform wear: R_f = (${CASES.P001.outerMm} + ${CASES.P001.innerMm})/2 = ${rfMm(Rf(d1).uniformWear)}.`,
      `Torque. M = μ W R_f, with R_f in metres (${rfMm(Rf(d1).uniformPressure)} = ${metres(Rf(d1).uniformPressure, 5)} m and ${rfMm(Rf(d1).uniformWear)} = ${metres(Rf(d1).uniformWear, 3)} m). Uniform pressure: ${F2(CASES.P001.mu)} × ${w1} × ${metres(Rf(d1).uniformPressure, 5)} = ${nm(M(d1).uniformPressure)}. Uniform wear: ${F2(CASES.P001.mu)} × ${w1} × ${metres(Rf(d1).uniformWear, 3)} = ${nm(M(d1).uniformWear)}. Both resist the turning.`,
      `Power. ω = 2π × ${CASES.P001.revPerMin}/60 = ${omega(d1, 2)} rad/s. P = M ω: ${torque(M(d1).uniformPressure)} × ${omega(d1, 2)} = ${power(P(d1).uniformPressure)} (uniform pressure) and ${torque(M(d1).uniformWear)} × ${omega(d1, 2)} = ${power(P(d1).uniformWear)} (uniform wear).`,
      `Collars. One collar may carry ${fig(CASES.P001.allowedMPa, 1)} N/mm² × ${fig(1e6 * d1.faceAreaM2, 0)} mm² = ${load(s1.oneCollarLoadN!)} N. ${w1} / ${load(s1.oneCollarLoadN!)} = ${F2(s1.collarsNeededQuotient!)}, so ${n1} collars. Each carries ${load(CASES.P001.loadN / n1)} N, so its pressure is ${load(CASES.P001.loadN / n1)} / ${load(s1.oneCollarLoadN!)} = ${MPa(shared1.pressurePa.uniformPressure)}. The torque stays ${nm(M(shared1).uniformPressure)} (uniform pressure), because the collars share the load.`,
      `Choice. A new bearing has new faces: uniform pressure, the larger torque. 100 × (${torque(M(d1).uniformPressure)} − ${torque(M(d1).uniformWear)}) / ${torque(M(d1).uniformWear)} = ${percent(valueOf(d1.percentMore))} % more than the uniform-wear torque.`,
      `Meaning. The same collar has two honest answers, ${nm(M(d1).uniformPressure)} (uniform pressure) and ${nm(M(d1).uniformWear)} (uniform wear). Each follows exactly from its own assumption, and neither is a measurement. The limit in (c) was set for new faces; after running in, the inner edge would press harder than the even value.`,
    ] }],
  },
  {
    id: 'F03-P002', kind: 'worked', figure: 'p002', slip: '', explanation: '',
    prompt: `A vertical shaft ${2 * CASES.P002.outerMm} mm across ends in a solid flat pivot. It carries ${fig(CASES.P002.loadN / 1000, 0)} kN; μ = ${F2(CASES.P002.mu)}; the speed is ${CASES.P002.revPerMin} rev/min. Find, under each assumption, the pressure (for uniform wear, at the edge), the friction radius, the friction torque and the power lost. What happens to the pressure at the centre under uniform wear?`,
    given: [`W = ${load(CASES.P002.loadN)} N`, `rᵢ = 0, rₒ = ${CASES.P002.outerMm} mm (half of ${2 * CASES.P002.outerMm} mm)`, `μ = ${F2(CASES.P002.mu)}, n = ${CASES.P002.revPerMin} rev/min`],
    fields: [
      pressureField('pup', 'Pressure, uniform pressure', d2.pressurePa.uniformPressure), radiusField('rfup', 'Friction radius, uniform pressure', Rf(d2).uniformPressure),
      torqueField('mup', 'Torque, uniform pressure', M(d2).uniformPressure), powerField('powup', 'Power lost, uniform pressure', P(d2).uniformPressure),
      radiusField('rfuw', 'Friction radius, uniform wear', Rf(d2).uniformWear), torqueField('muw', 'Torque, uniform wear', M(d2).uniformWear),
      powerField('powuw', 'Power lost, uniform wear', P(d2).uniformWear), pressureField('pout', 'Uniform wear, outer edge', outer(d2)),
      choice('centre', 'Uniform wear, at the centre', ['No limit', 'Zero', 'The same as at the edge'], 0),
    ],
    methods: [{ name: 'Solution', steps: [
      `The face is a full circle of radius ${CASES.P002.outerMm} mm: area π × ${CASES.P002.outerMm}² = ${fig(1e6 * d2.faceAreaM2, 0)} mm². (A diameter of ${2 * CASES.P002.outerMm} mm is a radius of ${CASES.P002.outerMm} mm.)`,
      `Uniform pressure. p = ${load(CASES.P002.loadN)} / ${fig(1e6 * d2.faceAreaM2, 0)} = ${MPa(d2.pressurePa.uniformPressure)}. R_f = 2 rₒ / 3 = ${rfMm(Rf(d2).uniformPressure)}, which is ${metres(Rf(d2).uniformPressure, 5)} m. M = ${F2(CASES.P002.mu)} × ${load(CASES.P002.loadN)} × ${metres(Rf(d2).uniformPressure, 5)} = ${nm(M(d2).uniformPressure)}.`,
      `Uniform wear. R_f = rₒ / 2 = ${rfMm(Rf(d2).uniformWear)}, which is ${metres(Rf(d2).uniformWear, 3)} m. M = ${F2(CASES.P002.mu)} × ${load(CASES.P002.loadN)} × ${metres(Rf(d2).uniformWear, 3)} = ${nm(M(d2).uniformWear)}.`,
      `p × r = ${load(CASES.P002.loadN)} / (2π × ${CASES.P002.outerMm}) = ${fig(d2.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm. At the edge p = ${fig(d2.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P002.outerMm} = ${MPa(outer(d2))}. At the centre p has no limit.`,
      `Power. ω = 2π × ${CASES.P002.revPerMin}/60 = ${omega(d2, 2)} rad/s. P = M ω: ${torque(M(d2).uniformPressure)} × ${omega(d2, 2)} = ${power(P(d2).uniformPressure)} (uniform pressure) and ${torque(M(d2).uniformWear)} × ${omega(d2, 2)} = ${power(P(d2).uniformWear)} (uniform wear).`,
      `Meaning. The pressure has no limit at the centre, yet the load and the torque are finite, because almost no area is there. Uniform pressure gives ${percent(valueOf(d2.percentMore))} % more torque than uniform wear: the largest difference any face can show.`,
    ] }],
  },
  {
    id: 'F03-P003', kind: 'worked', figure: 'p003', slip: '', explanation: '',
    prompt: `A truncated conical pivot (a cone with its tip cut off) carries ${fig(CASES.P003.loadN / 1000, 0)} kN. Its face runs from ${CASES.P003.innerMm} mm to ${CASES.P003.outerMm} mm radius at a half-angle of ${CASES.P003.halfAngleDeg}° to the axis; μ = ${F2(CASES.P003.mu)}; ${CASES.P003.revPerMin} rev/min. Find the normal force on the face, and the friction radius, friction torque and power lost under each assumption. Compare with the torques of a flat collar of the same radii.`,
    given: [`W = ${load(CASES.P003.loadN)} N`, `rᵢ = ${CASES.P003.innerMm} mm, rₒ = ${CASES.P003.outerMm} mm, β = ${CASES.P003.halfAngleDeg}°`, `μ = ${F2(CASES.P003.mu)}, n = ${CASES.P003.revPerMin} rev/min`],
    fields: [
      forceField('N', 'Normal force on the face', d3.normalForceN),
      radiusField('rfup', 'Friction radius, uniform pressure', Rf(d3).uniformPressure), radiusField('rfuw', 'Friction radius, uniform wear', Rf(d3).uniformWear),
      torqueField('mup', 'Torque, uniform pressure', M(d3).uniformPressure), torqueField('muw', 'Torque, uniform wear', M(d3).uniformWear),
      kilowattField('powup', 'Power lost, uniform pressure', P(d3).uniformPressure), kilowattField('powuw', 'Power lost, uniform wear', P(d3).uniformWear),
      torqueField('flatup', 'Flat collar, uniform pressure', M(f3).uniformPressure), torqueField('flatuw', 'Flat collar, uniform wear', M(f3).uniformWear),
    ],
    methods: [{ name: 'Solution', steps: [
      `Normal force. N = W / sin ${CASES.P003.halfAngleDeg}° = ${load(CASES.P003.loadN)} / ${fig(sinBeta(d3), 4)} = ${load(d3.normalForceN)} N, more than the load.`,
      `Friction radii, as for a flat ring: uniform pressure (2/3)(${CASES.P003.outerMm}³ − ${CASES.P003.innerMm}³)/(${CASES.P003.outerMm}² − ${CASES.P003.innerMm}²) = ${rfMm(Rf(d3).uniformPressure)}; uniform wear (${CASES.P003.outerMm} + ${CASES.P003.innerMm})/2 = ${rfMm(Rf(d3).uniformWear)}.`,
      `Torque. M = μ W R_f / sin β, with R_f in metres. Uniform pressure: ${F2(CASES.P003.mu)} × ${load(CASES.P003.loadN)} × ${metres(Rf(d3).uniformPressure, 5)} / ${fig(sinBeta(d3), 4)} = ${nm(M(d3).uniformPressure)}. Uniform wear: ${F2(CASES.P003.mu)} × ${load(CASES.P003.loadN)} × ${metres(Rf(d3).uniformWear, 4)} / ${fig(sinBeta(d3), 4)} = ${nm(M(d3).uniformWear)}.`,
      `Power. ω = 2π × ${CASES.P003.revPerMin}/60 = ${omega(d3, 3)} rad/s. P = M ω: ${torque(M(d3).uniformPressure)} × ${omega(d3, 3)} = ${fig(P(d3).uniformPressure, 0)} W = ${power(P(d3).uniformPressure)} (uniform pressure) and ${torque(M(d3).uniformWear)} × ${omega(d3, 3)} = ${fig(P(d3).uniformWear, 0)} W = ${power(P(d3).uniformWear)} (uniform wear).`,
      `Flat collar of the same radii: ${nm(M(f3).uniformPressure)} (uniform pressure) and ${nm(M(f3).uniformWear)} (uniform wear). The cone gives 1 / sin ${CASES.P003.halfAngleDeg}° = ${fig(M(d3).uniformPressure / M(f3).uniformPressure, 3)} times as much under either assumption. The difference between the assumptions, ${percent(valueOf(d3.percentMore))} %, does not change.`,
      'Meaning. The wedge shape raises the force between the faces, and friction rises with it.',
    ] }],
  },
];

const practice: readonly F03Problem[] = [
  {
    id: 'F03-P004', kind: 'practice', slip: '',
    prompt: `A thrust bearing carries ${fig(CASES.P004.loadN / 1000, 0)} kN on collars of ${CASES.P004.innerMm} mm inner and ${CASES.P004.outerMm} mm outer radius; μ = ${F2(CASES.P004.mu)}; ${CASES.P004.revPerMin} rev/min. The pressure may not exceed ${fig(CASES.P004.allowedMPa, 1)} MPa under uniform pressure. How many collars are needed, and what is the pressure on each? Find the friction torque and power lost under each assumption, and the uniform-wear pressures at the edges.`,
    given: [`W = ${load(CASES.P004.loadN)} N`, `rᵢ = ${CASES.P004.innerMm} mm, rₒ = ${CASES.P004.outerMm} mm, μ = ${F2(CASES.P004.mu)}, n = ${CASES.P004.revPerMin} rev/min`, `allowed pressure ${fig(CASES.P004.allowedMPa, 1)} MPa (uniform pressure)`],
    fields: [
      countField('nc', 'Collars needed', n4), pressureField('pc', 'Pressure on each, uniform pressure', d4.pressurePa.uniformPressure),
      torqueField('mup', 'Total torque, uniform pressure', M(d4).uniformPressure), powerField('powup', 'Power lost, uniform pressure', P(d4).uniformPressure),
      torqueField('muw', 'Total torque, uniform wear', M(d4).uniformWear), powerField('powuw', 'Power lost, uniform wear', P(d4).uniformWear),
      pressureField('pin', 'Uniform wear, inner edge of each', inner(d4)), pressureField('pout', 'Uniform wear, outer edge of each', outer(d4)),
    ],
    hints: ['One collar may carry the allowed pressure times its area. Round the number of collars up.', 'The collars share the load: the total torque is μ W R_f whatever the number of collars.'],
    advice: {
      nc: wrong(ROUND_UP, [n4 - 1, `${n4 - 1} collars would press at ${MPa(few4.pressurePa.uniformPressure)}, above ${fig(CASES.P004.allowedMPa, 1)} MPa. Round up.`]),
      pc: wrong('p = (W / number of collars) / area of one collar.', [one4.pressurePa.uniformPressure / 1e6, `${WHOLE_ON_ONE} Share it among all the collars.`],
        [few4.pressurePa.uniformPressure / 1e6, 'That is with one collar too few.']),
      mup: wrong('M = μ W R_f, with R_f for uniform pressure.', [n4 * M(d4).uniformPressure, 'The collars share the load. Do not multiply the torque by their number.'],
        [M(d4).uniformPressure / n4, 'That is one collar. All the collars turn together: the total uses the whole load.'], [M(d4).uniformWear, UNIFORM_WEAR]),
      powup: wrong(POWER, [M(d4).uniformPressure * CASES.P004.revPerMin, REVS], [P(d4).uniformWear, UNIFORM_WEAR]),
      muw: wrong('M = μ W (rₒ + rᵢ)/2.', [n4 * M(d4).uniformWear, 'The collars share the load. Do not multiply by their number.'],
        [M(d4).uniformWear / n4, 'That is one collar. Use the whole load for the total.'], [M(d4).uniformPressure, UNIFORM_PRESSURE]),
      powuw: wrong(POWER, [M(d4).uniformWear * CASES.P004.revPerMin, REVS]),
      pin: wrong(`${UW_PXR_P4}; divide by the inner radius.`, [inner(one4) / 1e6, WHOLE_ON_ONE], [outer(d4) / 1e6, 'The inner edge presses harder, not less.']),
      pout: wrong(`${UW_PXR_P4}; divide by the outer radius.`, [outer(one4) / 1e6, WHOLE_ON_ONE], [inner(d4) / 1e6, 'The outer edge presses least.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `Area of one collar: π (${CASES.P004.outerMm}² − ${CASES.P004.innerMm}²) = ${fig(1e6 * s4.faceAreaM2, 0)} mm². One collar may carry ${fig(CASES.P004.allowedMPa, 1)} N/mm² × ${fig(1e6 * s4.faceAreaM2, 0)} mm² = ${load(s4.oneCollarLoadN!)} N.`,
      `${load(CASES.P004.loadN)} / ${load(s4.oneCollarLoadN!)} = ${F2(s4.collarsNeededQuotient!)}, so ${n4} collars, each carrying ${load(CASES.P004.loadN / n4)} N, at ${load(CASES.P004.loadN / n4)} / ${fig(1e6 * s4.faceAreaM2, 0)} = ${MPa(d4.pressurePa.uniformPressure)}.`,
      `Uniform pressure: R_f = (2/3)(${CASES.P004.outerMm}³ − ${CASES.P004.innerMm}³)/(${CASES.P004.outerMm}² − ${CASES.P004.innerMm}²) = ${fig(1000 * Rf(d4).uniformPressure, 3)} mm, which is ${metres(Rf(d4).uniformPressure, 6)} m. M = ${F2(CASES.P004.mu)} × ${load(CASES.P004.loadN)} × ${metres(Rf(d4).uniformPressure, 6)} = ${nm(M(d4).uniformPressure)}. ω = 2π × ${CASES.P004.revPerMin}/60 = ${omega(d4, 3)} rad/s; P = ${torque(M(d4).uniformPressure)} × ${omega(d4, 3)} = ${power(P(d4).uniformPressure)}.`,
      `Uniform wear: R_f = (${CASES.P004.outerMm} + ${CASES.P004.innerMm})/2 = ${rfMm(Rf(d4).uniformWear)}, which is ${metres(Rf(d4).uniformWear, 3)} m. M = ${F2(CASES.P004.mu)} × ${load(CASES.P004.loadN)} × ${metres(Rf(d4).uniformWear, 3)} = ${nm(M(d4).uniformWear)}; P = ${torque(M(d4).uniformWear)} × ${omega(d4, 3)} = ${power(P(d4).uniformWear)}.`,
      `Uniform wear on one of the ${n4} collars: p × r = ${load(CASES.P004.loadN / n4)} / (2π × ${CASES.P004.outerMm - CASES.P004.innerMm}) = ${fig(d4.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm. So p = ${fig(d4.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P004.innerMm} = ${MPa(inner(d4))} at the inner edge and ${fig(d4.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P004.outerMm} = ${MPa(outer(d4))} at the outer edge.`,
    ] }],
    explanation: 'The number of collars changes the pressures and no torque. Notice that after running in, the inner edge presses harder than the even value the collars were counted with.',
  },
  {
    id: 'F03-P005', kind: 'practice', slip: '',
    prompt: `A collar carries ${fig(CASES.P005.loadN / 1000, 0)} kN on a ring from ${CASES.P005.innerMm} mm to ${CASES.P005.outerMm} mm radius; μ = ${F2(CASES.P005.mu)}; ${CASES.P005.revPerMin} rev/min. Find, under each assumption, the pressure, the friction radius, the friction torque and the power lost. How much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque? Give this percentage to two decimals.`,
    given: [`W = ${load(CASES.P005.loadN)} N`, `rᵢ = ${CASES.P005.innerMm} mm, rₒ = ${CASES.P005.outerMm} mm, μ = ${F2(CASES.P005.mu)}, n = ${CASES.P005.revPerMin} rev/min`],
    fields: [
      pressureField('pup', 'Pressure, uniform pressure', d5.pressurePa.uniformPressure), pressureField('pin', 'Uniform wear, inner edge', inner(d5)), pressureField('pout', 'Uniform wear, outer edge', outer(d5)),
      radiusField('rfup', 'Friction radius, uniform pressure', Rf(d5).uniformPressure), radiusField('rfuw', 'Friction radius, uniform wear', Rf(d5).uniformWear),
      torqueField('mup', 'Torque, uniform pressure', M(d5).uniformPressure), torqueField('muw', 'Torque, uniform wear', M(d5).uniformWear),
      powerField('powup', 'Power lost, uniform pressure', P(d5).uniformPressure), powerField('powuw', 'Power lost, uniform wear', P(d5).uniformWear),
      finePercentField('pct', 'Uniform pressure gives more by', valueOf(d5.percentMore)),
    ],
    hints: ['Uniform pressure: p = W / area. Uniform wear: p × r = W / (2π (rₒ − rᵢ)), in N/mm with the radii in mm; divide by a radius in mm to get MPa.', 'M = μ W R_f with R_f in metres, and P = M ω with ω in rad/s.'],
    advice: {
      pup: wrong('p = W / (π (rₒ² − rᵢ²)).', [noHole5.pressurePa.uniformPressure / 1e6, 'Take away the area of the hole.'],
        [doubled5.pressurePa.uniformPressure / 1e6, 'You doubled the radii. The area formula takes the radii as they are given.']),
      pin: wrong('p × r = W / (2π (rₒ − rᵢ)); divide by the inner radius.', [outer(d5) / 1e6, 'That is the outer edge. Under uniform wear the inner edge presses hardest.'], [d5.pressurePa.uniformPressure / 1e6, UNIFORM_PRESSURE]),
      pout: wrong('Divide p × r by the outer radius.', [inner(d5) / 1e6, 'That is the inner edge.'], [d5.pressurePa.uniformPressure / 1e6, UNIFORM_PRESSURE]),
      rfup: wrong('R_f = (2/3)(rₒ³ − rᵢ³)/(rₒ² − rᵢ²).', [1000 * Rf(d5).uniformWear, 'That is the mean radius, the uniform-wear value.']),
      rfuw: wrong('R_f = (rₒ + rᵢ)/2.', [1000 * Rf(d5).uniformPressure, UNIFORM_PRESSURE]),
      mup: wrong('M = μ W R_f.', [M(d5).uniformWear, UNIFORM_WEAR], [CASES.P005.mu * CASES.P005.loadN * (CASES.P005.outerMm / 1000), 'That puts all the friction at the outer edge. Use the friction radius.']),
      muw: wrong('M = μ W (rₒ + rᵢ)/2.', [M(d5).uniformPressure, UNIFORM_PRESSURE], [CASES.P005.mu * CASES.P005.loadN * (CASES.P005.outerMm / 1000), 'That puts all the friction at the outer edge.']),
      powup: wrong(POWER, [M(d5).uniformPressure * CASES.P005.revPerMin, REVS], [P(d5).uniformWear, UNIFORM_WEAR]),
      powuw: wrong(POWER, [M(d5).uniformWear * CASES.P005.revPerMin, REVS], [P(d5).uniformPressure, UNIFORM_PRESSURE]),
      pct: wrong('100 × (uniform-pressure torque − uniform-wear torque) / uniform-wear torque. Keep two decimals.', [ofLarger(d5), 'Compare with the uniform-wear torque: divide the difference by the smaller torque.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `Area: π (${CASES.P005.outerMm}² − ${CASES.P005.innerMm}²) = ${fig(1e6 * d5.faceAreaM2, 0)} mm². Uniform pressure p = ${load(CASES.P005.loadN)} / ${fig(1e6 * d5.faceAreaM2, 0)} = ${MPa(d5.pressurePa.uniformPressure)}.`,
      `Uniform wear: p × r = ${load(CASES.P005.loadN)} / (2π × ${CASES.P005.outerMm - CASES.P005.innerMm}) = ${fig(d5.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm, so ${fig(d5.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P005.innerMm} = ${MPa(inner(d5))} at ${CASES.P005.innerMm} mm and ${fig(d5.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P005.outerMm} = ${MPa(outer(d5))} at ${CASES.P005.outerMm} mm.`,
      `R_f = (2/3)(${CASES.P005.outerMm}³ − ${CASES.P005.innerMm}³)/(${CASES.P005.outerMm}² − ${CASES.P005.innerMm}²) = ${rfMm(Rf(d5).uniformPressure)} (uniform pressure) and (${CASES.P005.outerMm} + ${CASES.P005.innerMm})/2 = ${rfMm(Rf(d5).uniformWear)} (uniform wear).`,
      `M = ${F2(CASES.P005.mu)} × ${load(CASES.P005.loadN)} × ${metres(Rf(d5).uniformPressure, 5)} = ${nm(M(d5).uniformPressure)} (uniform pressure) and ${F2(CASES.P005.mu)} × ${load(CASES.P005.loadN)} × ${metres(Rf(d5).uniformWear, 3)} = ${nm(M(d5).uniformWear)} (uniform wear).`,
      `ω = 2π × ${CASES.P005.revPerMin}/60 = ${omega(d5, 2)} rad/s: ${torque(M(d5).uniformPressure)} × ${omega(d5, 2)} = ${power(P(d5).uniformPressure)} (uniform pressure) and ${torque(M(d5).uniformWear)} × ${omega(d5, 2)} = ${power(P(d5).uniformWear)} (uniform wear).`,
      `${fig(M(d5).uniformPressure, 4)} − ${torque(M(d5).uniformWear)} = ${fig(M(d5).uniformPressure - M(d5).uniformWear, 4)}, and 100 × ${fig(M(d5).uniformPressure - M(d5).uniformWear, 4)} / ${torque(M(d5).uniformWear)} = ${fig(valueOf(d5.percentMore), 2)} % more with uniform pressure.`,
    ] }],
    explanation: "This ring is narrower, for its size, than the lesson's collar, so the two answers are closer.",
  },
  {
    id: 'F03-P006', kind: 'practice', slip: '',
    prompt: `A solid conical pivot of ${CASES.P006.outerMm} mm outer radius and half-angle ${CASES.P006.halfAngleDeg}° carries ${fig(CASES.P006.loadN / 1000, 0)} kN; μ = ${F2(CASES.P006.mu)}; ${CASES.P006.revPerMin} rev/min. Find the normal force, the friction torque and the power lost under each assumption.`,
    given: [`W = ${load(CASES.P006.loadN)} N`, `rᵢ = 0, rₒ = ${CASES.P006.outerMm} mm, β = ${CASES.P006.halfAngleDeg}°`, `μ = ${F2(CASES.P006.mu)}, n = ${CASES.P006.revPerMin} rev/min`],
    fields: [
      forceField('N', 'Normal force on the face', d6.normalForceN),
      torqueField('mup', 'Torque, uniform pressure', M(d6).uniformPressure), powerField('powup', 'Power lost, uniform pressure', P(d6).uniformPressure),
      torqueField('muw', 'Torque, uniform wear', M(d6).uniformWear), powerField('powuw', 'Power lost, uniform wear', P(d6).uniformWear),
    ],
    hints: ['The cone presses its faces with W / sin β.', 'Find the friction radius as for a flat face, then divide the torque by sin β.'],
    advice: {
      N: wrong('N = W / sin β.', [CASES.P006.loadN, 'That is the load. The tilted faces press with more than the load.'], [CASES.P006.loadN * sinBeta(d6), 'Divide by sin β, do not multiply.']),
      mup: wrong('M = μ W R_f / sin β, with R_f = 2 rₒ / 3.', [M(f6).uniformPressure, `That is a flat pivot. Divide by sin ${CASES.P006.halfAngleDeg}°.`],
        [M(f6).uniformPressure * sinBeta(d6), 'Divide by sin β, do not multiply.'], [M(d6).uniformWear, UNIFORM_WEAR]),
      powup: wrong(POWER, [P(f6).uniformPressure, "That uses the flat pivot's torque."]),
      muw: wrong('M = μ W R_f / sin β, with R_f = rₒ / 2.', [M(f6).uniformWear, `That is a flat pivot. Divide by sin ${CASES.P006.halfAngleDeg}°.`],
        [M(f6).uniformWear * sinBeta(d6), 'Divide by sin β, do not multiply.'], [M(d6).uniformPressure, UNIFORM_PRESSURE]),
      powuw: wrong(POWER, [P(f6).uniformWear, "That uses the flat pivot's torque."]),
    },
    methods: [{ name: 'Full solution', steps: [
      `N = ${load(CASES.P006.loadN)} / sin ${CASES.P006.halfAngleDeg}° = ${load(CASES.P006.loadN)} / ${fig(sinBeta(d6), 4)} = ${load(d6.normalForceN)} N.`,
      `Uniform pressure: R_f = 2 × ${CASES.P006.outerMm} / 3 = ${rfMm(Rf(d6).uniformPressure)}, which is ${metres(Rf(d6).uniformPressure, 5)} m. M = ${F2(CASES.P006.mu)} × ${load(CASES.P006.loadN)} × ${metres(Rf(d6).uniformPressure, 5)} / ${fig(sinBeta(d6), 4)} = ${nm(M(d6).uniformPressure)}.`,
      `Uniform wear: R_f = ${CASES.P006.outerMm} / 2 = ${rfMm(Rf(d6).uniformWear)}, which is ${metres(Rf(d6).uniformWear, 3)} m. M = ${F2(CASES.P006.mu)} × ${load(CASES.P006.loadN)} × ${metres(Rf(d6).uniformWear, 3)} / ${fig(sinBeta(d6), 4)} = ${nm(M(d6).uniformWear)}.`,
      `ω = 2π × ${CASES.P006.revPerMin}/60 = ${omega(d6, 2)} rad/s: ${torque(M(d6).uniformPressure)} × ${omega(d6, 2)} = ${power(P(d6).uniformPressure)} (uniform pressure) and ${torque(M(d6).uniformWear)} × ${omega(d6, 2)} = ${power(P(d6).uniformWear)} (uniform wear).`,
    ] }],
    explanation: 'A solid cone under uniform wear has the same pressure without limit at its tip as a solid flat face.',
  },
  {
    id: 'F03-P007', kind: 'practice', slip: '',
    prompt: `Suppose the collar of the screw jack in Power screws and screw jack rubs on a ring from ${CASES.P007.innerMm} mm to ${CASES.P007.outerMm} mm radius under the ${load(CASES.P007.loadN)} N load, with μ = ${F2(CASES.P007.mu)}. Find its friction radius and friction torque under each assumption. That lesson gave the friction radius as 20 mm and named no assumption: which assumption gives 20 mm for this ring? How much more torque does uniform pressure give than uniform wear, as a percentage of the uniform-wear torque? Give this percentage to two decimals.`,
    given: [`W = ${load(CASES.P007.loadN)} N`, `rᵢ = ${CASES.P007.innerMm} mm, rₒ = ${CASES.P007.outerMm} mm, μ = ${F2(CASES.P007.mu)}`],
    fields: [
      radiusField('rfuw', 'Friction radius, uniform wear', Rf(d7).uniformWear), torqueField('muw', 'Torque, uniform wear', M(d7).uniformWear),
      radiusField('rfup', 'Friction radius, uniform pressure', Rf(d7).uniformPressure), torqueField('mup', 'Torque, uniform pressure', M(d7).uniformPressure),
      choice('match', '20 mm matches', ['Uniform wear', 'Uniform pressure'], 0), finePercentField('pct', 'Uniform pressure gives more by', valueOf(d7.percentMore)),
    ],
    hints: ['The friction radius under uniform wear is the mean radius.', 'Under uniform pressure use (2/3)(rₒ³ − rᵢ³)/(rₒ² − rᵢ²). Put R_f in metres when you find the torque.'],
    advice: {
      rfuw: wrong('R_f = (rₒ + rᵢ)/2.', [1000 * Rf(d7).uniformPressure, UNIFORM_PRESSURE]),
      muw: wrong('M = μ W R_f.', [M(d7).uniformPressure, UNIFORM_PRESSURE]),
      rfup: wrong('R_f = (2/3)(rₒ³ − rᵢ³)/(rₒ² − rᵢ²).', [1000 * Rf(d7).uniformWear, 'That is the mean radius, the uniform-wear value.']),
      mup: wrong('M = μ W R_f.', [M(d7).uniformWear, UNIFORM_WEAR]),
      match: ['', 'Compare each of your two friction radii for this ring with the 20 mm of the screw jack lesson.'],
      pct: wrong('100 × (difference of the torques) / uniform-wear torque. Keep two decimals.', [ofLarger(d7), 'Divide the difference by the smaller torque, the uniform-wear one.']),
    },
    methods: [{ name: 'Full solution', steps: [
      `μ W = ${F2(CASES.P007.mu)} × ${load(CASES.P007.loadN)} = ${load(CASES.P007.mu * CASES.P007.loadN)} N.`,
      `Uniform wear: R_f = (${CASES.P007.outerMm} + ${CASES.P007.innerMm})/2 = ${rfMm(Rf(d7).uniformWear)}; M = ${load(CASES.P007.mu * CASES.P007.loadN)} × ${metres(Rf(d7).uniformWear, 3)} = ${nm(M(d7).uniformWear)}.`,
      `Uniform pressure: R_f = (2/3)(${CASES.P007.outerMm}³ − ${CASES.P007.innerMm}³)/(${CASES.P007.outerMm}² − ${CASES.P007.innerMm}²) = (2/3) × ${fig(CASES.P007.outerMm ** 3 - CASES.P007.innerMm ** 3, 0)} / ${fig(CASES.P007.outerMm ** 2 - CASES.P007.innerMm ** 2, 0)} = ${rfMm(Rf(d7).uniformPressure)}, which is ${metres(Rf(d7).uniformPressure, 6)} m; M = ${load(CASES.P007.mu * CASES.P007.loadN)} × ${metres(Rf(d7).uniformPressure, 6)} = ${nm(M(d7).uniformPressure)}.`,
      `20 mm matches uniform wear. 100 × (${torque(M(d7).uniformPressure)} − ${torque(M(d7).uniformWear)}) / ${torque(M(d7).uniformWear)} = ${fig(valueOf(d7.percentMore), 2)} % more with uniform pressure.`,
    ] }],
    explanation: `The jack's ${nm(M(d7).uniformWear)} is the uniform-wear torque of this ring. The jack lesson did not need the assumption, because it was given the radius.`,
  },
];

const bothHints = (p: F03Problem): F03Problem => ({ ...p, hint: p.hints!.join(' ') });
export const solved: readonly F03Problem[] = [...worked, ...practice.map(bothHints)];

const question = (p: Omit<F03Problem, 'kind' | 'slip' | 'hint'>): F03Problem => ({ ...p, kind: 'item', slip: '', hint: p.hints!.join(' ') });

const [m12, m32, m44] = d105.map((d) => valueOf(d.percentMore)) as [number, number, number];
const ks = P105_INNER_MM.map((mm) => F2(mm / CASES.P105.outerMm)) as [string, string, string];
const ORDERS = ['12 mm, then 32 mm, then 44 mm', '44 mm, then 32 mm, then 12 mm', '32 mm, then 12 mm, then 44 mm'] as const;
const percentSlip = (d: F03Data, says: string, i: number): Advice => wrong(`Use k = ${P105_INNER_MM[i]}/${CASES.P105.outerMm} in the ratio, then subtract 1 and multiply by 100.`, [ofLarger(d), says]);

export const items: readonly F03Problem[] = [
  question({
    id: 'F03-P101', lo: 'LO1',
    prompt: `A collar carries ${fig(CASES.P101.loadN / 1000, 0)} kN on a ring from ${CASES.P101.innerMm} mm to ${CASES.P101.outerMm} mm radius. Find the pressure if the faces are new (uniform pressure), and the pressures at the inner and outer edges once they have run in (uniform wear).`,
    given: [`W = ${load(CASES.P101.loadN)} N, rᵢ = ${CASES.P101.innerMm} mm, rₒ = ${CASES.P101.outerMm} mm`],
    fields: [pressureField('pup', 'New faces', d101.pressurePa.uniformPressure), pressureField('pin', 'Run in, inner edge', inner(d101)), pressureField('pout', 'Run in, outer edge', outer(d101))],
    hints: ['New faces: load divided by the area of the ring.', 'Run in: p × r = W / (2π (rₒ − rᵢ)). Then divide by each radius. With the radii in mm, p × r is in N/mm and p comes out in MPa.'],
    advice: {
      pup: wrong('p = W / (π (rₒ² − rᵢ²)).', [doubled101.pressurePa.uniformPressure / 1e6, 'That uses twice the radii in the area. The sizes given are radii.']),
      pin: wrong('Divide p × r by the inner radius.', [outer(d101) / 1e6, 'Under uniform wear the pressure is highest at the inner edge, where the face rubs slowest.'],
        [d101.pressurePa.uniformPressure / 1e6, 'Uniform wear does not mean uniform pressure: p × r is what stays the same.']),
      pout: wrong('Divide p × r by the outer radius.', [inner(d101) / 1e6, 'That is the inner edge. The outer edge presses least.'],
        [d101.pressurePa.uniformPressure / 1e6, 'Uniform wear does not mean uniform pressure: p × r is what stays the same.']),
    },
    explanation: `New: ${load(CASES.P101.loadN)} / (π (${CASES.P101.outerMm}² − ${CASES.P101.innerMm}²)) = ${MPa(d101.pressurePa.uniformPressure)}. Run in: p × r = ${load(CASES.P101.loadN)} / (2π × ${CASES.P101.outerMm - CASES.P101.innerMm}) = ${fig(d101.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm, so ${fig(d101.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P101.innerMm} = ${MPa(inner(d101))} at ${CASES.P101.innerMm} mm and ${fig(d101.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P101.outerMm} = ${MPa(outer(d101))} at ${CASES.P101.outerMm} mm.`,
  }),
  question({
    id: 'F03-P102', lo: 'LO1',
    prompt: `A solid flat pivot of ${CASES.P102.outerMm} mm radius carries ${fig(CASES.P102.loadN / 1000, 0)} kN and has run in (uniform wear). What is the pressure at the centre, at ${P102_AT_MM} mm radius and at the edge? How much of the load is carried inside ${P102_AT_MM} mm?`,
    given: [`W = ${load(CASES.P102.loadN)} N, rₒ = ${CASES.P102.outerMm} mm, no hole`],
    fields: [
      choice('centre', 'At the centre', ['No limit', 'Zero', 'The same as at the edge'], 0), pressureField('p10', `At ${P102_AT_MM} mm`, p10),
      pressureField('pedge', 'At the edge', outer(d102)), forceField('load', `Load inside ${P102_AT_MM} mm`, loadInside102),
    ],
    hints: ['p × r = W / (2π rₒ). With radii in mm, p × r is in N/mm and p comes out in MPa.', 'Under uniform wear the load is spread evenly along the radius.'],
    advice: {
      centre: ['', 'p = (p × r)/r. Put smaller and smaller values of r into it, and watch which way p goes.', 'That would be uniform pressure. Here p × r is what stays the same.'],
      p10: wrong('p = W / (2π rₒ r).', [d102.pressurePa.uniformPressure / 1e6, 'That is uniform pressure. A run-in face has uniform wear.'], [(2 * p10) / 1e6, 'Keep the 2 in p × r = W / (2π rₒ).']),
      pedge: wrong(`Divide p × r by ${CASES.P102.outerMm} mm.`, [d102.pressurePa.uniformPressure / 1e6, UNIFORM_PRESSURE]),
      load: wrong(`${P102_AT_MM} mm is one fifth of the radius.`,
        [at102.loadInsideN.uniformPressure, 'That is the share under uniform pressure, which goes with area. Under uniform wear each millimetre of radius carries the same load.'],
        [CASES.P102.loadN, `That is the whole load. Only the inner ${P102_AT_MM} mm of the ${CASES.P102.outerMm} mm radius is asked.`]),
    },
    explanation: `The centre has no limit. p × r = ${load(CASES.P102.loadN)} / (2π × ${CASES.P102.outerMm}) = ${fig(d102.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm, so ${fig(d102.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${P102_AT_MM} = ${MPa(p10)} at ${P102_AT_MM} mm and ${fig(d102.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P102.outerMm} = ${MPa(outer(d102))} at ${CASES.P102.outerMm} mm. Each millimetre of radius carries ${load(CASES.P102.loadN)} / ${CASES.P102.outerMm} = ${load(at102.loadPerRadiusNPerM.uniformWear / 1000)} N, so ${load(loadInside102)} N lies inside ${P102_AT_MM} mm.`,
  }),
  question({
    id: 'F03-P103', lo: 'LO2',
    prompt: `A collar of ${CASES.P103.innerMm} mm inner and ${CASES.P103.outerMm} mm outer radius carries ${fig(CASES.P103.loadN / 1000, 0)} kN; μ = ${F2(CASES.P103.mu)}; ${CASES.P103.revPerMin} rev/min. It has run in. Find the friction torque and the power lost. Then suppose the shaft has three such collars, which share the same ${fig(CASES.P103.loadN / 1000, 0)} kN equally. What is the total friction torque?`,
    given: [`W = ${load(CASES.P103.loadN)} N, rᵢ = ${CASES.P103.innerMm} mm, rₒ = ${CASES.P103.outerMm} mm, μ = ${F2(CASES.P103.mu)}, n = ${CASES.P103.revPerMin} rev/min`, `in the last part, ${CASES.P103.collars} collars`],
    fields: [torqueField('M', 'Friction torque', M(d103).uniformWear), kilowattField('P', 'Power lost', P(d103).uniformWear), torqueField('Mn', 'Total torque with three collars', M(shared103).uniformWear)],
    hints: ['Run in: the friction radius is (rₒ + rᵢ)/2.', `P = M ω, with ω = 2π × ${CASES.P103.revPerMin}/60. For the last part, ask how much load each collar carries.`],
    advice: {
      M: wrong('M = μ W (rₒ + rᵢ)/2.', [M(d103).uniformPressure, 'That is uniform pressure. A run-in collar is uniform wear.'], [M(doubled103).uniformWear, 'The sizes given are radii. Do not double them.']),
      P: wrong('P = M ω, ω = 2π n / 60.', [(M(d103).uniformWear * CASES.P103.revPerMin) / 1000, REVS], [P(d103).uniformPressure / 1000, UNIFORM_PRESSURE], [P(doubled103).uniformWear / 1000, 'The sizes given are radii. Do not double them.']),
      Mn: wrong('Each collar carries one third of the load. Add the three torques.', [CASES.P103.collars * M(d103).uniformWear, `The three collars share the ${fig(CASES.P103.loadN / 1000, 0)} kN. They do not each carry all of it.`], [M(oneOfThree).uniformWear, 'That is one collar. All three turn with the shaft, so add their torques.']),
    },
    explanation: `R_f = (${CASES.P103.outerMm} + ${CASES.P103.innerMm})/2 = ${rfMm(Rf(d103).uniformWear)} = ${metres(Rf(d103).uniformWear, 3)} m. M = ${F2(CASES.P103.mu)} × ${load(CASES.P103.loadN)} × ${metres(Rf(d103).uniformWear, 3)} = ${nm(M(d103).uniformWear)} (uniform wear); ω = ${omega(d103, 2)} rad/s; P = ${torque(M(d103).uniformWear)} × ${omega(d103, 2)} = ${load(P(d103).uniformWear)} W = ${fig(P(d103).uniformWear / 1000, 2)} kW. With three collars each carries ${load(oneOfThree.normalForceN)} N and gives ${nm(M(oneOfThree).uniformWear)}; together ${nm(M(shared103).uniformWear)}, as one collar did.`,
  }),
  question({
    id: 'F03-P104', lo: 'LO2',
    prompt: `A truncated conical pivot has a face from ${CASES.P104.innerMm} mm to ${CASES.P104.outerMm} mm radius at a half-angle of ${CASES.P104.halfAngleDeg}° to the axis. It carries ${fig(CASES.P104.loadN / 1000, 0)} kN; μ = ${F2(CASES.P104.mu)}; ${CASES.P104.revPerMin} rev/min; the faces are new. Find the friction torque and the power lost.`,
    given: [`W = ${load(CASES.P104.loadN)} N, rᵢ = ${CASES.P104.innerMm} mm, rₒ = ${CASES.P104.outerMm} mm, β = ${CASES.P104.halfAngleDeg}°, μ = ${F2(CASES.P104.mu)}, n = ${CASES.P104.revPerMin} rev/min`],
    fields: [torqueField('M', 'Friction torque', M(d104).uniformPressure), powerField('P', 'Power lost', P(d104).uniformPressure)],
    hints: ['New faces: use the uniform-pressure friction radius.', `A cone presses with W / sin β, so divide the torque by sin ${CASES.P104.halfAngleDeg}°.`],
    advice: {
      // The value of both mistakes together (the last but two) comes before the one 0.05 N·m above it: the first matching slip is shown.
      M: wrong('M = μ W R_f / sin β, with R_f for uniform pressure.',
        [M(f104).uniformPressure, 'Check two things: a cone presses harder than the load, so divide by sin β; and new faces mean uniform pressure.'],
        [M(d104).uniformWear, 'Check two things: a cone presses harder than the load, so divide by sin β; and new faces mean uniform pressure.'],
        [M(f104).uniformWear, 'Check two things: new faces mean uniform pressure, and a cone divides by sin β.'],
        [M(f104).uniformPressure * sinBeta(d104), 'Divide by sin β, do not multiply.'],
        [M(cosine104).uniformPressure, 'Use sin β, the angle from the axis, not cos β.']),
      P: wrong(POWER,
        [P(f104).uniformPressure, 'Check two things: new faces mean uniform pressure, and a cone divides the torque by sin β.'],
        [P(d104).uniformWear, 'Check two things: new faces mean uniform pressure, and a cone divides the torque by sin β.'],
        [M(d104).uniformPressure * CASES.P104.revPerMin, REVS]),
    },
    explanation: `R_f = ${rfMm(Rf(d104).uniformPressure)} = ${metres(Rf(d104).uniformPressure, 5)} m; M = ${F2(CASES.P104.mu)} × ${load(CASES.P104.loadN)} × ${metres(Rf(d104).uniformPressure, 5)} / sin ${CASES.P104.halfAngleDeg}° = ${nm(M(d104).uniformPressure)} (uniform pressure); ω = ${omega(d104, 3)} rad/s; P = ${fig(M(d104).uniformPressure, 3)} × ${omega(d104, 3)} = ${power(P(d104).uniformPressure)}.`,
  }),
  question({
    id: 'F03-P105', lo: 'LO3',
    prompt: `Three bearings each carry ${fig(CASES.P105.loadN / 1000, 0)} kN with μ = ${F2(CASES.P105.mu)} and have an outer radius of ${CASES.P105.outerMm} mm. Their inner radii are ${P105_INNER_MM[0]} mm, ${P105_INNER_MM[1]} mm and ${P105_INNER_MM[2]} mm. Without calculating, order them from the largest to the smallest difference between the uniform-pressure and the uniform-wear torques. Then, for each, find how much more torque uniform pressure gives than uniform wear, as a percentage of the uniform-wear torque.`,
    given: [`W = ${load(CASES.P105.loadN)} N, μ = ${F2(CASES.P105.mu)}, rₒ = ${CASES.P105.outerMm} mm; rᵢ = ${P105_INNER_MM.join(', ')} mm`],
    fields: [
      choice('order', 'Largest difference first', ORDERS, 0), percentField('d12', `Inner radius ${P105_INNER_MM[0]} mm`, m12),
      percentField('d32', `Inner radius ${P105_INNER_MM[1]} mm`, m32), percentField('d44', `Inner radius ${P105_INNER_MM[2]} mm`, m44),
    ],
    hints: ['The two assumptions agree when every part of the face is at nearly the same radius.', 'The torque ratio is 4 (1 + k + k²) / (3 (1 + k)²), with k = rᵢ / rₒ.'],
    advice: {
      order: ['', 'Look at how far apart the radii of each face are, from the hole to the outer edge, and ask what that does to the two answers.', 'The three rings differ only in the size of the hole, so the difference follows the hole steadily from one ring to the next.'],
      d12: percentSlip(d105[0], 'Divide the difference by the uniform-wear torque, the smaller one.', 0),
      d32: percentSlip(d105[1], 'Divide by the uniform-wear torque.', 1),
      d44: percentSlip(d105[2], 'Divide by the uniform-wear torque.', 2),
    },
    explanation: `With k = ${ks[0]}, ${ks[1]} and ${ks[2]}, uniform pressure gives ${percent(m12)} %, ${percent(m32)} % and ${percent(m44)} % more torque than uniform wear.`,
  }),
  question({
    id: 'F03-P106', lo: 'LO3',
    prompt: `A collar from ${CASES.P106.innerMm} mm to ${CASES.P106.outerMm} mm radius carries ${fig(CASES.P106.loadN / 1000, 0)} kN with μ = ${fig(CASES.P106.mu, 1)}. It has worn for a long time. Which assumption fits, what is the friction torque, and what would the other assumption give? Where is the pressure highest, and how large is it there?`,
    given: [`W = ${load(CASES.P106.loadN)} N, rᵢ = ${CASES.P106.innerMm} mm, rₒ = ${CASES.P106.outerMm} mm, μ = ${fig(CASES.P106.mu, 1)}`],
    fields: [
      choice('which', 'The assumption that fits', ['Uniform wear', 'Uniform pressure'], 0), torqueField('M', 'Friction torque', M(d106).uniformWear),
      torqueField('Mother', 'With the other assumption', M(d106).uniformPressure),
      choice('where', 'The pressure is highest', ['At the inner edge', 'At the outer edge', 'The same everywhere'], 0), pressureField('pmax', 'Highest pressure', inner(d106)),
    ],
    hints: ['After long wear every part of the face wears at the same rate, so the faces stay touching everywhere.', 'Under uniform wear R_f = (rₒ + rᵢ)/2 and p × r is the same everywhere. For the torque put R_f in metres; for the pressure keep the radii in mm.'],
    advice: {
      which: ['', 'Ask how long use changes the two faces, and which of the two assumptions describes faces in that state.'],
      M: wrong('M = μ W (rₒ + rᵢ)/2.', [M(d106).uniformPressure, 'That is uniform pressure, which fits new faces. A worn face has uniform wear.']),
      Mother: wrong('Use R_f = (2/3)(rₒ³ − rᵢ³)/(rₒ² − rᵢ²).', [M(d106).uniformWear, 'That is uniform wear. Give the uniform-pressure torque here.']),
      where: ['', 'Under uniform wear p × r is the same everywhere. Ask at which radius p must then be largest.', UNIFORM_PRESSURE],
      pmax: wrong('p × r = W / (2π (rₒ − rᵢ)); divide by the inner radius.', [outer(d106) / 1e6, 'That is the outer edge, where the pressure is lowest.'], [d106.pressurePa.uniformPressure / 1e6, 'That is the uniform-pressure value.']),
    },
    explanation: `Uniform wear: R_f = (${CASES.P106.outerMm} + ${CASES.P106.innerMm})/2 = ${fig(1000 * Rf(d106).uniformWear, 0)} mm = ${metres(Rf(d106).uniformWear, 3)} m, so M = ${fig(CASES.P106.mu, 1)} × ${load(CASES.P106.loadN)} × ${metres(Rf(d106).uniformWear, 3)} = ${nm(M(d106).uniformWear)}. The pressure is highest at the inner edge: p × r = ${load(CASES.P106.loadN)} / (2π × ${CASES.P106.outerMm - CASES.P106.innerMm}) = ${fig(d106.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} N/mm, and ${fig(d106.pressureTimesRadiusNPerM.uniformWear / 1000, 3)} / ${CASES.P106.innerMm} = ${MPa(inner(d106))}. Uniform pressure would give ${nm(M(d106).uniformPressure)}, ${percent(valueOf(d106.percentMore))} % more than uniform wear.`,
  }),
];

export const METHODS_INTRO = 'Five methods are taught here. Each result carries the name of its assumption.';
export const METHODS: readonly { readonly name: string; readonly text: string }[] = [
  { name: 'Pressure on the face', text: 'the pressure under each assumption (Worked examples 1 and 2; Practice 1 and 2).' },
  { name: 'A flat face', text: 'friction radius, torque and power (Worked examples 1 and 2; Practice 1, 2 and 4).' },
  { name: 'Several collars', text: 'sharing the load and finding how many are needed (Worked example 1; Practice 1).' },
  { name: 'A conical pivot', text: 'its normal force and torque (Worked example 3; Practice 3).' },
  { name: 'Comparing', text: 'the two assumptions (Worked examples 1 and 2; Practice 2 and 4).' },
];
export const MARKING_NOTE = 'How your answers are marked. A number is right when it is close enough to the value worked out before any rounding: a torque within 0.005 N·m plus 1 % of that value, a power within 0.5 W (0.0005 kW) plus 1 %, a pressure within 0.0005 MPa plus 0.5 %, a force within 0.5 N plus 0.5 %, a length within 0.05 mm plus 0.2 %, and a percentage difference within 0.05 of a point plus 0.5 % of it. Where a percentage is asked to two decimals, it must be within 0.03 of a point. A number of collars must be exact. A choice is marked on its own, apart from the numbers. If your number is wrong but matches a common slip, you get a hint about that slip.';
export const ASSESSMENT_NOTE = 'Two questions for each of the three aims of this lesson. Check your answer, ask for a hint, and try again as often as you like. A number is right when it is close enough to the value worked out before any rounding: a torque within 0.005 N·m plus 1 % of that value, a power within 0.5 W (0.0005 kW) plus 1 %, a pressure within 0.0005 MPa plus 0.5 %, a force within 0.5 N plus 0.5 %, and a percentage difference within 0.05 of a point plus 0.5 % of it. A choice is marked on its own, apart from the numbers. If your number is wrong but matches a common slip, you get a hint about that slip.';
