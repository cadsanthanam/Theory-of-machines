// F03 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Run, Snapshot } from '../../../src/shared/scientific-run';
import * as M from '../model';
import type { F03Data, F03Input, F03PairData, Quantity } from '../model';

interface Entry { output: string; value?: number | string | null; unit?: string | null; atol?: number; rtol?: number; source: string; status?: string; code?: string; atRadiusM?: number }
interface Case {
  label: string; inputs: Record<string, unknown>; query: number[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
}
interface Named { property: string; value?: number; unit?: string; atol?: number; rtol?: number; source: string }
interface Fixture extends Case { id: string; purpose: string; variants?: Case[]; properties?: Named[] }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { topicId: string; ssotRevision: string; fixtures: Fixture[] };
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'properties'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'code', 'atRadiusM'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];
const DEG = Math.PI / 180;

/** Every output a fixture may name (the part before the dot), with its unit. */
const UNITS: Record<string, string | null> = {
  faceState: null, angularSpeedRadPerS: 'rad/s', faceAreaM2: 'm2', faceWidthM: 'm', frictionRadiusM: 'm', effectiveRadiusM: 'm',
  normalForceN: 'N', oneCollarLoadN: 'N', collarsNeeded: '1', collarsNeededQuotient: '1', torqueRatio: '1', frictionTorqueNm: 'N.m', powerLostW: 'W',
  pressurePa: 'Pa', innerEdgePressurePa: 'Pa', outerEdgePressurePa: 'Pa', pressureTimesRadiusNPerM: 'N/m', loadPerRadiusNPerM: 'N/m', torquePerRadiusN: 'N.m/m',
};

const inputOf = (c: { inputs: Record<string, unknown> }) => Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F03Input;
const snapshot = (parametersSI: F03Input): Snapshot<F03Input> =>
  ({ topicId: 'F03', modelId: 'f03-rubbing-face', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-axial-v1', parametersSI, solverConfig: {} });
const runOf = (p: F03Input): Run<F03Input, F03Data> => ({ runId: 'test', input: snapshot(p), result: M.solve(snapshot(p)) });
const solved = (p: F03Input): F03Data => {
  const r = M.solve(snapshot(p));
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const sampled = (run: Run<F03Input, F03Data>, rSI: number) => {
  const r = M.query(run, rSI);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const value = (q: Quantity | number | undefined): number => {
  if (typeof q === 'number') return q;
  if (!q || q.status !== 'valid') throw new Error(`not a valid number: ${JSON.stringify(q)}`);
  return q.valueSI;
};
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
  if (e.status !== undefined) {
    expect([e.value ?? null, e.unit ?? null], `${what}: an entry with a status has no number`).toEqual([null, null]);
    expect(got, what).toMatchObject({ valueSI: null, status: e.status, code: e.code });
    expect((got as { reason: string }).reason.length, what).toBeGreaterThan(10);
    return;
  }
  expect(e.unit ?? null, `${what} unit`).toBe(UNITS[e.output.split('.')[0]!]);
  if (typeof e.value === 'number') {
    expect(e.atol !== undefined && e.rtol !== undefined, `${what} has no tolerance`).toBe(true);
    if (got !== null && typeof got === 'object') expect((got as Quantity).unitSI, what).toBe(e.unit);
    const number = value(got as Quantity | number | undefined);
    expect(Object.is(number, -0), `${what} is minus zero`).toBe(false);
    near(number, e.value, e.atol!, e.rtol!, what);
  } else {
    expect(typeof e.value, `${what} has no value`).toBe('string');
    expect(got, what).toBe(e.value);
  }
}

const seen = { fixtures: new Set<string>(), cases: 0, entries: 0, named: 0 };

/** F03-F33: the arguments of `onePair`, the entry F04 consumes. */
const isPair = (c: Case) => !('speedRevPerMin' in c.inputs) && !('collars' in c.inputs);
function pairOf(c: Case): F03PairData {
  const { loadN, innerRadiusM, outerRadiusM, mu, face, halfAngleRad } = inputOf(c);
  const r = M.onePair(loadN, innerRadiusM, outerRadiusM, mu, face, halfAngleRad);
  if (r.status !== 'valid') throw new Error(`${c.label}: ${r.status}`);
  return r.data;
}

function checkCase(id: string, c: Case): void {
  const where = `${id} "${c.label}"`;
  expect(unknownKeys(c, FIXTURE_KEYS), where).toEqual([]);
  for (const e of c.expected) expect(unknownKeys(e, ENTRY_KEYS), where).toEqual([]);
  expect(unknownKeys(c.expectedStatus, ['status', 'code', 'source', 'field']), where).toEqual([]);
  const codes = c.expectedStatus.code === null ? [] : [c.expectedStatus.code];

  if (isPair(c)) {
    expect(id).toBe('F03-F33');
    expect([c.query, c.expectedStatus.status, codes], where).toEqual([null, 'valid', []]);
    const data = pairOf(c);
    expect(badNumbers(data), where).toEqual([]);
    for (const e of c.expected) { expect(e.atRadiusM).toBeUndefined(); check(pick(data, e.output), e, `${where} ${e.output}`); seen.entries++; }
    seen.cases++;
    return;
  }

  const input = inputOf(c), run = runOf(input), r = run.result;
  if (c.expectedStatus.code === 'f03.radius-outside-face') {
    // The expected status is the query's: the case itself solves.
    expect(r.status, where).toBe('valid');
    expect([c.query?.length, c.expected.length], where).toEqual([1, 0]);
    const q = M.query(run, c.query![0]!);
    expect([q.status, q.diagnostics.map((d) => d.code), q.data], where).toEqual([c.expectedStatus.status, codes, undefined]);
    seen.cases++;
    return;
  }
  expect(r.status, where).toBe(c.expectedStatus.status);
  expect(r.diagnostics.map((d) => d.code), where).toEqual(codes);
  if (c.expectedStatus.field !== undefined) expect(r.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  for (const d of r.diagnostics) expect(d.message.length, where).toBeGreaterThan(10);
  const checked = M.validate(input);
  if (r.status === 'invalid-input') {
    expect(checked, where).toEqual({ ok: false, diagnostics: r.diagnostics });
    expect([r.data, c.expected.length, c.query], where).toEqual([undefined, 0, null]);
  } else expect(checked, where).toEqual({ ok: true, value: input });
  const data = r.data ?? {};
  expect(badNumbers(data), where).toEqual([]);

  for (const e of c.expected.filter((x) => x.atRadiusM === undefined)) { check(pick(data, e.output), e, `${where} ${e.output}`); seen.entries++; }

  const atRadius = c.expected.filter((e) => e.atRadiusM !== undefined), used = new Set<Entry>();
  for (const radius of c.query ?? []) {
    const entries = atRadius.filter((e) => e.atRadiusM === radius);
    expect(entries.length, `${where} query ${radius} has no expected entry`).toBeGreaterThan(0);
    const sample = sampled(run, radius);
    expect(badNumbers(sample), where).toEqual([]);
    for (const e of entries) { used.add(e); check(pick(sample, e.output), e, `${where} r=${radius} ${e.output}`); seen.entries++; }
  }
  expect(used.size, `${where}: an entry at a radius that no query asks for`).toBe(atRadius.length);
  seen.cases++;
}

const ratio = (p: F03Input) => value(solved(p).torqueRatio);
const ringAt = (k: number, patch: Partial<F03Input> = {}): F03Input => ({ ...M.F03_DEFAULT_INPUT, ...patch, innerRadiusM: k * (patch.outerRadiusM ?? M.F03_DEFAULT_INPUT.outerRadiusM) });

/** How each named property is found from the model. A property with a value returns it; a rule asserts itself and returns null. */
const PROPERTIES: Record<string, (f: Fixture) => number | null> = {
  'the ratio falls strictly at every step': (f) => {
    const all = casesOf(f).map((c) => ratio(inputOf(c)));
    expect(all).toHaveLength(12);
    all.slice(1).forEach((x, i) => expect(x).toBeLessThan(all[i]!));
    return null;
  },
  'load inside 10 mm radius, N': (f) => {
    const run = runOf(inputOf(f));
    // Under uniform wear the load per unit radius is the same at every radius, so the load inside r is that times r.
    const perRadius = sampled(run, 0.01).loadPerRadiusNPerM.uniformWear;
    for (const r of [0, 0.002, 0.005]) expect(sampled(run, r).loadPerRadiusNPerM.uniformWear).toBe(perRadius);
    return perRadius * 0.01;
  },
  'every output at 90 degrees equals the flat face (difference 0)': (f) => {
    const cone = inputOf(f);
    expect([cone.face, cone.halfAngleRad]).toEqual(['conical', Math.PI / 2]);
    const flat = { ...cone, face: 'flat' as const };
    delete (flat as { halfAngleRad?: number }).halfAngleRad;
    expect(solved(cone)).toEqual(solved(flat));
    return null;
  },
  'smallest ratio, r_i/r_o from 0 to 0.999': (f) => {
    let least = Infinity;
    for (let j = 0; j <= 999; j++) least = Math.min(least, ratio(ringAt(j / 1000, inputOf(f))));
    return least;
  },
  'ratio of a solid face': (f) => ratio(ringAt(0, inputOf(f))),
  'closed form of the ratio at k = 0.5': (f) => ratio(ringAt(0.5, inputOf(f))),
  'two pairs of the flat case give F04\'s capacities 192 and 194.56 N.m; of the solid case 115.2 and 153.6': (f) => {
    const [flat, solid] = casesOf(f).map((c) => pairOf(c).frictionTorqueNm);
    same(2 * flat!.uniformWear, 192);
    same(2 * flat!.uniformPressure, 194.56);
    same(2 * solid!.uniformWear, 115.2);
    same(2 * solid!.uniformPressure, 153.6);
    return null;
  },
};

function checkNamed(f: Fixture, n: Named): void {
  expect(unknownKeys(n, ['property', 'value', 'unit', 'atol', 'rtol', 'source'])).toEqual([]);
  expect(Object.keys(PROPERTIES)).toContain(n.property);
  const got = PROPERTIES[n.property]!(f);
  if (n.value === undefined) expect(got, n.property).toBeNull();
  else {
    expect(n.atol !== undefined && n.rtol !== undefined && got !== null, n.property).toBe(true);
    near(got!, n.value, n.atol!, n.rtol!, n.property);
  }
  seen.named++;
}

describe('every fixture of draft/fixtures.json', () => {
  it('is the F03 file of this revision, with unique ids', () => {
    expect([file.topicId, file.ssotRevision]).toEqual(['F03', '0.3']);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 34 }, (_, i) => `F03-F${i}`));
  });
  for (const f of fixtures) it(`${f.id}: ${f.purpose}`, () => {
    casesOf(f).forEach((c) => checkCase(f.id, c));
    for (const n of f.properties ?? []) checkNamed(f, n);
    seen.fixtures.add(f.id);
  });
  it('has exercised every fixture, case, expected entry and property', () => {
    const all = fixtures.flatMap(casesOf);
    expect([...seen.fixtures]).toEqual(fixtures.map((f) => f.id));
    expect([seen.fixtures.size, seen.cases, seen.entries]).toEqual([34, all.length, all.reduce((n, c) => n + c.expected.length, 0)]);
    expect(seen.named).toBe(fixtures.reduce((n, f) => n + (f.properties?.length ?? 0), 0));
    console.log(`F03 fixtures ${seen.fixtures.size}/34, cases ${seen.cases} (${all.length - 34} variants), entries ${seen.entries}, properties ${seen.named}`);
  });
});

const P = M.F03_DEFAULT_INPUT;
const at = (patch: Partial<F03Input>): F03Input => ({ ...P, ...patch });
const cone = (halfAngleRad: number, patch: Partial<F03Input> = {}): F03Input => at({ ...patch, face: 'conical', halfAngleRad });
const LOADS = [1, 12000, 1_000_000];
/** [inner, outer] radii: the smallest and largest faces, solid, narrow and the preset. */
const RINGS = [[0, 0.002], [0.001, 0.002], [0, 0.06], [0.03, 0.06], [0.055, 0.06], [0.02, 0.5], [0.499999, 0.5]] as const;
const MUS = [0, 0.001, 0.05, 0.3, 1];
const FACES: Partial<F03Input>[] = [{ face: 'flat' }, { face: 'conical', halfAngleRad: 10 * DEG }, { face: 'conical', halfAngleRad: 60 * DEG }, { face: 'conical', halfAngleRad: Math.PI / 2 }, { collars: 2 }, { collars: 20 }];
const grid = LOADS.flatMap((loadN) => RINGS.flatMap(([innerRadiusM, outerRadiusM]) => MUS.flatMap((mu) => FACES.map((face) => at({ loadN, innerRadiusM, outerRadiusM, mu, ...face })))));
/** The radii of the export grid of SSOT 2.8. */
const exportRadii = (p: F03Input) => Array.from({ length: 101 }, (_, i) => p.innerRadiusM + (i * (p.outerRadiusM - p.innerRadiusM)) / 100);
/** Simpson's rule, exact for the load (linear) and the torque (quadratic) per unit radius of this model. */
const integral = (f: (r: number) => number, a: number, b: number) => ((b - a) / 6) * (f(a) + 4 * f((a + b) / 2) + f(b));

describe('properties (SSOT 5.2)', () => {
  it('has no minus zero and no number that is not finite, in the run or at any export radius', () => {
    for (const p of grid) {
      const run = runOf(p);
      expect(badNumbers(solved(p))).toEqual([]);
      for (const r of exportRadii(p)) expect(badNumbers(sampled(run, r))).toEqual([]);
    }
  });
  it('the pressure carries the load, and its friction the torque, under both assumptions', () => {
    for (const p of grid) {
      const run = runOf(p), d = solved(p), sin = p.face === 'conical' ? Math.sin(p.halfAngleRad!) : 1;
      for (const a of ['uniformPressure', 'uniformWear'] as const) {
        near(integral((r) => sampled(run, r).loadPerRadiusNPerM[a], p.innerRadiusM, p.outerRadiusM), p.loadN, 0, 1e-9, `load ${a}`);
        near(integral((r) => sampled(run, r).torquePerRadiusN[a], p.innerRadiusM, p.outerRadiusM), d.frictionTorqueNm[a], 0, 1e-9, `torque ${a}`);
      }
      for (const r of exportRadii(p).filter((x) => x > 0)) {
        const q = sampled(run, r);
        // the load per unit radius is the pressure on each collar round the ring, times the collars
        for (const a of ['uniformPressure', 'uniformWear'] as const) {
          near(p.collars * value(q.pressurePa[a]) * 2 * Math.PI * q.radiusM, q.loadPerRadiusNPerM[a], 0, 1e-9, a);
          near(q.torquePerRadiusN[a], (p.mu * q.loadPerRadiusNPerM[a] * q.radiusM) / sin, 0, 1e-9, a);
        }
      }
    }
  });
  it('uniform pressure never gives less torque than uniform wear, and the ratio is that of the two torques', () => {
    for (const p of grid) {
      const d = solved(p), { uniformPressure: up, uniformWear: uw } = d.frictionTorqueNm;
      expect(up).toBeGreaterThanOrEqual(uw * (1 - 1e-12));
      if (p.mu === 0) {
        expect([up, uw, d.powerLostW.uniformPressure, d.powerLostW.uniformWear]).toEqual([0, 0, 0, 0]);
        for (const q of [d.torqueRatio, d.percentMore]) expect(q).toMatchObject({ valueSI: null, status: 'unsupported', code: 'f03.no-friction' });
        continue;
      }
      expect(value(d.torqueRatio)).toBeGreaterThanOrEqual(1);
      expect(value(d.torqueRatio)).toBeLessThanOrEqual(4 / 3 + 1e-15);
      near(value(d.torqueRatio), up / uw, 0, 1e-12, 'ratio');
      near(value(d.percentMore), 100 * (up / uw - 1), 1e-10, 1e-9, 'percent');
      expect(value(d.percentMore)).toBeGreaterThan(0);
    }
  });
  it('the ratio depends on r_i / r_o only', () => {
    for (const k of [0, 0.1, 0.5, 0.9, 0.999]) {
      const want = (4 * (1 + k + k * k)) / (3 * (1 + k) ** 2);
      for (const outerRadiusM of [0.002, 0.06, 0.5]) for (const patch of [{}, { loadN: 1 }, { mu: 1 }, { speedRevPerMin: 10_000 }, { face: 'conical' as const, halfAngleRad: 30 * DEG }])
        near(ratio(ringAt(k, { ...patch, outerRadiusM })), want, 0, 1e-12, `k ${k}`);
    }
  });
  it('every torque scales with W and with mu, and the power with the speed', () => {
    const a = solved(P);
    for (const [patch, torque, power] of [[{ loadN: 36000 }, 3, 3], [{ mu: 0.15 }, 3, 3], [{ speedRevPerMin: 720 }, 1, 3]] as const) {
      const b = solved(at(patch));
      for (const s of ['uniformPressure', 'uniformWear'] as const) {
        same(b.frictionTorqueNm[s], torque * a.frictionTorqueNm[s]);
        same(b.powerLostW[s], power * a.powerLostW[s]);
        same(b.powerLostW[s], (b.frictionTorqueNm[s] * 2 * Math.PI * at(patch).speedRevPerMin) / 60);
        expect(b.frictionRadiusM[s]).toBe(a.frictionRadiusM[s]);
      }
    }
  });
  it('the number of collars changes the pressures and no torque, power or radius', () => {
    const a = solved(P);
    for (let collars = 2; collars <= 20; collars++) {
      const b = solved(at({ collars }));
      expect([b.frictionTorqueNm, b.powerLostW, b.frictionRadiusM, b.torqueRatio, b.faceAreaM2]).toEqual([a.frictionTorqueNm, a.powerLostW, a.frictionRadiusM, a.torqueRatio, a.faceAreaM2]);
      same(b.pressurePa.uniformPressure, a.pressurePa.uniformPressure / collars);
      same(b.pressureTimesRadiusNPerM.uniformWear, a.pressureTimesRadiusNPerM.uniformWear / collars);
      same(value(b.innerEdgePressurePa.uniformWear), value(a.innerEdgePressurePa.uniformWear) / collars);
      same(b.outerEdgePressurePa.uniformWear, a.outerEdgePressurePa.uniformWear / collars);
      // the query's shares are the whole bearing's
      expect(sampled(runOf(at({ collars })), 0.045).loadPerRadiusNPerM.uniformWear).toBe(sampled(runOf(P), 0.045).loadPerRadiusNPerM.uniformWear);
    }
  });
  it('a cone\'s normal force, torques and face width are the flat face\'s divided by sin(half-angle), and tend to it', () => {
    const flat = solved(P);
    let before = Infinity;
    for (let deg = 10; deg <= 90; deg += 5) {
      const d = solved(cone(deg * DEG)), sin = Math.sin(deg * DEG);
      for (const s of ['uniformPressure', 'uniformWear'] as const) {
        same(d.frictionTorqueNm[s], flat.frictionTorqueNm[s] / sin);
        same(d.effectiveRadiusM[s], flat.frictionRadiusM[s] / sin);
        expect(d.frictionRadiusM[s]).toBe(flat.frictionRadiusM[s]);
      }
      same(d.normalForceN, P.loadN / sin);
      same(d.faceWidthM, 0.03 / sin);
      same(d.faceSlantAreaM2, d.faceAreaM2 / sin);
      expect([d.faceAreaM2, d.pressurePa, d.torqueRatio]).toEqual([flat.faceAreaM2, flat.pressurePa, flat.torqueRatio]);
      expect(d.frictionTorqueNm.uniformWear).toBeLessThan(before);
      before = d.frictionTorqueNm.uniformWear;
    }
    expect(before).toBe(flat.frictionTorqueNm.uniformWear);
  });
  it('under uniform wear, pressure times radius is the same at every query radius', () => {
    for (const p of grid) {
      const run = runOf(p), d = solved(p);
      for (const r of exportRadii(p).filter((x) => x > 0)) near(value(sampled(run, r).pressurePa.uniformWear) * r, d.pressureTimesRadiusNPerM.uniformWear, 0, 1e-9, `p r at ${r}`);
    }
  });
  it('the load carried inside a radius: the value of the reference, the two edges, and the sum of the load per unit radius', () => {
    const f18 = fixtures.find((f) => f.id === 'F03-F18')!, wanted = f18.properties!.find((n) => n.property === 'load inside 10 mm radius, N')!;
    const at10 = sampled(runOf(inputOf(f18)), 0.01).loadInsideN;
    near(at10.uniformWear, wanted.value!, wanted.atol!, wanted.rtol!, wanted.property);
    const share = (file as unknown as { lesson: { key: string; value: number }[] }).lesson.find((e) => e.key === 'p102.slipAreaShare')!;
    same(at10.uniformPressure, share.value, 'uniform pressure inside 10 mm');
    for (const p of grid) {
      const run = runOf(p);
      for (const a of ['uniformPressure', 'uniformWear'] as const) {
        same(sampled(run, p.innerRadiusM).loadInsideN[a], 0, `${a} at the inner edge`);
        same(sampled(run, p.outerRadiusM).loadInsideN[a], p.loadN, `${a} at the outer edge`);
        const middle = (p.innerRadiusM + p.outerRadiusM) / 2;
        near(sampled(run, middle).loadInsideN[a], integral((r) => sampled(run, r).loadPerRadiusNPerM[a], p.innerRadiusM, middle), 0, 1e-9, `${a} inside the middle`);
      }
    }
  });
  it('the centre pressure of a solid face under uniform wear is never a number', () => {
    const centre = { valueSI: null, unitSI: 'Pa', status: 'singular', code: 'f03.centre-pressure-unbounded' };
    for (const p of grid.filter((x) => x.innerRadiusM === 0)) {
      const d = solved(p), q = sampled(runOf(p), 0);
      expect(d.faceState).toBe('solid-centre-pressure-unbounded');
      expect(d.innerEdgePressurePa.uniformWear).toMatchObject(centre);
      expect(q.pressurePa.uniformWear).toMatchObject(centre);
      expect([q.loadPerRadiusNPerM.uniformPressure, q.torquePerRadiusN.uniformPressure, q.torquePerRadiusN.uniformWear]).toEqual([0, 0, 0]);
    }
    expect(solved(P).faceState).toBe('ring');
  });
  it('a pressure too large to be a finite number is singular too, in a run that is still a ring', () => {
    const p = at({ innerRadiusM: 1e-320 }), d = solved(p);
    expect(d.faceState).toBe('ring');
    expect(d.innerEdgePressurePa.uniformWear).toMatchObject({ valueSI: null, status: 'singular', code: 'f03.centre-pressure-unbounded' });
    expect(sampled(runOf(p), 1e-320).pressurePa.uniformWear.status).toBe('singular');
    expect(value(solved(at({ innerRadiusM: 1e-9 })).innerEdgePressurePa.uniformWear)).toBeGreaterThan(1e13);
  });
  it('a narrow ring keeps its digits: both radii tend to the outer radius', () => {
    for (const width of [1e-6, 1e-9, 1e-12, 1e-15]) {
      const p = at({ innerRadiusM: 0.06 - width }), d = solved(p), mean = (p.innerRadiusM + 0.06) / 2;
      // (1) less (2) is (r_o - r_i)^2 / (6 (r_o + r_i)), about 1.4 (width)^2 here
      near(d.frictionRadiusM.uniformPressure - mean, (0.06 - p.innerRadiusM) ** 2 / (6 * (0.06 + p.innerRadiusM)), 2e-17, 0, `width ${width}`);
    }
  });
  it('onePair gives what solve gives for one collar, and nothing else', () => {
    const keys = ['normalForceN', 'frictionRadiusM', 'effectiveRadiusM', 'frictionTorqueNm', 'pressurePa', 'innerEdgePressurePa', 'outerEdgePressurePa', 'torqueRatio'] as const;
    for (const p of grid.filter((x) => x.collars === 1)) {
      const r = M.onePair(p.loadN, p.innerRadiusM, p.outerRadiusM, p.mu, p.face, p.halfAngleRad), d = solved(p);
      if (r.status !== 'valid') throw new Error(r.status);
      expect(Object.keys(r.data).sort()).toEqual([...keys].sort());
      for (const k of keys) expect(r.data[k]).toEqual(d[k]);
    }
  });
  it('the same input gives the same answer, the input is not changed, and solve is the model\'s entry', () => {
    const p = Object.freeze(cone(1, { speedRevPerMin: 100 }));
    expect(M.solve(snapshot(p))).toEqual(M.solve(snapshot(p)));
    expect(M.solve(snapshot(p))).toEqual(M.solveRubbingFace(p));
    expect([M.model.kind, M.model.solve, M.model.query, M.model.validate]).toEqual(['swept', M.solve, M.query, M.validate]);
    expect([M.MODEL_ID, M.MODEL_VERSION, M.CONVENTION_ID]).toEqual(['f03-rubbing-face', '0.1.0', 'F-axial-v1']);
  });
});

describe('sizing (SSOT 2.4, "Several collars")', () => {
  it('a quotient that is a whole number up to rounding is that number; one just above it needs one collar more', () => {
    for (const [innerRadiusM, outerRadiusM] of [[0.03, 0.06], [0.04, 0.07], [0, 0.05], [0.015, 0.025]] as const) {
      const p = at({ innerRadiusM, outerRadiusM }), area = solved(p).faceAreaM2;
      for (let n = 1; n <= 20; n++) {
        const limit = p.loadN / (n * area);
        expect(solved({ ...p, allowedPressurePa: limit }).collarsNeeded, `${n} exactly`).toBe(n);
        expect(solved({ ...p, allowedPressurePa: limit * (1 - 1e-9) }).collarsNeeded, `just over ${n}`).toBe(n + 1);
      }
    }
  });
  it('the count may exceed the collars the model takes, and is at least 1', () => {
    expect(solved(at({ loadN: 1_000_000, allowedPressurePa: 1000 })).collarsNeeded).toBeGreaterThan(M.F03_LIMITS.collars.max);
    expect(solved(at({ loadN: 1, allowedPressurePa: 1e8 })).collarsNeeded).toBe(1);
  });
  it('is omitted without an allowed pressure and for a conical face', () => {
    for (const p of [P, cone(Math.PI / 2, { allowedPressurePa: 1e6 }), cone(1, { allowedPressurePa: 1e6 })])
      for (const k of ['oneCollarLoadN', 'collarsNeededQuotient', 'collarsNeeded']) expect(solved(p)).not.toHaveProperty(k);
  });
});

describe('input rules and refusals that the fixtures do not cover', () => {
  const refusal = (raw: unknown) => { const r = M.validate(raw); if (r.ok) throw new Error('accepted'); expect(r.diagnostics).toHaveLength(1); return [r.diagnostics[0]!.code, ...r.diagnostics[0]!.fields]; };
  const message = (raw: unknown) => { const r = M.validate(raw); return r.ok ? '' : r.diagnostics[0]!.message; };
  it('accepts both ends of every range and refuses the next step out', () => {
    /** A base on which the key can be set to each end of its range with the cross-field rules met. */
    const base: Record<string, F03Input> = { outerRadiusM: at({ innerRadiusM: 0 }), halfAngleRad: cone(1), allowedPressurePa: at({ allowedPressurePa: 1e6 }) };
    for (const [key, limit] of Object.entries(M.F03_LIMITS) as [string, { min: number; max?: number }][]) {
      for (const [end, step] of [[limit.min, -1], [limit.max, 1]] as const) {
        if (end === undefined) continue;
        expect(M.validate({ ...(base[key] ?? P), [key]: end }).ok, `${key} ${end}`).toBe(true);
        const beyond = key === 'collars' ? end + step : end + step * 1e-6 * Math.max(end, 1e-3);
        const code = key === 'loadN' && beyond <= 0 ? 'f03.load-not-positive' : key === 'mu' && beyond < 0 ? 'f03.mu-negative' : 'f03.out-of-range';
        expect(refusal({ ...(base[key] ?? P), [key]: beyond }), `${key} ${beyond}`).toEqual([code, key]);
      }
    }
  });
  it('takes any inner radius below the outer radius', () => {
    expect(M.validate(at({ innerRadiusM: 0.059999999 })).ok).toBe(true);
    expect(refusal(at({ innerRadiusM: 7 }))).toEqual(['f03.radii-reversed', 'innerRadiusM', 'outerRadiusM']);
  });
  it('returns one code, in the order the model states', () => {
    expect(refusal(at({ loadN: -1, mu: NaN }))).toEqual(['f03.not-valid', 'mu']);
    expect(refusal(at({ loadN: 0, mu: -1 }))).toEqual(['f03.load-not-positive', 'loadN']);
    expect(refusal(at({ mu: -1, outerRadiusM: 9 }))).toEqual(['f03.mu-negative', 'mu']);
    expect(refusal(at({ outerRadiusM: 0.001, innerRadiusM: 0.03 }))).toEqual(['f03.out-of-range', 'outerRadiusM']);
    expect(refusal(at({ loadN: 2e6, speedRevPerMin: 1e6 }))).toEqual(['f03.out-of-range', 'loadN']);
  });
  it('refuses wrong types, wrong choices, unknown keys and things that are not records', () => {
    expect(refusal({ ...P, loadN: '12000' })).toEqual(['f03.not-valid', 'loadN']);
    expect(refusal({ ...P, face: 'domed' })).toEqual(['f03.not-valid', 'face']);
    expect(refusal({ ...P, face: 'domed', halfAngleRad: NaN })).toEqual(['f03.not-valid', 'face', 'halfAngleRad']);
    expect(refusal({ ...P, halfAngleRad: undefined })).toEqual(['f03.not-valid', 'halfAngleRad']);
    expect(refusal({ ...P, allowedPressurePa: undefined })).toEqual(['f03.not-valid', 'allowedPressurePa']);
    expect(refusal({ ...P, collars: undefined })).toEqual(['f03.not-valid', 'collars']);
    for (const raw of [null, undefined, 3, 'x', []]) expect(refusal(raw)).toEqual(['f03.not-valid', 'parametersSI']);
    expect(refusal(cone(1, { collars: 0 }))).toEqual(['f03.out-of-range', 'collars']);
  });
  it('says what SSOT 2.6 says', () => {
    expect(message(at({ loadN: NaN }))).toBe('Enter a number for load.');
    expect(message(cone(NaN))).toBe('Enter a number for half-angle.');
    expect(message({ ...P, extra: 1 })).toBe('This file has a value the lab cannot use: extra.');
    expect(message(at({ halfAngleRad: 1 }))).toBe('This file has a value the lab cannot use: halfAngleRad.');
    expect(message(cone(1, { collars: 2 }))).toBe('This file has a value the lab cannot use: collars.');
    expect(message(at({ innerRadiusM: -0.001 }))).toBe('Choose an inner radius from 0 mm to less than the outer radius.');
    expect(message(at({ speedRevPerMin: -1 }))).toBe('Choose a shaft speed from 0 to 10000 rev/min.');
    expect(message(at({ innerRadiusM: 0.06 }))).toBe('The ring has no width. Make the inner radius smaller than the outer radius.');
    expect(message(at({ innerRadiusM: 0.07 }))).toBe('The inner radius is larger than the outer radius. Swap them or choose new sizes.');
    expect(message(at({ loadN: 0 }))).toBe('The load must be more than zero.');
    expect(message(at({ mu: -0.1 }))).toBe('A coefficient of friction cannot be negative.');
  });
  it('keeps no minus zero from the input', () => {
    const r = M.validate(at({ innerRadiusM: -0, mu: -0, speedRevPerMin: -0 }));
    expect(r.ok && badNumbers(r.value)).toEqual([]);
    expect(badNumbers(solved(at({ innerRadiusM: -0, mu: -0, speedRevPerMin: -0 })))).toEqual([]);
  });
  it('refuses a snapshot of another model, version, convention or solver setting', () => {
    const good = snapshot(P);
    for (const other of [{ ...good, topicId: 'F02' }, { ...good, modelId: 'x' }, { ...good, modelVersion: '0.2.0' }, { ...good, schemaVersion: 2 }, { ...good, conventionId: 'F-xy-ccw-v1' }, { ...good, solverConfig: { method: 'x' } }, { ...good, extra: 1 }]) {
      const r = M.solve(other as Snapshot<F03Input>);
      expect([r.status, r.diagnostics.map((d) => d.code), r.data]).toEqual(['unsupported', ['f03.unsupported-snapshot'], undefined]);
    }
  });
  it('onePair refuses what the model refuses, and takes a half-angle for a cone only', () => {
    const code = (...a: Parameters<typeof M.onePair>) => { const r = M.onePair(...a); return [r.status, ...r.diagnostics.map((d) => d.code), r.data]; };
    const bad = (c: string) => ['invalid-input', c, undefined];
    expect(code(0, 0.08, 0.12, 0.3, 'flat')).toEqual(bad('f03.load-not-positive'));
    expect(code(3200, 0.08, 0.12, -0.3, 'flat')).toEqual(bad('f03.mu-negative'));
    expect(code(3200, 0.12, 0.12, 0.3, 'flat')).toEqual(bad('f03.zero-width'));
    expect(code(3200, 0.13, 0.12, 0.3, 'flat')).toEqual(bad('f03.radii-reversed'));
    expect(code(3200, 0.08, 0.6, 0.3, 'flat')).toEqual(bad('f03.out-of-range'));
    expect(code(3200, 0.08, 0.12, 0.3, 'conical')).toEqual(bad('f03.not-valid'));
    expect(code(3200, 0.08, 0.12, 0.3, 'flat', 1)).toEqual(bad('f03.not-valid'));
    expect(code(NaN, 0.08, 0.12, 0.3, 'flat')).toEqual(bad('f03.not-valid'));
  });
  it('query takes the face and its edges, and refuses other radii, a radius that is not a number and a run that failed', () => {
    const run = runOf(P);
    for (const r of [NaN, Infinity, -Infinity]) expect(M.query(run, r)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'f03.not-valid' }] });
    for (const r of [0.03 - 1e-9, 0.06 + 1e-9, 0, -0.045]) expect(M.query(run, r)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f03.radius-outside-face', message: 'That radius is not on the face.' }] });
    // the ends of a grid summed in floating point are the edges
    for (const p of grid) {
      const g = runOf(p), step = (p.outerRadiusM - p.innerRadiusM) / 100;
      expect(M.query(g, p.innerRadiusM + 100 * step).status).toBe('valid');
    }
    expect(sampled(run, 0.06 * (1 + Number.EPSILON)).radiusM).toBe(0.06);
    expect(sampled(run, 0.03 * (1 - Number.EPSILON)).radiusM).toBe(0.03);
    expect(M.query(runOf(at({ innerRadiusM: 0 })), -1e-18).status).toBe('unsupported');
    expect(badNumbers(sampled(runOf(at({ innerRadiusM: 0 })), -0))).toEqual([]);
    const failed = runOf(at({ loadN: 0 }));
    expect(M.query(failed, 0.045)).toEqual({ status: 'invalid-input', diagnostics: failed.result.diagnostics });
  });
});
