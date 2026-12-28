// F01 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Run, Snapshot } from '../../../src/shared/scientific-run';
import * as M from '../model';
import type { F01Data, F01Input, F01PerWeightData, Quantity } from '../model';

interface Entry { output?: string; value?: number | string | boolean; unit?: string; atol?: number; rtol?: number; source: string; status?: string; code?: string; atTimeS?: number }
interface Case {
  label: string; inputs: Record<string, unknown>; query: (number | string)[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
  expectedEvents?: { event: string; atTimeS: number; source: string }[];
}
interface Named { property?: string; slip?: string; value: number; unit: string; source: string }
interface Fixture extends Case {
  id: string; purpose: string; variants?: Case[]; properties?: Named[]; slips?: Named[];
  sweep?: { vary: string; fromDeg: number; toDeg: number; stepDeg: number; expect: string; source: string };
}
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { topicId: string; ssotRevision: string; fixtures: Fixture[] };
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus', 'expectedEvents'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'sweep', 'properties', 'slips'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'code', 'atTimeS'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];
const RAD = Math.PI / 180;

/** Every output a fixture may name, with its unit. */
const UNITS: Record<string, string | undefined> = {
  state: undefined, noPushState: undefined, frictionNeededNone: undefined,
  weightN: 'N', normalForceN: 'N', frictionNeededN: 'N', frictionLimitN: 'N', frictionN: 'N', frictionOnRampN: 'N', reactionN: 'N', appliedForceN: 'N',
  effortStartUpN: 'N', normalAtStartUpN: 'N', effortLimitDownN: 'N', normalAtLimitDownN: 'N', leastEffortStartUpN: 'N', normalAtLeastEffortN: 'N', horizontalStartUpN: 'N', horizontalLimitDownN: 'N',
  frictionAngleRad: 'rad', reactionTiltRad: 'rad', leastEffortAngleRad: 'rad', accelerationMPerS2: 'm/s2', timeToRunEndS: 's', speedAtRunEndMPerS: 'm/s', displacementM: 'm', velocityMPerS: 'm/s',
  horizontalStartUpPerWeight: '1', horizontalLimitDownPerWeight: '1', leastEffortPerWeight: '1',
};

const isPerWeight = (c: Case) => !('massKg' in c.inputs);
const inputOf = (c: Case) => Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F01Input;
const snapshot = (parametersSI: F01Input): Snapshot<F01Input> =>
  ({ topicId: 'F01', modelId: 'f01-block-on-plane', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-xy-ccw-v1', parametersSI, solverConfig: {} });
const runOf = (p: F01Input): Run<F01Input, F01Data> => ({ runId: 'test', input: snapshot(p), result: M.solve(snapshot(p)) });
const solved = (p: F01Input): F01Data => {
  const r = M.solve(snapshot(p));
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const per = (slope: number, mu: number, theta: number): F01PerWeightData => {
  const r = M.perWeight(slope, mu, theta);
  if (r.status !== 'valid') throw new Error(r.status);
  return r.data;
};
const value = (q: Quantity | number | undefined): number => {
  if (typeof q === 'number') return q;
  if (!q || q.status !== 'valid') throw new Error(`not a valid number: ${JSON.stringify(q)}`);
  return q.valueSI;
};
const near = (got: number, want: number, atol: number, rtol: number, what: string) =>
  expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(atol + rtol * Math.abs(want));

/** One expected entry against one output value. */
function check(got: unknown, e: Entry, what: string): void {
  expect(e.unit, `${what} unit`).toBe(e.status && e.status !== 'valid' ? undefined : UNITS[e.output!]);
  if (e.status !== undefined && e.status !== 'valid') {
    expect(got, what).toMatchObject({ valueSI: null, status: e.status, code: e.code });
    expect((got as { reason: string }).reason.length, what).toBeGreaterThan(10);
    return;
  }
  if (typeof e.value === 'number') {
    expect(e.atol !== undefined && e.rtol !== undefined, `${what} has no tolerance`).toBe(true);
    if (got !== null && typeof got === 'object') expect((got as Quantity).unitSI, what).toBe(e.unit);
    const number = value(got as Quantity | number | undefined);
    expect(Object.is(number, -0), `${what} is minus zero`).toBe(false);
    near(number, e.value, e.atol!, e.rtol!, what);
  } else {
    expect(e.value, `${what} has no value`).toBeDefined();
    expect(got, what).toBe(e.value);
  }
}

const seen = { fixtures: new Set<string>(), cases: 0, entries: 0, named: 0, sweeps: 0 };

function checkCase(id: string, c: Case): void {
  const where = `${id} "${c.label}"`;
  expect(unknownKeys(c, FIXTURE_KEYS), where).toEqual([]);
  for (const e of c.expected) {
    expect(unknownKeys(e, ENTRY_KEYS), where).toEqual([]);
    if (e.output !== undefined) expect(Object.keys(UNITS), where).toContain(e.output);
    else expect(e.atTimeS, `${where}: an entry with no output must be a query time`).toBeDefined();
  }
  expect(unknownKeys(c.expectedStatus, ['status', 'code', 'source', 'field']), where).toEqual([]);
  const codes = c.expectedStatus.code === null ? [] : [c.expectedStatus.code];

  if (isPerWeight(c)) {
    expect(Object.keys(c.inputs).sort(), where).toEqual(['effortAngleRad', 'muStatic', 'slopeRad']);
    expect(c.query, where).toBeNull();
    const r = M.perWeight(c.inputs.slopeRad as number, c.inputs.muStatic as number, c.inputs.effortAngleRad as number);
    expect(r.status, where).toBe(c.expectedStatus.status);
    expect(r.diagnostics.map((d) => d.code), where).toEqual(codes);
    const data = r.data as unknown as Record<string, unknown>;
    for (const e of c.expected) { check(data[e.output!], e, `${where} ${e.output}`); seen.entries++; }
    seen.cases++;
    return;
  }

  const input = inputOf(c), run = runOf(input), r = run.result;
  expect(r.status, where).toBe(c.expectedStatus.status);
  expect(r.diagnostics.map((d) => d.code), where).toEqual(codes);
  if (c.expectedStatus.field !== undefined) expect(r.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  for (const d of r.diagnostics) expect(d.message.length, where).toBeGreaterThan(10);
  const checked = M.validate(input);
  if (r.status === 'invalid-input') {
    expect(checked, where).toEqual({ ok: false, diagnostics: r.diagnostics });
    expect(r.data, where).toBeUndefined();
  } else expect(checked, where).toEqual({ ok: true, value: input });
  const data = (r.data ?? {}) as unknown as Record<string, unknown>;

  for (const e of c.expected.filter((x) => x.atTimeS === undefined)) { check(data[e.output!], e, `${where} ${e.output}`); seen.entries++; }

  if (c.expectedEvents) {
    const events = (r.data as F01Data).events!;
    expect(events.map((x) => x.event), where).toEqual(c.expectedEvents.map((x) => x.event));
    c.expectedEvents.forEach((x, i) => near(events[i]!.atTimeS, x.atTimeS, 1e-9, 1e-9, `${where} event time`));
  }

  const timed = c.expected.filter((e) => e.atTimeS !== undefined), used = new Set<Entry>();
  for (const q of c.query ?? []) {
    if (typeof q !== 'number') expect(q, where).toBe('end of run');
    const own = typeof q === 'number' ? q : (r.data as F01Data).timeToRunEndS!;
    const entries = timed.filter((e) => (typeof q === 'number' ? e.atTimeS === q : Math.abs(e.atTimeS! - own) <= 1e-9 + 1e-9 * own));
    expect(entries.length, `${where} query ${q} has no expected entry`).toBeGreaterThan(0);
    for (const e of entries) {
      used.add(e);
      for (const t of new Set([own, e.atTimeS!])) { // the model's own end time and the reference's
        const sample = M.query(run, t), what = `${where} query t=${t}`;
        expect(sample.status, what).toBe(e.status ?? 'valid');
        expect(sample.diagnostics.map((d) => d.code), what).toEqual(e.code === undefined ? [] : [e.code]);
        if (e.output !== undefined) check((sample.data as unknown as Record<string, unknown>)[e.output], e, `${what} ${e.output}`);
      }
      seen.entries++;
    }
  }
  expect(used.size, `${where}: a timed entry that no query asks for`).toBe(timed.length);
  seen.cases++;
}

/** The sweeps, each with the sentence it must still carry. */
function checkSweep(f: Fixture): void {
  const s = f.sweep!, base = inputOf(f);
  expect(unknownKeys(s, ['vary', 'fromDeg', 'toDeg', 'stepDeg', 'expect', 'source'])).toEqual([]);
  const degrees = Array.from({ length: Math.round((s.toDeg - s.fromDeg) / s.stepDeg) + 1 }, (_, i) => s.fromDeg + i * s.stepDeg);
  if (s.vary === 'slopeRad') {
    expect(s.expect).toBe('held for every slope up to 16.5 deg; sliding-down for every slope from 17 deg');
    expect(degrees).toHaveLength(61);
    for (const d of degrees) expect(solved({ ...base, slopeRad: d * RAD }).state, `${d} deg`).toBe(d <= 16.5 ? 'held' : 'sliding-down');
  } else {
    expect(s.vary).toBe('effortAngleRad');
    expect(s.expect).toBe('every effortStartUpN valid; the least of the 51 at 17 deg; falls to it and rises after it');
    const forces = degrees.map((d) => value(solved({ ...base, effortAngleRad: d * RAD }).effortStartUpN));
    expect(forces).toHaveLength(51);
    expect(forces.indexOf(Math.min(...forces))).toBe(17);
    forces.slice(1).forEach((force, i) => (i < 17 ? expect(force).toBeLessThan(forces[i]!) : expect(force).toBeGreaterThan(forces[i]!)));
  }
  seen.sweeps++;
}

const ropeForces = (f: Fixture) => Array.from({ length: 51 }, (_, d) => value(solved({ ...inputOf(f), effortAngleRad: d * RAD }).appliedForceN));
/** How each named property is found from the model. */
const PROPERTIES: Record<string, (f: Fixture) => number[]> = {
  'least effortStartUpN of the 51 rope angles (at 17 deg)': (f) => [Math.min(...ropeForces(f))],
  'that least minus leastEffortStartUpN': (f) => [Math.min(...ropeForces(f)) - value(solved(inputOf(f)).leastEffortStartUpN)],
  'frictionN / frictionLimitN at 15 deg': (f) => {
    const at15 = casesOf(f).map(inputOf).filter((p) => Math.abs(p.slopeRad - 15 * RAD) < 1e-12);
    expect(at15).toHaveLength(2);
    return at15.map((p) => solved(p).frictionN! / solved(p).frictionLimitN!);
  },
  'effortStartUpN is singular for theta at or below phi_s - 90 deg, deg': (f) => {
    const p = inputOf(f), bound = solved(p).frictionAngleRad - Math.PI / 2;
    expect(solved({ ...p, effortAngleRad: bound }).effortStartUpN.status).toBe('singular');
    expect(solved({ ...p, effortAngleRad: bound + 1e-9 }).effortStartUpN.status).toBe('valid');
    return [bound / RAD];
  },
  // F(theta) = least effort / cos(theta - phi_s), with the least effort and phi_s from the model.
  'start-up formula at theta = 80 deg (not an output: the status is infeasible), N': (f) => {
    const d = solved(inputOf(f));
    return [value(d.leastEffortStartUpN) / Math.cos(80 * RAD - d.frictionAngleRad)];
  },
  'normal force that formula would need (negative: the crate lifts off), N': (f) => {
    const p = inputOf(f), d = solved(p), force = value(d.leastEffortStartUpN) / Math.cos(80 * RAD - d.frictionAngleRad);
    expect(M.solve(snapshot({ ...p, effortN: force })).diagnostics.map((x) => x.code)).toEqual(['f01.contact-lost']);
    return [d.weightN * Math.cos(p.slopeRad) - force * Math.sin(80 * RAD)];
  },
  'pull direction from which the start-up effort lifts the crate: 90 deg - alpha = 70 deg': (f) => {
    const p = inputOf(f), bound = Math.PI / 2 - p.slopeRad;
    expect(solved({ ...p, effortAngleRad: bound }).effortStartUpN).toMatchObject({ status: 'infeasible', code: 'f01.lifts-before-moving-up' });
    expect(solved({ ...p, effortAngleRad: bound - 1e-9 }).effortStartUpN.status).toBe('valid');
    return [bound / RAD];
  },
  'effortStartUpN + effortLimitDownN': (f) => { const d = solved(inputOf(f)); return [value(d.effortStartUpN) + value(d.effortLimitDownN)]; },
  'frictionN / frictionLimitN, the same for the three masses': (f) => casesOf(f).map((c) => { const d = solved(inputOf(c)); return d.frictionN! / d.frictionLimitN!; }),
  'greatest reactionTiltRad over the held slopes of A001 (less than frictionAngleRad)': (f) => {
    const runs = Array.from({ length: 61 }, (_, i) => solved({ ...inputOf(f), slopeRad: i * 0.5 * RAD })), held = runs.filter((d) => d.state === 'held');
    expect(held).toHaveLength(34);
    const greatest = Math.max(...held.map((d) => d.reactionTiltRad!));
    expect(greatest).toBeLessThan(held[0]!.frictionAngleRad);
    return [greatest];
  },
  'export grid step of the preset run (t_L / 100), s': (f) => [solved({ ...inputOf(f), slopeRad: 20 * RAD }).timeToRunEndS! / 100],
  "108 N.m (W d_m/2 of F02's preset) times horizontalStartUpPerWeight of the first case, N.m": (f) => [108 * value(per(f.inputs.slopeRad as number, f.inputs.muStatic as number, f.inputs.effortAngleRad as number).horizontalStartUpPerWeight)],
  '108 N.m times horizontalLimitDownPerWeight of the first case, N.m': (f) => [108 * value(per(f.inputs.slopeRad as number, f.inputs.muStatic as number, f.inputs.effortAngleRad as number).horizontalLimitDownPerWeight)],
};

/** The wrong answers of the common slips, rebuilt from runs of the model. */
const SLIPS: Record<string, (p: F01Input) => number> = {
  'mu_k N': (p) => p.muKinetic * solved(p).normalForceN!,
  'W sin(alpha)': (p) => solved({ ...p, effortN: 0 }).frictionNeededN!,
  // N = W cos(alpha) with the same force along the plane: the pull replaced by its part along the ramp.
  'friction with N taken as W cos(alpha)': (p) => Math.abs(solved({ ...p, effortAngleRad: 0, effortN: p.effortN! * Math.cos(p.effortAngleRad) }).frictionN!),
  'acceleration with N taken as W cos(alpha)': (p) => solved({ ...p, effortAngleRad: 0, effortN: p.effortN! * Math.cos(p.effortAngleRad) }).accelerationMPerS2!,
  'acceleration with mu_s N': (p) => solved({ ...p, muKinetic: p.muStatic }).accelerationMPerS2!,
  'W (tan(alpha) + mu_s)': (p) => value(solved({ ...p, muStatic: 0, muKinetic: 0 }).horizontalStartUpN) + value(solved({ ...p, slopeRad: 0, effortAngleRad: 0 }).effortStartUpN),
  'W (tan(alpha) - mu_s)': (p) => value(solved({ ...p, muStatic: 0, muKinetic: 0 }).horizontalStartUpN) - value(solved({ ...p, slopeRad: 0, effortAngleRad: 0 }).effortStartUpN),
};

/** Properties and slips carry no tolerance of their own: SSOT 5.1, evaluated for the case. */
function checkNamed(got: number, n: Named, weightN: number): void {
  expect(unknownKeys(n, ['property', 'slip', 'value', 'unit', 'source'])).toEqual([]);
  const atol: Record<string, number> = { N: 1e-9 * weightN, 'N.m': 1e-9 * 108, 'm/s2': 1e-9 * 9.81, deg: 1e-12 / RAD, rad: 1e-12, s: 1e-9, '1': 1e-9 };
  expect(Object.keys(atol)).toContain(n.unit);
  near(got, n.value, atol[n.unit]!, 1e-9, (n.property ?? n.slip)!);
  seen.named++;
}

describe('every fixture of draft/fixtures.json', () => {
  it('is the F01 file of this revision, with unique ids', () => {
    expect([file.topicId, file.ssotRevision]).toEqual(['F01', '0.3']);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 42 }, (_, i) => `F01-F${i}`));
  });
  for (const f of fixtures) it(`${f.id}: ${f.purpose}`, () => {
    casesOf(f).forEach((c) => checkCase(f.id, c));
    if (f.sweep) checkSweep(f);
    for (const p of f.properties ?? []) {
      expect(Object.keys(PROPERTIES)).toContain(p.property);
      const weight = isPerWeight(f) ? 1 : (f.inputs.massKg as number) * (f.inputs.gravityMPerS2 as number);
      for (const got of PROPERTIES[p.property!]!(f)) checkNamed(got, p, weight);
    }
    for (const s of f.slips ?? []) {
      expect(Object.keys(SLIPS)).toContain(s.slip);
      checkNamed(SLIPS[s.slip!]!(inputOf(f)), s, (f.inputs.massKg as number) * (f.inputs.gravityMPerS2 as number));
    }
    seen.fixtures.add(f.id);
  });
  it('has exercised every fixture, case, expected entry, property, slip and sweep', () => {
    const all = fixtures.flatMap(casesOf);
    expect([...seen.fixtures]).toEqual(fixtures.map((f) => f.id));
    expect([seen.fixtures.size, seen.cases, seen.entries]).toEqual([42, all.length, all.reduce((n, c) => n + c.expected.length, 0)]);
    expect(seen.named).toBeGreaterThanOrEqual(fixtures.reduce((n, f) => n + (f.properties?.length ?? 0) + (f.slips?.length ?? 0), 0));
    expect(seen.sweeps).toBe(2);
    console.log(`F01 fixtures ${seen.fixtures.size}/42, cases ${seen.cases} (${all.length - 42} variants), entries ${seen.entries}, named checks ${seen.named}, sweeps ${seen.sweeps}`);
  });
});

const P: F01Input = { ...M.F01_DEFAULT_INPUT, slopeRad: 20 * RAD };
const at = (patch: Partial<F01Input>): F01Input => ({ ...P, ...patch });
/** The input without its force, as the modes `start-up` and `limit-down` take it. */
const noForce = (p: F01Input): F01Input => Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'effortN')) as unknown as F01Input;
const SLOPES = [0, 3, 10, 16.5, 20, 35, 50, 60].map((d) => d * RAD);
const MUS = [0, 0.05, 0.3, 0.62, 1, 1.5];
const ANGLES = [-90, -80, -60, -35, -20, -5, 0, 5, 16, 30, 45, 60, 75, 90].map((d) => d * RAD);
const grid = SLOPES.flatMap((slopeRad) => MUS.flatMap((mu) => ANGLES.map((effortAngleRad) => at({ slopeRad, muStatic: mu, muKinetic: 0.8 * mu, effortAngleRad }))));
/** Forces that exercise held, both sliding ways and contact lost. */
const FORCES = [-2000, -400, -120, -20, 0, 20, 120, 244, 400, 900, 5000];

describe('properties (SSOT 5.2)', () => {
  it('friction on the ramp is the opposite of friction on the block, held friction is below the limit, sliding friction is mu_k N', () => {
    let held = 0, sliding = 0, lost = 0;
    for (const p of grid) for (const effortN of FORCES) {
      const r = M.solve(snapshot({ ...p, effortN }));
      // contact is lost exactly where N = W cos(alpha) - F sin(theta) is not above the band
      const n = p.massKg * p.gravityMPerS2 * Math.cos(p.slopeRad) - effortN * Math.sin(p.effortAngleRad);
      if (r.status === 'infeasible') { lost++; expect(n).toBeLessThanOrEqual(1e-8); expect(r.data).not.toHaveProperty('normalForceN'); expect(r.data).not.toHaveProperty('frictionN'); continue; }
      expect(n).toBeGreaterThan(0);
      const d = solved({ ...p, effortN });
      expect(d.frictionOnRampN! + d.frictionN!).toBe(0);
      expect(Object.values(d).some((v) => Object.is(v, -0))).toBe(false);
      if (d.state === 'held') {
        held++;
        expect(Math.abs(d.frictionN!)).toBeLessThan(d.frictionNeededNone ? 1e-8 : d.frictionLimitN!);
        if (!d.frictionNeededNone) expect(d.reactionTiltRad!).toBeLessThan(d.frictionAngleRad);
        expect([d.accelerationMPerS2, d.timeToRunEndS, d.speedAtRunEndMPerS, d.events]).toEqual([0, undefined, undefined, []]);
      } else {
        sliding++;
        expect(Math.abs(d.frictionN!)).toBeCloseTo(p.muKinetic * d.normalForceN!, 9);
        expect(d.state).toBe(d.accelerationMPerS2! > 0 ? 'sliding-up' : 'sliding-down');
        expect(d.frictionN! * d.accelerationMPerS2!).toBeLessThanOrEqual(0);
      }
    }
    expect([held > 100, sliding > 100, lost > 100]).toEqual([true, true, true]);
  });
  it('contact is lost on one side of N = 0 and kept on the other', () => {
    for (const theta of [10, 45, 90].map((d) => d * RAD)) {
      const edge = (40 * 9.81 * Math.cos(P.slopeRad)) / Math.sin(theta);
      expect(M.solve(snapshot(at({ effortAngleRad: theta, effortN: edge + 1e-6 }))).status).toBe('infeasible');
      expect(solved(at({ effortAngleRad: theta, effortN: edge - 1e-6 })).normalForceN!).toBeGreaterThan(0);
    }
  });
  it('F_d is never above F_u, every force between them is held, and the block is on the point of slipping at each', () => {
    let pairs = 0;
    for (const p of grid) {
      const d = solved({ ...p, effortN: 0 });
      if (d.effortStartUpN.status !== 'valid' || d.effortLimitDownN.status !== 'valid') continue;
      const up = d.effortStartUpN.valueSI, down = d.effortLimitDownN.valueSI, scale = d.weightN + Math.abs(up);
      expect(down).toBeLessThanOrEqual(up + 1e-9 * scale);
      if (Math.abs(up) > M.F01_LIMITS.effortN.max || Math.abs(down) > M.F01_LIMITS.effortN.max) continue;
      pairs++;
      if (up - down > 1e-6) for (const k of [0.001, 0.5, 0.999]) expect(solved({ ...p, effortN: down + k * (up - down) }).state).toBe('held');
      const onUp = solved({ ...p, effortN: up }), onDown = solved({ ...p, effortN: down });
      if (p.muStatic === 0) expect([onUp.state, onUp.frictionNeededNone, onUp.frictionN]).toEqual(['held', true, 0]);
      else {
        expect([onUp.state, onDown.state]).toEqual(['impending-up', 'impending-down']);
        expect(onUp.frictionN).toBe(-onUp.frictionLimitN!);
        expect(onDown.frictionN).toBe(onDown.frictionLimitN);
      }
    }
    expect(pairs).toBeGreaterThan(200);
  });
  it('reads the coefficient of a board test from the slope at which sliding starts', () => {
    // fixture F16: the box of the board test starts to slide at 25 degrees, and its coefficient at rest is the fixture's input
    const board = casesOf(fixtures.find((f) => f.id === 'F01-F16')!)[2]!, p = inputOf(board);
    expect(p.slopeRad).toBeCloseTo(25 * RAD, 12);
    near(solved({ ...p, muStatic: 0.3, muKinetic: 0.25 }).steepestSlopeCoefficient, p.muStatic, 1e-12, 1e-9, 'coefficient from the slope');
  });
  it('the three modes give the same state and forces at the same force', () => {
    for (const p of grid) for (const effortMode of ['start-up', 'limit-down'] as const) {
      const r = M.solve(snapshot({ ...noForce(p), effortMode }));
      const chosen = solved({ ...p, effortN: 0 })[effortMode === 'start-up' ? 'effortStartUpN' : 'effortLimitDownN'];
      if (chosen.status !== 'valid') {
        expect(r.status).toBe(chosen.status);
        expect(r.diagnostics.map((d) => d.code)).toEqual([chosen.code]);
        expect(r.data).not.toHaveProperty('state');
        continue;
      }
      if (Math.abs(chosen.valueSI) > M.F01_LIMITS.effortN.max) continue;
      const d = r.data as F01Data, given = solved({ ...p, effortN: chosen.valueSI });
      expect(d.appliedForceN).toBe(chosen.valueSI);
      expect(d.state).toBe(given.state);
      for (const k of ['normalForceN', 'frictionNeededN', 'frictionLimitN', 'frictionN'] as const) expect(d[k]!).toBeCloseTo(given[k]!, 8);
    }
  });
  it('F_u is least at theta = phi_s, where it equals F_min', () => {
    for (const slopeRad of SLOPES) for (const mu of MUS) {
      const d = solved(at({ slopeRad, muStatic: mu, muKinetic: 0 }));
      if (d.leastEffortStartUpN.status !== 'valid') continue;
      const best = value(d.leastEffortStartUpN), phi = value(d.leastEffortAngleRad);
      expect(value(solved(at({ slopeRad, muStatic: mu, muKinetic: 0, effortAngleRad: phi })).effortStartUpN)).toBeCloseTo(best, 9);
      for (const effortAngleRad of [...ANGLES, phi - 0.01, phi + 0.01]) {
        const q = solved(at({ slopeRad, muStatic: mu, muKinetic: 0, effortAngleRad })).effortStartUpN;
        if (q.status !== 'valid' || Math.abs(effortAngleRad - phi) <= 1e-9) continue;
        if (slopeRad + phi === 0) expect(q.valueSI).toBe(0); // level smooth floor: no force is needed in any direction
        else expect(q.valueSI).toBeGreaterThan(best);
      }
    }
  });
  it('mass scales every force and changes no state, angle or acceleration', () => {
    for (const p of grid) for (const effortN of [0, 100, 900]) {
      const a = M.solve(snapshot({ ...p, massKg: 10, effortN })), b = M.solve(snapshot({ ...p, massKg: 30, effortN: 3 * effortN }));
      expect(b.status).toBe(a.status);
      if (a.status !== 'valid' && a.status !== 'event-limited') continue;
      const x = a.data, y = b.data as F01Data;
      expect(y.state).toBe(x.state);
      for (const k of ['normalForceN', 'frictionNeededN', 'frictionLimitN', 'frictionN', 'reactionN'] as const) expect(y[k]!).toBeCloseTo(3 * x[k]!, 6);
      expect(y.accelerationMPerS2!).toBeCloseTo(x.accelerationMPerS2!, 8);
      expect(y.reactionTiltRad!).toBeCloseTo(x.reactionTiltRad!, 9);
    }
  });
  it('on a level floor F_u = -F_d', () => {
    for (const mu of MUS) for (const effortAngleRad of ANGLES) {
      const d = solved(at({ slopeRad: 0, muStatic: mu, muKinetic: 0, effortAngleRad })), back = solved(at({ slopeRad: 0, muStatic: mu, muKinetic: 0, effortAngleRad: -effortAngleRad }));
      expect(value(d.horizontalStartUpN) + value(d.horizontalLimitDownN)).toBe(0);
      // At an angle, holding along theta mirrors starting up along -theta.
      if (d.effortLimitDownN.status === 'valid' && back.effortStartUpN.status === 'valid') expect(d.effortLimitDownN.valueSI + back.effortStartUpN.valueSI).toBeCloseTo(0, 8);
      if (effortAngleRad === 0) expect(value(d.effortStartUpN) + value(d.effortLimitDownN)).toBe(0);
    }
  });
  it('a slide ends at |s| = L with kinetic energy m |a| L, and the query is s = a t^2/2, v = a t', () => {
    let slides = 0;
    for (const p of grid) for (const runLengthM of [0.1, 2, 10]) {
      const run = runOf({ ...p, runLengthM, effortN: 150 });
      if (run.result.status !== 'event-limited') continue;
      slides++;
      const d = run.result.data, end = d.timeToRunEndS!, a = d.accelerationMPerS2!, last = M.query(run, end).data!;
      expect([d.queryEndS, d.events]).toEqual([end, [{ event: 'end-of-run', atTimeS: end }]]);
      expect(Math.abs(last.displacementM!)).toBeCloseTo(runLengthM, 9);
      expect(Math.sign(last.displacementM!)).toBe(Math.sign(a));
      expect(0.5 * p.massKg * d.speedAtRunEndMPerS! ** 2).toBeCloseTo(p.massKg * Math.abs(a) * runLengthM, 6);
      const half = M.query(run, end / 2).data!;
      expect(half.displacementM).toBeCloseTo(0.5 * a * (end / 2) ** 2, 12);
      expect(half.velocityMPerS).toBeCloseTo(a * (end / 2), 12);
      expect(Object.values(M.query(run, 0).data!).every((v) => Object.is(v, 0))).toBe(true);
    }
    expect(slides).toBeGreaterThan(100);
  });
  it('a slide too slow to end within 60 s is valid, not event-limited, and answers up to 60 s', () => {
    const run = runOf(at({ slopeRad: Math.atan(0.3) + 2e-5, muKinetic: 0.3 })), d = run.result.data as F01Data;
    expect([run.result.status, d.state, d.queryEndS, d.events]).toEqual(['valid', 'sliding-down', 60, []]);
    expect(d.timeToRunEndS!).toBeGreaterThan(60);
    expect(M.query(run, 60).status).toBe('valid');
    expect(M.query(run, 60.001).status).toBe('unsupported');
  });
  it('the same input gives the same answer, and the input is not changed', () => {
    const p = Object.freeze(at({ effortN: 50 }));
    expect(M.solve(snapshot(p))).toEqual(M.solve(snapshot(p)));
    expect(M.model.kind).toBe('swept');
  });
});

describe('input rules and refusals that the fixtures do not cover', () => {
  const refusal = (raw: unknown) => { const r = M.validate(raw); if (r.ok) throw new Error('accepted'); expect(r.diagnostics).toHaveLength(1); return [r.diagnostics[0]!.code, ...r.diagnostics[0]!.fields]; };
  it('accepts both ends of every range and refuses the next step out', () => {
    for (const [key, { min, max }] of Object.entries(M.F01_LIMITS)) for (const [end, step] of [[min, -1], [max, 1]] as const) {
      const base = key === 'muStatic' ? { muKinetic: 0 } : {};
      expect(M.validate({ ...P, ...base, [key]: end }).ok, `${key} ${end}`).toBe(true);
      const beyond = end + step * 1e-6 * Math.max(1, Math.abs(end));
      const code = key === 'massKg' && beyond <= 0 ? 'f01.mass-not-positive' : key === 'muStatic' && beyond < 0 ? 'f01.mu-negative' : 'f01.out-of-range';
      expect(refusal({ ...P, ...base, [key]: beyond })[0], `${key} ${beyond}`).toBe(code);
    }
  });
  it('returns one code in the order of SSOT 2.6', () => {
    expect(refusal({ ...P, massKg: -1, muStatic: NaN })).toEqual(['f01.not-valid', 'muStatic']);
    expect(refusal({ ...P, massKg: 0, muStatic: -1 })).toEqual(['f01.mass-not-positive', 'massKg']);
    expect(refusal({ ...P, muStatic: -1, muKinetic: -2, slopeRad: 9 })).toEqual(['f01.mu-negative', 'muStatic', 'muKinetic']);
    expect(refusal({ ...P, muKinetic: 0.4, slopeRad: 9 })).toEqual(['f01.kinetic-above-static', 'muKinetic', 'muStatic']);
    expect(refusal({ ...P, muStatic: 2, muKinetic: 1.8 })).toEqual(['f01.out-of-range', 'muStatic']);
    expect(refusal({ ...P, runLengthM: 0, massKg: 1001 })).toEqual(['f01.out-of-range', 'massKg']);
  });
  it('refuses wrong types, a wrong mode, a missing force, unknown keys and things that are not records', () => {
    expect(refusal({ ...P, massKg: '40' })).toEqual(['f01.not-valid', 'massKg']);
    expect(refusal({ ...P, effortMode: 'push' })).toEqual(['f01.not-valid', 'effortMode']);
    const without = noForce(P);
    expect(refusal(without)).toEqual(['f01.not-valid', 'effortN']);
    expect(refusal({ ...without, effortMode: 'limit-down', effortN: undefined })).toEqual(['f01.not-valid', 'effortN']);
    expect(refusal({ ...P, extra: 1 })).toEqual(['f01.not-valid', 'extra']);
    for (const raw of [null, undefined, 3, 'x', []]) expect(refusal(raw)).toEqual(['f01.not-valid', 'parametersSI']);
    expect(M.validate({ ...P, massKg: 0 })).toMatchObject({ diagnostics: [{ message: 'The mass must be more than zero.' }] });
    expect(M.validate({ ...P, slopeRad: 2 })).toMatchObject({ diagnostics: [{ message: 'Choose a slope from 0 to 60 degrees.' }] });
    expect(M.validate({ ...P, massKg: NaN })).toMatchObject({ diagnostics: [{ message: 'Enter a number for mass.' }] });
    expect(M.validate({ ...P, extra: 1 })).toMatchObject({ diagnostics: [{ message: 'This file has a value the lab cannot use: extra.' }] });
  });
  it('keeps no minus zero from the input', () => {
    const r = M.validate(at({ slopeRad: -0, muStatic: -0, muKinetic: -0, effortN: -0, effortAngleRad: -0 }));
    expect(r.ok && Object.values(r.value).some((v) => Object.is(v, -0))).toBe(false);
  });
  it('refuses a snapshot of another model, version, convention or solver setting', () => {
    const good = snapshot(P);
    for (const other of [{ ...good, topicId: 'F02' }, { ...good, modelId: 'x' }, { ...good, modelVersion: '0.2.0' }, { ...good, schemaVersion: 2 }, { ...good, conventionId: 'G-xy-ccw-v1' }, { ...good, solverConfig: { method: 'x' } }, { ...good, extra: 1 }]) {
      const r = M.solve(other as Snapshot<F01Input>);
      expect([r.status, r.diagnostics.map((d) => d.code), r.data]).toEqual(['unsupported', ['f01.unsupported-snapshot'], undefined]);
    }
  });
  it('lifts-before-holding: a pull between 90 - alpha and 90 - phi_s degrees', () => {
    const p = at({ effortAngleRad: 72 * RAD });
    expect(solved(p).effortLimitDownN).toMatchObject({ status: 'infeasible', code: 'f01.lifts-before-holding' });
    const r = M.solve(snapshot({ ...noForce(p), effortMode: 'limit-down' }));
    expect([r.status, r.diagnostics.map((d) => d.code)]).toEqual(['infeasible', ['f01.lifts-before-holding']]);
  });
  it('a smooth ramp with the push straight into it, and a level ramp with the pull straight off it, give no holding force', () => {
    const smooth = at({ muStatic: 0, muKinetic: 0, effortAngleRad: -Math.PI / 2 });
    expect(solved(smooth).effortLimitDownN).toMatchObject({ status: 'singular', code: 'f01.push-into-surface' });
    expect(solved(smooth).normalAtLimitDownN.status).toBe('singular');
    expect(solved(at({ slopeRad: 0, effortAngleRad: -Math.PI / 2 })).effortLimitDownN).toMatchObject({ status: 'infeasible', code: 'f01.lifts-before-holding' });
    expect(solved(at({ effortAngleRad: -Math.PI / 2 })).effortLimitDownN.status).toBe('valid');
  });
  it('query refuses a time that is not a number or outside the run, and a run that failed', () => {
    const run = runOf(P), end = (run.result.data as F01Data).timeToRunEndS!;
    for (const t of [NaN, Infinity, -Infinity]) expect(M.query(run, t)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'f01.not-valid' }] });
    expect(M.query(run, -1e-9)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f01.time-out-of-range' }] });
    expect(M.query(run, end + 1e-9).status).toBe('unsupported');
    let summed = 0;
    for (let i = 0; i <= 100; i++) summed = i * (end / 100);
    expect(M.query(run, summed).status).toBe('valid');
    const lost = runOf(at({ effortN: 900, effortAngleRad: Math.PI / 2 }));
    expect(M.query(lost, 0)).toEqual({ status: 'infeasible', diagnostics: lost.result.diagnostics });
  });
  it('perWeight refuses what is outside its domain', () => {
    const code = (...args: [number, number, number]) => { const r = M.perWeight(...args); expect([r.status, r.data]).toEqual(['invalid-input', undefined]); return [r.diagnostics[0]!.code, ...r.diagnostics[0]!.fields]; };
    expect(code(NaN, 0.3, 0)).toEqual(['f01.not-valid', 'slopeRad']);
    expect(code(0.1, Infinity, 0)).toEqual(['f01.not-valid', 'muStatic']);
    expect(code(0.1, -0.1, 0)).toEqual(['f01.mu-negative', 'muStatic']);
    expect(code(1.1, 0.3, 0)).toEqual(['f01.out-of-range', 'slopeRad']);
    expect(code(-0.1, 0.3, 0)).toEqual(['f01.out-of-range', 'slopeRad']);
    expect(code(0.1, 1.6, 0)).toEqual(['f01.out-of-range', 'muStatic']);
    expect(code(0.1, 0.3, 1.6)).toEqual(['f01.out-of-range', 'effortAngleRad']);
  });
  it('perWeight times the weight is what solve gives', () => {
    for (const p of grid) {
      const d = solved({ ...p, effortN: 0 }), r = per(p.slopeRad, p.muStatic, p.effortAngleRad), weight = p.massKg * p.gravityMPerS2;
      const pairs = [[r.effortStartUpPerWeight, d.effortStartUpN], [r.normalAtStartUpPerWeight, d.normalAtStartUpN], [r.effortLimitDownPerWeight, d.effortLimitDownN], [r.normalAtLimitDownPerWeight, d.normalAtLimitDownN], [r.leastEffortPerWeight, d.leastEffortStartUpN], [r.normalAtLeastEffortPerWeight, d.normalAtLeastEffortN], [r.horizontalStartUpPerWeight, d.horizontalStartUpN], [r.horizontalLimitDownPerWeight, d.horizontalLimitDownN]] as const;
      for (const [unit, newtons] of pairs) {
        expect(unit.status).toBe(newtons.status);
        if (unit.status === 'valid' && newtons.status === 'valid') near(newtons.valueSI, weight * unit.valueSI, 1e-9 * weight, 1e-9, 'per weight');
      }
      if (d.state !== 'sliding-up' && d.state !== 'impending-up') expect(r.noPushState).toBe(solved({ ...p, effortN: 0, effortAngleRad: 0 }).state);
    }
  });
});
