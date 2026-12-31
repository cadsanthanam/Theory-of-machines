// V05 written problems: four worked examples, three practice problems and eight questions, two for each objective.
// Every number a learner reads or is marked against is computed here from the V05 model (and V01's for one mass alone or a shaft).
// tests/content.test.ts compares them with draft/fixtures.json and tests/content-reference.json, both written by Python without the model.
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import { naturalFrequency, solidShaftStiffness } from '../V01-free-undamped-vibration/model';
import { evaluateDesign, evaluateForced, freeMotionAt, makeSnapshot, modeShares, modesOf, solve } from './model';
import type { DesignOutput, ForcedOutput, Modes } from './model';
import { P002_CASE, P004_CASE, dataOf, fixed, mm, sig3, speeds } from './view';

const PI = Math.PI;
const chain = (m1: number, m2: number, k1: number, k2: number) => modesOf(m1, m2, k1, k2, 0);
const walls = modesOf(3, 1, 900, 300, 600);
const shape = (pair: Modes, i: 0 | 1) => { const r = pair.modes[i].shapeRatio!; if (r.status !== 'valid') throw new Error('V05: no shape'); return r.value; };
const rotors = (J1: number, J2: number, kt: number, shaft?: { shearModulusPa: number; diameterM: number; lengthM: number }) =>
  dataOf(solve(makeSnapshot({ variant: 'torsional', inertia1KgM2: J1, inertia2KgM2: J2, shaftStiffnessNmPerRad: kt, theta10Rad: 0, theta20Rad: 0, ...(shaft ? { shaft } : {}) })));
const shaftOf = (diameterM: number, lengthM: number) => {
  const size = { shearModulusPa: 80e9, diameterM, lengthM }, made = dataOf(solidShaftStiffness(size));
  return { size, ...made };
};
const design = (machineMassKg: number, machineStiffnessNPerM: number, forceAmplitudeN: number, forcingRadPerS: number, absorber: { absorberMassKg: number } | { absorberSwingM: number }): DesignOutput =>
  dataOf(evaluateDesign({ machineMassKg, machineStiffnessNPerM, forceAmplitudeN, forcingRadPerS, ...absorber }));
const forced = (m1: number, m2: number, k1: number, k2: number, forceAmplitudeN: number, forcingRadPerS: number): ForcedOutput =>
  dataOf(evaluateForced({ variant: 'translational', mass1Kg: m1, mass2Kg: m2, springLeftNPerM: k1, springMiddleNPerM: k2, springRightNPerM: 0, forceAmplitudeN, forcingRadPerS }));

// ── The cases ────────────────────────────────────────────────────────────────────────────────────────────────────────
// The chain of worked examples 1 and 2, the same one.
const w1 = chain(P002_CASE.mass1Kg, P002_CASE.mass2Kg, P002_CASE.springLeftNPerM, P002_CASE.springMiddleNPerM), w1w = speeds(w1), w1alone = [naturalFrequency(P002_CASE.springLeftNPerM, P002_CASE.mass1Kg), naturalFrequency(P002_CASE.springMiddleNPerM, P002_CASE.mass2Kg)] as const;
const { x10M: w2x1, x20M: w2x2 } = P002_CASE;
const w2shares = modeShares(w1, w2x1, w2x2)!, w2a = freeMotionAt(w1, w2x1, w2x2, 0.05), w2b = freeMotionAt(w1, w2x1, w2x2, 0.1);
const w3shaft = shaftOf(0.05, 1.2), w3 = rotors(2, 6, w3shaft.torsionalStiffnessNmPerRad, w3shaft.size).modes[1];
const w4 = design(P004_CASE.machineMassKg, P004_CASE.machineStiffnessNPerM, P004_CASE.forceAmplitudeN, P004_CASE.forcingRadPerS, { absorberSwingM: P004_CASE.absorberSwingM });
const p1 = chain(5, 2, 4000, 1500), p1w = speeds(p1), p1shares = modeShares(p1, 0, 0.01)!, p1x = freeMotionAt(p1, 0, 0.01, 0.05);
const p1alone = [naturalFrequency(4000, 5), naturalFrequency(1500, 2)] as const;
const p2 = rotors(0.4, 0.6, 2160).modes[1], p2one = naturalFrequency(2160, 0.4);
const p3 = design(60, 96000, 120, 40, { absorberMassKg: 6 }), p3off = forced(60, 6, 96000, p3.absorberStiffnessNPerM, 120, 42);
const t1 = chain(6, 2, 9000, 3000), t1w = speeds(t1), t1slips = [naturalFrequency(9000, 6), naturalFrequency(12000, 6)] as const;
const t3 = walls, t3node = t3.modes[1].nodeFraction!;
const t4shaft = shaftOf(0.04, 0.9), t4 = rotors(1.5, 4.5, t4shaft.torsionalStiffnessNmPerRad, t4shaft.size).modes[1];
const t4half = speeds(modesOf(1.5, 4.5, 0, t4shaft.torsionalStiffnessNmPerRad / 2, 0))[1];
const t5 = chain(4, 2, 4000, 2000), t5shares = modeShares(t5, 0.009, 0.003)!, t5x = freeMotionAt(t5, 0.009, 0.003, 0.05), t5w = speeds(t5);
const t6 = dataOf(solve(makeSnapshot({ variant: 'translational', mass1Kg: 6, mass2Kg: 2, springLeftNPerM: 9000, springMiddleNPerM: 3000, springRightNPerM: 0, x10M: 0.005, x20M: 0 })));
const [t6low, t6high] = t6.pureModeX20M!;
const t7 = design(80, 320000, 160, 50, { absorberSwingM: 0.005 });
const t8own = naturalFrequency(800000, 200), t8at = forced(200, 10, 800000, 40000, 200, t8own), t8off = forced(200, 10, 800000, 40000, 200, 66);
const t8new = speeds(modesOf(200, 10, 800000, 40000, 0)), t8low = forced(200, 10, 800000, 40000, 200, t8new[0]);

/** The answers of the model behind the problems, so that the test can check them all. */
export const numbers = { w1, w2shares, w3, w4, p1, p1shares, p1x, p2, p3, p3off, t1, t3, t4, t5, t5shares, t5x, t6low, t6high, t7, t8at, t8off, t8new, t8low };

// ── Fields and feedback ──────────────────────────────────────────────────────────────────────────────────────────────
/** Accepted: one part in a hundred and a fixed allowance for the quantity. */
const within = (value: number, atol: number) => ({ abs: atol + 0.01 * Math.abs(value) });
const n = (id: string, label: string, unit: string, value: number, decimals: number, atol: number) => num(id, label, unit, value, decimals, within(value, atol));
const radps = (id: string, label: string, value: number) => n(id, label, 'rad/s', value, 1, 0.01);
const ratio = (id: string, label: string, value: number, decimals = 2) => n(id, label, '', value, decimals, 0.005);
/** A swing, a share or a position in mm. Under 1 mm the fixed allowance is a tenth as large and one more digit is shown (SSOT 3.6). */
const move = (id: string, label: string, metres: number) => {
  const value = mm(metres), small = Math.abs(value) < 1;
  return n(id, label, 'mm', value, small ? 3 : 2, small ? 0.005 : 0.05);
};
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const method = (...steps: string[]) => [{ name: 'Solution', steps }];
const big = (x: number): string => sig3(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const whole = (x: number): string => fixed(x, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const plus = (x: number, text: string) => (x > 0 ? '+' : '') + text;
const rev = (w: number) => sig3((w * 30) / PI);
const equation = ([a, b, c]: readonly [number, number, number]) => `${a === 1 ? '' : whole(a) === '0' ? sig3(a) : Number.isInteger(a) ? whole(a) : sig3(a)}ω⁴ − ${whole(-b)}ω² + ${whole(c)} = 0`;
const NODE = 'Measured from mass 1 the node is at 1/(1 − X₂/X₁).';

/** Two hints for each question, each opened on its own (the manuscript's (1) and (2)). */
export const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  'V05-P005': ['Write the determinant with k₁₁ = k₁ + k₂ and k₂₂ = k₂.', 'For the motion, find the two shares from x₁(0) = 0 and x₂(0) = 10 mm.'],
  'V05-P006': ['One frequency is zero. For the other, ω² = kt (J₁ + J₂)/(J₁ J₂).', 'The node is nearer the heavier rotor, at J₂/(J₁ + J₂) from rotor 1.'],
  'V05-P007': ['Tuned: k₂ = m₂ ω², and the absorber swings F₀/k₂.', 'At 42 rad/s use X₁ = F₀ (k₂ − m₂ ω²)/Δ.'],
  'V05-P101': ['k₁₁ = k₁ + k₂ = 12 000 and k₂₂ = k₂.', 'Then m₁ m₂ ω⁴ − (m₁ k₂₂ + m₂ k₁₁) ω² + (k₁₁ k₂₂ − k₂²) = 0.'],
  'V05-P102': ['The middle spring stretches by x₂ − x₁.', 'It pulls on both masses.'],
  'V05-P103': ['X₂/X₁ = (k₁₁ − m₁ ω²)/kc, with k₁₁ = kA + kc.', 'The node is at 1/(1 − X₂/X₁).'],
  'V05-P104': ['kt = G π d⁴/(32 L).', 'The node is at J₂/(J₁ + J₂) of the length from rotor 1.'],
  'V05-P105': ['At t = 0 each cosine is 1, so each starting displacement is a sum of two parts.', 'A₁ + A₂ = 9 and 2A₁ − A₂ = 3.'],
  'V05-P106': ['A pure mode starts in its own shape.', 'x₂ at the start is (X₂/X₁) × 5 mm.'],
  'V05-P107': ['The machine is still when k₂/m₂ = ω² of the running speed; the absorber then swings F₀/k₂.', 'So k₂ = F₀/X₂, then m₂ = k₂/ω².'],
  'V05-P108': ['Tuned: X₁ = 0 only when k₂/m₂ = ω².', 'The absorber adds two resonances, one on each side.'],
};

export const solved: readonly GearProblem[] = [
  {
    id: 'V05-P001', kind: 'worked', figure: 'case-W1',
    prompt: 'A chain: a wall, a spring k₁ = 2400 N/m, a mass m₁ = 3 kg, a spring k₂ = 1200 N/m, a mass m₂ = 1.5 kg. Find the two natural frequencies, the two shapes and the node of the opposite mode.',
    fields: [radps('w1', 'Lower natural frequency', w1w[0]), radps('w2', 'Higher natural frequency', w1w[1]), ratio('r1', 'Shape of the lower mode', shape(w1, 0)), ratio('r2', 'Shape of the higher mode', shape(w1, 1)), ratio('s', 'Node, fraction of spring 2 from mass 1', w1.modes[1].nodeFraction!, 3)],
    methods: method(
      'Equations: 3 x₁″ + 3600 x₁ − 1200 x₂ = 0 and 1.5 x₂″ − 1200 x₁ + 1200 x₂ = 0.',
      'With x = X cos ωt: (3600 − 3ω²) X₁ − 1200 X₂ = 0 and −1200 X₁ + (1200 − 1.5ω²) X₂ = 0.',
      `Determinant zero: ${equation(w1.frequencyEquation)}, so ω² = ${whole(w1.modes[0].naturalFrequencySquared)} or ${whole(w1.modes[1].naturalFrequencySquared)}.`,
      `ω = ${fixed(w1w[0], 1)} rad/s (${sig3(w1.modes[0].naturalFrequencyHz)} Hz) and ${fixed(w1w[1], 1)} rad/s (${sig3(w1.modes[1].naturalFrequencyHz)} Hz). Each mass alone would swing at ${sig3(w1alone[0])} rad/s; neither pair frequency is that.`,
      `Shapes X₂/X₁ = (3600 − 3ω²)/1200: ${plus(shape(w1, 0), fixed(shape(w1, 0), 2))} (in step) and ${fixed(shape(w1, 1), 2)} (opposite).`,
      `Node of the second mode: 1/(1 − (${fixed(shape(w1, 1), 0)})) = ${fixed(w1.modes[1].nodeFraction!, 3)}, the middle of the second spring.`,
      'The two frequencies belong to the pair, not to either mass on its own.',
    ),
    slip: '', explanation: '',
  },
  {
    id: 'V05-P002', kind: 'worked', figure: 'lab-V05-P002',
    prompt: `A wall, a spring of 2400 N/m, a mass of 3 kg, a spring of 1200 N/m and a mass of 1.5 kg form a chain. Its natural frequencies are ${whole(w1w[0])} and ${whole(w1w[1])} rad/s, with shapes +2 and −1. Mass 1 is pulled 6 mm to the right while mass 2 is held at rest, and both are released. Find both displacements at 0.05 s.`,
    fields: [move('A1', 'Share of the lower mode at mass 1', w2shares[0]), move('A2', 'Share of the higher mode at mass 1', w2shares[1]), move('x1', 'Mass 1 at 0.05 s', w2a.x1), move('x2', 'Mass 2 at 0.05 s', w2a.x2)],
    methods: method(
      'The motion is a mix: x₁ = A₁ cos 20t + A₂ cos 40t and x₂ = 2 A₁ cos 20t − A₂ cos 40t.',
      `At t = 0: A₁ + A₂ = 6 and 2A₁ − A₂ = 0, so A₁ = ${fixed(mm(w2shares[0]), 2)} mm and A₂ = ${fixed(mm(w2shares[1]), 2)} mm.`,
      'So x₁ = 2 cos 20t + 4 cos 40t and x₂ = 4 cos 20t − 4 cos 40t, in mm.',
      `At 0.05 s (cos 1 = ${fixed(w2a.modeParts![0][0] / w2shares[0], 4)}, cos 2 = ${fixed(w2a.modeParts![1][0] / w2shares[1], 4)}): x₁ = ${sig3(mm(w2a.x1))} mm and x₂ = ${plus(w2a.x2, sig3(mm(w2a.x2)))} mm.`,
      `At 0.10 s: x₁ = ${sig3(mm(w2b.x1))} mm and x₂ = ${plus(w2b.x2, sig3(mm(w2b.x2)))} mm.`,
      'Mass 2 was held at rest, yet a moment later it is the one moving most. Because the two shares are unequal, the swing never passes across completely.',
    ),
    slip: '', explanation: '',
  },
  {
    id: 'V05-P003', kind: 'worked', figure: 'case-W3',
    prompt: 'Rotor 1 (2 kg·m²) and rotor 2 (6 kg·m²) are on a solid steel shaft 50 mm across and 1.2 m long (G = 80 GPa). The shaft can turn freely in its bearings. Find the natural frequency of torsional vibration and the node.',
    fields: [n('w', 'Natural frequency', 'rad/s', w3.naturalFrequencyRadPerS, 0, 0.01), ratio('r', 'Ratio of the twists', (w3.shapeRatio as { value: number }).value, 3), n('pos', 'Node from rotor 1', 'm', w3.nodePositionM!, 3, 0.001)],
    methods: method(
      `From Free undamped vibration, a solid shaft has Jp = π d⁴/32 = ${sig3(w3shaft.polarSecondMomentM4 * 1e7)} × 10⁻⁷ m⁴ and stiffness kt = G Jp/L = ${whole(w3shaft.torsionalStiffnessNmPerRad)} N·m/rad.`,
      'One frequency is zero: both rotors turn together and the shaft is not twisted.',
      `The other: ω² = kt (J₁ + J₂)/(J₁ J₂) = ${whole(w3shaft.torsionalStiffnessNmPerRad)} × 8/12 = ${whole(w3.naturalFrequencySquared)}, so ω = ${sig3(w3.naturalFrequencyRadPerS)} rad/s (${sig3(w3.naturalFrequencyHz)} Hz).`,
      `θ₂/θ₁ = −J₁/J₂ = ${fixed((w3.shapeRatio as { value: number }).value, 3)}. The rotors twist opposite ways, the light one three times as far.`,
      `The node is J₂/(J₁ + J₂) = ${fixed(w3.nodeFraction!, 3)} of the length from rotor 1: ${fixed(w3.nodePositionM!, 3)} m from rotor 1.`,
      'The still point is near the heavy rotor, which hardly moves.',
    ),
    slip: '', explanation: '',
  },
  {
    id: 'V05-P004', kind: 'worked', figure: 'case-W4',
    prompt: 'A machine of 150 kg on mounts of 540 kN/m must run at 60 rad/s, where a shaking force of 180 N acts. Design an absorber whose mass may swing 4 mm, and find the two new natural frequencies.',
    fields: [n('k2', 'Absorber spring', 'N/m', w4.absorberStiffnessNPerM, 0, 1), n('m2', 'Absorber mass', 'kg', w4.absorberMassKg, 1, 0.01), radps('w1', 'Lower new frequency', w4.newNaturalFrequenciesRadPerS[0]), radps('w2', 'Higher new frequency', w4.newNaturalFrequenciesRadPerS[1])],
    methods: method(
      `The machine’s own frequency is √(540 000/150) = ${fixed(w4.machineNaturalFrequencyRadPerS, 1)} rad/s (${rev(w4.machineNaturalFrequencyRadPerS)} rev/min). It runs at its own resonance.`,
      `The machine is still when k₂/m₂ = ω². Then the absorber swings F₀/k₂, so k₂ = 180/0.004 = ${whole(w4.absorberStiffnessNPerM)} N/m.`,
      `m₂ = k₂/ω² = ${whole(w4.absorberStiffnessNPerM)}/3600 = ${sig3(w4.absorberMassKg)} kg. The mass ratio is μ = ${sig3(w4.absorberMassKg)}/150 = ${fixed(w4.massRatio, 4)}.`,
      `The absorber is tuned to the machine’s own frequency, so β² = 1 + μ/2 ∓ √(μ + μ²/4) = ${fixed(w4.tunedClosedFormRatios![0] ** 2, 3)} or ${fixed(w4.tunedClosedFormRatios![1] ** 2, 3)}.`,
      `The new natural frequencies are ${fixed(w4.newNaturalFrequenciesRadPerS[0], 1)} and ${fixed(w4.newNaturalFrequenciesRadPerS[1], 1)} rad/s (${sig3(w4.newNaturalFrequenciesRevPerMin[0])} and ${sig3(w4.newNaturalFrequenciesRevPerMin[1])} rev/min).`,
      `Nothing is soaked up: the ${sig3(w4.absorberMassKg)} kg mass swings 4 mm opposite to the force, and its spring pushes on the machine with 180 N against the shaking force.`,
      `While the machine speeds up it must pass the new resonance at ${sig3(w4.newNaturalFrequenciesRevPerMin[0])} rev/min.`,
    ),
    slip: '', explanation: '',
  },
  {
    id: 'V05-P005', kind: 'practice', figure: 'hints-V05-P005',
    prompt: 'A chain: a wall, a spring k₁ = 4000 N/m, a mass m₁ = 5 kg, a spring k₂ = 1500 N/m, a mass m₂ = 2 kg. Find the two frequencies, the two shapes and the node. Then mass 2 is pulled 10 mm to the right while mass 1 is held at rest, and both are released. Find both displacements at 0.05 s.',
    fields: [radps('w1', 'Lower natural frequency', p1w[0]), radps('w2', 'Higher natural frequency', p1w[1]), ratio('r1', 'Shape of the lower mode', shape(p1, 0)), ratio('r2', 'Shape of the higher mode', shape(p1, 1)), ratio('s', 'Node, fraction from mass 1', p1.modes[1].nodeFraction!, 3), move('x1', 'Mass 1 at 0.05 s', p1x.x1), move('x2', 'Mass 2 at 0.05 s', p1x.x2)],
    advice: {
      w1: wrong('the two masses are joined, so solve the frequency equation and take the smaller root.', [p1alone[0], 'the two masses are joined, so solve the frequency equation.'], [p1alone[1], 'the two masses are joined, so solve the frequency equation.']),
      w2: wrong('the two masses are joined, so solve the frequency equation and take the larger root.', [p1alone[0], 'the two masses are joined, so solve the frequency equation.'], [p1alone[1], 'the two masses are joined, so solve the frequency equation.']),
      r1: wrong('use X₂/X₁ = (k₁₁ − m₁ω²)/kc with the lower frequency.', [shape(p1, 1), 'that is the shape of the higher mode. The lower frequency is the in-step mode.']),
      r2: wrong('use X₂/X₁ = (k₁₁ − m₁ω²)/kc with the higher frequency.', [shape(p1, 0), 'that is the shape of the lower mode. The higher frequency is the opposite mode.']),
      s: wrong('the node is at 1/(1 − X₂/X₁) of the second spring from mass 1.', [1 - p1.modes[1].nodeFraction!, NODE]),
      x1: wrong('find the two shares from x₁(0) = 0 and x₂(0) = 10 mm, then add the two parts.', [0, 'a start is a mix of both ways. Solve for the two shares.']),
      x2: wrong('x₂ = r₁ A₁ cos ω₁t + r₂ A₂ cos ω₂t, with the shares from the start.', [10 * Math.cos(p1w[1] * 0.05), 'a start is a mix of both ways. Solve for the two shares.']),
    },
    methods: method(
      `${equation(p1.frequencyEquation)} gives ω² = ${sig3(p1.modes[0].naturalFrequencySquared)} and ${whole(p1.modes[1].naturalFrequencySquared)}: ${fixed(p1w[0], 1)} rad/s (${sig3(p1.modes[0].naturalFrequencyHz)} Hz) with shape ${plus(shape(p1, 0), fixed(shape(p1, 0), 2))}, and ${fixed(p1w[1], 1)} rad/s (${sig3(p1.modes[1].naturalFrequencyHz)} Hz) with shape ${fixed(shape(p1, 1), 2)}.`,
      `The node is ${fixed(p1.modes[1].nodeFraction!, 3)} of the second spring from mass 1.`,
      `The shares at mass 1 are ${plus(p1shares[0], sig3(mm(p1shares[0])))} and ${sig3(mm(p1shares[1]))} mm. At 0.05 s: x₁ = ${plus(p1x.x1, sig3(mm(p1x.x1)))} mm, x₂ = ${plus(p1x.x2, sig3(mm(p1x.x2)))} mm.`,
    ),
    slip: '', explanation: 'A free motion is found by sharing the start between the two shapes.',
  },
  {
    id: 'V05-P006', kind: 'practice', figure: 'hints-V05-P006',
    prompt: 'Rotor 1 (0.4 kg·m²) and rotor 2 (0.6 kg·m²) are joined by a shaft of stiffness 2160 N·m/rad and can turn freely. Find the natural frequency of torsional vibration and the node.',
    fields: [radps('w', 'Natural frequency', p2.naturalFrequencyRadPerS), n('f', 'Frequency', 'Hz', p2.naturalFrequencyHz, 1, 0.001), ratio('s', 'Node, fraction from rotor 1', p2.nodeFraction!, 3)],
    advice: {
      w: wrong('both rotors move: ω² = kt (J₁ + J₂)/(J₁ J₂).', [p2one, 'both rotors move. Use both inertias.'], [naturalFrequency(2160, 0.6), 'both rotors move. Use both inertias.']),
      f: wrong('divide the angular frequency by 2π.', [p2one / (2 * PI), 'both rotors move. Use both inertias.'], [p2.naturalFrequencyRadPerS, 'that is in rad/s. Divide by 2π for Hz.']),
      s: wrong('the node is at J₂/(J₁ + J₂) of the shaft from rotor 1.', [1 - p2.nodeFraction!, 'the still point is near the heavy rotor. Use J₂/(J₁ + J₂).']),
    },
    methods: method(`ω² = ${whole(p2.naturalFrequencySquared)}, ω = ${sig3(p2.naturalFrequencyRadPerS)} rad/s, ${sig3(p2.naturalFrequencyHz)} Hz (${sig3(p2.revPerMin)} rev/min). θ₂/θ₁ = ${fixed((p2.shapeRatio as { value: number }).value, 3)}. The node is ${fixed(p2.nodeFraction!, 3)} of the shaft from rotor 1.`),
    slip: '', explanation: 'The node is nearer the heavier rotor.',
  },
  {
    id: 'V05-P007', kind: 'practice', figure: 'hints-V05-P007',
    prompt: 'A 60 kg machine on 96 kN/m is shaken by 120 N at 40 rad/s. An absorber mass of 6 kg is fitted, tuned to 40 rad/s. Find its spring, its swing and the two new natural frequencies. Then the speed rises to 42 rad/s. The force stays 120 N and the absorber is not changed. Find the machine’s swing.',
    fields: [n('k2', 'Absorber spring', 'N/m', p3.absorberStiffnessNPerM, 0, 1), move('X2', 'Absorber swing (size)', p3.absorberSwingM!), radps('w1', 'Lower new frequency', p3.newNaturalFrequenciesRadPerS[0]), radps('w2', 'Higher new frequency', p3.newNaturalFrequenciesRadPerS[1]), move('X1', 'Machine swing at 42 rad/s (size)', Math.abs(p3off.amplitude1M!))],
    advice: {
      k2: wrong('tuned means k₂ = m₂ ω² at the running speed.', [6 * 42 * 42, 'the absorber is tuned for 40 rad/s and is not changed.']),
      X2: wrong('at the tuned speed the absorber swings F₀/k₂.', [mm(120 / 96000), 'that is F₀ over the machine’s mounts. Use the absorber’s spring.']),
      w1: wrong('solve the frequency equation of the machine with the absorber; take the smaller root.', [p3.machineNaturalFrequencyRadPerS, 'that is the machine’s own frequency. The absorber makes two new ones.']),
      w2: wrong('solve the frequency equation of the machine with the absorber; take the larger root.', [p3.machineNaturalFrequencyRadPerS, 'that is the machine’s own frequency. The absorber makes two new ones.']),
      X1: wrong('use X₁ = F₀ (k₂ − m₂ ω²)/Δ at 42 rad/s.', [0, 'it is still only at the tuned speed.'], [mm(Math.abs(p3off.machineAloneAmplitudeM!)), 'that is the machine without the absorber.']),
    },
    methods: method(
      `k₂ = 6 × 40² = ${whole(p3.absorberStiffnessNPerM)} N/m and X₂ = 120/${whole(p3.absorberStiffnessNPerM)} = ${sig3(mm(p3.absorberSwingM!))} mm.`,
      `The new natural frequencies are ${fixed(p3.newNaturalFrequenciesRadPerS[0], 1)} and ${fixed(p3.newNaturalFrequenciesRadPerS[1], 1)} rad/s (${sig3(p3.newNaturalFrequenciesRevPerMin[0])} and ${sig3(p3.newNaturalFrequenciesRevPerMin[1])} rev/min).`,
      `At 42 rad/s the machine swings ${sig3(mm(Math.abs(p3off.amplitude1M!)))} mm, against ${sig3(mm(Math.abs(p3off.machineAloneAmplitudeM!)))} mm without the absorber.`,
    ),
    slip: '', explanation: 'The absorber holds the machine still at one speed only.',
  },
];

const equations = [
  'm₁x₁″ + (kA + kc)x₁ − kc x₂ = 0 and m₂x₂″ − kc x₁ + (kc + kB)x₂ = 0',
  'm₁x₁″ + kA x₁ = 0 and m₂x₂″ + kB x₂ = 0',
  'm₁x₁″ + (kA + kc)x₁ + kc x₂ = 0 and m₂x₂″ + kc x₁ + (kc + kB)x₂ = 0',
  'm₁x₁″ + (kA + kc)x₁ − kc x₂ = 0 and m₂x₂″ + (kc + kB)x₂ = 0',
];
const SIDES = ['right', 'left'];
const ways = ['stands still', 'swings in step with the force', 'swings opposite to the force', 'has no steady swing'];
const side = (metres: number) => (metres > 0 ? 0 : 1);

export const items: readonly GearProblem[] = [
  {
    id: 'V05-P101', kind: 'item', figure: 'hints-V05-P101', lo: 'LO1', prompt: 'A chain: a wall, k₁ = 9000 N/m, m₁ = 6 kg, k₂ = 3000 N/m, m₂ = 2 kg. Find the two natural frequencies.',
    fields: [radps('w1', 'Lower natural frequency', t1w[0]), radps('w2', 'Higher natural frequency', t1w[1])],
    advice: {
      w1: wrong('solve the frequency equation and take the smaller root.', [t1slips[0], 'that is one mass on its own spring. The two masses are joined, so solve the frequency equation.'], [t1slips[1], '√((k₁ + k₂)/m₁) is not a natural frequency either.']),
      w2: wrong('solve the frequency equation and take the larger root.', [t1slips[0], 'that is one mass on its own spring. The two masses are joined, so solve the frequency equation.'], [t1slips[1], '√((k₁ + k₂)/m₁) is not a natural frequency either.']),
    },
    slip: '',
    explanation: `ω² = ${sig3(t1.modes[0].naturalFrequencySquared)} and ${whole(t1.modes[1].naturalFrequencySquared)}, so ${fixed(t1w[0], 1)} and ${fixed(t1w[1], 1)} rad/s (${sig3(t1.modes[0].naturalFrequencyHz)} and ${sig3(t1.modes[1].naturalFrequencyHz)} Hz).`,
  },
  {
    id: 'V05-P102', kind: 'item', figure: 'hints-V05-P102', lo: 'LO1', prompt: 'Two masses between two walls: wall, kA, m₁, kc, m₂, kB, wall. Which pair of equations is right?',
    fields: [choice('pick', 'The right pair', equations, 0)],
    advice: { pick: ['', 'that leaves out the middle spring.', 'moving mass 2 to the right pulls mass 1 to the right, so the term is −kc x₂.', 'the middle spring pulls on mass 2 too: −kc x₁ is missing.'] },
    slip: '', explanation: 'Each mass feels every spring that touches it.',
  },
  {
    id: 'V05-P103', kind: 'item', figure: 'hints-V05-P103', lo: 'LO2', prompt: 'Two masses between walls: m₁ = 3 kg, m₂ = 1 kg, kA = 900 N/m, kc = 300 N/m, kB = 600 N/m. Find the shape of each mode, and where the node of the opposite mode is, as a fraction of the middle spring from mass 1.',
    fields: [ratio('r1', 'Shape of the lower mode', shape(t3, 0), 3), ratio('r2', 'Shape of the higher mode', shape(t3, 1), 2), ratio('s', 'Node from mass 1', t3node, 3)],
    advice: {
      r1: wrong('use X₂/X₁ = (k₁₁ − m₁ω²)/kc with the lower frequency.', [-shape(t3, 0), 'the lower frequency is the in-step mode, so its shape is positive.'], [shape(t3, 1), 'that is the shape of the higher mode.']),
      r2: wrong('use X₂/X₁ = (k₁₁ − m₁ω²)/kc with the higher frequency.', [-shape(t3, 1), 'the higher frequency is the opposite mode, so its shape is negative.'], [shape(t3, 0), 'that is the shape of the lower mode.']),
      s: wrong('the node is at 1/(1 − X₂/X₁) of the middle spring from mass 1.', [1 - t3node, `measured from mass 1 the node is at 1/(1 − X₂/X₁). ${fixed(1 - t3node, 3)} is measured from mass 2.`]),
    },
    slip: '',
    explanation: `The frequencies are ${fixed(speeds(t3)[0], 1)} and ${fixed(speeds(t3)[1], 1)} rad/s.`,
  },
  {
    id: 'V05-P104', kind: 'item', figure: 'hints-V05-P104', lo: 'LO2', prompt: 'Rotor 1 (1.5 kg·m²) and rotor 2 (4.5 kg·m²) are on a solid steel shaft 40 mm across and 0.9 m long (G = 80 GPa), free to turn. Find the natural frequency of torsional vibration and the distance of the node from rotor 1.',
    fields: [n('w', 'Natural frequency', 'rad/s', t4.naturalFrequencyRadPerS, 0, 0.01), n('pos', 'Node from rotor 1', 'mm', mm(t4.nodePositionM!), 0, 1)],
    advice: {
      w: wrong('find kt = G π d⁴/(32 L), then ω² = kt (J₁ + J₂)/(J₁ J₂).', [t4half, 'Jp of a solid shaft is π d⁴/32, not π d⁴/64.']),
      pos: wrong('the node is at J₂/(J₁ + J₂) of the length from rotor 1.', [mm(t4shaft.size.lengthM - t4.nodePositionM!), 'the node is nearer the heavier rotor: J₂/(J₁ + J₂), not J₁/(J₁ + J₂).']),
    },
    slip: '',
    explanation: `kt = ${big(t4shaft.torsionalStiffnessNmPerRad)} N·m/rad; ${sig3(t4.naturalFrequencyRadPerS)} rad/s (${sig3(t4.naturalFrequencyHz)} Hz); node ${fixed(mm(t4.nodePositionM!), 0)} mm from rotor 1.`,
  },
  {
    id: 'V05-P105', kind: 'item', figure: 'hints-V05-P105', lo: 'LO3', prompt: `A chain: a wall, a spring of 4000 N/m, a mass of 4 kg, a spring of 2000 N/m, a mass of 2 kg. The modes are ${fixed(t5w[0], 1)} rad/s with X₂/X₁ = +2 and ${fixed(t5w[1], 1)} rad/s with X₂/X₁ = −1. Mass 1 is pulled 9 mm and mass 2 3 mm, both to the right, and released together. Find the share of each mode at mass 1, and x₁ after 0.05 s.`,
    fields: [move('A1', 'Share of the lower mode', t5shares[0]), move('A2', 'Share of the higher mode', t5shares[1]), move('x1', 'Mass 1 at 0.05 s', t5x.x1)],
    advice: {
      A1: wrong('solve A₁ + A₂ = 9 and 2A₁ − A₂ = 3.', [9, 'the starts are not the shares: each mass starts with a mix of both modes.']),
      A2: wrong('solve A₁ + A₂ = 9 and 2A₁ − A₂ = 3.', [3, 'the starts are not the shares: each mass starts with a mix of both modes.']),
      x1: wrong('x₁ = A₁ cos ω₁t + A₂ cos ω₂t.', [9 * Math.cos(t5w[0] * 0.05) + 3 * Math.cos(t5w[1] * 0.05), 'the starts are not the shares: find A₁ and A₂ first.']),
    },
    slip: '',
    explanation: `The shares are ${fixed(mm(t5shares[0]), 2)} and ${fixed(mm(t5shares[1]), 2)} mm, and x₁ = ${sig3(mm(t5x.x1))} mm at 0.05 s.`,
  },
  {
    id: 'V05-P106', kind: 'item', figure: 'hints-V05-P106', lo: 'LO3', prompt: 'A chain: a wall, a spring of 9000 N/m, a mass of 6 kg, a spring of 3000 N/m, a mass of 2 kg. Mass 1 is pulled 5 mm to the right. How far must mass 2 be pulled, and which way, so that the pair swings only at the lower frequency? Only at the higher?',
    fields: [choice('lowway', 'For the lower mode: which way', SIDES, side(t6low)), move('low', 'For the lower mode: how far', Math.abs(t6low)), choice('highway', 'For the higher mode: which way', SIDES, side(t6high)), move('high', 'For the higher mode: how far', Math.abs(t6high))],
    advice: {
      lowway: ['', 'in the lower mode the two masses move in step.'],
      low: wrong('any start in a mode’s own shape stays in that mode: x₂ = (X₂/X₁) × 5 mm.', [5, 'that would be a pure mode only if the shape were +1.']),
      highway: ['in the higher mode the two masses move opposite ways.', ''],
      high: wrong('any start in a mode’s own shape stays in that mode: x₂ = (X₂/X₁) × 5 mm.', [5, 'that would be a pure mode only if the shape were −1.']),
    },
    slip: '',
    explanation: `${sig3(mm(t6low))} mm to the right for the lower mode, ${sig3(mm(Math.abs(t6high)))} mm to the left for the higher.`,
  },
  {
    id: 'V05-P107', kind: 'item', figure: 'hints-V05-P107', lo: 'LO4', prompt: 'An 80 kg machine on 320 kN/m runs at 50 rad/s, where a force of 160 N shakes it. Design an absorber whose mass may swing 5 mm: find its spring and its mass.',
    fields: [n('k2', 'Absorber spring', 'N/m', t7.absorberStiffnessNPerM, 0, 1), n('m2', 'Absorber mass', 'kg', t7.absorberMassKg, 1, 0.01)],
    advice: {
      k2: wrong('the absorber swings F₀/k₂, so k₂ = F₀ divided by the swing in metres.', [t7.absorberStiffnessNPerM / 1000, 'put the swing in metres: 5 mm is 0.005 m.']),
      m2: wrong('tuned means k₂/m₂ = ω² of the running speed.', [t7.absorberStiffnessNPerM / t7.machineNaturalFrequencyRadPerS ** 2, `tune to the running speed, 50 rad/s, not to the machine’s own ${sig3(t7.machineNaturalFrequencyRadPerS)} rad/s.`]),
    },
    slip: '',
    explanation: `${whole(t7.absorberStiffnessNPerM)} N/m and ${sig3(t7.absorberMassKg)} kg.`,
  },
  {
    id: 'V05-P108', kind: 'item', figure: 'hints-V05-P108', lo: 'LO4', prompt: `A 200 kg machine on 800 kN/m is shaken by 200 N. An absorber of 10 kg on 40 kN/m is fitted, tuned to the machine’s own frequency, ${sig3(t8own)} rad/s. Say what the machine does (a) at ${sig3(t8own)} rad/s, (b) at 66 rad/s, (c) at the lower of the pair’s two new natural frequencies. Give its swing in (b).`,
    fields: [
      choice('a', `At ${sig3(t8own)} rad/s`, ways, t8at.state === 'machine-still' ? 0 : -1), move('b', 'At 66 rad/s (size)', Math.abs(t8off.amplitude1M!)), choice('c', 'At the lower new frequency', ways, t8low.state === 'no-steady-swing' ? 3 : -1),
    ],
    advice: {
      a: ['', 'the absorber is tuned to this speed, so the machine does not move.', 'the absorber is tuned to this speed, so the machine does not move.', 'the pair has no natural frequency here; the absorber is tuned to this speed.'],
      b: wrong('use X₁ = F₀ (k₂ − m₂ ω²)/Δ at 66 rad/s.', [0, 'it is still only at the tuned speed.'], [mm(Math.abs(t8off.machineAloneAmplitudeM!)), 'that is the machine without the absorber.']),
      c: ['the absorber works at one speed only. It adds a resonance on each side.', 'at a natural frequency of the pair there is no steady swing.', 'at a natural frequency of the pair there is no steady swing.', ''],
    },
    slip: '',
    explanation: `It stands still at ${sig3(t8own)} rad/s, swings ${sig3(mm(Math.abs(t8off.amplitude1M!)))} mm at 66 rad/s (${sig3(mm(Math.abs(t8off.machineAloneAmplitudeM!)))} mm without the absorber), and has no steady swing at ${sig3(t8new[0])} rad/s. The other new resonance is at ${sig3(t8new[1])} rad/s.`,
  },
];

export const ASSESSMENT_NOTE = 'Eight new questions. Check your answer, ask for a hint if you need one, and try again.';
