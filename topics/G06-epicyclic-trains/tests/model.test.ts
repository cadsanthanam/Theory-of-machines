// G06 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), and the input rules
// that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import * as model from '../model';
import type { AssemblyInput, Condition, SimpleMember, SimpleTrainData, SimpleTrainInput, TorqueInput, TwoSunMember, TwoSunTrainInput } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, unknown> } };
const cases = ref.cases as unknown as Case[];
const run = (i: Record<string, unknown>) => ('planetCounts' in i ? model.planetAssembly(i as unknown as AssemblyInput) : 'torque' in i ? model.solveTorques(i as unknown as TorqueInput) : model.solveEpicyclic(i as unknown as SimpleTrainInput));
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance;
const near = (got: unknown, want: number, scale: number, what: string) => { expect(typeof got, what).toBe('number'); expect(Math.abs((got as number) - want), what).toBeLessThanOrEqual(floor * scale + relative * Math.abs(want)); };

describe('every chapter fixture of this topic', () => {
  it('is here: 27 cases with unique names', () => { expect(cases).toHaveLength(27); expect(new Set(cases.map((c) => c.id)).size).toBe(27); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>, given = (c.inputs.constraints ?? []) as { omega_rad_s?: number }[];
    const speed = Math.max(...given.map((g) => Math.abs(g.omega_rad_s ?? 0)), 0) || 1, torque = Math.abs((c.inputs.torque as { torque_N_m: number } | undefined)?.torque_N_m ?? 1);
    expect(r.status).toBe(c.expected.status);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    expect(data.classification ?? null).toBe(c.expected.classification);
    for (const [key, want] of Object.entries(c.expected.outputs)) {
      if (typeof want === 'number' && key !== 'mostPlanetsThatClear') near(data[key], want, key.endsWith('_rad_s') ? speed : key.endsWith('_N_m') ? torque : 1, key);
      else expect(data[key], key).toEqual(want);
    }
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect(Object.keys(c.inputs)).toContain(f.split('.')[0]); }
  });
});

const speed = <M extends string>(member: M, omega_rad_s: number): Condition<M> => ({ kind: 'speed', member, omega_rad_s }), lock = <M extends string>(member: M, other: M): Condition<M> => ({ kind: 'lock', member, with: other });
const S = (constraints: readonly Condition<SimpleMember>[], patch: Partial<SimpleTrainInput> = {}): SimpleTrainInput => ({ layout: 'sun-planet-ring', zSun: 24, zPlanet: 18, zRing: 60, module_m: 0.0025, constraints, ...patch });
const D = (constraints: readonly Condition<TwoSunMember>[], patch: Partial<TwoSunTrainInput> = {}): TwoSunTrainInput => ({ layout: 'two-sun-compound-planet', zA: 40, zB: 30, zC: 25, zD: 45, module_m: 0.002, constraints, ...patch });
const F1 = [speed('ring', 0), speed('sun', 35)] as const;
const refused = (r: { status: string; diagnostics: { code: string }[] }, status: string, ...want: string[]) => { expect(r.status).toBe(status); expect(codes(r)).toEqual(want.sort()); };
const solved = (i: SimpleTrainInput): SimpleTrainData => { const r = model.solveEpicyclic(i); if (r.status !== 'valid') throw new Error(r.status + codes(r)); return r.data; };

describe('input rules that have no chapter fixture', () => {
  it('tooth counts from 3 to 500, whole, in both layouts, with every field named', () => {
    for (const z of [2, 501, 0, -20]) refused(model.solveEpicyclic(S(F1, { zSun: z })), 'invalid-input', 'teeth-out-of-range');
    const r = model.solveEpicyclic(D([], { zA: 40.5, zB: NaN, zC: 2 })); refused(r, 'invalid-input', 'teeth-not-integer', 'teeth-out-of-range');
    expect(r.diagnostics.map((d) => d.fields)).toEqual([['zA', 'zB'], ['zC']]);
  });
  it('a module that is not above zero, a speed that is not finite', () => {
    for (const m of [0, -1, NaN, Infinity]) { refused(model.solveEpicyclic(S(F1, { module_m: m })), 'invalid-input', 'module-not-positive'); refused(model.solveEpicyclic(D([], { module_m: m })), 'invalid-input', 'module-not-positive'); }
    for (const w of [NaN, Infinity]) refused(model.solveEpicyclic(S([speed('sun', w), speed('ring', 0)])), 'invalid-input', 'speed-not-finite');
  });
  it('a lock of a member to itself, an unknown member, kind or layout', () => {
    refused(model.solveEpicyclic(S([lock('sun', 'sun'), speed('arm', 1)])), 'invalid-input', 'lock-needs-two-members');
    refused(model.solveEpicyclic(S([speed('A' as 'sun', 1), lock('sun', 'D' as 'ring')])), 'invalid-input', 'member-unknown');
    refused(model.solveEpicyclic(D([speed('sun' as 'A', 1)])), 'invalid-input', 'member-unknown');
    refused(model.solveEpicyclic(S([{ kind: 'spring', member: 'sun', with: 'ring' } as unknown as Condition<SimpleMember>])), 'invalid-input', 'condition-unknown');
    refused(model.solveEpicyclic({ ...S(F1), layout: 'bevel' as 'sun-planet-ring' }), 'invalid-input', 'layout-unknown');
  });
  it('a number of planets that is not a whole number from 2 on', () => {
    for (const n of [1, 0, -3, 2.5, NaN, 501]) { refused(model.solveEpicyclic(S(F1, { planetCount: n })), 'invalid-input', 'planet-count-out-of-range'); refused(model.planetAssembly({ ...S([]), planetCounts: [3, n] }), 'invalid-input', 'planet-count-out-of-range'); }
  });
  it('two suns that cannot share a centre', () => { refused(model.solveEpicyclic(D([speed('A', 0), speed('arm', 1)], { zD: 44 })), 'infeasible', 'centre-distance-mismatch'); });
  it('the assembly check refuses the same teeth as the train', () => { refused(model.planetAssembly({ ...S([]), zRing: 62, planetCounts: [3] }), 'infeasible', 'ring-teeth-mismatch'); refused(model.planetAssembly({ ...S([]), zPlanet: 18.5, planetCounts: [3] }), 'invalid-input', 'teeth-not-integer'); });
});

describe('conditions are judged together', () => {
  it('no condition, one lock, or the planet given twice alike: something is missing', () => { for (const c of [[], [lock('sun', 'ring')], [speed('planet', 5), speed('planet', 5)]] as Condition<SimpleMember>[][]) refused(model.solveEpicyclic(S(c)), 'underdetermined', 'needs-two-conditions'); });
  it('the order of the conditions does not matter', () => { expect(solved(S([...F1].reverse()))).toEqual(solved(S(F1))); });
  it('any two of the four speeds give back the other two', () => {
    const all = { sun: 35, ring: 0, arm: 10, planet: -35 * (2 / 3) }, names = ['sun', 'ring', 'arm', 'planet'] as const; // arm 24 x 35 / 84; planet 10 - (24/18) x 25
    for (const a of names) for (const b of names) if (a !== b) { const d = solved(S([speed(a, all[a]), speed(b, all[b])])); expect(d.omegaSun_rad_s).toBeCloseTo(35, 10); expect(d.omegaRing_rad_s).toBeCloseTo(0, 10); expect(d.omegaArm_rad_s).toBeCloseTo(10, 10); expect(d.omegaPlanet_rad_s).toBeCloseTo(all.planet, 10); expect(d.classification).toBe('planetary'); }
  });
  it('every pair of members can be locked, and then all four turn alike', () => {
    for (const [a, b] of [['sun', 'ring'], ['sun', 'arm'], ['ring', 'arm'], ['sun', 'planet']] as const) { const r = model.solveEpicyclic(S([lock(a, b), speed('sun', -12)])); expect(codes(r)).toEqual(['locked-train']); expect(r.data).toMatchObject({ classification: 'locked', omegaSun_rad_s: -12, omegaRing_rad_s: -12, omegaArm_rad_s: -12, omegaPlanet_rad_s: -12 }); }
  });
  it('a third condition is accepted when it agrees and refused when it does not, and a unit train says so in every case', () => {
    expect(codes(model.solveEpicyclic(S([...F1, speed('arm', 10)])))).toEqual(['redundant-condition']); refused(model.solveEpicyclic(S([...F1, speed('arm', 10.0001)])), 'infeasible', 'conditions-conflict');
    refused(model.solveEpicyclic(D([speed('A', 10), speed('D', 9)], { zC: 30, zD: 40 })), 'infeasible', 'conditions-conflict', 'unit-train-value');
    refused(model.solveEpicyclic(D([lock('A', 'D'), speed('arm', 9)], { zC: 30, zD: 40 })), 'underdetermined', 'needs-two-conditions', 'unit-train-value'); // this lock says nothing here
    expect(codes(model.solveEpicyclic(D([lock('A', 'D'), speed('arm', 9)])))).toEqual(['locked-train']);
  });
  it('a member at rest is exactly zero, never a rounding remainder and never minus zero', () => {
    const d = solved(S([speed('sun', 350.7), speed('ring', (-350.7 * 24) / 60)])); expect(Object.is(d.omegaArm_rad_s, 0)).toBe(true); expect(d.classification).toBe('arm-at-rest');
    expect(Object.is(solved(S([speed('sun', -0), speed('ring', 0)])).omegaSun_rad_s, 0)).toBe(true);
  });
});

describe('properties of the train', () => {
  const teeth = [[24, 18], [30, 21], [12, 40], [60, 12]] as const;
  it('the planet teeth do not change the relation between sun, ring and arm; the relation holds for two random inputs', () => {
    for (const [s, p] of teeth) { const r = s + 2 * p, d = solved(S([speed('sun', 41), speed('arm', -7)], { zSun: s, zPlanet: p, zRing: r })); expect(s * d.omegaSun_rad_s + r * d.omegaRing_rad_s).toBeCloseTo((s + r) * -7, 9); }
  });
  it('the speed line is straight: the planet centre is the mean of the two mesh points, and the planet spins by their difference', () => {
    for (const [s, p] of teeth) {
      const d = solved(S([speed('sun', 41), speed('ring', -7)], { zSun: s, zPlanet: p, zRing: s + 2 * p })), [a, b, c] = d.speedLine;
      expect(b.speed_m_s).toBeCloseTo((a.speed_m_s + c.speed_m_s) / 2, 12); expect(b.radius_m).toBeCloseTo((a.radius_m + c.radius_m) / 2, 12); expect((c.speed_m_s - a.speed_m_s) / (c.radius_m - a.radius_m)).toBeCloseTo(d.omegaPlanet_rad_s, 9);
    }
    const line = solved(S([speed('ring', 0), speed('sun', (350 * Math.PI) / 30)])).speedLine.map((x) => x.speed_m_s); [1.0996, 0.5498, 0].forEach((v, i) => expect(line[i]).toBeCloseTo(v, 4)); // plan section 3.6
  });
  it('row 1 and row 3 of the table', () => {
    const d = solved(S(F1)); expect(d.rowOne.first).toBe(1); expect(d.rowOne.planet).toBeCloseTo(-4 / 3, 14); expect(d.rowOne.last).toBeCloseTo(-0.4, 14);
    const three = model.rowThree(d.rowOne, d.tableX_rad_s, d.tableY_rad_s); expect(three.first).toBeCloseTo(35, 12); expect(three.last).toBeCloseTo(0, 12); expect(three.arm).toBe(10); expect(model.rowThree({ first: 1, planet: -2, last: 3 }, 10, 5)).toEqual({ arm: 5, first: 15, planet: -15, last: 35 });
  });
  it('the most planets agrees with planet centres placed on a circle', () => {
    for (const [s, p] of [...teeth, [20, 16], [24, 21], [100, 12]] as const) {
      const gap = (n: number) => Math.hypot(((s + p) / 2) * (Math.cos((2 * Math.PI) / n) - 1), ((s + p) / 2) * Math.sin((2 * Math.PI) / n)) - (p + 2); let n = 2; while (gap(n + 1) > 1e-9) n++;
      expect(model.planetAssembly({ ...S([]), zSun: s, zPlanet: p, zRing: s + 2 * p, planetCounts: [2] }).data!.mostPlanetsThatClear).toBe(n);
    }
  });
});

describe('torques of an ideal train (draft)', () => {
  const T = (constraints: readonly Condition<SimpleMember>[], member: SimpleMember, torque_N_m: number): TorqueInput => ({ ...S(constraints), torque: { member, torque_N_m } });
  it('needs exactly one member at rest and the torque on one of the other two', () => {
    for (const t of [T([speed('sun', 35), speed('ring', -7)], 'sun', 30), T([lock('sun', 'ring'), speed('arm', 3)], 'sun', 30), T([speed('sun', 0), speed('ring', 0)], 'sun', 30), T(F1, 'ring', 30), T(F1, 'planet', 30)]) refused(model.solveTorques(t), 'unsupported', 'torque-needs-one-held-member');
  });
  it('refuses a torque that is not finite and an unknown member, and passes on what is wrong with the train', () => {
    refused(model.solveTorques(T(F1, 'sun', NaN)), 'invalid-input', 'torque-not-finite'); refused(model.solveTorques(T(F1, 'A' as 'sun', 1)), 'invalid-input', 'member-unknown');
    refused(model.solveTorques(T([speed('sun', 3)], 'sun', 1)), 'underdetermined', 'needs-two-conditions'); refused(model.solveTorques({ ...T(F1, 'sun', 1), zRing: 61 }), 'infeasible', 'ring-teeth-mismatch');
  });
  it('for every held member and driver the torques are as sun teeth to ring teeth to minus their sum, and torques and powers sum to zero', () => {
    const members = ['sun', 'ring', 'arm'] as const, part = { sun: 24, ring: 60, arm: -84 };
    for (const held of members) for (const driver of members) if (held !== driver) {
      const r = model.solveTorques(T([speed(held, 0), speed(driver, -20)], driver, 17)); if (r.status !== 'valid') throw new Error(r.status); const d = r.data, k = 17 / part[driver];
      expect(d.torqueSun_N_m).toBeCloseTo(24 * k, 10); expect(d.torqueRing_N_m).toBeCloseTo(60 * k, 10); expect(d.torqueArm_N_m).toBeCloseTo(-84 * k, 10); expect(d.heldMember).toBe(held);
      expect(d.holdingTorque_N_m).toBeCloseTo(part[held] * k, 10); expect(d.outputTorque_N_m).toBeCloseTo(part[d.outputMember] * k, 10); expect(new Set([held, driver, d.outputMember]).size).toBe(3);
      expect(d.powerSun_W + d.powerRing_W + d.powerArm_W).toBeCloseTo(0, 9); expect({ sun: d.powerSun_W, ring: d.powerRing_W, arm: d.powerArm_W }[driver]).toBeCloseTo(-340, 9);
    }
  });
  it('gives powers for the case of the chapter plan', () => { const r = model.solveTorques(cases.find((c) => c.id === 'G06-X1')!.inputs as unknown as TorqueInput); if (r.status !== 'valid') throw new Error(); expect(r.data.powerSun_W).toBeCloseTo((30 * 350 * Math.PI) / 30, 8); expect(r.data.powerArm_W).toBeCloseTo((-30 * 350 * Math.PI) / 30, 8); expect(r.data.powerRing_W).toBe(0); });
});
