// V03 written problems: five worked examples, five practice problems and eight questions, two for each objective. The wording is
// draft/content.md; every number a learner reads or is marked against is computed here from model.ts and checked against
// draft/fixtures.json by tests/content.test.ts. An answer is accepted within atol + 1 % of its value (topic SSOT 3.6).
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { Outcome } from '../../src/shared/scientific-run';
import { dampingFromResonance, evaluate, makeSnapshot, query, solve } from './model';
import type { ForcedOutput, ForcedParameters, SteadyOutput } from './model';
import { fig, sig, steadyInputs } from './view';

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error('V03 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
};
/** A case in the units of the model: from rest unless a start is given. */
const rig = (massKg: number, stiffnessNPerM: number, dampingNsPerM: number, forceAmplitudeN: number, forcingRadPerS: number, x0M = 0): ForcedParameters =>
  ({ massKg, stiffnessNPerM, dampingNsPerM, forceAmplitudeN, forcingRadPerS, x0M, v0MPerS: 0 });
export const run = (p: ForcedParameters): ForcedOutput => ok(solve(makeSnapshot(p)));
const stat = (p: ForcedParameters): SteadyOutput => ok(evaluate(steadyInputs(p)));
const x = (p: ForcedParameters, timeS: number): number => ok(query({ input: makeSnapshot(p) }, timeS)).displacement;
const startTime = (p: ForcedParameters): number => {
  const t = run(p).startDiedAwayTimeS;
  if (t?.status !== 'valid') throw new Error('V03 content: no start time');
  return t.valueSI;
};

export const CASES = {
  P001: rig(10, 4000, 40, 50, 15), P002: rig(10, 4000, 40, 50, 20), P003: rig(8, 7200, 20, 18, 30), P004: rig(4, 1600, 24, 16, 20),
  P005: rig(2, 800, 0, 8, 20), P005off: rig(2, 800, 0, 8, 18),
  P006: rig(20, 18000, 240, 90, 12 * Math.PI), P006slip: rig(20, 18000, 240, 90, 6), P007: rig(1.5, 2400, 36, 48, 40), P008: rig(5, 2000, 12.5, 10, 20),
  P009: rig(10, 4000, 40, 50, 20), P010: rig(0.5, 450, 0, 4.5, 30), P010off: rig(0.5, 450, 0, 4.5, 27),
  P101: rig(4, 3600, 48, 36, 24), P101free: rig(4, 3600, 0, 36, 24), P102: rig(0.5, 800, 4, 12, 18 * Math.PI), P102slip: rig(0.5, 800, 4, 12, 9),
  P105: rig(8, 12800, 96, 64, 40), P106: rig(2.5, 1000, 80, 20, 20), P107: rig(3, 4800, 24, 12, 40), P108: rig(1, 400, 8, 8, 30), P108pull: rig(1, 400, 8, 8, 30, 0.03),
} as const;

const mm = (v: number) => sig(1000 * v);
const RTOL = 0.01;
/** A marked number: right within atol (in the unit of the field) plus 1 %. */
const ans = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number) => num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
/** One of three nearly equal values: no relative part, so that they stay apart. */
const tight = (id: string, label: string, unit: string, expected: number, decimals: number) => num(id, label, unit, expected, decimals, { abs: 0.05 });
/** A time that may be estimated: anything from the exact time to the quick estimate, each widened, is right. */
const estimate = (id: string, label: string, quick: number, exact: number) => {
  const tol = 0.0001 + RTOL * exact, high = quick + 0.0001 + RTOL * quick;
  return num(id, label, 's', quick, 3, { abs: tol, also: [exact, (exact + quick) / 2, high - tol] });
};
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const RIGHT = ' (right positive)';
const LAG = 'φ, behind the force';

/** Two hints for each practice problem and question, shown one at a time. */
export const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  'V03-P006': ['First turn 6 Hz into rad/s: ω = 2π × 6.', 'r is more than 1, so the lag is more than 90°: add 180° to the negative angle your calculator gives.'],
  'V03-P007': ['ζ = c/(2√(k m)); the peak is at r = √(1 − 2ζ²).', 'The largest MF is 1/(2ζ√(1 − ζ²)).'],
  'V03-P008': ['X₀ = F₀/k and MF = X/X₀.', 'At r = 1, MF = 1/(2ζ).'],
  'V03-P009': ['The start part shrinks as e^(−ζωn t).', 'Solve e^(−ζωn t) = 0.05.'],
  'V03-P010': ['X₀ = F₀/k; the swing grows by X₀ ωn/2 each second.', 'Away from ωn the swing swells and fades every 2π/|ωn − ω|.'],
  'V03-P101': ['r = ω/ωn and ζ = c/(2√(k m)).', 'MF = 1/√((1 − r²)² + (2ζr)²).'],
  'V03-P102': ['Turn 9 Hz into rad/s first.', 'Above the natural frequency the lag is between 90° and 180°.'],
  'V03-P103': ['Work out r for each.', 'r well below 1: nearly in step. r equal to 1: a quarter cycle. r well above 1: nearly opposite.'],
  'V03-P104': ['Use the MF and lag formulas with ζ = 0.2.', 'At r = 1 the lag is 90° for any damper.'],
  'V03-P105': ['The peak is at r = √(1 − 2ζ²).', 'The largest MF is 1/(2ζ√(1 − ζ²)).'],
  'V03-P106': ['The peak is at r = √(1 − 2ζ²) only when that number exists.', 'Is 1 − 2 × 0.8² positive?'],
  'V03-P107': ['The start part shrinks as e^(−ζωn t).', 'Solve e^(−ζωn t) = 0.05.'],
  'V03-P108': ['The steady swing comes from m, k, c, F₀ and ω only.', 'The start adds a free swing that dies away.'],
};
const hinted = (id: string) => ({ id, figure: 'hints-' + id });

// The values of the problems, all from the model.
const p1 = run(CASES.P001), p1r = p1.frequencyRatio, p1inPhase = 1 - p1r * p1r, p1across = 2 * p1.dampingRatio * p1r, p1size = Math.hypot(p1inPhase, p1across);
const p2 = run(CASES.P002), p2peak = stat({ ...CASES.P002, forcingRadPerS: p2.peakFrequencyRadPerS! });
/** The damper that a swing measured at the natural frequency gives. */
const resonanceTest = (p: ForcedParameters, amplitudeM: number) => ok(dampingFromResonance({ massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, forceAmplitudeN: p.forceAmplitudeN, amplitudeM }));
const p3 = run(CASES.P003), p3test = resonanceTest(CASES.P003, 0.03), p3factor = p3test.magnificationFactor, p3zeta = p3test.dampingRatio, p3c = p3test.dampingNsPerM;
const p4 = run(CASES.P004), p4rate = p4.dampingRatio * p4.naturalFrequencyRadPerS, p4exact = startTime(CASES.P004), p4left = ok(query({ input: makeSnapshot(CASES.P004) }, 0.5)).startShareLeft!;
const p5 = run(CASES.P005), p5off = run(CASES.P005off), p5at1 = x(CASES.P005, 1), p5angle = p5.naturalFrequencyRadPerS * 1;
const p6 = run(CASES.P006), p6slip = stat(CASES.P006slip), p6noQuadrant = (Math.atan((2 * p6.dampingRatio * p6.frequencyRatio) / (1 - p6.frequencyRatio ** 2)) * 180) / Math.PI;
const p7 = run(CASES.P007);
const p8 = run(CASES.P008), p8test = resonanceTest(CASES.P008, 0.04), p8factor = p8test.magnificationFactor, p8zeta = p8test.dampingRatio, p8c = p8test.dampingNsPerM;
const p9 = run(CASES.P009), p9rate = p9.dampingRatio * p9.naturalFrequencyRadPerS, p9exact = startTime(CASES.P009), p9reach = p9.firstReach95S!.valueSI!;
const p10 = run(CASES.P010), p10off = run(CASES.P010off), p10at = x(CASES.P010, 0.5);
const p101 = run(CASES.P101), p101free = run(CASES.P101free), p102 = run(CASES.P102), p102slip = stat(CASES.P102slip);
const p102noQuadrant = (Math.atan((2 * p102.dampingRatio * p102.frequencyRatio) / (1 - p102.frequencyRatio ** 2)) * 180) / Math.PI;
/** A rig of natural frequency 12 Hz with ζ = 0.05, and one with ζ = 0.2 whose forcing is a set share of the natural frequency. */
const atRatio = (zeta: number, ratio: number) => stat({ ...CASES.P106, dampingNsPerM: 100 * zeta, forcingRadPerS: 20 * ratio });
const p103 = [0.25, 1, 3].map((r) => atRatio(0.05, r)), p104 = [0.5, 1, 2].map((r) => atRatio(0.2, r));
const p105 = run(CASES.P105), p105wd = stat({ ...CASES.P105, forcingRadPerS: p105.dampedFrequencyRadPerS! });
const p106one = atRatio(0.8, 1), p106half = atRatio(0.8, 0.5), p106slow = stat({ ...CASES.P106, forcingRadPerS: 0.001 });
const p107 = run(CASES.P107), p107rate = p107.dampingRatio * p107.naturalFrequencyRadPerS, p107exact = startTime(CASES.P107);
const p108 = run(CASES.P108), p108apart = Math.abs(x(CASES.P108pull, 2) - x(CASES.P108, 2));

const P001: GearProblem = {
  id: 'V03-P001', kind: 'worked', figure: 'case-P001',
  prompt: 'Steady swing and lag. A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is pushed by a force of 50 N at 15 rad/s. Find the size of the steady swing and the lag.',
  given: ['m = 10 kg', 'k = 4000 N/m', 'c = 40 N·s/m', 'F₀ = 50 N', 'ω = 15 rad/s'],
  fields: [ans('X', 'Steady swing X', 'mm', 1000 * p1.steadyAmplitudeM!, 1, 0.05), ans('lag', LAG, '°', p1.lagDeg!, 1, 0.5)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(k/m) = √(4000/10) = ${sig(p1.naturalFrequencyRadPerS)} rad/s; cc = 2√(k m) = ${fig(p1.criticalDampingNsPerM, 0)} N·s/m; ζ = c/cc = 40/${fig(p1.criticalDampingNsPerM, 0)} = ${sig(p1.dampingRatio)}.`,
    `r = ω/ωn = 15/20 = ${sig(p1r)}; X₀ = F₀/k = 50/4000 = ${mm(p1.slowPushDisplacementM)} mm.`,
    `1 − r² = ${fig(p1inPhase, 4)} and 2ζr = ${sig(p1across)}, so √(${fig(p1inPhase, 4)}² + ${sig(p1across)}²) = ${fig(p1size, 4)} and MF = 1/${fig(p1size, 4)} = ${sig(p1.magnificationFactor!)}.`,
    `X = X₀ × MF = ${mm(p1.slowPushDisplacementM)} × ${fig(p1.magnificationFactor!, 3)} = ${mm(p1.steadyAmplitudeM!)} mm.`,
    `φ = tan⁻¹(${sig(p1across)}/${fig(p1inPhase, 4)}) = ${fig(p1.lagDeg!, 1)}°: below the natural frequency, so less than 90°.`,
    'What it means: the force repeats at three quarters of the natural rate, and the swing is already more than twice the slow push.',
  ] }], slip: '', explanation: '',
};

const P002: GearProblem = {
  id: 'V03-P002', kind: 'worked', figure: 'lab-V03-P002',
  prompt: 'At the natural frequency and at the peak. A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is pushed by a force of 50 N. Find the swing and the lag at ω = ωn, the forcing speed and swing at the peak, and the damped frequency.',
  given: ['m = 10 kg', 'k = 4000 N/m', 'c = 40 N·s/m', 'F₀ = 50 N'],
  fields: [tight('Xn', 'Swing at ω = ωn', 'mm', 1000 * p2.steadyAmplitudeM!, 1), ans('lag', 'Lag at ω = ωn', '°', p2.lagDeg!, 1, 0.5),
    tight('wp', 'Forcing speed at the peak', 'rad/s', p2.peakFrequencyRadPerS!, 1), tight('Xp', 'Swing at the peak', 'mm', 1000 * p2.peakAmplitudeM!, 1),
    tight('wd', 'Damped angular frequency ωd', 'rad/s', p2.dampedFrequencyRadPerS!, 1)],
  methods: [{ name: 'Solution', steps: [
    `At ω = ωn, r = 1, so MF = 1/(2ζ) = ${sig(p2.magnificationFactor!)}: X = ${mm(p2.steadyAmplitudeM!)} mm and φ = ${fig(p2.lagDeg!, 1)}°.`,
    `The peak is at r = √(1 − 2ζ²) = √0.98 = ${sig(p2.peakRatio!)}, so ω = ${sig(p2.peakFrequencyRadPerS!)} rad/s (${sig(p2.peakFrequencyRadPerS! / (2 * Math.PI))} Hz). There MF = 1/(2ζ√(1 − ζ²)) = ${sig(p2.peakMagnification!)}, X = ${mm(p2.peakAmplitudeM!)} mm and the lag is ${fig(p2peak.lagDeg!, 1)}°.`,
    `ωd = ωn √(1 − ζ²) = ${sig(p2.dampedFrequencyRadPerS!)} rad/s. The peak is below both ωd and ωn.`,
    'What it means: here the peak is only 0.5 % higher than the swing at ωn. With more damping the two differ more.',
  ] }], slip: '', explanation: '',
};

const P003: GearProblem = {
  id: 'V03-P003', kind: 'worked', figure: 'lab-V03-P003',
  prompt: 'Damping from a resonance test. A block of 8 kg on a spring of 7200 N/m is forced by 18 N at its natural frequency, and the steady swing is measured as 30 mm. Find ζ and c.',
  given: ['m = 8 kg', 'k = 7200 N/m', 'F₀ = 18 N at the natural frequency', 'steady swing 30 mm'],
  fields: [ans('z', 'Damping ratio ζ', '', p3zeta, 4, 0.0005), ans('c', 'Damping coefficient c', 'N·s/m', p3c, 1, 0.01)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(7200/8) = ${sig(p3.naturalFrequencyRadPerS)} rad/s; X₀ = 18/7200 = ${mm(p3.slowPushDisplacementM)} mm.`,
    `MF = X/X₀ = 30/${fig(1000 * p3.slowPushDisplacementM, 1)} = ${sig(p3factor)}.`,
    `At r = 1 exactly, MF = 1/(2ζ), so ζ = 1/(2 × ${fig(p3factor, 0)}) = ${sig(p3zeta)}. This is exact, because the test is at r = 1.`,
    `cc = 2√(k m) = ${fig(p3.criticalDampingNsPerM, 0)} N·s/m, so c = ζ cc = ${sig(p3c)} N·s/m.`,
    `Check: putting these values back gives ${mm(p3.steadyAmplitudeM!)} mm at ${fig(p3.lagDeg!, 1)}°.`,
    `A trap: writing ζ = 1/MF = ${sig(1 / p3factor)} forgets the 2 and doubles the damper to ${fig(p3.criticalDampingNsPerM / p3factor, 0)} N·s/m.`,
    'What it means: one swing measured at the natural frequency is enough to find the damper.',
  ] }], slip: '', explanation: '',
};

const P004: GearProblem = {
  id: 'V03-P004', kind: 'worked', figure: 'lab-V03-P004',
  prompt: 'How long the start lasts. A block of 4 kg on a spring of 1600 N/m with a damper of 24 N·s/m is at rest when a force of 16 N at 20 rad/s is switched on. Find the steady swing, estimate how long the start takes to die away, and find how much of the start is left after 0.5 s.',
  given: ['m = 4 kg', 'k = 1600 N/m', 'c = 24 N·s/m', 'F₀ = 16 N at 20 rad/s, switched on with the block at rest'],
  fields: [ans('X', 'Steady swing X', 'mm', 1000 * p4.steadyAmplitudeM!, 1, 0.05), estimate('t', 'Time for the start to die away', p4.startDiedAwayShortFormS!, p4exact),
    ans('left', 'Share of the start left after 0.5 s', '%', 100 * p4left, 1, 0.1)],
  methods: [{ name: 'Solution', steps: [
    `ωn = ${sig(p4.naturalFrequencyRadPerS)} rad/s, so r = 1; cc = ${fig(p4.criticalDampingNsPerM, 0)} N·s/m; ζ = ${sig(p4.dampingRatio)}; X₀ = ${mm(p4.slowPushDisplacementM)} mm; MF = 1/(2ζ) = ${sig(p4.magnificationFactor!)}; X = ${mm(p4.steadyAmplitudeM!)} mm.`,
    `The start part shrinks as e^(−ζωn t), and ζωn = ${sig(p4rate)} per second. It starts as large as X, so it is down to 5 % when e^(−3t) = 0.05: t = ln 20/${fig(p4rate, 0)} = ${sig(p4.startDiedAwayShortFormS!)} s.`,
    `After 0.5 s, e^(−1.5) = ${sig(100 * p4left)} % of the start is left.`,
    `What it means: the exact time for the start part to stay within 5 % is ${sig(p4exact)} s. The whole swing first reaches 95 % of its steady size only at ${sig(p4.firstReach95S!.valueSI!)} s. “Died away” is judged on the start part, not on the whole swing.`,
  ] }], slip: '', explanation: '',
};

const P005: GearProblem = {
  id: 'V03-P005', kind: 'worked', figure: 'lab-V03-P005',
  prompt: 'No damper. A block of 2 kg on a spring of 800 N/m has no damper. A force of 8 N is switched on at its natural frequency, with the block at rest. How fast does the swing grow, where is the block after 1 s, and what happens instead at 18 rad/s?',
  given: ['m = 2 kg', 'k = 800 N/m', 'no damper', 'F₀ = 8 N switched on with the block at rest, first at the natural frequency and then at 18 rad/s'],
  fields: [ans('g', 'Growth of the swing each second', 'mm', 1000 * p5.growthPerSecondM!, 0, 0.05), ans('x', 'Position after 1 s' + RIGHT, 'mm', 1000 * p5at1, 1, 0.05),
    ans('beat', 'At 18 rad/s it swells and fades every', 's', p5off.beatPeriodS!, 2, 0.0001), ans('big', 'At 18 rad/s the swing reaches up to', 'mm', 1000 * p5off.beatLargestM!, 0, 0.05)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(800/2) = ${sig(p5.naturalFrequencyRadPerS)} rad/s; X₀ = 8/800 = ${mm(p5.slowPushDisplacementM)} mm.`,
    `There is no steady swing. From rest x = (X₀/2)(sin ωn t − ωn t cos ωn t), and the swing grows by X₀ ωn/2 = ${mm(p5.growthPerSecondM!)} mm every second.`,
    `At t = 1 s, ωn t = ${fig(p5angle, 0)} rad, sin ${fig(p5angle, 0)} = ${fig(Math.sin(p5angle), 4)} and cos ${fig(p5angle, 0)} = ${fig(Math.cos(p5angle), 4)}. x = 5 × (${fig(Math.sin(p5angle), 4)} − 20 × ${fig(Math.cos(p5angle), 4)}) = ${mm(p5at1)} mm: ${mm(-p5at1)} mm left of rest. This is not one of the far ends; the swing by then reaches about 100 mm.`,
    `At 18 rad/s (r = ${sig(p5off.frequencyRatio)}) there is a steady part X₀/(1 − r²) = ${mm(p5off.steadyAmplitudeM!)} mm, with no lag, plus a free swing that never dies. The two go in and out of step every 2π/(20 − 18) = ${sig(p5off.beatPeriodS!)} s, and the swing reaches up to X₀/(1 − r) = ${mm(p5off.beatLargestM!)} mm.`,
    'What it means: without a damper, forcing at the natural frequency builds the swing up for as long as the force lasts. A little off it, the swing stays bounded but never settles.',
  ] }], slip: '', explanation: '',
};

const P006: GearProblem = {
  ...hinted('V03-P006'), kind: 'practice',
  prompt: 'Above the natural frequency. m = 20 kg, k = 18 000 N/m, c = 240 N·s/m. A force of 90 N at 6 Hz. Find the steady swing and the lag.',
  given: ['m = 20 kg', 'k = 18 000 N/m', 'c = 240 N·s/m', 'F₀ = 90 N at 6 Hz'],
  fields: [ans('X', 'Steady swing X', 'mm', 1000 * p6.steadyAmplitudeM!, 2, 0.05), ans('lag', LAG, '°', p6.lagDeg!, 1, 0.5)],
  advice: {
    X: wrong('find ζ and r first, then MF, then X = MF × F₀/k.', [1000 * p6slip.steadyAmplitudeM!, '6 Hz is 37.7 rad/s, not 6 rad/s.']),
    lag: wrong('use tan φ = 2ζr/(1 − r²), with the angle between 0° and 180°.',
      [p6slip.lagDeg!, '6 Hz is 37.7 rad/s, not 6 rad/s.'], [p6noQuadrant, 'the lag is between 0° and 180°. When r is above 1, add 180°.']),
  },
  methods: [{ name: 'Solution', steps: [
    `ω = 2π × 6 = ${sig(12 * Math.PI)} rad/s; ωn = ${sig(p6.naturalFrequencyRadPerS)} rad/s; cc = ${fig(p6.criticalDampingNsPerM, 0)} N·s/m; ζ = ${sig(p6.dampingRatio)}; r = ${fig(p6.frequencyRatio, 3)}.`,
    `X₀ = ${mm(p6.slowPushDisplacementM)} mm; MF = ${sig(p6.magnificationFactor!)}; X = ${mm(p6.steadyAmplitudeM!)} mm.`,
    `φ = ${fig(p6.lagDeg!, 1)}°.`,
  ] }], slip: '', explanation: `X = ${mm(p6.steadyAmplitudeM!)} mm, ${fig(p6.lagDeg!, 1)}° behind the force.`,
};

const P007: GearProblem = {
  ...hinted('V03-P007'), kind: 'practice',
  prompt: 'Where is the peak? m = 1.5 kg, k = 2400 N/m, c = 36 N·s/m, F₀ = 48 N. At what forcing speed is the swing largest, and how large is it? Compare with the swing at the natural frequency.',
  given: ['m = 1.5 kg', 'k = 2400 N/m', 'c = 36 N·s/m', 'F₀ = 48 N'],
  fields: [ans('wp', 'Forcing speed at the peak', 'rad/s', p7.peakFrequencyRadPerS!, 1, 0.01), ans('Xp', 'Swing at the peak', 'mm', 1000 * p7.peakAmplitudeM!, 1, 0.05),
    ans('Xn', 'Swing at the natural frequency', 'mm', 1000 * p7.steadyAmplitudeM!, 1, 0.05)],
  advice: {
    wp: wrong('find ζ, then r = √(1 − 2ζ²), then ω = r ωn.',
      [p7.naturalFrequencyRadPerS, 'the largest swing is below the natural frequency, not at it.'], [p7.dampedFrequencyRadPerS!, 'that is the damped frequency of a free swing, not the peak of a forced one.']),
    Xp: wrong('use MF = 1/(2ζ√(1 − ζ²)), then multiply by F₀/k.'), Xn: wrong('at r = 1, MF = 1/(2ζ).'),
  },
  methods: [{ name: 'Solution', steps: [
    `ωn = ${sig(p7.naturalFrequencyRadPerS)} rad/s; ζ = ${sig(p7.dampingRatio)}; r = ${sig(p7.peakRatio!)}; ω = ${sig(p7.peakFrequencyRadPerS!)} rad/s.`,
    `MF = ${sig(p7.peakMagnification!)}; X₀ = ${mm(p7.slowPushDisplacementM)} mm; the peak swing is ${mm(p7.peakAmplitudeM!)} mm, against ${mm(p7.steadyAmplitudeM!)} mm at ωn.`,
    `The damped frequency, ωd = ${sig(p7.dampedFrequencyRadPerS!)} rad/s, lies between.`,
  ] }], slip: '', explanation: `The swing is largest at ${sig(p7.peakFrequencyRadPerS!)} rad/s, below the natural frequency.`,
};

const P008: GearProblem = {
  ...hinted('V03-P008'), kind: 'practice',
  prompt: 'Find the damper. m = 5 kg, k = 2000 N/m. A force of 10 N at the natural frequency gives a measured swing of 40 mm. Find ζ and c.',
  given: ['m = 5 kg', 'k = 2000 N/m', 'F₀ = 10 N at the natural frequency', 'measured swing 40 mm'],
  fields: [ans('z', 'Damping ratio ζ', '', p8zeta, 4, 0.0005), ans('c', 'Damping coefficient c', 'N·s/m', p8c, 1, 0.01)],
  advice: {
    z: wrong('find X₀, then MF, then ζ from MF = 1/(2ζ).', [2 * p8zeta, 'at r = 1, MF = 1/(2ζ): do not forget the 2.']),
    c: wrong('use c = ζ × 2√(k m).', [2 * p8c, 'at r = 1, MF = 1/(2ζ): do not forget the 2.']),
  },
  methods: [{ name: 'Solution', steps: [
    `X₀ = ${mm(p8.slowPushDisplacementM)} mm; MF = ${sig(p8factor)}; ζ = ${sig(p8zeta)}.`,
    `cc = ${fig(p8.criticalDampingNsPerM, 0)} N·s/m; c = ${sig(p8c)} N·s/m. Check: ${mm(p8.steadyAmplitudeM!)} mm at ${fig(p8.lagDeg!, 1)}°.`,
  ] }], slip: '', explanation: `ζ = ${sig(p8zeta)} and c = ${sig(p8c)} N·s/m.`,
};

const P009: GearProblem = {
  ...hinted('V03-P009'), kind: 'practice',
  prompt: 'About how long? A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is at rest when a force of 50 N is switched on at 20 rad/s. About how long until the start has died away to 5 % of the steady 62.5 mm?',
  given: ['m = 10 kg', 'k = 4000 N/m', 'c = 40 N·s/m', 'F₀ = 50 N at 20 rad/s, switched on with the block at rest'],
  fields: [estimate('t', 'Time for the start to die away', p9.startDiedAwayShortFormS!, p9exact)],
  advice: { t: wrong('solve e^(−ζωn t) = 0.05.', [p9.startDiedAwayShortFormS! / 10, 'use ζωn = 2.00 per second, not ωn.']) },
  methods: [{ name: 'Solution', steps: [
    `ζωn = ${sig(p9rate)} per second; ln(20)/(ζωn) = ${sig(p9.startDiedAwayShortFormS!)} s.`,
    `The exact value is ${sig(p9exact)} s, and the swing first reaches 95 % of its steady size at ${sig(p9reach)} s. Any answer from 1.44 s to 1.51 s is accepted.`,
  ] }], slip: '', explanation: `About ${sig(p9.startDiedAwayShortFormS!)} s by the quick estimate; ${sig(p9exact)} s exactly.`,
};

const P010: GearProblem = {
  ...hinted('V03-P010'), kind: 'practice',
  prompt: 'A growing swing. A block of 0.5 kg on a spring of 450 N/m has no damper. A force of 4.5 N is switched on at the natural frequency. How fast does the swing grow? Where is the block after 0.5 s? What happens at 27 rad/s?',
  given: ['m = 0.5 kg', 'k = 450 N/m', 'no damper', 'F₀ = 4.5 N, at the natural frequency and then at 27 rad/s'],
  fields: [ans('g', 'Growth of the swing each second', 'mm', 1000 * p10.growthPerSecondM!, 0, 0.05), ans('x', 'Position after 0.5 s' + RIGHT, 'mm', 1000 * p10at, 1, 0.05),
    ans('beat', 'At 27 rad/s it swells and fades every', 's', p10off.beatPeriodS!, 2, 0.0001), ans('big', 'At 27 rad/s the swing reaches up to', 'mm', 1000 * p10off.beatLargestM!, 0, 0.05)],
  advice: {
    g: wrong('use X₀ ωn/2 each second.', [2000 * p10.growthPerSecondM!, 'the growth is X₀ ωn/2: do not forget to halve.']),
    x: wrong('use x = (X₀/2)(sin ωn t − ωn t cos ωn t), with the angle in radians.'), beat: wrong('use 2π/(ωn − ω).'), big: wrong('use X₀/(1 − r).'),
  },
  methods: [{ name: 'Solution', steps: [
    `ωn = ${sig(p10.naturalFrequencyRadPerS)} rad/s; X₀ = ${mm(p10.slowPushDisplacementM)} mm; the swing grows by ${mm(p10.growthPerSecondM!)} mm each second.`,
    `After 0.5 s the block is at +${mm(p10at)} mm.`,
    `At 27 rad/s (r = ${sig(p10off.frequencyRatio)}) there is a steady part of ${mm(p10off.steadyAmplitudeM!)} mm, and the swing swells and fades every ${sig(p10off.beatPeriodS!)} s, up to ${mm(p10off.beatLargestM!)} mm.`,
  ] }], slip: '', explanation: `It grows by ${mm(p10.growthPerSecondM!)} mm every second.`,
};

const item = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], advice: NonNullable<GearProblem['advice']>, explanation: string): GearProblem =>
  ({ ...hinted(id), kind: 'item', lo, prompt, fields, advice, slip: '', explanation });

const SIZES = ['About the same', 'Far larger', 'Much smaller'] as const;
const PHASES = ['Nearly in step', 'A quarter cycle behind', 'Nearly opposite'] as const;
const R_HINT = 'Work out r = forced frequency divided by natural frequency for each.';
const AGAINST = 'Far above the natural frequency the mass cannot keep up: it moves against the force.';
const HZ = [3, 12, 36] as const;
const p103fields = HZ.flatMap((hz, i) => [choice('size' + hz, `${hz} Hz: size of swing against the slow push`, SIZES, [0, 1, 2][i]!), choice('phase' + hz, `${hz} Hz: the mass is`, PHASES, i)]);
const p103advice = Object.fromEntries(HZ.flatMap((hz, i) => [
  ['size' + hz, SIZES.map((_, k) => (k === i ? '' : R_HINT))],
  ['phase' + hz, PHASES.map((_, k) => (k === i ? '' : i === 2 && k === 0 ? AGAINST : R_HINT))],
])) as Record<string, Advice>;
const RS = ['0.5', '1', '2'] as const;
const p104fields = RS.flatMap((r, i) => [ans('mf' + i, `MF at r = ${r}`, '', p104[i]!.magnificationFactor!, i === 2 ? 3 : 2, 0.005), ans('lag' + i, `Lag at r = ${r}`, '°', p104[i]!.lagDeg!, 1, 0.5)]);
const P104OTHER = 'work out 1 − r² and 2ζr for each r, then put them in both formulas.';
const p104advice = Object.fromEntries(RS.flatMap((_, i) => [
  ['mf' + i, wrong(P104OTHER)],
  ['lag' + i, i === 2 ? wrong(P104OTHER, [p104[2]!.lagDeg! - 180, 'above r = 1 the lag is more than 90°.']) : wrong(P104OTHER)],
])) as Record<string, Advice>;

export const items: readonly GearProblem[] = [
  item('V03-P101', 'LO1', 'A block of 4 kg on a spring of 3600 N/m with a damper of 48 N·s/m is pushed by 36 N at 24 rad/s. Find the steady swing and the lag.',
    [ans('X', 'Steady swing X', 'mm', 1000 * p101.steadyAmplitudeM!, 1, 0.05), ans('lag', LAG, '°', p101.lagDeg!, 1, 0.5)],
    {
      X: wrong('find ωn and ζ first, then r, then MF.', [1000 * p101free.steadyAmplitudeM!, 'that leaves out the damper. Include the (2ζr)² term.']),
      lag: wrong('find ωn and ζ first, then r, then the lag.'),
    },
    `MF = ${sig(p101.magnificationFactor!)}, so X = ${sig(p101.magnificationFactor!)} × ${mm(p101.slowPushDisplacementM)} = ${mm(p101.steadyAmplitudeM!)} mm, ${fig(p101.lagDeg!, 1)}° behind.`),
  item('V03-P102', 'LO1', 'A mass of 0.5 kg on a spring of 800 N/m with a damper of 4 N·s/m is forced by 12 N at 9 Hz. Find the steady swing and the lag.',
    [ans('X', 'Steady swing X', 'mm', 1000 * p102.steadyAmplitudeM!, 1, 0.05), ans('lag', LAG, '°', p102.lagDeg!, 1, 0.5)],
    {
      X: wrong('check that ω is in rad/s before you divide by ωn.', [1000 * p102slip.steadyAmplitudeM!, '9 Hz is 56.5 rad/s, not 9 rad/s.']),
      lag: wrong('check that ω is in rad/s before you divide by ωn.',
        [p102slip.lagDeg!, '9 Hz is 56.5 rad/s, not 9 rad/s.'], [p102noQuadrant, 'the lag is between 0° and 180°. When r is above 1, add 180°.']),
    },
    `r = ${fig(18 * Math.PI, 1)}/${fig(p102.naturalFrequencyRadPerS, 0)} = ${sig(p102.frequencyRatio)}, so the mass moves well behind the force: ${mm(p102.steadyAmplitudeM!)} mm, ${fig(p102.lagDeg!, 1)}° behind.`),
  item('V03-P103', 'LO2', 'A system with natural frequency 12 Hz and ζ = 0.05 is forced at 3 Hz, 12 Hz and 36 Hz. For each, say how the swing compares with the slow push and whether the mass is nearly in step, a quarter cycle behind, or nearly opposite.',
    p103fields, p103advice,
    `r = 0.25, 1 and 3 are well below, at and well above the natural frequency: MF = ${sig(p103[0]!.magnificationFactor!)}, ${sig(p103[1]!.magnificationFactor!)} and ${sig(p103[2]!.magnificationFactor!)}, with lags of ${fig(p103[0]!.lagDeg!, 1)}°, ${fig(p103[1]!.lagDeg!, 0)}° and ${fig(p103[2]!.lagDeg!, 1)}°.`),
  item('V03-P104', 'LO2', 'For ζ = 0.2, find MF and the lag at r = 0.5, 1 and 2.', p104fields, p104advice,
    'The lag passes from below 90° through 90° to above 90° as r goes through 1.'),
  item('V03-P105', 'LO3', 'A block of 8 kg on a spring of 12 800 N/m with a damper of 96 N·s/m is forced by 64 N. At what forcing speed is the swing largest, and how large is it?',
    [tight('w', 'Forcing speed at the peak', 'rad/s', p105.peakFrequencyRadPerS!, 1), tight('X', 'Swing at the peak', 'mm', 1000 * p105.peakAmplitudeM!, 1)],
    {
      w: wrong('find ζ, then the peak r, then multiply by ωn.',
        [p105.naturalFrequencyRadPerS, 'the largest swing is a little below the natural frequency, at r = √(1 − 2ζ²).'],
        [p105.dampedFrequencyRadPerS!, 'that is the damped frequency of a free swing, not the peak of the forced swing.']),
      X: wrong('find ζ, then the largest MF, then multiply by F₀/k.', [1000 * p105.steadyAmplitudeM!, 'that is the swing at the natural frequency. The largest swing, a little below it, is larger.']),
    },
    `r = √(1 − 2 × ${sig(p105.dampingRatio)}²) = ${sig(p105.peakRatio!)} of ωn, so ω = ${sig(p105.peakFrequencyRadPerS!)} rad/s. At ωd = ${sig(p105.dampedFrequencyRadPerS!)} rad/s the swing is ${mm(p105wd.steadyAmplitudeM!)} mm.`),
  item('V03-P106', 'LO3', 'A system has ζ = 0.8. Where is its forced swing largest?',
    [choice('where', 'The swing is largest', ['At r = 1', 'A little below r = 1', 'There is no peak: the slowest forcing gives the largest swing'], 2)],
    { where: [`At this damping MF is only ${sig(p106one.magnificationFactor!)} at r = 1, less than the slow push: there is no peak at all.`, 'A peak a little below r = 1 needs 1 − 2ζ² to be positive. Here it is not.', ''] },
    `1 − 2ζ² = −0.28 is negative. The swing is largest as r goes to 0 and falls for every r above 0: MF = ${fig(p106slow.magnificationFactor!, 0)} near r = 0, ${sig(p106half.magnificationFactor!)} at r = 0.5 and ${sig(p106one.magnificationFactor!)} at r = 1.`),
  item('V03-P107', 'LO4', 'A block of 3 kg on a spring of 4800 N/m with a damper of 24 N·s/m is at rest when a force of 12 N at its natural frequency is switched on. Estimate how long the start takes to die away to 5 % of the steady swing.',
    [estimate('t', 'Time for the start to die away', p107.startDiedAwayShortFormS!, p107exact)],
    { t: wrong('find ζ and ωn, multiply them, then use ln 20.', [p107.startDiedAwayShortFormS! / 10, 'use ζωn = 4.00 per second, not ωn.'], [p107.startDiedAwayShortFormS! * p107.naturalFrequencyRadPerS, 'the exponent is ζωn t, not ζ t.'], [Number((p107.startDiedAwayShortFormS! * p107.naturalFrequencyRadPerS).toFixed(1)), 'the exponent is ζωn t, not ζ t.']) },
    `ln(20)/${sig(p107rate)} = ${sig(p107.startDiedAwayShortFormS!)} s. The exact time is ${sig(p107exact)} s.`),
  item('V03-P108', 'LO4', 'A block of 1 kg on a spring of 400 N/m with a damper of 8 N·s/m is forced by 8 N at 30 rad/s. It is started once from rest and once after being pulled 30 mm to the right. Find the steady swing in each case.',
    [ans('a', 'X from rest', 'mm', 1000 * p108.steadyAmplitudeM!, 1, 0.05), ans('b', 'X from 30 mm', 'mm', 1000 * p108.steadyAmplitudeM!, 1, 0.05)],
    {
      a: wrong('work out MF from r and ζ. The starting position does not enter.'),
      b: wrong('work out MF from r and ζ. The starting position does not enter.', [30 + 1000 * p108.steadyAmplitudeM!, 'the 30 mm pull belongs to the start, which dies away; the steady swing does not depend on it.']),
    },
    `Both are ${mm(p108.steadyAmplitudeM!)} mm: the start only changes the part that dies away. After 2 s the two motions already differ by only about ${fig(1000 * p108apart, 3)} mm.`),
];

export const solved: readonly GearProblem[] = [P001, P006, P002, P007, P003, P008, P004, P009, P005, P010];
export const ASSESSMENT_NOTE = 'Eight new questions. Check your answer, ask for a hint if you need one, and try again. Right is positive.';
