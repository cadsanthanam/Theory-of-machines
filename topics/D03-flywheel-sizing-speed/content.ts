// D03 worked examples, practice and questions. The wording is the audited lesson manuscript (draft/content.md).
// Every number a learner reads or is marked against is computed from model.ts (and, for stored energies, from D02's model)
// and compared with draft/fixtures.json by tests/content.test.ts.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, RPM, choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Params, D02Query, TorqueCurve } from '../D02-turning-moment-energy/model';
import { d03Query, d03Rim, inertiaFor, largestNetTorque, rimSpeedAtStress } from './model';
import type { D03Query, D03Params, D03Run, RimParams, SpeedStatement } from './model';
import { curveOf, decimalsFor, fig, rpm, sig, solve } from './view';

const TWO_PI = 2 * Math.PI;
/** A torque written as a mean and terms of [waves in one turn, cosine part, sine part]. */
const H = (meanTorqueNm: number, ...terms: (readonly [number, number, number])[]): TorqueCurve =>
  ({ kind: 'harmonic', cycleSpanRad: TWO_PI, meanTorqueNm, harmonics: terms.map(([order, cosNm, sinNm]) => ({ order, cosNm, sinNm })) });
const steady = (curve: TorqueCurve): D02Params => ({ curve, load: { kind: 'mean' } });

/** The torque curves of the problems, each with its load. */
export const ENERGY_OF = {
  first: steady(curveOf('formula')),
  lines: steady(curveOf('lines')),
  varying: { curve: H(1500, [3, 0, 450]), load: { kind: 'curve', curve: H(1500, [1, 0, 180]) } } as D02Params,
  six: steady(H(600, [1, 0, 250], [2, -100, 0])),
  mark: steady(H(800, [1, 200, 0], [2, 0, 300])),
} as const;

const energyRun = (energy: D02Params): D02CurveRun => {
  const r = d02Run(energy);
  if (r.status !== 'valid' || r.data!.kind !== 'curve') throw new Error('D03 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D02CurveRun;
};
const swingOf = (energy: D02Params) => energyRun(energy).fluctuationOfEnergyJ.valueSI!;
const highestOf = (energy: D02Params) => { const m = energyRun(energy).energyMax; if (m.status !== 'valid') throw new Error('D03 content: no highest energy'); return { deg: m.angleRad / DEG, angleRad: m.angleRad, value: m.valueJ }; };
const lowestDegs = (energy: D02Params): number[] => {
  const r = energyRun(energy), min = r.energyMin;
  if (min.status !== 'valid') throw new Error('D03 content: no lowest energy');
  return r.crossingsRad.filter((_, i) => Math.abs(r.energyAtCrossingsJ[i]! - min.valueJ) < 1e-6).map((a) => a / DEG);
};
const highestDegs = (energy: D02Params): number[] => {
  const r = energyRun(energy), max = highestOf(energy);
  return r.crossingsRad.filter((_, i) => Math.abs(r.energyAtCrossingsJ[i]! - max.value) < 1e-6).map((a) => a / DEG);
};
const E = (energy: D02Params, deg: number): number => (d02Query(energyRun(energy), deg * DEG).data as D02Query).storedEnergyJ!.valueSI!;

const mid = (speedRadS: number): SpeedStatement => ({ kind: 'midpoint', speedRadS });
const at = (angleRad: number, speedRadS: number): SpeedStatement => ({ kind: 'at-angle', angleRad, speedRadS });
const problem = (energy: D02Params, inertiaKgM2: number, speed: SpeedStatement): D03Params => ({ energy, inertiaKgM2, speed });
/** The model's run: complete, stopped part way, or a flywheel too light for the middle speed. Throws on anything else. */
function run(p: D03Params): D03Run {
  const r = solve(p);
  if (!r.data) throw new Error('D03 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D03Run;
}
const sized = (energy: D02Params, speedRadS: number, coefficient: number): number => {
  const r = inertiaFor(swingOf(energy), speedRadS, coefficient);
  if (r.status !== 'valid') throw new Error('D03 content: ' + r.diagnostics[0]!.message);
  return r.data!.inertiaKgM2;
};
const valid = (n: { status: string; valueSI: number | null }): number => {
  if (n.status !== 'valid') throw new Error('D03 content: no value');
  return n.valueSI!;
};
const speeds = (p: D03Params) => { const r = run(p); return { high: valid(r.speedMaxRadS), low: valid(r.speedMinRadS), mid: valid(r.speedMidRadS), c: valid(r.coefficientOfFluctuationOfSpeed) }; };
const query = (p: D03Params, angleRad: number) => d03Query(run(p), angleRad).data as D03Query;
const heldAt = (p: D03Params): number => valid(query(p, (p.speed as { angleRad: number }).angleRad).flywheelEnergyJ);
/** The straight-line estimate at the angle of the highest energy. */
export const estimateTop = (p: D03Params): number => valid(query(p, highestOf(p.energy).angleRad).speedLinearisedRadS);
const stallDeg = (p: D03Params): number => run(p).stallAngleRad! / DEG;

export const W300 = 300 * RPM, W240 = 240 * RPM, W200 = 200 * RPM, W150 = 150 * RPM, W450 = 450 * RPM;
const { first, lines, varying, six, mark } = ENERGY_OF;
const sizedFirst = sized(first, W300, 0.02);
const lightInertia = sized(first, W300, 0.4);
const inertia2 = sized(lines, W240, 0.03);
const smallestAtSixty = run(problem(first, 1, at(highestOf(first).angleRad, 60 * RPM))).smallestInertiaKgM2;

/** The case of every problem, as inputs of the model. */
export const CASES = {
  P001: problem(first, sizedFirst, mid(W300)),
  P002: problem(lines, inertia2, mid(W240)),
  P003: problem(first, lightInertia, mid(W300)),
  P004: problem(varying, 6, mid(400 * RPM)),
  P005: problem(first, lightInertia, at(0, W300)),
  P006: problem(six, 3, at(0, W200)),
  P007: problem(first, lightInertia, mid(W300)),
  P008: problem(first, 2, mid(W300)),
  P009: problem(first, 0.8 * smallestAtSixty, at(highestOf(first).angleRad, 60 * RPM)),
  P010: problem(varying, 6, at(highestOf(varying).angleRad, 100 * RPM)),
  P101: problem(varying, 8, mid(W450)),
  P102: problem(lines, sized(lines, 360 * RPM, 0.03), mid(360 * RPM)),
  P103: problem(six, 4, mid(250 * RPM)),
  P104: problem(mark, 20, mid(W300)),
  P105: problem(varying, 2, at(0, 20)),
  P106: problem(first, sizedFirst, mid(W300)),
  P107: problem(lines, 10, at(highestOf(lines).angleRad, 120 * RPM)),
  P108: problem(first, 20, mid(W150)),
  P109: problem(lines, 4, mid(W200)),
} as const satisfies Readonly<Record<string, D03Params>>;
export type CaseId = keyof typeof CASES;

/** The two rims of the extra problems. The first is the sized flywheel at its highest speed. */
export const RIMS = {
  P011: { inertiaKgM2: sizedFirst, meanRadiusM: 0.45, densityKgM3: 7200, widthToThicknessRatio: 2, speedRadS: speeds(CASES.P001).high },
  P012: { inertiaKgM2: 10, meanRadiusM: 0.3, densityKgM3: 7850, widthToThicknessRatio: 2, speedRadS: 500 * RPM },
} as const satisfies Readonly<Record<string, RimParams>>;
export const rimOf = (params: RimParams) => {
  const r = d03Rim(params);
  if (r.status !== 'valid') throw new Error('D03 content: ' + r.diagnostics[0]!.message);
  return r.data!;
};
/** A limit of 6 MPa on the hoop stress, given in the worked rim problem. */
export const STRESS_LIMIT_PA = 6e6;

// ---- Fields and feedback.
/** A number marked within atol + 0.5 % of its size, printed to four significant figures unless told otherwise. */
const field = (id: string, label: string, unit: string, expected: number, atol: number, digits = 4): NumberField =>
  num(id, label, unit, expected, decimalsFor(expected, digits), { abs: atol + 0.005 * Math.abs(expected) });
const radS = (id: string, label: string, expected: number): NumberField => num(id, label, 'rad/s', expected, decimalsFor(expected), { abs: 0.01 });
const revMin = (id: string, label: string, expected: number): NumberField => num(id, label, 'rev/min', expected, decimalsFor(expected), { abs: 0.1 });
const angle = (id: string, label: string, expected: number, tol: number, also: readonly number[] = []): NumberField =>
  num(id, label, '°', expected, decimalsFor(expected), { abs: tol, ...(also.length ? { also: [...also] } : {}) });
const wrong = (otherwise: string, ...slips: (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const solution = (steps: readonly string[]) => [{ name: 'Solution', steps }];
const list = (items: readonly string[]): string => `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const degrees = (values: readonly number[]) => values.map((v) => `${sig(v)}°`);

const INERTIA = 'Flywheel inertia', COEFFICIENT = 'C_s', HIGHEST = 'Highest speed', LOWEST = 'Lowest speed', ONE_TURN = fig(TWO_PI, 6);
const COEFFICIENT_RPM = 'The speed went in as rev/min. Turn it into rad/s.';

export const TITLES: Readonly<Record<string, string>> = {
  'D03-P001': 'Inertia for an allowed change', 'D03-P002': 'A new curve, a tighter machine', 'D03-P003': 'Speeds from a given flywheel',
  'D03-P004': 'A load that changes too', 'D03-P005': 'A speed known at one angle', 'D03-P006': 'Exact and estimate, a new curve',
  'D03-P007': 'Time for one turn', 'D03-P008': 'A medium flywheel', 'D03-P009': 'Will it finish the turn?', 'D03-P010': 'Where does it stop?',
  'D03-P011': 'A cast-iron rim (extra)', 'D03-P012': 'A steel rim (extra)',
  'D03-P101': 'Coefficient from a flywheel', 'D03-P102': 'Inertia for a speed band', 'D03-P106': 'Heavier and slower',
  'D03-P103': 'Highest and lowest speeds', 'D03-P104': 'Mark the fastest point', 'D03-P105': 'Exact and estimate',
  'D03-P109': 'Middle speed and time average', 'D03-P107': 'Will this machine complete the cycle?', 'D03-P108': 'The lightest flywheel that can run',
};

// ---- Numbers of the worked solutions.
const dE = swingOf(first), dEv = swingOf(varying), dEl = swingOf(lines), dEs = swingOf(six);
const s1 = speeds(CASES.P001), s2 = speeds(CASES.P002), s3 = speeds(CASES.P003), s4 = speeds(CASES.P004);
const top = highestDegs(first), bottom = lowestDegs(first), topV = highestDegs(varying), bottomV = lowestDegs(varying);
const eHigh = highestOf(first).value;
const spread1 = s1.c * W300;
const exact5 = speeds(CASES.P005).high, estimate5 = estimateTop(CASES.P005), I5 = CASES.P005.inertiaKgM2;
const exact6 = speeds(CASES.P006).high, estimate6 = estimateTop(CASES.P006), eSix = highestOf(six).value;
const t7 = valid(run(CASES.P007).cycleTimeS), mean7 = valid(run(CASES.P007).timeMeanSpeedRadS), gap7 = (100 * (s3.mid - mean7)) / s3.mid;
const sizedMean = valid(run(CASES.P001).timeMeanSpeedRadS), sizedGap = (100 * (s1.mid - sizedMean)) / s1.mid;
const s8 = speeds(CASES.P008), t8 = valid(run(CASES.P008).cycleTimeS), mean8 = valid(run(CASES.P008).timeMeanSpeedRadS), gap8 = (100 * (s8.mid - mean8)) / s8.mid;
/** The time-average speed as a learner gets it from the time printed in the problem. */
const fromTime = (seconds: number, places: number) => TWO_PI / Number(seconds.toFixed(places));
const given8 = fromTime(t8, 6);
const I9 = CASES.P009.inertiaKgM2, w9 = 60 * RPM, held9 = heldAt(CASES.P009), stall9 = stallDeg(CASES.P009), smallest9 = run(CASES.P009).smallestInertiaKgM2;
const w10 = 100 * RPM, held10 = heldAt(CASES.P010), stall10 = stallDeg(CASES.P010), smallest10 = run(CASES.P010).smallestInertiaKgM2;
const eTopV = highestOf(varying).value, stopE10 = eTopV - held10;
/** Where a straight line through two points of the energy curve puts a given energy. */
const between = (energy: D02Params, a: number, b: number, target: number) => a + ((target - E(energy, a)) / (E(energy, b) - E(energy, a))) * (b - a);
const rim11 = rimOf(RIMS.P011), rim12 = rimOf(RIMS.P012);
const limitSpeed = valid(rimSpeedAtStress(STRESS_LIMIT_PA, RIMS.P011.densityKgM3));

export const worked: readonly GearProblem[] = [
  { id: 'D03-P001', kind: 'worked', figure: 'band-case',
    prompt: `An engine drives a machine with a fluctuation of energy of ${fig(dE, 2)} J. The machine runs at a middle speed of 300 rev/min and the speed must stay within 2 % in total. Find the flywheel inertia, and the lowest and highest speeds in rev/min.`,
    given: [`ΔE = ${fig(dE, 2)} J`, `N_mid = 300 rev/min, so ω_mid = ${fig(W300, 3)} rad/s`, `C_s = 0.02 (2 % in total)`],
    fields: [field('inertia', INERTIA, 'kg·m²', sizedFirst, 0.005), revMin('lowest', LOWEST, rpm(s1.low)), revMin('highest', HIGHEST, rpm(s1.high))],
    methods: solution([
      `The middle speed is ${fig(W300, 4)} rad/s, and its square is ${fig(W300 * W300, 2)} rad²/s².`,
      `The product of that square and C_s = 0.02 is ${fig(W300 * W300 * 0.02, 3)} rad²/s².`,
      `The inertia is I = ${fig(dE, 2)} / ${fig(W300 * W300 * 0.02, 3)} = ${fig(sizedFirst, 2)} kg·m².`,
      `The whole spread of speed is 0.02 × ${fig(W300, 3)} = ${fig(spread1, 4)} rad/s, half above, half below.`,
      `The speed runs from ${fig(s1.low, 3)} to ${fig(s1.high, 3)} rad/s.`,
      `In rev/min that is ${fig(rpm(s1.low), 1)} to ${fig(rpm(s1.high), 1)}.`,
      `Check. ½ × ${fig(sizedFirst, 3)} × (${fig(s1.high, 4)}² − ${fig(s1.low, 4)}²) gives back the swing of ${fig(dE, 1)} J.`,
    ]), slip: '', explanation: '' },
  { id: 'D03-P003', kind: 'worked', figure: 'speeds-light',
    prompt: `An engine and load have a fluctuation of energy of ${fig(dE, 2)} J. The flywheel is only ${fig(lightInertia, 4)} kg·m² and the middle speed 300 rev/min. Find C_s, the highest and lowest speeds in rad/s, and where they happen.`,
    given: [`ΔE = ${fig(dE, 2)} J`, `I = ${fig(lightInertia, 4)} kg·m²`, `ω_mid = ${fig(W300, 3)} rad/s`,
      `Stored energy highest at ${sig(top[0]!)}° and again at ${sig(top[1]!)}°, lowest at ${sig(bottom[0]!)}° and again at ${sig(bottom[1]!)}°`],
    fields: [field('coefficient', COEFFICIENT, '', s3.c, 0.00005), radS('highest', HIGHEST, s3.high), radS('lowest', LOWEST, s3.low),
      angle('angle', 'Angle of the highest speed', top[0]!, 0.1, [top[1]!])],
    methods: solution([
      `The coefficient is C_s = ΔE / (I ω_mid²) = ${fig(dE, 2)} / (${fig(lightInertia, 4)} × ${fig(W300 * W300, 2)}) = ${sig(s3.c)}.`,
      `Half of the spread is ω_mid C_s / 2 = ${fig((s3.high - s3.low) / 2, 3)} rad/s.`,
      `The highest speed is ${fig(W300, 3)} + ${fig((s3.high - s3.low) / 2, 3)} = ${fig(s3.high, 3)} rad/s.`,
      `The lowest speed is ${fig(W300, 3)} − ${fig((s3.high - s3.low) / 2, 3)} = ${fig(s3.low, 3)} rad/s.`,
      `The highest speed is at ${list(degrees(top))}, and the lowest at ${list(degrees(bottom))}.`,
      `Check. ½ × ${fig(lightInertia, 4)} × (${fig(s3.high, 3)}² − ${fig(s3.low, 3)}²) gives back ${fig(dE, 1)} J.`,
    ]), slip: '', explanation: '' },
  { id: 'D03-P005', kind: 'worked', figure: 'estimate-angle',
    prompt: `An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load. With a flywheel of ${fig(I5, 4)} kg·m² it turns at ${fig(W300, 3)} rad/s at 0°, where the stored energy is 0. Find the highest speed exactly and by the straight-line estimate, both in rad/s, and say how far the estimate is out.`,
    given: [`ω_ref = ${fig(W300, 3)} rad/s at θ_ref = 0°`, `I = ${fig(I5, 4)} kg·m²`, `Highest stored energy ${fig(eHigh, 2)} J at ${sig(top[0]!)}°`],
    fields: [radS('exact', 'Highest speed, exact', exact5), radS('estimate', 'Highest speed, estimate', estimate5),
      field('error', 'How far the estimate is above the exact value', '%', (100 * (estimate5 - exact5)) / exact5, 0.005)],
    methods: solution([
      `The square of the speed at 0° is ${fig(W300 * W300, 2)} rad²/s².`,
      `Twice the highest energy divided by I adds 2 × ${fig(eHigh, 2)} / ${fig(I5, 4)} = ${fig((2 * eHigh) / I5, 2)} rad²/s².`,
      `The exact speed is √(${fig(W300 * W300, 2)} + ${fig((2 * eHigh) / I5, 2)}) = √${fig(W300 * W300 + (2 * eHigh) / I5, 2)} = ${fig(exact5, 3)} rad/s.`,
      `The straight-line term is ${fig(eHigh, 2)} / (${fig(I5, 4)} × ${fig(W300, 3)}) = ${fig(estimate5 - W300, 3)} rad/s.`,
      `The estimate is ${fig(W300, 3)} + ${fig(estimate5 - W300, 3)} = ${fig(estimate5, 3)} rad/s.`,
      `The estimate is (${fig(estimate5, 3)} − ${fig(exact5, 3)}) / ${fig(exact5, 3)} = ${sig((100 * (estimate5 - exact5)) / exact5)} % above the exact value.`,
      'Check. The speed at the highest point is above the speed at 0°, because energy has been taken in.',
    ]), slip: '', explanation: '' },
  { id: 'D03-P007', kind: 'worked', figure: 'average',
    prompt: `An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load, with a flywheel of ${fig(lightInertia, 4)} kg·m² at a middle speed of ${fig(W300, 3)} rad/s. Find the time for one turn and the time-average speed in rad/s, and compare it with the middle speed.`,
    given: [`ω_mid = ${fig(W300, 3)} rad/s`, 'The time for a small angle dθ is dθ/ω; a computer adds these up over the turn'],
    fields: [field('time', 'Time for one turn', 's', t7, 0.0005), radS('average', 'Time-average speed', mean7),
      field('gap', 'Gap between the two speeds, as a share of the middle speed', '%', gap7, 0.005, 3),
      choice('larger', 'Which is larger?', ['the time-average speed', 'the middle speed', 'they are equal'], mean7 < s3.mid ? 1 : 0)],
    methods: solution([
      'A small difference between two speeds needs more figures than usual.',
      `Adding dθ/ω round one turn gives a time of ${fig(t7, 7)} s.`,
      `The time-average speed is ${ONE_TURN} / ${fig(t7, 7)} = ${fig(mean7, 4)} rad/s.`,
      `It is below the middle speed by ${fig(s3.mid, 4)} − ${fig(mean7, 4)} = ${fig(s3.mid - mean7, 4)} rad/s.`,
      `As a share of the middle speed that is ${fig(s3.mid - mean7, 4)} / ${fig(s3.mid, 4)} = ${fig(gap7, 3)} %.`,
      `With the sized flywheel of ${fig(sizedFirst, 2)} kg·m² the gap is only ${fig(sizedGap, 4)} %.`,
      `Check. The average lies between the lowest speed ${fig(s3.low, 2)} and the highest ${fig(s3.high, 2)} rad/s.`,
    ]), slip: '', explanation: '' },
  { id: 'D03-P009', kind: 'worked', figure: 'stall-case',
    prompt: `An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load. The machine turns at 60 rev/min at its fastest point, ${sig(top[0]!)}°, with a flywheel of ${fig(I9, 3)} kg·m². Will it complete the turn? How far does the shaft get?`,
    given: [`N_ref = 60 rev/min at ${sig(top[0]!)}°`, `I = ${fig(I9, 3)} kg·m²`, `From ${sig(top[0]!)}° the stored energy falls by ${fig(dE, 2)} J before it rises`,
      `E(θ) = 200 (1 − cos 2θ) − 37.5 sin 4θ J, with E(${sig(top[0]!)}°) = ${fig(eHigh, 2)} J, E(160°) = ${fig(E(first, 160), 2)} J and E(165°) = ${fig(E(first, 165), 2)} J`],
    fields: [choice('completes', 'Does it complete the turn?', ['yes', 'no'], held9 < dE ? 1 : 0),
      field('held', `Energy the flywheel holds at ${sig(top[0]!)}°`, 'J', held9, 0.5),
      angle('stall', `Furthest crank angle the shaft reaches, counting on from ${sig(top[0]!)}°`, stall9, 0.5),
      field('smallest', 'Inertia the flywheel must exceed', 'kg·m²', smallest9, 0.005)],
    methods: solution([
      `The speed at the fastest point is ${fig(w9, 5)} rad/s, and its square is ${fig(w9 * w9, 3)} rad²/s².`,
      `The flywheel holds ½ × ${fig(I9, 3)} × ${fig(w9 * w9, 3)} = ${fig(held9, 1)} J.`,
      `The turn takes ${fig(dE, 2)} J out from this point before giving any back.`,
      'The flywheel holds less, so the machine cannot finish the turn.',
      `The speed reaches zero where E = ${fig(eHigh, 2)} − ${fig(held9, 2)} = ${fig(eHigh - held9, 2)} J.`,
      `A straight line between E = ${fig(E(first, 160), 2)} J at 160° and ${fig(E(first, 165), 2)} J at 165° puts that at ${fig(between(first, 160, 165, eHigh - held9), 1)}°.`,
      `The formula gives E = ${fig(E(first, 162.2), 2)} J at 162.2° and ${fig(E(first, 162.3), 2)} J at 162.3°. The finer value is ${fig(stall9, 1)}°.`,
      `To finish, the flywheel must be more than 2 × ${fig(dE, 2)} / ${fig(w9 * w9, 3)} = ${fig(smallest9, 2)} kg·m².`,
      'Check. This limit equals the flywheel that keeps this machine within 2 % in total at 300 rev/min only because of the two speeds chosen. It is not a rule.',
    ]), slip: '', explanation: '' },
  { id: 'D03-P011', kind: 'worked', figure: 'rim-case',
    prompt: `Put a flywheel of ${fig(sizedFirst, 3)} kg·m² in a cast-iron rim of density 7200 kg/m³ and mean radius 0.45 m, its width twice its thickness. Find the mass, the thickness, the width, the rim speed and the hoop stress at the highest speed, ${fig(RIMS.P011.speedRadS, 3)} rad/s.`,
    given: [`I = ${fig(sizedFirst, 3)} kg·m²`, 'R = 0.45 m, ρ = 7200 kg/m³', 'Width = 2 × thickness', `ω_max = ${fig(RIMS.P011.speedRadS, 3)} rad/s`],
    fields: [field('mass', 'Rim mass', 'kg', rim11.massKg, 0.005), field('thickness', 'Thickness', 'mm', 1000 * rim11.thicknessM, 0.05),
      field('width', 'Width', 'mm', 1000 * rim11.widthM, 0.05), field('rimspeed', 'Rim speed', 'm/s', rim11.rimSpeedMS, 0.005), field('stress', 'Hoop stress', 'MPa', rim11.hoopStressPa / 1e6, 0.005)],
    methods: solution([
      `The mass is I / R² = ${fig(rim11.massKg, 2)} kg.`,
      `The rim is a ring of length 2π × 0.45 = ${fig(TWO_PI * RIMS.P011.meanRadiusM, 4)} m.`,
      `The section is mass divided by density and length: ${fig(rim11.massKg, 2)} / (7200 × ${fig(TWO_PI * RIMS.P011.meanRadiusM, 4)}) m², which is ${fig(1e6 * rim11.sectionM2, 0)} mm².`,
      `With width twice thickness, the thickness is √(${fig(1e6 * rim11.sectionM2, 0)} / 2) = ${fig(1000 * rim11.thicknessM, 2)} mm and the width ${fig(1000 * rim11.widthM, 1)} mm.`,
      `The rim speed is 0.45 × ${fig(RIMS.P011.speedRadS, 3)} = ${fig(rim11.rimSpeedMS, 3)} m/s.`,
      `The hoop stress is 7200 × ${fig(rim11.rimSpeedMS, 3)}² Pa = ${fig(rim11.hoopStressPa / 1e6, 3)} MPa.`,
      `Check. As an example limit, ${fig(STRESS_LIMIT_PA / 1e6, 0)} MPa would allow a rim speed of ${fig(limitSpeed, 2)} m/s, so this rim is well inside it. Real limits depend on the material and the design.`,
    ]), slip: '', explanation: '' },
];

export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D03-P002': ['Turn 240 rev/min into rad/s.', '"3 % in total" is the whole band, so C_s = 0.03.', 'The band is 1.5 % below and 1.5 % above the middle speed.'],
  'D03-P004': ['The angles come from the energy curve.', 'Find C_s first, with the speed in rad/s.', 'Put half of the spread on each side of the middle speed.'],
  'D03-P006': ['E is 0 at 0°, so the reference energy is 0.', 'Square the speed, add 2E/I, then take the square root.', 'For the estimate add E/(I ω_ref) to ω_ref.'],
  'D03-P008': ['Find C_s and the band first.', 'The time-average speed is the angle of one turn divided by the time.', `One turn is ${ONE_TURN} rad.`],
  'D03-P010': ['Find the energy the flywheel holds, ½ I ω².', 'The speed reaches zero where the stored energy has fallen by that much.', 'Try angles between 90° and 100° in the energy formula.'],
  'D03-P012': ['The mass is I / R².', 'The section is the mass divided by ρ × 2πR.', 'The rim speed is R ω, with ω in rad/s.'],
  'D03-P101': ['Turn the speed into rad/s.', 'Rearrange ΔE = I ω² C_s.', 'Divide the swing by I times the square of the speed.'],
  'D03-P102': ['Find the whole spread first.', 'Above and below together make C_s.', 'Use I = ΔE / (ω² C_s).'],
  'D03-P106': ['Ask where the swing of energy comes from.', 'Write C_s = ΔE / (I ω_mid²).', 'The speed enters squared.'],
  'D03-P103': ['Find C_s first.', 'Put half of the spread on each side.', 'The fastest point is where the stored energy is highest.'],
  'D03-P104': ['Look at the energy curve, not the torque.', 'The speed is highest where the energy is highest.', 'The energy turns from rising to falling where the torque comes back down to the load.'],
  'D03-P105': ['E is 0 at 0°.', 'Square the speed, add 2E/I, then take the root.', 'The estimate adds E/(I ω_ref).'],
  'D03-P109': ['Turn the middle speed into rad/s.', 'The time-average speed is the angle of one turn divided by the time.', 'Keep at least five figures in the two speeds before you take the gap.'],
  'D03-P107': ['Find the energy the flywheel holds.', 'From the fastest point the energy falls by the whole swing.', 'Compare the two.'],
  'D03-P108': ['The limit is where the lowest speed reaches zero.', 'That happens when C_s = 2.', 'Put C_s = 2 into I = ΔE / (ω² C_s).'],
};
const hintOf = (id: string) => HINTS[id]!.map((x, i) => `${i + 1}. ${x}`).join(' ');

// ---- Slips: each value is what the model gives for the slip it names.
const halfSpread = (p: D03Params, coefficient: number) => speeds({ ...p, inertiaKgM2: sized(p.energy, valid(run(p).speedMidRadS), coefficient) });
const slip2 = halfSpread(CASES.P002, 0.06);
/** Halving the flywheel doubles the spread: the speeds of a learner who adds the whole spread to each side. */
const doubled = (p: D03Params) => speeds({ ...p, inertiaKgM2: p.inertiaKgM2 / 2 });
const slip4 = doubled(CASES.P004), slip8 = doubled(CASES.P008), slip103 = doubled(CASES.P103);
const whereV = choice('where', 'Where the shaft is fastest', [`at ${list(degrees(bottomV))}`, `at ${list(degrees(topV))}`, 'at 0°'], 1);

/** Two slips give answers closer together than the tolerance of the field, so they share one reply. */
const SMALL_P002 = 'That is far too small. Check that the speed is in rad/s, not rev/min, and that 3 % went in as 0.03.';

export const practice: readonly GearProblem[] = [
  { id: 'D03-P002', kind: 'practice',
    prompt: `A torque curve made of straight lines gives a fluctuation of energy of ${fig(dEl, 1)} J. The machine runs at 240 rev/min and the speed must stay within 3 % in total. Find the inertia, and the lowest and highest speeds in rev/min.`,
    given: [`ΔE = ${fig(dEl, 1)} J`, 'N_mid = 240 rev/min', '3 % in total'],
    fields: [field('inertia', INERTIA, 'kg·m²', inertia2, 0.005), revMin('lowest', LOWEST, rpm(s2.low)), revMin('highest', HIGHEST, rpm(s2.high))],
    hint: hintOf('D03-P002'), slip: '',
    advice: {
      inertia: wrong('Use I = ΔE / (ω² C_s), with ω in rad/s and C_s = 0.03.',
        [sized(lines, 240, 0.03), SMALL_P002], [sized(lines, W240, 0.015), 'That uses 1.5 % as the whole spread. The spread is 3 %.'], [inertia2 / 100, SMALL_P002]),
      lowest: wrong('The lowest speed is the middle speed less half the spread.', [rpm(slip2.low), '3 % in total is 1.5 % on each side, not 3 %.']),
      highest: wrong('The highest speed is the middle speed plus half the spread.', [rpm(slip2.high), '3 % in total is 1.5 % on each side, not 3 %.']),
    },
    methods: solution([
      `The middle speed is ${fig(W240, 4)} rad/s, and its square is ${fig(W240 * W240, 2)} rad²/s².`,
      `The product of that square and 0.03 is ${fig(W240 * W240 * 0.03, 3)} rad²/s².`,
      `The inertia is ${fig(dEl, 1)} / ${fig(W240 * W240 * 0.03, 3)} = ${fig(inertia2, 2)} kg·m².`,
      `Half the spread is 1.5 % of 240 rev/min, so the speed runs from ${fig(rpm(s2.low), 1)} to ${fig(rpm(s2.high), 1)} rev/min.`,
    ]), explanation: 'A bigger swing and a slower shaft both ask for a much heavier flywheel.' },
  { id: 'D03-P004', kind: 'practice',
    prompt: `An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes 1500 + 180 sin θ N·m. The stored energy is highest at ${sig(topV[0]!)}° and again at ${sig(topV[1]!)}°, and lowest at ${sig(bottomV[0]!)}° and again at ${sig(bottomV[1]!)}°. The fluctuation of energy is ${fig(dEv, 2)} J. The flywheel is 6 kg·m² and the middle speed 400 rev/min. Find C_s, and the highest and lowest speeds in rad/s.`,
    given: [`ΔE = ${fig(dEv, 2)} J`, 'I = 6 kg·m²', 'N_mid = 400 rev/min'],
    fields: [field('coefficient', COEFFICIENT, '', s4.c, 0.00005), radS('highest', HIGHEST, s4.high), radS('lowest', LOWEST, s4.low), whereV],
    hint: hintOf('D03-P004'), slip: '',
    advice: {
      coefficient: wrong('Use C_s = ΔE / (I ω²), with ω in rad/s.', [speeds({ ...CASES.P004, speed: mid(400) }).c, COEFFICIENT_RPM]),
      highest: wrong('Add half of ω C_s to the middle speed.', [slip4.high, 'You added the whole spread. Add half of it.']),
      lowest: wrong('Take half of ω C_s from the middle speed.', [slip4.low, 'You took the whole spread. Take half of it.']),
      where: ['That is where the energy, and so the speed, is lowest.', '', 'The start of the cycle is not special. Look for the highest energy.'],
    },
    methods: solution([
      `The middle speed is ${fig(s4.mid, 3)} rad/s, and I ω² is ${fig(6 * s4.mid * s4.mid, 0)} J.`,
      `The coefficient is ${fig(dEv, 2)} / ${fig(6 * s4.mid * s4.mid, 0)} = ${sig(s4.c)}.`,
      `Half of the spread is ${fig(s4.mid, 3)} × ${sig(s4.c)} / 2 = ${fig((s4.high - s4.low) / 2, 4)} rad/s.`,
      `The highest speed is ${fig(s4.mid, 3)} + ${fig((s4.high - s4.low) / 2, 4)} = ${fig(s4.high, 3)} rad/s, at ${list(degrees(topV))}.`,
      `The lowest speed is ${fig(s4.mid, 3)} − ${fig((s4.high - s4.low) / 2, 4)} = ${fig(s4.low, 3)} rad/s, at ${list(degrees(bottomV))}.`,
    ]), explanation: 'A heavy flywheel at a high speed makes the change of speed small.' },
  { id: 'D03-P006', kind: 'practice',
    prompt: `An engine gives T = 600 + 250 sin θ − 100 cos 2θ N·m against a steady load equal to its mean. It turns at 200 rev/min at 0°, with a flywheel of 3 kg·m². The highest stored energy is ${fig(eSix, 2)} J. Find the highest speed exactly and by the estimate, both in rad/s, and the error of the estimate.`,
    given: ['ω_ref = 200 rev/min at 0°, where E = 0', 'I = 3 kg·m²', `E_max = ${fig(eSix, 2)} J`],
    fields: [radS('exact', 'Highest speed, exact', exact6), radS('estimate', 'Highest speed, estimate', estimate6),
      field('error', 'How far the estimate is above the exact value', '%', (100 * (estimate6 - exact6)) / exact6, 0.005)],
    hint: hintOf('D03-P006'), slip: '',
    advice: {
      exact: wrong('ω = √(ω_ref² + 2 E / I), in rad/s.', [exact6 * exact6, 'You stopped before the square root.'],
        [speeds({ ...CASES.P006, inertiaKgM2: 2 * CASES.P006.inertiaKgM2 }).high, 'The 2 is missing: it is 2 E / I.'], [estimate6, 'That is the straight-line estimate, not the exact speed.']),
      estimate: wrong('Add E/(I ω_ref) to the speed at 0°.'),
      error: wrong('Take the estimate less the exact value, and divide by the exact value.', [(100 * (estimate6 - exact6)) / estimate6, 'You divided by the estimate. Divide by the exact value.']),
    },
    methods: solution([
      `The speed at 0° is ${fig(W200, 3)} rad/s, and its square is ${fig(W200 * W200, 2)} rad²/s².`,
      `Twice the highest energy divided by I adds 2 × ${fig(eSix, 2)} / 3 = ${fig((2 * eSix) / 3, 2)} rad²/s².`,
      `The exact speed is √(${fig(W200 * W200, 2)} + ${fig((2 * eSix) / 3, 2)}) = √${fig(W200 * W200 + (2 * eSix) / 3, 2)} = ${fig(exact6, 3)} rad/s.`,
      `The straight-line term is ${fig(eSix, 2)} / (3 × ${fig(W200, 3)}) = ${fig(estimate6 - W200, 4)} rad/s, so the estimate is ${fig(estimate6, 3)} rad/s.`,
      `The estimate is (${fig(estimate6, 3)} − ${fig(exact6, 3)}) / ${fig(exact6, 3)} = ${sig((100 * (estimate6 - exact6)) / exact6)} % above the exact value.`,
    ]), explanation: 'The lowest speed hardly differs, because the energy is close to zero there.' },
  { id: 'D03-P008', kind: 'practice',
    prompt: `An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load, with a flywheel of 2 kg·m² at a middle speed of 300 rev/min. One turn takes ${fig(t8, 6)} s. Find C_s, the lowest and highest speeds in rad/s, the time-average speed, and the gap between it and the middle speed. Keep at least five figures in the two speeds before you take the gap.`,
    given: [`ΔE = ${fig(dE, 2)} J`, 'I = 2 kg·m²', 'N_mid = 300 rev/min', `Time for one turn: ${fig(t8, 6)} s`],
    fields: [field('coefficient', COEFFICIENT, '', s8.c, 0.00005), radS('lowest', LOWEST, s8.low), radS('highest', HIGHEST, s8.high), radS('average', 'Time-average speed', mean8),
      field('gap', 'Gap between the two speeds, as a share of the middle speed', '%', gap8, 0.005, 3),
      choice('larger', 'Which is larger?', ['the time-average speed', 'the middle speed', 'they are equal'], mean8 < s8.mid ? 1 : 0)],
    hint: hintOf('D03-P008'), slip: '',
    advice: {
      coefficient: wrong('Use C_s = ΔE / (I ω²), with ω in rad/s.', [speeds({ ...CASES.P008, speed: mid(300) }).c, COEFFICIENT_RPM]),
      lowest: wrong('Take half of ω C_s from the middle speed.', [slip8.low, 'You took the whole spread. Take half of it.']),
      highest: wrong('Add half of ω C_s to the middle speed.', [slip8.high, 'You added the whole spread. Add half of it.']),
      average: wrong(`Divide ${ONE_TURN} rad by the time for one turn.`, [s8.mid, 'That is the middle speed. The time average comes from the time.'],
        [360 / t8, `You divided 360 degrees. Use radians: one turn is ${ONE_TURN} rad.`]),
      gap: wrong('Take the average from the middle speed and divide by the middle speed.'),
      larger: ['Compare your two speeds. The shaft spends longer where it is slow.', '', 'Compare your two speeds. The shaft spends longer where it is slow.'],
    },
    methods: solution([
      `The coefficient is ${fig(dE, 2)} / (2 × ${fig(W300 * W300, 2)}) = ${fig(s8.c, 5)}.`,
      `Half of the spread is ${fig(W300, 3)} × ${fig(s8.c, 5)} / 2 = ${fig((s8.high - s8.low) / 2, 3)} rad/s.`,
      `The speed runs from ${fig(s8.low, 3)} to ${fig(s8.high, 3)} rad/s.`,
      `The time-average speed is ${ONE_TURN} / ${fig(t8, 6)} = ${fig(given8, 4)} rad/s.`,
      `The gap is ${fig(s8.mid, 4)} − ${fig(given8, 4)} = ${fig(s8.mid - given8, 4)} rad/s, and ${fig(s8.mid - given8, 4)} / ${fig(s8.mid, 4)} = ${fig((100 * (s8.mid - given8)) / s8.mid, 3)} %. The time average is below.`,
    ]), explanation: 'The change of speed here is larger than with a heavy flywheel, so the two speeds differ more.' },
  { id: 'D03-P010', kind: 'practice',
    prompt: `An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes 1500 + 180 sin θ N·m. It turns at 100 rev/min at its fastest point, ${sig(topV[0]!)}°, with a flywheel of 6 kg·m². Find where it stops, and the inertia the flywheel must exceed to complete the turn.`,
    given: [`N_ref = 100 rev/min at ${sig(topV[0]!)}°`, 'I = 6 kg·m²', `E(θ) = 150 (1 − cos 3θ) − 180 (1 − cos θ) J, with E_max = ${fig(eTopV, 2)} J and fluctuation ${fig(dEv, 2)} J`],
    fields: [angle('stall', 'Angle where it stops', stall10, 0.5), field('smallest', 'Inertia the flywheel must exceed', 'kg·m²', smallest10, 0.005)],
    hint: hintOf('D03-P010'), slip: '',
    advice: {
      stall: wrong(`Find where E has fallen from ${fig(eTopV, 2)} J by the energy the flywheel holds.`, [bottomV[0]!, 'That is where the energy is lowest. The flywheel runs out before it gets there.']),
      smallest: wrong('The flywheel must hold the whole fall: I = 2 × ΔE / ω².', [smallest10 / 2, 'The 2 is missing: ½ I ω² must equal the fall.'],
        [run({ ...CASES.P010, speed: at(highestOf(varying).angleRad, 100) }).smallestInertiaKgM2, COEFFICIENT_RPM]),
    },
    methods: solution([
      `The speed is ${fig(w10, 3)} rad/s, so the flywheel holds ½ × 6 × ${fig(w10 * w10, 3)} = ${fig(held10, 2)} J.`,
      `The stored energy stops it where E = ${fig(eTopV, 2)} − ${fig(held10, 2)} = ${fig(stopE10, 2)} J.`,
      `At 97° E is ${fig(E(varying, 97), 2)} J and at 100° it is ${fig(E(varying, 100), 2)} J.`,
      `A straight line between these gives ${fig(between(varying, 97, 100, stopE10), 2)}°.`,
      `The formula gives E = ${fig(E(varying, Number(stall10.toFixed(2))), 2)} J at ${fig(stall10, 2)}°, so the machine stops at ${fig(stall10, 2)}°.`,
      `The inertia must exceed 2 × ${fig(dEv, 2)} / ${fig(w10 * w10, 3)} = ${fig(smallest10, 3)} kg·m².`,
    ]), explanation: 'The stall comes long before the point of lowest energy.' },
  { id: 'D03-P012', kind: 'practice',
    prompt: 'A flywheel of 10 kg·m² is a steel rim of density 7850 kg/m³ and mean radius 0.3 m, its width twice its thickness, turning at 500 rev/min. Find the mass, the thickness, the width, the rim speed and the hoop stress.',
    given: ['I = 10 kg·m², R = 0.3 m, ρ = 7850 kg/m³', 'Width = 2 × thickness', 'N = 500 rev/min'],
    fields: [field('mass', 'Rim mass', 'kg', rim12.massKg, 0.005), field('thickness', 'Thickness', 'mm', 1000 * rim12.thicknessM, 0.05),
      field('width', 'Width', 'mm', 1000 * rim12.widthM, 0.05), field('rimspeed', 'Rim speed', 'm/s', rim12.rimSpeedMS, 0.005), field('stress', 'Hoop stress', 'MPa', rim12.hoopStressPa / 1e6, 0.005)],
    hint: hintOf('D03-P012'), slip: '',
    advice: {
      mass: wrong('Use m = I / R².', [rim12.massKg * RIMS.P012.meanRadiusM, 'You divided by R once. Divide by R².']),
      thickness: wrong('The section is thickness × width, and the width is twice the thickness.'),
      width: wrong('The width is twice the thickness.'),
      rimspeed: wrong('Use v = R ω, with ω in rad/s.', [rimOf({ ...RIMS.P012, speedRadS: 500 }).rimSpeedMS, COEFFICIENT_RPM]),
      stress: wrong('Use σ = ρ v², then turn Pa into MPa.', [rimOf({ ...RIMS.P012, speedRadS: 500 }).hoopStressPa / 1e6, 'The rim speed used rev/min. Use rad/s.']),
    },
    methods: solution([
      `The mass is 10 / 0.3² = ${fig(rim12.massKg, 2)} kg.`,
      `The rim length is 2π × 0.3 = ${fig(TWO_PI * RIMS.P012.meanRadiusM, 3)} m, so the section is ${fig(1e6 * rim12.sectionM2, 0)} mm².`,
      `The thickness is ${fig(1000 * rim12.thicknessM, 2)} mm and the width ${fig(1000 * rim12.widthM, 1)} mm.`,
      `The speed is ${fig(RIMS.P012.speedRadS, 3)} rad/s, so the rim speed is 0.3 × ${fig(RIMS.P012.speedRadS, 3)} = ${fig(rim12.rimSpeedMS, 3)} m/s.`,
      `The hoop stress is 7850 × ${fig(rim12.rimSpeedMS, 3)}² Pa = ${fig(rim12.hoopStressPa / 1e6, 3)} MPa.`,
    ]), explanation: 'The stress depends on the rim speed and the material, not on how thick the rim is.' },
];

// ---- The questions.
const c101 = speeds(CASES.P101).c, s103 = speeds(CASES.P103);
const I102 = CASES.P102.inertiaKgM2;
const before = speeds(CASES.P106).c, after = speeds({ ...CASES.P106, inertiaKgM2: 3 * sizedFirst, speed: mid(W300 / 2) }).c, ratio = after / before;
const FACTORS = [1 / 3, 2 / 3, 4 / 3, 3 / 4] as const;
const FACTOR_TEXT = ['it becomes 1/3 as large', 'it becomes 2/3 as large', 'it becomes 4/3 as large', 'it becomes 3/4 as large'];
const top104 = highestDegs(mark), low104 = lowestDegs(mark);
const torquePeak104 = (largestNetTorque(energyRun(mark)).data as { angleRad: number }).angleRad / DEG;
const max104 = highestOf(mark);
const exact105 = speeds(CASES.P105).high, estimate105 = estimateTop(CASES.P105), e105 = highestOf(varying).value;
const t109 = valid(run(CASES.P109).cycleTimeS), s109 = speeds(CASES.P109);
// The question gives the time of one turn, so its answers come from that printed time.
const mean109 = fromTime(t109, 5), gap109 = (100 * (s109.mid - mean109)) / s109.mid;
const exactMean109 = valid(run(CASES.P109).timeMeanSpeedRadS);
const w107 = 120 * RPM, held107 = heldAt(CASES.P107), smallest107 = run(CASES.P107).smallestInertiaKgM2, fastest107 = highestOf(lines).deg;
const limit108 = run(CASES.P108).smallestInertiaKgM2;

export const items: readonly GearProblem[] = [
  { id: 'D03-P101', kind: 'item', lo: 'LO1',
    prompt: `A fluctuation of energy of ${fig(dEv, 2)} J, a flywheel of 8 kg·m² and a middle speed of 450 rev/min. Find the coefficient of fluctuation of speed.`,
    given: [`ΔE = ${fig(dEv, 2)} J`, 'I = 8 kg·m²', 'N_mid = 450 rev/min'],
    fields: [field('coefficient', COEFFICIENT, '', c101, 0.00005)],
    hint: hintOf('D03-P101'), slip: '',
    advice: { coefficient: wrong('C_s = ΔE / (I ω²), with ω in rad/s.', [speeds({ ...CASES.P101, speed: mid(450) }).c, 'The speed must be in rad/s, not rev/min.']) },
    methods: solution([
      `The speed is ${fig(W450, 3)} rad/s.`,
      `I ω² = 8 × ${fig(W450 * W450, 2)} = ${fig(8 * W450 * W450, 0)} J.`,
      `C_s = ${fig(dEv, 2)} / ${fig(8 * W450 * W450, 0)} = ${sig(c101)}.`,
    ]), explanation: 'The spread here is under 3 % of the middle speed.' },
  { id: 'D03-P102', kind: 'item', lo: 'LO1',
    prompt: `A fluctuation of energy of ${fig(dEl, 1)} J. The speed must stay within 1.5 % above and below 360 rev/min. Find the inertia.`,
    given: [`ΔE = ${fig(dEl, 1)} J`, '1.5 % above and below', 'N_mid = 360 rev/min'],
    fields: [field('inertia', INERTIA, 'kg·m²', I102, 0.005)],
    hint: hintOf('D03-P102'), slip: '',
    advice: { inertia: wrong('Use C_s as the whole spread and ω in rad/s.', [sized(lines, 360 * RPM, 0.015), '1.5 % above and below is 3 % in total.']) },
    methods: solution([
      'The whole spread is twice 1.5 %, so C_s = 0.03.',
      `The speed is ${fig(360 * RPM, 4)} rad/s, and ω² C_s = ${fig((360 * RPM) ** 2, 2)} × 0.03 = ${fig((360 * RPM) ** 2 * 0.03, 3)} rad²/s².`,
      `I = ${fig(dEl, 1)} / ${fig((360 * RPM) ** 2 * 0.03, 3)} = ${fig(I102, 2)} kg·m².`,
    ]), explanation: 'Reading the words as the whole spread doubles the flywheel.' },
  { id: 'D03-P106', kind: 'item', lo: 'LO1',
    prompt: 'A machine’s flywheel is replaced by one with three times the moment of inertia, and the middle speed is halved. The engine and the load stay the same. By what factor does C_s change?',
    given: ['Same torque curve and same load', 'Three times the inertia', 'Half the middle speed'],
    fields: [choice('factor', 'What happens to C_s', FACTOR_TEXT, FACTORS.findIndex((f) => Math.abs(f - ratio) < 1e-9))],
    hint: hintOf('D03-P106'), slip: '',
    advice: { factor: ['That counts the heavier flywheel and leaves out the slower speed.', 'The speed enters squared. Half the speed gives a quarter.', '', 'That is the factor turned upside down. C_s is the swing divided by I ω_mid².'] },
    methods: solution([
      'The swing of energy comes from the torque curve and the load, so it stays.',
      'The product I ω_mid² becomes 3 × (1/2)² = 3/4 of what it was.',
      'Since C_s = ΔE / (I ω_mid²), C_s becomes 4/3 as large.',
    ]), explanation: 'A heavier flywheel does not make up for a slower shaft so easily, because the speed enters squared.' },
  { id: 'D03-P103', kind: 'item', lo: 'LO2',
    prompt: `A fluctuation of energy of ${fig(dEs, 2)} J, a flywheel of 4 kg·m² and a middle speed of 250 rev/min. The stored energy is highest at ${sig(highestOf(six).deg)}° and lowest at ${sig(lowestDegs(six)[0]!)}°. Find the highest and lowest speeds in rad/s, and say where the shaft is fastest.`,
    given: [`ΔE = ${fig(dEs, 2)} J, I = 4 kg·m²`, 'N_mid = 250 rev/min', `Energy highest at ${sig(highestOf(six).deg)}°, lowest at ${sig(lowestDegs(six)[0]!)}°`],
    fields: [radS('highest', HIGHEST, s103.high), radS('lowest', LOWEST, s103.low),
      choice('where', 'Where the shaft is fastest', [`at ${sig(lowestDegs(six)[0]!)}°`, `at ${sig(highestOf(six).deg)}°`], 1)],
    hint: hintOf('D03-P103'), slip: '',
    advice: {
      highest: wrong('Add half of ω C_s to the middle speed.', [s103.low, 'The two speeds are swapped.'], [slip103.high, 'You added the whole spread. Add half of it.']),
      lowest: wrong('Take half of ω C_s from the middle speed.', [s103.high, 'The two speeds are swapped.'], [slip103.low, 'You took the whole spread. Take half of it.']),
      where: ['The energy is lowest there, so the shaft is slowest.', ''],
    },
    methods: solution([
      `The speed is ${fig(s103.mid, 3)} rad/s, and I ω² = ${fig(4 * s103.mid * s103.mid, 1)} J.`,
      `Half of the spread is ${fig(s103.mid, 3)} × (${fig(dEs, 2)} / ${fig(4 * s103.mid * s103.mid, 1)}) / 2 = ${fig((s103.high - s103.low) / 2, 3)} rad/s.`,
      `The highest speed is ${fig(s103.high, 3)} rad/s, at ${sig(highestOf(six).deg)}°.`,
      `The lowest speed is ${fig(s103.low, 3)} rad/s, at ${sig(lowestDegs(six)[0]!)}°.`,
    ]), explanation: 'The angles come from the energy curve alone; the flywheel does not move them.' },
  { id: 'D03-P104', kind: 'item', lo: 'LO2', figure: 'mark',
    prompt: 'The energy curve of T = 800 + 300 sin 2θ + 200 cos θ N·m against a steady load equal to the mean is drawn. Mark where the shaft is fastest.',
    given: ['The energy curve over one turn, E(θ) = 150 (1 − cos 2θ) + 200 sin θ J'],
    fields: [angle('angle', 'Angle of the fastest point', top104[0]!, 1)],
    hint: hintOf('D03-P104'), slip: '',
    advice: {
      angle: wrong('Find the highest point of the energy curve.', [torquePeak104, 'That is where the torque is greatest. There the energy is still rising. Follow it to its highest point.'],
        [low104[0]!, 'That is a lowest point, where the shaft is slowest.'], [low104[1]!, 'That is a lowest point, where the shaft is slowest.']),
    },
    methods: solution([
      `The stored energy is highest, ${fig(max104.value, 1)} J, at ${fig(top104[0]!, 0)}°.`,
      `So the shaft is fastest at ${fig(top104[0]!, 0)}°.`,
      `It is slowest at ${sig(low104[0]!)}° and again at ${sig(low104[1]!)}°, where the stored energy is lowest.`,
    ]), explanation: `The greatest torque, at ${sig(torquePeak104)}°, comes well before the fastest point.` },
  { id: 'D03-P105', kind: 'item', lo: 'LO3',
    prompt: `For T = 1500 + 450 sin 3θ against 1500 + 180 sin θ N·m, the highest stored energy is ${fig(e105, 3)} J. The shaft turns at 20 rad/s at 0°, with a flywheel of 2 kg·m². Find the highest speed exactly and by the estimate, both in rad/s, and say how far the estimate is out.`,
    given: ['ω_ref = 20 rad/s at 0°, where E = 0', 'I = 2 kg·m²', `E_max = ${fig(e105, 3)} J`],
    fields: [radS('exact', 'Highest speed, exact', exact105), radS('estimate', 'Highest speed, estimate', estimate105),
      field('error', 'How far the estimate is above the exact value', '%', (100 * (estimate105 - exact105)) / exact105, 0.005)],
    hint: hintOf('D03-P105'), slip: '',
    advice: {
      exact: wrong('ω = √(ω_ref² + 2 E / I).', [estimate105, 'That is the estimate. Square the speed, add 2E/I, then take the root.']),
      estimate: wrong('Add E/(I ω_ref) to the speed at 0°.'),
      error: wrong('Take the estimate less the exact value and divide by the exact value.', [(100 * (estimate105 - exact105)) / estimate105, 'You divided by the estimate. Divide by the exact value.']),
    },
    methods: solution([
      `ω² = 400 + 2 × ${fig(e105, 3)} / 2 = ${fig(400 + e105, 3)} rad²/s².`,
      `The exact speed is ${fig(exact105, 4)} rad/s.`,
      `The straight-line term is ${fig(e105, 3)} / (2 × 20) = ${fig(estimate105 - 20, 4)} rad/s, so the estimate is ${fig(estimate105, 4)} rad/s.`,
      `The estimate is (${fig(estimate105, 4)} − ${fig(exact105, 4)}) / ${fig(exact105, 4)} = ${sig((100 * (estimate105 - exact105)) / exact105)} % above the exact value.`,
    ]), explanation: 'The change of speed here is moderate, and so is the error of the estimate.' },
  { id: 'D03-P109', kind: 'item', lo: 'LO3',
    prompt: `A torque curve made of straight lines has a fluctuation of energy of ${fig(dEl, 1)} J. The flywheel is 4 kg·m² and the middle speed 200 rev/min. One turn takes ${fig(t109, 5)} s. Find C_s, the time-average speed in rad/s, and the gap between it and the middle speed as a share of the middle speed, and say which is larger.`,
    given: [`ΔE = ${fig(dEl, 1)} J, I = 4 kg·m²`, 'N_mid = 200 rev/min', `Time for one turn: ${fig(t109, 5)} s`],
    fields: [field('coefficient', COEFFICIENT, '', s109.c, 0.00005), radS('average', 'Time-average speed', mean109),
      field('gap', 'Gap between the two speeds, as a share of the middle speed', '%', gap109, 0.005),
      choice('larger', 'Which is larger?', ['the time-average speed', 'the middle speed', 'they are equal'], mean109 < s109.mid ? 1 : 0)],
    hint: hintOf('D03-P109'), slip: '',
    advice: {
      coefficient: wrong('Use C_s = ΔE / (I ω²), with ω in rad/s.', [speeds({ ...CASES.P109, speed: mid(200) }).c, COEFFICIENT_RPM]),
      average: wrong(`Divide ${ONE_TURN} rad by the time for one turn.`, [s109.mid, 'That is the middle speed. The time average comes from the time.'],
        [360 / t109, `You divided 360 degrees. Use radians: one turn is ${ONE_TURN} rad.`]),
      gap: wrong('Take the average from the middle speed and divide by the middle speed.', [(100 * (s109.mid - exactMean109)) / exactMean109, 'You divided by the time average. Divide by the middle speed.']),
      larger: ['Compare your two speeds.', '', 'Compare your two speeds.'],
    },
    methods: solution([
      `The middle speed is ${fig(s109.mid, 3)} rad/s and I ω² = ${fig(4 * s109.mid * s109.mid, 1)} J, so C_s = ${fig(dEl, 1)} / ${fig(4 * s109.mid * s109.mid, 1)} = ${sig(s109.c)}.`,
      `The time-average speed is ${ONE_TURN} / ${fig(t109, 5)} = ${fig(mean109, 4)} rad/s.`,
      `The gap is ${fig(s109.mid, 5)} − ${fig(mean109, 5)} = ${fig(s109.mid - mean109, 5)} rad/s.`,
      `As a share of the middle speed that is ${fig(s109.mid - mean109, 5)} / ${fig(s109.mid, 5)} = ${sig(gap109)} %. The time average is below.`,
    ]), explanation: 'The shaft spends longer where it is slow, and here that pulls the time average down.' },
  { id: 'D03-P107', kind: 'item', lo: 'LO4',
    prompt: `A torque curve made of straight lines has a fluctuation of energy of ${fig(dEl, 1)} J. The machine turns at 120 rev/min at its fastest point, ${sig(fastest107)}°, with a flywheel of 10 kg·m². Will it complete the turn? Why?`,
    given: [`ΔE = ${fig(dEl, 1)} J`, 'N_ref = 120 rev/min at the fastest point', 'I = 10 kg·m²'],
    fields: [choice('completes', 'Will it complete the turn?', ['yes, it is already turning', 'no, it holds less energy than the turn takes out', 'yes, the flywheel is heavier than the smallest needed', 'no, the load is larger than the engine’s torque on average'], held107 < dEl ? 1 : 0),
      field('held', 'Energy the flywheel holds at the fastest point', 'J', held107, 0.5), field('smallest', 'Inertia the flywheel must exceed', 'kg·m²', smallest107, 0.005)],
    hint: hintOf('D03-P107'), slip: '',
    advice: {
      completes: ['Compare the energy it holds with the energy the turn takes out.', '', 'Work out the inertia it must exceed: it is more than 10 kg·m².', 'The load equals the engine’s torque on average. Compare the two energies.'],
      held: wrong('The flywheel holds ½ I ω², with ω in rad/s.'),
      smallest: wrong('The flywheel must hold the whole swing: I = 2 ΔE / ω².', [smallest107 / 2, 'The 2 is missing: ½ I ω² must equal the swing.']),
    },
    methods: solution([
      `The speed is ${fig(w107, 3)} rad/s.`,
      `The flywheel holds ½ × 10 × ${fig(w107 * w107, 2)} = ${fig(held107, 1)} J.`,
      `The turn takes ${fig(dEl, 1)} J out from this point, which is more.`,
      `So the machine stops. From the energy curve, it stops at ${fig(stallDeg(CASES.P107), 1)}°.`,
      `The inertia must exceed 2 × ${fig(dEl, 1)} / ${fig(w107 * w107, 2)} = ${fig(smallest107, 2)} kg·m².`,
    ]), explanation: 'The shaft gets well round, but a turn that stops short is still a stall.' },
  { id: 'D03-P108', kind: 'item', lo: 'LO4',
    prompt: `An engine and load have a fluctuation of energy of ${fig(dE, 2)} J. The middle speed is 150 rev/min. Any flywheel that can run at all must be heavier than what inertia?`,
    given: [`ΔE = ${fig(dE, 2)} J`, 'N_mid = 150 rev/min'],
    fields: [field('limit', 'Inertia that the flywheel must exceed', 'kg·m²', limit108, 0.005)],
    hint: hintOf('D03-P108'), slip: '',
    advice: {
      limit: wrong('Set C_s = 2, with ω in rad/s.', [sized(first, W150, 1), 'That gives C_s = 1. The limit is C_s = 2, where the lowest speed reaches zero.'], [limit108 / 2, 'That gives C_s = 4, which is past the limit.']),
    },
    methods: solution([
      `The speed is ${fig(W150, 3)} rad/s, and its square is ${fig(W150 * W150, 2)} rad²/s².`,
      `The limit is ${fig(dE, 2)} / (2 × ${fig(W150 * W150, 2)}) = ${fig(limit108, 4)} kg·m².`,
    ]), explanation: 'Halving the speed makes the lightest flywheel four times heavier.' },
];
