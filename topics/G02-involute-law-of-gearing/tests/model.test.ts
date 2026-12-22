// G02 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), the input rules that no fixture
// covers, and properties that hold for any pair. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import { flankPoints } from '../../../src/shared/gears/toothOutline';
import ref from './reference.json';
import * as model from '../model';
import type { InvoluteAtRadiusInput, InvolutePointInput, MeshData, MeshInput, MeshQueryData } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, unknown> } };
const cases = ref.cases as unknown as Case[];
function run(inputs: Record<string, unknown>) {
  const { query, ...rest } = inputs as { query?: { turnFromPitchPoint_rad: number } } & Record<string, unknown>;
  if (query) return model.queryMesh(rest as unknown as MeshInput, query.turnFromPitchPoint_rad);
  return 'rollAngle_rad' in rest ? model.involutePoint(rest as unknown as InvolutePointInput) : 'radius_m' in rest ? model.involuteAtRadius(rest as unknown as InvoluteAtRadiusInput) : model.solveMesh(rest as unknown as MeshInput);
}
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance;
/** The natural scale of a quantity: the module (or the base radius of a single curve) for lengths, 1 for angles and pure numbers. */
const scaleOf = (key: string, inputs: Record<string, unknown>) => (key.endsWith('_m') ? Math.abs(Number(inputs.module_m ?? inputs.baseRadius_m)) : 1);
function same(got: unknown, want: unknown, key: string, scale: number): void {
  if (Array.isArray(want)) { expect(got, key).toHaveLength(want.length); want.forEach((w, i) => same((got as unknown[])[i], w, `${key}[${i}]`, scale)); return; }
  if (typeof want !== 'number') { expect(got, key).toBe(want); return; }
  expect(typeof got, key).toBe('number');
  expect(Math.abs((got as number) - want), key).toBeLessThanOrEqual(floor * scale + relative * Math.abs(want));
}

describe('every chapter fixture of this topic', () => {
  it('is here: 17 cases with unique names', () => { expect(cases).toHaveLength(17); expect(new Set(cases.map((c) => c.id)).size).toBe(17); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>;
    expect(r.status).toBe(c.expected.status);
    expect(data.classification ?? null).toBe(c.expected.classification);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    for (const [key, want] of Object.entries(c.expected.outputs)) same(data[key], want, key, scaleOf(key, c.inputs));
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect([...Object.keys(c.inputs), ...Object.keys((c.inputs.query ?? {}) as object)]).toContain(f); }
  });
  it('a pair without contact returns the line but none of the contact quantities', () => {
    const d = run(cases.find((c) => c.id === 'G02-L3')!.inputs).data as Partial<MeshData>;
    for (const k of ['contactStart_m', 'contactEnd_m', 'engagedLength_m', 'validTurnInterval_rad', 'classification']) expect(d).not.toHaveProperty(k);
  });
});

const PAIR = cases.find((c) => c.id === 'G02-F4')!.inputs as unknown as MeshInput, { centreDistance_m: _a, ...STANDARD } = PAIR; void _a;
type Any = { status: string; data?: unknown; diagnostics: { code: string; fields: string[] }[] };
const refused = (r: Any, ...want: string[]) => { expect(r.status).toBe('invalid-input'); expect(r.data).toBeUndefined(); expect(codes(r)).toEqual(want.sort()); };

describe('input rules that have no chapter fixture', () => {
  const both = (patch: Partial<MeshInput>, ...want: string[]) => { refused(model.solveMesh({ ...PAIR, ...patch }), ...want); refused(model.standardMesh({ ...STANDARD, ...patch }), ...want); refused(model.queryMesh({ ...PAIR, ...patch }, 0), ...want); };
  it.each(['z1', 'z2'] as const)('%s not a number, not whole, too small or too large', (z) => {
    for (const x of [NaN, Infinity]) both({ [z]: x }, z + '-not-finite');
    both({ [z]: 20.5 }, z + '-not-integer');
    for (const x of [2, 0, -18, 501]) both({ [z]: x }, z + '-out-of-range');
    for (const x of [3, 500]) expect(model.standardMesh({ ...STANDARD, [z]: x }).status).toBe('valid');
  });
  it('a module that is not above zero', () => { for (const m of [0, -0.004, NaN]) both({ module_m: m }, 'module-not-positive'); });
  it('a pressure angle outside 10 to 30 degrees; both limits are accepted', () => {
    for (const d of [9.9, 30.1, NaN]) both({ cutterPressureAngle_rad: (d * Math.PI) / 180 }, 'pressure-angle-out-of-range');
    for (const d of [10, 30]) expect(model.standardMesh({ ...STANDARD, cutterPressureAngle_rad: d * (Math.PI / 180) }).status).toBe('valid');
  });
  it('an addendum of either gear outside its range; one code names every field at fault', () => {
    for (const k of ['addendumCoefficient1', 'addendumCoefficient2'] as const) {
      for (const x of [0, -1, NaN]) both({ [k]: x }, 'addendum-not-positive');
      both({ [k]: 1.51 }, 'addendum-out-of-range');
      expect(model.standardMesh({ ...STANDARD, [k]: 1.5 }).status).toBe('valid');
    }
    expect(model.solveMesh({ ...PAIR, addendumCoefficient1: 0, addendumCoefficient2: 0 }).diagnostics[0]!.fields).toEqual(['addendumCoefficient1', 'addendumCoefficient2']);
  });
  it('a centre distance that is not above zero', () => { for (const a of [0, -0.126, NaN, Infinity]) refused(model.solveMesh({ ...PAIR, centreDistance_m: a }), 'centre-distance-not-positive'); });
  it('a roll angle below zero or not a number, and a radius that is not above zero', () => {
    for (const t of [NaN, Infinity]) refused(model.involutePoint({ baseRadius_m: 0.04, rollAngle_rad: t }), 'roll-angle-not-finite');
    refused(model.involutePoint({ baseRadius_m: 0.04, rollAngle_rad: -0.1 }), 'roll-angle-negative');
    refused(model.involutePoint({ baseRadius_m: 0, rollAngle_rad: 1 }), 'base-radius-not-positive');
    for (const r of [0, -0.04, NaN]) refused(model.involuteAtRadius({ baseRadius_m: 0.04, radius_m: r }), 'radius-not-positive');
  });
  it('a turn that is not a number', () => { for (const t of [NaN, Infinity]) refused(model.queryMesh(PAIR, t), 'turn-not-finite'); });
  it('reports every fault at once', () => { both({ module_m: 0, z1: 20.5, z2: 1 }, 'module-not-positive', 'z1-not-integer', 'z2-out-of-range'); });
});

const mesh = (input: MeshInput): MeshData => { const r = model.solveMesh(input); if (r.status !== 'valid') throw new Error(r.status + ' ' + codes(r)); return r.data; };
const at = (input: MeshInput, turn: number): MeshQueryData => { const r = model.queryMesh(input, turn); if (r.status !== 'valid') throw new Error(r.status + ' ' + codes(r)); return r.data; };
const PAIRS = [[18, 45], [45, 18], [12, 12], [12, 120], [60, 25]] as const;
const grid = PAIRS.flatMap(([z1, z2]) => [14.5, 20, 25].flatMap((deg) => [0, 0.2, 0.5].map((extra): MeshInput => ({ module_m: 0.004, z1, z2, cutterPressureAngle_rad: (deg * Math.PI) / 180, addendumCoefficient1: 1, addendumCoefficient2: 1, centreDistance_m: 0.004 * ((z1 + z2) / 2 + extra) }))));
const turns = ({ validTurnInterval_rad: [a, b] }: MeshData) => [0, 0.2, 0.5, 0.8, 1].map((k) => a + k * (b - a));

describe('the involute', () => {
  it('the shared drawing flank is this curve, to 1e-9 mm', () => {
    for (const rb of [33.828934348292705, 5, 250]) for (const p of flankPoints(rb, rb, rb * 2, 40)) {
      const r = model.involuteAtRadius({ baseRadius_m: rb / 1000, radius_m: Math.max(rb, Math.hypot(...p)) / 1000 }).data!, q = model.involutePoint({ baseRadius_m: rb / 1000, rollAngle_rad: r.rollAngle_rad! }).data!;
      // Straight at the start the radius barely changes with the roll angle, so the roll angle is read from the string instead.
      const t = Math.atan2(p[1], p[0]) < 1e-9 ? 0 : q.stringLength_m! / (rb / 1000), s = model.involutePoint({ baseRadius_m: rb / 1000, rollAngle_rad: t }).data!;
      expect(Math.hypot(1000 * s.x_m! - p[0], 1000 * s.y_m! - p[1])).toBeLessThan(1e-9);
    }
  });
  it('the string is as long as the arc, straight, and at right angles to its radius', () => {
    for (const t of [0.1, 0.7, 1.4]) { const rb = 0.04, p = model.involutePoint({ baseRadius_m: rb, rollAngle_rad: t }).data!, T = [rb * Math.cos(t), rb * Math.sin(t)] as const, s = [p.x_m! - T[0], p.y_m! - T[1]] as const; expect(Math.hypot(...s)).toBeCloseTo(rb * t, 14); expect(s[0] * T[0] + s[1] * T[1]).toBeCloseTo(0, 14); }
  });
  it('gives back the roll angle from the radius, also close to the base circle', () => { for (const t of [0, 1e-6, 0.01, 0.5, 2]) { const p = model.involutePoint({ baseRadius_m: 0.04, rollAngle_rad: t }).data!; expect(Math.abs(model.involuteAtRadius({ baseRadius_m: 0.04, radius_m: Math.max(0.04, p.radius_m!) }).data!.rollAngle_rad! - t)).toBeLessThan(t < 0.001 ? 1e-8 : 1e-12); } });
  it('the involute function has the three values of the chapter plan', () => { for (const [deg, want] of [[14.5, 0.0055448], [20, 0.0149044], [25, 0.0299753]] as const) expect(model.involuteFunction((deg * Math.PI) / 180)).toBeCloseTo(want, 7); });
});

describe('the law of gearing, for any pair, centre distance and turn', () => {
  it('has the pairs it says', () => { expect(grid).toHaveLength(45); });
  it('the common normal at contact meets the line of centres at the pitch point', () => { for (const g of grid) { const d = mesh(g); for (const t of turns(d)) { const { contactPoint_m: c, commonNormalDirection: n } = at(g, t); expect(c[0] - (c[1] * n[0]) / n[1]).toBeCloseTo(d.pitchPointX_m, 12); } } });
  it('both teeth move equally fast along the normal, so they neither part nor dig in', () => {
    for (const g of grid) { const d = mesh(g), a = g.centreDistance_m; for (const t of turns(d)) { const { contactPoint_m: c, commonNormalDirection: n } = at(g, t); expect(d.omega2OverOmega1 * ((c[0] - a) * n[1] - c[1] * n[0])).toBeCloseTo(c[0] * n[1] - c[1] * n[0], 12); } }
  });
  it('the contact point is on both teeth: its radius belongs to the roll angle of each', () => {
    for (const g of grid) { const d = mesh(g), rb = (z: number) => (g.module_m * z * Math.cos(g.cutterPressureAngle_rad)) / 2; for (const t of turns(d)) { const q = at(g, t), [x, y] = q.contactPoint_m; expect(rb(g.z1) * Math.hypot(1, q.rollAngle1_rad)).toBeCloseTo(Math.hypot(x, y), 12); expect(rb(g.z2) * Math.hypot(1, q.rollAngle2_rad)).toBeCloseTo(Math.hypot(x - g.centreDistance_m, y), 12); } }
  });
  it('spreading the centres keeps ω2/ω1 and the base pitch, raises the pressure angle, and shortens the contact when tip circles limit both ends', () => {
    let byTips = 0;
    for (let i = 0; i < grid.length; i += 3) for (const [near, far] of [[i, i + 1], [i + 1, i + 2]] as const) {
      const a = mesh(grid[near]!), b = mesh(grid[far]!);
      expect([b.omega2OverOmega1, b.basePitch_m, b.centres]).toEqual([a.omega2OverOmega1, a.basePitch_m, 'spread']);
      expect(b.operatingPressureAngle_rad).toBeGreaterThan(a.operatingPressureAngle_rad);
      expect(b.driverTipCrossing_m - b.drivenTipCrossing_m).toBeLessThan(a.driverTipCrossing_m - a.drivenTipCrossing_m);
      if (a.contactStartLimitedBy === 'driven-tip-circle' && a.contactEndLimitedBy === 'driver-tip-circle') { byTips++; expect(b.engagedLength_m).toBeLessThan(a.engagedLength_m); }
    }
    expect(byTips).toBeGreaterThan(10);
  });
  it('while contact is cut short at an interference point, spreading the centres does not shorten it', () => {
    const lengths = (z1: number, z2: number) => [0, 0.2].map((extra) => mesh({ ...PAIR, z1, z2, cutterPressureAngle_rad: (14.5 * Math.PI) / 180, centreDistance_m: 0.004 * ((z1 + z2) / 2 + extra) }).engagedLength_m) as [number, number];
    const [a, b] = lengths(12, 120), rb = 0.024 * Math.cos((14.5 * Math.PI) / 180); // cut at one end: the length is the whole string of the driver's flank
    expect(a).toBeCloseTo(Math.sqrt(0.028 ** 2 - rb ** 2), 12); expect(b).toBeCloseTo(a, 12);
    const [c, d] = lengths(12, 12); expect(d).toBeGreaterThan(c); // cut at both ends: N1 N2 grows with the centre distance
  });
  it('contact stops at an interference point when a tip circle reaches past it, and says so', () => {
    const wheelTip = mesh(grid.find((g) => g.z1 === 12 && g.z2 === 120 && g.cutterPressureAngle_rad < 0.3)!), other = model.standardMesh({ ...STANDARD, z1: 120, z2: 12, cutterPressureAngle_rad: (14.5 * Math.PI) / 180 }).data!;
    expect([wheelTip.contactStartLimitedBy, wheelTip.contactStart_m, wheelTip.contactEndLimitedBy]).toEqual(['driver-base-circle', -wheelTip.interferencePoint1Distance_m, 'driver-tip-circle']);
    expect(wheelTip.drivenTipCrossing_m).toBeLessThan(wheelTip.contactStart_m);
    expect([other.contactStartLimitedBy, other.contactEndLimitedBy, other.contactEnd_m]).toEqual(['driven-tip-circle', 'driven-base-circle', other.interferencePoint2Distance_m]);
  });
  it('the ends of the turn interval belong to it, and nothing just outside does', () => { for (const g of grid) { const [a, b] = mesh(g).validTurnInterval_rad; expect(at(g, a).positionAlongLine_m).toBeCloseTo(mesh(g).contactStart_m, 14); at(g, b); for (const t of [a - 1e-9, b + 1e-9]) expect(codes(model.queryMesh(g, t))).toEqual(['pair-not-in-contact']); } });
  it('standardMesh is solveMesh on the standard centre distance', () => { expect(model.standardMesh(STANDARD)).toEqual(model.solveMesh(PAIR)); });
  it('a query of centres that cannot be used returns the refusal of the pair', () => { expect(model.queryMesh({ ...PAIR, centreDistance_m: 0.125 }, 0)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'centres-closer-than-standard' }] }); expect(model.queryMesh({ ...PAIR, centreDistance_m: 0.1345 }, 0).status).toBe('infeasible'); });
});
