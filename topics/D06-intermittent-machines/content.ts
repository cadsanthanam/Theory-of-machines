// D06 worked examples, practice and questions. The wording is the audited lesson manuscript (draft/content.md).
// Every number a learner reads or is marked against is computed from model.ts (and D03's sizing and speed helpers) and compared with
// draft/fixtures.json by tests/content.test.ts. A wrong answer quoted in feedback is the model or the same plain arithmetic on wrong inputs.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, RPM, choice, num } from '../../src/shared/learning/authoring';
import type { NumberField } from '../../src/shared/learning/grade';
import { inertiaFor, speedAfter } from '../D03-flywheel-sizing-speed/model';
import { D06_PRESET, d06Punch } from './model';
import type { D06Params, D06Run, Motor, PunchOperation } from './model';
import { decimalsFor, fig, rpm, sig, solve, stallInertia } from './view';

// ---- The model's answers.
const punchOf = (holeMm: number, thicknessMm: number, strengthMPa: number, strokeMm: number): PunchOperation =>
  ({ kind: 'punch', holeDiameterM: holeMm / 1000, plateThicknessM: thicknessMm / 1000, shearStrengthPa: strengthMPa * 1e6, strokeM: strokeMm / 1000 });
const force = (op: PunchOperation) => {
  const r = d06Punch(op);
  if (r.status !== 'valid') throw new Error('D06 content: ' + r.diagnostics[0]!.message);
  return r.data;
};
/** The run of a case that has an answer, including a stall and a motor too small. */
function run(p: D06Params): D06Run {
  const r = solve(p);
  if (!r.data) throw new Error('D06 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D06Run;
}
const value = (n: { status: string; valueSI: number | null }): number => {
  if (n.status !== 'valid') throw new Error('D06 content: no value');
  return n.valueSI!;
};
const inertia = (energyJ: number, speedRadS: number, coefficient: number): number => {
  const r = inertiaFor(energyJ, speedRadS, coefficient);
  if (r.status !== 'valid') throw new Error('D06 content: ' + r.diagnostics[0]!.message);
  return r.data.inertiaKgM2;
};
/** The inertia for a fall from one speed to another, through D03's sizing about the speed halfway between them. */
const inertiaBetween = (energyJ: number, fromRadS: number, toRadS: number) => inertia(energyJ, (fromRadS + toRadS) / 2, (2 * (fromRadS - toRadS)) / (fromRadS + toRadS));
const after = (beforeRadS: number, energyJ: number, inertiaKgM2: number) => value(speedAfter(beforeRadS, energyJ, inertiaKgM2));

/** An operation given by its energy and share of the cycle, on a press with 9 flywheel turns a cycle. */
const byEnergy = (energyPerOperationJ: number, share: number, cycleTimeS: number): D06Params =>
  ({ operation: { kind: 'energy', energyPerOperationJ, share }, cycleTimeS, flywheelTurnsPerCycle: 9 });
const timed = (energyPerOperationJ: number, operationTimeS: number, extra: Partial<D06Params>): D06Params =>
  ({ operation: { kind: 'timed', energyPerOperationJ, operationTimeS }, ...extra });
const before = (revMin: number) => ({ kind: 'before-operation', speedRadS: revMin * RPM }) as const;
const steadyPower = (powerW: number): Motor => ({ kind: 'steady-power', powerW });

// ---- The cases, as inputs of the model.
const press = D06_PRESET;
const P002_PUNCH = punchOf(25, 10, 350, 80);
const P006_PARAMS: D06Params = { operation: P002_PUNCH, pulseShape: 'rectangle', cycleTimeS: 3, flywheelTurnsPerCycle: 15, speed: { kind: 'from-rate' } };
const E6 = force(P002_PUNCH).energyPerOperationJ;
const P006_RUN = run(P006_PARAMS);
const P006_INERTIA = inertia(P006_RUN.flywheelEnergyJ, 300 * RPM, 0.08);
const P006_TURNING = run({ ...P006_PARAMS, inertiaKgM2: P006_INERTIA });
const fast6 = value(P006_TURNING.speedBeforeRadS), slow6 = value(P006_TURNING.speedAfterRadS);
const P107_ENERGY_J = 480 * Math.PI;

export const CASES = {
  P001: press,
  P002: { operation: P002_PUNCH, cycleTimeS: 3, flywheelTurnsPerCycle: 15 },
  P003: timed(2500, 0.25, { cycleTimeS: 60 / 24 }),
  P004: timed(E6, 0.3, { cycleTimeS: 60 / 20 }),
  P005: press,
  P006: P006_PARAMS,
  P007: timed(2500, 0.6, { cycleTimeS: 2.5 }),
  P008: timed(3000, 0.4, { cycleTimeS: 60 / 30 }),
  P009: timed(8000, 0.8, { motor: steadyPower(2200), inertiaKgM2: 30, speed: before(320) }),
  P010: timed(5000, 0.5, { motor: steadyPower(1500), inertiaKgM2: 20, speed: before(300) }),
  P011a: { ...press, inertiaKgM2: stallInertia(), speed: before(270) },
  P011b: { ...press, inertiaKgM2: stallInertia() / 0.15, motor: { kind: 'steady-torque', powerW: 500 } },
  P012: { ...P006_PARAMS, inertiaKgM2: 0.1 * P006_INERTIA, speed: before(300) },
  P101: { operation: punchOf(16, 8, 400, 60), cycleTimeS: 2, flywheelTurnsPerCycle: 9 },
  P102: timed(1200, 0.1, { cycleTimeS: 60 / 45 }),
  P103: byEnergy(1800, 0.08, 2),
  P104: byEnergy(2350, 190 / 2350, 2),
  P106: timed(6000, 0.6, { motor: steadyPower(1800), inertiaKgM2: 25, speed: before(280) }),
  P107a: { ...byEnergy(P107_ENERGY_J, 0.04, 72 / 23), flywheelTurnsPerCycle: 12, inertiaKgM2: 3.5, speed: before(230) },
  P107b: { ...byEnergy(1400, 0.1, 3), motor: { kind: 'steady-torque', powerW: 400 } },
  P108: timed(2000, 0.25, { cycleTimeS: 2.5, flywheelTurnsPerCycle: 9 }),
} as const satisfies Readonly<Record<string, D06Params>>;
export type CaseId = keyof typeof CASES;

// ---- Fields and feedback.
/** A number marked within atol + 0.5 % of its size, printed to four significant figures. */
const field = (id: string, label: string, unit: string, expected: number, atol: number): NumberField =>
  num(id, label, unit, expected, decimalsFor(expected), { abs: atol + 0.005 * Math.abs(expected) });
const joules = (id: string, label: string, expected: number) => field(id, label, 'J', expected, 0.5);
const watts = (id: string, label: string, expected: number) => field(id, label, 'W', expected, 0.5);
const kgm2 = (id: string, label: string, expected: number) => field(id, label, 'kg·m²', expected, 0.005);
const revMin = (id: string, label: string, radS: number) => field(id, label, 'rev/min', rpm(radS), 0.05);
const degreesOf = (id: string, label: string, rad: number) => field(id, label, '°', rad / DEG, 0.05);
const seconds = (id: string, label: string, expected: number) => field(id, label, 's', expected, 0.005);
const share = (id: string, label: string, expected: number) => field(id, label, '', expected, 0.0005);
const wrong = (otherwise: string, ...slips: (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([v, says]) => ({ value: v, says })) });
const solution = (steps: readonly string[]) => [{ name: 'Solution', steps }];

export const TITLES: Readonly<Record<string, string>> = {
  'D06-P001': 'The energy of one hole', 'D06-P002': 'A new hole and plate', 'D06-P003': 'The motor of a shearing machine', 'D06-P004': 'The motor for the new press',
  'D06-P005': 'The flywheel of a press', 'D06-P006': 'Flywheel for the new press', 'D06-P007': 'A flywheel for an allowed drop', 'D06-P008': 'An allowed drop, new numbers',
  'D06-P009': 'A riveting machine', 'D06-P010': 'A smaller riveter', 'D06-P011': 'Too light, and too weak', 'D06-P012': 'Will this press get through?',
  'D06-P101': 'The energy of one hole', 'D06-P102': 'Motor power', 'D06-P103': 'Who supplies the energy?', 'D06-P104': 'Size the flywheel',
  'D06-P105': 'A thicker plate', 'D06-P106': 'Speed after the operation', 'D06-P107': 'Will it get through?', 'D06-P108': 'Spot the error',
};

export const HINTS: Readonly<Record<string, readonly string[]>> = {
  'D06-P002': ['Change millimetres to metres.', 'The area cut is π d t.', 'The energy is half the force times the thickness.'],
  'D06-P004': ['Find the time of one cycle.', 'The motor gives the energy of one hole in each cycle.', 'Divide the energy by the time.'],
  'D06-P006': ['The share is t / (2s).', 'The flywheel gives E (1 − f).', 'Use the flywheel formula with the speed in rad/s and C_s = 0.08.'],
  'D06-P008': ['The motor’s energy during the cut is P × 0.4 s.', 'Change both speeds to rad/s.', 'Use I = 2 ΔE / (ω₁² − ω₂²).'],
  'D06-P010': ['The motor gives P × t_op during the rivet.', 'The flywheel’s energy gives the new speed.', 'The time to refill is the flywheel’s energy divided by P.'],
  'D06-P012': ['The energy held is ½ I ω², with ω in rad/s.', 'The net torque taking energy out is the punch torque less the motor torque.', 'Angle in radians = energy divided by net torque.'],
  'D06-P101': ['First find the largest force.', 'The area cut is π d t.', 'The force falls to zero as the punch goes through.'],
  'D06-P102': ['How many seconds are there for each hole?', 'The motor gives one hole’s energy in each cycle.', 'Divide energy by time.'],
  'D06-P103': ['The motor works all the time.', 'During the punch it gives its share of the energy.', 'The flywheel gives the rest.'],
  'D06-P104': ['Turn the speed into rad/s.', '“6 % in total” means C_s = 0.06.', 'Use the flywheel formula with the flywheel’s share of the energy.'],
  'D06-P105': ['What happens to the force?', 'What happens to the distance?', 'Multiply the two changes.'],
  'D06-P106': ['How much does the motor give during the operation?', 'The flywheel gives the rest.', 'Use the energy of the flywheel to find the new speed.', 'The motor puts that energy back at its power P.'],
  'D06-P107': ['Find ½ I ω².', 'Compare it with the energy the punch takes from the flywheel.', 'The net torque is the punch torque less the motor torque.', 'For part 2, find what the motor gives in one cycle.'],
  'D06-P108': ['How long is the punch compared with the cycle?', 'The crank turns once per cycle.', 'Put both angles on the same shaft, or use the times.'],
};
const hintOf = (id: string) => HINTS[id]!.map((x, i) => `${i + 1}. ${x}`).join(' ');

// ---- The numbers of each problem.
const w = (revMinValue: number) => revMinValue * RPM;
const squared = (x: number) => x * x;
const p1 = force((CASES.P001.operation as PunchOperation)), run1 = run(press);
const area1 = Math.PI * 0.02 * 0.012;
const p2 = force(P002_PUNCH), area2 = Math.PI * 0.025 * 0.01;
const power3 = run(CASES.P003).motorPowerW, power4 = run(CASES.P004).motorPowerW;
const speed5 = run1, mid5 = w(270);
/** The flywheel sized for 10 % in total, run by the model for its speeds before and after the punch. */
const sized5 = run({ ...press, inertiaKgM2: inertia(run1.flywheelEnergyJ, mid5, 0.1) });
const fast5 = value(sized5.speedBeforeRadS), slow5 = value(sized5.speedAfterRadS);
const run7 = run(CASES.P007), from7 = w(240), to7 = w(216), inertia7 = inertiaBetween(run7.flywheelEnergyJ, from7, to7);
const run8 = run(CASES.P008), from8 = w(300), to8 = w(285), inertia8 = inertiaBetween(run8.flywheelEnergyJ, from8, to8);
const run9 = run(CASES.P009), before9 = w(320), after9 = value(run9.speedAfterRadS), rate9 = 3600 * value(run9.fastestSteadyRatePerS);
const run10 = run(CASES.P010), before10 = w(300), after10 = value(run10.speedAfterRadS), recharge10 = value(run10.rechargeTimeS), rate10 = 3600 * value(run10.fastestSteadyRatePerS);
const stall = run(CASES.P011a), weak = run(CASES.P011b);
const short11 = -weak.netEnergyPerCycleJ, rate11 = 60 * value(weak.fastestSteadyRatePerS), stallNet = value(stall.pulseTorqueNm) - value(stall.motorTorqueNm);
const run12 = run(CASES.P012), inertia12 = CASES.P012.inertiaKgM2!;
const held12 = value(run12.energyHeldJ), net12 = value(run12.pulseTorqueNm) - value(run12.motorTorqueNm), stall12 = value(run12.stallAngleRad), smallest12 = value(run12.smallestInertiaKgM2);
const p101 = force(CASES.P101.operation as PunchOperation), area101 = Math.PI * 0.016 * 0.008;
const power102 = run(CASES.P102).motorPowerW;
const run103 = run(CASES.P103), run104 = run(CASES.P104), mid104 = w(220);
const inertia104 = inertia(run104.flywheelEnergyJ, mid104, 0.06);
const factor105 = force(punchOf(20, 15, 300, 100)).energyPerOperationJ / force(punchOf(20, 10, 300, 100)).energyPerOperationJ;
const run106 = run(CASES.P106), after106 = value(run106.speedAfterRadS), recharge106 = value(run106.rechargeTimeS);
const run107 = run(CASES.P107a), short107 = -run(CASES.P107b).netEnergyPerCycleJ, w107 = w(230);
const held107 = value(run107.energyHeldJ), stall107 = value(run107.stallAngleRad), smallest107 = value(run107.smallestInertiaKgM2), motor107 = value(run107.motorTorqueNm), punch107 = value(run107.pulseTorqueNm);
const motor108 = run(CASES.P108).motorEnergyDuringOperationJ;

export const worked: readonly GearProblem[] = [
  { id: 'D06-P001', kind: 'worked', figure: 'force-travel',
    prompt: 'A press punches a 20 mm hole in a 12 mm plate of shear strength 300 MPa. Find the largest punch force and the energy of one hole.',
    given: ['d = 20 mm = 0.020 m', 't = 12 mm = 0.012 m', 'τ = 300 MPa = 3 × 10⁸ Pa'],
    fields: [field('force', 'Largest punch force', 'kN', p1.largestForceN / 1000, 0.05), joules('energy', 'Energy of one hole', p1.energyPerOperationJ)],
    methods: solution([
      `The sheared area is π d t = π × 0.020 × 0.012 = ${fig(area1, 7)} m².`,
      `The largest force is F_max = τ × area = 3 × 10⁸ × ${fig(area1, 7)} N, that is ${sig(p1.largestForceN / 1000)} kN.`,
      'The force falls to zero over 0.012 m, so the work is a triangle’s area.',
      `The energy is E = ½ × ${sig(p1.largestForceN / 1000)} kN × 0.012 m = ${sig(p1.energyPerOperationJ)} J.`,
      `Check. Adding force times small distance over the travel gives the same ${sig(p1.energyPerOperationJ)} J.`,
    ]), slip: '', explanation: '' },
  { id: 'D06-P003', kind: 'worked',
    prompt: 'A shearing machine makes 24 cuts a minute. Each cut takes 2.5 kJ. Find the motor power.',
    given: ['24 cuts a minute', 'E = 2.5 kJ = 2500 J'],
    fields: [watts('power', 'Motor power', power3)],
    methods: solution([
      `One cycle takes t_c = 60 / 24 = ${fig(60 / 24, 1)} s.`,
      `The motor gives the energy of one cut in each cycle: P = 2500 / ${fig(60 / 24, 1)} = ${fig(power3, 0)} W.`,
      'It works all through the cycle, so it does not need the power of the cut itself.',
      `Check. ${fig(power3, 0)} W for ${fig(60 / 24, 1)} s is 2500 J, the energy of one cut.`,
    ]), slip: '', explanation: '' },
  { id: 'D06-P005', kind: 'worked', figure: 'press-plots',
    prompt: `A press punches a 20 mm hole in a 12 mm plate, and each hole takes ${fig(run1.energyPerOperationJ, 1)} J. Its stroke is 100 mm and it makes 30 holes a minute. The motor is just big enough and gives a steady torque. The flywheel turns nine times for each hole, at a middle speed of 270 rev/min. Find the flywheel inertia so that the speed changes by no more than 10 % in total, and the speeds before and after the punch.`,
    given: [`E = ${fig(run1.energyPerOperationJ, 1)} J, t = 12 mm, s = 100 mm`, '30 holes a minute, 9 flywheel turns a hole', `ω_mid = 270 rev/min = ${fig(mid5, 3)} rad/s`, 'C_s = 0.10'],
    fields: [share('share', 'Share of the cycle spent punching', speed5.dutyFraction), joules('flywheel', 'Energy the flywheel gives', speed5.flywheelEnergyJ),
      kgm2('inertia', 'Flywheel inertia', inertia(speed5.flywheelEnergyJ, mid5, 0.1)), revMin('before', 'Speed before the punch', fast5), revMin('after', 'Speed after the punch', slow5)],
    methods: solution([
      `The share is f = t / (2s) = 12 / 200 = ${fig(speed5.dutyFraction, 2)}.`,
      `The motor power is ${fig(run1.energyPerOperationJ, 1)} / 2 = ${fig(run1.motorPowerW, 1)} W.`,
      `During the punch the motor gives f E = ${sig(run1.motorEnergyDuringOperationJ)} J.`,
      `The flywheel gives ΔE = ${fig(run1.energyPerOperationJ, 1)} − ${sig(run1.motorEnergyDuringOperationJ)} = ${sig(run1.flywheelEnergyJ)} J.`,
      `The square of the middle speed is ${fig(squared(mid5), 2)} rad²/s².`,
      `The inertia is I = ${sig(run1.flywheelEnergyJ)} / (${fig(squared(mid5), 2)} × 0.10) = ${sig(inertia(run1.flywheelEnergyJ, mid5, 0.1))} kg·m².`,
      'The two speeds lie half the change above and below the middle speed: ω₁ = ω_mid (1 + C_s / 2) and ω₂ = ω_mid (1 − C_s / 2).',
      `So ω₁ = ${fig(mid5, 3)} × 1.05 = ${fig(fast5, 2)} rad/s and ω₂ = ${fig(mid5, 3)} × 0.95 = ${fig(slow5, 2)} rad/s, that is ${fig(rpm(fast5), 1)} and ${fig(rpm(slow5), 1)} rev/min.`,
      'Check. The two speeds average to 270 rev/min, and they differ by 27 rev/min, which is 10 % of 270.',
    ]), slip: '', explanation: '' },
  { id: 'D06-P007', kind: 'worked',
    prompt: 'A shearing machine has a 1000 W motor, just big enough for it. Each cut takes 2.5 kJ and lasts 0.6 s. Its flywheel runs at 240 rev/min before a cut and must not fall below 216 rev/min. Find the inertia.',
    given: ['E = 2500 J, P = 1000 W', 'time of the cut 0.6 s', 'ω₁ = 240 rev/min, ω₂ = 216 rev/min'],
    fields: [joules('flywheel', 'Energy the flywheel gives', run7.flywheelEnergyJ), kgm2('inertia', 'Flywheel inertia', inertia7)],
    methods: solution([
      `During the cut the motor gives ${fig(run7.motorPowerW, 0)} × 0.6 = ${fig(run7.motorEnergyDuringOperationJ, 0)} J.`,
      `The flywheel gives 2500 − ${fig(run7.motorEnergyDuringOperationJ, 0)} = ${fig(run7.flywheelEnergyJ, 0)} J.`,
      `The speeds are ${fig(from7, 3)} and ${fig(to7, 3)} rad/s.`,
      `Their squares are ${fig(squared(from7), 2)} and ${fig(squared(to7), 2)} rad²/s².`,
      `From ½ I (ω₁² − ω₂²) = ΔE, I = 2 × ${fig(run7.flywheelEnergyJ, 0)} / ${fig(squared(from7) - squared(to7), 2)} = ${sig(inertia7)} kg·m².`,
      `Check. The middle speed is 228 rev/min and the change is 24 rev/min, so C_s = 24 / 228, which is ${fig((100 * 24) / 228, 2)} %. The flywheel formula with that C_s gives the same inertia.`,
    ]), slip: '', explanation: '' },
  { id: 'D06-P009', kind: 'worked',
    prompt: 'A riveting machine has a 2.2 kW motor. Each rivet takes 8 kJ in 0.8 s. Its flywheel of 30 kg·m² runs at 320 rev/min before a rivet. Find the speed after the rivet, the time to refill the flywheel and the most rivets an hour.',
    given: ['P = 2200 W, E = 8000 J, t_op = 0.8 s', 'I = 30 kg·m², ω₁ = 320 rev/min'],
    fields: [revMin('after', 'Speed after the rivet', after9), seconds('recharge', 'Time to refill the flywheel', value(run9.rechargeTimeS)), field('rate', 'Most rivets an hour', '', rate9, 0.5)],
    methods: solution([
      `During the rivet the motor gives 2200 × 0.8 = ${fig(run9.motorEnergyDuringOperationJ, 0)} J.`,
      `The flywheel gives 8000 − ${fig(run9.motorEnergyDuringOperationJ, 0)} = ${fig(run9.flywheelEnergyJ, 0)} J.`,
      `The speed before is ${fig(before9, 3)} rad/s, and its square is ${fig(squared(before9), 1)} rad²/s².`,
      `The square after is ${fig(squared(before9), 1)} − 2 × ${fig(run9.flywheelEnergyJ, 0)} / 30 = ${fig(squared(after9), 1)} rad²/s².`,
      `The speed after is ${fig(after9, 3)} rad/s, that is ${sig(rpm(after9))} rev/min.`,
      `The motor puts back ${fig(run9.flywheelEnergyJ, 0)} J in ${fig(run9.flywheelEnergyJ, 0)} / 2200 = ${sig(value(run9.rechargeTimeS))} s.`,
      `The shortest cycle is 0.8 + ${sig(value(run9.rechargeTimeS))} = ${sig(value(run9.cycleTimeS))} s, so at most ${sig(rate9)} rivets an hour.`,
      'Check. The shortest cycle is also 8000 / 2200 s: the motor gives one rivet’s energy in that time.',
    ]), slip: '', explanation: '' },
  { id: 'D06-P011', kind: 'worked', figure: 'two-failures',
    prompt: `A press needs ${fig(run1.energyPerOperationJ, 1)} J for each hole and makes 30 holes a minute. Its flywheel turns nine times for each hole. (a) The motor is just big enough, with a steady torque of ${fig(value(stall.motorTorqueNm), 0)} N·m, and the punch load is a flat pulse of ${fig(value(stall.pulseTorqueNm), 0)} N·m over ${fig(value(stall.operationAngleRad) / DEG, 1)}° of flywheel angle. The flywheel is only ${fig(stallInertia(), 4)} kg·m² and is at 270 rev/min when the punch starts. Will it finish the hole? (b) The same press gets a 500 W motor instead, with a steady torque. Can it keep up with 30 holes a minute?`,
    given: [`E = ${fig(run1.energyPerOperationJ, 1)} J, energy the flywheel must give ${fig(run1.flywheelEnergyJ, 1)} J`, `punch torque ${fig(value(stall.pulseTorqueNm), 0)} N·m and motor torque ${fig(value(stall.motorTorqueNm), 0)} N·m on the flywheel shaft`,
      `punch angle ${fig(value(stall.operationAngleRad) / DEG, 1)}°`, `I = ${fig(stallInertia(), 4)} kg·m², ω = ${fig(w(270), 3)} rad/s`],
    fields: [choice('finishes', '(a) Does it finish the hole?', ['yes', 'no'], value(stall.energyHeldJ) < run1.flywheelEnergyJ ? 1 : 0),
      joules('held', 'Energy the flywheel holds', value(stall.energyHeldJ)), degreesOf('stall', 'Flywheel angle where it stops', value(stall.stallAngleRad)),
      kgm2('smallest', 'Smallest inertia that gets through', value(stall.smallestInertiaKgM2)),
      choice('keeps', '(b) Can the 500 W motor keep up?', ['yes', 'no'], short11 > 0 ? 1 : 0), joules('short', 'Energy short in each cycle', short11)],
    methods: solution([
      `The flywheel holds ½ × ${fig(stallInertia(), 4)} × ${fig(squared(w(270)), 2)} = ${sig(value(stall.energyHeldJ))} J.`,
      `It gets through only if ½ I ω₁² > ΔE. Here ΔE is ${fig(run1.flywheelEnergyJ, 1)} J, so it cannot finish.`,
      `During the punch the net braking torque on the shaft is ${fig(value(stall.pulseTorqueNm), 0)} − ${fig(value(stall.motorTorqueNm), 0)} = ${fig(stallNet, 0)} N·m.`,
      `The energy runs out after ${sig(value(stall.energyHeldJ))} / ${fig(stallNet, 0)} rad, that is ${sig(value(stall.stallAngleRad) / DEG)}° of flywheel angle.`,
      `From ½ I ω₁² > ΔE, the inertia must be more than 2 × ${fig(run1.flywheelEnergyJ, 1)} / ${fig(squared(w(270)), 2)} = ${sig(value(stall.smallestInertiaKgM2))} kg·m².`,
      `With 500 W the motor gives 500 × 2 = ${fig(500 * value(weak.cycleTimeS), 0)} J a cycle.`,
      `A hole takes ${fig(run1.energyPerOperationJ, 1)} J, so every cycle is short by ${sig(short11)} J.`,
      `With a steady torque the press slows at every hole until it stops. A motor that kept giving 500 W at a lower speed could keep up with at most ${sig(rate11)} holes a minute.`,
      `Check. The press stops at ${fig((100 * value(stall.stallAngleRad)) / value(stall.operationAngleRad), 0)} % of the punch’s ${fig(value(stall.operationAngleRad) / DEG, 1)}°.`,
    ]), slip: '', explanation: '' },
];

export const practice: readonly GearProblem[] = [
  { id: 'D06-P002', kind: 'practice',
    prompt: 'A press punches a 25 mm hole in a 10 mm plate of shear strength 350 MPa. Find the largest punch force and the energy of one hole.',
    given: ['d = 25 mm', 't = 10 mm', 'τ = 350 MPa'],
    fields: [field('force', 'Largest punch force', 'kN', p2.largestForceN / 1000, 0.05), joules('energy', 'Energy of one hole', p2.energyPerOperationJ)],
    hint: hintOf('D06-P002'), slip: '',
    advice: {
      force: wrong('Use F_max = τ π d t, with d and t in metres.',
        [force(punchOf(12.5, 10, 350, 80)).largestForceN / 1000, 'You used the radius. The edge of the hole is π times the diameter.'],
        [(350e6 * Math.PI * 0.025 * 0.025) / 4 / 1000, 'That is the flat face of the hole. The metal is cut round the edge, π d t.']),
      energy: wrong('Use E = ½ F_max t.', [p2.largestForceN * 0.01, 'The half is missing. The force falls to zero as the punch goes through.']),
    },
    methods: solution([
      `The sheared area is π × 0.025 × 0.010 = ${fig(area2, 7)} m².`,
      `The largest force is 3.5 × 10⁸ × ${fig(area2, 7)} N, that is ${fig(p2.largestForceN / 1000, 2)} kN.`,
      `The energy is ½ × ${fig(p2.largestForceN / 1000, 2)} kN × 0.010 m = ${sig(p2.energyPerOperationJ)} J.`,
    ]), explanation: 'This hole is wider but the plate is thinner than in the worked example, and the energy is about the same.' },
  { id: 'D06-P004', kind: 'practice',
    prompt: `A press needs ${fig(E6, 1)} J for each hole and punches 20 holes a minute. Find the motor power.`,
    given: [`E = ${fig(E6, 1)} J`, '20 holes a minute'],
    fields: [watts('power', 'Motor power', power4)],
    hint: hintOf('D06-P004'), slip: '',
    advice: {
      power: wrong('Use P = E / t_c, with t_c in seconds.',
        [E6 * 20, 'You multiplied by 20. First find the time of one cycle, 60/20 s.'], [E6 / 20, 'You divided by the number of holes. Divide by the seconds in one cycle.']),
    },
    methods: solution([
      `One cycle takes 60 / 20 = ${fig(60 / 20, 0)} s.`,
      `The motor power is ${fig(E6, 1)} / ${fig(60 / 20, 0)} = ${sig(power4)} W.`,
    ]), explanation: 'Fewer holes a minute need a smaller motor, because there is longer to store each hole’s energy.' },
  { id: 'D06-P006', kind: 'practice',
    prompt: `A press punches a 25 mm hole in a 10 mm plate, and each hole takes ${fig(E6, 1)} J. Its stroke is 80 mm and it punches 20 holes a minute. The motor is just big enough and gives a steady torque. The flywheel turns fifteen times for each hole, at a middle speed of 300 rev/min. The speed may change by 8 % in total. Find the share of the cycle, the two energies, the inertia and the speeds.`,
    given: [`E = ${fig(E6, 1)} J, t = 10 mm, s = 80 mm`, '20 holes a minute, 15 flywheel turns a hole', 'ω_mid = 300 rev/min', '8 % in total'],
    fields: [share('share', 'Share of the cycle', P006_RUN.dutyFraction), joules('motor', 'Energy from the motor during the punch', P006_RUN.motorEnergyDuringOperationJ),
      joules('flywheel', 'Energy the flywheel gives', P006_RUN.flywheelEnergyJ), kgm2('inertia', 'Flywheel inertia', P006_INERTIA),
      revMin('before', 'Speed before the punch', fast6), revMin('after', 'Speed after the punch', slow6)],
    hint: hintOf('D06-P006'), slip: '',
    advice: {
      share: wrong('Use f = t / (2s).', [2 * P006_RUN.dutyFraction, 'The ram goes down and back up, so the travel is 2s.']),
      motor: wrong('A motor just big enough, with a steady torque, gives f E during the punch.', [2 * P006_RUN.motorEnergyDuringOperationJ, 'The share was t / s. It is t / (2s).']),
      flywheel: wrong('Take the motor’s part from the energy of the hole.', [run({ ...P006_PARAMS, operation: punchOf(25, 10, 350, 40) }).flywheelEnergyJ, 'The share was t / s. It is t / (2s).']),
      inertia: wrong('Use I = ΔE / (ω² C_s), with ω in rad/s and C_s = 0.08.',
        [inertia(E6, w(300), 0.08), 'You gave the flywheel the whole energy of the hole. The motor gives part of it.'],
        [inertia(P006_RUN.flywheelEnergyJ, w(300), 0.04), 'That uses 4 % as the whole change. The change is 8 % in total.'],
        [inertia(P006_RUN.flywheelEnergyJ, 300, 0.08), 'The speed went in as rev/min. Turn it into rad/s.']),
      before: wrong('The speed before the punch is the middle speed plus half the change.', [300 * 1.08, '8 % in total is 4 % each side, not 8 %.']),
      after: wrong('The speed after the punch is the middle speed less half the change.', [300 * 0.92, '8 % in total is 4 % each side, not 8 %.']),
    },
    methods: solution([
      `The share is f = 10 / 160 = ${fig(P006_RUN.dutyFraction, 4)}.`,
      `The motor gives ${fig(P006_RUN.dutyFraction, 4)} × ${fig(E6, 1)} = ${fig(P006_RUN.motorEnergyDuringOperationJ, 2)} J during the punch.`,
      `The flywheel gives ${fig(E6, 1)} − ${fig(P006_RUN.motorEnergyDuringOperationJ, 2)} = ${fig(P006_RUN.flywheelEnergyJ, 1)} J, or ${sig(P006_RUN.flywheelEnergyJ)} J to four figures.`,
      `The middle speed is ${fig(w(300), 3)} rad/s, and its square is ${fig(squared(w(300)), 2)} rad²/s².`,
      `The inertia is ${fig(P006_RUN.flywheelEnergyJ, 1)} / (${fig(squared(w(300)), 2)} × 0.08) = ${sig(P006_INERTIA)} kg·m².`,
      `The change is 8 % of 300, so the speeds are ${fig(rpm(fast6), 0)} and ${fig(rpm(slow6), 0)} rev/min.`,
    ]), explanation: 'The number of flywheel turns sets the angles, not the inertia. The inertia comes from the energy and the speed.' },
  { id: 'D06-P008', kind: 'practice',
    prompt: 'A machine makes 30 cuts a minute. Each cut takes 3 kJ and lasts 0.4 s. Its flywheel runs at 300 rev/min before a cut and must not fall below 285 rev/min. Find the motor power, the energy from the flywheel and the inertia.',
    given: ['30 cuts a minute', 'E = 3000 J, time of the cut 0.4 s', 'ω₁ = 300 rev/min, ω₂ = 285 rev/min'],
    fields: [watts('power', 'Motor power', run8.motorPowerW), joules('flywheel', 'Energy the flywheel gives', run8.flywheelEnergyJ), kgm2('inertia', 'Flywheel inertia', inertia8)],
    hint: hintOf('D06-P008'), slip: '',
    advice: {
      power: wrong('Use P = E / t_c. One cycle takes 60 / 30 s.', [3000 * 30, 'You multiplied by 30. Divide by the time of one cycle.']),
      flywheel: wrong('Take the motor’s energy during the cut from E.', [3000, 'The motor keeps working during the cut.']),
      inertia: wrong('Use I = 2 ΔE / (ω₁² − ω₂²), with speeds in rad/s.',
        [inertiaBetween(3000, from8, to8), `You used the whole 3000 J. The motor gives ${fig(run8.motorEnergyDuringOperationJ, 0)} J of it.`],
        [inertiaBetween(run8.flywheelEnergyJ, 300, 285), 'The speeds went in as rev/min. Turn them into rad/s.']),
    },
    methods: solution([
      `One cycle takes 2 s, so the motor power is 3000 / 2 = ${fig(run8.motorPowerW, 0)} W.`,
      `During the cut the motor gives ${fig(run8.motorPowerW, 0)} × 0.4 = ${fig(run8.motorEnergyDuringOperationJ, 0)} J.`,
      `The flywheel gives 3000 − ${fig(run8.motorEnergyDuringOperationJ, 0)} = ${fig(run8.flywheelEnergyJ, 0)} J.`,
      `The speeds are ${fig(from8, 3)} and ${fig(to8, 3)} rad/s.`,
      `Their squares are ${fig(squared(from8), 2)} and ${fig(squared(to8), 2)} rad²/s².`,
      `The inertia is 2 × ${fig(run8.flywheelEnergyJ, 0)} / ${fig(squared(from8) - squared(to8), 2)} = ${sig(inertia8)} kg·m².`,
    ]), explanation: 'A smaller allowed drop, with the same energy, would need a heavier flywheel.' },
  { id: 'D06-P010', kind: 'practice',
    prompt: 'A riveting machine has a 1.5 kW motor. Each rivet takes 5 kJ in 0.5 s. Its flywheel of 20 kg·m² runs at 300 rev/min before a rivet. Find the energy from the flywheel, the speed after, the time to refill and the most rivets an hour.',
    given: ['P = 1500 W, E = 5000 J, t_op = 0.5 s', 'I = 20 kg·m², ω₁ = 300 rev/min'],
    fields: [joules('flywheel', 'Energy the flywheel gives', run10.flywheelEnergyJ), revMin('after', 'Speed after the rivet', after10),
      seconds('recharge', 'Time to refill the flywheel', recharge10), field('rate', 'Most rivets an hour', '', rate10, 0.5)],
    hint: hintOf('D06-P010'), slip: '',
    advice: {
      flywheel: wrong('Take the motor’s energy during the rivet from E.', [5000, 'The motor keeps working during the rivet.']),
      after: wrong('Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s.', [rpm(after(before10, 5000, 20)), 'The whole 5 kJ was taken from the flywheel. The motor gives part of it.']),
      recharge: wrong('The motor puts back ΔE at P.', [5000 / 1500, 'You refilled the whole 5 kJ. Refill only what the flywheel gave.']),
      rate: wrong('One rivet needs a cycle of at least E / P seconds.', [3600 / recharge10, 'You counted only the refill time. The rivet itself takes time too.']),
    },
    methods: solution([
      `During the rivet the motor gives 1500 × 0.5 = ${fig(run10.motorEnergyDuringOperationJ, 0)} J, so the flywheel gives ${fig(run10.flywheelEnergyJ, 0)} J.`,
      `The speed before is ${fig(before10, 3)} rad/s, and its square is ${fig(squared(before10), 2)} rad²/s².`,
      `The square after is ${fig(squared(before10), 2)} − 2 × ${fig(run10.flywheelEnergyJ, 0)} / 20 = ${fig(squared(after10), 2)} rad²/s².`,
      `The speed after is ${fig(after10, 3)} rad/s, that is ${sig(rpm(after10))} rev/min.`,
      `The time to refill is ${fig(run10.flywheelEnergyJ, 0)} / 1500 = ${sig(recharge10)} s.`,
      `The cycle is at least ${sig(value(run10.cycleTimeS))} s, so at most 3600 / ${sig(value(run10.cycleTimeS))} = ${sig(rate10)} rivets an hour.`,
    ]), explanation: 'The motor’s power, not the flywheel, sets the number of rivets an hour.' },
  { id: 'D06-P012', kind: 'practice',
    prompt: `A press has a flywheel of ${fig(inertia12, 5)} kg·m², which is at 300 rev/min when a punch starts. The punch load is a flat pulse of ${fig(value(run12.pulseTorqueNm), 2)} N·m over ${fig(value(run12.operationAngleRad) / DEG, 1)}° of flywheel angle. The motor, just big enough for the press, gives a steady torque of ${fig(value(run12.motorTorqueNm), 2)} N·m. The punch takes ${fig(run12.flywheelEnergyJ, 1)} J from the flywheel. Find the energy the flywheel holds, the angle where it stops and the smallest inertia that gets through.`,
    given: [`I = ${fig(inertia12, 5)} kg·m², ω = 300 rev/min`, `energy the flywheel must give ${fig(run12.flywheelEnergyJ, 1)} J`,
      `punch torque ${fig(value(run12.pulseTorqueNm), 2)} N·m, motor torque ${fig(value(run12.motorTorqueNm), 2)} N·m`, `punch angle ${fig(value(run12.operationAngleRad) / DEG, 1)}°`],
    fields: [joules('held', 'Energy the flywheel holds', held12), degreesOf('stall', 'Flywheel angle where it stops', stall12), kgm2('smallest', 'Smallest inertia that gets through', smallest12)],
    hint: hintOf('D06-P012'), slip: '',
    advice: {
      held: wrong('Use ½ I ω², with ω in rad/s.', [2 * held12, 'The half is missing.']),
      stall: wrong('Divide the energy held by the net torque, then turn radians into degrees.',
        [held12 / value(run12.pulseTorqueNm) / DEG, 'You divided by the punch torque alone. The motor helps: take its torque from the punch torque.']),
      smallest: wrong('It gets through only if ½ I ω₁² > ΔE.', [(2 * E6) / squared(w(300)), 'You used the whole energy of the hole. The motor gives part of it.']),
    },
    methods: solution([
      `The speed is ${fig(w(300), 3)} rad/s, so the flywheel holds ½ × ${fig(inertia12, 5)} × ${fig(squared(w(300)), 2)} = ${sig(held12)} J.`,
      `The net braking torque is ${fig(value(run12.pulseTorqueNm), 2)} − ${fig(value(run12.motorTorqueNm), 2)} = ${fig(net12, 2)} N·m.`,
      `It stops after ${fig(held12, 2)} / ${fig(net12, 2)} = ${fig(stall12, 3)} rad, that is ${sig(stall12 / DEG)}°.`,
      `From ½ I ω₁² > ΔE, the inertia must be more than 2 × ${fig(run12.flywheelEnergyJ, 1)} / ${fig(squared(w(300)), 2)} = ${sig(smallest12)} kg·m².`,
    ]), explanation: `It stops after ${fig((100 * stall12) / value(run12.operationAngleRad), 2)} % of the punch, so the hole is left unfinished.` },
];

export const items: readonly GearProblem[] = [
  { id: 'D06-P101', kind: 'item', lo: 'LO1',
    prompt: 'A 16 mm hole is punched in an 8 mm plate of shear strength 400 MPa. Find the energy of one hole.',
    given: ['d = 16 mm, t = 8 mm', 'τ = 400 MPa'],
    fields: [joules('energy', 'Energy of one hole', p101.energyPerOperationJ)],
    hint: hintOf('D06-P101'), slip: '',
    advice: {
      energy: wrong('Use E = ½ τ π d t², with lengths in metres.',
        [2 * p101.energyPerOperationJ, 'The force falls to zero as the punch goes through. Use half the largest force.'],
        [force(punchOf(8, 8, 400, 60)).energyPerOperationJ, 'You used the radius. The edge of the hole is π times the diameter.']),
    },
    methods: solution([
      `The sheared area is π × 0.016 × 0.008 = ${fig(area101, 7)} m².`,
      `The largest force is 4 × 10⁸ × ${fig(area101, 8)} N, that is ${fig(p101.largestForceN / 1000, 2)} kN.`,
      `The energy is ½ × ${fig(p101.largestForceN / 1000, 2)} kN × 0.008 m = ${sig(p101.energyPerOperationJ)} J.`,
    ]), explanation: 'A thin plate and a small hole need little energy.' },
  { id: 'D06-P102', kind: 'item', lo: 'LO2',
    prompt: 'Each hole takes 1.2 kJ. The press makes 45 holes a minute. Find the motor power.',
    given: ['E = 1200 J', '45 holes a minute'],
    fields: [watts('power', 'Motor power', power102)],
    hint: hintOf('D06-P102'), slip: '',
    advice: { power: wrong('Use P = E / t_c.', [1200 * 45, '45 holes a minute is one hole every 60/45 s.'], [1200 / 45, 'You divided by 45. Divide by the seconds in one cycle.']) },
    methods: solution([
      `One cycle takes 60 / 45 s, a little over ${fig(Math.floor(1000 * (60 / 45)) / 1000, 3)} s.`,
      `The motor power is 1200 × 45 / 60 = ${fig(power102, 0)} W.`,
    ]), explanation: 'At 45 holes a minute the motor has less time for each hole, so it must be bigger.' },
  { id: 'D06-P103', kind: 'item', lo: 'LO2',
    prompt: 'A hole takes 1800 J. The punching takes 8 % of the cycle. The motor is just big enough and gives a steady torque. How much energy comes from the motor during the punch, and how much from the flywheel?',
    given: ['E = 1800 J', 'f = 0.08'],
    fields: [joules('motor', 'From the motor during the punch', run103.motorEnergyDuringOperationJ), joules('flywheel', 'From the flywheel', run103.flywheelEnergyJ)],
    hint: hintOf('D06-P103'), slip: '',
    advice: {
      motor: wrong('A motor just big enough, with a steady torque, gives f E during the punch.', [0, 'The motor keeps working during the punch.']),
      flywheel: wrong('Take the motor’s part from 1800 J.', [1800, 'The motor keeps working during the punch.']),
    },
    methods: solution([
      `The motor, just big enough and with a steady torque, gives 0.08 × 1800 = ${fig(run103.motorEnergyDuringOperationJ, 0)} J.`,
      `The flywheel gives 1800 − ${fig(run103.motorEnergyDuringOperationJ, 0)} = ${fig(run103.flywheelEnergyJ, 0)} J.`,
    ]), explanation: 'Most of the work of each hole comes from the flywheel.' },
  { id: 'D06-P104', kind: 'item', lo: 'LO3',
    prompt: 'A hole takes 2350 J, and the motor gives 190 J of it during the punch. Size the flywheel for a change of 6 % in total about a middle speed of 220 rev/min.',
    given: ['E = 2350 J, from the motor during the punch 190 J', 'ω_mid = 220 rev/min', '6 % in total'],
    fields: [kgm2('inertia', 'Flywheel inertia', inertia104)],
    hint: hintOf('D06-P104'), slip: '',
    advice: {
      inertia: wrong('Use I = ΔE / (ω² C_s).',
        [inertia(2350, mid104, 0.06), 'The motor gives some of the energy during the punch. Use the flywheel’s share.'],
        [inertia(run104.flywheelEnergyJ, mid104, 0.03), 'That uses 3 % as the whole change. The change is 6 % in total.']),
    },
    methods: solution([
      `The flywheel gives 2350 − 190 = ${fig(run104.flywheelEnergyJ, 0)} J.`,
      `The speed is ${fig(mid104, 3)} rad/s, and its square is ${fig(squared(mid104), 2)} rad²/s².`,
      `The product of that square and 0.06 is ${fig(squared(mid104) * 0.06, 3)} rad²/s².`,
      `The inertia is ${fig(run104.flywheelEnergyJ, 0)} / ${fig(squared(mid104) * 0.06, 3)} = ${sig(inertia104)} kg·m².`,
    ]), explanation: 'A smaller allowed change needs a much heavier flywheel.' },
  { id: 'D06-P105', kind: 'item', lo: 'LO1',
    prompt: 'The plate goes from 10 mm to 15 mm. The hole stays the same. By what factor does the energy of a hole change?',
    given: ['old t = 10 mm, new t = 15 mm', 'same hole, same plate metal'],
    fields: [share('factor', 'Energy of the new hole divided by the old', factor105)],
    hint: hintOf('D06-P105'), slip: '',
    advice: {
      factor: wrong('The energy grows with the thickness squared.',
        [15 / 10, 'Both the force and the distance grow with the thickness.'], [(15 / 10) ** 3, 'The energy grows with the square of the thickness, not the cube.']),
    },
    methods: solution([
      `The thickness grows by 15 / 10 = ${fig(15 / 10, 1)}.`,
      `The force and the distance both grow by ${fig(15 / 10, 1)}, so the energy grows by ${fig(15 / 10, 1)} × ${fig(15 / 10, 1)} = ${fig(factor105, 2)}.`,
    ]), explanation: 'A small step in thickness is a big step in energy.' },
  { id: 'D06-P106', kind: 'item', lo: 'LO4',
    prompt: 'A machine has a 1.8 kW motor. Each operation takes 6 kJ in 0.6 s. The flywheel of 25 kg·m² runs at 280 rev/min before it. Find the speed after the operation and the time to refill the flywheel.',
    given: ['P = 1800 W, E = 6000 J, t_op = 0.6 s', 'I = 25 kg·m², ω₁ = 280 rev/min'],
    fields: [revMin('after', 'Speed after the operation', after106), seconds('recharge', 'Time to refill the flywheel', recharge106)],
    hint: hintOf('D06-P106'), slip: '',
    advice: {
      after: wrong('Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s.', [rpm(after(w(280), 6000, 25)), 'The motor keeps working during the operation: the flywheel gives 6000 − 1800 × 0.6 J.']),
      recharge: wrong('The motor puts back what the flywheel gave, at P.', [6000 / 1800, 'You refilled the whole 6 kJ. Refill only what the flywheel gave.']),
    },
    methods: solution([
      `The motor gives 1800 × 0.6 = ${fig(run106.motorEnergyDuringOperationJ, 0)} J, so the flywheel gives ${fig(run106.flywheelEnergyJ, 0)} J.`,
      `The speed before is ${fig(w(280), 3)} rad/s, and its square is ${fig(squared(w(280)), 2)} rad²/s².`,
      `The square after is ${fig(squared(w(280)), 2)} − 2 × ${fig(run106.flywheelEnergyJ, 0)} / 25 = ${fig(squared(after106), 2)} rad²/s².`,
      `The speed after is ${fig(after106, 3)} rad/s, that is ${sig(rpm(after106))} rev/min.`,
      `The motor puts back ${fig(run106.flywheelEnergyJ, 0)} J in ${fig(run106.flywheelEnergyJ, 0)} / 1800 = ${sig(recharge106)} s.`,
    ]), explanation: 'The flywheel has lost about a quarter of its speed, and the motor must now restore it.' },
  { id: 'D06-P107', kind: 'item', lo: 'LO4',
    prompt: `Part 1. A press has a flywheel of 3.5 kg·m², which is at 230 rev/min when a punch starts. The punch load is a flat pulse of ${fig(punch107, 0)} N·m over ${fig(value(run107.operationAngleRad) / DEG, 1)}° of flywheel angle, the motor gives a steady torque of ${fig(motor107, 0)} N·m, and the punch takes ${fig(run107.flywheelEnergyJ, 1)} J from the flywheel. Will it finish the hole? Give the energy the flywheel holds, the angle where it stops and the smallest inertia that gets through. Part 2. Another press has a motor of 400 W and punches one hole every 3 s. Each hole takes 1400 J. How much energy is it short in each cycle?`,
    given: [`Part 1: I = 3.5 kg·m², ω = ${fig(w107, 3)} rad/s`, `energy the flywheel must give ${fig(run107.flywheelEnergyJ, 1)} J`,
      `punch torque ${fig(punch107, 0)} N·m, motor torque ${fig(motor107, 0)} N·m, punch angle ${fig(value(run107.operationAngleRad) / DEG, 1)}°`, 'Part 2: motor 400 W, one hole every 3 s, E = 1400 J'],
    fields: [choice('finishes', 'Will it finish the hole?', ['yes, because it is spinning', 'no, because it holds less than the punch takes from it'], held107 < run107.flywheelEnergyJ ? 1 : 0),
      joules('held', 'Energy the flywheel holds', held107), degreesOf('stall', 'Flywheel angle where it stops', stall107), kgm2('smallest', 'Smallest inertia that gets through', smallest107),
      joules('short', 'Part 2: energy short in each cycle', short107)],
    hint: hintOf('D06-P107'), slip: '',
    advice: {
      finishes: ['Compare the energy it holds with the energy the punch takes from it.', ''],
      held: wrong('Use ½ I ω².'),
      stall: wrong('Divide the energy held by the net braking torque, punch less motor, then turn radians into degrees.',
        [held107 / punch107 / DEG, 'You divided by the punch torque alone. The motor helps during the punch.']),
      smallest: wrong('It gets through only if ½ I ω₁² > ΔE.', [(2 * P107_ENERGY_J) / squared(w107), 'You used the whole energy of the hole. The motor gives part of it.']),
      short: wrong('The motor gives P t_c in one cycle. The shortfall is E less that.', [1400 - 400, 'You left out the time. In 3 s a 400 W motor gives 1200 J.']),
    },
    methods: solution([
      `The flywheel holds ½ × 3.5 × ${fig(squared(w107), 2)} = ${sig(held107)} J.`,
      `The punch takes ${fig(run107.flywheelEnergyJ, 1)} J from it, which is more, so it stops.`,
      `The net braking torque is ${fig(punch107, 0)} − ${fig(motor107, 0)} = ${fig(punch107 - motor107, 0)} N·m. It stops after ${fig(held107, 1)} / ${fig(punch107 - motor107, 0)} = ${fig(stall107, 3)} rad, that is ${sig(stall107 / DEG)}° of the ${fig(value(run107.operationAngleRad) / DEG, 1)}°.`,
      `From ½ I ω₁² > ΔE, the inertia must be more than 2 × ${fig(run107.flywheelEnergyJ, 1)} / ${fig(squared(w107), 2)} = ${sig(smallest107)} kg·m².`,
      `In part 2 the motor gives 400 × 3 = ${fig(400 * 3, 0)} J a cycle, so it is short by 1400 − ${fig(400 * 3, 0)} = ${fig(short107, 0)} J.`,
    ]), explanation: `The first press stops about ${fig(10 * Math.round((10 * stall107) / value(run107.operationAngleRad)), 0)} % of the way through the punch, so it needs a much heavier flywheel. The second needs a bigger motor, because no flywheel makes up its shortfall.` },
  { id: 'D06-P108', kind: 'item', lo: 'LO3',
    prompt: 'A press punches every 2.5 s with a motor just big enough, giving a steady torque. The punching takes 0.25 s. A hole takes 2 kJ. The flywheel turns 9 times a cycle. A solution says: “The punch covers 36° of the crank, and the cycle is 3240° of the flywheel, so the motor gives 2000 × 36/3240 = 22.2 J during the punch.” Find the error and the right value.',
    given: ['t_c = 2.5 s, punching 0.25 s', 'E = 2000 J', '9 flywheel turns a cycle'],
    fields: [choice('error', 'What is wrong?', ['the crank angle and the flywheel angle are on different shafts', 'the motor gives nothing during the punch', 'the energy of the hole should be halved'], 0),
      joules('motor', 'Energy from the motor during the punch', motor108)],
    hint: hintOf('D06-P108'), slip: '',
    advice: {
      error: ['', 'The motor keeps working all the time.', 'The energy of the hole is given as 2 kJ. Do not change it.'],
      motor: wrong('A motor just big enough, with a steady torque, gives its share of the energy: f E with f = 0.25 / 2.5.',
        [(2000 * 36) / 3240, 'Measure both angles on the same shaft, or use the times.'], [2000 - motor108, 'That is the flywheel’s part. The question asks for the motor’s.']),
    },
    methods: solution([
      `The share of the cycle is 0.25 / 2.5 = ${fig(0.25 / 2.5, 1)}.`,
      `On the crank it is 36 / 360 = ${fig(36 / 360, 1)}, and on the flywheel 324 / 3240 = ${fig(324 / 3240, 1)}.`,
      `The motor gives ${fig(motor108 / 2000, 1)} × 2000 = ${fig(motor108, 0)} J during the punch.`,
    ]), explanation: 'The times and the angles on one shaft always give the same share here.' },
];
