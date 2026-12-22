// G04 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), the input rules that no fixture
// covers, and properties that hold for any pair. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { solveContact } from '../../G03-contact-path-sliding/model';
import * as model from '../model';
import type { MinimumTeethInput, PairCheckData, PairCheckInput, PairForRatioInput, RackCheckInput } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, unknown> } };
type Any = { status: string; data?: unknown; diagnostics: { code: string; message: string; fields: string[] }[] };
const cases = ref.cases as unknown as Case[], find = (id: string) => cases.find((c) => c.id === id)!;
const run = (i: Record<string, unknown>): Any => ('z1' in i ? model.checkPair(i as unknown as PairCheckInput) : 'pinionTeeth' in i ? model.pairForRatio(i as unknown as PairForRatioInput) : model.minimumPinionTeeth(i as unknown as MinimumTeethInput)) as unknown as Any;
const codes = (r: { diagnostics: readonly { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance, WHOLE = /^(pinionIsGear|minimumPinionTeeth|smallestWholePair|nextWholePair)$/;

describe('every chapter fixture of this topic', () => {
  it('is here: 47 cases with unique names', () => { expect(cases).toHaveLength(47); expect(new Set(cases.map((c) => c.id)).size).toBe(47); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>;
    expect(r.status).toBe(c.expected.status); expect(data.classification ?? null).toBe(c.expected.classification); expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    for (const [key, want] of Object.entries(c.expected.outputs)) {
      if (WHOLE.test(key)) { expect(data[key], key).toEqual(want); continue; }
      const scale = key.endsWith('_m') ? Number(c.inputs.module_m) : 1;
      expect(typeof data[key], key).toBe('number'); expect(Math.abs((data[key] as number) - (want as number)), key).toBeLessThanOrEqual(floor * scale + relative * Math.abs(want as number));
    }
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect(Object.keys(c.inputs)).toContain(f); }
  });
  it('a refusal for a ratio gives no wheel, and a valid answer gives no other pair', () => {
    expect(run(find('G04-I1').inputs).data).not.toHaveProperty('wheelTeeth');
    expect(model.pairForRatio({ ...(find('G04-I1').inputs as unknown as PairForRatioInput), pinionTeeth: 16 })).toEqual({ status: 'valid', data: { wheelTeeth: 40 }, diagnostics: [] });
  });
});

const DEG = Math.PI / 180, PAIR = find('G04-L5').inputs as unknown as PairCheckInput, TOOTH = { pressureAngle_rad: 20 * DEG, addendumCoefficient: 1 }, RACK: RackCheckInput = { ...TOOTH, module_m: 0.004, pinionTeeth: 17 };
const refused = (r: { status: string; data?: unknown; diagnostics: readonly { code: string }[] }, ...want: string[]) => { expect(r.status).toBe('invalid-input'); expect(r.data).toBeUndefined(); expect(codes(r)).toEqual(want.sort()); };
describe('input rules that have no chapter fixture', () => {
  const pair = (patch: Partial<PairCheckInput>, ...want: string[]) => refused(model.checkPair({ ...PAIR, ...patch }), ...want);
  it.each(['z1', 'z2'] as const)('%s not a number, not whole, too small or too large', (z) => { pair({ [z]: NaN }, z + '-not-finite'); pair({ [z]: 20.5 }, z + '-not-integer'); for (const x of [2, 501]) pair({ [z]: x }, z + '-out-of-range'); });
  it('module and addendum of a pair, and every fault at once', () => {
    for (const m of [0, -0.004, NaN]) pair({ module_m: m }, 'module-not-positive'); pair({ addendumCoefficient1: 0 }, 'addendum-not-positive'); pair({ addendumCoefficient2: 1.51 }, 'addendum-out-of-range');
    pair({ module_m: 0, z1: 20.5 }, 'module-not-positive', 'z1-not-integer');
  });
  it('the pressure angle and the addendum in the other three functions', () => {
    for (const f of [(p: object) => model.minimumPinionTeeth({ ...TOOTH, gearRatio: 2, ...p }), (p: object) => model.minimumPinionTeeth({ ...TOOTH, gearRatio: 'rack', ...p }), (p: object) => model.pairForRatio({ ...TOOTH, pinionTeeth: 16, gearRatio: 2, ...p }), (p: object) => model.checkRack({ ...RACK, ...p })]) {
      for (const phi of [9.9, 30.1, NaN]) refused(f({ pressureAngle_rad: phi * DEG }), 'pressure-angle-out-of-range'); for (const k of [0, -1, NaN]) refused(f({ addendumCoefficient: k }), 'addendum-not-positive'); refused(f({ addendumCoefficient: 1.51 }), 'addendum-out-of-range');
      for (const phi of [10, 30]) expect(f({ pressureAngle_rad: phi * DEG }).status).toBe('valid');
    }
  });
  it('the gear ratio and the pinion', () => {
    refused(model.minimumPinionTeeth({ ...TOOTH, gearRatio: NaN }), 'gear-ratio-not-finite'); refused(model.pairForRatio({ ...TOOTH, pinionTeeth: 16, gearRatio: Infinity }), 'gear-ratio-not-finite'); refused(model.pairForRatio({ ...TOOTH, pinionTeeth: 16, gearRatio: 0.99 }), 'gear-ratio-below-one');
    for (const [z, code] of [[NaN, 'not-finite'], [15.5, 'not-integer'], [2, 'out-of-range'], [501, 'out-of-range']] as const) { refused(model.pairForRatio({ ...TOOTH, pinionTeeth: z, gearRatio: 2 }), 'pinion-teeth-' + code); refused(model.checkRack({ ...RACK, pinionTeeth: z }), 'pinion-teeth-' + code); }
    refused(model.checkRack({ ...RACK, module_m: 0 }), 'module-not-positive');
  });
  it('a ratio that no pair can have, and a wheel that is too large', () => {
    for (const g of [100, Math.SQRT2]) { const r = model.minimumPinionTeeth({ ...TOOTH, gearRatio: g }); expect(r.status).toBe('valid'); expect(codes(r)).toEqual(['no-whole-pair-in-range']); expect(r.data).not.toHaveProperty('smallestWholePair'); }
    const big = model.pairForRatio({ ...TOOTH, pinionTeeth: 100, gearRatio: 10 }); expect([big.status, codes(big), big.data]).toEqual(['infeasible', ['wheel-teeth-out-of-range'], { wheelTeethRequired: 1000 }]);
    const none = model.pairForRatio({ ...TOOTH, pinionTeeth: 16, gearRatio: Math.SQRT2 }); expect(codes(none)).toEqual(['wheel-teeth-not-whole']); expect(none.data).not.toHaveProperty('nextWholePair');
  });
  it('a ratio such as 4/3 finds its whole wheel although it is not an exact number', () => { expect(model.pairForRatio({ ...TOOTH, pinionTeeth: 15, gearRatio: 4 / 3 }).data).toEqual({ wheelTeeth: 20 }); });
  it('never gives fewer teeth than a gear can have', () => { const d = model.minimumPinionTeeth({ pressureAngle_rad: 30 * DEG, addendumCoefficient: 0.1, gearRatio: 1 }).data!; expect(d.thresholdTeeth).toBeLessThan(3); expect(d.minimumPinionTeeth).toBe(3); });
});

const least = (g: number | 'rack', deg: number, k: number) => { const r = model.minimumPinionTeeth({ gearRatio: g, pressureAngle_rad: deg * DEG, addendumCoefficient: k }); if (r.status !== 'valid') throw new Error(r.status); return r.data; };
const data = (i: PairCheckInput): PairCheckData => { const r = model.checkPair(i); if (r.status !== 'valid') throw new Error(r.status); return r.data; };
const grid = [[18, 45], [45, 18], [12, 12], [12, 30], [60, 12], [13, 14], [40, 80], [17, 150]].flatMap(([z1, z2]) => [14.5, 20, 25].flatMap((deg) => [[1, 1], [0.8, 0.8], [1.2, 0.8], [0.5, 1.2]].map(([k1, k2]): PairCheckInput => ({ module_m: 0.003, z1: z1!, z2: z2!, pressureAngle_rad: deg * DEG, addendumCoefficient1: k1!, addendumCoefficient2: k2! }))));
/** Where the line of action through P touches both base circles, by projecting the shafts on it. */
const feet = (i: PairCheckInput) => { const r = (i.module_m * i.z1) / 2, a = (i.module_m * (i.z1 + i.z2)) / 2, u = [Math.sin(i.pressureAngle_rad), Math.cos(i.pressureAngle_rad)] as const, foot = (x: number) => { const s = (x - r) * u[0]; return [r + s * u[0], s * u[1]] as const; }; return { a, n1: foot(0), n2: foot(a) }; };

describe('any pair', () => {
  it('the largest tip circles pass through the interference points, and the class follows from them', () => {
    const seen = new Set<string>();
    for (const i of grid) {
      const d = data(i), { a, n1, n2 } = feet(i), one = Math.hypot(...n2), two = Math.hypot(n1[0] - a, n1[1]), [wheel, pinion] = d.pinionIsGear === 1 ? [two, one] : [one, two];
      expect(d.largestWheelTipRadius_m).toBeCloseTo(wheel, 14); expect(d.largestPinionTipRadius_m).toBeCloseTo(pinion, 14);
      const e1 = i.module_m * (i.z1 / 2 + i.addendumCoefficient1) - one, e2 = i.module_m * (i.z2 / 2 + i.addendumCoefficient2) - two; expect([d.wheelTipExcess_m, d.pinionTipExcess_m]).toEqual((d.pinionIsGear === 1 ? [e2, e1] : [e1, e2]).map((x) => expect.closeTo(x, 14)));
      expect(d.classification).toBe(Math.max(e1, e2) > 0 ? 'interference' : 'clear'); seen.add(d.classification + codes(model.checkPair(i)).join());
    }
    expect(seen).toEqual(new Set(['clear', 'interferencewheel-tip-interference', 'interferencepinion-tip-interference', 'interferencepinion-tip-interference,wheel-tip-interference']));
  });
  it('agrees with the path of contact of G03, and gives a contact ratio only when that is defined', () => {
    for (const i of grid) { const d = data(i), c = solveContact({ ...i, omega1_rad_s: 0 }).data!; expect(d.contactRatio).toEqual(c.contactRatio); expect(d.contactClassification).toBe(c.classification); expect(d.classification === 'interference').toBe(c.classification === 'interference'); expect(typeof d.contactRatio === 'number').toBe(d.classification !== 'interference'); }
  });
  it('the largest contact ratio is the one of a pair whose addenda are both at their largest', () => {
    const i = { ...PAIR, z1: 12, z2: 12 }, d = data(i), k = d.largestWheelAddendum_m / i.module_m, c = solveContact({ ...i, addendumCoefficient1: k - 1e-12, addendumCoefficient2: k - 1e-12, omega1_rad_s: 0 }).data!;
    expect(c.contactRatio).toBeCloseTo(d.largestContactRatio, 9); for (const g of grid) expect(data(g).largestContactRatio).toBeCloseTo(((g.z1 + g.z2) * Math.tan(g.pressureAngle_rad)) / (2 * Math.PI), 12);
  });
  it('swapping the gears changes only the number of the pinion', () => { for (const i of grid) { const d = data(i), e = data({ ...i, z1: i.z2, z2: i.z1, addendumCoefficient1: i.addendumCoefficient2, addendumCoefficient2: i.addendumCoefficient1 }); if (i.z1 === i.z2) continue; expect(e.pinionIsGear).toBe(3 - d.pinionIsGear); for (const k of ['wheelTipExcess_m', 'pinionTipExcess_m', 'largestWheelAddendum_m', 'largestPinionAddendum_m'] as const) expect(e[k]).toBeCloseTo(d[k], 14); } });
  it('another module changes every length by the same factor and never the class', () => { for (const i of grid) { const d = data(i), e = data({ ...i, module_m: 0.009 }); expect(e.classification).toBe(d.classification); expect(e.wheelTipExcess_m).toBeCloseTo(3 * d.wheelTipExcess_m, 13); } });
  it('the limit is one narrow band, and all three classes are reached across it', () => {
    const i = find('G04-L1').inputs as unknown as PairCheckInput, at = (dk: number) => data({ ...i, addendumCoefficient2: i.addendumCoefficient2 + dk }).classification;
    expect([at(-1e-8), at(-2e-10), at(0), at(2e-10), at(1e-8)]).toEqual(['clear', 'limit', 'limit', 'limit', 'interference']); // the band is measured along the line of action, as in G03
    expect(model.checkPair(i).diagnostics[0]!.fields).toEqual(['addendumCoefficient2']);
  });
});

describe('the fewest teeth', () => {
    it('is the first pinion that a check of the whole pair accepts', () => {
    for (const g of [1, 2, 3, 7]) for (const deg of [14.5, 20, 25]) for (const k of [0.8, 1, 1.2]) { const n = least(g, deg, k).minimumPinionTeeth, c = (z: number) => model.checkPair({ module_m: 0.002, z1: z, z2: g * z, pressureAngle_rad: deg * DEG, addendumCoefficient1: k, addendumCoefficient2: k }); expect(c(n).data!.classification).toBe('clear'); expect(codes(c(n - 1))).toContain('wheel-tip-interference'); }
  });
  it('rises with the ratio up to the rack, which is the worst case', () => {
    for (const deg of [14.5, 20, 25]) { const t = [1, 1.5, 3, 10, 100, 1e4, 1e8].map((g) => least(g, deg, 1).thresholdTeeth), rack = least('rack', deg, 1).thresholdTeeth; t.forEach((x, k) => { if (k) expect(x).toBeGreaterThan(t[k - 1]!); expect(x).toBeLessThan(rack); }); expect(t.at(-1)! / rack).toBeCloseTo(1, 7); expect(rack).toBeCloseTo(2 / Math.sin(deg * DEG) ** 2, 10); }
  });
  it('for equal gears is the short formula', () => { for (const deg of [14.5, 20, 25]) expect(least(1, deg, 1).thresholdTeeth).toBeCloseTo(2 / (Math.sqrt(1 + 3 * Math.sin(deg * DEG) ** 2) - 1), 9); });
  it('the smallest whole pair is clear, has the exact ratio, and no smaller pinion has both', () => {
    for (const [p, q] of [[5, 2], [7, 4], [9, 4], [4, 3], [23, 7]] as const) { const d = least(p / q, 20, 1), [z, w] = d.smallestWholePair!; expect(z * p).toBe(w * q); expect(z).toBeGreaterThanOrEqual(d.minimumPinionTeeth); for (let x = d.minimumPinionTeeth; x < z; x++) expect((x * p) % q).not.toBe(0); }
  });
});

describe('a pinion with a rack', () => {
  const check = (z: number, k = 1, deg = 20) => { const r = model.checkRack({ module_m: 0.004, pinionTeeth: z, pressureAngle_rad: deg * DEG, addendumCoefficient: k }); if (r.status !== 'valid') throw new Error(r.status); return { ...r.data, codes: codes(r) }; };
  it('17 teeth interfere a little and 18 do not, at 20° and full depth', () => { expect(check(17)).toMatchObject({ classification: 'interference', codes: ['rack-tip-interference'] }); expect(1000 * check(17).rackTipExcess_m).toBeCloseTo(4 - 34 * Math.sin(20 * DEG) ** 2, 10); expect(check(18)).toMatchObject({ classification: 'clear', codes: [] }); });
  it('the largest addendum is the limit, with its own note', () => { const k = check(15).largestRackAddendum_m / 0.004; expect(check(15, k)).toMatchObject({ classification: 'limit', codes: ['interference-at-limit'] }); });
  it('agrees with the formula and with a very large wheel', () => {
    for (const deg of [14.5, 20, 25]) for (const k of [0.8, 1]) { const n = least('rack', deg, k).minimumPinionTeeth; expect(check(n, k, deg).classification).toBe('clear'); expect(check(n - 1, k, deg).classification).toBe('interference'); }
    const wheel = (z2: number) => data({ ...PAIR, z1: 15, z2 }).largestWheelAddendum_m - check(15).largestRackAddendum_m; expect(wheel(500)).toBeGreaterThan(0); expect(wheel(500)).toBeLessThan(wheel(250) * 0.52);
  });
});
