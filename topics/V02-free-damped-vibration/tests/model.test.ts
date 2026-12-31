// V02 model against the topic fixtures (draft/fixtures.json, read in place; its numbers come from the independent reference script),
// the properties of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import * as v01 from '../../V01-free-undamped-vibration/model';
import type { DampedOutput, DampedParameters, DampedQuery, TopsInput } from '../model';
import type { Outcome } from '../../../src/shared/scientific-run';

type Expected = { quantity: string; value: number; rtol: number; atol: number };
type Fixture = { id: string; model: string; inputsSI: Record<string, unknown>; queriesSI?: (number | string)[]; expected?: Expected[]; expectedState?: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;
type Got = Record<string, number>;

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
/** A case: the preset rig with the values given. A fixture without a band does not use the band time. */
const rig = (patch: Partial<DampedParameters> = {}): DampedParameters => ({ ...model.PRESET, ...patch });
const solved = (p: DampedParameters): DampedOutput => ok(model.solve(model.makeSnapshot(p)));
const at = (p: DampedParameters, t: number): DampedQuery => ok(model.query({ input: model.makeSnapshot(p) }, t));
const codes = (p: unknown) => { const r = model.validate(p); return r.ok ? [] : r.diagnostics.map((d) => d.code); };
const band = (p: DampedParameters): number => { const b = solved(p).bandTimeS!; if (b.status !== 'valid') throw new Error(b.status); return b.valueSI; };

describe('the turning point after a throw, and the cycles to a fraction', () => {
  const value = (id: string, quantity: string) => byId(id).expected!.find((e) => e.quantity === quantity)!.value;
  it('gives the furthest point of the thrown cases of F10 and F17', () => {
    for (const [p, id, t, x] of [[rig({ dampingNsPerM: 100, v0MPerS: -1 }), 'V02-F10', 'furthestPointTimeS', 'furthestPointDisplacement'], [rig({ massKg: 8, stiffnessNPerM: 800, dampingNsPerM: 160, x0M: 0.03, v0MPerS: -0.9, bandM: 0.0015 }), 'V02-F17', '', 'furthestPointDisplacement(thrown)']] as const) {
      const at_ = ok(model.turningPoint(p))!;
      expect(at_.displacementM).toBeCloseTo(value(id, x), 9);
      if (t) expect(at_.timeS).toBeCloseTo(value(id, t), 9);
      expect(Math.abs(at(p, at_.timeS).velocity)).toBeLessThan(1e-12);
    }
  });
  it('gives none for a release from rest, below critical damping or at rest', () => {
    for (const p of [rig({ dampingNsPerM: 100 }), rig(), rig({ dampingNsPerM: 0 }), rig({ dampingNsPerM: 100, x0M: 0 })]) expect(ok(model.turningPoint(p))).toBeNull();
    expect(model.turningPoint(rig({ massKg: 0 })).status).toBe('invalid-input');
  });
  it('counts whole cycles until the tops are below a fraction', () => {
    expect(ok(model.wholeCyclesBelow(value('V02-F27', 'logDecrement'), 0.05)).cycles).toBe((byId('V02-F27').expectedState as { wholeCycles: number }).wholeCycles);
    const five = value('V02-F16', 'logDecrement'), n = ok(model.wholeCyclesBelow(five, 0.2)).cycles;
    expect([n, value('V02-F16', 'topHeight[5]') > 0.005, value('V02-F16', 'topHeight[6]') < 0.005]).toEqual([6, true, true]);
    expect(ok(model.wholeCyclesBelow(value('V02-F18', 'logDecrement'), 0.1)).cycles).toBe(3);
    for (const bad of [[0, 0.5], [1, 0], [1, 1], [NaN, 0.5]] as const) expect(model.wholeCyclesBelow(bad[0], bad[1]).status).toBe('invalid-input');
  });
});

/** The furthest point after the crossing: the time at which the model's velocity returns to zero, found by halving. */
function furthest(p: DampedParameters): { timeS: number; x: number } {
  let low = solved(p).crossingTimeS!, high = low + 1;
  const start = Math.sign(at(p, low).velocity);
  for (let i = 0; i < 200; i++) { const middle = (low + high) / 2; if (Math.sign(at(p, middle).velocity) === start) low = middle; else high = middle; }
  return { timeS: low, x: at(p, low).displacement };
}
/** The height of the top n cycles after the first: the model gives the first six, the query gives any. */
const topAfter = (p: DampedParameters, n: number): { timeS: number; x: number } => {
  const out = solved(p), timeS = out.tops![0]!.timeS + n * out.dampedPeriodS!;
  return { timeS, x: at(p, timeS).displacement };
};

/** Every scalar output of a run, the named quantities of the lists, and the query values at each query time. */
function read(p: DampedParameters, queries: (number | string)[] = []): Got {
  const out = solved(p), got: Got = {};
  for (const [key, value] of Object.entries(out)) if (typeof value === 'number') got[key] = value;
  if (out.bandTimeS?.status === 'valid') got.bandTimeS = out.bandTimeS.valueSI;
  if (out.rootsPerS) [got.rootS1PerS, got.rootS2PerS] = out.rootsPerS;
  out.tops?.forEach((top, n) => { got[`topHeight[${n}]`] = top.displacementM; got[`topTime[${n}]`] = top.timeS; });
  for (const q of queries) {
    const t = typeof q === 'number' ? q : ({ Td: out.dampedPeriodS!, '2Td': 2 * out.dampedPeriodS! } as Record<string, number>)[q]!;
    if (t < 0 || t > model.TIME_MAX_S) continue;
    const v = at(p, t);
    got[`displacement@t=${q}`] = v.displacement;
    got[`velocity@t=${q}`] = v.velocity;
    // The fixtures write 1.0 s as "1.0"; JavaScript writes it as "1".
    if (Number.isInteger(t)) { got[`displacement@t=${t}.0`] = v.displacement; got[`velocity@t=${t}.0`] = v.velocity; }
  }
  return got;
}

function values(f: Fixture): Got {
  const i = f.inputsSI as Record<string, number>;
  // A fixture may carry list inputs of its own beside the model's keys: take the model's keys, and a list is set case by case below.
  const patch = Object.fromEntries(Object.entries(f.inputsSI).filter(([key]) => key in model.PRESET)) as Partial<DampedParameters>;
  const damper = (c: number, more: Partial<DampedParameters> = {}) => rig({ ...patch, dampingNsPerM: c, ...more } as Partial<DampedParameters>);
  const list = (key: string) => f.inputsSI[key] as number[];
  switch (f.id) {
    case 'V02-F6': {
      const got: Got = {};
      for (const z of list('dampingRatios')) {
        const out = solved(rig({ dampingNsPerM: z * 100 }));
        got[`wdOverWn(z=${z})`] = out.dampedFrequencyRadPerS! / out.naturalFrequencyRadPerS;
        got[`shortFormErrorPercent(z=${z})`] = out.shortFormErrorPercent!;
      }
      return got;
    }
    case 'V02-F8': return Object.fromEntries(list('dampingAsValues' in i ? 'dampingAsValues' : 'dampingNsPerM').map((c) => [`displacement@t=1(c=${c === 1e-9 ? '1e-9' : '1e-6'})`, at(damper(c), 1).displacement]));
    // The side note on a negative damper gives the growth per cycle, which is the top ratio of the same damper the right way round.
    case 'V02-F9': return { sideNoteGrowthPerCycle: solved(damper(-i.dampingNsPerM!)).topRatio! };
    case 'V02-F10': {
      const p = damper(i.dampingNsPerM!), far = furthest(p);
      return { ...read(p), furthestPointTimeS: far.timeS, furthestPointDisplacement: far.x };
    }
    case 'V02-F11': {
      const cc = solved(rig()).criticalDampingNsPerM, names = ['-1e-06', '-1e-09', '-1e-14', '0', '1e-14', '1e-09', '1e-06'];
      return Object.fromEntries(list('dampingAsCcTimes1PlusEps').map((eps, n) => [`displacement@t=0.1(eps=${names[n]})`, at(damper(cc * (1 + eps)), 0.1).displacement]));
    }
    case 'V02-F12': {
      const got = read(damper(i.dampingNsPerM!));
      return { ...got, successiveTopRatio: got['topHeight[0]']! / got['topHeight[1]']! };
    }
    case 'V02-F13': {
      const got: Got = {};
      for (const c of list('dampingValuesNsPerM')) got[`bandTimeS(c=${c})`] = band(damper(c));
      // The damper whose first swing past the centre is exactly the band, found from the model's own motion.
      let low = 10, high = 99.999;
      for (let n = 0; n < 200; n++) {
        const middle = (low + high) / 2, p = damper(middle);
        if (Math.abs(at(p, solved(p).dampedPeriodS! / 2).displacement) > i.bandM!) low = middle; else high = middle;
      }
      got.zetaAtOneMmFirstSwing = solved(damper(high)).dampingRatio;
      got['bandTimeS(z=zOneMm+1e-6)'] = band(damper((got.zetaAtOneMmFirstSwing + 1e-6) * 100));
      // Band times fall as the damper falls towards that value and never go below the limit there.
      const near = [1e-6, 1e-8, 1e-10].map((step) => band(damper(high * (1 + step))));
      expect(near[0]!).toBeGreaterThan(near[1]!); expect(near[1]!).toBeGreaterThan(near[2]!);
      return got;
    }
    case 'V02-F16': {
      const p = damper(i.dampingNsPerM!), got = read(p);
      got['topHeight[6]'] = topAfter(p, 6).x;
      return got;
    }
    case 'V02-F17': {
      const got: Got = {}, [rest, thrown] = list('v0MPerS') as [number, number];
      for (const c of list('dampingNsPerM')) {
        const all = read(damper(c, { v0MPerS: rest }), f.queriesSI);
        for (const q of f.queriesSI as number[]) got[`displacement@t=${q}(c=${c})`] = all[`displacement@t=${q}`]!;
        if (all.bandTimeS !== undefined) got[`bandTimeS(c=${c})`] = all.bandTimeS;
        if (all.rootS1PerS !== undefined) { got[`rootS1PerS(c=${c})`] = all.rootS1PerS; got[`rootS2PerS(c=${c})`] = all.rootS2PerS!; }
      }
      const p = damper(list('dampingNsPerM')[0]!, { v0MPerS: thrown });
      got['crossingTimeS(thrown)'] = solved(p).crossingTimeS!;
      got['furthestPointDisplacement(thrown)'] = furthest(p).x;
      return got;
    }
    case 'V02-F18': {
      const p = damper(i.dampingNsPerM!);
      return { ...read(p), topAfter3CyclesAsFraction: topAfter(p, 3).x / i.x0M! };
    }
    case 'V02-F20': case 'V02-F29': {
      const got: Got = {};
      for (const c of list('dampingNsPerM')) {
        const p = damper(c), all = read(p, f.queriesSI);
        for (const q of (f.queriesSI ?? []) as number[]) got[`displacement@t=${q}(c=${c})`] = all[`displacement@t=${q}`]!;
        got[`bandTimeS(c=${c})`] = all.bandTimeS!;
        if (all.rootS1PerS !== undefined) { got[`rootS1PerS(c=${c})`] = all.rootS1PerS; got[`rootS2PerS(c=${c})`] = all.rootS2PerS!; }
        if (all.dampedPeriodS !== undefined) got[`firstSwingPastCentre(c=${c})`] = Math.abs(at(p, all.dampedPeriodS / 2).displacement);
      }
      return got;
    }
    case 'V02-F21': {
      const [light, critical, heavy] = list('dampingNsPerM').map((c) => band(damper(c)));
      return { 'bandTimeS(light)': light!, 'bandTimeS(critical)': critical!, 'bandTimeS(heavy)': heavy! };
    }
    case 'V02-F27': {
      const out = ok(model.decrementFromTops({ firstTopM: 1, laterTopM: i.topFractionPerCycle!, cycles: 1 }));
      expect(Math.ceil(Math.log(1 / i.fractionWanted!) / out.logDecrement)).toBe((f.expectedState as { wholeCycles: number }).wholeCycles);
      return { ...out } as Got;
    }
    case 'V02-F28': {
      const got: Got = {};
      for (const c of list('dampingNsPerM')) {
        const p = damper(c);
        for (const q of f.queriesSI as number[]) got[`displacement@t=${q}(c=${c})`] = at(p, q).displacement;
        if (c === 50) got['lowestDisplacement(c=50)'] = at(p, solved(p).dampedPeriodS! / 2).displacement;
      }
      return got;
    }
    default: {
      if (f.model.endsWith('/decrementFromTops')) return { ...ok(model.decrementFromTops(f.inputsSI as unknown as TopsInput)) } as Got;
      const p = rig(patch);
      const got = read(p, f.queriesSI);
      if (f.id === 'V02-F2') {
        // ζ read back from two tops of this run, exactly and by the short form.
        const back = ok(model.decrementFromTops({ firstTopM: got['topHeight[0]']!, laterTopM: got['topHeight[1]']!, cycles: 1 }));
        got.zetaByInverse = back.dampingRatio;
        got.zetaShortForm = back.zetaShortForm;
      }
      if (f.id === 'V02-F5') got.firstTroughDisplacement = at(p, got.dampedPeriodS! / 2).displacement;
      return got;
    }
  }
}

/** Fixtures whose whole content is a refusal. */
const REFUSALS = ['V02-F30', 'V02-F31', 'V02-F32', 'V02-F37', 'V02-F38'];
/** Figures the written sections print, worked from the closed forms. They are not one run of the model; content.test.ts reads them. */
const PRINTED = ['V02-F39', 'V02-F40'];

describe('every fixture of this topic', () => {
  it('is here: 41 fixtures with unique names and 289 expected values, none of them in a refusal', () => {
    expect(fixtures).toHaveLength(41);
    expect(new Set(fixtures.map((f) => f.id)).size).toBe(41);
    expect(fixtures.reduce((n, f) => n + (f.expected?.length ?? 0), 0)).toBe(289);
    expect(fixtures.filter((f) => REFUSALS.includes(f.id)).flatMap((f) => f.expected ?? [])).toEqual([]);
    expect(file.conventionId).toBe(model.CONVENTION_ID);
  });
  for (const f of fixtures.filter((x) => !REFUSALS.includes(x.id) && !PRINTED.includes(x.id))) it(f.id, () => {
    const got = values(f);
    for (const e of f.expected ?? []) {
      // One value of F3 names a property of the whole run, checked below.
      if (e.quantity === 'smallestDisplacement0to60s') continue;
      expect(Object.keys(got), e.quantity).toContain(e.quantity);
      expect(Math.abs(got[e.quantity]! - e.value), e.quantity).toBeLessThanOrEqual(e.atol + e.rtol * Math.abs(e.value));
    }
  });

  it('V02-F3: critically damped, never below zero in 60 s, and no damped period or tops', () => {
    const f = byId('V02-F3'), p = rig(f.inputsSI as Partial<DampedParameters>), out = solved(p), want = f.expectedState as { regime: string; notApplicable: string[] };
    expect(out.regime).toBe(want.regime);
    for (const q of want.notApplicable) { expect(out).not.toHaveProperty(q); expect(out.notApplicable[q]).toBeTruthy(); }
    const lowest = f.expected!.find((e) => e.quantity === 'smallestDisplacement0to60s')!;
    for (let n = 0; n <= 6000; n++) expect(at(p, n / 100).displacement).toBeGreaterThanOrEqual(lowest.value - lowest.atol);
  });
  it('V02-F4 and F7: the states of the over-damped and the undamped run', () => {
    for (const id of ['V02-F4', 'V02-F7']) {
      const f = byId(id), out = solved(rig(f.inputsSI as Partial<DampedParameters>)), want = f.expectedState as { regime: string; notApplicable: string[]; consumes?: string };
      expect(out.regime).toBe(want.regime);
      for (const q of want.notApplicable) { expect(out).not.toHaveProperty(q); expect(out.notApplicable[q]).toBeTruthy(); }
      if (want.consumes) {
        expect(want.consumes).toBe(v01.MODEL_ID);
        expect(model.makeSnapshot(model.PRESET).solverConfig).toEqual({ modelV01: v01.MODEL_VERSION });
      }
    }
  });
  it('V02-F21 and F28: the critical damper is the soonest of the three compared, and c = 100 is the critical trace', () => {
    const [light, critical, heavy] = [10, 100, 200].map((c) => band(rig({ dampingNsPerM: c })));
    expect((byId('V02-F21').expectedState as { soonest: string }).soonest).toBe('critical');
    expect(critical!).toBeLessThan(Math.min(light!, heavy!));
    expect(solved(rig({ dampingNsPerM: 100 })).regime).toBe('critically damped');
  });
  it('V02-F30: invalid single values', () => {
    const f = byId('V02-F30'), want = f.expectedState as { codes: string[] };
    (f.inputsSI.cases as Partial<DampedParameters>[]).forEach((patch, n) => {
      const r = model.solve(model.makeSnapshot(rig(patch)));
      expect([r.status, r.diagnostics.map((d) => d.code)]).toEqual(['invalid-input', [want.codes[n]]]);
    });
  });
  it('V02-F31 and F32: the two limits that join values, and their boundaries', () => {
    expect(codes(rig({ dampingNsPerM: 2001 }))).toEqual([(byId('V02-F31').expectedState as { 'c=2001': { code: string } })['c=2001'].code]);
    expect(codes(rig({ dampingNsPerM: 2000 }))).toEqual([]);
    expect(codes(rig({ x0M: 0, v0MPerS: 25 }))).toEqual([(byId('V02-F32').expectedState as { 'v0=25': { code: string } })['v0=25'].code]);
    expect(codes(rig({ x0M: 0, v0MPerS: 20 }))).toEqual([]);
  });
  it('V02-F33: the query domain', () => {
    const want = byId('V02-F33').expectedState as Record<string, { status: string; code: string }>, run = { input: model.makeSnapshot(model.PRESET) };
    for (const t of [-0.01, 60.001]) {
      const r = model.query(run, t);
      expect([r.status, r.diagnostics[0]!.code]).toEqual([want[`t=${t}`]!.status, want[`t=${t}`]!.code]);
    }
    expect(model.query(run, 60).status).toBe('valid');
  });
  it('V02-F34: nothing moves', () => {
    const want = byId('V02-F34').expectedState as { notApplicable: string[]; atolSI: number; bandTimeS: number }, p = rig({ x0M: 0, v0MPerS: 0 }), out = solved(p);
    for (const q of want.notApplicable) expect(out.notApplicable[q]).toBeTruthy();
    expect(out.bandTimeS).toMatchObject({ valueSI: want.bandTimeS, status: 'valid' });
    const v = at(p, 0.1);
    for (const x of [v.displacement, v.velocity]) expect(Math.abs(x)).toBeLessThanOrEqual(want.atolSI);
    expect(v).not.toHaveProperty('curveThroughTops');
  });
  it('V02-F36: a band time beyond 60 s is not given', () => {
    const want = (byId('V02-F36').expectedState as { bandTimeS: { status: string; code: string } }).bandTimeS;
    const r = model.solve(model.makeSnapshot(rig({ dampingNsPerM: 0.01 })));
    expect(r.status).toBe('valid');
    expect(r.data!.bandTimeS).toMatchObject({ valueSI: null, status: want.status });
    expect(r.diagnostics.map((d) => d.code)).toEqual([want.code]);
  });
  it('V02-F37: not a number, or a key the model does not know', () => {
    const f = byId('V02-F37'), want = (f.expectedState as { code: string }).code, extra = (f.inputsSI.alsoTried as { extraKey: string }).extraKey;
    for (const raw of [rig({ v0MPerS: NaN }), { ...rig(), v0MPerS: 'NaN' }, { ...rig(), [extra]: 'x' }]) expect(codes(raw)).toEqual([want]);
  });
  it('V02-F38: the helper refuses tops that do not fall, and tops that are not above rest', () => {
    const [falling, positive] = (byId('V02-F38').expectedState as { codes: string[] }).codes;
    for (const laterTopM of [0.01, 0.02]) expect(model.decrementFromTops({ firstTopM: 0.01, laterTopM, cycles: 1 }).diagnostics.map((d) => d.code)).toEqual([falling]);
    for (const patch of [{ laterTopM: 0 }, { laterTopM: -0.001 }, { firstTopM: 0 }]) expect(model.decrementFromTops({ firstTopM: 0.01, laterTopM: 0.003, cycles: 1, ...patch }).diagnostics.map((d) => d.code)).toEqual([positive]);
  });
});

describe('properties (SSOT 5.2)', () => {
  it('released at rest, the tops fall as x0 e^(−nδ); released or struck, their ratio is e^δ', () => {
    for (const c of [10, 16]) {
      const out = solved(rig({ dampingNsPerM: c }));
      out.tops!.forEach((top, n) => expect(top.displacementM / (0.02 * Math.exp(-n * out.logDecrement!))).toBeCloseTo(1, 12));
    }
    for (const start of [{ x0M: 0.02, v0MPerS: 0 }, { x0M: 0, v0MPerS: 0.4 }, { x0M: -0.01, v0MPerS: -0.2 }, { x0M: 0.01, v0MPerS: -0.3 }]) {
      const out = solved(rig(start));
      for (let n = 1; n < out.tops!.length; n++) expect(out.tops![n - 1]!.displacementM / out.tops![n]!.displacementM / out.topRatio!).toBeCloseTo(1, 11);
      for (const top of out.tops!) expect(Math.abs(at(rig(start), top.timeS).velocity)).toBeLessThan(1e-13);
    }
  });
  it('at c = 0 every value is V01\'s, and a very small damper stays within 1e−9 of it', () => {
    const p = rig({ dampingNsPerM: 0, x0M: 0.012, v0MPerS: 0.32 }), free = v01.makeSnapshot({ variant: 'translational', massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, x0M: p.x0M, v0MPerS: p.v0MPerS });
    const whole = ok(v01.solve(free)), out = solved(p);
    for (const [key, value] of Object.entries(whole)) if (key !== 'variant') expect(out).toHaveProperty(key, value);
    for (const t of [0, 0.05, 1, 60]) {
      const free_t = ok(v01.query({ input: free }, t));
      expect(at(p, t)).toMatchObject({ ...free_t });
    }
    for (const t of [0.05, 0.3, 1]) expect(Math.abs(at(rig({ dampingNsPerM: 1e-9 }), t).displacement - at(rig({ dampingNsPerM: 0 }), t).displacement)).toBeLessThan(1e-9 * 0.02);
  });
  it('the motion never passes the bound √(x0² + m v0²/k)', () => {
    for (const c of [1, 10, 100, 200, 2000]) {
      const p = rig({ dampingNsPerM: c, v0MPerS: 0.5 }), bound = Math.hypot(p.x0M, p.v0MPerS / 20);
      for (let n = 0; n <= 1000; n++) expect(Math.abs(at(p, n / 600).displacement)).toBeLessThanOrEqual(bound * (1 + 1e-12));
    }
  });
  it('the band time is the last time the mass is the band or more from rest', () => {
    for (const start of [{ x0M: 0.02, v0MPerS: 0 }, { x0M: 0, v0MPerS: 0.4 }, { x0M: 0.02, v0MPerS: -1 }, { x0M: 0.0005, v0MPerS: 0.3 }, { x0M: 0.002, v0MPerS: -0.001 }, { x0M: -0.02, v0MPerS: -0.5 }]) {
      for (const c of [2, 10, 69, 70, 99.999, 100, 100.001, 200, 1000]) {
        const p = rig({ ...start, dampingNsPerM: c }), time = band(p);
        if (time > 0) expect(Math.abs(at(p, time).displacement)).toBeCloseTo(p.bandM, 9);
        for (let n = 1; n <= 400; n++) {
          const later = time + n * 0.005;
          if (later <= model.TIME_MAX_S) expect(Math.abs(at(p, later).displacement)).toBeLessThan(p.bandM * (1 + 1e-9));
        }
      }
    }
  });
  it('the acceleration satisfies m x″ + c x′ + k x = 0 and the velocity is the slope of the displacement', () => {
    for (const c of [0, 10, 100, 200]) {
      const p = rig({ dampingNsPerM: c, v0MPerS: 0.3 }), t = 0.13, v = at(p, t), h = 1e-6;
      expect(p.massKg * v.acceleration + c * v.velocity + p.stiffnessNPerM * v.displacement).toBeCloseTo(0, 10);
      expect((at(p, t + h).displacement - at(p, t - h).displacement) / (2 * h)).toBeCloseTo(v.velocity, 7);
    }
  });
});

describe('input rules that no fixture covers', () => {
  it('gives the sentences of 2.6 and refuses values outside the ranges', () => {
    const says = (raw: unknown) => { const r = model.validate(raw); return r.ok ? [] : r.diagnostics.map((d) => d.message); };
    expect(says(rig({ massKg: 0 }))).toEqual(['The mass must be more than zero.']);
    expect(says(rig({ dampingNsPerM: -10 }))).toEqual(['A damper only takes energy out of the motion. A negative value would push the mass along and make each swing bigger than the last, so it is not allowed. Choose zero or more.']);
    expect(says(rig({ bandM: 2 }))).toEqual(['Choose a band half-width from 0.000001 to 1 m.']);
    for (const patch of [{ massKg: 2e5 }, { stiffnessNPerM: 0.01 }, { dampingNsPerM: 2e9 }, { x0M: -1.1 }, { v0MPerS: 101 }, { bandM: 0 }]) expect(codes(rig(patch))).toContain('v02.out-of-range');
    expect(codes(null)).toEqual(['v02.not-valid']);
  });
  it('refuses another snapshot, another V01 and a time that is not a number', () => {
    const snapshot = model.makeSnapshot(model.PRESET);
    for (const patch of [{ modelVersion: '0.2.0' }, { solverConfig: { steps: 1 } }, { solverConfig: {} }, { solverConfig: { modelV01: '9' } }, { solverConfig: { ...snapshot.solverConfig, steps: 1 } }, { consumedModels: {} }]) {
      const r = model.solve({ ...snapshot, ...patch });
      expect([r.status, r.diagnostics[0]!.code]).toEqual(['unsupported', 'v02.unsupported-snapshot']);
    }
    expect(model.validateSnapshot(snapshot)).toEqual(snapshot);
    expect(model.query({ input: snapshot }, NaN).diagnostics[0]!.code).toBe('v02.not-valid');
  });
  it('the helper asks for a whole number of cycles and for a matching pair of rig values', () => {
    const tops = { firstTopM: 0.01, laterTopM: 0.003, cycles: 1 };
    for (const cycles of [0, 1.5, 101]) expect(model.decrementFromTops({ ...tops, cycles }).diagnostics[0]!.code).toBe('v02.out-of-range');
    for (const patch of [{ massKg: 1 }, { stiffnessNPerM: 100 }, { dampedPeriodS: 1 }]) expect(model.decrementFromTops({ ...tops, ...patch }).diagnostics[0]!.code).toBe('v02.not-valid');
    expect(model.decrementFromTops({ ...tops, massKg: 1, stiffnessNPerM: 100, dampedPeriodS: 1 }).status).toBe('invalid-input');
    expect(model.decrementFromTops({ ...tops, massKg: 1, dampedPeriodS: 101 }).diagnostics[0]!.code).toBe('v02.out-of-range');
  });
  it('gives no overflow next to critical damping', () => {
    const out = solved(rig({ dampingNsPerM: 100 * (1 - 1e-14) }));
    expect(out.regime).toBe('under-damped');
    expect(out).not.toHaveProperty('topRatio');
    expect(JSON.stringify(out)).not.toContain('null,"unit');
    for (const value of Object.values(out)) if (typeof value === 'number') expect(Number.isFinite(value)).toBe(true);
  });
});
