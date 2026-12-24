// D01 written problems: four worked examples, four practice problems and eight questions, two for each objective.
// The wording is the audited lesson manuscript (draft/content.md). Every number a learner reads or is marked against is computed
// here from model.ts; tests/content.test.ts compares each one with draft/fixtures.json, which is written without the model.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, RPM, choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { d01ForcesAt, d01PistonAreasM2 } from './model';
import type { D01Forces, D01Params, GasLoad, StrokeElevationDeg } from './model';
import { decimalsFor, fig, rpmOf, sig } from './view';

// ---- The engines of the problems.
export interface Case { readonly params: D01Params; readonly angleDeg: number }
const force = (towardShaftN: number): GasLoad => ({ kind: 'force', towardShaftN });
const single = (gaugePressurePa: number, boreMm: number): GasLoad => ({ kind: 'single-acting', gaugePressurePa, boreM: boreMm / 1000 });
const engine = (rMm: number, lMm: number, reciprocatingMassKg: number, rpm: number, strokeElevationDeg: StrokeElevationDeg, gasLoad: GasLoad, angleDeg: number): Case => ({
  params: { crankRadiusM: rMm / 1000, rodLengthM: lMm / 1000, reciprocatingMassKg, crankSpeedRadS: rpm * RPM, strokeElevationDeg, gasLoad }, angleDeg,
});
const rig: D01Params = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: force(1200) };
const upright = engine(60, 240, 1.5, 900, 90, single(700_000, 90), 40), folded = engine(45, 180, 1.1, 1500, 0, single(400_000, 80), 135);
/** One engine and crank angle for every problem; the test compares them with the reference inputs. */
export const CASES = {
  P001: upright, P002: folded, P003: upright, P004: folded,
  P005: engine(100, 300, 12, 240, 0, { kind: 'double-acting', coverPressurePa: 500_000, crankSidePressurePa: 100_000, boreM: 0.15, pistonRodM: 0.03 }, 60),
  P006: engine(35, 125, 0.6, 2400, -90, force(300), 250),
  P007: { params: rig, angleDeg: 0 },
  P008: engine(50, 200, 1.2, 0, 0, force(900), 20),
  P101: engine(30, 120, 0.5, 3000, 0, force(800), 0),
  P102: engine(55, 200, 2, 1200, 90, force(0), 210),
  P103: engine(50, 175, 0, 0, 0, force(2400), 50),
  P104: engine(40, 160, 0, 0, 0, force(1500), 140),
  P105: engine(70, 280, 0, 0, 0, force(3000), 35),
  P106: engine(55, 220, 1, 2400, 0, force(1500), 30),
  P107: engine(60, 210, 1.4, 0, 0, force(1500), 0),
  P108: engine(45, 180, 1, 0, 0, force(1000), 320),
} as const satisfies Readonly<Record<string, Case>>;
/** The speed at which problem P008 also asks for the forces. */
export const P008_RPM = 1500;
export type CaseId = keyof typeof CASES;

/** The model's answer for a problem, at the problem's own angle or another one. */
export function at(id: CaseId, angleDeg: number = CASES[id].angleDeg, change: Partial<D01Params> = {}): D01Forces {
  const r = d01ForcesAt({ ...CASES[id].params, ...change }, angleDeg * DEG);
  if (r.status !== 'valid') throw new Error('D01 content: no forces for ' + id);
  return r.data!;
}
const reversal = (d: D01Forces): number => {
  if (d.reversalSpeedRadS.status !== 'valid') throw new Error('D01 content: no reversal speed');
  return d.reversalSpeedRadS.valueSI;
};

// ---- Fields and feedback. The answer rule of the topic: within an absolute part plus a relative part.
const FORCE = 0.5, TORQUE = 0.05, SPEED = 0.05, NONE = 0;
const field = (id: string, label: string, unit: string, expected: number, abs: number, rtol = 0.005): NumberField =>
  num(id, label, unit, expected, decimalsFor(expected), { abs: abs + rtol * Math.abs(expected) });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const EXACT_FORM = 'Check that you used the exact acceleration, not the short form.';
const TO_RPM = 'Multiply rad/s by 60 / 2π.';

const INERTIA = 'Inertia force F_I, positive away from the shaft', EFFORT = 'Piston effort F_P, positive toward the shaft', ROD = 'Rod force F_Q, compression positive';
const SIDE = 'Side thrust F_N, wall on piston', PIN = 'Crank-pin effort F_T', RADIAL = 'Radial force F_R, toward the shaft positive', TORQUE_LABEL = 'Crank torque T, counter-clockwise positive';

// ---- Text helpers.
const f = fig, plus = (x: number, d: number) => (x > 0 ? '+' : '') + fig(x, d);
const mm = (m: number) => `${fig(m, 3)} m (${fig(1000 * m, 0)} mm)`;
const radius = (p: D01Params) => `crank radius r = ${mm(p.crankRadiusM)}`, rodLength = (p: D01Params) => `rod length l = ${mm(p.rodLengthM)}`;
const mass = (p: D01Params) => `reciprocating mass m_R = ${p.reciprocatingMassKg.toFixed(1)} kg`;
const rpmText = (p: D01Params) => `${fig(rpmOf(p.crankSpeedRadS), 0)} rev/min`;
const gasForce = (p: D01Params) => (p.gasLoad as Extract<GasLoad, { kind: 'force' }>).towardShaftN;
const omega = (p: D01Params, label = 'Crank speed: ') => `${label}ω = ${fig(rpmOf(p.crankSpeedRadS), 0)} × 2π / 60 = ${fig(p.crankSpeedRadS, 2)} rad/s.`;
const bore = (p: D01Params) => p.gasLoad as Extract<GasLoad, { kind: 'single-acting' }>;
const areaOf = (boreM: number) => d01PistonAreasM2(boreM).coverSideM2;
const pressureGiven = (p: D01Params) => `gas pressure ${fig(bore(p).gaugePressurePa / 1e6, 2)} MPa (gauge) on a bore of ${fig(bore(p).boreM, 3)} m (${fig(1000 * bore(p).boreM, 0)} mm)`;
const boreStep = (p: D01Params) => `Piston area: A = π × (${fig(bore(p).boreM, 3)})² / 4 = ${sig(areaOf(bore(p).boreM), 5)} m².`;
const deg = (rad: number) => rad / DEG;

// ---- Worked example 1 and 2: the upright engine at 40°.
const u = CASES.P001.params, u1 = at('P001');
const uSlant = deg(u1.rodSlantRad), uSum = CASES.P001.angleDeg + uSlant;
// ---- Practice 1 and 2: the horizontal engine at 135°.
const h = CASES.P002.params, h1 = at('P002');
const hSlant = deg(h1.rodSlantRad), hSum = CASES.P002.angleDeg + hSlant;
// ---- Worked example 3: the double-acting cylinder.
const c = CASES.P005.params, c1 = at('P005'), cGas = c.gasLoad as Extract<GasLoad, { kind: 'double-acting' }>, areas = d01PistonAreasM2(cGas.boreM, cGas.pistonRodM);
const cShort = c1.approxTwoHarmonic, cShortInertia = -c.reciprocatingMassKg * cShort.pistonAccelerationMS2, cShortArm = cShort.crankTorqueNm / cShort.pistonEffortTowardShaftN;
const cSlant = deg(c1.rodSlantRad), cSum = CASES.P005.angleDeg + cSlant, n5 = c.rodLengthM / c.crankRadiusM;
// ---- Practice 3: the cylinder below the shaft at 250°.
const b = CASES.P006.params, b1 = at('P006'), bShort = b1.approxTwoHarmonic, bShortArm = bShort.crankTorqueNm / bShort.pistonEffortTowardShaftN;
const bNoWeight = at('P006', CASES.P006.angleDeg, { strokeElevationDeg: 0 }), bSlant = deg(b1.rodSlantRad), bSum = CASES.P006.angleDeg + bSlant;
// ---- Worked example 4: the reversal speed of the engine rig.
const stop = at('P007'), w0 = reversal(stop), at60 = at('P007', 60), w60 = reversal(at60), at120 = at('P007', 120);
const low = at('P007', 0, { crankSpeedRadS: 0.9 * w0 }), high = at('P007', 0, { crankSpeedRadS: 1.1 * w0 });
const gas7 = gasForce(rig), m7 = rig.reciprocatingMassKg;
// ---- Practice 4: reversal speed and rod force at 20°.
const q = CASES.P008.params, q0 = at('P008'), wq = reversal(q0), qFast = at('P008', CASES.P008.angleDeg, { crankSpeedRadS: P008_RPM * RPM }), qGas = gasForce(q);
const qCos = Math.cos(q0.rodSlantRad), qCrankOnly = Math.sqrt(qGas / (q.reciprocatingMassKg * q.crankRadiusM * Math.cos(CASES.P008.angleDeg * DEG)));

/** Titles of the problems, in the order of the lesson. */
export const TITLES: Readonly<Record<string, string>> = {
  'D01-P001': 'Upright engine: inertia force and piston effort', 'D01-P002': 'Horizontal engine near the folded end', 'D01-P003': 'The four forces of an upright engine', 'D01-P004': 'The four forces near the folded end',
  'D01-P005': 'Double-acting cylinder: torque two ways', 'D01-P006': 'Cylinder below the shaft, at 250°', 'D01-P007': 'The reversal speed of the engine rig', 'D01-P008': 'Reversal speed and rod force at 20°',
  'D01-P101': 'Inertia force and piston effort at the extended stop', 'D01-P102': 'Upright engine with no gas load', 'D01-P103': 'Rod force and side thrust at rest', 'D01-P104': 'Crank-pin effort and radial force',
  'D01-P105': 'Torque two ways at rest', 'D01-P106': 'Torque at speed', 'D01-P107': 'Reversal speed at the extended stop', 'D01-P108': 'Where can the effort reverse?',
};

export const worked: readonly GearProblem[] = [
  { id: 'D01-P001', kind: 'worked', figure: 'upright-stroke',
    prompt: 'An upright single-cylinder engine has its cylinder above the shaft. Find the inertia force and the piston effort when the crank is 40° from the extended stop (top dead centre in this engine). Use the exact acceleration.',
    given: [radius(u), rodLength(u), mass(u), `crank speed ${rpmText(u)}`, `crank angle θ = ${CASES.P001.angleDeg}°`, pressureGiven(u)],
    fields: [field('inertiaForce', INERTIA, 'N', u1.inertiaForceAwayFromShaftN, FORCE), field('pistonEffort', EFFORT, 'N', u1.pistonEffortTowardShaftN, FORCE, 0.002)],
    methods: [{ name: 'Solution', steps: [
      omega(u), boreStep(u),
      `Gas load: F_L = ${fig(bore(u).gaugePressurePa / 1e6, 2)} MPa × ${sig(areaOf(bore(u).boreM), 5)} m² = ${sig(u1.gasLoadTowardShaftN)} N toward the shaft.`,
      `The cylinder is above, so the weight pushes toward the shaft: W = ${u.reciprocatingMassKg} × 9.80665 = ${sig(u1.weightTowardShaftN)} N.`,
      `From the exact acceleration formula with n = ${fig(u.rodLengthM / u.crankRadiusM, 0)}: a = ${sig(u1.pistonAccelerationMS2)} m/s², toward the shaft.`,
      `Inertia force: F_I = −m_R a = ${plus(u1.inertiaForceAwayFromShaftN, 1)} N, away from the shaft, against the gas load.`,
      `Piston effort: F_P = ${sig(u1.gasLoadTowardShaftN)} + ${sig(u1.weightTowardShaftN)} − ${sig(u1.inertiaForceAwayFromShaftN)} = ${sig(u1.pistonEffortTowardShaftN)} N toward the shaft.`,
      'Check. The piston is speeding up toward the shaft at 40°, so the inertia force must take away from the gas load. It does: the effort is less than the gas load.',
    ] }], slip: '', explanation: '' },
  { id: 'D01-P003', kind: 'worked', figure: 'four-forces',
    prompt: `An upright engine with its cylinder above the shaft has a crank of ${fig(u.crankRadiusM, 3)} m and a rod of ${fig(u.rodLengthM, 3)} m. At a crank angle of 40° its piston effort is ${sig(u1.pistonEffortTowardShaftN, 5)} N toward the shaft. Find the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each acts on.`,
    given: [radius(u), rodLength(u), `crank angle θ = ${CASES.P003.angleDeg}°`, `piston effort F_P = ${sig(u1.pistonEffortTowardShaftN, 5)} N toward the shaft`],
    fields: [field('rodForce', ROD, 'N', u1.rodForceCompressionN, FORCE), field('sideThrust', SIDE, 'N', u1.wallForceOnPistonYN, FORCE), field('crankPinEffort', PIN, 'N', u1.crankPinEffortN, FORCE), field('radialForce', RADIAL, 'N', u1.crankRadialForceTowardShaftN, FORCE)],
    methods: [{ name: 'Solution', steps: [
      `Rod slant: sin φ = (${fig(1000 * u.crankRadiusM, 0)} / ${fig(1000 * u.rodLengthM, 0)}) × sin 40° = ${fig(Math.sin(u1.rodSlantRad), 5)}, so φ = ${f(uSlant, 3)}°.`,
      `Rod force: F_Q = ${sig(u1.pistonEffortTowardShaftN, 5)} / cos ${f(uSlant, 3)}° = ${sig(u1.pistonEffortTowardShaftN, 5)} / ${f(Math.cos(u1.rodSlantRad), 5)} = ${sig(u1.rodForceCompressionN, 5)} N, compression.`,
      'The rod pushes on the piston and on the crank pin with this force.',
      `Side thrust: F_N = ${sig(u1.pistonEffortTowardShaftN, 5)} × tan ${f(uSlant, 3)}° = ${sig(u1.wallForceOnPistonYN)} N, the wall on the piston.`,
      'It acts at right angles to the stroke, toward the side the crank pin is on.',
      `At the crank pin the angle between crank and rod is θ + φ = ${f(uSum, 3)}°.`,
      `Crank-pin effort: F_T = ${sig(u1.rodForceCompressionN, 5)} × sin ${f(uSum, 3)}° = ${sig(u1.crankPinEffortN)} N across the crank.`,
      `Radial force: F_R = ${sig(u1.rodForceCompressionN, 5)} × cos ${f(uSum, 3)}° = ${sig(u1.crankRadialForceTowardShaftN)} N along the crank, toward the shaft.`,
      'Check. F_T² + F_R² should equal F_Q²: the two parts rebuild the rod’s push.',
    ] }], slip: '', explanation: '' },
  { id: 'D01-P005', kind: 'worked', figure: 'double-arm',
    prompt: 'A horizontal double-acting engine has gas on both sides of the piston. The head side is the side away from the crank. On the crank side a piston rod passes through the cylinder cover. Find the crank torque two ways, and by the short form. The double-acting gas load is shown here for reference; the practice problems and questions use gas on one side only.',
    given: [radius(c), rodLength(c), `bore ${fig(cGas.boreM, 3)} m (${fig(1000 * cGas.boreM, 0)} mm); piston rod ${fig(cGas.pistonRodM, 3)} m (${fig(1000 * cGas.pistonRodM, 0)} mm)`,
      `pressure ${fig(cGas.coverPressurePa / 1e6, 2)} MPa (gauge) on the head side, ${fig(cGas.crankSidePressurePa / 1e6, 2)} MPa (gauge) on the crank side`,
      `reciprocating mass m_R = ${c.reciprocatingMassKg} kg`, `crank speed ${rpmText(c)}; crank angle θ = ${CASES.P005.angleDeg}°`],
    fields: [field('torque', TORQUE_LABEL, 'N·m', c1.crankTorqueNm, TORQUE), field('torqueShort', 'Crank torque by the short form (approximate)', 'N·m', cShort.crankTorqueNm, TORQUE)],
    methods: [{ name: 'Solution', steps: [
      `Head-side area: π × (${fig(cGas.boreM, 3)})² / 4 = ${sig(areas.coverSideM2, 5)} m².`,
      `Crank-side area, less the piston rod: π × ((${fig(cGas.boreM, 3)})² − (${fig(cGas.pistonRodM, 3)})²) / 4 = ${sig(areas.crankSideM2, 5)} m².`,
      `Gas load: F_L = ${fig(cGas.coverPressurePa / 1e6, 2)} MPa × ${sig(areas.coverSideM2, 5)} m² − ${fig(cGas.crankSidePressurePa / 1e6, 2)} MPa × ${sig(areas.crankSideM2, 5)} m² = ${sig(c1.gasLoadTowardShaftN)} N toward the shaft.`,
      omega(c),
      `From the exact acceleration formula: a = ${sig(c1.pistonAccelerationMS2)} m/s², so F_I = ${plus(c1.inertiaForceAwayFromShaftN, 1)} N, away from the shaft.`,
      `Piston effort: F_P = ${sig(c1.gasLoadTowardShaftN)} − ${sig(c1.inertiaForceAwayFromShaftN)} = ${sig(c1.pistonEffortTowardShaftN)} N toward the shaft.`,
      `Route 1: φ = ${f(cSlant, 3)}°, so θ + φ = ${f(cSum, 3)}° and F_Q = ${sig(c1.pistonEffortTowardShaftN)} / cos ${f(cSlant, 3)}° = ${sig(c1.rodForceCompressionN)} N.`,
      `Crank-pin effort F_T = ${sig(c1.pistonEffortTowardShaftN)} × sin ${f(cSum, 3)}° / cos ${f(cSlant, 3)}° = ${sig(c1.crankPinEffortN)} N; torque T = ${sig(c1.crankPinEffortN)} × ${fig(c.crankRadiusM, 3)} = ${sig(c1.crankTorqueNm)} N·m.`,
      `Route 2: the torque arm is ${fig(c.crankRadiusM, 3)} × sin ${f(cSum, 3)}° / cos ${f(cSlant, 3)}° = ${sig(c1.torqueArmM, 5)} m.`,
      `T = ${sig(c1.pistonEffortTowardShaftN)} × ${sig(c1.torqueArmM, 5)} = ${sig(c1.crankTorqueNm)} N·m: the same as route 1.`,
      `Short form (approximate): the short-form acceleration gives F_I ≈ ${plus(cShortInertia, 1)} N, so F_P ≈ ${sig(c1.gasLoadTowardShaftN, 5)} − ${sig(cShortInertia)} = ${sig(cShort.pistonEffortTowardShaftN, 5)} N.`,
      `The short arm is ${fig(c.crankRadiusM, 3)} × (sin 60° + sin 120° / ${fig(2 * n5, 0)}) = ${sig(cShortArm, 5)} m.`,
      `T ≈ ${sig(cShort.pistonEffortTowardShaftN, 5)} × ${sig(cShortArm, 5)} = ${sig(cShort.crankTorqueNm)} N·m, which is ${sig(100 * (c1.crankTorqueNm - cShort.crankTorqueNm) / c1.crankTorqueNm, 3)} % low.`,
      'Check. The torque is positive, so the gas drives the crank: on the first half turn the piston moves toward the shaft.',
    ] }], slip: '', explanation: '' },
  { id: 'D01-P007', kind: 'worked', figure: 'effort-speed',
    prompt: 'Take the engine rig. Find the speed at which the piston effort reverses at the extended stop, and check it. Find the speed also at 60°. Is there such a speed at 120°? Use the exact acceleration.',
    given: [`${radius(rig)}; ${rodLength(rig)}`, mass(rig), `gas load F_L = ${gas7} N; horizontal engine`],
    fields: [field('reversalSpeed', 'Reversal speed at the extended stop', 'rad/s', w0, SPEED), field('reversalRpm', 'The same in rev/min', 'rev/min', rpmOf(w0), NONE),
      field('reversalSpeed60', 'Reversal speed at 60°', 'rad/s', w60, SPEED), choice('at120', 'Is there a reversal speed at 120°?', ['yes', 'no'], 1)],
    methods: [{ name: 'Solution', steps: [
      `At the extended stop, d²x/dθ² = −r (1 + r / l) = ${f(stop.d2xDtheta2M, 6)} m.`,
      `Set F_P = ${gas7} + ${m7} × (${f(stop.d2xDtheta2M, 6)}) × ω² = 0, with m_R × d²x/dθ² = ${f(m7 * stop.d2xDtheta2M, 6)} kg·m.`,
      `So ω_rev = √(${gas7} / ${f(-m7 * stop.d2xDtheta2M, 6)}) = ${sig(w0)} rad/s, which is ${sig(rpmOf(w0))} rev/min.`,
      `Check at 0.9 ω_rev: F_P = ${gas7} × (1 − 0.81) = ${plus(low.pistonEffortTowardShaftN, 1)} N.`,
      `Check at 1.1 ω_rev: F_P = ${gas7} × (1 − 1.21) = ${plus(high.pistonEffortTowardShaftN, 1)} N: the rod is pulled.`,
      `At 60° the exact acceleration gives d²x/dθ² = a / ω² = ${f(at60.d2xDtheta2M, 6)} m.`,
      `So m_R × d²x/dθ² = ${f(m7 * at60.d2xDtheta2M, 6)} kg·m, and ω_rev = √(${gas7} / ${f(-m7 * at60.d2xDtheta2M, 6)}) = ${sig(w60)} rad/s.`,
      'It is higher than at the stop, because the piston accelerates less toward the shaft at 60°.',
      `At 120°, d²x/dθ² = ${plus(at120.d2xDtheta2M, 6)} m: the piston accelerates away from the shaft.`,
      'Its inertia force then points toward the shaft and adds to the gas load, so no speed gives zero.',
      'Check. Just below the reversal speed the effort keeps the sign of the gas load; just above, it changes sign.',
    ] }], slip: '', explanation: '' },
];

/** Hints in order; the page offers them one at a time (Hints.tsx), for a question only after a wrong check. Problems without an entry have none. */
export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D01-P002': ['Past about 77° the piston is slowing down as it nears the folded end. Which way is its acceleration?', 'The acceleration points away from the shaft, so the inertia force points toward it.', 'Here the inertia force adds to the gas load.'],
  'D01-P004': ['Find the rod slant φ from sin φ = (r / l) sin θ.', 'The rod force and the side thrust come from F_P and φ only.', 'Check the sign of cos(θ + φ) before you name the direction of the radial force.'],
  'D01-P006': ['On the second half turn the piston moves away from the shaft.', 'The cylinder is below the shaft, so the weight pulls the piston away from the shaft.', 'Keep the sign of the torque arm.'],
  'D01-P008': ['Find d²x/dθ² at 20°: it is the exact acceleration divided by ω².', 'Set the piston effort to zero and solve for ω².', 'Above the reversal speed the effort changes sign.'],
  'D01-P101': ['At the extended stop the acceleration is −r ω² (1 + r / l).', 'The inertia force is −m_R a.'],
  'D01-P102': ['Just past the folded stop, which way is the piston accelerating?', 'The cylinder is above the shaft. What does the weight do?'],
  'D01-P103': ['At rest the piston effort equals the gas load.', 'Find the rod slant φ, not the crank angle.'],
  'D01-P104': ['Find φ, then F_Q = F_P / cos φ.', 'Look at θ + φ. Is it more than 90°?'],
  'D01-P105': ['At rest the piston effort equals the gas load.', 'The torque arm is the piston’s travel for one radian of crank, not the crank radius.'],
  'D01-P106': ['Find the inertia force first, and compare its size with the gas load.', 'Keep the sign of the piston effort when you multiply by the torque arm.'],
  'D01-P107': ['At the extended stop d²x/dθ² = −r (1 + r / l).', 'Set the piston effort to zero and solve for ω.'],
  'D01-P108': ['A reversal speed exists only where the piston accelerates toward the shaft.', 'That is near the extended stop. The change comes where the piston is fastest, a little past 75° and a little before 285°.'],
};
const solution = (steps: readonly string[]) => [{ name: 'Solution', steps }];

export const practice: readonly GearProblem[] = [
  { id: 'D01-P002', kind: 'practice',
    prompt: `A horizontal engine runs at ${rpmText(h)}. Find the inertia force and the piston effort when the crank is at ${CASES.P002.angleDeg}°. Use the exact acceleration.`,
    given: [radius(h), rodLength(h), mass(h), `crank speed ${rpmText(h)}`, `crank angle θ = ${CASES.P002.angleDeg}°`, pressureGiven(h)],
    fields: [field('inertiaForce', INERTIA, 'N', h1.inertiaForceAwayFromShaftN, FORCE), field('pistonEffort', EFFORT, 'N', h1.pistonEffortTowardShaftN, FORCE)],
    figure: 'hints-D01-P002', slip: '',
    advice: {
      inertiaForce: wrong('Find the acceleration first, then multiply by −m_R. Keep the sign. ' + EXACT_FORM, [-h1.inertiaForceAwayFromShaftN, 'The size is right but the sign is not. The piston accelerates away from the shaft here, so the inertia force points toward it.']),
      pistonEffort: wrong('Start from the gas load, add the weight along the stroke (none here), then subtract the inertia force with its sign. ' + EXACT_FORM, [h1.gasLoadTowardShaftN + h1.inertiaForceAwayFromShaftN, 'The inertia force was taken away from the gas load. Here it points toward the shaft, so it adds.']),
    },
    explanation: 'Near the folded end the piston’s inertia helps the gas. The rod now carries more than the gas load.',
    methods: solution([
      omega(h), boreStep(h),
      `Gas load: F_L = ${fig(bore(h).gaugePressurePa / 1e6, 2)} MPa × ${sig(areaOf(bore(h).boreM), 5)} m² = ${sig(h1.gasLoadTowardShaftN, 5)} N toward the shaft.`,
      'The engine is horizontal, so there is no weight along the stroke.',
      `From the exact acceleration formula with n = ${fig(h.rodLengthM / h.crankRadiusM, 0)}: a = ${plus(h1.pistonAccelerationMS2, 2)} m/s², away from the shaft.`,
      `Inertia force: F_I = −${h.reciprocatingMassKg} × ${f(h1.pistonAccelerationMS2, 2)} = ${sig(h1.inertiaForceAwayFromShaftN)} N, toward the shaft.`,
      `Piston effort: F_P = ${sig(h1.gasLoadTowardShaftN, 5)} − (${sig(h1.inertiaForceAwayFromShaftN)}) = ${sig(h1.pistonEffortTowardShaftN)} N toward the shaft.`,
    ]) },
  { id: 'D01-P004', kind: 'practice',
    prompt: `A horizontal engine has a crank of ${fig(h.crankRadiusM, 3)} m and a rod of ${fig(h.rodLengthM, 3)} m. At a crank angle of ${CASES.P004.angleDeg}° its piston effort is ${sig(h1.pistonEffortTowardShaftN)} N toward the shaft. Find the rod force, the side thrust, the crank-pin effort and the radial force. Say which way the radial force points.`,
    given: [radius(h), rodLength(h), `crank angle θ = ${CASES.P004.angleDeg}°`, `piston effort F_P = ${sig(h1.pistonEffortTowardShaftN)} N toward the shaft`],
    fields: [field('rodForce', ROD, 'N', h1.rodForceCompressionN, FORCE), field('sideThrust', SIDE, 'N', h1.wallForceOnPistonYN, FORCE), field('crankPinEffort', PIN, 'N', h1.crankPinEffortN, FORCE), field('radialForce', RADIAL, 'N', h1.crankRadialForceTowardShaftN, FORCE)],
    figure: 'hints-D01-P004', slip: '',
    advice: {
      rodForce: wrong('Divide the piston effort by cos φ, where φ is the rod slant.'),
      sideThrust: wrong('Multiply the piston effort by tan φ, using the rod slant.', [h1.pistonEffortTowardShaftN * Math.tan(CASES.P004.angleDeg * DEG), `This used the crank angle, ${CASES.P004.angleDeg}°, instead of the rod slant. Use φ = ${f(hSlant, 3)}°.`]),
      crankPinEffort: wrong('Multiply the rod force by sin(θ + φ).'),
      radialForce: wrong('Multiply the rod force by cos(θ + φ), and keep the sign.', [-h1.crankRadialForceTowardShaftN, 'The size is right but the direction is not. θ + φ is more than 90°, so the rod pushes the pin outward, away from the shaft.']),
    },
    explanation: 'Past θ + φ = 90° the rod’s push presses the crank pin outward along the crank.',
    methods: solution([
      `Rod slant: sin φ = (${fig(1000 * h.crankRadiusM, 0)} / ${fig(1000 * h.rodLengthM, 0)}) × sin ${CASES.P004.angleDeg}° = ${f(Math.sin(h1.rodSlantRad), 5)}, so φ = ${f(hSlant, 3)}°.`,
      `Rod force: F_Q = ${sig(h1.pistonEffortTowardShaftN)} / ${f(Math.cos(h1.rodSlantRad), 5)} = ${sig(h1.rodForceCompressionN)} N, compression.`,
      `Side thrust: F_N = ${sig(h1.pistonEffortTowardShaftN)} × tan ${f(hSlant, 3)}° = ${sig(h1.wallForceOnPistonYN)} N, the wall on the piston.`,
      `At the crank pin, θ + φ = ${f(hSum, 2)}°.`,
      `Crank-pin effort: F_T = ${sig(h1.rodForceCompressionN)} × sin ${f(hSum, 2)}° = ${sig(h1.crankPinEffortN)} N across the crank.`,
      `Radial force: F_R = ${sig(h1.rodForceCompressionN)} × cos ${f(hSum, 2)}° = ${sig(h1.crankRadialForceTowardShaftN)} N.`,
      `The minus sign means ${sig(-h1.crankRadialForceTowardShaftN)} N along the crank, away from the shaft.`,
    ]) },
  { id: 'D01-P006', kind: 'practice',
    prompt: 'An engine has its cylinder below the shaft. Find the crank torque two ways, and say whether the gas is driving the crank. Use the exact acceleration. Give the torque to three figures or more.',
    given: [radius(b), rodLength(b), mass(b), `crank speed ${rpmText(b)}; crank angle θ = ${CASES.P006.angleDeg}°`, `gas load F_L = ${gasForce(b)} N toward the shaft`],
    fields: [field('torque', TORQUE_LABEL, 'N·m', b1.crankTorqueNm, TORQUE, 0.002),
      choice('driving', 'Is the gas driving the crank here?', ['yes, the gas is driving the crank and the torque is counter-clockwise', 'no, the crank is driving the piston and the torque is clockwise'], 1)],
    figure: 'hints-D01-P006', slip: '',
    advice: {
      torque: wrong('Find the piston effort with the weight and the inertia force, then multiply by the torque arm with its sign. ' + EXACT_FORM,
        [-b1.crankTorqueNm, 'The size is right but the sign is not. On the second half turn the torque arm is negative.'],
        [bNoWeight.crankTorqueNm, 'The weight was left out. With the cylinder below, W = −m_R g along the stroke.']),
      driving: ['Not quite. The torque is clockwise here, against the crank’s turning.', ''],
    },
    explanation: 'The torque is clockwise: the crank pushes the piston down, away from the shaft, against the gas. A load that is the same on both strokes always resists on the return.',
    methods: solution([
      omega(b),
      `Weight: the cylinder is below, so W = −${b.reciprocatingMassKg} × 9.80665 = ${sig(b1.weightTowardShaftN)} N.`,
      `From the exact acceleration formula: a = ${plus(b1.pistonAccelerationMS2, 0)} m/s², so F_I = ${sig(b1.inertiaForceAwayFromShaftN)} N, toward the shaft.`,
      `Piston effort: F_P = ${gasForce(b)} − ${sig(-b1.weightTowardShaftN)} + ${sig(-b1.inertiaForceAwayFromShaftN)} = ${sig(b1.pistonEffortTowardShaftN)} N toward the shaft.`,
      `Route 2: the torque arm is ${sig(b1.torqueArmM, 5)} m, negative because the piston moves away from the shaft.`,
      `T = (${gasForce(b)} − ${sig(-b1.weightTowardShaftN)} + ${sig(-b1.inertiaForceAwayFromShaftN)}) × (${sig(b1.torqueArmM, 5)}) = ${sig(b1.crankTorqueNm)} N·m.`,
      `Route 1: φ = ${f(bSlant, 3)}°, θ + φ = ${f(bSum, 2)}° and F_Q = ${sig(b1.pistonEffortTowardShaftN)} / cos ${f(-bSlant, 3)}° = ${sig(b1.rodForceCompressionN)} N.`,
      `F_T = (${gasForce(b)} − ${sig(-b1.weightTowardShaftN)} + ${sig(-b1.inertiaForceAwayFromShaftN)}) × sin ${f(bSum, 2)}° / cos ${f(-bSlant, 3)}° = ${sig(b1.crankPinEffortN)} N, and T = ${sig(b1.crankPinEffortN)} × ${fig(b.crankRadiusM, 3)} = ${sig(b1.crankTorqueNm)} N·m.`,
      `Short form (approximate): a ≈ ${plus(bShort.pistonAccelerationMS2, 1)} m/s², so F_P ≈ ${gasForce(b)} − ${sig(-b1.weightTowardShaftN)} + ${f(b.reciprocatingMassKg * bShort.pistonAccelerationMS2, 1)} = ${f(bShort.pistonEffortTowardShaftN, 1)} N. The short arm is ${f(bShortArm, 6)} m, so T ≈ ${f(bShort.pistonEffortTowardShaftN, 1)} × (${f(bShortArm, 6)}) = ${f(bShort.crankTorqueNm, 2)} N·m.`,
    ]) },
  { id: 'D01-P008', kind: 'practice',
    prompt: `(a) Find the speed at which the piston effort reverses when the crank is at ${CASES.P008.angleDeg}°. (b) At ${P008_RPM} rev/min, find the piston effort and the rod force at the same angle. Use the exact acceleration.`,
    given: [`${radius(q)}; ${rodLength(q)}`, mass(q), `gas load F_L = ${qGas} N; horizontal engine`, `crank angle θ = ${CASES.P008.angleDeg}°`],
    fields: [field('reversalSpeed', `Reversal speed at ${CASES.P008.angleDeg}°`, 'rad/s', wq, SPEED), field('reversalRpm', 'The same in rev/min', 'rev/min', rpmOf(wq), NONE),
      field('pistonEffort', `Piston effort at ${P008_RPM} rev/min, toward the shaft positive`, 'N', qFast.pistonEffortTowardShaftN, FORCE),
      field('rodForce', `Rod force at ${P008_RPM} rev/min, compression positive`, 'N', qFast.rodForceCompressionN, FORCE, 0.002)],
    figure: 'hints-D01-P008', slip: '',
    advice: {
      reversalSpeed: wrong(`Solve ${qGas} + m_R × (d²x/dθ²) × ω² = 0 for ω. ` + EXACT_FORM, [qCrankOnly, 'This used −r cos θ for d²x/dθ². The exact value has a rod part as well.']),
      reversalRpm: wrong(TO_RPM),
      pistonEffort: wrong(`Put ω = ${f(P008_RPM * RPM, 2)} rad/s into F_P = F_L + m_R × (d²x/dθ²) × ω². ` + EXACT_FORM),
      rodForce: wrong('Divide the piston effort by cos φ, and keep the sign. ' + EXACT_FORM, [qFast.pistonEffortTowardShaftN, 'This is close to the piston effort. The rod is slanted, so divide by cos φ. Check also that you used the exact acceleration, not the short form.']),
    },
    explanation: `At ${P008_RPM} rev/min this engine is past its reversal speed at ${CASES.P008.angleDeg}°, so its rod is in tension there.`,
    methods: solution([
      `From the exact acceleration formula at ${CASES.P008.angleDeg}°: d²x/dθ² = a / ω² = ${f(q0.d2xDtheta2M, 6)} m.`,
      `So m_R × d²x/dθ² = ${f(q.reciprocatingMassKg * q0.d2xDtheta2M, 6)} kg·m.`,
      `ω_rev = √(${qGas} / ${f(-q.reciprocatingMassKg * q0.d2xDtheta2M, 6)}) = ${sig(wq)} rad/s, which is ${sig(rpmOf(wq))} rev/min.`,
      `At ${P008_RPM} rev/min, ω = ${f(P008_RPM * RPM, 2)} rad/s, above the reversal speed.`,
      `F_P = ${qGas} − ${f(-q.reciprocatingMassKg * q0.d2xDtheta2M, 6)} × (${f(P008_RPM * RPM, 2)})² = ${sig(qFast.pistonEffortTowardShaftN)} N.`,
      `The rod slant gives cos φ = ${f(qCos, 5)}, so F_Q = ${f(qFast.pistonEffortTowardShaftN, 2)} / ${f(qCos, 5)} = ${sig(qFast.rodForceCompressionN)} N.`,
      'Both are negative: the rod is pulled, and the shaft drags the piston.',
    ]) },
];

// ---- The eight questions.
const s1 = CASES.P101.params, t1 = at('P101'), w1 = s1.crankSpeedRadS, t1Short = s1.reciprocatingMassKg * s1.crankRadiusM * w1 * w1;
const s2 = CASES.P102.params, t2 = at('P102'), t2NoWeight = at('P102', CASES.P102.angleDeg, { strokeElevationDeg: 0 });
const s3 = CASES.P103.params, t3 = at('P103'), s4 = CASES.P104.params, t4 = at('P104'), s5 = CASES.P105.params, t5 = at('P105');
const s6 = CASES.P106.params, t6 = at('P106'), t6Rest = at('P106', CASES.P106.angleDeg, { crankSpeedRadS: 0 });
const s7 = CASES.P107.params, t7 = at('P107'), w7 = reversal(t7), w7NoRod = Math.sqrt(gasForce(s7) / (s7.reciprocatingMassKg * s7.crankRadiusM));
const s8 = CASES.P108.params, t8 = at('P108'), t8At100 = at('P108', 100), w8 = reversal(t8), w8Stop = reversal(at('P108', 0));
const ROD_PART = 'At the extended stop the piston’s acceleration is r ω² (1 + r / l). The rod’s part was left out.';
const d2Product = (p: D01Params, d: D01Forces) => p.reciprocatingMassKg * d.d2xDtheta2M;

export const items: readonly GearProblem[] = [
  { id: 'D01-P101', kind: 'item', lo: 'LO1', figure: 'hints-D01-P101',
    prompt: `A horizontal engine runs at ${rpmText(s1)} with a gas load of ${gasForce(s1)} N toward the shaft. Find the inertia force and the piston effort at the extended stop, with their directions.`,
    given: [`${radius(s1)}; ${rodLength(s1)}`, mass(s1), `crank speed ${rpmText(s1)}; crank angle 0° (extended stop)`, `gas load F_L = ${gasForce(s1)} N toward the shaft`],
    fields: [field('inertiaForce', INERTIA, 'N', t1.inertiaForceAwayFromShaftN, FORCE), field('pistonEffort', EFFORT, 'N', t1.pistonEffortTowardShaftN, FORCE)],
    advice: {
      inertiaForce: wrong('Find the acceleration at the stop, then multiply by −m_R.', [t1Short, ROD_PART]),
      pistonEffort: wrong('Subtract the inertia force from the gas load, with signs.', [gasForce(s1) - t1Short, ROD_PART]),
    },
    slip: '', explanation: 'At this speed the piston’s inertia is more than twice the gas load at the stop.',
    methods: solution([
      omega(s1),
      `At the extended stop, d²x/dθ² = −r (1 + r / l) = ${f(t1.d2xDtheta2M, 4)} m.`,
      `Acceleration: a = ${f(t1.pistonAccelerationMS2, 1)} m/s², toward the shaft.`,
      `Inertia force: F_I = −${s1.reciprocatingMassKg} × (${f(t1.pistonAccelerationMS2, 1)}) = ${plus(t1.inertiaForceAwayFromShaftN, 1)} N, away from the shaft.`,
      `Piston effort: F_P = ${gasForce(s1)} − ${f(t1.inertiaForceAwayFromShaftN, 1)} = ${f(t1.pistonEffortTowardShaftN, 1)} N: the rod is pulled.`,
    ]) },
  { id: 'D01-P102', kind: 'item', lo: 'LO1', figure: 'hints-D01-P102',
    prompt: `An upright engine has its cylinder above the shaft. There is no gas load. The crank is ${CASES.P102.angleDeg}° from the extended stop (top dead centre in this engine). Which way does the inertia force act on the piston? Find the piston effort. Use the exact acceleration.`,
    given: [`${radius(s2)}; ${rodLength(s2)}`, mass(s2), `crank speed ${rpmText(s2)}; crank angle θ = ${CASES.P102.angleDeg}°`, `gas load F_L = ${gasForce(s2)}`],
    fields: [choice('direction', 'Direction of the inertia force on the piston', ['toward the shaft', 'away from the shaft'], 0), field('pistonEffort', EFFORT, 'N', t2.pistonEffortTowardShaftN, FORCE)],
    advice: {
      direction: ['', 'Not quite. Near the folded stop the piston accelerates away from the shaft, so its inertia force points toward it.'],
      pistonEffort: wrong('Add the weight along the stroke, then subtract the inertia force with its sign. ' + EXACT_FORM, [t2NoWeight.pistonEffortTowardShaftN, `The cylinder is above the shaft, so the weight, ${sig(t2.weightTowardShaftN)} N, also pushes toward it.`]),
    },
    slip: '', explanation: 'With no gas at all, the piston still loads the rod: its own inertia and weight do it.',
    methods: solution([
      omega(s2),
      `From the exact acceleration formula: a = ${plus(t2.pistonAccelerationMS2, 2)} m/s², away from the shaft.`,
      `Inertia force: F_I = −${s2.reciprocatingMassKg.toFixed(1)} × ${f(t2.pistonAccelerationMS2, 2)} = ${f(t2.inertiaForceAwayFromShaftN, 1)} N, toward the shaft.`,
      `Weight along the stroke: W = ${s2.reciprocatingMassKg.toFixed(1)} × 9.80665 = ${sig(t2.weightTowardShaftN)} N toward the shaft.`,
      `Piston effort: F_P = 0 + ${sig(t2.weightTowardShaftN)} + ${f(-t2.inertiaForceAwayFromShaftN, 1)} = ${sig(t2.pistonEffortTowardShaftN)} N toward the shaft.`,
    ]) },
  { id: 'D01-P103', kind: 'item', lo: 'LO2', figure: 'hints-D01-P103',
    prompt: 'An engine is at rest with a gas load on the piston. Find the rod force and the side thrust. Which body does the side thrust act on, and which way does it point?',
    given: [`${radius(s3)}; ${rodLength(s3)}`, `at rest; crank angle θ = ${CASES.P103.angleDeg}°`, `gas load F_L = ${gasForce(s3)} N toward the shaft`],
    fields: [field('rodForce', ROD, 'N', t3.rodForceCompressionN, FORCE), field('sideThrust', 'Side thrust F_N', 'N', t3.wallForceOnPistonYN, FORCE),
      choice('body', 'The side thrust acts', ['on the crank pin, from the rod, along the crank toward the shaft', 'on the piston, from the cylinder wall, at right angles to the stroke, away from the crank pin’s side', 'on the piston, from the cylinder wall, at right angles to the stroke, toward the crank pin’s side'], 2)],
    advice: {
      rodForce: wrong('Divide the piston effort by cos φ, using the rod slant.'),
      sideThrust: wrong('Multiply the piston effort by tan φ, using the rod slant.', [gasForce(s3) * Math.tan(CASES.P103.angleDeg * DEG), `Use the rod’s slant, ${f(deg(t3.rodSlantRad), 2)}°, not the crank angle.`]),
      body: ['Not quite. Forces on the crank pin come from the rod. The side thrust is where the piston meets the wall.', 'Not quite. The rod pushes the piston away from the crank pin’s side, so the wall must push back the other way.', ''],
    },
    slip: '', explanation: 'The side thrust presses the piston against the cylinder wall. It is one cause of wear of the piston and the wall.',
    methods: solution([
      `At rest, F_P = F_L = ${gasForce(s3)} N.`,
      `Rod slant: sin φ = (${fig(1000 * s3.crankRadiusM, 0)} / ${fig(1000 * s3.rodLengthM, 0)}) × sin ${CASES.P103.angleDeg}° = ${f(Math.sin(t3.rodSlantRad), 5)}, so φ = ${f(deg(t3.rodSlantRad), 2)}° and cos φ = ${f(Math.cos(t3.rodSlantRad), 5)}.`,
      `Rod force: F_Q = ${gasForce(s3)} / ${f(Math.cos(t3.rodSlantRad), 5)} = ${sig(t3.rodForceCompressionN)} N, compression.`,
      `Side thrust: F_N = ${gasForce(s3)} × tan φ = ${gasForce(s3)} × ${f(Math.sin(t3.rodSlantRad), 5)} / ${f(Math.cos(t3.rodSlantRad), 5)} = ${sig(t3.wallForceOnPistonYN)} N.`,
      'The cylinder wall pushes on the piston, at right angles to the stroke, toward the crank pin’s side.',
    ]) },
  { id: 'D01-P104', kind: 'item', lo: 'LO2', figure: 'hints-D01-P104',
    prompt: 'An engine is at rest with a gas load on the piston. Find the crank-pin effort and the radial force on the crank pin, and say which way the radial force points.',
    given: [`${radius(s4)}; ${rodLength(s4)}`, `at rest; crank angle θ = ${CASES.P104.angleDeg}°`, `gas load F_L = ${gasForce(s4)} N toward the shaft`],
    fields: [field('crankPinEffort', PIN, 'N', t4.crankPinEffortN, FORCE), field('radialForce', 'Radial force F_R, positive toward the shaft', 'N', t4.crankRadialForceTowardShaftN, FORCE)],
    advice: {
      crankPinEffort: wrong('Multiply the rod force by sin(θ + φ).'),
      radialForce: wrong('Multiply the rod force by cos(θ + φ), and keep the sign.', [-t4.crankRadialForceTowardShaftN, 'Past θ + φ = 90° the rod pushes the pin outward, so F_R toward the shaft is negative.']),
    },
    slip: '', explanation: 'Near the folded stop more of the rod’s push goes along the crank than across it.',
    methods: solution([
      `At rest, F_P = F_L = ${gasForce(s4)} N.`,
      `Rod slant: φ = ${f(deg(t4.rodSlantRad), 4)}°, so F_Q = ${gasForce(s4)} / cos ${f(deg(t4.rodSlantRad), 4)}° = ${sig(t4.rodForceCompressionN, 5)} N.`,
      `At the crank pin, θ + φ = ${f(CASES.P104.angleDeg + deg(t4.rodSlantRad), 2)}°.`,
      `F_T = ${sig(t4.rodForceCompressionN, 5)} × sin ${f(CASES.P104.angleDeg + deg(t4.rodSlantRad), 2)}° = ${sig(t4.crankPinEffortN)} N across the crank.`,
      `F_R = ${sig(t4.rodForceCompressionN, 5)} × cos ${f(CASES.P104.angleDeg + deg(t4.rodSlantRad), 2)}° = ${sig(t4.crankRadialForceTowardShaftN)} N: ${sig(-t4.crankRadialForceTowardShaftN)} N away from the shaft.`,
    ]) },
  { id: 'D01-P105', kind: 'item', lo: 'LO3', figure: 'hints-D01-P105',
    prompt: 'An engine is at rest with a gas load on the piston. Find the crank torque as F_T × r and as F_P × torque arm.',
    given: [`${radius(s5)}; ${rodLength(s5)}`, `at rest; crank angle θ = ${CASES.P105.angleDeg}°`, `gas load F_L = ${gasForce(s5)} N toward the shaft`],
    fields: [field('torque', TORQUE_LABEL, 'N·m', t5.crankTorqueNm, TORQUE), field('torqueArm', 'Torque arm', 'm', t5.torqueArmM, NONE)],
    advice: {
      torque: wrong('Find F_T from the rod force and θ + φ, then multiply by r. Check with F_P × torque arm.', [gasForce(s5) * s5.crankRadiusM, 'That is the commonest mistake: the arm is the piston’s travel per radian, not the crank.']),
      torqueArm: wrong('Use torque arm = r sin(θ + φ) / cos φ, the length OM on the drawing.', [s5.crankRadiusM, 'That is the crank radius. The torque arm is the length OM, which depends on the crank angle.']),
    },
    slip: '', explanation: 'Here the torque arm is less than the crank, so the torque is less than F_L × r.',
    methods: solution([
      `At rest, F_P = F_L = ${gasForce(s5)} N.`,
      `Rod slant: φ = ${f(deg(t5.rodSlantRad), 3)}°, so F_Q = ${gasForce(s5)} / cos ${f(deg(t5.rodSlantRad), 3)}° = ${sig(t5.rodForceCompressionN, 5)} N.`,
      `At the crank pin, θ + φ = ${f(CASES.P105.angleDeg + deg(t5.rodSlantRad), 3)}°, so F_T = ${sig(t5.rodForceCompressionN, 5)} × sin ${f(CASES.P105.angleDeg + deg(t5.rodSlantRad), 3)}° = ${sig(t5.crankPinEffortN)} N.`,
      `Route 1: T = ${sig(t5.crankPinEffortN)} × ${fig(s5.crankRadiusM, 3)} = ${sig(t5.crankTorqueNm)} N·m.`,
      `Route 2: the torque arm is ${fig(s5.crankRadiusM, 3)} × sin ${f(CASES.P105.angleDeg + deg(t5.rodSlantRad), 3)}° / cos ${f(deg(t5.rodSlantRad), 3)}° = ${sig(t5.torqueArmM)} m.`,
      `T = ${gasForce(s5)} × ${sig(t5.torqueArmM)} = ${sig(t5.crankTorqueNm)} N·m.`,
    ]) },
  { id: 'D01-P106', kind: 'item', lo: 'LO3', figure: 'hints-D01-P106',
    prompt: `A horizontal engine runs at ${rpmText(s6)} with a gas load of ${gasForce(s6)} N toward the shaft. Find the crank torque when the crank is ${CASES.P106.angleDeg}° from the extended stop, and say whether the torque is driving the crank or resisting it. Use the exact acceleration.`,
    given: [`${radius(s6)}; ${rodLength(s6)}`, mass(s6), `crank speed ${rpmText(s6)}; crank angle θ = ${CASES.P106.angleDeg}°`, `gas load F_L = ${gasForce(s6)} N toward the shaft`],
    fields: [field('torque', TORQUE_LABEL, 'N·m', t6.crankTorqueNm, TORQUE), choice('driving', 'What is the torque doing to the crank?', ['driving it: the torque is counter-clockwise', 'resisting it: the torque is clockwise'], 1)],
    advice: {
      torque: wrong('Find the piston effort with the inertia force, then multiply by the torque arm, r sin(θ + φ) / cos φ. ' + EXACT_FORM,
        [t6Rest.crankTorqueNm, 'The inertia force was left out. At this speed it is larger than the gas load.'],
        [-t6.crankTorqueNm, 'The size is right but the sign is not. The inertia force is larger than the gas load here, so the rod is pulled.'],
        [(gasForce(s6) + t6.inertiaForceAwayFromShaftN) * t6.torqueArmM, 'The inertia force was added to the gas load. At this angle it points away from the shaft, so it takes away.']),
      driving: ['Not quite. The gas alone would drive here, but speeding up the piston takes more than the whole gas load, so the torque is clockwise.', ''],
    },
    slip: '', explanation: 'The gas pushes the piston toward the shaft, on the first half turn, and yet the torque resists. The piston’s mass changes what the crank feels.',
    methods: solution([
      omega(s6),
      `From the exact acceleration formula: a = ${f(t6.pistonAccelerationMS2, 1)} m/s², so F_I = ${plus(t6.inertiaForceAwayFromShaftN, 1)} N, away from the shaft.`,
      `Piston effort: F_P = ${gasForce(s6)} − ${f(t6.inertiaForceAwayFromShaftN, 1)} = ${f(t6.pistonEffortTowardShaftN, 1)} N: the rod is pulled.`,
      `Rod slant: φ = ${f(deg(t6.rodSlantRad), 3)}°, so θ + φ = ${f(CASES.P106.angleDeg + deg(t6.rodSlantRad), 3)}°.`,
      `Torque arm: ${fig(s6.crankRadiusM, 3)} × sin ${f(CASES.P106.angleDeg + deg(t6.rodSlantRad), 3)}° / cos ${f(deg(t6.rodSlantRad), 3)}° = ${sig(t6.torqueArmM, 5)} m.`,
      `T = ${f(t6.pistonEffortTowardShaftN, 1)} × ${sig(t6.torqueArmM, 5)} = ${sig(t6.crankTorqueNm)} N·m, clockwise.`,
      'The torque resists the crank: here the crank has to drag the piston.',
    ]) },
  { id: 'D01-P107', kind: 'item', lo: 'LO4', figure: 'hints-D01-P107',
    prompt: `A horizontal engine has a gas load of ${gasForce(s7)} N. At what speed does the piston effort reverse at the extended stop? Give rad/s and rev/min.`,
    given: [`${radius(s7)}; ${rodLength(s7)}`, mass(s7), `gas load F_L = ${gasForce(s7)} N toward the shaft`],
    fields: [field('reversalSpeed', 'Reversal speed', 'rad/s', w7, SPEED), field('reversalRpm', 'The same in rev/min', 'rev/min', rpmOf(w7), NONE)],
    advice: {
      reversalSpeed: wrong(`Solve ${gasForce(s7)} + m_R × (d²x/dθ²) × ω² = 0 for ω.`, [w7NoRod, 'The acceleration at the stop includes the rod’s part, (1 + r / l).']),
      reversalRpm: wrong(TO_RPM),
    },
    slip: '', explanation: `Above ${sig(rpmOf(w7))} rev/min this engine’s rod is pulled at the extended stop.`,
    methods: solution([
      `At the extended stop, d²x/dθ² = −${fig(s7.crankRadiusM, 3)} × (1 + ${fig(1000 * s7.crankRadiusM, 0)} / ${fig(1000 * s7.rodLengthM, 0)}) = ${f(t7.d2xDtheta2M, 6)} m.`,
      `m_R × d²x/dθ² = ${s7.reciprocatingMassKg} × (${f(t7.d2xDtheta2M, 6)}) = ${f(d2Product(s7, t7), 5)} kg·m.`,
      `ω_rev = √(${gasForce(s7)} / ${f(-d2Product(s7, t7), 5)}) = ${f(w7, 2)} rad/s.`,
      `In rev/min: ${f(w7, 2)} × 60 / 2π = ${sig(rpmOf(w7))} rev/min.`,
    ]) },
  { id: 'D01-P108', kind: 'item', lo: 'LO4', figure: 'hints-D01-P108',
    prompt: `A horizontal engine has a gas load of ${gasForce(s8)} N. At which of 40°, 100° and ${CASES.P108.angleDeg}° is there a speed at which the piston effort reverses? Find it at ${CASES.P108.angleDeg}°. Use the exact acceleration.`,
    given: [`${radius(s8)}; ${rodLength(s8)}`, mass(s8), `gas load F_L = ${gasForce(s8)} N toward the shaft`],
    fields: [choice('angles', 'The angles with a reversal speed', ['40° and 320°', '100° only', 'all three'], 0), field('reversalSpeed', `Reversal speed at ${CASES.P108.angleDeg}°`, 'rad/s', w8, SPEED)],
    advice: {
      angles: ['', 'There the piston accelerates away from the shaft, so its inertia adds to the gas load.', 'Not at 100°: there the piston accelerates away from the shaft, so its inertia adds to the gas load.'],
      reversalSpeed: wrong(`Use d²x/dθ² at ${CASES.P108.angleDeg}° and solve F_P = 0 for ω. ` + EXACT_FORM, [w8Stop, 'This is the reversal speed at the extended stop. At 320° the piston accelerates less, so the speed is higher.']),
    },
    slip: '', explanation: 'The engine mirrors about the stroke line, so 40° and 320° give the same reversal speed.',
    methods: solution([
      `At 40° and 320°, d²x/dθ² = ${f(t8.d2xDtheta2M, 6)} m: the piston accelerates toward the shaft.`,
      `At 100°, d²x/dθ² = ${plus(t8At100.d2xDtheta2M, 6)} m: it accelerates away, so there is no reversal speed.`,
      `At 320°, m_R × d²x/dθ² = ${f(d2Product(s8, t8), 6)} kg·m.`,
      `ω_rev = √(${gasForce(s8)} / ${f(-d2Product(s8, t8), 6)}) = ${sig(w8)} rad/s.`,
    ]) },
];
