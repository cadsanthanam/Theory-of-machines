// F04 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson, type Run, type Snapshot } from '../../../src/shared/scientific-run';
import { solveRubbingFace } from '../../F03-pivot-collar-bearings/model';
import * as M from '../model';
import { clutchRun } from '../run';
import type { F04Data, F04Input, F04SizeInput, F04SlipCase, Quantity } from '../model';

interface Entry { output: string; value?: number | string; unit?: string; atol?: number; rtol?: number; source: string; status?: string; code?: string; atTimeS?: number }
interface Case {
  label: string; inputs: Record<string, unknown>; query: number[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
}
interface Named { property: string; source: string }
interface Fixture extends Case { id: string; purpose: string; variants?: Case[]; properties?: Named[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { topicId: string; ssotRevision: string; fixtures: Fixture[] };
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'properties'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'code', 'atTimeS'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];
const DEG = Math.PI / 180;

/** Every output a fixture may name (the part before the dot), with its unit; null for a state. */
const UNITS: Record<string, string | null> = {
  pairs: '1', forcePerPairN: 'N', normalForcePerPairN: 'N', coneGain: '1', frictionRadiusM: 'm', capacityNm: 'N.m', innerEdgePressurePa: 'Pa',
  outerEdgePressurePa: 'Pa', clutchState: null, clutchStateOtherAssumption: null, springForceForDemandN: 'N', powerAtCapacityW: 'W',
  powerTransmittedW: 'W', halfAngleRad: 'rad', frictionAngleRad: 'rad', commonSpeedRadPerS: 'rad/s', slipTimeS: 's', kineticEnergyBeforeJ: 'J',
  kineticEnergyAfterJ: 'J', heatJ: 'J', heatFraction: '1', workByEngineJ: 'J', energyToDrivenJ: 'J', speedDrivingRadPerS: 'rad/s',
  speedDrivenRadPerS: 'rad/s', slipSpeedRadPerS: 'rad/s', heatSoFarJ: 'J', kineticEnergySoFarJ: 'J', energyToDrivenSoFarJ: 'J', workByEngineSoFarJ: 'J', state: null,
  innerRadiusM: 'm', outerRadiusM: 'm', springForceN: 'N',
};

const inputOf = (c: { inputs: Record<string, unknown> }) => Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F04Input;
const snapshot = (parametersSI: F04Input): Snapshot<F04Input> =>
  ({ topicId: 'F04', modelId: 'f04-friction-clutch', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-axial-v1', parametersSI, solverConfig: { modelF03: '0.1.0' } });
const runOf = (p: F04Input): Run<F04Input, F04Data> => ({ runId: 'test', input: snapshot(p), result: M.solve(snapshot(p)) });
const solved = (p: F04Input): F04Data => {
  const r = M.solve(snapshot(p));
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const sampled = (run: Run<F04Input, F04Data>, tSI: number) => {
  const r = M.query(run, tSI);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const sized = (p: unknown) => {
  const r = M.size(p);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const value = (q: Quantity | number | undefined): number => {
  if (typeof q === 'number') return q;
  if (!q || q.status !== 'valid') throw new Error(`not a valid number: ${JSON.stringify(q)}`);
  return q.valueSI;
};
const stateValue = (s: F04Data['clutchState']) => (s.status === 'valid' ? s.value : s.code);
const pick = (data: object, output: string): unknown => output.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], data);
const near = (got: number, want: number, atol: number, rtol: number, what: string) =>
  expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(atol + rtol * Math.abs(want));
/** The same number up to rounding, for property tests. */
const same = (got: number, want: number, what = '') => near(got, want, 1e-12, 1e-9, what);
/** Every minus zero or non-finite number anywhere in an output. */
const badNumbers = (o: unknown, at = ''): string[] => {
  if (typeof o === 'number') return Object.is(o, -0) || !Number.isFinite(o) ? [at] : [];
  return o !== null && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => badNumbers(v, `${at}.${k}`)) : [];
};

/** One expected entry against one output value. */
function check(got: unknown, e: Entry, what: string): void {
  expect(Object.keys(UNITS), what).toContain(e.output.split('.')[0]);
  const unit = UNITS[e.output.split('.')[0]!]!;
  if (e.status !== undefined) {
    expect([e.value, e.unit], `${what}: an entry with a status has no number`).toEqual([undefined, undefined]);
    expect(got, what).toMatchObject({ status: e.status, code: e.code });
    expect((got as { valueSI?: unknown }).valueSI ?? null, what).toBeNull();
    expect((got as { reason: string }).reason.length, what).toBeGreaterThan(10);
    return;
  }
  expect(e.unit ?? null, `${what} unit`).toBe(unit);
  if (typeof e.value === 'number') {
    expect(e.atol !== undefined && e.rtol !== undefined, `${what} has no tolerance`).toBe(true);
    if (got !== null && typeof got === 'object') expect((got as Quantity).unitSI, what).toBe(e.unit);
    const number = value(got as Quantity | number | undefined);
    expect(Object.is(number, -0), `${what} is minus zero`).toBe(false);
    near(number, e.value, e.atol!, e.rtol!, what);
  } else {
    expect(typeof e.value, `${what} has no value`).toBe('string');
    // a run's state carries its status; a sample's state is the word
    expect(got, what).toEqual(typeof got === 'string' ? e.value : { status: 'valid', value: e.value });
  }
}

const seen = { fixtures: new Set<string>(), cases: 0, entries: 0, named: 0 };
const isSize = (c: Case) => 'targetTorqueNm' in c.inputs;

function checkCase(id: string, c: Case): void {
  const where = `${id} "${c.label}"`;
  expect(unknownKeys(c, FIXTURE_KEYS), where).toEqual([]);
  for (const e of c.expected) expect(unknownKeys(e, ENTRY_KEYS), where).toEqual([]);
  expect(unknownKeys(c.expectedStatus, ['status', 'code', 'source', 'field']), where).toEqual([]);
  const codes = c.expectedStatus.code === null ? [] : [c.expectedStatus.code];

  const run = isSize(c) ? undefined : runOf(inputOf(c)), r = run ? run.result : M.size(c.inputs);
  expect(r.status, where).toBe(c.expectedStatus.status);
  expect(r.diagnostics.map((d) => d.code), where).toEqual(codes);
  if (c.expectedStatus.field !== undefined) expect(r.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  for (const d of r.diagnostics) expect(d.message.length, where).toBeGreaterThan(10);
  if (run) {
    const checked = M.validate(inputOf(c));
    if (r.status === 'invalid-input') expect(checked, where).toEqual({ ok: false, diagnostics: r.diagnostics });
    else expect(checked, where).toEqual({ ok: true, value: inputOf(c) });
  }
  if (r.status === 'invalid-input') expect([r.data, c.expected.length, c.query], where).toEqual([undefined, 0, null]);
  const data = r.data ?? {};
  expect(badNumbers(data), where).toEqual([]);
  canonicalJson(data); // throws on an undefined value or anything else that is not JSON

  for (const e of c.expected.filter((x) => x.atTimeS === undefined)) { check(pick(data, e.output), e, `${where} ${e.output}`); seen.entries++; }

  const atTime = c.expected.filter((e) => e.atTimeS !== undefined), used = new Set<Entry>();
  for (const t of c.query ?? []) {
    const entries = atTime.filter((e) => e.atTimeS === t);
    expect(entries.length, `${where} query ${t} has no expected entry`).toBeGreaterThan(0);
    const q = M.query(run!, t);
    expect(badNumbers(q), where).toEqual([]);
    for (const e of entries) {
      used.add(e);
      if (e.status !== undefined) {
        // the whole query is refused
        expect([e.value, q.status, q.diagnostics.map((d) => d.code), q.data], `${where} t=${t}`).toEqual([undefined, e.status, [e.code], undefined]);
        expect(Object.keys(UNITS)).toContain(e.output);
      } else {
        expect(q.status, `${where} t=${t}`).toBe('valid');
        check(pick(q.data!, e.output), e, `${where} t=${t} ${e.output}`);
      }
      seen.entries++;
    }
  }
  expect(used.size, `${where}: an entry at a time that no query asks for`).toBe(atTime.length);
  seen.cases++;
}

/** The solvable runs of F04-F1 to F04-F29, over which F04-F30's properties are stated. */
const overF1to29 = () => fixtures.filter((f) => { const n = Number(f.id.slice('F04-F'.length)); return n >= 1 && n <= 29; })
  .flatMap(casesOf).filter((c) => !isSize(c)).map(inputOf);
const both = ['uniformPressure', 'uniformWear'] as const;
const slipping = () => overF1to29().filter((p) => p.slip !== undefined);

/** How each named property of F04-F30 is asserted on the model. */
const PROPERTIES: Record<string, () => void> = {
  'capacity proportional to n_p': () => {
    for (const p of overF1to29()) {
      const d = solved(p), one = solved({ ...p, discsDrivingSide: 1, discsDrivenSide: 1 });
      for (const a of both) same(d.capacityNm[a], d.pairs * one.capacityNm[a]);
    }
  },
  'capacity proportional to W': () => {
    for (const p of overF1to29()) for (const a of both) same(solved({ ...p, springForceN: 3 * p.springForceN }).capacityNm[a], 3 * solved(p).capacityNm[a]);
  },
  'capacity independent of speed': () => {
    for (const p of overF1to29()) for (const speedRevPerMin of [0, 3000, 20_000]) expect(solved({ ...p, speedRevPerMin }).capacityNm).toEqual(solved(p).capacityNm);
  },
  'uniform pressure capacity is never below uniform wear': () => {
    for (const p of overF1to29()) { const d = solved(p); expect(d.capacityNm.uniformPressure).toBeGreaterThanOrEqual(d.capacityNm.uniformWear); }
  },
  'heat plus final kinetic energy equals starting kinetic energy': () => {
    const free = slipping().filter((p) => p.slip!.driving === 'free');
    expect(free.length).toBeGreaterThanOrEqual(4);
    for (const p of free) { const d = solved(p); same(value(d.heatJ) + value(d.kineticEnergyAfterJ), value(d.kineticEnergyBeforeJ)); }
  },
  'momentum kept with both rotors free': () => {
    for (const p of slipping().filter((x) => x.slip!.driving === 'free')) {
      const s = p.slip!, run = runOf(p), ts = value(run.result.data!.slipTimeS), before = s.inertiaDrivingKgM2 * s.speedDrivingRadPerS + s.inertiaDrivenKgM2 * s.speedDrivenRadPerS;
      for (const t of [0, ts / 3, ts, 1.5 * ts]) {
        const q = sampled(run, t);
        same(s.inertiaDrivingKgM2 * q.speedDrivingRadPerS + s.inertiaDrivenKgM2 * q.speedDrivenRadPerS, before, `t ${t}`);
      }
    }
  },
  'engine held, load from rest: heat equals the energy given to the load': () => {
    const rest = slipping().filter((p) => p.slip!.driving === 'held' && p.slip!.speedDrivenRadPerS === 0);
    expect(rest.length).toBeGreaterThanOrEqual(2);
    for (const p of rest) {
      const d = solved(p);
      same(value(d.heatJ), value(d.energyToDrivenJ));
      same(2 * value(d.heatJ), value(d.workByEngineJ));
    }
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('is the F04 file of this revision, with unique ids', () => {
    expect([file.topicId, file.ssotRevision]).toEqual(['F04', '0.3']);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 37 }, (_, i) => `F04-F${i}`));
  });
  for (const f of fixtures) it(`${f.id}: ${f.purpose}`, () => {
    casesOf(f).forEach((c) => checkCase(f.id, c));
    for (const n of f.properties ?? []) {
      expect(unknownKeys(n, ['property', 'source'])).toEqual([]);
      expect(Object.keys(PROPERTIES)).toContain(n.property);
      PROPERTIES[n.property]!();
      seen.named++;
    }
    seen.fixtures.add(f.id);
  });
  it('has exercised every fixture, case, expected entry and property', () => {
    const all = fixtures.flatMap(casesOf);
    expect([...seen.fixtures]).toEqual(fixtures.map((f) => f.id));
    expect([seen.fixtures.size, seen.cases, seen.entries]).toEqual([37, all.length, all.reduce((n, c) => n + c.expected.length, 0)]);
    expect(seen.named).toBe(fixtures.reduce((n, f) => n + (f.properties?.length ?? 0), 0));
    console.log(`F04 fixtures ${seen.fixtures.size}/37, cases ${seen.cases} (${all.length - 37} variants), entries ${seen.entries}, properties ${seen.named}`);
  });
});

const P = M.F04_DEFAULT_INPUT;
const at = (patch: Partial<F04Input>): F04Input => ({ ...P, ...patch });
const without = (p: F04Input, ...keys: (keyof F04Input)[]): F04Input => Object.fromEntries(Object.entries(p).filter(([k]) => !keys.includes(k as keyof F04Input))) as unknown as F04Input;
const cone = (halfAngleRad: number, patch: Partial<F04Input> = {}): F04Input => at({ ...patch, clutch: 'cone', discsDrivingSide: 1, discsDrivenSide: 1, halfAngleRad });
const SLIP: F04SlipCase = { inertiaDrivingKgM2: 0.5, speedDrivingRadPerS: 150, inertiaDrivenKgM2: 1.5, speedDrivenRadPerS: 0, driving: 'free', slipTorque: 'capacity' };
const slip = (patch: Partial<F04SlipCase> = {}, input: Partial<F04Input> = {}): F04Input => at({ ...input, slip: { ...SLIP, ...patch } });
/** [inner, outer] radii: the smallest and largest faces, solid, narrow and the preset. */
const RINGS = [[0, 0.002], [0.001, 0.002], [0, 0.12], [0.08, 0.12], [0.11, 0.12], [0.02, 0.5], [0.499999, 0.5]] as const;
const PACKS = [[1, 1], [2, 1], [1, 2], [8, 8], [8, 7]] as const;
const grid = [1, 3200, 1_000_000].flatMap((springForceN) => RINGS.flatMap(([innerRadiusM, outerRadiusM]) => [0, 0.001, 0.3, 1].flatMap((mu) => [
  ...PACKS.map(([discsDrivingSide, discsDrivenSide]) => at({ springForceN, innerRadiusM, outerRadiusM, mu, discsDrivingSide, discsDrivenSide, speedRevPerMin: 2400 })),
  ...[10, 30, 60, 90].map((deg) => cone(deg * DEG, { springForceN, innerRadiusM, outerRadiusM, mu })),
])));
/** The times of the export grid of SSOT 2.8. */
const exportTimes = (ts: number) => (ts === 0 ? [0] : Array.from({ length: 101 }, (_, i) => (i * (1.5 * ts)) / 100));
const SLIPS = [1e-4, 0.5, 100].flatMap((inertiaDrivingKgM2) => [1e-4, 1.5, 100].flatMap((inertiaDrivenKgM2) =>
  [[150, 0], [2000, 1999.999], [120, 30], [100, 100], [0, 0]].flatMap(([speedDrivingRadPerS, speedDrivenRadPerS]) =>
    [1e-3, 120, 1_000_000].flatMap((slipTorqueNm) => (['free', 'held'] as const).map((driving) =>
      slip({ inertiaDrivingKgM2, inertiaDrivenKgM2, speedDrivingRadPerS: speedDrivingRadPerS!, speedDrivenRadPerS: speedDrivenRadPerS!, driving, slipTorque: 'given', slipTorqueNm }))))));

describe('properties (SSOT 5.2)', () => {
  it('has no minus zero and no number that is not finite over the domain', () => {
    for (const p of grid) expect(badNumbers(solved(p))).toEqual([]);
  });
  it('capacity is proportional to mu', () => {
    for (const p of grid.filter((x) => x.mu === 0.3)) for (const a of both) near(solved({ ...p, mu: 0.9 }).capacityNm[a], 3 * solved(p).capacityNm[a], 0, 1e-9, a);
  });
  it('a cone carries the flat pair\'s torque divided by sin(half-angle), and tends to it at 90 degrees', () => {
    const flat = solved(at({ discsDrivingSide: 1, discsDrivenSide: 1 }));
    let before = Infinity;
    for (let deg = 10; deg <= 90; deg += 2.5) {
      const d = solved(cone(deg * DEG)), sin = Math.sin(deg * DEG);
      for (const a of both) same(d.capacityNm[a], flat.capacityNm[a] / sin);
      same(d.coneGain, 1 / sin);
      same(d.normalForcePerPairN, P.springForceN / sin);
      expect([d.pairs, d.forcePerPairN, d.frictionRadiusM]).toEqual([1, P.springForceN, flat.frictionRadiusM]);
      expect([d.halfAngleRad, d.frictionAngleRad]).toEqual([deg * DEG, Math.atan(0.3)]);
      expect(d.capacityNm.uniformWear).toBeLessThan(before);
      before = d.capacityNm.uniformWear;
    }
    expect(before).toBe(flat.capacityNm.uniformWear);
    expect(flat).not.toHaveProperty('halfAngleRad');
    expect(flat).not.toHaveProperty('frictionAngleRad');
  });
  it('holds below the capacity, slips above it, and is on the point of slipping at it', () => {
    for (const p of grid.filter((x) => x.mu > 0)) for (const faceCondition of ['run-in', 'new'] as const) {
      const c = solved({ ...p, faceCondition }).capacityNm[M.leadingAssumption(faceCondition)];
      if (c * 2 > M.F04_LIMITS.demandedTorqueNm.max) continue;
      const state = (demandedTorqueNm: number) => stateValue(solved({ ...p, faceCondition, demandedTorqueNm }).clutchState);
      expect([state(c * (1 - 1e-9)), state(c), state(c * (1 + 1e-9))]).toEqual(['engaged-no-slip', 'on-the-point-of-slipping', 'engaged-slipping']);
    }
  });
  it('gives the other assumption\'s state beside the leading one', () => {
    const between = (faceCondition: 'run-in' | 'new') => {
      const d = solved(at({ demandedTorqueNm: 193, faceCondition })); // between 192 and 194.56 N.m
      return [stateValue(d.clutchState), stateValue(d.clutchStateOtherAssumption)];
    };
    expect(between('run-in')).toEqual(['engaged-slipping', 'engaged-no-slip']);
    expect(between('new')).toEqual(['engaged-no-slip', 'engaged-slipping']);
    expect([M.leadingAssumption('run-in'), M.leadingAssumption('new')]).toEqual(['uniformWear', 'uniformPressure']);
  });
  it('the spring force found for a demand, put back in, gives the demand as capacity', () => {
    for (const p of grid.filter((x) => x.mu > 0 && x.springForceN === 3200)) for (const faceCondition of ['run-in', 'new'] as const) {
      const a = M.leadingAssumption(faceCondition);
      const springForceN = value(solved({ ...p, faceCondition, demandedTorqueNm: 0.5 * solved({ ...p, faceCondition }).capacityNm[a] }).springForceForDemandN![a]);
      if (springForceN < 1) continue;
      same(springForceN, p.springForceN / 2);
      const back = solved({ ...p, faceCondition, springForceN });
      near(back.capacityNm[a], 0.5 * solved({ ...p, faceCondition }).capacityNm[a], 0, 1e-9, 'capacity');
    }
  });
  it('omits what does not apply', () => {
    const bare = solved(without(P, 'demandedTorqueNm'));
    for (const k of ['springForceForDemandN', 'powerAtCapacityW', 'powerTransmittedW', 'halfAngleRad', 'frictionAngleRad', 'slipTorqueNm', 'commonSpeedRadPerS',
      'slipTimeS', 'kineticEnergyBeforeJ', 'kineticEnergyAfterJ', 'heatJ', 'heatFraction', 'workByEngineJ', 'energyToDrivenJ']) expect(bare).not.toHaveProperty(k);
    expect(stateValue(bare.clutchState)).toBe('f04.no-demand');
    expect(solved(at({ speedRevPerMin: 2400 }))).not.toHaveProperty('powerTransmittedW'); // slipping
    expect(solved(without(at({ speedRevPerMin: 2400 }), 'demandedTorqueNm'))).not.toHaveProperty('powerTransmittedW');
    expect(solved(at({ speedRevPerMin: 2400, demandedTorqueNm: 192 })).powerTransmittedW).toBeGreaterThan(0); // on the point of slipping
    expect(solved(slip())).not.toHaveProperty('workByEngineJ');
    expect(solved(slip())).not.toHaveProperty('energyToDrivenJ');
    expect(solved(slip({ driving: 'held' }))).not.toHaveProperty('heatFraction');
  });
  it('a disengaged clutch passes nothing, with or without a demand, and never locks even at a given torque', () => {
    const d = solved(without(at({ engaged: false, speedRevPerMin: 2400 }), 'demandedTorqueNm'));
    expect([d.capacityNm, d.powerAtCapacityW]).toEqual([{ uniformPressure: 0, uniformWear: 0 }, { uniformPressure: 0, uniformWear: 0 }]);
    expect([stateValue(d.clutchState), stateValue(d.clutchStateOtherAssumption)]).toEqual(['disengaged', 'disengaged']);
    for (const driving of ['free', 'held'] as const) {
      const s = solved(slip({ driving, slipTorque: 'given', slipTorqueNm: 90 }, { engaged: false }));
      const keys = ['slipTorqueNm', 'commonSpeedRadPerS', 'slipTimeS', 'kineticEnergyBeforeJ', 'kineticEnergyAfterJ', 'heatJ',
        ...(driving === 'held' ? ['workByEngineJ', 'energyToDrivenJ'] : ['heatFraction'])] as (keyof F04Data)[];
      for (const k of keys) expect(s[k]).toMatchObject({ valueSI: null, status: 'unsupported', code: 'f04.never-locks', reason: 'With no friction torque the two sides would never meet.' });
    }
  });
  it('takes a given slip torque whatever the clutch of the run is, and the leading capacity otherwise', () => {
    expect(value(solved(slip({ slipTorque: 'given', slipTorqueNm: 90 }, { mu: 0 })).slipTorqueNm)).toBe(90);
    same(value(solved(slip({}, { springForceN: 2000 })).slipTorqueNm), 120);
    same(value(solved(slip({}, { springForceN: 2000, faceCondition: 'new' })).slipTorqueNm), 121.6);
  });
  it('a friction too small to give a finite number is no friction', () => {
    const d = solved(slip({ speedDrivingRadPerS: 2000 }, { mu: 5e-324 }));
    expect(d.springForceForDemandN!.uniformWear).toMatchObject({ status: 'unsupported', code: 'f04.no-friction' });
    expect(d.slipTimeS).toMatchObject({ status: 'unsupported', code: 'f04.never-locks' });
    expect(badNumbers(d)).toEqual([]);
  });
  it('the slip conserves energy, never has a negative slip speed, and falls linearly to 0 at t_s', () => {
    for (const p of SLIPS) {
      const s = p.slip!, run = runOf(p), d = solved(p), ts = value(d.slipTimeS), heat = value(d.heatJ), torque = value(d.slipTorqueNm);
      const delta = s.speedDrivingRadPerS - s.speedDrivenRadPerS, held = s.driving === 'held';
      expect(badNumbers(d)).toEqual([]);
      const before = value(d.kineticEnergyBeforeJ), after = value(d.kineticEnergyAfterJ), work = held ? value(d.workByEngineJ) : 0;
      near(before + work, after + heat, 1e-12 * (before + work), 1e-9, 'energy balance');
      if (held) near(value(d.energyToDrivenJ) + heat, work, 0, 1e-9, 'engine work');
      let last = delta;
      for (const t of exportTimes(ts)) {
        const q = sampled(run, t);
        expect(badNumbers(q)).toEqual([]);
        expect(q.slipSpeedRadPerS).toBeGreaterThanOrEqual(0);
        expect(q.slipSpeedRadPerS).toBeLessThanOrEqual(last);
        last = q.slipSpeedRadPerS;
        near(q.slipSpeedRadPerS, t < ts ? delta * (1 - t / ts) : 0, 1e-9 * delta, 0, `slip speed at ${t}`);
        near(q.speedDrivingRadPerS - q.speedDrivenRadPerS, q.slipSpeedRadPerS, 1e-9 * s.speedDrivingRadPerS, 0, `difference at ${t}`);
        expect(q.state).toBe(t < ts ? 'engaged-slipping' : 'engaged-no-slip');
        if (held) {
          expect(q.speedDrivingRadPerS).toBe(s.speedDrivingRadPerS);
          near(q.workByEngineSoFarJ!, torque * s.speedDrivingRadPerS * Math.min(t, ts), 0, 1e-9, 'work so far');
          near(q.energyToDrivenSoFarJ! + q.heatSoFarJ, q.workByEngineSoFarJ!, 1e-12 * work, 1e-9, `work so far at ${t}`);
          expect(q).not.toHaveProperty('kineticEnergySoFarJ');
        } else {
          near(q.kineticEnergySoFarJ! + q.heatSoFarJ, before, 1e-12 * before, 1e-9, `energy still moving at ${t}`);
          expect(q).not.toHaveProperty('workByEngineSoFarJ');
          expect(q).not.toHaveProperty('energyToDrivenSoFarJ');
        }
        near(q.heatSoFarJ, t < ts ? heat * (1 - (1 - t / ts) ** 2) : heat, 1e-9 * heat, 0, `heat at ${t}`);
      }
      const end = sampled(run, ts);
      expect([end.speedDrivingRadPerS, end.speedDrivenRadPerS, end.slipSpeedRadPerS, end.heatSoFarJ]).toEqual([value(d.commonSpeedRadPerS), value(d.commonSpeedRadPerS), 0, heat]);
      if (delta === 0) expect([ts, value(d.commonSpeedRadPerS), heat]).toEqual([0, s.speedDrivingRadPerS, 0]);
    }
  });
  it('the running energies are those of the fixtures: at the start, at a time on the way and at the meeting point', () => {
    const of = (id: string) => fixtures.find((f) => f.id === `F04-${id}`)!;
    const want = (id: string, output: string, atTimeS?: number) => of(id).expected.find((e) => e.output === output && e.atTimeS === atTimeS)!.value as number;
    const at = (id: string, t: number) => sampled(runOf(inputOf(of(id))), t);
    const before = want('F12', 'kineticEnergyBeforeJ');
    near(at('F12', 0).kineticEnergySoFarJ!, before, 0, 1e-9, 'moving at the start');
    near(at('F12', 0.1).kineticEnergySoFarJ!, before - want('F12', 'heatSoFarJ', 0.1), 0, 1e-9, 'moving at 0.1 s');
    near(at('F12', want('F12', 'slipTimeS')).kineticEnergySoFarJ!, want('F12', 'kineticEnergyAfterJ'), 0, 1e-9, 'moving at the meeting point');
    expect(at('F17', 0).energyToDrivenSoFarJ).toBe(0);
    near(at('F17', 1).energyToDrivenSoFarJ!, want('F17', 'workByEngineSoFarJ', 1) - want('F17', 'heatSoFarJ', 1), 0, 1e-9, 'load at 1 s');
    near(at('F17', want('F17', 'slipTimeS')).energyToDrivenSoFarJ!, want('F17', 'energyToDrivenJ'), 0, 1e-9, 'load at the meeting point');
  });

  it('a single pair of F04 carries F03\'s torque for the same ring and load', () => {
    for (const p of grid.filter((x) => x.clutch === 'plate' && x.discsDrivingSide === 1 && x.discsDrivenSide === 1)) {
      const r = solveRubbingFace({ loadN: p.springForceN, innerRadiusM: p.innerRadiusM, outerRadiusM: p.outerRadiusM, mu: p.mu, speedRevPerMin: 0, face: 'flat', collars: 1 });
      if (r.status !== 'valid') throw new Error(r.status);
      expect(solved(p).capacityNm).toEqual(r.data.frictionTorqueNm);
    }
  });
  it('the sized clutch carries its target with the inner-edge pressure at the limit', () => {
    let solvedToo = 0;
    for (const targetTorqueNm of [1, 120, 1_000_000]) for (const pairs of [1, 2, 15]) for (const mu of [1e-3, 0.3, 1])
      for (const pressureLimitPa of [1000, 1.2e5, 1e8]) for (const radiusRatio of [1.05, 1.5, 3]) {
        const d = sized({ targetTorqueNm, pairs, mu, pressureLimitPa, radiusRatio });
        expect(badNumbers(d)).toEqual([]);
        near(d.capacityNm, targetTorqueNm, 0, 1e-9, 'capacity');
        near(d.outerRadiusM / d.innerRadiusM, radiusRatio, 0, 1e-12, 'ratio');
        near(d.springForceN / (2 * Math.PI * d.innerRadiusM * (d.outerRadiusM - d.innerRadiusM)), pressureLimitPa, 0, 1e-9, 'pressure');
        // where the sized ring is inside the model's ranges, solve agrees
        if (d.outerRadiusM < 0.002 || d.outerRadiusM > 0.5 || d.springForceN < 1 || d.springForceN > 1e6) continue;
        const s = solved(at({ springForceN: d.springForceN, mu, innerRadiusM: d.innerRadiusM, outerRadiusM: d.outerRadiusM, discsDrivingSide: Math.ceil((pairs + 1) / 2), discsDrivenSide: Math.floor((pairs + 1) / 2) }));
        expect(s.pairs).toBe(pairs);
        near(s.capacityNm.uniformWear, targetTorqueNm, 0, 1e-9, 'solve');
        near(value(s.innerEdgePressurePa.uniformWear), pressureLimitPa, 0, 1e-9, 'solve pressure');
        solvedToo++;
      }
    expect(solvedToo).toBeGreaterThan(20);
  });
  it('gives the cone end radii from the mean radius and the face width (P005, the radii of F04-F11)', () => {
    const want = fixtures[11]!.inputs as unknown as F04Input, r = M.coneRadii(0.1, 0.05, 12.5 * DEG);
    if (r.status !== 'valid') throw new Error(r.status);
    near(r.data.innerRadiusM, want.innerRadiusM, 1e-12, 1e-9, 'inner');
    near(r.data.outerRadiusM, want.outerRadiusM, 1e-12, 1e-9, 'outer');
    const code = (...a: Parameters<typeof M.coneRadii>) => { const x = M.coneRadii(...a); return [x.status, ...x.diagnostics.map((d) => d.code), ...x.diagnostics.flatMap((d) => d.fields)]; };
    expect(code(NaN, 0.05, 1)).toEqual(['invalid-input', 'f04.not-valid', 'meanRadiusM']);
    expect(code(0.1, 0.05, 5 * DEG)).toEqual(['invalid-input', 'f04.out-of-range', 'halfAngleRad']);
    expect(code(0.1, 0, 1)).toEqual(['invalid-input', 'f04.out-of-range', 'faceWidthM']);
    expect(code(0.01, 0.05, Math.PI / 2)).toEqual(['invalid-input', 'f04.out-of-range', 'meanRadiusM']);
    expect(code(0.49, 0.05, Math.PI / 2)).toEqual(['invalid-input', 'f04.out-of-range', 'meanRadiusM']);
  });
  it('the same input gives the same answer, the input is not changed, and solve is the model\'s entry', () => {
    const p = Object.freeze(slip({ driving: 'held' }, { speedRevPerMin: 100 }));
    expect(M.solve(snapshot(p))).toEqual(M.solve(snapshot(p)));
    expect(M.solve(snapshot(p))).toEqual(M.solveClutch(p));
    expect([M.model.kind, M.model.solve, M.model.query, M.model.validate]).toEqual(['swept', M.solve, M.query, M.validate]);
    expect([M.MODEL_ID, M.MODEL_VERSION, M.CONVENTION_ID]).toEqual(['f04-friction-clutch', '0.1.0', 'F-axial-v1']);
  });
});

describe('input rules and refusals that the fixtures do not cover', () => {
  const refusal = (raw: unknown) => { const r = M.validate(raw); if (r.ok) throw new Error('accepted'); expect(r.diagnostics).toHaveLength(1); return [r.diagnostics[0]!.code, ...r.diagnostics[0]!.fields]; };
  const message = (raw: unknown) => { const r = M.validate(raw); return r.ok ? '' : r.diagnostics[0]!.message; };
  it('accepts both ends of every range and refuses the next step out', () => {
    /** A base on which the key can be set to each end of its range with the cross-field rules met. */
    const base: Record<string, F04Input> = {
      discsDrivingSide: at({ discsDrivenSide: 1 }), discsDrivenSide: at({ discsDrivingSide: 1 }), outerRadiusM: at({ innerRadiusM: 0 }), halfAngleRad: cone(1),
    };
    const partner: Record<string, string> = { discsDrivingSide: 'discsDrivenSide', discsDrivenSide: 'discsDrivingSide' };
    for (const [key, limit] of Object.entries(M.F04_LIMITS) as [string, { min: number; max?: number }][]) {
      for (const [end, step] of [[limit.min, -1], [limit.max, 1]] as const) {
        if (end === undefined) continue;
        const count = key in partner, more = count ? { [partner[key]!]: end } : {};
        expect(M.validate({ ...(base[key] ?? P), ...more, [key]: end }).ok, `${key} ${end}`).toBe(true);
        const beyond = count ? end + step : end + step * 1e-6 * Math.max(end, 1e-3);
        const code = key === 'springForceN' && beyond <= 0 ? 'f04.force-not-positive' : key === 'mu' && beyond < 0 ? 'f04.mu-negative' : 'f04.out-of-range';
        expect(refusal({ ...(base[key] ?? P), [key]: beyond }), `${key} ${beyond}`).toEqual([code, key]);
      }
    }
    const slipBase = slip({ speedDrivenRadPerS: 0, slipTorque: 'given', slipTorqueNm: 90 });
    for (const [key, limit] of Object.entries(M.F04_SLIP_LIMITS)) {
      const set = (x: number) => ({ ...slipBase, slip: { ...slipBase.slip!, ...(key === 'speedDrivenRadPerS' ? { speedDrivingRadPerS: 2000 } : {}), [key]: x } });
      const low = key === 'slipTorqueNm' ? Number.MIN_VALUE : limit.min;
      for (const [end, beyond] of [[low, key === 'slipTorqueNm' ? 0 : limit.min - 1e-6], [limit.max, limit.max * (1 + 1e-6)]] as const) {
        expect(M.validate(set(end)).ok, `${key} ${end}`).toBe(true);
        expect(refusal(set(beyond)), `${key} ${beyond}`).toEqual(['f04.out-of-range', `slip.${key}`]);
      }
    }
  });
  it('returns one code, in the order the model states', () => {
    expect(refusal(at({ springForceN: -1, mu: NaN }))).toEqual(['f04.not-valid', 'mu']);
    expect(refusal(at({ springForceN: 0, mu: -1 }))).toEqual(['f04.force-not-positive', 'springForceN']);
    expect(refusal(at({ mu: -1, outerRadiusM: 9 }))).toEqual(['f04.mu-negative', 'mu']);
    expect(refusal(at({ outerRadiusM: 0.001 }))).toEqual(['f04.out-of-range', 'outerRadiusM']);
    expect(refusal(at({ innerRadiusM: 0.12, discsDrivingSide: 3 }))).toEqual(['f04.zero-width', 'innerRadiusM', 'outerRadiusM']);
    expect(refusal(at({ innerRadiusM: 7 }))).toEqual(['f04.radii-reversed', 'innerRadiusM', 'outerRadiusM']);
    expect(refusal(slip({ speedDrivenRadPerS: 151 }, { discsDrivenSide: 4 }))).toEqual(['f04.pack-not-alternating', 'discsDrivingSide', 'discsDrivenSide']);
    expect(refusal(slip({ speedDrivenRadPerS: 151 }))).toEqual(['f04.driven-faster', 'slip.speedDrivenRadPerS', 'slip.speedDrivingRadPerS']);
    expect(M.validate(slip({ speedDrivenRadPerS: 150 })).ok).toBe(true);
  });
  it('refuses wrong types, wrong choices, wrong modes, unknown keys and things that are not records', () => {
    expect(refusal({ ...P, springForceN: '3200' })).toEqual(['f04.not-valid', 'springForceN']);
    expect(refusal({ ...P, clutch: 'disc' })).toEqual(['f04.not-valid', 'clutch']);
    expect(refusal({ ...P, faceCondition: 'old' })).toEqual(['f04.not-valid', 'faceCondition']);
    expect(refusal({ ...P, engaged: 1 })).toEqual(['f04.not-valid', 'engaged']);
    expect(refusal(without(P, 'engaged'))).toEqual(['f04.not-valid', 'engaged']);
    expect(refusal(without(P, 'innerRadiusM'))).toEqual(['f04.not-valid', 'innerRadiusM']);
    expect(refusal({ ...P, demandedTorqueNm: undefined })).toEqual(['f04.not-valid', 'demandedTorqueNm']);
    expect(refusal({ ...P, speedRevPerMin: Infinity })).toEqual(['f04.not-valid', 'speedRevPerMin']);
    expect(refusal({ ...cone(1), discsDrivenSide: 2 })).toEqual(['f04.not-valid', 'discsDrivenSide']);
    expect(refusal({ ...cone(1), halfAngleRad: NaN })).toEqual(['f04.not-valid', 'halfAngleRad']);
    for (const raw of [null, undefined, 3, 'x', []]) expect(refusal(raw)).toEqual(['f04.not-valid', 'parametersSI']);
  });
  it('checks the slip case key by key', () => {
    const bad = (s: unknown) => refusal({ ...P, slip: s });
    for (const s of [null, undefined, 3, []]) expect(bad(s)).toEqual(['f04.not-valid', 'slip']);
    expect(bad({ ...SLIP, driving: 'pushed' })).toEqual(['f04.not-valid', 'slip.driving']);
    expect(bad({ ...SLIP, slipTorque: 90 })).toEqual(['f04.not-valid', 'slip.slipTorque']);
    expect(bad({ ...SLIP, slipTorque: 'given' })).toEqual(['f04.not-valid', 'slip.slipTorqueNm']);
    expect(bad({ ...SLIP, slipTorqueNm: 90 })).toEqual(['f04.not-valid', 'slip.slipTorqueNm']);
    expect(bad({ ...SLIP, inertiaDrivenKgM2: NaN })).toEqual(['f04.not-valid', 'slip.inertiaDrivenKgM2']);
    expect(bad({ ...SLIP, extra: 1 })).toEqual(['f04.not-valid', 'slip.extra']);
  });
  it('says what SSOT 2.6 says', () => {
    expect(message(at({ springForceN: NaN }))).toBe('Enter a number for spring force.');
    expect(message(cone(NaN))).toBe('Enter a number for half-angle.');
    expect(message({ ...P, extra: 1 })).toBe('This file has a value the lab cannot use: extra.');
    expect(message(at({ halfAngleRad: 1 }))).toBe('This file has a value the lab cannot use: halfAngleRad.');
    expect(message({ ...cone(1), discsDrivingSide: 2 })).toBe('This file has a value the lab cannot use: discsDrivingSide.');
    expect(message(at({ speedRevPerMin: -1 }))).toBe('Choose a shaft speed from 0 to 20000 rev/min.');
    expect(message(at({ innerRadiusM: 0.12 }))).toBe('The ring has no width. Make the inner radius smaller than the outer radius.');
    expect(message(at({ innerRadiusM: 0.13 }))).toBe('The inner radius is larger than the outer radius.');
    expect(message(at({ discsDrivingSide: 3 }))).toBe('The discs of the two shafts must take turns along the pack.');
    expect(message(slip({ speedDrivenRadPerS: 151 }))).toBe('Here the engine side must turn at least as fast as the gearbox side.');
    expect(message(at({ springForceN: 0 }))).toBe('The spring force must be more than zero.');
    expect(message(at({ mu: -0.1 }))).toBe('A coefficient of friction cannot be negative.');
    expect(solved(at({ mu: 0 })).springForceForDemandN!.uniformWear).toMatchObject({ reason: 'With no friction the clutch can carry no torque, however hard the spring.' });
  });
  it('keeps no minus zero from the input', () => {
    const p = slip({ speedDrivingRadPerS: -0, speedDrivenRadPerS: -0 }, { innerRadiusM: -0, mu: -0, speedRevPerMin: -0, demandedTorqueNm: -0 });
    const r = M.validate(p);
    expect(r.ok && badNumbers(r.value)).toEqual([]);
    expect(badNumbers(solved(p))).toEqual([]);
  });
  it('solves the snapshot that a run records', async () => {
    const run = await clutchRun.run(P);
    expect(run.input.solverConfig).toEqual({ modelF03: '0.1.0' });
    expect(M.solve(run.input)).toEqual(run.result);
  });
  it('refuses a snapshot of another model, version, convention or solver setting', () => {
    const good = snapshot(P);
    for (const other of [{ ...good, topicId: 'F03' }, { ...good, modelId: 'x' }, { ...good, modelVersion: '0.2.0' }, { ...good, schemaVersion: 2 }, { ...good, conventionId: 'F-xy-ccw-v1' }, { ...good, solverConfig: {} }, { ...good, solverConfig: { modelF03: '0.2.0' } }, { ...good, solverConfig: { modelF03: '0.1.0', method: 'x' } }, { ...good, solverConfig: { method: 'x' } }, { ...good, extra: 1 }]) {
      const r = M.solve(other as Snapshot<F04Input>);
      expect([r.status, r.diagnostics.map((d) => d.code), r.data]).toEqual(['unsupported', ['f04.unsupported-snapshot'], undefined]);
    }
  });
  it('query keeps to the view, and refuses a time that is not a number, a run that never locks and a run that failed', () => {
    const run = runOf(slip({}, { springForceN: 2000 })), ts = value(run.result.data!.slipTimeS);
    for (const t of [NaN, Infinity, -Infinity]) expect(M.query(run, t)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'f04.not-valid' }] });
    for (const t of [-1e-12, 1.5 * ts + 1e-9]) expect(M.query(run, t)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f04.time-out-of-range', message: 'That time is not in this run.' }] });
    expect(M.query(run, 1.5 * ts * (1 + Number.EPSILON)).status).toBe('valid');
    expect(badNumbers(sampled(run, -0))).toEqual([]);
    const equal = runOf(slip({ speedDrivenRadPerS: 150 }));
    expect(sampled(equal, 0).state).toBe('engaged-no-slip');
    expect(M.query(equal, 1e-9).status).toBe('unsupported');
    const never = runOf(slip({}, { mu: 0 }));
    expect(never.result.status).toBe('valid');
    expect(M.query(never, 0)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f04.never-locks' }] });
    const failed = runOf(at({ springForceN: 0 }));
    expect(M.query(failed, 0)).toEqual({ status: 'invalid-input', diagnostics: failed.result.diagnostics });
  });
  it('size refuses bad, missing, unknown and out-of-range input, and takes both ends of every range', () => {
    const S: F04SizeInput = { targetTorqueNm: 120, pairs: 2, mu: 0.3, pressureLimitPa: 1e5, radiusRatio: 1.5 };
    const code = (raw: unknown) => { const r = M.size(raw); return [r.status, ...r.diagnostics.map((d) => d.code), ...r.diagnostics.flatMap((d) => d.fields), r.data]; };
    const bad = (c: string, ...fields: string[]) => ['invalid-input', c, ...fields, undefined];
    expect(code(null)).toEqual(bad('f04.not-valid', 'parametersSI'));
    expect(code({ ...S, pairs: 1.5 })).toEqual(bad('f04.not-valid', 'pairs'));
    expect(code({ ...S, mu: NaN })).toEqual(bad('f04.not-valid', 'mu'));
    expect(code({ ...S, extra: 1 })).toEqual(bad('f04.not-valid', 'extra'));
    expect(code({ targetTorqueNm: 120, pairs: 2, mu: 0.3, pressureLimitPa: 1e5 })).toEqual(bad('f04.not-valid', 'radiusRatio'));
    expect(code({ ...S, mu: -0.1 })).toEqual(bad('f04.mu-negative', 'mu'));
    expect(code({ ...S, mu: 0 })).toEqual(bad('f04.out-of-range', 'mu'));
    for (const [key, limit] of Object.entries(M.F04_SIZE_LIMITS)) {
      const low = key === 'mu' ? Number.MIN_VALUE * 1e20 : limit.min;
      expect(M.size({ ...S, [key]: low }).status, `${key} ${low}`).toBe('valid');
      expect(M.size({ ...S, [key]: limit.max }).status, `${key} ${limit.max}`).toBe('valid');
      expect(code({ ...S, [key]: limit.max + (key === 'pairs' ? 1 : limit.max * 1e-6) })).toEqual(bad('f04.out-of-range', key));
      if (key !== 'mu') expect(code({ ...S, [key]: limit.min - (key === 'pairs' ? 1 : limit.min * 1e-6) })).toEqual(bad('f04.out-of-range', key));
    }
  });
});
