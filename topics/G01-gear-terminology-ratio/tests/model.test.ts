// G01 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), and the input rules
// that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import * as model from '../model';
import type { CanMeshInput, PairData, PairInput, SelectPairInput } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: null; diagnostics: string[]; outputs: Record<string, number | boolean> } };
const cases = ref.cases as unknown as Case[];
const run = (inputs: Record<string, unknown>) => 'moduleA_m' in inputs ? model.canMesh(inputs as unknown as CanMeshInput) : 'targetOmega2OverOmega1Magnitude' in inputs ? model.selectPair(inputs as unknown as SelectPairInput) : model.solvePair(inputs as unknown as PairInput);
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance;
/** The natural scale of a quantity: the module for lengths, the driver speed for speeds, 1 for pure numbers. */
const scaleOf = (key: string, inputs: Record<string, unknown>) => key.endsWith('_rad_s') || key.endsWith('_m_s') ? Math.abs(Number(inputs.omega1_rad_s)) || 1 : key.endsWith('_m') ? Number(inputs.module_m ?? inputs.moduleA_m) : 1;

describe('every chapter fixture of this topic', () => {
  it('is here: 18 cases with unique names', () => { expect(cases).toHaveLength(18); expect(new Set(cases.map((c) => c.id)).size).toBe(18); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>;
    expect(r.status).toBe(c.expected.status);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    expect(c.expected.classification).toBeNull();
    for (const [key, want] of Object.entries(c.expected.outputs)) {
      const got = data[key];
      if (typeof want === 'number' && !Number.isInteger(want)) {
        expect(typeof got, key).toBe('number');
        expect(Math.abs((got as number) - want), key).toBeLessThanOrEqual(floor * scaleOf(key, c.inputs) + relative * Math.abs(want));
      } else if (typeof want === 'number' && /_|gearRatio|omega/.test(key)) expect(Math.abs((got as number) - want), key).toBeLessThanOrEqual(floor * scaleOf(key, c.inputs) + relative * Math.abs(want));
      else expect(got, key).toBe(want); // whole counts and true/false values
    }
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect(Object.keys(c.inputs)).toContain(f); }
  });
  it('a ring whose tip circle coincides with its base circle counts as clear, in agreement with the least tooth count', () => {
    // Tip on base: z (1 - cos phi) = 2 ka. The angle is found from that, so rounding puts one circle a hair inside the other.
    for (const ka of [0.5, 0.8, 1, 1.25]) for (let z = 15; z <= 160; z++) {
      const pressureAngle_rad = Math.acos(1 - (2 * ka) / z);
      if (pressureAngle_rad < model.PRESSURE_ANGLE_MIN_RAD || pressureAngle_rad > model.PRESSURE_ANGLE_MAX_RAD) continue;
      const ask = (z2: number) => model.solvePair({ module_m: 0.004, z1: 3, z2, mesh: 'internal', pressureAngle_rad, omega1_rad_s: 1, addendumCoefficient: ka });
      expect(ask(z).data, `${z} teeth, addendum ${ka}`).toMatchObject({ ringTipClearOfBaseCircle: true, smallestRingTeethWithTipsOutsideBaseCircle: z });
      expect(ask(z).diagnostics).toEqual([]);
      expect(codes(ask(z - 1))).toEqual(['ring-tip-inside-base-circle']);
    }
  });
  it('a driver at rest gives a plain zero, never minus zero', () => {
    const r = model.solvePair(cases.find((c) => c.id === 'G01-F4')!.inputs as unknown as PairInput);
    expect(Object.is(r.data!.omega2_rad_s, 0)).toBe(true);
    expect(Object.is(r.data!.pitchLineSpeed_m_s, 0)).toBe(true);
  });
});

const PAIR: PairInput = { module_m: 0.004, z1: 18, z2: 45, mesh: 'external', pressureAngle_rad: (20 * Math.PI) / 180, omega1_rad_s: 78 };
const MESH: CanMeshInput = { moduleA_m: 0.004, moduleB_m: 0.004, pressureAngleA_rad: 0.349, pressureAngleB_rad: 0.349 };
const PICK: SelectPairInput = { module_m: 0.004, centreDistance_m: 0.126, targetOmega2OverOmega1Magnitude: 0.4, mesh: 'external' };
const refused = (r: ReturnType<typeof run>, ...want: string[]) => { expect(r.status).toBe('invalid-input'); expect(r.data).toBeUndefined(); expect(codes(r)).toEqual(want.sort()); };

describe('input rules that have no chapter fixture', () => {
  it.each(['z1', 'z2'] as const)('%s not a number, not whole, too small or too large', (z) => {
    refused(model.solvePair({ ...PAIR, [z]: NaN }), z + '-not-finite');
    refused(model.solvePair({ ...PAIR, [z]: Infinity }), z + '-not-finite');
    refused(model.solvePair({ ...PAIR, [z]: 20.5 }), z + '-not-integer');
    refused(model.solvePair({ ...PAIR, [z]: 2 }), z + '-out-of-range');
    refused(model.solvePair({ ...PAIR, [z]: 501 }), z + '-out-of-range');
    expect(model.solvePair({ ...PAIR, [z]: 3 }).status).toBe('valid');
    expect(model.solvePair({ ...PAIR, [z]: 500 }).status).toBe('valid');
  });
  it('an unknown kind of mesh', () => {
    refused(model.solvePair({ ...PAIR, mesh: 'bevel' as 'external' }), 'mesh-unknown');
    refused(model.selectPair({ ...PICK, mesh: 'bevel' as 'external' }), 'mesh-unknown');
  });
  it('a speed that is not finite', () => { for (const w of [NaN, Infinity, -Infinity]) refused(model.solvePair({ ...PAIR, omega1_rad_s: w }), 'speed-not-finite'); });
  it('a pressure angle outside 10 to 30 degrees; both limits are accepted', () => {
    for (const d of [9.9, 30.1, NaN]) refused(model.solvePair({ ...PAIR, pressureAngle_rad: (d * Math.PI) / 180 }), 'pressure-angle-out-of-range');
    for (const d of [10, 30]) expect(model.solvePair({ ...PAIR, pressureAngle_rad: d * (Math.PI / 180) }).status).toBe('valid');
    refused(model.canMesh({ ...MESH, pressureAngleB_rad: 1 }), 'pressure-angle-out-of-range');
  });
  it('an addendum or dedendum outside its range', () => {
    for (const k of [0, -1, NaN]) refused(model.solvePair({ ...PAIR, addendumCoefficient: k }), 'addendum-not-positive');
    refused(model.solvePair({ ...PAIR, addendumCoefficient: 1.51 }), 'addendum-out-of-range');
    expect(model.solvePair({ ...PAIR, addendumCoefficient: 1.5 }).status).toBe('valid');
    for (const k of [0, NaN, 1.5]) refused(model.solvePair({ ...PAIR, dedendumCoefficient: k }), 'dedendum-out-of-range');
  });
  it('a module, centre distance or ratio that is not above zero', () => {
    refused(model.canMesh({ ...MESH, moduleB_m: 0 }), 'module-not-positive');
    refused(model.selectPair({ ...PICK, module_m: NaN }), 'module-not-positive');
    refused(model.selectPair({ ...PICK, centreDistance_m: 0 }), 'centre-distance-not-positive');
    refused(model.selectPair({ ...PICK, targetOmega2OverOmega1Magnitude: -0.4 }), 'ratio-not-positive');
  });
  it('reports every fault at once', () => { refused(model.solvePair({ ...PAIR, module_m: 0, z1: 20.5, z2: 1 }), 'module-not-positive', 'z1-not-integer', 'z2-out-of-range'); });
});

describe('meshing and choosing a pair', () => {
  it('equal gears can mesh; two faults give both reasons and both base pitches', () => {
    const ok = model.canMesh(MESH);
    expect(ok.status).toBe('valid');
    expect(ok.data!.basePitchA_m).toBe(ok.data!.basePitchB_m);
    const both = model.canMesh({ ...MESH, moduleB_m: 0.005, pressureAngleB_rad: 0.4363 });
    expect(both.status).toBe('infeasible');
    expect(codes(both)).toEqual(['module-mismatch', 'pressure-angle-mismatch']);
    expect(both.data!.basePitchB_m).toBeCloseTo(Math.PI * 0.005 * Math.cos(0.4363), 12);
  });
  it('finds an internal pair, a step-up pair, and nothing when the ring would have to equal the gear', () => {
    expect(model.selectPair({ module_m: 0.003, centreDistance_m: 0.09, targetOmega2OverOmega1Magnitude: 24 / 84, mesh: 'internal' }).data).toEqual({ z1: 24, z2: 84 });
    expect(model.selectPair({ ...PICK, targetOmega2OverOmega1Magnitude: 2.5 }).data).toEqual({ z1: 45, z2: 18 });
    expect(codes(model.selectPair({ ...PICK, mesh: 'internal', targetOmega2OverOmega1Magnitude: 1 }))).toEqual(['no-integer-tooth-pair']);
  });
  it('gives back every pair of a grid from its own ratio and centre distance', () => {
    for (let z1 = 12; z1 <= 60; z1 += 3) for (let z2 = 12; z2 <= 120; z2 += 7)
      expect(model.selectPair({ module_m: 0.0025, centreDistance_m: (0.0025 * (z1 + z2)) / 2, targetOmega2OverOmega1Magnitude: z1 / z2, mesh: 'external' }).data).toEqual({ z1, z2 });
  });
});

/** The full data of a pair that must be valid. */
const solved = (input: PairInput): PairData => { const r = model.solvePair(input); if (r.status !== 'valid') throw new Error(r.status); return r.data; };

describe('properties of a pair', () => {
  it('the pitch point has one velocity on both gears', () => {
    for (const mesh of ['external', 'internal'] as const) for (const [z1, z2] of [[18, 45], [24, 84], [17, 19]] as const) {
      const d = solved({ ...PAIR, z1, z2, mesh }), sign = mesh === 'external' ? -1 : 1;
      expect(sign * d.omega2_rad_s * d.pitchRadius2_m).toBeCloseTo(PAIR.omega1_rad_s * d.pitchRadius1_m, 12);
    }
  });
  it('the module changes every length and no speed ratio', () => {
    const a = solved(PAIR), b = solved({ ...PAIR, module_m: 0.008 });
    expect([b.omega2OverOmega1, b.omega2_rad_s, b.gearRatio]).toEqual([a.omega2OverOmega1, a.omega2_rad_s, a.gearRatio]);
    for (const k of ['pitchRadius1_m', 'baseRadius2_m', 'tipRadius1_m', 'rootRadius2_m', 'centreDistance_m', 'basePitch_m', 'pitchLineSpeed_m_s'] as const) expect(b[k] / a[k]).toBeCloseTo(2, 12);
  });
  it('a ring clears its base circle exactly from the smallest tooth count on (34, 63 and 22 teeth in the plan)', () => {
    for (const [deg, least] of [[20, 34], [14.5, 63], [25, 22]] as const) for (let z2 = 13; z2 <= 80; z2++) {
      const r = model.solvePair({ ...PAIR, z1: 12, z2, mesh: 'internal', pressureAngle_rad: (deg * Math.PI) / 180 });
      expect(r.data!.smallestRingTeethWithTipsOutsideBaseCircle).toBe(least);
      expect(r.data!.ringTipClearOfBaseCircle).toBe(z2 >= least);
      expect(codes(r)).toEqual(z2 >= least ? [] : ['ring-tip-inside-base-circle']);
    }
  });
  it('an external pair has no ring fields', () => { expect(Object.keys(model.solvePair(PAIR).data!)).not.toContain('ringTipClearOfBaseCircle'); });
});

describe('the constants other Gears topics import', () => {
  it('have the values of the chapter plan', () => {
    expect(model.CONVENTION_ID).toBe('G-xy-ccw-v1');
    expect([model.Z_MIN, model.Z_MAX, model.ADDENDUM_MAX, model.ADDENDUM_DEFAULT, model.DEDENDUM_DEFAULT]).toEqual([3, 500, 1.5, 1, 1.25]);
    expect([model.PRESSURE_ANGLE_MIN_RAD, model.PRESSURE_ANGLE_MAX_RAD].map((x) => (x * 180) / Math.PI)).toEqual([expect.closeTo(10, 12), expect.closeTo(30, 12)]);
  });
});
