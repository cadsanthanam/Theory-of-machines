// G03 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), the input rules that no fixture
// covers, and properties that hold for any pair. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import * as model from '../model';
import type { ContactInput, ContactQueryData, FullContact, InterferingContact, RatioInput } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, unknown> } };
const cases = ref.cases as unknown as Case[], find = (id: string) => cases.find((c) => c.id === id)!;
function run(inputs: Record<string, unknown>) {
  const { query, ...rest } = inputs as { query?: { turnFromPitchPoint_rad: number } } & Record<string, unknown>;
  if (query) return model.queryContact(rest as unknown as ContactInput, query.turnFromPitchPoint_rad);
  return 'pathOfContact_m' in rest ? model.contactRatioFromPath(rest as unknown as RatioInput) : model.solveContact(rest as unknown as ContactInput);
}
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance;
/** The natural scale: the module for lengths, the driver's speed for speeds (its pitch-line speed for sliding), 1 for ratios and angles. */
const scaleOf = (key: string, i: Record<string, unknown>) => (key.endsWith('_m_s') ? Math.abs(Number(i.omega1_rad_s ?? 0)) * Number(i.module_m ?? 0) : key.endsWith('_rad_s') ? Math.abs(Number(i.omega1_rad_s)) : key.endsWith('_m') ? Number(i.module_m ?? i.basePitch_m) : 1);
const WHOLE = /^(pairsInContact|drivingSense)/;
function same(got: unknown, want: unknown, key: string, inputs: Record<string, unknown>): void {
  if (Array.isArray(want)) { expect(got, key).toHaveLength(want.length); want.forEach((w, i) => same((got as unknown[])[i], w, key, inputs)); return; }
  if (want !== null && typeof want === 'object' && !('valueSI' in want)) { expect(Object.keys(got as object).sort()).toEqual(Object.keys(want).sort()); for (const [k, w] of Object.entries(want)) same((got as Record<string, unknown>)[k], w, k, inputs); return; }
  if (typeof want !== 'number') { expect(got, key).toEqual(want); return; }
  if (WHOLE.test(key)) { expect(got, key).toBe(want); return; }
  expect(typeof got, key).toBe('number');
  expect(Math.abs((got as number) - want), key).toBeLessThanOrEqual(floor * scaleOf(key, inputs) + relative * Math.abs(want));
}

describe('every chapter fixture of this topic', () => {
  it('is here: 21 cases with unique names', () => { expect(cases).toHaveLength(21); expect(new Set(cases.map((c) => c.id)).size).toBe(21); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>;
    expect(r.status).toBe(c.expected.status);
    expect(data.classification ?? null).toBe(c.expected.classification);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    for (const [key, want] of Object.entries(c.expected.outputs)) same(data[key], want, key, c.inputs);
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect([...Object.keys(c.inputs), ...Object.keys((c.inputs.query ?? {}) as object)]).toContain(f); }
  });
  it('with interference, every quantity that needs the missing part is withheld with its reason, and the other end is a number', () => {
    const d = run(find('G03-L3').inputs).data as InterferingContact, no = (unitSI: string) => ({ valueSI: null, unitSI, status: 'unsupported', reason: 'interference-on-approach' });
    expect([d.angleOfApproach1_rad, d.angleOfApproach2_rad, d.slidingSpeedAtFirstContact_m_s]).toEqual([no('rad'), no('rad'), no('m/s')]);
    // The recess ends at the driver's tip as usual: angles from the fixture's own interval, sliding from its own speeds and path.
    const o = find('G03-L3').expected.outputs as unknown as { validTurnInterval_rad: [number, number]; pathOfRecess_m: number; omega2_rad_s: number }, w1 = find('G03-L3').inputs.omega1_rad_s as number;
    expect(d.angleOfRecess1_rad).toBeCloseTo(o.validTurnInterval_rad[1], 12); expect(d.angleOfRecess2_rad).toBeCloseTo((o.validTurnInterval_rad[1] * 12) / 30, 12);
    expect(d.slidingSpeedAtLastContact_m_s).toBeCloseTo((w1 - o.omega2_rad_s) * o.pathOfRecess_m, 12);
    expect(d).not.toHaveProperty('pairIntervals'); expect(d).not.toHaveProperty('recessOverrun_m');
  });
});

const PAIR = find('G03-F1').inputs as unknown as ContactInput;
type Any = { status: string; data?: unknown; diagnostics: { code: string; fields: string[] }[] };
const refused = (r: Any, ...want: string[]) => { expect(r.status).toBe('invalid-input'); expect(r.data).toBeUndefined(); expect(codes(r)).toEqual(want.sort()); };
describe('input rules that have no chapter fixture', () => {
  const both = (patch: Partial<ContactInput>, ...want: string[]) => { refused(model.solveContact({ ...PAIR, ...patch }), ...want); refused(model.queryContact({ ...PAIR, ...patch }, 0), ...want); };
  it.each(['z1', 'z2'] as const)('%s not a number, not whole, too small or too large', (z) => { both({ [z]: NaN }, z + '-not-finite'); both({ [z]: 20.5 }, z + '-not-integer'); for (const x of [2, 501]) both({ [z]: x }, z + '-out-of-range'); });
  it('a module that is not above zero, an addendum above 1.5 modules, a speed that is not a number', () => {
    for (const m of [0, -0.004, NaN]) both({ module_m: m }, 'module-not-positive');
    both({ addendumCoefficient2: 1.51 }, 'addendum-out-of-range'); for (const w of [NaN, Infinity]) both({ omega1_rad_s: w }, 'speed-not-finite');
  });
  it('a pressure angle outside 10 to 30 degrees names the field of this model, not that of G02', () => { const r = model.solveContact({ ...PAIR, pressureAngle_rad: 0.6 }); expect(codes(r)).toEqual(['pressure-angle-out-of-range']); expect(r.diagnostics[0]!.fields).toEqual(['pressureAngle_rad']); });
  it('reports every fault at once', () => { both({ module_m: 0, z1: 20.5, omega1_rad_s: NaN }, 'module-not-positive', 'z1-not-integer', 'speed-not-finite'); });
  it('a turn that is not a number', () => { refused(model.queryContact(PAIR, NaN), 'turn-not-finite'); });
  it('a path or a base pitch that is not above zero', () => { for (const x of [0, -1, NaN, Infinity]) { refused(model.contactRatioFromPath({ pathOfContact_m: x, basePitch_m: 0.008 }), 'path-not-positive'); refused(model.contactRatioFromPath({ pathOfContact_m: 0.012, basePitch_m: x }), 'base-pitch-not-positive'); } });
  it('the ratio of two known lengths has the same three classes as a pair', () => {
    const of = (path: number) => { const r = model.contactRatioFromPath({ pathOfContact_m: path, basePitch_m: 0.008 }); return [r.status, r.data!.classification, ...codes(r)]; };
    expect(of(0.008)).toEqual(['valid', 'limit', 'contact-ratio-at-limit']); expect(of(0.007)).toEqual(['valid', 'discontinuous', 'contact-ratio-below-one']); expect(of(0.0081)).toEqual(['valid', 'continuous']);
  });
});

const full = (i: ContactInput): FullContact | null => { const r = model.solveContact(i); return r.status === 'valid' && r.data.classification !== 'interference' ? r.data : null; };
const at = (i: ContactInput, turn: number): ContactQueryData => { const r = model.queryContact(i, turn); if (r.status !== 'valid') throw new Error(r.status + codes(r)); return r.data; };
const grid = [[18, 45], [45, 18], [12, 12], [40, 80], [60, 120], [28, 28], [60, 12]].flatMap(([z1, z2]) => [14.5, 20, 25].flatMap((deg) => [0.5, 0.8, 1, 1.2].flatMap((k) => [90, -40].map((w): ContactInput => ({ module_m: 0.003, z1: z1!, z2: z2!, pressureAngle_rad: (deg * Math.PI) / 180, addendumCoefficient1: k, addendumCoefficient2: k, omega1_rad_s: w })))));
const clear = grid.flatMap((i) => { const d = full(i); return d ? [[i, d] as const] : []; });

describe('any pair without interference', () => {
  it('has the pairs it says, in all classes that a grid can reach', () => { expect(grid).toHaveLength(168); expect(clear.length).toBeGreaterThan(90); expect(new Set(clear.map(([, d]) => d.pairsInContactMaximum))).toEqual(new Set([1, 2, 3])); });
  it('first contact is on the tip circle of the driven gear and last contact on that of the driver', () => {
    for (const [i, d] of clear) { const a = (i.module_m * (i.z1 + i.z2)) / 2, [p, q] = d.validTurnInterval_rad.map((t) => at(i, t).contactPoint_m) as [readonly [number, number], readonly [number, number]]; expect(Math.hypot(p[0] - a, p[1])).toBeCloseTo(i.module_m * (i.z2 / 2 + i.addendumCoefficient2), 12); expect(Math.hypot(...q)).toBeCloseTo(i.module_m * (i.z1 / 2 + i.addendumCoefficient1), 12); }
  });
  it('the sliding speed is the relative velocity of the two tooth surfaces at the contact point, and nothing of it is along the line of action', () => {
    for (const [i, d] of clear) { const a = (i.module_m * (i.z1 + i.z2)) / 2, w1 = i.omega1_rad_s, w2 = d.omega2_rad_s, u = d.lineOfActionDirection, [from, to] = d.validTurnInterval_rad;
      for (const k of [0, 0.3, 0.5, 1]) { const q = at(i, from + k * (to - from)), [x, y] = q.contactPoint_m, v = [-w1 * y + w2 * y, w1 * x - w2 * (x - a)] as const; expect(Math.hypot(...v)).toBeCloseTo(q.slidingSpeed_m_s, 10); expect(v[0] * u[0] + v[1] * u[1]).toBeCloseTo(0, 10); } }
  });
  it('the arc of contact is the turn on the pitch circle of either gear, and arc over circular pitch gives the same contact ratio', () => {
    for (const [i, d] of clear) { expect(d.angleOfAction1_rad * ((i.module_m * i.z1) / 2)).toBeCloseTo(d.arcOfContact_m, 12); expect(d.angleOfAction2_rad * ((i.module_m * i.z2) / 2)).toBeCloseTo(d.arcOfContact_m, 12); expect(d.arcOfContact_m / (Math.PI * i.module_m)).toBeCloseTo(d.contactRatio, 10); expect(d.pathOfApproach_m + d.pathOfRecess_m).toBeCloseTo(d.pathOfContact_m, 14); }
  });
  it('the counted pairs agree with the intervals and, averaged over one tooth spacing, with the contact ratio', () => {
    for (const [i, d] of clear) {
      const [from, to] = d.validTurnInterval_rad, list = d.pairIntervals; expect(list[0]!.fromTurn_rad).toBe(from); expect(list.at(-1)!.toTurn_rad).toBeCloseTo(to, 14);
      list.forEach((x, k) => { if (k) expect(x.fromTurn_rad).toBe(list[k - 1]!.toTurn_rad); const q = at(i, (x.fromTurn_rad + x.toTurn_rad) / 2); expect(q.pairsInContact).toBe(x.pairs); expect(q.contactPoints_m).toHaveLength(x.pairs); });
      // Each instant is seen once by each pair that touches, so the turns weighted by 1/pairs add up to the turns with contact in one tooth spacing.
      const covered = list.reduce((sum, x) => sum + (x.toTurn_rad - x.fromTurn_rad) / x.pairs, 0) / ((2 * Math.PI) / i.z1); expect(covered).toBeCloseTo(Math.min(1, d.contactRatio), 8);
      if (d.pairsInContactMaximum > 1) expect(list.filter((x) => x.pairs === d.pairsInContactMaximum).reduce((sum, x) => sum + (x.toTurn_rad - x.fromTurn_rad) / x.pairs, 0) / ((2 * Math.PI) / i.z1)).toBeCloseTo(d.shareOfCycleAtMaximum, 8);
    }
  });
  it('the pairs in contact at one instant are one base pitch apart on the line of action, inside both tip circles', () => {
    for (const [i, d] of clear) { const q = at(i, 0.6 * d.validTurnInterval_rad[1]); q.positionsInContact_m.forEach((s, k) => { if (k) expect(s - q.positionsInContact_m[k - 1]!).toBeCloseTo(d.basePitch_m, 14); expect(s).toBeGreaterThan(-d.pathOfApproach_m - 1e-9); expect(s).toBeLessThan(d.pathOfRecess_m + 1e-9); expect(q.contactPoints_m[k]![0]).toBeCloseTo((i.module_m * i.z1) / 2 + s * d.lineOfActionDirection[0], 14); expect(q.contactPoints_m[k]![1]).toBeCloseTo(s * d.lineOfActionDirection[1], 14); }); expect(q.positionsInContact_m).toContain(q.positionAlongLine_m); }
  });
  it('reversing the driver mirrors the picture and changes no length, ratio or sliding speed', () => {
    for (const [i, d] of clear) { const back = full({ ...i, omega1_rad_s: -i.omega1_rad_s })!; expect({ ...back, omega2_rad_s: 0, drivingSense: 0, lineOfActionDirection: 0 }).toEqual({ ...d, omega2_rad_s: 0, drivingSense: 0, lineOfActionDirection: 0 }); expect(back.lineOfActionDirection).toEqual([d.lineOfActionDirection[0], -d.lineOfActionDirection[1]]); expect(back.omega2_rad_s).toBeCloseTo(-d.omega2_rad_s, 12); }
  });
  it('a contact ratio that is a whole number gives one count of pairs', () => {
    let lo = 1, hi = 1.2; const i = (k: number): ContactInput => ({ ...PAIR, z1: 40, z2: 80, addendumCoefficient1: k, addendumCoefficient2: k });
    for (let n = 0; n < 80; n++) { const mid = (lo + hi) / 2; if (full(i(mid))!.contactRatio < 2) lo = mid; else hi = mid; }
    expect(full(i(hi))).toMatchObject({ classification: 'continuous', pairsInContactMinimum: 2, pairsInContactMaximum: 2, shareOfCycleAtMaximum: 0 });
    expect(full(i(hi))!.pairIntervals.map((x) => x.pairs)).toEqual(expect.arrayContaining([2])); expect(new Set(full(i(hi))!.pairIntervals.map((x) => x.pairs)).size).toBe(1);
  });
});

describe('interference', () => {
  it('a query still gives the position and the sliding speed up to the interference point, but no count of pairs', () => {
    const i = find('G03-L3').inputs as unknown as ContactInput, d = model.solveContact(i).data as InterferingContact, [from, to] = d.validTurnInterval_rad, q = at(i, from);
    expect(q.positionAlongLine_m).toBeCloseTo(-d.approachLimit_m, 14); expect(q.pairsInContact).toEqual(d.pairsInContactMaximum); expect(q.positionsInContact_m).toHaveLength(1);
    for (const t of [from - 1e-9, to + 1e-9]) expect(codes(model.queryContact(i, t))).toEqual(['pair-not-in-contact']);
  });
  it('a tip that ends exactly at the interference point is still full contact', () => {
    // The largest addendum of the driven gear by Pythagoras in the triangle O2, N2, N1.
    const m = 0.004, z1 = 14, z2 = 35, phi = Math.PI / 9, rb = ((m * z2) / 2) * Math.cos(phi), a = (m * (z1 + z2)) / 2, k = (Math.hypot(rb, a * Math.sin(phi)) - (m * z2) / 2) / m, i = (x: number) => model.solveContact({ ...PAIR, z1, z2, addendumCoefficient2: x });
    expect(i(k).status).toBe('valid'); expect(i(k + 1e-6).status).toBe('event-limited'); expect(i(k - 1e-6).status).toBe('valid');
  });
});
