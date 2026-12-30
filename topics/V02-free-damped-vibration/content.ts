// V02 written problems: four worked examples, three practice problems and eight questions, two for each objective. The wording is
// draft/content.md. Every marked answer is a model output, compared with draft/fixtures.json by tests/content.test.ts. Some lines of the
// working (the parts inside a printed sum) and the values that a known slip gives are arithmetic written here; the same test compares them
// with the fixtures (topic SSOT 5.5). An answer is accepted within atol + 1 % of its value (topic SSOT 3.6).
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { choice, num } from '../../src/shared/learning/authoring';
import type { Outcome } from '../../src/shared/scientific-run';
import { decrementFromTops, makeSnapshot, query, solve, turningPoint, wholeCyclesBelow } from './model';
import type { DampedOutput, DampedParameters, DampedQuery, TopsInput, TopsOutput } from './model';
import { fig, sig } from './view';

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error('V02 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
};
export const run = (p: DampedParameters): DampedOutput => ok(solve(makeSnapshot(p)));
export const when = (p: DampedParameters, timeS: number): DampedQuery => ok(query({ input: makeSnapshot(p) }, timeS));
const tops = (input: TopsInput): TopsOutput => ok(decrementFromTops(input));
const rig = (massKg: number, stiffnessNPerM: number, dampingNsPerM: number, x0M: number, bandM = 0.001, v0MPerS = 0): DampedParameters =>
  ({ massKg, stiffnessNPerM, dampingNsPerM, x0M, v0MPerS, bandM });
const bandOf = (p: DampedParameters): number => {
  const b = run(p).bandTimeS;
  if (b?.status !== 'valid') throw new Error('V02 content: no settling time');
  return b.valueSI;
};

/** The cases of the problems, in the units of the model. */
export const CASES = {
  P001: rig(4, 2500, 40, 0.01),
  P003: rig(0.5, 1250, 2.5, 0.025),
  P004a: rig(8, 800, 160, 0.03, 0.0015), P004b: rig(8, 800, 400, 0.03, 0.0015), P004c: rig(8, 800, 160, 0.03, 0.0015, -0.9),
  P005: rig(10, 9000, 90, 0.01),
  P007light: rig(2, 50, 8, 0.05, 0.0025), P007critical: rig(2, 50, 20, 0.05, 0.0025), P007heavy: rig(2, 50, 52, 0.05, 0.0025),
  P101: rig(6, 5400, 300, 0.02), P102: rig(0.4, 1000, 20, 0.02),
  P105: rig(5, 8000, 24, 0.018),
  P108P: rig(4, 400, 40, 0.04, 0.002), P108Q: rig(4, 400, 160, 0.04, 0.002), P108critical: rig(4, 400, 80, 0.04, 0.002),
} as const;
const PRESET2 = (c: number) => rig(2.5, 1000, c, 0.02);
/** The traces of question 7, read at four times. */
export const TRACE_TIMES_S = [0.1, 0.2, 0.3, 0.4] as const;
export const TRACE_DAMPERS = { A: 250, B: 50, C: 100 } as const;
export const traceTable = (): string[][] => TRACE_TIMES_S.map((t) => [`${t} s`, ...Object.values(TRACE_DAMPERS).map((c) => sig(1000 * when(PRESET2(c), t).displacement))]);

const mm = (x: number) => sig(1000 * x);
const RTOL = 0.01;
/** A marked number: right within atol (in the unit of the field) plus 1 %. */
const ans = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number) => num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
/** Whole cycles are marked exactly. */
const whole = (id: string, label: string, expected: number) => num(id, label, 'cycles', expected, 0, { abs: 0.001 });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const RIGHT = ' (right positive)';
const REGIMES = ['Under-damped', 'Critically damped', 'Over-damped'] as const;
const regime = (id: string, label: string, p: DampedParameters) => choice(id, label, REGIMES, ['under-damped', 'critically damped', 'over-damped'].indexOf(run(p).regime));
const PS = 'Find the damping ratio first. Below 1 the mass swings, at 1 it is critically damped, above 1 it is over-damped.';
const replies = (right: number, ...said: readonly string[]): readonly string[] => said.map((s, i) => (i === right ? '' : s));

/** Two hints for each practice problem and question, shown one at a time. */
export const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  'V02-P005': ['First cc = 2√(k m), then ζ = c/cc.', 'Each cycle multiplies the top by e^(−δ). Solve e^(−nδ) < 0.1.'],
  'V02-P006': ['δ = (1/n) ln(x_i/x_(i+n)) with n = 3.', 'ζ = δ/√(4π² + δ²), then c = ζ × 2√(k m).'],
  'V02-P007': ['cc = 2√(k m) = 20 N·s/m: compare each damper with it.', 'Use the formula for each kind of motion. For 52 N·s/m, find the two roots first. For the settling times, use the trial and logarithm methods of the worked example with the 8 kg block.'],
  'V02-P101': ['cc = 2√(k m).', 'Td = 2π/ωd with ωd = ωn √(1 − ζ²).'],
  'V02-P102': ['Critical damping is cc = 2√(k m).', 'Half of it is ζ = 0.5.'],
  'V02-P103': ['δ = (1/n) ln(x_i/x_(i+n)).', 'ζ = δ/√(4π² + δ²).'],
  'V02-P104': ['Successive tops: δ = ln(10.0/3.0).', 'Then find ζ, then c = ζ × 2√(k m).'],
  'V02-P105': ['Let go at rest, the top n whole cycles after release is x0 e^(−nδ), at time n Td.', 'δ = 2πζ/√(1 − ζ²).'],
  'V02-P106': ['After n cycles the top is 0.80 to the power n of the first.', 'Solve 0.80ⁿ < 0.05: n > ln 20/ln 1.25.'],
  'V02-P107': ['Let go from rest, critical damping never swings past the centre.', 'Of the traces that never cross zero, which returns fastest?'],
  'V02-P108': ['cc = 2√(k m) = 80 N·s/m, so P has ζ = 0.5 and Q has ζ = 2.', 'For P, look at how big its swings are each half period. For Q, find when C₁ e^(s1 t) falls to 2 mm.'],
};
const hinted = (id: string) => ({ id, figure: 'hints-' + id });

// The values of the problems, all from the model.
const p1 = run(CASES.P001), p1wn = p1.naturalFrequencyRadPerS, p1Td = p1.dampedPeriodS!, p1at1 = when(CASES.P001, p1Td), p1at2 = when(CASES.P001, 2 * p1Td), p1t = when(CASES.P001, 0.1);
const p2 = tops({ firstTopM: 0.012, laterTopM: 0.003, cycles: 4, massKg: 3, dampedPeriodS: 0.25 });
const p3 = run(CASES.P003), p3n = ok(wholeCyclesBelow(p3.logDecrement!, 5 / 25)).cycles, p3h = (n: number) => when(CASES.P003, n * p3.dampedPeriodS!).displacement;
const p4a = run(CASES.P004a), p4b = run(CASES.P004b), p4c = run(CASES.P004c), p4far = ok(turningPoint(CASES.P004c))!;
const xa = (t: number) => when(CASES.P004a, t).displacement, xb = (t: number) => when(CASES.P004b, t).displacement;
const bandA = bandOf(CASES.P004a), bandB = bandOf(CASES.P004b), [s1, s2] = p4b.rootsPerS!, x04 = CASES.P004b.x0M, C1 = (-s2 * x04) / (s1 - s2), C2 = (s1 * x04) / (s1 - s2);
const p5 = run(CASES.P005), p5n = ok(wholeCyclesBelow(p5.logDecrement!, 0.1)).cycles, p5left = (n: number) => Math.exp(-n * p5.logDecrement!);
const p6 = tops({ firstTopM: 0.009, laterTopM: 0.002, cycles: 3, massKg: 1.2, stiffnessNPerM: 3000 });
const p7l = run(CASES.P007light), p7c = run(CASES.P007critical), p7h = run(CASES.P007heavy), at05 = (p: DampedParameters) => when(p, 0.5).displacement;
const p7Td = p7l.dampedPeriodS!, p7swing = (n: number) => Math.abs(when(CASES.P007light, (n * p7Td) / 2).displacement), [h1, h2] = p7h.rootsPerS!;
const p7C1 = (-h2 * CASES.P007heavy.x0M) / (h1 - h2);
const p101 = run(CASES.P101), p102 = run(CASES.P102);
const p103 = tops({ firstTopM: 0.015, laterTopM: 0.004, cycles: 5 });
const p104 = tops({ firstTopM: 0.01, laterTopM: 0.003, cycles: 1, massKg: 2, stiffnessNPerM: 3200 });
const p105 = run(CASES.P105), p105h = when(CASES.P105, 3 * p105.dampedPeriodS!).displacement;
const p106 = tops({ firstTopM: 1, laterTopM: 0.8, cycles: 1 }), p106n = ok(wholeCyclesBelow(p106.logDecrement, 0.05)).cycles;
const p108p = run(CASES.P108P), p108first = when(CASES.P108P, p108p.dampedPeriodS! / 2).displacement, p108next = when(CASES.P108P, p108p.dampedPeriodS!).displacement;
const [q1, q2] = run(CASES.P108Q).rootsPerS!, qC1 = (-q2 * CASES.P108Q.x0M) / (q1 - q2);

const P001: GearProblem = {
  id: 'V02-P001', kind: 'worked', figure: 'case-P001',
  prompt: 'A block with a damper. A block of 4 kg on a spring of 2500 N/m with a damper of 40 N·s/m is pulled 10 mm to the right and let go. Find cc, ζ, the kind of motion, ωd, Td, δ, the position after one and after two damped periods, and the position at 0.10 s.',
  given: ['m = 4 kg', 'k = 2500 N/m', 'c = 40 N·s/m', 'x0 = 10 mm to the right, let go at rest'],
  fields: [ans('cc', 'Critical damping cc', 'N·s/m', p1.criticalDampingNsPerM, 0, 0.01), ans('z', 'Damping ratio ζ', '', p1.dampingRatio, 3, 0.0005), regime('kind', 'Kind of motion', CASES.P001),
    ans('wd', 'Damped angular frequency ωd', 'rad/s', p1.dampedFrequencyRadPerS!, 1, 0.01), ans('td', 'Damped period Td', 's', p1Td, 3, 0.0001), ans('d', 'Logarithmic decrement δ', '', p1.logDecrement!, 2, 0.001),
    ans('x1', 'Position after one damped period' + RIGHT, 'mm', 1000 * p1at1.displacement, 2, 0.05), ans('x2', 'Position after two damped periods' + RIGHT, 'mm', 1000 * p1at2.displacement, 3, 0.05),
    ans('x', 'Position at 0.10 s' + RIGHT, 'mm', 1000 * p1t.displacement, 2, 0.05)],
  methods: [{ name: 'Solution', steps: [
    `Natural frequency (as in Free undamped vibration): ωn = √(k/m) = √(${CASES.P001.stiffnessNPerM}/${CASES.P001.massKg}) = ${sig(p1wn)} rad/s.`,
    `Critical damper and damping ratio: cc = 2√(k m) = 2√(${CASES.P001.stiffnessNPerM} × ${CASES.P001.massKg}) = ${fig(p1.criticalDampingNsPerM, 0)} N·s/m. ζ = c/cc = 40/${fig(p1.criticalDampingNsPerM, 0)} = ${sig(p1.dampingRatio)}. Since ζ < 1 it is under-damped: it swings.`,
    `Damped frequency and period: ωd = ωn √(1 − ζ²) = ${fig(p1wn, 0)} × √0.96 = ${sig(p1.dampedFrequencyRadPerS!)} rad/s. Td = 2π/ωd = ${sig(p1Td)} s.`,
    `Decrement: δ = 2πζ/√(1 − ζ²) = 1.257/0.9798 = ${fig(p1.logDecrement!, 3)}. Each top is e^(−δ) = ${sig(p1.nextTopFraction!)} of the last, so the top ratio is ${sig(p1.topRatio!)}.`,
    `Tops: the mass is let go at rest, so the top n whole cycles after release is at t = n Td, with height x0 e^(−nδ). After one period x = 10 × ${fig(p1.nextTopFraction!, 4)} = ${mm(p1at1.displacement)} mm. After two, x = ${mm(p1at2.displacement)} mm.`,
    `At 0.10 s: ζωn t = 0.5 and e^(−0.5) = ${fig(Math.exp(-p1.dampingRatio * p1wn * 0.1), 4)}. ωd t = ${fig(p1.dampedFrequencyRadPerS! * 0.1, 3)} rad, cos = ${fig(Math.cos(p1.dampedFrequencyRadPerS! * 0.1), 4)}, sin = ${fig(Math.sin(p1.dampedFrequencyRadPerS! * 0.1), 4)}. (v0 + ζωn x0)/ωd = (0 + 5 × 10 mm)/${fig(p1.dampedFrequencyRadPerS!, 2)} = ${fig((p1.dampingRatio * p1wn * 10) / p1.dampedFrequencyRadPerS!, 3)} mm.`,
    `x = ${fig(Math.exp(-0.5), 4)} × (10 × (${fig(Math.cos(p1.dampedFrequencyRadPerS! * 0.1), 4)}) + ${fig((p1.dampingRatio * p1wn * 10) / p1.dampedFrequencyRadPerS!, 3)} × ${fig(Math.sin(p1.dampedFrequencyRadPerS! * 0.1), 4)}) = ${mm(p1t.displacement)} mm, that is ${mm(-p1t.displacement)} mm left of rest.`,
    'What it means: after two swings less than a tenth of the pull is left.',
  ] }], slip: '', explanation: '',
};

const P002: GearProblem = {
  id: 'V02-P002', kind: 'worked',
  prompt: 'Damping from a recorded trace. On a trace, a top of 12.0 mm is followed four whole cycles later by a top of 3.0 mm on the same side. The damped period is 0.25 s and the mass is 3 kg. Find δ, ζ, the stiffness and the damping coefficient.',
  given: ['a top of 12.0 mm and, four whole cycles later, a top of 3.0 mm', 'Td = 0.25 s', 'm = 3 kg'],
  fields: [ans('d', 'Logarithmic decrement δ', '', p2.logDecrement, 3, 0.001), ans('z', 'Damping ratio ζ', '', p2.dampingRatio, 4, 0.0005),
    ans('k', 'Spring stiffness k', 'N/m', p2.stiffnessNPerM!, 0, 1), ans('c', 'Damping coefficient c', 'N·s/m', p2.dampingNsPerM!, 2, 0.01)],
  methods: [{ name: 'Solution', steps: [
    `Decrement: δ = (1/n) ln(x_i/x_(i+n)) = ¼ ln(12/3) = ¼ ln 4 = ${sig(p2.logDecrement)}.`,
    `Damping ratio: ζ = δ/√(4π² + δ²) = ${fig(p2.logDecrement, 4)}/6.2927 = ${sig(p2.dampingRatio)}. The short form δ/2π = ${sig(p2.zetaShortForm)} is close, because the damping is light.`,
    `Frequencies: ωd = 2π/Td = ${sig(p2.dampedFrequencyRadPerS!)} rad/s; ωn = ωd/√(1 − ζ²) = ${sig(p2.naturalFrequencyRadPerS!)} rad/s.`,
    `Stiffness and damper: k = m ωn² = 3 × ${fig(p2.naturalFrequencyRadPerS!, 2)}² = ${fig(p2.stiffnessNPerM!, 0)} N/m; cc = 2√(k m) = ${sig(p2.criticalDampingNsPerM!)} N·s/m; c = ζ cc = ${sig(p2.dampingNsPerM!)} N·s/m.`,
    'What it means: two tops and the period are enough to find the spring and the damper of a rig you cannot take apart.',
  ] }], slip: '', explanation: '',
};

const P003: GearProblem = {
  id: 'V02-P003', kind: 'worked',
  prompt: 'How many swings? A block of 0.5 kg on 1250 N/m with a damper of 2.5 N·s/m is pulled 25 mm and let go. Find ζ, δ, the height of the top four whole cycles after release and when it occurs, and the number of whole cycles before the tops are below 5 mm.',
  given: ['m = 0.5 kg', 'k = 1250 N/m', 'c = 2.5 N·s/m', 'x0 = 25 mm, let go at rest'],
  fields: [ans('z', 'Damping ratio ζ', '', p3.dampingRatio, 4, 0.0005), ans('d', 'Logarithmic decrement δ', '', p3.logDecrement!, 3, 0.001),
    ans('h', 'Top four cycles after release', 'mm', 1000 * p3h(4), 2, 0.05), ans('t', 'Time of that top', 's', 4 * p3.dampedPeriodS!, 3, 0.0001), whole('n', 'Whole cycles until the tops are below 5 mm', p3n)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(1250/0.5) = ${sig(p3.naturalFrequencyRadPerS)} rad/s; cc = 2√(1250 × 0.5) = ${sig(p3.criticalDampingNsPerM)} N·s/m; ζ = ${sig(p3.dampingRatio)}.`,
    `δ = 2π × 0.05/√(1 − 0.0025) = ${sig(p3.logDecrement!)} (the short form gives ${sig(p3.decrementShortForm!)}). Each top is ${sig(p3.nextTopFraction!)} of the last.`,
    `Td = 2π/ωd = ${sig(p3.dampedPeriodS!)} s. Four whole cycles after release is t = 4Td = ${sig(4 * p3.dampedPeriodS!)} s, and the height there is 25 e^(−4 × ${fig(p3.logDecrement!, 4)}) = ${mm(p3h(4))} mm.`,
    `5 mm is one fifth of 25 mm. We need e^(−nδ) < 1/5, so n > ln 5/δ = ${sig(Math.log(5) / p3.logDecrement!)}. So ${p3n} whole cycles: after ${p3n - 1} the top is still ${mm(p3h(p3n - 1))} mm, after ${p3n} it is ${mm(p3h(p3n))} mm.`,
    `What it means: a lightly damped mass keeps swinging for many cycles. It takes six before the tops are below one fifth of the pull.`,
    'A wrong way: “the first fall is 6.75 mm, so losing 20 mm takes 3 cycles.” That assumes a fixed fall in millimetres, which is not how damping works.',
  ] }], slip: '', explanation: '',
};

const P004: GearProblem = {
  id: 'V02-P004', kind: 'worked', figure: 'lab-V02-P004',
  prompt: 'Critical, heavy, and thrown. A block of 8 kg on 800 N/m is pulled 30 mm and let go. (a) With a damper of 160 N·s/m, find the kind of motion, the position at 0.2 s and at 0.5 s, and when it stays within 1.5 mm of rest. (b) The same with 400 N·s/m. (c) With 160 N·s/m the block is now thrown from 30 mm toward the centre at 0.9 m/s. Does it cross the centre, and how far past does it go?',
  given: ['m = 8 kg', 'k = 800 N/m', 'x0 = 30 mm, let go at rest', '(a) c = 160 N·s/m', '(b) c = 400 N·s/m', '(c) c = 160 N·s/m and v0 = 0.9 m/s toward the centre'],
  fields: [regime('ka', '(a) Kind of motion', CASES.P004a), ans('a2', '(a) Position at 0.2 s' + RIGHT, 'mm', 1000 * xa(0.2), 1, 0.05), ans('a5', '(a) Position at 0.5 s' + RIGHT, 'mm', 1000 * xa(0.5), 2, 0.05),
    ans('at', '(a) Stays within 1.5 mm from', 's', bandA, 3, 0.0001), regime('kb', '(b) Kind of motion', CASES.P004b), ans('b2', '(b) Position at 0.2 s' + RIGHT, 'mm', 1000 * xb(0.2), 1, 0.05),
    ans('b5', '(b) Position at 0.5 s' + RIGHT, 'mm', 1000 * xb(0.5), 1, 0.05), ans('bt', '(b) Stays within 1.5 mm from', 's', bandB, 2, 0.0001),
    choice('cross', '(c) Does it cross the centre?', ['Yes', 'No'], p4c.crossingTimeS ? 0 : 1), ans('ct', '(c) Time of crossing', 's', p4c.crossingTimeS!, 3, 0.0001), ans('past', '(c) Furthest distance past the centre', 'mm', -1000 * p4far.displacementM, 1, 0.05)],
  methods: [{ name: 'Solution', steps: [
    `ωn = √(800/8) = ${sig(p4a.naturalFrequencyRadPerS)} rad/s; cc = 2 × 8 × 10 = ${fig(p4a.criticalDampingNsPerM, 0)} N·s/m.`,
    `(a) c = cc: critically damped, x = x0 (1 + ωn t) e^(−ωn t). x(0.2 s) = 30 × 3 × e^(−2) = ${mm(xa(0.2))} mm. x(0.5 s) = 30 × 6 × e^(−5) = ${mm(xa(0.5))} mm.`,
    `To find when it stays within 1.5 mm, solve (1 + ωn t) e^(−ωn t) = band/x0 = 1.5/30 = 0.05 by trial. The left side is ${sig(xa(0.4) / 0.03)} at 0.4 s (too big), ${sig(xa(0.5) / 0.03)} at 0.5 s (too small), ${sig(xa(0.47) / 0.03)} at 0.47 s and ${sig(xa(0.474) / 0.03)} at 0.474 s. So it stays within 1.5 mm from ${sig(bandA)} s.`,
    `(b) ζ = 400/160 = ${sig(p4b.dampingRatio)}, over-damped. √(ζ² − 1) = ${fig(Math.sqrt(p4b.dampingRatio ** 2 - 1), 3)}, so the roots are s1 = −10 × (2.5 − ${fig(Math.sqrt(p4b.dampingRatio ** 2 - 1), 3)}) = ${sig(s1)} per second and s2 = ${sig(s2)} per second. With v0 = 0, C₁ = −s2 x0/(s1 − s2) = +${mm(C1)} mm and C₂ = s1 x0/(s1 − s2) = ${mm(C2)} mm, and x = C₁ e^(s1 t) + C₂ e^(s2 t).`,
    `x(0.2 s) = ${mm(xb(0.2))} mm; x(0.5 s) = ${mm(xb(0.5))} mm. For the settling time the fast part has long died away, so solve C₁ e^(s1 t) = 1.5 mm: t ≈ ln(C₁/band)/|s1| = ln ${fig((1000 * C1) / 1.5, 2)}/${fig(-s1, 3)} = ${sig(bandB)} s. It stays within 1.5 mm only from then, about three times as long as in (a).`,
    `(c) v0 = −0.9 m/s. B = v0 + ωn x0 = −0.9 + 0.3 = −0.6 m/s. x = (x0 + B t) e^(−ωn t) is zero at t = x0/(−B) = ${sig(p4c.crossingTimeS!)} s: it crosses the centre once. Its furthest point is where v = 0, at t = (B − ωn x0)/(ωn B) = ${sig(p4far.timeS)} s: x = (0.030 − 0.6 × ${fig(p4far.timeS, 3)}) × e^(−1.5) = ${fig(p4far.displacementM, 4)} m = ${mm(p4far.displacementM)} mm. Then it comes back without crossing again.`,
    'What it means: more damping than critical is slower. Critical damping does not stop a hard throw from crossing the centre once.',
  ] }], slip: '', explanation: '',
};

const P005: GearProblem = {
  ...hinted('V02-P005'), kind: 'practice',
  prompt: 'A heavier rig. m = 10 kg, k = 9000 N/m, c = 90 N·s/m. Find ζ, ωd, Td, δ and the number of whole cycles for the tops to fall below one tenth of the first.',
  given: ['m = 10 kg', 'k = 9000 N/m', 'c = 90 N·s/m'],
  fields: [ans('z', 'Damping ratio ζ', '', p5.dampingRatio, 3, 0.0005), ans('wd', 'Damped angular frequency ωd', 'rad/s', p5.dampedFrequencyRadPerS!, 1, 0.01), ans('td', 'Damped period Td', 's', p5.dampedPeriodS!, 3, 0.0001),
    ans('d', 'Logarithmic decrement δ', '', p5.logDecrement!, 3, 0.001), whole('n', 'Whole cycles until the tops are below one tenth', p5n)],
  advice: {
    z: wrong('use ζ = c/cc with cc = 2√(k m).', [2 * p5.dampingRatio, 'cc is 2√(k m) = 600, not √(k m) = 300.']),
    wd: wrong('use ωd = ωn √(1 − ζ²).'), td: wrong('use Td = 2π/ωd.'), d: wrong('use δ = 2πζ/√(1 − ζ²).'),
    n: wrong('solve e^(−nδ) < 0.1 and round up to the next whole cycle.', [p5n - 1, `after 2 cycles the top is still ${sig(p5left(p5n - 1))} of the first. Round up to the next whole cycle.`]),
  },
  methods: [{ name: 'Solution', steps: [
    `ωn = ${sig(p5.naturalFrequencyRadPerS)} rad/s; cc = ${fig(p5.criticalDampingNsPerM, 0)} N·s/m; ζ = ${sig(p5.dampingRatio)}, under-damped.`,
    `ωd = ${sig(p5.dampedFrequencyRadPerS!)} rad/s; Td = ${sig(p5.dampedPeriodS!)} s; δ = ${sig(p5.logDecrement!)}, a top ratio of ${sig(p5.topRatio!)}.`,
    `n > ln 10/δ = ${sig(Math.log(10) / p5.logDecrement!)}, so ${p5n} whole cycles. After ${p5n} cycles the top is ${sig(p5left(p5n))} of the first; after ${p5n - 1} it is still ${sig(p5left(p5n - 1))}.`,
  ] }], slip: '', explanation: `ζ = ${sig(p5.dampingRatio)}; the tops are below one tenth after ${p5n} cycles.`,
};

const P006: GearProblem = {
  ...hinted('V02-P006'), kind: 'practice',
  prompt: 'A measured trace. Tops of 9.0 mm and 2.0 mm on the same side are three whole cycles apart. The mass is 1.2 kg and the stiffness 3000 N/m. Find δ, ζ, the damping coefficient and the damped period.',
  given: ['tops of 9.0 mm and 2.0 mm, three whole cycles apart', 'm = 1.2 kg', 'k = 3000 N/m'],
  fields: [ans('d', 'Logarithmic decrement δ', '', p6.logDecrement, 3, 0.001), ans('z', 'Damping ratio ζ', '', p6.dampingRatio, 4, 0.0005),
    ans('c', 'Damping coefficient c', 'N·s/m', p6.dampingNsPerM!, 2, 0.01), ans('td', 'Damped period Td', 's', p6.dampedPeriodS!, 3, 0.0001)],
  advice: {
    d: wrong('use δ = (1/n) ln(x_i/x_(i+n)).', [3 * p6.logDecrement, 'the tops are three cycles apart. Divide the log by 3.']),
    z: wrong('use ζ = δ/√(4π² + δ²).', [p6.logDecrement, 'δ is not ζ. Use ζ = δ/√(4π² + δ²).']),
    c: wrong('use c = ζ × 2√(k m).'), td: wrong('use Td = 2π/ωd with ωd = ωn √(1 − ζ²).'),
  },
  methods: [{ name: 'Solution', steps: [
    `δ = ⅓ ln(9.0/2.0) = ⅓ ln 4.5 = ${sig(p6.logDecrement)}.`,
    `ζ = ${sig(p6.dampingRatio)} (the short form ${sig(p6.zetaShortForm)} is also accepted).`,
    `ωn = ${sig(p6.naturalFrequencyRadPerS!)} rad/s; cc = ${sig(p6.criticalDampingNsPerM!)} N·s/m; c = ζ cc = ${sig(p6.dampingNsPerM!)} N·s/m.`,
    `ωd = ${sig(p6.dampedFrequencyRadPerS!)} rad/s; Td = ${sig(p6.dampedPeriodS!)} s.`,
  ] }], slip: '', explanation: `δ = ${sig(p6.logDecrement)} and ζ = ${sig(p6.dampingRatio)}.`,
};

const P007: GearProblem = {
  ...hinted('V02-P007'), kind: 'practice',
  prompt: 'Three dampers. m = 2 kg, k = 50 N/m. The mass is pulled 50 mm and let go. For dampers of 8, 20 and 52 N·s/m, name the kind of motion and find the position after 0.5 s. Which damper brings the mass within 2.5 mm of rest for good soonest?',
  given: ['m = 2 kg', 'k = 50 N/m', 'x0 = 50 mm, let go at rest'],
  fields: [regime('ka', '8 N·s/m: kind of motion', CASES.P007light), ans('a', '8 N·s/m: position at 0.5 s' + RIGHT, 'mm', 1000 * at05(CASES.P007light), 2, 0.05),
    regime('kb', '20 N·s/m: kind of motion', CASES.P007critical), ans('b', '20 N·s/m: position at 0.5 s' + RIGHT, 'mm', 1000 * at05(CASES.P007critical), 1, 0.05),
    regime('kc', '52 N·s/m: kind of motion', CASES.P007heavy), ans('c', '52 N·s/m: position at 0.5 s' + RIGHT, 'mm', 1000 * at05(CASES.P007heavy), 1, 0.05),
    choice('soon', 'Soonest within 2.5 mm of rest for good', ['8 N·s/m', '20 N·s/m', '52 N·s/m'], 1)],
  advice: {
    ka: replies(0, PS, PS, PS), kb: replies(1, PS, PS, PS), kc: replies(2, PS, PS, PS),
    a: wrong('use the under-damped formula with ωd = ωn √(1 − ζ²).', [-1000 * at05(CASES.P007light), 'at 0.5 s the light damper has already swung past the centre; keep the sign.']),
    b: wrong('use x = x0 (1 + ωn t) e^(−ωn t).'), c: wrong('find the two roots, then use x = C₁ e^(s1 t) + C₂ e^(s2 t).'),
    soon: replies(1, 'The light damper keeps swinging outside 2.5 mm for longer. Work out when each one settles.', '', 'Above critical, more damping means a slower return.'),
  },
  methods: [{ name: 'Solution', steps: [
    `ωn = ${sig(p7l.naturalFrequencyRadPerS)} rad/s; cc = ${sig(p7l.criticalDampingNsPerM)} N·s/m.`,
    `c = 8: ζ = ${sig(p7l.dampingRatio)}, under-damped; ωd = ${sig(p7l.dampedFrequencyRadPerS!)} rad/s; x(0.5 s) = ${mm(at05(CASES.P007light))} mm. Its swings past the middle are ${mm(p7swing(1))} mm at ${sig(p7Td / 2)} s, ${mm(p7swing(2))} mm at ${sig(p7Td)} s and ${mm(p7swing(3))} mm at ${sig(1.5 * p7Td)} s, so it settles between ${sig(p7Td)} s and ${sig(1.5 * p7Td)} s (the model gives ${sig(bandOf(CASES.P007light))} s).`,
    `c = 20: critically damped; x(0.5 s) = +${mm(at05(CASES.P007critical))} mm. Trial gives (1 + 5t) e^(−5t) = 0.05 at 5t = ${fig(5 * bandOf(CASES.P007critical), 3)}, so it is within 2.5 mm from ${sig(bandOf(CASES.P007critical))} s.`,
    `c = 52: ζ = ${sig(p7h.dampingRatio)}, over-damped; roots ${sig(h1)} and ${sig(h2)} per second; x(0.5 s) = +${mm(at05(CASES.P007heavy))} mm. C₁ = ${mm(p7C1)} mm, and t ≈ ln(${mm(p7C1)}/2.5)/${sig(-h1)} = ${sig(bandOf(CASES.P007heavy))} s.`,
    'The critical damper is soonest of the three.',
  ] }], slip: '', explanation: `The ${fig(p7c.criticalDampingNsPerM, 0)} N·s/m damper, the critical one, settles soonest.`,
};

const item = (id: string, lo: string, prompt: string, fields: GearProblem['fields'], advice: NonNullable<GearProblem['advice']>, explanation: string): GearProblem =>
  ({ ...hinted(id), kind: 'item', lo, prompt, fields, advice, slip: '', explanation });

export const items: readonly GearProblem[] = [
  item('V02-P101', 'LO1', 'A block of 6 kg on a spring of 5400 N/m has a damper of 300 N·s/m. Find the damping ratio, name the kind of motion, and find the damped period.',
    [ans('z', 'Damping ratio ζ', '', p101.dampingRatio, 3, 0.0005), regime('kind', 'Kind of motion', CASES.P101), ans('td', 'Damped period Td', 's', p101.dampedPeriodS!, 3, 0.0001)],
    {
      z: wrong('find cc first, then ζ, then ωd.', [2 * p101.dampingRatio, 'cc is 2√(k m) = 360 N·s/m, not √(k m) = 180.']),
      kind: replies(0, '', PS, 'Check cc: it is 2√(k m) = 360 N·s/m, not √(k m) = 180.'),
      td: wrong('find cc first, then ζ, then ωd.', [(2 * Math.PI) / p101.naturalFrequencyRadPerS, 'at this damping ωd is much less than ωn. Use ωd = ωn √(1 − ζ²).']),
    },
    `cc = 2√(5400 × 6) = ${fig(p101.criticalDampingNsPerM, 0)} N·s/m, ζ = 300/${fig(p101.criticalDampingNsPerM, 0)} = ${sig(p101.dampingRatio)}, ωd = ${fig(p101.naturalFrequencyRadPerS, 0)} √(1 − ${fig(p101.dampingRatio, 3)}²) = ${sig(p101.dampedFrequencyRadPerS!)} rad/s, Td = ${sig(p101.dampedPeriodS!)} s.`),
  item('V02-P102', 'LO1', 'A mass of 0.4 kg hangs on a spring of 1000 N/m. What damper would make it critically damped? With a damper of half that size, how long is one damped swing?',
    [ans('cc', 'Critical damping cc', 'N·s/m', p102.criticalDampingNsPerM, 1, 0.01), ans('td', 'Damped period with half that damper', 's', p102.dampedPeriodS!, 3, 0.0001)],
    {
      cc: wrong('use cc = 2√(k m).', [p102.criticalDampingNsPerM / 2, 'that is √(k m). The critical damper is twice that.'], [2 * p102.naturalFrequencyRadPerS, 'cc = 2√(k m), not 2√(k/m).']),
      td: wrong('find cc first, then use half of it as the damper.', [(2 * Math.PI) / p102.naturalFrequencyRadPerS, 'that is the undamped period. With ζ = 0.5 the swing is slower.']),
    },
    `cc = 2√(1000 × 0.4) = ${sig(p102.criticalDampingNsPerM)} N·s/m; ωd = ${sig(p102.dampedFrequencyRadPerS!)} rad/s; Td = 2π/${fig(p102.dampedFrequencyRadPerS!, 1)} = ${sig(p102.dampedPeriodS!)} s.`),
  item('V02-P103', 'LO2', 'On a trace, a top of 15.0 mm is followed five whole cycles later by a top of 4.0 mm on the same side. Find the damping ratio.',
    [ans('z', 'Damping ratio ζ', '', p103.dampingRatio, 4, 0.0005)],
    {
      z: wrong('find δ for one cycle first, then turn it into ζ.',
        [tops({ firstTopM: 0.015, laterTopM: 0.004, cycles: 1 }).dampingRatio, 'the tops are five cycles apart. Divide the log by 5.'],
        [(p103.logDecrement / Math.LN10) / Math.hypot(p103.logDecrement / Math.LN10, 2 * Math.PI), 'use the natural log, ln, not log to base 10.']),
    },
    `δ = (1/5) ln(15.0/4.0) = ${sig(p103.logDecrement)} and ζ = ${sig(p103.dampingRatio)}.`),
  item('V02-P104', 'LO2', 'A mass of 2 kg on a spring of 3200 N/m swings with two successive tops of 10.0 mm and 3.0 mm. Find the damping ratio and the damping coefficient.',
    [ans('z', 'Damping ratio ζ', '', p104.dampingRatio, 3, 0.0005), ans('c', 'Damping coefficient c', 'N·s/m', p104.dampingNsPerM!, 1, 0.01)],
    {
      z: wrong('δ first, then ζ, then the damper.', [p104.zetaShortForm, `at this damping the short form δ/2π is ${fig(p104.shortFormErrorPercent, 1)} % high. Use ζ = δ/√(4π² + δ²).`]),
      c: wrong('δ first, then ζ, then the damper.', [p104.zetaShortForm * p104.criticalDampingNsPerM!, 'at this damping the short form δ/2π is too high. Use ζ = δ/√(4π² + δ²).'], [p104.dampingNsPerM! / 2, 'cc is 2√(k m) = 160 N·s/m.']),
    },
    `δ = ${sig(p104.logDecrement)}, ζ = δ/√(4π² + δ²) = ${sig(p104.dampingRatio)}, c = ${sig(p104.dampingRatio)} × ${fig(p104.criticalDampingNsPerM!, 0)} = ${sig(p104.dampingNsPerM!)} N·s/m.`),
  item('V02-P105', 'LO3', 'A block of 5 kg on 8000 N/m with a damper of 24 N·s/m is pulled 18 mm and let go. How high is the top three whole cycles after release, and when is it reached?',
    [ans('h', 'Height of that top', 'mm', 1000 * p105h, 2, 0.05), ans('t', 'Time of that top', 's', 3 * p105.dampedPeriodS!, 3, 0.0001)],
    {
      h: wrong('find ζ, then δ and Td, then the top three cycles later.',
        [18 * Math.exp(-3 * p105.dampingRatio), `each cycle multiplies the top by e^(−δ), not e^(−ζ). Here δ = ${sig(p105.logDecrement!)}.`],
        [18 - 3 * 18 * (1 - p105.nextTopFraction!), 'the tops fall by a fixed fraction, not a fixed number of millimetres.']),
      t: wrong('find ζ, then δ and Td, then the time of three damped periods.'),
    },
    `The top three cycles after release is 18 × e^(−3 × ${fig(p105.logDecrement!, 4)}) = ${mm(p105h)} mm, at 3 × ${fig(p105.dampedPeriodS!, 4)} = ${sig(3 * p105.dampedPeriodS!)} s.`),
  item('V02-P106', 'LO3', 'Each top of a trace is 0.80 of the one before. After how many whole cycles are the tops below 5 % of the first? What is the damping ratio?',
    [whole('n', 'Whole cycles', p106n), ans('z', 'Damping ratio ζ', '', p106.dampingRatio, 4, 0.0005)],
    {
      n: wrong('find δ from the ratio, then solve e^(−nδ) < 0.05.',
        [p106n - 1, `after ${p106n - 1} cycles the top is still ${sig(0.8 ** (p106n - 1))} of the first, above 5 %.`],
        [5, 'the tops do not fall by 0.2 of the first each time. Each is 0.8 of the last.']),
      z: wrong('find δ from the ratio, then ζ.'),
    },
    `n > ln 20/ln 1.25 = ${sig(Math.log(20) / Math.log(1.25))}, so ${p106n} cycles; δ = ln 1.25 = ${sig(p106.logDecrement)} and ζ = ${sig(p106.dampingRatio)}.`),
  item('V02-P107', 'LO4', 'The same 2.5 kg mass on 1000 N/m is let go from 20 mm with three different dampers. The table gives the positions in mm. Which trace is critically damped?',
    [choice('trace', 'The critically damped trace', ['Trace A', 'Trace B', 'Trace C'], 2)],
    { trace: ['Trace A never swings past, but it is slower than C. It has more than critical damping.', `Trace B swings past the centre, up to ${mm(-when(PRESET2(TRACE_DAMPERS.B), run(PRESET2(TRACE_DAMPERS.B)).dampedPeriodS! / 2).displacement)} mm on the other side, so it is under-damped.`, ''] },
    'C has 100 N·s/m, the critical damper. A has 250 N·s/m and B has 50 N·s/m.'),
  item('V02-P108', 'LO4', 'A block of 4 kg on 400 N/m is pulled 40 mm and let go. Damper P is 40 N·s/m and damper Q is 160 N·s/m. Which damper brings the block within 2 mm of rest for good sooner?',
    [choice('which', 'Sooner within 2 mm of rest', ['Damper P', 'Damper Q'], bandOf(CASES.P108P) < bandOf(CASES.P108Q) ? 0 : 1)],
    { which: ['', 'More damping is not always sooner. Above critical, the damper holds the block back all the way in.'] },
    `P’s first swing past the centre is ${mm(-p108first)} mm at ${sig(p108p.dampedPeriodS! / 2)} s, still outside the band, and its next top, ${mm(p108next)} mm at ${sig(p108p.dampedPeriodS!)} s, is inside it, so P settles between those times. Q takes t ≈ ln(${sig(1000 * qC1)}/2)/${sig(-q1)} = ${sig(bandOf(CASES.P108Q))} s: above critical, the damper holds the block back all the way in. The critical damper would take ${sig(bandOf(CASES.P108critical))} s.`),
];

/** The problem page puts the n-th practice problem beside the n-th worked example: P007 has the method of P004, so P004 comes third. */
export const solved: readonly GearProblem[] = [P001, P005, P002, P006, P004, P007, P003];
export const ASSESSMENT_NOTE = 'Questions you have not seen before. Check your answer, ask for a hint if you need one, and try again. Right is positive.';
