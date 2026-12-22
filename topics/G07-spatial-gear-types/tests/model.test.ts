// G07 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), and the input rules
// that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import * as model from '../model';
import type { AxesInput, BevelInput, HelicalInput, Vec3, WormInput } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, number> } };
const cases = ref.cases as unknown as Case[], { relative, floor } = ref.tolerance;
const run = (i: Record<string, unknown>) => 'axis1' in i ? model.classifyAxes(i as unknown as AxesInput) : 'normalModule_m' in i ? model.solveHelical(i as unknown as HelicalInput) : 'shaftAngle_rad' in i ? model.solveBevel(i as unknown as BevelInput) : model.solveWorm(i as unknown as WormInput);
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
/** The natural scale of a quantity: the module for lengths, the driver speed for speeds, 1 for pure numbers and angles. */
const scaleOf = (key: string, i: Record<string, unknown>) => key.endsWith('_rad_s') ? Number(i.omega1_rad_s ?? i.omegaWorm_rad_s) || 1 : key.endsWith('_m') ? Number(i.normalModule_m ?? i.axialModule_m ?? 0.1) : 1;

describe('every chapter fixture of this topic', () => {
  it('is here: 20 cases with unique names', () => { expect(cases).toHaveLength(20); expect(new Set(cases.map((c) => c.id)).size).toBe(20); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>;
    expect(r.status).toBe(c.expected.status);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    expect(data.classification ?? null).toBe(c.expected.classification);
    for (const [key, want] of Object.entries(c.expected.outputs)) {
      expect(typeof data[key], key).toBe('number');
      expect(Math.abs((data[key] as number) - want), key).toBeLessThanOrEqual(floor * scaleOf(key, c.inputs) + relative * Math.abs(want));
    }
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect(Object.keys(c.inputs)).toContain(f); }
  });
});

const H: HelicalInput = { normalModule_m: 0.003, z1: 22, z2: 55, centreDistance_m: 0.12, omega1_rad_s: 100 }, B: BevelInput = { shaftAngle_rad: 1.2, z1: 20, z2: 48, omega1_rad_s: 100 }, W: WormInput = { wormStarts: 3, wheelTeeth: 54, omegaWorm_rad_s: 100, axialModule_m: 0.005, wormPitchDiameter_m: 0.05 };
const refused = (r: ReturnType<typeof run>, ...want: string[]) => { expect(r.status).toBe('invalid-input'); expect(r.data).toBeUndefined(); expect(codes(r)).toEqual(want.sort()); };
const { centreDistance_m: _a, ...noDistance } = H; void _a;

describe('input rules that have no chapter fixture', () => {
  it('tooth counts: not a number, not whole, too small, too large; both limits are accepted', () => {
    const solvers = [...(['z1', 'z2'] as const).flatMap((k) => [(z: number) => model.solveHelical({ ...H, centreDistance_m: 10, [k]: z }), (z: number) => model.solveBevel({ ...B, [k]: z })]), (z: number) => model.solveWorm({ ...W, wheelTeeth: z })];
    for (const f of solvers) {
      for (const z of [NaN, Infinity]) refused(f(z), 'teeth-not-finite');
      refused(f(20.5), 'teeth-not-integer');
      for (const z of [2, 0, -5, 501]) refused(f(z), 'teeth-out-of-range');
      for (const z of [3, 500]) expect(f(z).status).toBe('valid');
    }
  });
  it('speeds, modules and sizes', () => {
    refused(model.solveHelical({ ...H, omega1_rad_s: NaN }), 'speed-not-finite'); refused(model.solveBevel({ ...B, omega1_rad_s: Infinity }), 'speed-not-finite'); refused(model.solveWorm({ ...W, omegaWorm_rad_s: NaN }), 'speed-not-finite');
    for (const m of [0, -1, NaN]) { refused(model.solveHelical({ ...H, normalModule_m: m }), 'module-not-positive'); refused(model.solveWorm({ ...W, axialModule_m: m }), 'module-not-positive'); refused(model.solveWorm({ ...W, wormPitchDiameter_m: m }), 'worm-diameter-not-positive'); refused(model.solveHelical({ ...H, centreDistance_m: m }), 'centre-distance-not-positive'); }
  });
  it('a helical pair needs exactly one of the distance and the helix angle, and an angle from 0 to below 90 degrees', () => {
    refused(model.solveHelical(noDistance), 'needs-distance-or-helix-angle'); refused(model.solveHelical({ ...H, helixAngle_rad: 0.2 }), 'needs-distance-or-helix-angle');
    for (const b of [-0.1, Math.PI / 2, NaN]) refused(model.solveHelical({ ...noDistance, helixAngle_rad: b }), 'helix-angle-out-of-range');
  });
  it('a shaft angle of 180 degrees, negative or not a number', () => { for (const s of [Math.PI, -1, NaN]) refused(model.solveBevel({ ...B, shaftAngle_rad: s }), 'shaft-angle-out-of-range'); });
  it('starts, half a worm size, and an unknown driver', () => {
    refused(model.solveWorm({ ...W, wormStarts: NaN }), 'starts-not-finite'); refused(model.solveWorm({ ...W, wormStarts: 501 }), 'starts-out-of-range');
    refused(model.solveWorm({ wormStarts: 1, wheelTeeth: 40, axialModule_m: 0.005 }), 'worm-size-incomplete'); refused(model.solveWorm({ wormStarts: 1, wheelTeeth: 40, wormPitchDiameter_m: 0.05 }), 'worm-size-incomplete');
    refused(model.solveWorm({ ...W, driver: 'both' as 'worm' }), 'driver-unknown');
  });
  it('shafts: a coordinate that is not a number, no direction, and one line used twice', () => {
    const at = (p: Vec3, d: Vec3) => ({ point_m: p, direction: d }), one = at([0, 0, 0], [0, 0, 1]);
    refused(model.classifyAxes({ axis1: one, axis2: at([NaN, 0, 0], [1, 0, 0]) }), 'axis-not-finite'); refused(model.classifyAxes({ axis1: at([0, 0, 0], [0, 0, 0]), axis2: one }), 'axis-direction-zero');
    const same = model.classifyAxes({ axis1: one, axis2: at([0, 0, 0.3], [0, 0, -2]) }); expect(same.status).toBe('unsupported'); expect(codes(same)).toEqual(['axes-coincide']);
  });
  it('without a speed there is no speed in the answer, and without sizes a worm has no sizes', () => {
    expect(model.solveBevel({ shaftAngle_rad: 1.2, z1: 20, z2: 48 }).data).not.toHaveProperty('omega2Magnitude_rad_s');
    expect(Object.keys(model.solveWorm({ wormStarts: 1, wheelTeeth: 40 }).data!).sort()).toEqual(['classification', 'omegaWheelOverOmegaWormMagnitude']);
  });
});

describe('properties', () => {
  it('distance to helix angle and back; the ratio never moves; the two pitch radii fill the distance', () => {
    for (const a of [0.1156, 0.12, 0.14, 0.163]) {
      const d = model.solveHelical({ ...H, centreDistance_m: a }).data!, back = model.solveHelical({ ...noDistance, helixAngle_rad: d.helixAngle_rad! }).data!;
      expect(back.centreDistance_m).toBeCloseTo(a, 12); expect((d.pitchDiameter1_m! + d.pitchDiameter2_m!) / 2).toBeCloseTo(a, 12); expect(d.omega2OverOmega1).toBe(-0.4);
    }
  });
  it('straight teeth withhold the axial pitch with a reason; a driver at rest gives a plain zero', () => {
    const d = model.solveHelical({ ...H, centreDistance_m: 0.1155, omega1_rad_s: 0 }).data!;
    expect(d.classification).toBe('spur-limit'); expect(d.helixAngle_rad).toBe(0); expect(d.axialPitch_m).toMatchObject({ valueSI: null, unitSI: 'm', status: 'singular' }); expect(Object.is(d.omega2_rad_s, 0)).toBe(true);
  });
  it('cone angles add up to the shaft angle, their sines are in the ratio of the teeth, and swapping the gears swaps them', () => {
    for (const [z1, z2] of [[20, 48], [48, 20], [30, 30], [12, 100]] as const) for (const s of [0.6, 1.1, 1.5, 1.68]) {
      const d = model.solveBevel({ shaftAngle_rad: s, z1, z2 }).data!, e = model.solveBevel({ shaftAngle_rad: s, z1: z2, z2: z1 }).data!;
      expect(d.pitchConeAngle1_rad! + d.pitchConeAngle2_rad!).toBeCloseTo(s, 12); expect(Math.sin(d.pitchConeAngle1_rad!) / Math.sin(d.pitchConeAngle2_rad!)).toBeCloseTo(z1 / z2, 12); expect(e.pitchConeAngle1_rad).toBe(d.pitchConeAngle2_rad);
    }
  });
  it('the largest shaft angle is exactly where the pair stops being modelled', () => {
    const top = model.solveBevel(B).data!.largestShaftAngle_rad!;
    expect(model.solveBevel({ ...B, shaftAngle_rad: top - 1e-6 }).status).toBe('valid'); expect(model.solveBevel({ ...B, shaftAngle_rad: top }).status).toBe('unsupported');
  });
  it('the worm diameter changes the lead angle and never the ratio; a negative speed gives the same size', () => {
    const thin = model.solveWorm(W).data!, thick = model.solveWorm({ ...W, wormPitchDiameter_m: 0.1 }).data!;
    expect(thick.omegaWheelMagnitude_rad_s).toBe(thin.omegaWheelMagnitude_rad_s); expect(thick.lead_m).toBe(thin.lead_m); expect((thick.leadAngle_rad! * 180) / Math.PI).toBeCloseTo(8.53, 2);
    expect(model.solveWorm({ ...W, omegaWorm_rad_s: -100 }).data).toEqual(thin); expect(model.solveBevel({ ...B, omega1_rad_s: -100 }).data).toEqual(model.solveBevel(B).data);
  });
  it('how shafts lie does not depend on the length or the sense of a direction, or on the order', () => {
    const a = { point_m: [0, 0, 0] as Vec3, direction: [1, 0, 0] as Vec3 }, b = { point_m: [0.1, 0.2, 0.3] as Vec3, direction: [0, 2, 1] as Vec3 }, first = model.classifyAxes({ axis1: a, axis2: b }).data!;
    expect(first.classification).toBe('skew');
    for (const r of [model.classifyAxes({ axis1: b, axis2: a }), model.classifyAxes({ axis1: a, axis2: { ...b, direction: [0, -20, -10] } })]) { expect(r.data!.shaftDistance_m).toBeCloseTo(first.shaftDistance_m!, 14); expect(r.data!.angleBetweenLines_rad).toBeCloseTo(Math.PI / 2, 14); }
  });
});
