// V01 written problems: four worked examples, four practice problems and eight questions, two for each objective. The wording is
// draft/content.md. Every marked answer is a model output, compared with draft/fixtures.json by tests/content.test.ts. Some lines of the
// working (the parts inside a printed sum) and the values that a known slip gives are arithmetic written here; the same test compares them
// with the fixtures (topic SSOT 5.5-F33). An answer is accepted within atol + 1 % of its value (topic SSOT 3.6).
import type { Advice, GearProblem } from '../../src/shared/gears/lesson';
import { DEG, choice, num } from '../../src/shared/learning/authoring';
import type { Outcome } from '../../src/shared/scientific-run';
import {
  GRAVITY_M_S2, makeSnapshot, naturalFrequency, query, solidShaftStiffness, solve, speedAtPosition, staticDeflection, staticDeflectionForFrequency,
} from './model';
import type { FreeOutput, FreeParameters, FreeQuery, TorsionalParameters, TranslationalParameters } from './model';
import { fig } from './view';

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error('V01 content: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
};
export const run = (p: FreeParameters): FreeOutput => ok(solve(makeSnapshot(p)));
export const when = (p: FreeParameters, timeS: number): FreeQuery => ok(query({ input: makeSnapshot(p) }, timeS));
const rig = (massKg: number, stiffnessNPerM: number, x0M: number, v0MPerS = 0): TranslationalParameters => ({ variant: 'translational', massKg, stiffnessNPerM, x0M, v0MPerS });
const disc = (inertiaKgM2: number, torsionalStiffnessNmPerRad: number, theta0Rad: number): TorsionalParameters => ({ variant: 'torsional', inertiaKgM2, torsionalStiffnessNmPerRad, theta0Rad, omega0RadPerS: 0 });
const shaft = (diameterM: number, lengthM: number) => ok(solidShaftStiffness({ shearModulusPa: 80e9, diameterM, lengthM }));
/** A rig of 1 kg with a wanted frequency in Hz or period in seconds, for the questions that give only that. */
const rigOf = (naturalFrequencyRadPerS: number) => rig(1, ok(staticDeflectionForFrequency({ massKg: 1, naturalFrequencyRadPerS })).stiffnessNPerM, 0.01);

/** The cases of the problems, in the units of the model. */
export const CASES = {
  P001: rig(5, 4500, 0.008, -0.45), P005: rig(0.8, 500, -0.007, 0.6), P103: rig(3, 2700, 0.005, 0.36), P104: rig(0.5, 800, 0, -0.6), P107: rig(1.2, 750, 0.024), P108: rig(2, 1800, 0.03),
} as const;
const P003shaft = shaft(0.012, 0.6), P006shaft = shaft(0.02, 0.5);
export const DISCS = {
  P003: disc(0.06, P003shaft.torsionalStiffnessNmPerRad, 3 * DEG), P006: disc(0.25, P006shaft.torsionalStiffnessNmPerRad, 2 * DEG), P101: disc(0.032, 800, 0.01),
} as const;
/** The rig of question 6 and the five changes it asks about. */
const SIX = rig(1.5, 2400, 0.02);
export const CHANGES = {
  a: { ...SIX, x0M: 0.04 }, b: { ...SIX, massKg: 3 }, c: { ...SIX, massKg: 3, stiffnessNPerM: 4800 }, d: SIX, e: { ...SIX, stiffnessNPerM: 4800 },
} as const;

// The values of the problems, all from the model.
const p1 = run(CASES.P001), p1t = when(CASES.P001, 0.05), p1s = when(CASES.P001, 0), p5 = run(CASES.P005), p5t = when(CASES.P005, 0.1), p3 = run(DISCS.P003), p6 = run(DISCS.P006);
const p3a = when(DISCS.P003, 0.005), p3b = when(DISCS.P003, 0.01), p6t = when(DISCS.P006, 0.01);
/** How far the machine of worked example V01-P002 sinks, in m. */
export const HUNG_M = 0.006;
const p2f = ok(staticDeflection({ massKg: 120, staticDeflectionM: HUNG_M })), p7f = ok(staticDeflection({ staticDeflectionM: 0.0025 })), p102 = ok(staticDeflection({ massKg: 60, staticDeflectionM: 0.004 }));
const P4 = 0.4, p4rig = rigOf((2 * Math.PI) / P4), p4pulled = run({ ...p4rig, x0M: 2 * p4rig.x0M }), p4stiffness = ok(staticDeflectionForFrequency({ massKg: 1.5, naturalFrequencyRadPerS: (2 * Math.PI) / P4 })).stiffnessNPerM / p4rig.stiffnessNPerM, p4heavy = run({ ...p4rig, massKg: 1.5 }), p4same = run({ ...p4rig, massKg: 1.5, stiffnessNPerM: 1.5 * p4rig.stiffnessNPerM });
const p8rig = rigOf(5 * 2 * Math.PI), p8 = run({ ...p8rig, massKg: 2, stiffnessNPerM: 4 * p8rig.stiffnessNPerM }), p8back = run({ ...p8rig, massKg: 4, stiffnessNPerM: 4 * p8rig.stiffnessNPerM });
/** By what factor the block of V01-P008 must be heavier than the first to swing at 5.0 Hz again on the stiffer spring. */
const p8factor = (run({ ...p8rig, stiffnessNPerM: 4 * p8rig.stiffnessNPerM }).naturalFrequencyRadPerS / run(p8rig).naturalFrequencyRadPerS) ** 2;
const five = rigOf((2 * Math.PI) / 0.3), p105 = run({ ...five, massKg: 2.25 });
const p101 = run(DISCS.P101), p103 = run(CASES.P103), p103t = when(CASES.P103, 0.08), p104 = run(CASES.P104), p104t = when(CASES.P104, 0.03), p107 = run(CASES.P107), p108 = run(CASES.P108);
const leftmost = p104.firstTroughTimeS.valueSI!, p104left = when(CASES.P104, leftmost);
const v8 = speedAtPosition(p1.naturalFrequencyRadPerS, p1.amplitude, 0.008), v15 = speedAtPosition(p5.naturalFrequencyRadPerS, p5.amplitude, 0.015);
const v12 = speedAtPosition(p107.naturalFrequencyRadPerS, p107.amplitude, 0.012);
// A sixth of a period after release the block is half way out; the reply to that slip prints what the spring then holds.
const shared = p108.equalShareEnergyJ, sharedX = p108.equalShareDisplacement, halfOut = when(CASES.P108, p108.naturalPeriodS / 6).springEnergyJ;

const mm = (x: number, d = 1) => fig(1000 * x, d), deg = (x: number, d = 2) => fig(x / DEG, d);
const signed = (x: number, d: number) => (x > 0 ? '+' : '') + fig(x, d);
/** A number with its sign for a formula: a negative one in brackets. */
const inSum = (x: number, d: number) => (x < 0 ? `(${fig(x, d)})` : fig(x, d));

const RTOL = 0.01;
/** A marked number: right within atol (in the unit of the field) plus 1 %. */
const ans = (id: string, label: string, unit: string, expected: number, decimals: number, atol: number) => num(id, label, unit, expected, decimals, { abs: atol + RTOL * Math.abs(expected) });
/** A factor has its own fixed tolerance. */
const factor = (id: string, label: string, expected: number, decimals: number) => num(id, label, 'times', expected, decimals, { abs: 0.01 });
const wrong = (otherwise: string, ...slips: readonly (readonly [number, string])[]): Advice => ({ otherwise, slips: slips.map(([value, says]) => ({ value, says })) });
const RIGHT = ' (right positive)';

/** Two hints for each practice problem and question, shown one at a time. */
export const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  'V01-P005': ['Write the signs first. Left of rest is negative, so x0 = −0.007 m; moving right is positive, so v0 = +0.6 m/s.', 'Find ωn = √(k/m), then v0/ωn in millimetres. The amplitude combines x0 and v0/ωn at right angles.'],
  'V01-P006': ['Find Jp = π d⁴/32 with d in metres: d = 0.020 m.', 'Then kt = G Jp/L and ωn = √(kt/J). Change 2° to radians for the angular speed.'],
  'V01-P007': ['Change 2.5 mm to metres first: 0.0025 m.', 'One turn for every swing means turns per minute = 60 × fn.'],
  'V01-P008': ['fn grows with √(k/m).', 'What happens to k/m when k is 4 times and m is 2 times as large?'],
  'V01-P101': ['ωn = √(kt/J) gives rad/s.', 'fn = ωn/2π; Tn = 1/fn.'],
  'V01-P102': ['ωn = √(g/δst), with δst in metres.', 'k = m g/δst.'],
  'V01-P103': ['ωn = √(k/m), then v0/ωn in mm.', 'x = x0 cos ωn t + (v0/ωn) sin ωn t, with ωn t in radians.'],
  'V01-P104': ['Left is negative: v0 = −0.6 m/s, and x0 = 0.', 'With x0 = 0, x = (v0/ωn) sin ωn t.'],
  'V01-P105': ['Tn grows with √m when the spring is unchanged.', '√2.25 = 1.5.'],
  'V01-P106': ['Which of these changes keep k/m the same?', 'Gravity moves the rest position only.'],
  'V01-P107': ['The energy at release, ½ k X², equals the energy at 12 mm, ½ k x² + ½ m v².', 'This gives |v| = ωn √(X² − x²).'],
  'V01-P108': ['The total energy is E = ½ k X².', 'Equal shares mean ½ k x² = ½ E, so x = X/√2.'],
};
const hinted = (id: string) => ({ id, figure: 'hints-' + id });

const c1 = CASES.P001, c5 = CASES.P005, w1 = p1.naturalFrequencyRadPerS, w5 = p5.naturalFrequencyRadPerS, w3 = p3.naturalFrequencyRadPerS, w6 = p6.naturalFrequencyRadPerS;
const t1 = w1 * 0.05, t5 = w5 * 0.1, b1 = 1000 * c1.v0MPerS / w1, b5 = 1000 * c5.v0MPerS / w5;

const P001: GearProblem = {
  id: 'V01-P001', kind: 'worked', figure: 'case-P001',
  prompt: 'A block pushed back toward the wall. A block of 5 kg sits on a spring of 4500 N/m. When the clock starts it is 8 mm to the right of rest and moving left at 0.45 m/s. Find the natural frequency, the amplitude, where the block is and how fast it moves at 0.05 s, its greatest speed, the energy of the swing, and its speed as it passes 8 mm to the right of rest on the way back.',
  given: ['m = 5 kg', 'k = 4500 N/m', 'x0 = 8 mm to the right of rest', 'v0 = 0.45 m/s to the left'],
  fields: [ans('wn', 'Natural angular frequency ωn', 'rad/s', w1, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p1.naturalFrequencyHz, 2, 0.001), ans('tn', 'Period Tn', 's', p1.naturalPeriodS, 3, 0.0001),
    ans('amp', 'Amplitude X', 'mm', 1000 * p1.amplitude, 1, 0.05), ans('x', 'Position at 0.05 s' + RIGHT, 'mm', 1000 * p1t.displacement, 1, 0.05), ans('v', 'Velocity at 0.05 s' + RIGHT, 'm/s', p1t.velocity, 3, 0.001),
    ans('vmax', 'Greatest speed', 'm/s', p1.greatestSpeed, 3, 0.001), ans('e', 'Energy of the swing', 'J', p1.totalEnergyJ, 3, 0.0005), ans('v8', 'Speed as it passes 8 mm right of rest', 'm/s', v8, 3, 0.001)],
  methods: [{ name: 'Solution', steps: [
    `Signs. Right is positive, so x0 = +${fig(c1.x0M, 3)} m and v0 = ${fig(c1.v0MPerS, 2)} m/s.`,
    `Natural frequency. ωn = √(k/m) = √(${c1.stiffnessNPerM}/${c1.massKg}) = √${fig(c1.stiffnessNPerM / c1.massKg, 0)} = ${fig(w1, 1)} rad/s. fn = ${fig(w1, 0)}/2π = ${fig(p1.naturalFrequencyHz, 2)} Hz. Tn = 1/fn = ${fig(p1.naturalPeriodS, 3)} s.`,
    `Amplitude. v0/ωn = ${fig(c1.v0MPerS, 2)}/${fig(w1, 0)} = ${fig(c1.v0MPerS / w1, 3)} m = ${fig(b1, 1)} mm. X = √(8² + 15²) = √${fig(8 ** 2 + 15 ** 2, 0)} = ${mm(p1.amplitude)} mm.`,
    `Position at 0.05 s. ωn t = ${fig(w1, 0)} × 0.05 = ${fig(t1, 1)} rad. cos ${fig(t1, 1)} = ${fig(Math.cos(t1), 4)} and sin ${fig(t1, 1)} = ${fig(Math.sin(t1), 4)}. x = 8 × ${fig(Math.cos(t1), 4)} + ${inSum(b1, 0)} × ${fig(Math.sin(t1), 4)} = ${fig(8 * Math.cos(t1), 3)} − ${fig(-b1 * Math.sin(t1), 2)} = ${mm(p1t.displacement)} mm. The block is ${mm(-p1t.displacement)} mm left of rest.`,
    `Velocity at 0.05 s. v = −x0 ωn sin ωn t + v0 cos ωn t = −0.008 × ${fig(w1, 0)} × ${fig(Math.sin(t1), 4)} + (${fig(c1.v0MPerS, 2)}) × ${fig(Math.cos(t1), 4)} = ${fig(-c1.x0M * w1 * Math.sin(t1), 3)} − ${fig(-c1.v0MPerS * Math.cos(t1), 3)} = ${fig(p1t.velocity, 3)} m/s. It is still moving left.`,
    `Greatest speed and energy. Greatest speed ωn X = ${fig(w1, 0)} × ${fig(p1.amplitude, 3)} = ${fig(p1.greatestSpeed, 3)} m/s. E = ½ k X² = ½ × ${c1.stiffnessNPerM} × ${fig(p1.amplitude, 3)}² = ${fig(p1.totalEnergyJ, 3)} J. Check with the start: ½ k x0² + ½ m v0² = ${fig(p1s.springEnergyJ, 3)} + ${fig(p1s.motionEnergyJ, 3)} = ${fig(p1s.totalEnergyJ, 3)} J.`,
    `Speed passing +8 mm. |v| = ωn √(X² − x²) = ${fig(w1, 0)} × √(17² − 8²) mm/s = ${fig(w1, 0)} × 15 = ${fig(1000 * v8, 0)} mm/s = ${fig(v8, 3)} m/s, now moving right. It is the starting speed again: the same place means the same energy. The push made the swing larger than the pull alone, 17 mm instead of 8 mm.`,
  ] }], slip: '', explanation: '',
};

const P005: GearProblem = {
  ...hinted('V01-P005'), kind: 'practice',
  prompt: 'A block pushed away from the wall. A block of 0.8 kg is on a spring of 500 N/m. When the clock starts it is 7 mm to the left of rest and moving right at 0.6 m/s. Find the natural frequency, the amplitude, the position and velocity at 0.10 s, the energy, and the speed as it passes 15 mm to the right of rest.',
  given: ['m = 0.8 kg', 'k = 500 N/m', 'x0 = 7 mm to the left of rest', 'v0 = 0.6 m/s to the right'],
  fields: [ans('wn', 'Natural angular frequency ωn', 'rad/s', w5, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p5.naturalFrequencyHz, 2, 0.001), ans('tn', 'Period Tn', 's', p5.naturalPeriodS, 3, 0.0001),
    ans('amp', 'Amplitude X', 'mm', 1000 * p5.amplitude, 1, 0.05), ans('x', 'Position at 0.10 s' + RIGHT, 'mm', 1000 * p5t.displacement, 1, 0.05), ans('v', 'Velocity at 0.10 s' + RIGHT, 'm/s', p5t.velocity, 3, 0.001),
    ans('e', 'Energy of the swing', 'J', p5.totalEnergyJ, 3, 0.0005), ans('v15', 'Speed as it passes 15 mm right of rest', 'm/s', v15, 3, 0.001)],
  advice: {
    wn: wrong('use ωn = √(k/m) with k in N/m and m in kg.'), fn: wrong('divide ωn by 2π.'), tn: wrong('the period is 1/fn.'),
    amp: wrong('combine x0 and v0/ωn as √(x0² + (v0/ωn)²), both in millimetres.', [1000 * Math.abs(c5.x0M) + b5, 'the two parts are a quarter of a swing apart in time. Combine them as √(x0² + (v0/ωn)²), not as a sum.']),
    x: wrong('use x = x0 cos ωn t + (v0/ωn) sin ωn t, with the signs of x0 and v0 and ωn t in radians.',
      [1000 * when({ ...c5, x0M: -c5.x0M }, 0.1).displacement, 'check the sign of x0. Left of rest is negative: x0 = −7 mm.'],
      [1000 * when({ ...c5, v0MPerS: 0 }, 0.1).displacement, 'include the (v0/ωn) sin ωn t part: the push matters.'],
      [1000 * when(c5, 0.1 * DEG).displacement, 'ωn t must be in radians. 2.5 rad is about 143°, not 2.5°.']),
    v: wrong('use v = −x0 ωn sin ωn t + v0 cos ωn t, with the signs of x0 and v0.'), e: wrong('the energy is ½ k X², with X in metres.'), v15: wrong('use |v| = ωn √(X² − x²) with x = 15 mm.'),
  },
  methods: [{ name: 'Solution', steps: [
    `x0 = ${fig(c5.x0M, 3)} m, v0 = +${fig(c5.v0MPerS, 1)} m/s.`,
    `ωn = √(${c5.stiffnessNPerM}/${c5.massKg}) = √${fig(c5.stiffnessNPerM / c5.massKg, 0)} = ${fig(w5, 1)} rad/s; fn = ${fig(p5.naturalFrequencyHz, 2)} Hz; Tn = ${fig(p5.naturalPeriodS, 3)} s.`,
    `v0/ωn = ${fig(c5.v0MPerS, 1)}/${fig(w5, 0)} = ${fig(c5.v0MPerS / w5, 3)} m = ${fig(b5, 1)} mm. X = √(7² + 24²) = √${fig(7 ** 2 + 24 ** 2, 0)} = ${mm(p5.amplitude)} mm.`,
    `At 0.10 s, ωn t = ${fig(t5, 1)} rad, cos ${fig(t5, 1)} = ${fig(Math.cos(t5), 4)}, sin ${fig(t5, 1)} = ${fig(Math.sin(t5), 4)}. x = −7 × (${fig(Math.cos(t5), 4)}) + 24 × ${fig(Math.sin(t5), 4)} = ${fig(-7 * Math.cos(t5), 2)} + ${fig(b5 * Math.sin(t5), 2)} = +${mm(p5t.displacement)} mm, right of rest.`,
    `v = −x0 ωn sin ωn t + v0 cos ωn t = 0.007 × ${fig(w5, 0)} × ${fig(Math.sin(t5), 4)} + 0.6 × (${fig(Math.cos(t5), 4)}) = ${fig(-c5.x0M * w5 * Math.sin(t5), 3)} − ${fig(-c5.v0MPerS * Math.cos(t5), 3)} = ${fig(p5t.velocity, 3)} m/s, moving left.`,
    `Greatest speed ωn X = ${fig(w5, 0)} × ${fig(p5.amplitude, 3)} = ${fig(p5.greatestSpeed, 3)} m/s. E = ½ × ${c5.stiffnessNPerM} × ${fig(p5.amplitude, 3)}² = ${fig(p5.totalEnergyJ, 3)} J.`,
    `Passing +15 mm: |v| = ${fig(w5, 0)} × √(25² − 15²) = ${fig(w5, 0)} × 20 = ${fig(1000 * v15, 0)} mm/s = ${fig(v15, 3)} m/s.`,
  ] }], slip: '', explanation: `${fig(w5, 1)} rad/s, amplitude ${mm(p5.amplitude)} mm.`,
};

const k2 = p2f.stiffnessNPerM!;
const P002: GearProblem = {
  id: 'V01-P002', kind: 'worked', figure: 'case-P002',
  prompt: 'A machine lowered onto its springs. A machine of 120 kg sinks 6.0 mm when it is lowered onto its springs. Find its natural frequency and the total stiffness of the springs.',
  given: ['m = 120 kg', 'δst = 6.0 mm'],
  fields: [ans('wn', 'Natural angular frequency ωn', 'rad/s', p2f.naturalFrequencyRadPerS, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p2f.naturalFrequencyHz, 2, 0.001), ans('tn', 'Period Tn', 's', p2f.naturalPeriodS, 3, 0.0001), ans('k', 'Total stiffness k', 'kN/m', k2 / 1000, 0, 0.001)],
  methods: [{ name: 'Solution', steps: [
    'Units first. δst = 6.0 mm = 0.0060 m. Millimetres must become metres before the square root.',
    `Natural frequency. ωn = √(g/δst) = √(${GRAVITY_M_S2}/0.0060) = ${fig(p2f.naturalFrequencyRadPerS, 1)} rad/s. fn = ${fig(p2f.naturalFrequencyRadPerS, 1)}/2π = ${fig(p2f.naturalFrequencyHz, 2)} Hz. Tn = ${fig(p2f.naturalPeriodS, 3)} s. The mass was not needed for this.`,
    `Stiffness. k = m g/δst = 120 × ${GRAVITY_M_S2}/0.0060 = ${fig(k2, 0)} N/m, about ${fig(k2 / 1000, 0)} kN/m.`,
    `Check. √(k/m) = √(${fig(k2, 0)}/120) = ${fig(naturalFrequency(k2, 120), 1)} rad/s, the same. With g = 9.81 m/s² you get 40.44 instead of ${fig(p2f.naturalFrequencyRadPerS, 2)} rad/s; both are accepted. A sinking of only 6 mm already means the machine bounces more than six times a second. Softer mounts would let it sink further and bounce more slowly.`,
  ] }], slip: '', explanation: '',
};

const p7rpm = 60 * p7f.naturalFrequencyHz;
const P007: GearProblem = {
  ...hinted('V01-P007'), kind: 'practice',
  prompt: 'A motor on its mounts. A motor sinks 2.5 mm when it is set on its mounts. Find its natural frequency, and the speed in rev/min at which a motor would turn once for every swing.',
  given: ['δst = 2.5 mm'],
  fields: [ans('wn', 'Natural angular frequency ωn', 'rad/s', p7f.naturalFrequencyRadPerS, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p7f.naturalFrequencyHz, 2, 0.001), ans('n', 'Speed with one turn for every swing', 'rev/min', p7rpm, 0, 0.1)],
  advice: {
    wn: wrong('use ωn = √(g/δst), with δst in metres.', [naturalFrequency(GRAVITY_M_S2, 2.5), 'δst must be in metres: 2.5 mm = 0.0025 m.']),
    fn: wrong('divide ωn by 2π.'),
    n: wrong('one turn for every swing means 60 × fn turns in a minute.', [60 * p7f.naturalFrequencyRadPerS, 'that multiplies ωn by 60. Use fn, the swings per second, not ωn.']),
  },
  methods: [{ name: 'Solution', steps: [
    `ωn = √(${GRAVITY_M_S2}/0.0025) = ${fig(p7f.naturalFrequencyRadPerS, 1)} rad/s; fn = ${fig(p7f.naturalFrequencyRadPerS, 1)}/2π = ${fig(p7f.naturalFrequencyHz, 2)} Hz; Tn = ${fig(p7f.naturalPeriodS, 3)} s.`,
    `N = 60 × ${fig(p7f.naturalFrequencyHz, 3)} = ${fig(p7rpm, 0)} rev/min.`,
  ] }], slip: '', explanation: 'A motor running near 600 rev/min would push this system almost exactly at its own rate. The topic Forced vibration and resonance shows why that matters.',
};

const kt3 = P003shaft.torsionalStiffnessNmPerRad, kt6 = P006shaft.torsionalStiffnessNmPerRad;
const th3a = w3 * 0.005, th3b = w3 * 0.01;
const P003: GearProblem = {
  id: 'V01-P003', kind: 'worked', figure: 'disc',
  prompt: 'A disc on a steel shaft. A disc with J = 0.06 kg·m² is fixed to the free end of a solid steel shaft 12 mm in diameter and 0.6 m long. The other end of the shaft is held. Take G = 80 GPa. The disc is twisted 3° and let go. Find the torsional stiffness, the natural frequency, the greatest angular speed, and the angle after 0.005 s and after 0.010 s.',
  given: ['J = 0.06 kg·m²', 'd = 12 mm', 'L = 0.6 m', 'G = 80 GPa', 'θ0 = 3°, let go at rest'],
  fields: [ans('kt', 'Torsional stiffness kt', 'N·m/rad', kt3, 0, 0.1), ans('wn', 'Natural angular frequency ωn', 'rad/s', w3, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p3.naturalFrequencyHz, 1, 0.001), ans('tn', 'Period Tn', 's', p3.naturalPeriodS, 4, 0.0001),
    ans('om', 'Greatest angular speed', 'rad/s', p3.greatestSpeed, 2, 0.001), ans('th1', 'Angle at 0.005 s (starting side positive)', '°', p3a.displacement / DEG, 2, 0.01), ans('th2', 'Angle at 0.010 s (starting side positive)', '°', p3b.displacement / DEG, 2, 0.01)],
  methods: [{ name: 'Solution', steps: [
    `Polar second moment of area. Jp = π d⁴/32 = π × 0.012⁴/32 = ${fig(P003shaft.polarSecondMomentM4 * 1e9, 2)} × 10⁻⁹ m⁴.`,
    `Torsional stiffness. kt = G Jp/L = 80 × 10⁹ × ${fig(P003shaft.polarSecondMomentM4 * 1e9, 3)} × 10⁻⁹/0.6 = ${fig(kt3, 0)} N·m/rad.`,
    `Natural frequency. ωn = √(kt/J) = √(${fig(kt3, 1)}/0.06) = ${fig(w3, 1)} rad/s. fn = ${fig(p3.naturalFrequencyHz, 1)} Hz. Tn = ${fig(p3.naturalPeriodS, 4)} s.`,
    `Greatest angular speed. θ0 = 3° = ${fig(DISCS.P003.theta0Rad, 4)} rad. Let go at rest, so θ = θ0 cos ωn t, and the greatest angular speed is ωn θ0 = ${fig(w3, 2)} × ${fig(DISCS.P003.theta0Rad, 4)} = ${fig(p3.greatestSpeed, 2)} rad/s.`,
    `Angle at 0.005 s. ωn t = ${fig(th3a, 3)} rad, cos = ${fig(Math.cos(th3a), 3)}, θ = 3° × ${fig(Math.cos(th3a), 3)} = ${deg(p3a.displacement)}°.`,
    `Angle at 0.010 s. ωn t = ${fig(th3b, 3)} rad, cos = ${fig(Math.cos(th3b), 3)}, θ = 3° × ${fig(Math.cos(th3b), 3)} = ${deg(p3b.displacement)}°. The disc is still on the starting side, turning back. The shaft works as a torsion spring and the disc swings about ten times every second, far too fast to follow by eye.`,
  ] }], slip: '', explanation: '',
};

const th6 = w6 * 0.01;
const P006: GearProblem = {
  ...hinted('V01-P006'), kind: 'practice',
  prompt: 'A disc on a thicker shaft. A disc with J = 0.25 kg·m² is fixed to the free end of a solid steel shaft 20 mm in diameter and 0.5 m long, held at its other end. G = 80 GPa. The disc is twisted 2° and let go. Find the torsional stiffness, the natural frequency, the greatest angular speed and the angle after 0.01 s.',
  given: ['J = 0.25 kg·m²', 'd = 20 mm', 'L = 0.5 m', 'G = 80 GPa', 'θ0 = 2°, let go at rest'],
  fields: [ans('kt', 'Torsional stiffness kt', 'N·m/rad', kt6, 0, 0.1), ans('wn', 'Natural angular frequency ωn', 'rad/s', w6, 1, 0.01), ans('fn', 'Natural frequency fn', 'Hz', p6.naturalFrequencyHz, 1, 0.001), ans('tn', 'Period Tn', 's', p6.naturalPeriodS, 4, 0.0001),
    ans('om', 'Greatest angular speed', 'rad/s', p6.greatestSpeed, 2, 0.001), ans('th', 'Angle at 0.01 s (starting side positive)', '°', p6t.displacement / DEG, 2, 0.01)],
  advice: {
    kt: wrong('use kt = G Jp/L with Jp = π d⁴/32 and d in metres.', [kt6 / 0.02 ** 2, 'the diameter is raised to the fourth power. Use d⁴, not d², with d = 0.020 m.']),
    wn: wrong('use ωn = √(kt/J).', [1 / w6, 'J goes underneath: ωn = √(kt/J).']),
    fn: wrong('divide ωn by 2π.'), tn: wrong('the period is 1/fn.'),
    om: wrong('the greatest angular speed is ωn θ0, with θ0 in radians.', [w6 * 2, 'change 2° to radians (multiply by π/180) before you multiply by ωn.']),
    th: wrong('use θ = θ0 cos ωn t, with ωn t in radians.'),
  },
  methods: [{ name: 'Solution', steps: [
    `Jp = π × 0.020⁴/32 = ${fig(P006shaft.polarSecondMomentM4 * 1e8, 3)} × 10⁻⁸ m⁴.`,
    `kt = 80 × 10⁹ × ${fig(P006shaft.polarSecondMomentM4 * 1e8, 3)} × 10⁻⁸/0.5 = ${fig(kt6, 0)} N·m/rad.`,
    `ωn = √(${fig(kt6, 0)}/0.25) = ${fig(w6, 1)} rad/s; fn = ${fig(p6.naturalFrequencyHz, 1)} Hz; Tn = ${fig(p6.naturalPeriodS, 4)} s.`,
    `θ0 = 2° = ${fig(DISCS.P006.theta0Rad, 4)} rad. Greatest angular speed ωn θ0 = ${fig(w6, 1)} × ${fig(DISCS.P006.theta0Rad, 4)} = ${fig(p6.greatestSpeed, 2)} rad/s.`,
    `At 0.01 s, ωn t = ${fig(th6, 3)} rad, cos = ${fig(Math.cos(th6), 3)}. θ = 2° × ${fig(Math.cos(th6), 3)} = +${deg(p6t.displacement)}°.`,
  ] }], slip: '', explanation: '',
};

const P004: GearProblem = {
  id: 'V01-P004', kind: 'worked', figure: 'case-P004',
  prompt: 'A test rig that swings once every 0.40 s. (a) The pull is doubled. How long is one swing? (b) The block is replaced by one 1.5 times as heavy, on the same spring. How long is one swing? (c) With the heavier block, how many times stiffer must the spring be to bring the swing back to 0.40 s?',
  given: ['Tn = 0.40 s with the first block', 'Then the pull is doubled', 'Then a block 1.5 times as heavy', 'The mass and the stiffness themselves are not given'],
  fields: [ans('a', '(a) Period with the pull doubled', 's', p4pulled.naturalPeriodS, 3, 0.0001), ans('b', '(b) Period with the heavier block', 's', p4heavy.naturalPeriodS, 3, 0.0001), factor('c', '(c) The spring must be stiffer by', p4stiffness, 1)],
  methods: [{ name: 'Solution', steps: [
    'The rule. Tn = 2π √(m/k). The pull is not in it, and Tn changes with the square root of m/k.',
    `(a) The pull does not change the period: Tn = ${fig(P4, 3)} s.`,
    `(b) Tn = 0.40 × √1.5 = ${fig(p4heavy.naturalPeriodS, 3)} s. Not 0.60 s: the period grows with the square root of the mass.`,
    `(c) For 0.40 s again, m/k must return to its old value. The mass is 1.5 times as large, so the stiffness must also be 1.5 times as large, and the period is then ${fig(p4same.naturalPeriodS, 3)} s. Only the ratio of mass to stiffness sets the time of a swing. The size of the pull never enters.`,
  ] }], slip: '', explanation: '',
};

const P008: GearProblem = {
  ...hinted('V01-P008'), kind: 'practice',
  prompt: 'A new spring and a new block. A rig vibrates at 5.0 Hz. Its spring is replaced by one 4 times as stiff and its block by one 2 times as heavy. Find the new frequency and period. Then: by how many times must the original block’s mass be multiplied to bring the frequency back to 5.0 Hz with the new spring?',
  given: ['fn = 5.0 Hz', 'New spring: 4 times as stiff', 'New block: 2 times as heavy'],
  fields: [ans('fn', 'New frequency fn', 'Hz', p8.naturalFrequencyHz, 2, 0.001), ans('tn', 'New period Tn', 's', p8.naturalPeriodS, 3, 0.0001), factor('m', 'Mass factor that gives 5.0 Hz again', p8factor, 0)],
  advice: {
    fn: wrong('find how k/m changes, then use its square root.', [5 * 2, 'the frequency grows with the square root of k/m, not with k/m itself.'], [p8back.naturalFrequencyHz * Math.SQRT1_2, 'k/m is 4 over 2, not 2 over 4. A stiffer spring raises the frequency.']),
    tn: wrong('the period is 1/fn.'), m: wrong('for the same frequency, k/m must return to its old value.'),
  },
  methods: [{ name: 'Solution', steps: [
    `k/m becomes 4/2 = 2 times as large, so fn = 5.0 × √2 = ${fig(p8.naturalFrequencyHz, 2)} Hz and Tn = 1/${fig(p8.naturalFrequencyHz, 2)} = ${fig(p8.naturalPeriodS, 3)} s.`,
    `For 5.0 Hz again, k/m must return to its old value. With 4 times the stiffness the mass must be 4 times the original, which gives ${fig(p8back.naturalFrequencyHz, 1)} Hz.`,
  ] }], slip: '', explanation: '',
};

/** In this order each worked example has the practice problem of the same method beside it. */
export const solved: readonly GearProblem[] = [P001, P005, P002, P007, P003, P006, P004, P008];

const SAME = ['The time stays the same', 'The time changes'] as const;
const changeField = (id: keyof typeof CHANGES, label: string) => choice(id, label, SAME, Math.abs(run(CHANGES[id]).naturalPeriodS - run(SIX).naturalPeriodS) < 1e-9 ? 0 : 1);
const w101 = p101.naturalFrequencyRadPerS, w102 = p102.naturalFrequencyRadPerS, w103 = p103.naturalFrequencyRadPerS, b103 = 1000 * CASES.P103.v0MPerS / w103, T104 = p104.naturalPeriodS, k102 = p102.stiffnessNPerM!;
const item = (id: string, lo: string, p: Omit<GearProblem, 'id' | 'kind' | 'lo' | 'slip' | 'figure'>): GearProblem => ({ ...p, ...hinted(id), kind: 'item', lo, slip: '' });

export const items: readonly GearProblem[] = [
  item('V01-P101', 'LO1', {
    prompt: 'A disc with an inertia of 0.032 kg·m² is on a shaft of torsional stiffness 800 N·m/rad. Find its natural frequency in Hz and its period.',
    fields: [ans('fn', 'Natural frequency fn', 'Hz', p101.naturalFrequencyHz, 1, 0.001), ans('tn', 'Period Tn', 's', p101.naturalPeriodS, 4, 0.0001)],
    advice: {
      fn: wrong('find ωn from kt and J first, then turn it into Hz.', [w101, '158 is ωn in rad/s. Divide by 2π to get Hz.'], [w101 * 2 * Math.PI, 'divide ωn by 2π; do not multiply.'], [1 / w101, 'the inertia goes underneath: ωn = √(kt/J).']),
      tn: wrong('find ωn from kt and J first. The period is 1/fn.', [1 / w101, 'the inertia goes underneath: ωn = √(kt/J).']),
    },
    explanation: `ωn = √(800/0.032) = ${fig(w101, 0)} rad/s, so fn = ${fig(w101, 0)}/2π = ${fig(p101.naturalFrequencyHz, 1)} Hz and Tn = ${fig(p101.naturalPeriodS, 4)} s.`,
  }),
  item('V01-P102', 'LO1', {
    prompt: 'A pump of 60 kg sinks 4.0 mm when it is lowered onto its mounts. Find its natural frequency in Hz and the total stiffness of the mounts.',
    fields: [ans('fn', 'Natural frequency fn', 'Hz', p102.naturalFrequencyHz, 2, 0.001), ans('k', 'Total stiffness k', 'N/m', k102, 0, 1)],
    advice: {
      fn: wrong('the sinking alone gives the frequency; the mass is needed only for the stiffness.',
        [naturalFrequency(GRAVITY_M_S2, 4) / (2 * Math.PI), 'the static deflection must be in metres: 4.0 mm = 0.0040 m.'], [naturalFrequency(GRAVITY_M_S2, 4), 'the static deflection must be in metres: 4.0 mm = 0.0040 m.'], [w102, 'that is ωn in rad/s. Divide by 2π for Hz.']),
      k: wrong('use k = m g/δst, with δst in metres.', [(60 * GRAVITY_M_S2) / 4, 'δst must be in metres for the stiffness too.']),
    },
    explanation: `ωn = √(${GRAVITY_M_S2}/0.0040) = ${fig(w102, 1)} rad/s, fn = ${fig(p102.naturalFrequencyHz, 2)} Hz; k = 60 × ${GRAVITY_M_S2}/0.0040 = ${fig(k102, 0)} N/m.`,
  }),
  item('V01-P103', 'LO2', {
    prompt: 'A block of 3 kg on a spring of 2700 N/m is 5 mm to the right of rest and moving right at 0.36 m/s when the clock starts. Find the amplitude, and the position at 0.08 s.',
    fields: [ans('amp', 'Amplitude X', 'mm', 1000 * p103.amplitude, 1, 0.05), ans('x', 'Position at 0.08 s' + RIGHT, 'mm', 1000 * p103t.displacement, 2, 0.05)],
    advice: {
      amp: wrong('write x0 and v0 with their signs, find ωn, then use X = √(x0² + (v0/ωn)²).',
        [1000 * CASES.P103.x0M + b103, 'the two parts are a quarter of a swing apart in time: X = √(x0² + (v0/ωn)²), not their sum.'], [1000 * CASES.P103.x0M, 'the starting speed adds to the swing.'], [1000 * CASES.P103.v0MPerS, 'divide v0 by ωn before you combine it with x0.']),
      x: wrong('write x0 and v0 with their signs, find ωn, then use the formula for x.',
        [1000 * when({ ...CASES.P103, v0MPerS: 0 }, 0.08).displacement, 'include the (v0/ωn) sin ωn t part.'], [1000 * when(CASES.P103, 0.08 * DEG).displacement, 'use radians, not degrees, for ωn t.']),
    },
    explanation: `ωn = ${fig(w103, 0)} rad/s, v0/ωn = ${fig(b103, 0)} mm, X = √(5² + 12²) = ${mm(p103.amplitude)} mm. At 0.08 s, ωn t = ${fig(w103 * 0.08, 1)} rad: x = 5 cos ${fig(w103 * 0.08, 1)} + 12 sin ${fig(w103 * 0.08, 1)} = ${fig(5 * Math.cos(w103 * 0.08), 2)} + ${fig(b103 * Math.sin(w103 * 0.08), 2)} = ${signed(1000 * p103t.displacement, 2)} mm.`,
  }),
  item('V01-P104', 'LO2', {
    prompt: 'A block of 0.5 kg on a spring of 800 N/m is struck at its rest position and starts moving left at 0.6 m/s. Where is it at 0.03 s, and when does it first reach its leftmost point?',
    fields: [ans('x', 'Position at 0.03 s' + RIGHT, 'mm', 1000 * p104t.displacement, 1, 0.05), ans('t', 'Time of the first leftmost point', 's', leftmost, 4, 0.0001)],
    advice: {
      x: wrong('find ωn first. The block starts at the centre, so only the sine part is left.', [-1000 * p104t.displacement, 'the block was moving left, so v0 is negative and the block is left of rest.']),
      t: wrong('find ωn first. The block starts at the centre, so only the sine part is left.', [T104, 'that is a whole period. The leftmost point comes a quarter of the way through.'], [T104 / 2, 'that is half a period; by then the block is back at the centre.']),
    },
    explanation: `ωn = √(800/0.5) = ${fig(p104.naturalFrequencyRadPerS, 0)} rad/s, v0/ωn = ${mm(CASES.P104.v0MPerS / p104.naturalFrequencyRadPerS, 0)} mm. At 0.03 s, x = −15 sin 1.2 = ${mm(p104t.displacement)} mm. The block is furthest left (${mm(p104left.displacement, 0)} mm) a quarter period after the start: Tn/4 = ${fig(T104, 3)}/4 = ${fig(leftmost, 4)} s.`,
  }),
  item('V01-P105', 'LO3', {
    prompt: 'A rig swings once every 0.30 s. Its block is replaced by one 2.25 times as heavy, on the same spring. How long does one swing take now? Answer without working out k or m.',
    fields: [ans('tn', 'Period Tn', 's', p105.naturalPeriodS, 3, 0.0001)],
    advice: { tn: wrong('multiply the old period by the square root of the mass factor.', [0.3 * 2.25, 'the period grows with the square root of the mass, not with the mass itself.'], [0.3 / 1.5, 'a heavier block swings more slowly, so the period gets longer.']) },
    explanation: `Tn = 0.30 × √2.25 = 0.30 × 1.5 = ${fig(p105.naturalPeriodS, 3)} s.`,
  }),
  item('V01-P106', 'LO3', {
    prompt: `A rig of 1.5 kg on 2400 N/m swings once every ${fig(run(SIX).naturalPeriodS, 3)} s. For each change, say whether the time of one swing stays the same.`,
    fields: [changeField('a', '(a) Pull it twice as far before letting go'), changeField('b', '(b) Double the mass'), changeField('c', '(c) Double both the mass and the stiffness'), changeField('d', '(d) Hang the same rig vertically'), changeField('e', '(e) Double the stiffness')],
    advice: {
      a: ['', 'the pull changes the size of the swing, not its time.'],
      b: [`doubling the mass changes k/m. The swing would take ${fig(run(CHANGES.b).naturalPeriodS, 3)} s.`, ''],
      c: ['', 'compare k/m before and after: both numbers were doubled.'],
      d: ['', `hanging it lowers the rest position by m g/k, ${mm(run(SIX).staticDeflectionIfHungM!, 2)} mm here; the rate stays √(k/m).`],
      e: [`doubling the stiffness changes k/m. The swing would take ${fig(run(CHANGES.e).naturalPeriodS, 3)} s.`, ''],
    },
    explanation: 'Only k/m sets the period. (a) and (d) leave k and m alone; (c) changes both by the same factor, so k/m is unchanged.',
  }),
  item('V01-P107', 'LO4', {
    prompt: 'A block of 1.2 kg on a spring of 750 N/m is pulled 24 mm and let go. How fast is it moving as it passes 12 mm from its rest position?',
    fields: [ans('v', 'Speed at 12 mm from rest', 'm/s', v12, 3, 0.001)],
    advice: { v: wrong('use the energy: what the spring has lost between 24 mm and 12 mm, the block has gained.', [p107.greatestSpeed / 2, 'half way out is not half speed: the speed is ωn √(X² − x²).'], [p107.greatestSpeed, 'that is the speed at the centre. At 12 mm the spring still holds some energy.']) },
    explanation: `ωn = √(750/1.2) = ${fig(p107.naturalFrequencyRadPerS, 0)} rad/s; |v| = ${fig(p107.naturalFrequencyRadPerS, 0)} × √(24² − 12²) mm/s = ${fig(1000 * v12, 0)} mm/s = ${fig(v12, 3)} m/s.`,
  }),
  item('V01-P108', 'LO4', {
    prompt: 'A block of 2 kg on a spring of 1800 N/m swings 30 mm each way. Where is the energy shared equally between the spring and the moving block, and how much is each share?',
    fields: [ans('x', 'Distance from rest, on either side', 'mm', 1000 * sharedX, 1, 0.05), ans('e', 'Each share of the energy', 'J', shared, 3, 0.0005)],
    advice: {
      x: wrong('find the total energy first, then the position where the spring holds half of it.', [1000 * p108.amplitude / 2, `at half the amplitude the spring holds only a quarter of the energy, ${fig(halfOut, 3)} J. The spring’s energy grows with x².`]),
      e: wrong('find the total energy first. Each share is half of it.', [p108.totalEnergyJ, 'that is the total. Each share is half of it.']),
    },
    explanation: `E = ½ × 1800 × 0.030² = ${fig(p108.totalEnergyJ, 3)} J; each share ${fig(shared, 3)} J at x = 30/√2 = ${mm(sharedX)} mm.`,
  }),
];
export const ASSESSMENT_NOTE = 'Right is positive. Draft questions, faculty review pending.';
