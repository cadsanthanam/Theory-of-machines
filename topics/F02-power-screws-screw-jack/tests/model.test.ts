// F02 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Run, Snapshot } from '../../../src/shared/scientific-run';
import { F01_LIMITS, MODEL_VERSION as F01_VERSION, perWeight, solveBlock } from '../../F01-friction-inclined-plane/model';
import * as M from '../model';
import type { F02Data, F02Input, Quantity } from '../model';
import { screwRun } from '../run';

interface Entry { output?: string; value?: number | string; unit?: string; atol?: number; rtol?: number; source: string; status?: string; code?: string; atPsiRad?: number; agreesWith?: string }
interface Case {
  label: string; inputs: Record<string, unknown>; query: number[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
}
interface Named { property: string; value?: number; unit?: string; atol?: number; rtol?: number; source: string }
interface Point { leadAngleRad: number; value: number; unit: string; atol: number; rtol: number; source: string }
interface Fixture extends Case {
  id: string; purpose: string; variants?: Case[]; properties?: Named[]; sweep?: Point[];
  sweepGrid?: { muThread: string; leadAngleDeg: string; stop: string; source: string };
}
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { topicId: string; ssotRevision: string; fixtures: Fixture[] };
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'properties', 'sweep', 'sweepGrid'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'code', 'atPsiRad', 'agreesWith'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];
const DEG = Math.PI / 180;

/** Every output a fixture may name, with its unit. */
const UNITS: Record<string, string | undefined> = {
  threadState: undefined, jackState: undefined, noPushState: undefined,
  meanDiameterM: 'm', coreDiameterM: 'm', leadM: 'm', unwrappedBaseM: 'm', unwrappedSlopeLengthM: 'm', loadTravelM: 'm',
  leadAngleRad: 'rad', frictionAngleRad: 'rad', bestLeadAngleRad: 'rad',
  threadForceRaiseN: 'N', handleForceRaiseN: 'N', handleForceLowerN: 'N',
  threadTorqueRaiseNm: 'N.m', threadTorqueLowerNm: 'N.m', collarTorqueNm: 'N.m', totalTorqueRaiseNm: 'N.m', totalTorqueLowerNm: 'N.m', appliedTorqueNm: 'N.m',
  threadEfficiency: '1', overallEfficiency: '1', bestEfficiency: '1', efficiencyAtHoldingEdge: '1', horizontalStartUpPerWeight: '1', horizontalLimitDownPerWeight: '1',
  workInJ: 'J', workOnLoadJ: 'J', frictionWorkJ: 'J',
};

const inputOf = (c: { inputs: Record<string, unknown> }) => Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F02Input;
const snapshot = (parametersSI: F02Input): Snapshot<F02Input> =>
  ({ topicId: 'F02', modelId: 'f02-square-screw', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-xy-ccw-v1', parametersSI, solverConfig: { modelF01: '0.1.0' } });
const runOf = (p: F02Input): Run<F02Input, F02Data> => ({ runId: 'test', input: snapshot(p), result: M.solve(snapshot(p)) });
const solved = (p: F02Input): F02Data => {
  const r = M.solve(snapshot(p));
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const sampled = (run: Run<F02Input, F02Data>, psi: number) => {
  const r = M.query(run, psi);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const value = (q: Quantity | number | undefined): number => {
  if (typeof q === 'number') return q;
  if (!q || q.status !== 'valid') throw new Error(`not a valid number: ${JSON.stringify(q)}`);
  return q.valueSI;
};
const near = (got: number, want: number, atol: number, rtol: number, what: string) =>
  expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(atol + rtol * Math.abs(want));
/** The same number up to rounding, for property tests. */
const same = (got: number, want: number, what = '', scale = 0) => near(got, want, 1e-12 + 1e-11 * scale, 1e-9, what);
const minusZeros = (o: object) => Object.entries(o).filter(([, v]) => Object.is(v, -0) || (v !== null && typeof v === 'object' && Object.is((v as { valueSI?: unknown }).valueSI, -0))).map(([k]) => k);

/** One expected entry against one output value. */
function check(got: unknown, e: Entry, what: string): void {
  if (e.status !== undefined && e.status !== 'valid') {
    expect(e.unit, `${what} unit`).toBeUndefined();
    expect(got, what).toMatchObject({ valueSI: null, status: e.status, code: e.code });
    expect((got as { reason: string }).reason.length, what).toBeGreaterThan(10);
    return;
  }
  expect(e.unit, `${what} unit`).toBe(UNITS[e.output!]);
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

const seen = { fixtures: new Set<string>(), cases: 0, entries: 0, named: 0, points: 0 };

/** F02-F35: the arguments of F01's perWeight, with the load and mean diameter of the thread that consumes it. */
function checkConsumption(c: Case, where: string): void {
  expect(Object.keys(c.inputs).sort(), where).toEqual(['effortAngleRad', 'loadN', 'meanDiameterM', 'muStatic', 'slopeRad']);
  expect(c.query, where).toBeNull();
  const { slopeRad, muStatic, effortAngleRad, loadN, meanDiameterM } = c.inputs as Record<string, number>;
  const r = perWeight(slopeRad!, muStatic!, effortAngleRad!);
  expect(r.status, where).toBe(c.expectedStatus.status);
  expect(c.expectedStatus.code, where).toBeNull();
  // The thread of the Experiment preset whose one turn is that slope.
  const starts = Math.round((Math.tan(slopeRad!) * Math.PI * meanDiameterM!) / M.F02_DEFAULT_INPUT.pitchM);
  const screw = solved({ ...M.F02_DEFAULT_INPUT, loadN: loadN!, muThread: muStatic!, starts });
  same(screw.meanDiameterM, meanDiameterM!, where);
  same(screw.leadAngleRad, slopeRad!, where);
  for (const e of c.expected) {
    if (e.agreesWith !== undefined) expect(e.agreesWith, where).toMatch(/^f01:L\d+$/);
    const data = (e.output!.startsWith('threadTorque') ? screw : r.data) as unknown as Record<string, unknown>;
    check(data[e.output!], e, `${where} ${e.output}`);
    seen.entries++;
  }
  seen.cases++;
}

function checkCase(id: string, c: Case): void {
  const where = `${id} "${c.label}"`;
  expect(unknownKeys(c, FIXTURE_KEYS), where).toEqual([]);
  for (const e of c.expected) {
    expect(unknownKeys(e, ENTRY_KEYS), where).toEqual([]);
    if (e.output !== undefined) expect(Object.keys(UNITS), where).toContain(e.output);
    else expect(e.atPsiRad, `${where}: an entry with no output must be a query angle`).toBeDefined();
  }
  expect(unknownKeys(c.expectedStatus, ['status', 'code', 'source', 'field']), where).toEqual([]);
  if ('slopeRad' in c.inputs) return checkConsumption(c, where);

  const input = inputOf(c), run = runOf(input), r = run.result;
  expect(r.status, where).toBe(c.expectedStatus.status);
  expect(r.diagnostics.map((d) => d.code), where).toEqual(c.expectedStatus.code === null ? [] : [c.expectedStatus.code]);
  if (c.expectedStatus.field !== undefined) expect(r.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  for (const d of r.diagnostics) expect(d.message.length, where).toBeGreaterThan(10);
  const checked = M.validate(input);
  if (r.status === 'invalid-input') {
    expect(checked, where).toEqual({ ok: false, diagnostics: r.diagnostics });
    expect(r.data, where).toBeUndefined();
  } else expect(checked, where).toEqual({ ok: true, value: input });
  const data = (r.data ?? {}) as unknown as Record<string, unknown>;

  for (const e of c.expected.filter((x) => x.atPsiRad === undefined)) { check(data[e.output!], e, `${where} ${e.output}`); seen.entries++; }

  const turned = c.expected.filter((e) => e.atPsiRad !== undefined), used = new Set<Entry>();
  for (const psi of c.query ?? []) {
    const entries = turned.filter((e) => e.atPsiRad === psi);
    expect(entries.length, `${where} query ${psi} has no expected entry`).toBeGreaterThan(0);
    const sample = M.query(run, psi), what = `${where} query psi=${psi}`;
    for (const e of entries) {
      used.add(e);
      expect(sample.status, what).toBe(e.status ?? 'valid');
      expect(sample.diagnostics.map((d) => d.code), what).toEqual(e.code === undefined ? [] : [e.code]);
      if (e.output !== undefined) check((sample.data as unknown as Record<string, unknown>)[e.output], e, `${what} ${e.output}`);
      else expect(sample.data, what).toBeUndefined();
      seen.entries++;
    }
  }
  expect(used.size, `${where}: an entry at an angle that no query asks for`).toBe(turned.length);
  seen.cases++;
}

/** A thread of four starts whose lead angle is the one given (up to rounding). */
function threadAt(leadAngleRad: number, patch: Partial<F02Input>): F02Input {
  const t = Math.tan(leadAngleRad), outsideDiameterM = t < 0.1 ? 0.2 : 0.06;
  return { ...M.F02_DEFAULT_INPUT, starts: 4, outsideDiameterM, pitchM: (Math.PI * outsideDiameterM * t) / (4 + (Math.PI * t) / 2), ...patch };
}

/** The sweep of F29 over mu and the lead angle, through `solve`: the best thread that holds, and the best jack on its holding edge. */
let sweepResult: { holding: number; edge: number; holdingCount: number; edgeCount: number } | undefined;
function sweep() {
  if (sweepResult) return sweepResult;
  const out = { holding: 0, edge: 0, holdingCount: 0, edgeCount: 0 };
  for (let k = 1; k <= 100; k++) {
    const muThread = 0.01 * k, phi = Math.atan(muThread);
    for (let j = 1; j <= 399; j++) {
      const lead = ((89 * j) / 400) * DEG;
      if (lead + phi >= Math.PI / 2) break;
      // Beyond the steepest thread of the model no thread holds (phi is at most 45 deg), and the best jack is near the edge lead = phi.
      if (lead > M.LEAD_ANGLE_MAX_RAD) break;
      const input = threadAt(lead, { loadN: 1000, muThread }), bare = solved(input);
      if (lead < phi) {
        expect(bare.threadState).toBe('self-locking');
        out.holding = Math.max(out.holding, value(bare.threadEfficiency));
        out.holdingCount++;
        continue;
      }
      // A collar that takes exactly the holding-back torque puts the jack on its holding edge.
      const jack = solved({ ...input, collar: 'given', collarFrictionRadiusM: 0.2, collarMu: -bare.threadTorqueLowerNm / (1000 * 0.2) });
      expect(jack.jackState).toBe('edge');
      out.edge = Math.max(out.edge, value(jack.overallEfficiency));
      out.edgeCount++;
    }
  }
  sweepResult = out;
  return out;
}

/** The same case without its collar: the two collar keys are removed, not set to undefined, which the model refuses. */
const threadOnly = (p: F02Input): F02Input => ({ ...Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'collarMu' && k !== 'collarFrictionRadiusM')), collar: 'none' }) as unknown as F02Input;
/** Every fixture case the model solves. */
const solvable = () => fixtures.flatMap(casesOf).filter((c) => !('slopeRad' in c.inputs) && c.expectedStatus.status === 'valid').map(inputOf);
const frictionWorkNeverNegative = (p: F02Input) => {
  for (const operation of ['raise', 'lower'] as const) {
    const run = runOf({ ...p, operation });
    if (run.result.status !== 'valid') continue;
    for (let i = 0; i <= 8; i++) expect(sampled(run, (i * M.TURN_RAD) / 8).frictionWorkJ).toBeGreaterThanOrEqual(0);
  }
};

/** How each named property is found from the model. A property with a value returns it; a rule asserts itself and returns null. */
const PROPERTIES: Record<string, (f: Fixture) => number | null> = {
  'level push on the thread when lowering, in the lowering sense': (f) => solved(inputOf(f)).threadForceLowerN,
  'normal force on the thread, raising': (f) => value(solved(inputOf(f)).threadNormalRaiseN),
  'friction force on the thread, raising': (f) => value(solved(inputOf(f)).threadFrictionRaiseN),
  'normal force on the thread, lowering': (f) => solved(inputOf(f)).threadNormalLowerN,
  'friction force on the thread, lowering': (f) => solved(inputOf(f)).threadFrictionLowerN,
  'lead that puts the preset mean diameter 27 mm on the holding edge': (f) => {
    const d = solved(inputOf(f)), lead = d.unwrappedBaseM * Math.tan(d.frictionAngleRad);
    const onEdge = solved({ ...inputOf(f), pitchM: lead, outsideDiameterM: 0.027 + lead / 2 });
    same(onEdge.meanDiameterM, 0.027);
    expect([onEdge.threadState, onEdge.threadTorqueLowerNm]).toEqual(['edge', 0]);
    return onEdge.leadM * 1000;
  },
  'the two inputs give identical torques, lead angle, state and efficiency': (f) => {
    const [a, b] = casesOf(f).map((c) => solved(inputOf(c)));
    expect(casesOf(f)).toHaveLength(2);
    expect(b!.threadState).toBe(a!.threadState);
    for (const k of ['leadAngleRad', 'threadTorqueLowerNm'] as const) same(b![k], a![k], k);
    for (const k of ['threadTorqueRaiseNm', 'threadEfficiency'] as const) same(value(b![k]), value(a![k]), k);
    return null;
  },
  'collar friction radius used': (f) => {
    const p = inputOf(f), radius = -solved(threadOnly(p)).threadTorqueLowerNm / (p.collarMu! * p.loadN);
    same(radius, p.collarFrictionRadiusM!);
    return radius * 1000;
  },
  'raising torque exceeds lowering torque (thread only) in every valid case': () => {
    const all = solvable();
    expect(all.length).toBeGreaterThan(30);
    for (const p of all) {
      const d = solved(p);
      if (d.threadTorqueRaiseNm.status === 'valid') expect(d.threadTorqueRaiseNm.valueSI).toBeGreaterThan(d.threadTorqueLowerNm);
    }
    return null;
  },
  'friction work is never negative at any query': () => { solvable().forEach(frictionWorkNeverNegative); return null; },
  'largest efficiency of a thread that holds, sweep': () => { expect(sweep().holdingCount).toBeGreaterThan(5000); return sweep().holding; },
  'largest overall efficiency of a jack on its holding edge, sweep': () => { expect(sweep().edgeCount).toBeGreaterThan(5000); return sweep().edge; },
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

function checkSweep(f: Fixture): void {
  const mu = (f.inputs as unknown as F02Input).muThread, best = value(solved(inputOf(f)).bestLeadAngleRad);
  expect(f.sweepGrid).toMatchObject({ muThread: '0.01 * k for k = 1 to 100', leadAngleDeg: '89 * j / 400 for j = 1 to 399', stop: 'for each muThread, stop where lead angle + friction angle reaches 90 deg' });
  expect(f.sweep).toHaveLength(7);
  f.sweep!.forEach((point, i) => {
    expect(unknownKeys(point, ['leadAngleRad', 'value', 'unit', 'atol', 'rtol', 'source'])).toEqual([]);
    const efficiency = M.threadEfficiencyAt(point.leadAngleRad, mu);
    expect([efficiency.status, efficiency.unitSI]).toEqual(['valid', point.unit]);
    near(value(efficiency), point.value, point.atol, point.rtol, `sweep ${i}`);
    if (point.leadAngleRad <= M.LEAD_ANGLE_MAX_RAD) near(value(solved(threadAt(point.leadAngleRad, { muThread: mu })).threadEfficiency), point.value, point.atol, point.rtol, `solve ${i}`);
    const before = f.sweep![i - 1];
    if (before) {
      if (point.leadAngleRad < best) expect(value(efficiency)).toBeGreaterThan(before.value);
      else if (before.leadAngleRad > best) expect(value(efficiency)).toBeLessThan(before.value);
    }
    seen.points++;
  });
}

describe('every fixture of draft/fixtures.json', () => {
  it('is the F02 file of this revision, with unique ids', () => {
    expect([file.topicId, file.ssotRevision]).toEqual(['F02', '0.3']);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 36 }, (_, i) => `F02-F${i}`));
  });
  for (const f of fixtures) it(`${f.id}: ${f.purpose}`, () => {
    casesOf(f).forEach((c) => checkCase(f.id, c));
    expect(f.sweep === undefined).toBe(f.sweepGrid === undefined);
    if (f.sweep) checkSweep(f);
    for (const n of f.properties ?? []) checkNamed(f, n);
    seen.fixtures.add(f.id);
  }, 60_000);
  it('has exercised every fixture, case, expected entry, property and sweep point', () => {
    const all = fixtures.flatMap(casesOf);
    expect([...seen.fixtures]).toEqual(fixtures.map((f) => f.id));
    expect([seen.fixtures.size, seen.cases, seen.entries]).toEqual([36, all.length, all.reduce((n, c) => n + c.expected.length, 0)]);
    expect(seen.named).toBe(fixtures.reduce((n, f) => n + (f.properties?.length ?? 0), 0));
    expect(seen.points).toBe(fixtures.reduce((n, f) => n + (f.sweep?.length ?? 0), 0));
    console.log(`F02 fixtures ${seen.fixtures.size}/36, cases ${seen.cases} (${all.length - 36} variants), entries ${seen.entries}, properties ${seen.named}, sweep points ${seen.points}, sweep grid ${sweep().holdingCount} holding and ${sweep().edgeCount} on the edge`);
  });
});

const P = M.F02_DEFAULT_INPUT;
const at = (patch: Partial<F02Input>): F02Input => ({ ...P, ...patch });
const COLLAR: Partial<F02Input> = { collar: 'given', collarMu: 0.12, collarFrictionRadiusM: 0.02 };
const LOADS = [1, 8000, 1_000_000];
/** [outside diameter, pitch, starts], from the flattest thread to a steep one. */
const THREADS = [[0.2, 0.0005, 1], [0.005, 0.0005, 1], [0.03, 0.006, 1], [0.03, 0.006, 2], [0.03, 0.006, 3], [0.2, 0.05, 4], [0.05, 0.02, 1], [0.007, 0.005, 4]] as const;
const MUS = [0, 0.001, 0.05, 0.15, 0.3, 0.6, 1];
const COLLARS: Partial<F02Input>[] = [{ collar: 'none' }, { collar: 'given', collarMu: 0, collarFrictionRadiusM: 0.001 }, COLLAR, { collar: 'given', collarMu: 1, collarFrictionRadiusM: 0.2 }];
const grid = LOADS.flatMap((loadN) => THREADS.flatMap(([outsideDiameterM, pitchM, starts]) => MUS.flatMap((muThread) => COLLARS.map((collar) => at({ loadN, outsideDiameterM, pitchM, starts, muThread, ...collar })))));
const bare = grid.filter((p) => p.collar === 'none');

describe('properties (SSOT 5.2)', () => {
  it('raising takes more torque than lowering, and nothing is minus zero', () => {
    for (const p of grid) {
      const d = solved(p);
      expect(minusZeros(d)).toEqual([]);
      if (d.threadTorqueRaiseNm.status !== 'valid') continue;
      expect(d.threadTorqueRaiseNm.valueSI).toBeGreaterThan(d.threadTorqueLowerNm);
    }
  });
  it('the thread state is F01\'s state with no push at the lead angle, and without a collar the jack state follows it', () => {
    const states = { held: 'self-locking', 'impending-down': 'edge', 'sliding-down': 'overhauling' } as Record<string, string>;
    const jacks = { 'self-locking': 'holds', edge: 'edge', overhauling: 'runs-back' } as const;
    for (const p of bare) {
      const d = solved(p);
      const block = solveBlock({ massKg: 40, slopeRad: d.leadAngleRad, muStatic: p.muThread, muKinetic: p.muThread, effortMode: 'given', effortN: 0, effortAngleRad: 0, gravityMPerS2: 9.81, runLengthM: 2 });
      expect(d.threadState).toBe(states[(block.data as { state: string }).state]);
      expect(d.jackState).toBe(jacks[d.threadState]);
    }
  });
  it('the edge is lead angle = friction angle, where lowering takes no torque; either side of it the torque changes sign', () => {
    for (const [outsideDiameterM, pitchM, starts] of THREADS) {
      const thread = at({ outsideDiameterM, pitchM, starts }), mu = Math.tan(solved(thread).leadAngleRad);
      if (mu > 1) continue;
      const edge = solved({ ...thread, muThread: mu });
      expect([edge.threadState, edge.jackState, edge.threadTorqueLowerNm, edge.threadForceLowerN, edge.handleForceLowerN]).toEqual(['edge', 'edge', 0, 0, 0]);
      same(edge.leadAngleRad, edge.frictionAngleRad);
      const holds = solved({ ...thread, muThread: mu + 1e-9 }), runs = solved({ ...thread, muThread: mu - 1e-9 });
      expect([holds.threadState, holds.threadTorqueLowerNm > 0, runs.threadState, runs.threadTorqueLowerNm < 0]).toEqual(['self-locking', true, 'overhauling', true]);
      // With a collar of no friction the jack is the thread.
      const idle = solved({ ...thread, muThread: mu, collar: 'given', collarMu: 0, collarFrictionRadiusM: 0.02 });
      expect([idle.jackState, idle.totalTorqueLowerNm]).toEqual(['edge', 0]);
    }
  });
  it('a collar adds its torque both ways and never turns a jack that holds into one that runs back', () => {
    for (const p of grid.filter((q) => q.collar === 'given')) {
      const d = solved(p), thread = solved(threadOnly(p));
      same(d.collarTorqueNm!, p.collarMu! * p.loadN * p.collarFrictionRadiusM!);
      same(d.totalTorqueLowerNm!, thread.threadTorqueLowerNm + d.collarTorqueNm!, 'lower', p.loadN * 1e-3);
      expect(d.totalTorqueRaiseNm!.status).toBe(thread.threadTorqueRaiseNm.status);
      if (d.totalTorqueRaiseNm!.status === 'valid') {
        same(d.totalTorqueRaiseNm!.valueSI, value(thread.threadTorqueRaiseNm) + d.collarTorqueNm!);
        same(value(d.overallEfficiency), (value(thread.threadEfficiency) * value(thread.threadTorqueRaiseNm)) / d.totalTorqueRaiseNm!.valueSI);
      }
      if (thread.jackState === 'holds') expect(d.jackState).not.toBe('runs-back');
    }
  });
  it('omits the collar quantities when there is no collar', () => {
    for (const k of ['collarTorqueNm', 'totalTorqueRaiseNm', 'totalTorqueLowerNm', 'overallEfficiency']) expect(solved(P)).not.toHaveProperty(k);
  });
  it('the forces on the thread balance the load along the axis and give the level push', () => {
    for (const p of bare) {
      const d = solved(p), c = Math.cos(d.leadAngleRad), s = Math.sin(d.leadAngleRad);
      // lowering: friction acts up the ramp
      same(d.threadNormalLowerN * c + d.threadFrictionLowerN * s, p.loadN, 'axis, lowering');
      same(d.threadFrictionLowerN * c - d.threadNormalLowerN * s, d.threadForceLowerN, 'push, lowering', p.loadN);
      same(d.threadTorqueLowerNm, (d.threadForceLowerN * d.meanDiameterM) / 2);
      if (d.threadForceRaiseN.status !== 'valid') continue;
      const n = value(d.threadNormalRaiseN), f = value(d.threadFrictionRaiseN);
      same(n * c - f * s, p.loadN, 'axis, raising', n);
      same(n * s + f * c, d.threadForceRaiseN.valueSI, 'push, raising');
    }
  });
  it('friction work is never negative, and the query is the closed form over the turn', () => {
    let runs = 0;
    for (const p of grid) for (const operation of ['raise', 'lower'] as const) {
      const run = runOf({ ...p, operation });
      if (run.result.status !== 'valid') continue;
      runs++;
      const d = run.result.data, sign = operation === 'raise' ? 1 : -1, torque = value(d.appliedTorqueNm);
      expect(torque).toBe(operation === 'raise' ? value(d.totalTorqueRaiseNm ?? d.threadTorqueRaiseNm) : d.totalTorqueLowerNm ?? d.threadTorqueLowerNm);
      for (const k of [0, 1, 3, 8]) {
        const psi = (k * M.TURN_RAD) / 8, q = sampled(run, psi);
        expect(q.psiRad).toBe(psi);
        same(q.loadTravelM, (sign * d.leadM * k) / 8);
        same(q.workInJ, torque * psi);
        same(q.workOnLoadJ, p.loadN * q.loadTravelM);
        expect(q.frictionWorkJ).toBeGreaterThanOrEqual(0);
        if (p.muThread > 0 || (d.collarTorqueNm ?? 0) > 0) expect(k === 0 || q.frictionWorkJ > 0).toBe(true);
        else expect(q.frictionWorkJ).toBe(0);
        if (d.collarTorqueNm === undefined) expect(q).not.toHaveProperty('collarWorkJ');
        else same(q.collarWorkJ!, d.collarTorqueNm * psi);
        expect(minusZeros(q)).toEqual([]);
      }
    }
    expect(runs).toBeGreaterThan(1000);
  });
  it('the efficiency is work on the load over work in, is tan(lead) / tan(lead + friction angle), and is at most the best', () => {
    for (const p of bare) {
      const d = solved(p);
      if (d.threadEfficiency.status !== 'valid') continue;
      const eta = d.threadEfficiency.valueSI;
      same(eta, (p.loadN * d.leadM) / (M.TURN_RAD * value(d.threadTorqueRaiseNm)));
      same(eta, Math.tan(d.leadAngleRad) / Math.tan(d.leadAngleRad + d.frictionAngleRad));
      if (p.muThread === 0) expect(eta).toBe(1);
      else expect(eta).toBeLessThanOrEqual(value(d.bestEfficiency) * (1 + 1e-12));
      if (d.threadState === 'self-locking') expect(eta).toBeLessThan(0.5);
    }
    for (const mu of MUS.filter((m) => m > 0)) {
      const d = solved(at({ muThread: mu })), best = value(d.bestEfficiency);
      same(value(M.threadEfficiencyAt(value(d.bestLeadAngleRad), mu)), best);
      for (let deg = 0; deg < 90; deg += 0.1) {
        const eta = M.threadEfficiencyAt(deg * DEG, mu);
        if (eta.status === 'valid') expect(eta.valueSI).toBeLessThanOrEqual(best * (1 + 1e-12));
      }
    }
  });
  it('a jack with its collar that holds, or is on its edge, is less than half efficient', () => {
    let jacks = 0;
    for (const p of grid) {
      const d = solved(p);
      if (d.jackState === 'runs-back' || d.overallEfficiency?.status !== 'valid') continue;
      jacks++;
      // one half is reached only on the holding edge of a smooth thread
      if (p.muThread === 0) expect(d.overallEfficiency.valueSI).toBeLessThanOrEqual(0.5 * (1 + 1e-12));
      else expect(d.overallEfficiency.valueSI).toBeLessThan(0.5);
    }
    expect(jacks).toBeGreaterThan(100);
  });
  it('the load scales every torque and force and changes no angle, state or efficiency', () => {
    for (const p of bare.filter((q) => q.loadN === 8000)) for (const collar of [{}, COLLAR]) {
      const a = solved({ ...p, ...collar }), b = solved({ ...p, ...collar, loadN: 24000 });
      expect([b.threadState, b.jackState]).toEqual([a.threadState, a.jackState]);
      for (const [k, v] of Object.entries(a) as [keyof F02Data, unknown][]) {
        if (typeof v === 'string') continue;
        const x = v as Quantity | number, y = b[k] as Quantity | number;
        if (typeof x !== 'number' && x.status !== 'valid') { expect((y as Quantity).status, k).toBe(x.status); continue; }
        const unit = typeof x === 'number' ? k : x.unitSI, scales = /N$|Nm$|N\.m/.test(unit);
        same(value(y), (scales ? 3 : 1) * value(x), k, scales ? p.loadN : 0);
      }
    }
  });
  it('the outputs depend on the outside diameter, pitch and starts only through the mean diameter and the lead', () => {
    const pairs = [[[0.05, 0.02, 1], [0.045, 0.01, 2]], [[0.03, 0.006, 2], [0.033, 0.012, 1]], [[0.03, 0.006, 3], [0.036, 0.018, 1]], [[0.03, 0.012, 1], [0.027, 0.006, 2]]] as const;
    for (const [one, two] of pairs) for (const operation of ['raise', 'lower', 'let-go'] as const) {
      const solve = ([outsideDiameterM, pitchM, starts]: readonly [number, number, number]) => solved(at({ outsideDiameterM, pitchM, starts, operation, ...COLLAR }));
      const a = solve(one), b = solve(two);
      for (const [k, v] of Object.entries(a) as [keyof F02Data, unknown][]) {
        if (k === 'coreDiameterM') continue;
        if (typeof v === 'string') expect(b[k]).toBe(v);
        else same(value(b[k] as Quantity | number), value(v as Quantity | number), k);
      }
    }
  });
  it('the same input gives the same answer, the input is not changed, and solve is the model\'s entry', () => {
    const p = Object.freeze(at({ operation: 'raise' }));
    expect(M.solve(snapshot(p))).toEqual(M.solve(snapshot(p)));
    expect(M.solve(snapshot(p))).toEqual(M.solveScrew(p));
    expect([M.model.kind, M.model.solve, M.model.query, M.model.validate]).toEqual(['swept', M.solve, M.query, M.validate]);
  });
});

describe('input rules and refusals that the fixtures do not cover', () => {
  const refusal = (raw: unknown) => { const r = M.validate(raw); if (r.ok) throw new Error('accepted'); expect(r.diagnostics).toHaveLength(1); return [r.diagnostics[0]!.code, ...r.diagnostics[0]!.fields]; };
  const collared = at(COLLAR);
  it('accepts both ends of every range and refuses the next step out', () => {
    /** What keeps the cross-field rules met at an end of a range. */
    const beside: Record<string, Partial<F02Input>> = { outsideDiameterM: { pitchM: 0.001 }, pitchM: { outsideDiameterM: 0.2 } };
    for (const [key, { min, max }] of Object.entries(M.F02_LIMITS)) for (const [end, step] of [[min, -1], [max, 1]] as const) {
      const base = { ...collared, ...beside[key] };
      expect(M.validate({ ...base, [key]: end }).ok, `${key} ${end}`).toBe(true);
      const beyond = key === 'starts' ? end + step : end + step * 1e-6 * Math.max(end, 1e-3);
      const code = key === 'loadN' && beyond <= 0 ? 'f02.load-not-positive' : (key === 'muThread' || key === 'collarMu') && beyond < 0 ? 'f02.mu-negative' : 'f02.out-of-range';
      expect(refusal({ ...base, [key]: beyond }), `${key} ${beyond}`).toEqual([code, key]);
    }
    expect(M.validate(at({ starts: 0 }))).toMatchObject({ diagnostics: [{ code: 'f02.out-of-range', message: 'Choose 1, 2, 3 or 4 starts.' }] });
  });
  it('takes a lead angle up to 60 degrees and a pitch below the outside diameter', () => {
    expect(M.LEAD_ANGLE_MAX_RAD).toBe(F01_LIMITS.slopeRad.max);
    expect(M.validate(threadAt(59.999 * DEG, {})).ok).toBe(true);
    expect(refusal(threadAt(60.001 * DEG, {}))).toEqual(['f02.lead-angle-too-steep', 'pitchM', 'starts', 'outsideDiameterM']);
    expect(refusal(at({ pitchM: 0.031 }))).toEqual(['f02.pitch-too-large', 'pitchM', 'outsideDiameterM']);
    expect(M.validate(at({ outsideDiameterM: 0.03, pitchM: 0.015 })).ok).toBe(true);
  });
  it('returns one code, in the order the model states', () => {
    expect(refusal(at({ loadN: -1, muThread: NaN }))).toEqual(['f02.not-valid', 'muThread']);
    expect(refusal(at({ loadN: 0, muThread: -1 }))).toEqual(['f02.load-not-positive', 'loadN']);
    expect(refusal(at({ ...COLLAR, muThread: -1, collarMu: -1, pitchM: 9 }))).toEqual(['f02.mu-negative', 'muThread', 'collarMu']);
    expect(refusal(at({ muThread: 2, pitchM: 0.04 }))).toEqual(['f02.out-of-range', 'muThread']);
    expect(refusal(at({ loadN: 2e6, handleLengthM: 3 }))).toEqual(['f02.out-of-range', 'loadN']);
  });
  it('refuses wrong types, wrong choices, unknown keys and things that are not records', () => {
    expect(refusal({ ...P, loadN: '8000' })).toEqual(['f02.not-valid', 'loadN']);
    expect(refusal({ ...P, operation: 'turn' })).toEqual(['f02.not-valid', 'operation']);
    expect(refusal({ ...P, collar: 'yes' })).toEqual(['f02.not-valid', 'collar']);
    expect(refusal({ ...P, collar: 'yes', collarMu: NaN })).toEqual(['f02.not-valid', 'collar', 'collarMu']);
    expect(refusal({ ...P, collarFrictionRadiusM: undefined })).toEqual(['f02.not-valid', 'collarFrictionRadiusM']);
    expect(refusal({ ...P, extra: 1 })).toEqual(['f02.not-valid', 'extra']);
    for (const raw of [null, undefined, 3, 'x', []]) expect(refusal(raw)).toEqual(['f02.not-valid', 'parametersSI']);
    const message = (raw: unknown) => { const r = M.validate(raw); return r.ok ? '' : r.diagnostics[0]!.message; };
    expect(message(at({ loadN: NaN }))).toBe('Enter a number for load.');
    expect(message(at({ starts: 1.5 }))).toBe('Choose 1, 2, 3 or 4 starts.');
    expect(message({ ...P, extra: 1 })).toBe('This file has a value the lab cannot use: extra.');
    expect(message(at({ collarMu: 0.1 }))).toBe('This file has a value the lab cannot use: collarMu.');
    expect(message(at({ handleLengthM: 3 }))).toBe('Choose a handle length from 50 to 2000 mm.');
  });
  it('keeps no minus zero from the input', () => {
    const r = M.validate(at({ ...COLLAR, muThread: -0, collarMu: -0 }));
    expect(r.ok && minusZeros(r.value)).toEqual([]);
  });
  it('refuses a snapshot of another model, version, convention or solver setting', () => {
    const good = snapshot(P);
    for (const other of [{ ...good, topicId: 'F01' }, { ...good, modelId: 'x' }, { ...good, modelVersion: '0.2.0' }, { ...good, schemaVersion: 2 }, { ...good, conventionId: 'G-xy-ccw-v1' }, { ...good, solverConfig: {} }, { ...good, solverConfig: { modelF01: '0.2.0' } }, { ...good, solverConfig: { modelF01: F01_VERSION, method: 'x' } }, { ...good, solverConfig: { method: 'x' } }, { ...good, extra: 1 }]) {
      const r = M.solve(other as Snapshot<F02Input>);
      expect([r.status, r.diagnostics.map((d) => d.code), r.data]).toEqual(['unsupported', ['f02.unsupported-snapshot'], undefined]);
    }
  });
  it('accepts the snapshot that a run records, with the F01 model version and nothing else', () => {
    const recorded = screwRun.snapshot(P);
    expect(recorded.solverConfig).toEqual({ modelF01: F01_VERSION });
    expect(M.solve(recorded)).toEqual(M.solveScrew(P));
    expect(M.solve(recorded).status).toBe('valid');
  });
  it('gives the lead that puts the thread on the holding edge: the fixture value at the jack', () => {
    const f7 = fixtures.find((f) => f.id === 'F02-F7')!, named = f7.properties!.find((n) => n.property.startsWith('lead that puts'))!;
    near(1000 * solved(inputOf(f7)).leadOnHoldingEdgeM, named.value!, named.atol!, named.rtol!, 'lead on the holding edge');
  });
  it('gives the state of a thread at the best lead angle from the fixtures angle, and none without friction', () => {
    for (const id of ['F02-F7', 'F02-F14']) {
      const f = fixtures.find((x) => x.id === id)!, best = f.expected.find((e) => e.output === 'bestLeadAngleRad')!.value as number;
      expect(best, id).toBeGreaterThan(Math.atan((f.inputs as unknown as F02Input).muThread));
      expect(solved(inputOf(f)).bestAngleThreadState, id).toBe('overhauling');
    }
    // At mu = tan 30 deg the best angle 45 deg - phi/2 is phi itself; rougher than that, the best thread holds.
    expect(solved(at({ muThread: Math.tan(30 * DEG) })).bestAngleThreadState).toBe('edge');
    expect(solved(at({ muThread: 1 })).bestAngleThreadState).toBe('self-locking');
    expect(solved(at({ muThread: 0 }))).not.toHaveProperty('bestAngleThreadState');
  });
  it('a thread that cannot raise the load: the raise run is singular, the others are valid', () => {
    const steep = at({ loadN: 1000, outsideDiameterM: 0.007, pitchM: 0.005, starts: 4, muThread: 1, ...COLLAR });
    for (const operation of ['lower', 'let-go'] as const) {
      const d = solved({ ...steep, operation });
      for (const q of [d.threadForceRaiseN, d.threadNormalRaiseN, d.threadFrictionRaiseN, d.threadTorqueRaiseNm, d.threadEfficiency, d.totalTorqueRaiseNm!, d.overallEfficiency!, d.handleForceRaiseN])
        expect(q).toMatchObject({ valueSI: null, status: 'singular', code: 'f02.cannot-raise' });
      expect(d.appliedTorqueNm.status).toBe('valid');
    }
    const run = runOf({ ...steep, operation: 'raise' });
    expect(run.result).toMatchObject({ status: 'singular', data: { appliedTorqueNm: { status: 'singular' } }, diagnostics: [{ code: 'f02.cannot-raise' }] });
    expect(M.query(run, 0)).toEqual({ status: 'singular', diagnostics: run.result.diagnostics });
  });
  it('threadEfficiencyAt: 1 with no friction, 0 on a level thread, singular at a right angle, and its own refusals', () => {
    for (const lead of [0, 1, 45, 89].map((d) => d * DEG)) expect(value(M.threadEfficiencyAt(lead, 0))).toBe(1);
    expect(value(M.threadEfficiencyAt(0, 0.15))).toBe(0);
    const edge = Math.PI / 2 - Math.atan(0.5);
    expect(M.threadEfficiencyAt(edge, 0.5)).toMatchObject({ status: 'singular', code: 'f02.cannot-raise', valueSI: null });
    expect(M.threadEfficiencyAt(edge - 1e-9, 0.5).status).toBe('valid');
    const code = (lead: number, mu: number) => { const q = M.threadEfficiencyAt(lead, mu); expect(q.status).toBe('invalid-input'); return (q as { code: string }).code; };
    expect([code(NaN, 0.1), code(0.1, Infinity), code(0.1, -0.1), code(0.1, 1.1), code(-0.1, 0.1), code(Math.PI / 2, 0.1)])
      .toEqual(['f02.not-valid', 'f02.not-valid', 'f02.mu-negative', 'f02.out-of-range', 'f02.out-of-range', 'f02.out-of-range']);
  });
  it('query refuses an angle that is not a number or outside one turn, a run that is not turned and a run that failed', () => {
    const run = runOf(at({ operation: 'lower' }));
    for (const psi of [NaN, Infinity, -Infinity]) expect(M.query(run, psi)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'f02.not-valid' }] });
    expect(M.query(run, -1e-9)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f02.angle-out-of-range', message: 'The handle angle must be from 0° to 360°.' }] });
    expect(M.query(run, M.TURN_RAD + 1e-9).status).toBe('unsupported');
    let summed = 0;
    for (let i = 0; i <= 100; i++) summed = i * (M.TURN_RAD / 100);
    expect(M.query(run, summed).status).toBe('valid');
    expect(sampled(run, M.TURN_RAD * (1 + Number.EPSILON)).psiRad).toBe(M.TURN_RAD);
    expect(minusZeros(sampled(run, -0))).toEqual([]);
    expect(M.query(runOf(P), 9)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f02.no-handle-motion', message: 'Nothing is turning.' }] });
    const failed = runOf(at({ loadN: 0 }));
    expect(M.query(failed, 0)).toEqual({ status: 'invalid-input', diagnostics: failed.result.diagnostics });
  });
});
