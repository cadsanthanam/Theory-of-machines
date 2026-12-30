// V04 written problems: four worked examples, four practice problems and eight questions, two for each objective. The wording is
// draft/content.md; every number a learner reads or is marked against is computed here from model.ts and checked against
// draft/fixtures.json by tests/content.test.ts. An answer is accepted within atol + 1 % of its value (topic SSOT 3.6).
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { GRAVITY_M_S2, naturalFrequency } from '../V01-free-undamped-vibration/model';
import { evaluate, outOfBalanceForceN, ratiosAt } from './model';
import type { BaseParameters, DesignInput, ForceParameters } from './model';
import { fig, ok, sig, solved as solve, toRad, toRpm } from './view';

const force = (massKg: number, stiffnessNPerM: number, dampingNsPerM: number, forceAmplitudeN: number, speedRadPerS: number): ForceParameters =>
  ({ variant: 'force', massKg, stiffnessNPerM, dampingNsPerM, forceAmplitudeN, speedRadPerS });
const base = (massKg: number, stiffnessNPerM: number, dampingNsPerM: number, baseAmplitudeM: number, speedRadPerS: number): BaseParameters =>
  ({ variant: 'base', massKg, stiffnessNPerM, dampingNsPerM, baseAmplitudeM, speedRadPerS });
const design = (massKg: number, speedRadPerS: number, requiredTransmissibility: number, designDampingRatio = 0): DesignInput =>
  ({ massKg, speedRadPerS, requiredTransmissibility, designDampingRatio });
const hz = (f: number) => 2 * Math.PI * f;

/** The out-of-balance of worked example 1: a small mass times its distance from the axis, in kg·m. */
export const OUT_OF_BALANCE = 0.02;
const w1 = toRad(1500), f1 = outOfBalanceForceN(OUT_OF_BALANCE, w1);
export const CASES = {
  P001: force(200, 320_000, 800, f1, w1),
  P002: [150, toRpm(Math.SQRT2 * 20), 600].map((rpm) => [400, 2000].map((c) => force(100, 40_000, c, 200, toRad(rpm)))),
  P003: design(80, toRad(1500), 0.1), P004: base(2, 800, 16, 0.002, 50),
  P005: force(50, 180_000, 600, 300, toRad(1440)), P006: force(50, 180_000, 600, 300, toRad(720)), P007: design(120, toRad(960), 0.15), P008: base(5, 4500, 60, 0.0015, hz(12)),
  P101: force(150, 600_000, 1200, 400, toRad(1800)), P102: force(60, 96_000, 480, 250, hz(15)), P102slip: force(60, 96_000, 480, 250, 15),
  P103: [180, 300, 420, 900].map((rpm) => force(40, 36_000, 240, 100, toRad(rpm))), P105: design(250, toRad(1200), 0.1),
  P107: base(3, 2700, 36, 0.001, hz(20)), P108: base(1.5, 600, 12, 0.003, 15),
} as const;
export const P106 = { staticDeflectionM: 0.005, speedRadPerS: toRad(1000) } as const;

const mm = (v: number) => sig(1000 * v);
const kn = (v: number) => sig(v / 1000);
const designed = (d: DesignInput) => ok(evaluate(d));
/** The dampers that give a damping ratio on mounts of this stiffness. */
const dampersFor = (massKg: number, stiffnessNPerM: number, zeta: number) => zeta * solve(force(massKg, stiffnessNPerM, 0, 1, 1)).criticalDampingNsPerM;

const RTOL = 0.01;
/** A marked number: right within atol (in the unit of the field) plus 1 %. */
const ans = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number) => num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
const share = (id: string, label: string, v: number) => ans(id, label, '', v, 3, 0.0005);
const newton = (id: string, label: string, v: number, decimals = 1) => ans(id, label, 'N', v, decimals, 0.05);
const isolation = (v: number) => ans('iso', 'Isolation', '%', v, 0, 0.5);
const millimetre = (id: string, label: string, metres: number, decimals: number) => ans(id, label, 'mm', 1000 * metres, decimals, 0.001);
const stiffness = (metresNewtons: number, decimals = 0) => ans('k', 'Total mount stiffness k', 'kN/m', metresNewtons / 1000, decimals, 0.001);
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });

/** Two hints for each practice problem and question, shown one at a time. */
export const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  'V04-P005': ['Turn rev/min into rad/s: ω = 1440 × 2π/60.', 'r is above √2, so the mounts isolate. Use the TR formula, not MF.'],
  'V04-P006': ['Find 1.41 ωn in rev/min and compare.', 'Below that speed TR is more than 1.'],
  'V04-P007': ['85 % isolation means TR = 0.15.', 'r = √(1 + 1/TR), then ωn = ω/r and k = m ωn².'],
  'V04-P008': ['12 Hz is 75.4 rad/s.', 'X/Y is TR, and Z/Y = r² × MF.'],
  'V04-P101': ['r = ω/ωn and ζ = c/(2√(k m)).', 'TR = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²).'],
  'V04-P102': ['Turn 15 Hz into rad/s first.', 'Then r = ω/ωn.'],
  'V04-P103': ['Find the natural speed and multiply by 1.41.', 'The mounts help only above that speed.'],
  'V04-P104': ['Compare r with √2.', 'Above √2 more damping passes more force.'],
  'V04-P105': ['90 % isolation means TR = 0.1, and r = √(1 + 1/TR).', 'ωn = ω/r, k = m ωn² and δst = g/ωn².'],
  'V04-P106': ['ωn = √(g/δst), with δst in metres.', 'TR = 1/(r² − 1), and isolation = (1 − TR) × 100 %.'],
  'V04-P107': ['X/Y = TR.', 'Z/Y = r² × MF, and the gap between instrument and bench changes by z.'],
  'V04-P108': ['r is below √2: will X be more or less than Y?', 'X/Y = TR and Z/Y = r² × MF.'],
};
const hinted = (id: string) => ({ id, figure: 'hints-' + id });

// The values of the problems, all from the model.
const p1 = solve(CASES.P001), p1x0 = f1 / CASES.P001.stiffnessNPerM, p1across = 2 * p1.dampingRatio * p1.frequencyRatio, p1inPhase = 1 - p1.frequencyRatio ** 2;
const p2 = CASES.P002.map((pair) => pair.map(solve)), p2wn = p2[0]![0]!.naturalFrequencyRadPerS;
const p3 = designed(CASES.P003), p3damped = designed({ ...CASES.P003, designDampingRatio: 0.05 });
const p3c = dampersFor(80, p3.stiffnessNPerM, 0.05);
/** Worked example 3 as a running machine, without and with its damper: what the lab draws and what the example prints. The problem
 *  gives no shaking force, so 100 N stands for it. */
export const P003_LAB = [force(80, p3.stiffnessNPerM, 0, 100, CASES.P003.speedRadPerS), force(80, p3.stiffnessNPerM, p3c, 100, CASES.P003.speedRadPerS)] as const;
const p3check = solve(P003_LAB[1]);
const p3across = 2 * 0.05 * p3check.frequencyRatio, p3inPhase = p3check.frequencyRatio ** 2 - 1;
const p3slips = [designed({ ...CASES.P003, requiredTransmissibility: 0.1 / 0.9 }), CASES.P003.massKg * (CASES.P003.speedRadPerS * 0.1) ** 2] as const;
const p4 = solve(CASES.P004), p4size = Math.hypot(1 - p4.frequencyRatio ** 2, 2 * p4.dampingRatio * p4.frequencyRatio), y4 = CASES.P004.baseAmplitudeM;
const p5 = solve(CASES.P005), p6 = solve(CASES.P006);
const p7 = designed(CASES.P007), p7damped = designed({ ...CASES.P007, designDampingRatio: 0.08 });
const p7slip = designed({ ...CASES.P007, requiredTransmissibility: 0.85 });
const p7check = solve(force(120, p7.stiffnessNPerM, dampersFor(120, p7.stiffnessNPerM, 0.08), 100, CASES.P007.speedRadPerS));
const p8 = solve(CASES.P008), y8 = CASES.P008.baseAmplitudeM;
const a1 = solve(CASES.P101), a2 = solve(CASES.P102), a2slip = solve(CASES.P102slip), a3 = CASES.P103.map(solve);
const a4 = [3, 1].map((r) => [0.05, 0.3].map((z) => ratiosAt(r, z).transmissibility));
const a5 = designed(CASES.P105), a5slipRoot = designed({ ...CASES.P105, requiredTransmissibility: 0.1 / 0.9 }), a5slipStopped = designed({ ...CASES.P105, requiredTransmissibility: 0.9 });
/** Any machine with this natural frequency and damping ratio, at the speed of question 6: 1 kg on the stiffness ωn². */
const sunk = (wn: number, zeta: number) => solve(force(1, wn * wn, dampersFor(1, wn * wn, zeta), 1, P106.speedRadPerS));
// ωn = √(g/δst): V01's √(stiffness/inertia) with g over δst.
const a6wn = naturalFrequency(GRAVITY_M_S2, P106.staticDeflectionM), a6 = sunk(a6wn, 0), a6r = a6.frequencyRatio;
const a7 = solve(CASES.P107), a8 = solve(CASES.P108);

const P001: GearProblem = {
  id: 'V04-P001', kind: 'worked', figure: 'case-P001',
  prompt: 'A machine on mounts. A machine of 200 kg stands on mounts of total stiffness 320 kN/m and total damping 800 N·s/m. It runs at 1500 rev/min and has an out-of-balance mᵤe of 0.02 kg·m (a small mass mᵤ at a distance e from the axis). Find the shaking force, the transmissibility and the force on the floor.',
  given: ['m = 200 kg', 'k = 320 kN/m', 'c = 800 N·s/m', '1500 rev/min', 'mᵤe = 0.02 kg·m'],
  fields: [newton('F0', 'Shaking force F₀', f1, 0), ans('TR', 'Transmissibility TR', '', p1.transmissibility!, 4, 0.0005), newton('FT', 'Force on the floor', p1.floorForceAmplitudeN!), isolation(p1.isolationPercent!),
    millimetre('X', 'Swing of the machine', p1.machineSwingM!, 3)],
  methods: [{ name: 'Solution', steps: [
    `ω = 1500 × 2π/60 = ${sig(w1)} rad/s (${sig(w1 / (2 * Math.PI))} Hz).`,
    `The shaking force of an out-of-balance is mᵤe ω² = 0.02 × ${fig(w1, 1)}² = ${fig(f1, 0)} N. (Where this comes from is taught with balancing; here it only gives the size of the force.)`,
    `ωn = √(320 000/200) = ${sig(p1.naturalFrequencyRadPerS)} rad/s; cc = 2√(k m) = ${fig(p1.criticalDampingNsPerM, 0)} N·s/m; ζ = 800/${fig(p1.criticalDampingNsPerM, 0)} = ${sig(p1.dampingRatio)}; r = ${fig(w1, 1)}/${fig(p1.naturalFrequencyRadPerS, 1)} = ${sig(p1.frequencyRatio)}, above √2, so the mounts isolate.`,
    `2ζr = ${sig(p1across)} and 1 − r² = ${fig(p1inPhase, 2)}, so TR = √(1 + ${sig(p1across)}²)/√(${fig(-p1inPhase, 2)}² + ${sig(p1across)}²) = ${fig(Math.hypot(1, p1across), 3)}/${fig(Math.hypot(p1inPhase, p1across), 2)} = ${sig(p1.transmissibility!)}.`,
    `FT = TR × F₀ = ${sig(p1.transmissibility!)} × ${fig(f1, 0)} = ${sig(p1.floorForceAmplitudeN!)} N; isolation (1 − ${sig(p1.transmissibility!)}) × 100 = ${fig(p1.isolationPercent!, 0)} %.`,
    `The machine itself: X₀ = F₀/k = ${mm(p1x0)} mm and MF = 1/${fig(Math.hypot(p1inPhase, p1across), 2)} = ${sig(p1.magnificationFactor!)}, so it swings ${mm(p1.machineSwingM!)} mm.`,
    `A trap: the spring force alone, k X = ${sig(p1.springPartN!)} N, leaves out the dampers. The floor force lags the shaking force by ${fig(p1.floorForceLagDeg!, 1)}°.`,
    `What it means: the mounts keep ${fig(p1.isolationPercent!, 0)} % of the shaking away from the floor, because the machine runs nearly four times faster than its natural frequency on them.`,
  ] }], slip: '', explanation: '',
};

const at = (speed: number, damper: number) => p2[speed]![damper]!;
const P002: GearProblem = {
  id: 'V04-P002', kind: 'worked', figure: 'lab-V04-P002',
  prompt: 'Do the mounts help, and does damping help? The machine of the experiment (100 kg on 40 kN/m) has a shaking force of 200 N. Find the force on the floor at 150 rev/min, at 1.41 times the natural speed, and at 600 rev/min, first with the light damper (400 N·s/m) and then with the heavy one (2000 N·s/m).',
  given: ['m = 100 kg', 'k = 40 kN/m', 'F₀ = 200 N', 'c = 400 N·s/m or 2000 N·s/m'],
  fields: [newton('a', '150 rev/min, light damper', at(0, 0).floorForceAmplitudeN!, 0), newton('b', '150 rev/min, heavy damper', at(0, 1).floorForceAmplitudeN!, 0),
    newton('c', '1.41 times the natural speed, either damper', at(1, 0).floorForceAmplitudeN!, 0),
    newton('d', '600 rev/min, light damper', at(2, 0).floorForceAmplitudeN!), newton('e', '600 rev/min, heavy damper', at(2, 1).floorForceAmplitudeN!)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(40 000/100) = ${sig(p2wn)} rad/s = ${fig(toRpm(p2wn), 0)} rev/min, and 1.41 times that is ${sig(toRpm(Math.SQRT2 * p2wn))} rev/min.`,
    `At 150 rev/min r = ${sig(at(0, 0).frequencyRatio)}, below √2: the mounts make it worse. Light damper (ζ = ${sig(at(0, 0).dampingRatio)}): TR = ${sig(at(0, 0).transmissibility!)}, so ${sig(at(0, 0).floorForceAmplitudeN!)} N. Heavy damper (ζ = ${sig(at(0, 1).dampingRatio)}): TR = ${sig(at(0, 1).transmissibility!)}, so ${sig(at(0, 1).floorForceAmplitudeN!)} N. Here the heavy damper helps.`,
    `At ${sig(toRpm(Math.SQRT2 * p2wn))} rev/min r = √2: TR = ${sig(at(1, 0).transmissibility!)} with either damper; the floor feels the whole 200 N.`,
    `At 600 rev/min r = ${sig(at(2, 0).frequencyRatio)}, above √2: light TR = ${sig(at(2, 0).transmissibility!)}, ${sig(at(2, 0).floorForceAmplitudeN!)} N, isolation ${fig(at(2, 0).isolationPercent!, 0)} %; heavy TR = ${sig(at(2, 1).transmissibility!)}, ${sig(at(2, 1).floorForceAmplitudeN!)} N, isolation ${fig(at(2, 1).isolationPercent!, 0)} %. Here the heavy damper hurts.`,
    'What it means: whether the mounts help, and whether damping helps, depends only on which side of 1.41 ωn the machine runs.',
  ] }], slip: '', explanation: '',
};

const P003: GearProblem = {
  id: 'V04-P003', kind: 'worked', figure: 'lab-V04-P003',
  prompt: 'Choose the mounts. A machine of 80 kg runs at 1500 rev/min. No more than one tenth of its shaking force may reach the floor. Neglecting damping, find the total mount stiffness and how far the machine sinks. Then check with ζ = 0.05.',
  given: ['m = 80 kg', '1500 rev/min', 'at most TR = 0.1', 'damping neglected, then ζ = 0.05'],
  fields: [stiffness(p3.stiffnessNPerM), millimetre('d', 'Static deflection δst', p3.staticDeflectionM, 2), share('TR', 'TR with ζ = 0.05', p3check.transmissibility!)],
  methods: [{ name: 'Solution', steps: [
    `ω = ${sig(CASES.P003.speedRadPerS)} rad/s and TR = 0.1.`,
    `With damping neglected, TR = 1/(r² − 1), so r² = 1 + 1/TR = 11 and r = √11 = ${sig(p3.requiredRatio)}.`,
    `ωn = ω/r = ${fig(CASES.P003.speedRadPerS, 1)}/${fig(p3.requiredRatio, 3)} = ${sig(p3.targetNaturalFrequencyRadPerS)} rad/s (${sig(p3.targetNaturalFrequencyRadPerS / (2 * Math.PI))} Hz).`,
    `k = m ωn² = 80 × ${fig(p3.targetNaturalFrequencyRadPerS, 2)}² = ${kn(p3.stiffnessNPerM)} kN/m.`,
    `δst = g/ωn² = ${fig(GRAVITY_M_S2, 3)}/${fig(p3.targetNaturalFrequencyRadPerS, 2)}² = ${mm(p3.staticDeflectionM)} mm, the same as m g/k.`,
    `Check with ζ = 0.05 (dampers c = 0.05 × 2√(k m) = ${fig(p3c, 0)} N·s/m): 2ζr = ${sig(p3across)} and TR = √(1 + ${sig(p3across)}²)/√(${sig(p3inPhase)}² + ${sig(p3across)}²) = ${sig(p3check.transmissibility!)}, a little over the target: isolation ${fig(p3check.isolationPercent!, 0)} %, not 90 %.`,
    `Allowing for ζ = 0.05 exactly gives r = ${sig(p3damped.requiredRatio)}, k = ${kn(p3damped.stiffnessNPerM)} kN/m and δst = ${mm(p3damped.staticDeflectionM)} mm.`,
    `Traps: r = √(1/TR) gives ${kn(p3slips[0].stiffnessNPerM)} kN/m; r = 1/TR gives ${kn(p3slips[1])} kN/m.`,
    'What it means: a little damping makes the mounts fall just short of the target, so choose them somewhat softer than the short form says.',
  ] }], slip: '', explanation: '',
};

const P004: GearProblem = {
  id: 'V04-P004', kind: 'worked', figure: 'case-P004',
  prompt: 'An instrument on a moving bench. An instrument of 2 kg stands on mounts with k = 800 N/m and c = 16 N·s/m. Its bench moves up and down 2 mm at 50 rad/s. Find the motion of the instrument and the stretch of the mounts.',
  given: ['m = 2 kg', 'k = 800 N/m', 'c = 16 N·s/m', 'bench motion 2 mm at 50 rad/s'],
  fields: [millimetre('X', 'Motion of the instrument X', p4.instrumentSwingM!, 3), millimetre('Z', 'Stretch of the mounts Z', p4.mountStretchM!, 2), newton('F', 'Force in the mounts', p4.mountForceN!, 2)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(800/2) = ${sig(p4.naturalFrequencyRadPerS)} rad/s; cc = ${fig(p4.criticalDampingNsPerM, 0)} N·s/m; ζ = ${sig(p4.dampingRatio)}; r = ${sig(p4.frequencyRatio)}.`,
    `2ζr = ${sig(2 * p4.dampingRatio * p4.frequencyRatio)} and 1 − r² = ${fig(1 - p4.frequencyRatio ** 2, 2)}, so √(${fig(p4.frequencyRatio ** 2 - 1, 2)}² + ${sig(2 * p4.dampingRatio * p4.frequencyRatio)}²) = ${sig(p4size)}.`,
    `X/Y = √(1 + ${sig(2 * p4.dampingRatio * p4.frequencyRatio)}²)/${sig(p4size)} = ${sig(p4.absoluteMotionRatio!)}, so X = ${sig(p4.absoluteMotionRatio!)} × ${fig(1000 * y4, 0)} = ${mm(p4.instrumentSwingM!)} mm.`,
    `Z/Y = r²/${sig(p4size)} = ${sig(p4.frequencyRatio ** 2)}/${sig(p4size)} = ${sig(p4.stretchRatio!)}, so Z = ${mm(p4.mountStretchM!)} mm, more than the bench moves.`,
    `The force in the mounts is m ω² X = 2 × 50² × ${fig(p4.instrumentSwingM!, 6)} = ${sig(p4.mountForceN!)} N.`,
    `A trap: Z = ${fig(1000 * y4, 0)} − ${mm(p4.instrumentSwingM!)} = ${mm(y4 - p4.instrumentSwingM!)} mm subtracts the sizes of two motions that are not in step: the instrument lags the bench by ${fig(p4.motionLagDeg!, 0)}° and the stretch lags it by ${fig(p4.stretchLagDeg!, 0)}°.`,
    'What it means: the instrument is kept still, but its mounts must have room to stretch by more than the bench moves.',
  ] }], slip: '', explanation: '',
};

const P005: GearProblem = {
  ...hinted('V04-P005'), kind: 'practice',
  prompt: 'Mounts that isolate. A machine of 50 kg on mounts with k = 180 kN/m and c = 600 N·s/m runs at 1440 rev/min with a shaking force of 300 N. Find TR, the force on the floor and the isolation.',
  given: ['m = 50 kg', 'k = 180 kN/m', 'c = 600 N·s/m', '1440 rev/min', 'F₀ = 300 N'],
  fields: [share('TR', 'Transmissibility TR', p5.transmissibility!), newton('FT', 'Force on the floor', p5.floorForceAmplitudeN!), isolation(p5.isolationPercent!)],
  advice: {
    TR: wrong('find ωn and ζ, then r, then TR.'),
    FT: wrong('multiply TR by the shaking force.', [p5.springPartN!, 'that is the spring part only. The floor feels the damper part too.']),
    iso: wrong('isolation = (1 − TR) × 100 %.', [100 * p5.transmissibility!, 'that is TR as a percentage. Isolation is 1 − TR.']),
  },
  methods: [{ name: 'Solution', steps: [
    `ω = ${sig(CASES.P005.speedRadPerS)} rad/s (${sig(CASES.P005.speedRadPerS / (2 * Math.PI))} Hz); ωn = ${sig(p5.naturalFrequencyRadPerS)} rad/s; cc = ${fig(p5.criticalDampingNsPerM, 0)} N·s/m; ζ = ${sig(p5.dampingRatio)}; r = ${sig(p5.frequencyRatio)}.`,
    `TR = ${sig(p5.transmissibility!)}; FT = ${sig(p5.floorForceAmplitudeN!)} N; isolation ${fig(p5.isolationPercent!, 0)} %.`,
    `The machine itself swings ${mm(p5.machineSwingM!)} mm.`,
  ] }], slip: '', explanation: `TR = ${sig(p5.transmissibility!)}: the floor feels ${sig(p5.floorForceAmplitudeN!)} N.`,
};

const crossover5 = Math.SQRT2 * p6.naturalFrequencyRadPerS;
const P006: GearProblem = {
  ...hinted('V04-P006'), kind: 'practice',
  prompt: 'The same machine, slower. A machine of 50 kg on mounts with k = 180 kN/m and c = 600 N·s/m, with a shaking force of 300 N, is run at 720 rev/min. Do the mounts help?',
  given: ['m = 50 kg', 'k = 180 kN/m', 'c = 600 N·s/m', 'F₀ = 300 N', '720 rev/min'],
  fields: [choice('help', 'The mounts', ['reduce the force on the floor', 'make it worse'], 1), ans('TR', 'Transmissibility TR', '', p6.transmissibility!, 2, 0.0005), newton('FT', 'Force on the floor', p6.floorForceAmplitudeN!, 0)],
  advice: {
    help: [`720 rev/min is below 1.41 times the natural speed, ${sig(toRpm(crossover5))} rev/min, so TR is more than 1.`, ''],
    TR: wrong('find r, then TR. Below the crossover TR is more than 1.'), FT: wrong('multiply TR by the shaking force.'),
  },
  methods: [{ name: 'Solution', steps: [
    `ω = ${sig(CASES.P006.speedRadPerS)} rad/s; r = ${sig(p6.frequencyRatio)}, below √2 (√2 ωn = ${sig(crossover5)} rad/s, ${sig(toRpm(crossover5))} rev/min); TR = ${sig(p6.transmissibility!)}; FT = ${sig(p6.floorForceAmplitudeN!)} N.`,
    `The mounts make it worse: the floor feels ${sig(p6.transmissibility!)} times the shaking force, and the machine swings ${mm(p6.machineSwingM!)} mm.`,
  ] }], slip: '', explanation: `Below ${sig(toRpm(crossover5))} rev/min these mounts make the force on the floor larger.`,
};

const P007: GearProblem = {
  ...hinted('V04-P007'), kind: 'practice',
  prompt: 'How soft? A machine of 120 kg runs at 960 rev/min and needs 85 % isolation. Neglecting damping, find the total mount stiffness and how far the machine sinks. What isolation do you get if those mounts have ζ = 0.08?',
  given: ['m = 120 kg', '960 rev/min', '85 % isolation', 'damping neglected, then ζ = 0.08'],
  fields: [stiffness(p7.stiffnessNPerM), millimetre('d', 'Static deflection δst', p7.staticDeflectionM, 2), ans('iso', 'Isolation with ζ = 0.08', '%', p7check.isolationPercent!, 0, 0.5)],
  advice: {
    k: wrong('find TR, then r, then ωn, then k.', [p7slip.stiffnessNPerM / 1000, 'TR is the share that gets through, 0.15, not the 0.85 that is stopped.']),
    d: wrong('δst = g/ωn², in metres, then turn it into millimetres.', [1000 * p7slip.staticDeflectionM, 'TR is the share that gets through, 0.15, not the 0.85 that is stopped.']),
    iso: wrong('put ζ = 0.08 and your r into the full TR formula.', [85, 'that is the target with damping neglected. With ζ = 0.08 the mounts pass a little more.']),
  },
  methods: [{ name: 'Solution', steps: [
    `ω = ${sig(CASES.P007.speedRadPerS)} rad/s; r = ${sig(p7.requiredRatio)}; ωn = ${sig(p7.targetNaturalFrequencyRadPerS)} rad/s; k = ${kn(p7.stiffnessNPerM)} kN/m; δst = ${mm(p7.staticDeflectionM)} mm.`,
    `With ζ = 0.08: TR = ${sig(p7check.transmissibility!)}, isolation ${fig(p7check.isolationPercent!, 0)} %, just short of 85 %.`,
    `Allowing for ζ = 0.08 exactly gives r = ${sig(p7damped.requiredRatio)}, k = ${kn(p7damped.stiffnessNPerM)} kN/m and δst = ${mm(p7damped.staticDeflectionM)} mm.`,
  ] }], slip: '', explanation: `k = ${kn(p7.stiffnessNPerM)} kN/m; a little damping leaves ${fig(p7check.isolationPercent!, 0)} %.`,
};

const P008: GearProblem = {
  ...hinted('V04-P008'), kind: 'practice',
  prompt: 'A floor that shakes. An instrument of 5 kg on mounts with k = 4500 N/m and c = 60 N·s/m stands on a floor that moves 1.5 mm at 12 Hz. Find the motion of the instrument and the stretch of the mounts.',
  given: ['m = 5 kg', 'k = 4500 N/m', 'c = 60 N·s/m', 'floor motion 1.5 mm at 12 Hz'],
  fields: [millimetre('X', 'Motion of the instrument X', p8.instrumentSwingM!, 3), millimetre('Z', 'Stretch of the mounts Z', p8.mountStretchM!, 2)],
  advice: {
    X: wrong('X/Y is TR. Check that ω is in rad/s.'),
    Z: wrong('use Z/Y = r² × MF.', [1000 * (y8 - p8.instrumentSwingM!), 'that is 1.5 minus the motion of the instrument, but the two are not in step. Use Z/Y = r² × MF.']),
  },
  methods: [{ name: 'Solution', steps: [
    `ω = ${sig(CASES.P008.speedRadPerS)} rad/s; ωn = ${sig(p8.naturalFrequencyRadPerS)} rad/s; ζ = ${sig(p8.dampingRatio)}; r = ${sig(p8.frequencyRatio)}.`,
    `X/Y = ${sig(p8.absoluteMotionRatio!)}, so X = ${mm(p8.instrumentSwingM!)} mm; Z/Y = ${sig(p8.stretchRatio!)}, so Z = ${mm(p8.mountStretchM!)} mm; force in the mounts ${sig(p8.mountForceN!)} N.`,
  ] }], slip: '', explanation: `X = ${mm(p8.instrumentSwingM!)} mm and Z = ${mm(p8.mountStretchM!)} mm.`,
};

const item = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], advice: NonNullable<GearProblem['advice']>, explanation: string): GearProblem =>
  ({ ...hinted(id), kind: 'item', lo, prompt, fields, advice, slip: '', explanation });

const HELPS = ['reduce the force', 'make it worse'] as const;
const P103_RPM = [180, 300, 420, 900] as const;
const crossover3 = toRpm(Math.SQRT2 * a3[0]!.naturalFrequencyRadPerS), resonance3 = toRpm(a3[0]!.naturalFrequencyRadPerS);
const p103fields = P103_RPM.map((rpm, i) => choice('s' + rpm, `At ${rpm} rev/min the mounts`, HELPS, a3[i]!.transmissibility! < 1 ? 0 : 1));
const COMPARE = `compare each speed with ${sig(crossover3)} rev/min.`;
const p103advice = Object.fromEntries(P103_RPM.map((rpm, i) => ['s' + rpm, HELPS.map((_, k) => {
  if (k === (a3[i]!.transmissibility! < 1 ? 0 : 1)) return '';
  return rpm === 300 ? `300 rev/min is just above the natural speed, ${fig(resonance3, 0)} rev/min, where the floor feels ${sig(a3[i]!.transmissibility!)} times the force. The mounts help only above 1.41 times it, ${sig(crossover3)} rev/min.` : COMPARE;
})])) as Record<string, Advice>;
const DAMPINGS = ['ζ = 0.05', 'ζ = 0.3'] as const;

export const items: readonly GearProblem[] = [
  item('V04-P101', 'LO1', 'A machine of 150 kg on mounts of 600 kN/m with dampers of 1200 N·s/m runs at 1800 rev/min with a shaking force of 400 N. Find TR, the force on the floor and the isolation.',
    [share('TR', 'Transmissibility TR', a1.transmissibility!), newton('FT', 'Force on the floor', a1.floorForceAmplitudeN!), isolation(a1.isolationPercent!)],
    {
      TR: wrong('find ωn and ζ, then r, then TR.'),
      FT: wrong('find ωn and ζ, then r, then TR.', [a1.springPartN!, 'that is the spring part only: the floor feels the damper part too.']),
      iso: wrong('isolation = (1 − TR) × 100 %.', [100 * a1.transmissibility!, 'that is TR as a percentage. Isolation is 1 − TR.']),
    },
    `TR = ${sig(a1.transmissibility!)}, so the floor feels ${sig(a1.transmissibility!)} × 400 = ${sig(a1.floorForceAmplitudeN!)} N.`),
  item('V04-P102', 'LO1', 'A machine of 60 kg on mounts of 96 kN/m with dampers of 480 N·s/m is shaken by 250 N at 15 Hz. Find TR and the force on the floor.',
    [share('TR', 'Transmissibility TR', a2.transmissibility!), newton('FT', 'Force on the floor', a2.floorForceAmplitudeN!)],
    {
      TR: wrong('check that ω is in rad/s.', [a2slip.transmissibility!, `15 Hz is ${sig(CASES.P102.speedRadPerS)} rad/s, not 15 rad/s.`]),
      FT: wrong('check that ω is in rad/s.', [a2slip.floorForceAmplitudeN!, `15 Hz is ${sig(CASES.P102.speedRadPerS)} rad/s, not 15 rad/s.`]),
    },
    `r = ${sig(CASES.P102.speedRadPerS)}/${fig(a2.naturalFrequencyRadPerS, 0)} = ${sig(a2.frequencyRatio)}, above √2, so the mounts isolate.`),
  item('V04-P103', 'LO2', 'A machine of 40 kg on mounts of 36 kN/m with dampers of 240 N·s/m can run at 180, 300, 420 or 900 rev/min. At which speeds do the mounts reduce the force on the floor?',
    p103fields, p103advice,
    `The mounts help only above 1.41 times the natural speed, ${sig(crossover3)} rev/min. TR is ${a3.map((s) => sig(s.transmissibility!)).join(', ')} at the four speeds.`),
  item('V04-P104', 'LO2', 'The same machine can have mounts with ζ = 0.05 or ζ = 0.3. Which passes less force at r = 3? Which passes less at r = 1?',
    [choice('three', 'At r = 3, less force passes with', DAMPINGS, 0), choice('one', 'At r = 1, less force passes with', DAMPINGS, 1)],
    {
      three: ['', `Above 1.41 times the natural frequency more damping passes more force: ${sig(a4[0]![1]!)} against ${sig(a4[0]![0]!)}.`],
      one: ['Decide which side of √2 each value of r is on. Below it, the heavier damper passes less.', ''],
    },
    `Damping helps below √2 and hurts above it: TR is ${sig(a4[0]![0]!)} against ${sig(a4[0]![1]!)} at r = 3, and ${sig(a4[1]![1]!)} against ${sig(a4[1]![0]!)} at r = 1.`),
  item('V04-P105', 'LO3', 'A machine of 250 kg runs at 1200 rev/min and needs 90 % isolation. Neglecting damping, find the total mount stiffness and how far the machine sinks.',
    [stiffness(a5.stiffnessNPerM), millimetre('d', 'Static deflection δst', a5.staticDeflectionM, 2)],
    {
      k: wrong('find r from TR first, then ωn.', [a5slipRoot.stiffnessNPerM / 1000, 'r = √(1 + 1/TR), not √(1/TR).'], [a5slipStopped.stiffnessNPerM / 1000, 'TR is the share that gets through, 0.1, not the 0.9 that is stopped.']),
      d: wrong('find r from TR first, then ωn, then g/ωn².', [1000 * a5slipRoot.staticDeflectionM, 'r = √(1 + 1/TR), not √(1/TR).']),
    },
    `r = √11 = ${sig(a5.requiredRatio)}, so ωn = ${sig(a5.targetNaturalFrequencyRadPerS)} rad/s and k = ${kn(a5.stiffnessNPerM)} kN/m.`),
  item('V04-P106', 'LO3', 'A machine sinks 5 mm when it is set on its mounts. It runs at 1000 rev/min. Neglecting damping, what isolation do the mounts give?',
    [isolation(a6.isolationPercent!)],
    {
      iso: wrong('use δst in metres.', [sunk(naturalFrequency(1, P106.staticDeflectionM), 0).isolationPercent!, `ωn = √(g/δst): the g, ${fig(GRAVITY_M_S2, 2)} m/s², was left out.`], [sunk(a6wn, 0.1).isolationPercent!, 'that uses ζ = 0.1. The question says to neglect damping.']),
    },
    `The static sink alone gives the natural frequency: ωn = ${sig(a6wn)} rad/s, r = ${sig(a6r)}, TR = ${sig(ratiosAt(a6r, 0).transmissibility)}.`),
  item('V04-P107', 'LO4', 'An instrument of 3 kg on mounts with k = 2700 N/m and c = 36 N·s/m stands on a bench that moves 1 mm at 20 Hz. Find the motion of the instrument and the stretch of the mounts. Which of the two sets the gap needed between the instrument and the bench?',
    [millimetre('X', 'Motion of the instrument X', a7.instrumentSwingM!, 3), millimetre('Z', 'Stretch of the mounts Z', a7.mountStretchM!, 2),
      choice('gap', 'The gap is set by', ['X, the motion of the instrument', 'Z, the stretch of the mounts'], 1)],
    {
      X: wrong('find X/Y = TR, then multiply by the 1 mm of the bench.'),
      Z: wrong('find Z/Y = r² × MF.', [1000 * (CASES.P107.baseAmplitudeM - a7.instrumentSwingM!), 'the bench and the instrument are not in step: use Z/Y = r² × MF, not 1 − X/Y.']),
      gap: ['The gap changes by the stretch z, which is the difference of the two motions.', ''],
    },
    `The instrument hardly moves (${mm(a7.instrumentSwingM!)} mm) but its mount takes up the floor's motion (${mm(a7.mountStretchM!)} mm).`),
  item('V04-P108', 'LO4', 'An instrument of 1.5 kg on mounts with k = 600 N/m and c = 12 N·s/m stands on a floor that moves 3 mm at 15 rad/s. Find the motion of the instrument and the stretch of the mounts.',
    [millimetre('X', 'Motion of the instrument X', a8.instrumentSwingM!, 2), millimetre('Z', 'Stretch of the mounts Z', a8.mountStretchM!, 2)],
    {
      X: wrong('find r first, then TR.'),
      Z: wrong('use Z/Y = r² × MF.', [1000 * (a8.instrumentSwingM! - CASES.P108.baseAmplitudeM), 'X and Y are not in step: Z/Y = r² × MF.']),
    },
    `Below 1.41 times the natural frequency the instrument moves more than the floor: r = ${sig(a8.frequencyRatio)}, X/Y = ${sig(a8.absoluteMotionRatio!)}.`),
];

export const solved: readonly GearProblem[] = [P001, P005, P002, P006, P003, P007, P004, P008];
export const ASSESSMENT_NOTE = 'Eight new questions. Check your answer, ask for a hint if you need one, and try again.';
