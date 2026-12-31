// F05 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson, type Run, type Snapshot } from '../../../src/shared/scientific-run';
import * as M from '../model';
import type { BeltGeometry, BeltGeometryInput, Drive, F05Data, F05Input, Quantity } from '../model';
import { lessonValue } from './reference';

interface Entry { output: string; value?: unknown; unit?: string; atol?: number; rtol?: number; source: string; status?: string; code?: string; atLengthM?: number }
interface Case {
  label: string; inputs: Record<string, unknown>; query: number[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
  nonFinite?: Record<string, string>;
}
interface Named { property: string; source: string; value?: number; atol?: number; rtol?: number }
interface Fixture extends Case { id: string; purpose: string; variants?: Case[]; properties?: Named[]; entry?: string }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { topicId: string; ssotRevision: string; fixtures: Fixture[] };
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus', 'nonFinite'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'properties', 'entry'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'code', 'atLengthM'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];

/** Every output a fixture may name (the part before the dot), with its unit; null for a word. */
const UNITS: Record<string, string | null> = {
  beltLineAngleRad: 'rad', wrapDriverRad: 'rad', wrapDrivenRad: 'rad', wrapSmallerRad: 'rad', smallerWrapPulley: null, spanLengthM: 'm',
  arcDriverM: 'm', arcDrivenM: 'm', beltLengthM: 'm', centreDistanceM: 'm', shortFormulaLengthM: 'm', shortFormulaShortfallM: 'm',
  shortFormulaCentreDistanceM: 'm', shortFormulaCentreExcessM: 'm', shortestBeltM: 'm', centreLineLengthM: 'm', velocityRatio: '1',
  drivenSpeedRadPerS: 'rad/s', drivenSense: null, beltSpeedMPerS: 'm/s', beltSpeedCentreLineMPerS: 'm/s', tangentPoints: 'm',
  diagnostics: null,
};
const QUERIED: Record<string, string | null> = { piece: null, pointM: 'm', runningDirection: '1', driverTurnRad: 'rad', drivenTurnRad: 'rad', timeS: 's' };

const inputOf = (c: Case) => {
  const p: Record<string, unknown> = { ...c.inputs };
  for (const [k, v] of Object.entries(c.nonFinite ?? {})) {
    expect([p[k], v], `${c.label} ${k}`).toEqual([null, 'NaN']);
    p[k] = NaN;
  }
  return p as unknown as F05Input;
};
const snapshot = (parametersSI: F05Input): Snapshot<F05Input> =>
  ({ topicId: 'F05', modelId: 'f05-belt-drive', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-xy-ccw-v1', parametersSI, solverConfig: {} });
const runOf = (p: F05Input): Run<F05Input, F05Data> => ({ runId: 'test', input: snapshot(p), result: M.solve(snapshot(p)) });
const solved = (p: F05Input): F05Data => {
  const r = M.solve(snapshot(p));
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()} ${JSON.stringify(p)}`);
  return r.data;
};
const sampled = (run: Run<F05Input, F05Data>, lSI: number) => {
  const r = M.query(run, lSI);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const geometry = (p: BeltGeometryInput) => {
  const r = M.beltGeometry(p);
  if (r.status !== 'valid') throw new Error(`${r.status}: ${r.code}`);
  return r;
};
/** A valid `beltGeometry` result without its status, code and diagnostics. */
const geometryFields = (r: object) =>
  Object.fromEntries(Object.entries(r).filter(([k]) => !['status', 'code', 'diagnostics'].includes(k))) as unknown as BeltGeometry;
const at = (change: Record<string, unknown> = {}) => ({ ...M.F05_DEFAULT_INPUT, ...change }) as unknown as F05Input;
const atLength = (beltLengthM: number, change: Record<string, unknown> = {}): F05Input =>
  ({ drive: 'open', driverDiameterM: 0.2, drivenDiameterM: 0.5, given: 'belt-length', beltLengthM, beltThicknessM: 0.005, slip: 0.03, driverSpeedRadPerS: 30 * Math.PI, ...change }) as F05Input;
const pick = (data: object, output: string): unknown => output.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], data);
const near = (got: number, want: number, atol: number, rtol: number, what: string) =>
  expect(Math.abs(got - want), `${what}: got ${got}, want ${want}`).toBeLessThanOrEqual(atol + rtol * Math.abs(want));
/** The same number up to rounding, for property tests. */
const same = (got: number, want: number, what = '') => near(got, want, 1e-12, 1e-9, what);
/** Every minus zero or non-finite number anywhere in an output. */
const badNumbers = (o: unknown, where = ''): string[] => {
  if (typeof o === 'number') return Object.is(o, -0) || !Number.isFinite(o) ? [where] : [];
  return o !== null && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => badNumbers(v, `${where}.${k}`)) : [];
};
/** Numbers of a value and an expected value of the same shape, each within the entry's tolerance. */
function compare(got: unknown, want: unknown, atol: number, rtol: number, what: string): void {
  if (Array.isArray(want)) {
    expect(Array.isArray(got) && got.length, what).toBe(want.length);
    want.forEach((w, i) => compare((got as unknown[])[i], w, atol, rtol, `${what}[${i}]`));
    return;
  }
  expect([typeof want, typeof got], what).toEqual(['number', 'number']);
  expect(Object.is(got, -0), `${what} is minus zero`).toBe(false);
  near(got as number, want as number, atol, rtol, what);
}

/** One expected entry against one output value. */
function check(got: unknown, e: Entry, unit: string | null, what: string): void {
  if (e.status !== undefined) {
    expect([e.value, e.unit], `${what}: an entry with a status has no number`).toEqual([undefined, undefined]);
    expect(got, what).toMatchObject({ status: e.status, code: e.code, valueSI: null });
    expect((got as { reason: string }).reason.length, what).toBeGreaterThan(10);
    return;
  }
  expect(e.unit ?? null, `${what} unit`).toBe(unit);
  expect(e.value, `${what} has no value`).toBeDefined();
  if (unit === null) { expect(got, what).toEqual(e.value); return; }
  expect(e.atol !== undefined && e.rtol !== undefined, `${what} has no tolerance`).toBe(true);
  let actual = got;
  if (got !== null && typeof got === 'object' && !Array.isArray(got)) {
    // a queried quantity with its own status
    const q = got as Quantity;
    expect([q.status, q.unitSI], what).toEqual(['valid', e.unit]);
    actual = q.valueSI;
  }
  compare(actual, e.value, e.atol!, e.rtol!, what);
}

const seen = { fixtures: new Set<string>(), cases: 0, entries: 0, named: 0, geometryCases: 0 };

/** The expected entries of the run itself (not of a query) against its outputs and diagnostics. */
function checkRun(c: Case, data: object, diagnostics: readonly { code: string; message: string; fields: string[] }[], where: string): void {
  const listed = c.expected.find((e) => e.output === 'diagnostics');
  const codes = listed ? (listed.value as string[]) : c.expectedStatus.code === null ? [] : [c.expectedStatus.code];
  expect(diagnostics.map((d) => d.code), where).toEqual(codes);
  for (const d of diagnostics) expect(d.message.length, where).toBeGreaterThan(10);
  if (c.expectedStatus.field !== undefined) expect(diagnostics[0]!.fields, where).toEqual([c.expectedStatus.field]);
  expect(badNumbers(data), where).toEqual([]);
  canonicalJson(data); // throws on an undefined value or anything else that is not JSON
  for (const e of c.expected.filter((x) => !(x.output in QUERIED))) {
    expect(Object.keys(UNITS), where).toContain(e.output.split('.')[0]);
    const got = e.output === 'diagnostics' ? diagnostics.map((d) => d.code) : pick(data, e.output);
    check(got, e, UNITS[e.output.split('.')[0]!]!, `${where} ${e.output}`);
    seen.entries++;
  }
}

function checkQueries(c: Case, run: Run<F05Input, F05Data>, where: string): void {
  const queried = c.expected.filter((e) => e.output in QUERIED), used = new Set<Entry>();
  for (const l of c.query ?? []) {
    // an entry with no distance belongs to the only query of its case
    const entries = queried.filter((e) => e.atLengthM === l || (e.atLengthM === undefined && c.query!.length === 1));
    expect(entries.length, `${where} query ${l} has no expected entry`).toBeGreaterThan(0);
    const q = M.query(run, l);
    expect(badNumbers(q), where).toEqual([]);
    canonicalJson(q);
    for (const e of entries) {
      used.add(e);
      if (q.status !== 'valid') {
        // the whole query is refused
        expect([e.value, q.status, q.diagnostics.map((d) => d.code), q.data], `${where} l=${l}`).toEqual([undefined, e.status, [e.code], undefined]);
      } else check(pick(q.data, e.output), e, QUERIED[e.output]!, `${where} l=${l} ${e.output}`);
      seen.entries++;
    }
  }
  expect(used.size, `${where}: a queried entry that no query asks for`).toBe(queried.length);
}

function checkCase(f: Fixture, c: Case): void {
  const where = `${f.id} "${c.label}"`;
  expect(unknownKeys(c, FIXTURE_KEYS), where).toEqual([]);
  for (const e of c.expected) expect(unknownKeys(e, ENTRY_KEYS), where).toEqual([]);
  expect(unknownKeys(c.expectedStatus, ['status', 'code', 'source', 'field']), where).toEqual([]);

  if (f.entry !== undefined) {
    expect(f.entry, where).toBe('beltGeometry');
    const r = M.beltGeometry(inputOf(c));
    expect([r.status, r.code, c.query], where).toEqual([c.expectedStatus.status, c.expectedStatus.code, null]);
    checkRun(c, geometryFields(r), r.diagnostics, where);
    seen.geometryCases++;
  } else {
    const run = runOf(inputOf(c)), r = run.result;
    expect(r.status, where).toBe(c.expectedStatus.status);
    const checked = M.validate(inputOf(c));
    if (r.status === 'invalid-input') expect(checked, where).toEqual({ ok: false, diagnostics: r.diagnostics });
    else expect(checked, where).toEqual({ ok: true, value: inputOf(c) });
    if (r.status === 'invalid-input') expect([r.data, c.expected.length, c.query], where).toEqual([undefined, 0, null]);
    checkRun(c, r.data ?? {}, r.diagnostics, where);
    checkQueries(c, run, where);
  }
  seen.cases++;
}

/** Drives of the property tests: smaller radius 0.02 to 0.5 m, radius ratio 1 to 5, centres from just beyond touching to 20 (R + r). */
const DRIVES: readonly { d1: number; d2: number; c: number }[] = [0.02, 0.05, 0.1, 0.2, 0.3, 0.5].flatMap((r) =>
  [1, 1.01, 1.5, 2.5, 4, 5].filter((k) => r * k <= 1.5).flatMap((k) =>
    [1.001, 1.05, 1.5, 3, 8, 20].filter((m) => m * r * (1 + k) <= 30).flatMap((m) => [
      { d1: 2 * r, d2: 2 * r * k, c: m * r * (1 + k) },
      { d1: 2 * r * k, d2: 2 * r, c: m * r * (1 + k) },
    ])));
const drive = (kind: Drive, d1: number, d2: number, c: number) =>
  geometry({ drive: kind, driverDiameterM: d1, drivenDiameterM: d2, given: 'centre-distance', centreDistanceM: c });
/** A whole run of a thin belt, which carries the short formula. */
const thinRun = (kind: Drive, d1: number, d2: number, c: number) =>
  solved(at({ drive: kind, driverDiameterM: d1, drivenDiameterM: d2, centreDistanceM: c, beltThicknessM: 0 }));

/** How each named property of the fixtures is asserted on the model. */
const PROPERTIES: Record<string, (p: Named, c: Case) => void> = {
  'crossed minus open length, m': (p, c) => {
    const x = inputOf(c);
    const length = (kind: Drive) => solved({ ...x, drive: kind }).beltLengthM;
    near(length('crossed') - length('open'), p.value!, p.atol!, p.rtol!, p.property);
  },
  'open wraps add to 2 pi': () => {
    for (const { d1, d2, c } of DRIVES) {
      const g = drive('open', d1, d2, c);
      same(g.wrapDriverRad + g.wrapDrivenRad, 2 * Math.PI, `${d1} ${d2} ${c}`);
    }
  },
  'crossed belt longer than open': () => {
    for (const { d1, d2, c } of DRIVES) expect(drive('crossed', d1, d2, c).beltLengthM).toBeGreaterThan(drive('open', d1, d2, c).beltLengthM);
  },
  'short formula never longer than exact, open': () => {
    for (const { d1, d2, c } of DRIVES) {
      const d = thinRun('open', d1, d2, c);
      expect(d.shortFormulaShortfallM).toBeGreaterThanOrEqual(-1e-12);
      if (d1 === d2) same(d.shortFormulaLengthM, d.beltLengthM);
    }
  },
  'short formula shorter than exact, crossed': () => {
    for (const { d1, d2, c } of DRIVES) expect(thinRun('crossed', d1, d2, c).shortFormulaShortfallM).toBeGreaterThan(0);
  },
  'dL/dC = 2 cos gamma': () => {
    for (const kind of ['open', 'crossed'] as const) for (const { d1, d2, c } of DRIVES.filter((x) => x.c > 0.55 * (x.d1 + x.d2) && x.c < 29.9)) {
      const step = 1e-6 * c, slope = (drive(kind, d1, d2, c + step).beltLengthM - drive(kind, d1, d2, c - step).beltLengthM) / (2 * step);
      near(slope, 2 * Math.cos(drive(kind, d1, d2, c).beltLineAngleRad), 1e-6, 0, `${kind} ${d1} ${d2} ${c}`);
    }
  },
  'crossed length depends on R + r only': () => {
    for (const c of [0.36, 0.5, 1.2, 6]) {
      const lengths = [[0.35, 0.35], [0.2, 0.5], [0.1, 0.6], [0.65, 0.05]].map(([d1, d2]) => drive('crossed', d1!, d2!, c).beltLengthM);
      for (const l of lengths) same(l, lengths[0]!, `C=${c}`);
    }
  },
  'open centre-line length exceeds the length by pi t': () => {
    for (const { d1, d2, c } of DRIVES) for (const t of [0, 0.002, 0.005, 0.05]) {
      const d = solved(at({ driverDiameterM: d1, drivenDiameterM: d2, centreDistanceM: c, beltThicknessM: t }));
      near(d.centreLineLengthM! - d.beltLengthM, Math.PI * t, 1e-11, 0, `${d1} ${d2} ${c} ${t}`);
    }
  },
};

describe('F05 fixtures', () => {
  it('reads the file it expects', () => {
    expect([file.topicId, file.ssotRevision]).toEqual(['F05', '0.3']);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 34 }, (_, i) => `F05-F${i}`));
  });

  it.each(fixtures.map((f) => [f.id, f] as const))('%s', (_id, f) => {
    for (const c of casesOf(f)) checkCase(f, c);
    for (const p of f.properties ?? []) {
      expect(Object.keys(PROPERTIES), f.id).toContain(p.property);
      PROPERTIES[p.property]!(p, f);
      seen.named++;
    }
    seen.fixtures.add(f.id);
  });

  it('has exercised every fixture, case, entry and property', () => {
    const all = fixtures.flatMap(casesOf);
    expect([...seen.fixtures]).toEqual(fixtures.map((f) => f.id));
    expect([seen.fixtures.size, seen.cases]).toEqual([34, all.length]);
    expect(seen.entries).toBeGreaterThanOrEqual(all.reduce((n, c) => n + c.expected.length, 0));
    expect(seen.named).toBe(fixtures.reduce((n, f) => n + (f.properties?.length ?? 0), 0));
    console.log(`F05 fixtures ${seen.fixtures.size}/34, cases ${seen.cases} (${all.length - 34} variants, ${seen.geometryCases} on beltGeometry), entries ${seen.entries}, properties ${seen.named}`);
  });
});

describe('F05 properties of SSOT 5.2', () => {
  it('has a set of drives to work over', () => expect(DRIVES.length).toBeGreaterThan(140));

  it('wraps a crossed belt equally on both pulleys, never shorter than the open one', () => {
    for (const { d1, d2, c } of DRIVES) {
      const crossed = drive('crossed', d1, d2, c);
      same(crossed.wrapDriverRad, crossed.wrapDrivenRad);
      expect(crossed.beltLengthM).toBeGreaterThanOrEqual(drive('open', d1, d2, c).beltLengthM);
    }
  });

  it('gives a length back through the centre distance, with the short formula never nearer the shafts', () => {
    for (const kind of ['open', 'crossed'] as const) for (const { d1, d2, c } of DRIVES) {
      const length = drive(kind, d1, d2, c).beltLengthM;
      const g = geometry({ drive: kind, driverDiameterM: d1, drivenDiameterM: d2, given: 'belt-length', beltLengthM: length });
      near(g.centreDistanceM, c, 1e-9, 1e-9, `${kind} ${d1} ${d2} ${c}`);
      same(drive(kind, d1, d2, g.centreDistanceM).beltLengthM, length);
      expect(g.shortFormulaCentreExcessM!, `${kind} ${d1} ${d2} ${c}`).toBeGreaterThanOrEqual(-1e-12);
      same(g.shortFormulaCentreDistanceM! - g.centreDistanceM, g.shortFormulaCentreExcessM!);
      expect(length).toBeGreaterThan(g.shortestBeltM!);
    }
  });

  it('keeps the sign of the ratio with the drive, whatever the slip and thickness', () => {
    for (const kind of ['open', 'crossed'] as const) for (const { d1, d2, c } of DRIVES) for (const slip of [0, 0.2]) {
      const d = solved(at({ drive: kind, driverDiameterM: d1, drivenDiameterM: d2, centreDistanceM: c, slip, beltThicknessM: 0.05 }));
      for (const ratio of Object.values(d.velocityRatio)) expect(Math.sign(ratio)).toBe(kind === 'open' ? 1 : -1);
      // without slip, the driven pulley is the faster one exactly when the driver is the larger
      for (const ratio of [d.velocityRatio.thinNoSlip, d.velocityRatio.withThickness]) expect(Math.abs(ratio) > 1).toBe(d1 > d2);
    }
  });

  it('inverts the ratio and swaps the wraps when driver and driven are swapped', () => {
    for (const kind of ['open', 'crossed'] as const) for (const { d1, d2, c } of DRIVES) {
      const change = { drive: kind, centreDistanceM: c, slip: 0 };
      const a = solved(at({ ...change, driverDiameterM: d1, drivenDiameterM: d2 }));
      const b = solved(at({ ...change, driverDiameterM: d2, drivenDiameterM: d1 }));
      same(a.velocityRatio.thinNoSlip * b.velocityRatio.thinNoSlip, 1);
      same(a.velocityRatio.withThickness * b.velocityRatio.withThickness, 1);
      same(a.wrapDriverRad, b.wrapDrivenRad);
      same(a.wrapDrivenRad, b.wrapDriverRad);
      same(a.beltLengthM, b.beltLengthM);
    }
  });

  it('runs a continuous path that closes, with pieces as long as the spans and arcs', () => {
    const cases = [at(), at({ drive: 'crossed' }), at({ driverDiameterM: 0.5, drivenDiameterM: 0.2 }), at({ driverDiameterM: 0.3, drivenDiameterM: 0.3 }),
      at({ drive: 'crossed', centreDistanceM: 0.36 }), at({ driverSpeedRadPerS: -50 }), atLength(3), atLength(2.4, { drive: 'crossed' })];
    for (const p of cases) {
      const run = runOf(p), d = solved(p), L = d.beltLengthM, n = 4000, step = L / n;
      const r1 = p.driverDiameterM / 2, r2 = p.drivenDiameterM / 2, way = p.driverSpeedRadPerS < 0 ? -1 : 1;
      let before = sampled(run, 0);
      const pieces: string[] = [before.piece];
      for (let i = 1; i <= n; i++) {
        const q = sampled(run, i === n ? L : i * step);
        const moved = Math.hypot(q.pointM[0] - before.pointM[0], q.pointM[1] - before.pointM[1]);
        expect(moved).toBeLessThanOrEqual(step + 1e-9);
        expect(moved).toBeGreaterThan(0.99 * step);
        same(Math.hypot(...q.runningDirection), 1);
        // the step goes along the running direction (backwards along it when the driver turns clockwise)
        const along = (q.pointM[0] - before.pointM[0]) * q.runningDirection[0] + (q.pointM[1] - before.pointM[1]) * q.runningDirection[1];
        expect(way * along).toBeGreaterThan(0.99 * step);
        if (q.piece === 'arc-driver') same(Math.hypot(q.pointM[0], q.pointM[1]), r1);
        if (q.piece === 'arc-driven') same(Math.hypot(q.pointM[0] - d.centreDistanceM, q.pointM[1]), r2);
        if (q.piece !== pieces.at(-1)) pieces.push(q.piece);
        before = q;
      }
      expect(pieces).toEqual(['span-1', 'arc-driver', 'span-2', 'arc-driven']);
      const start = sampled(run, 0).pointM, end = sampled(run, L).pointM;
      near(Math.hypot(end[0] - start[0], end[1] - start[1]), 0, 1e-9, 0, 'closure');
      same(2 * d.spanLengthM + d.arcDriverM + d.arcDrivenM, L);
      // the joints are the touching points, and belong to the piece that ends there
      const joints = [0, d.spanLengthM, d.spanLengthM + d.arcDriverM, 2 * d.spanLengthM + d.arcDriverM];
      joints.forEach((l, i) => compare(sampled(run, l).pointM, d.tangentPoints[i]!, 1e-9, 0, `joint ${i}`));
      expect(joints.map((l) => sampled(run, l).piece)).toEqual(['span-1', 'span-1', 'arc-driver', 'span-2']);
    }
  });

  it('reverses the running direction and the turns for a clockwise driver, on the same path and with a positive time', () => {
    for (const kind of ['open', 'crossed'] as const) {
      const forward = runOf(at({ drive: kind })), back = runOf(at({ drive: kind, driverSpeedRadPerS: -30 * Math.PI }));
      for (const l of [0, 0.4, 1.3, 2, 3.4]) {
        const a = sampled(forward, l), b = sampled(back, l);
        expect([b.piece, b.pointM]).toEqual([a.piece, a.pointM]);
        same(b.runningDirection[0], -a.runningDirection[0]);
        same(b.runningDirection[1], -a.runningDirection[1]);
        same(b.driverTurnRad, -a.driverTurnRad);
        same(b.drivenTurnRad, -a.drivenTurnRad);
        expect(b.timeS).toEqual(a.timeS);
        expect(a.timeS.status === 'valid' && a.timeS.valueSI).toBeGreaterThanOrEqual(0);
        expect(badNumbers(b)).toEqual([]);
      }
    }
  });
});

const codes = (r: { diagnostics: readonly { code: string }[] }) => r.diagnostics.map((d) => d.code);
const refusedRun = (p: unknown) => {
  const r = M.validate(p);
  expect(r.ok, JSON.stringify(p)).toBe(false);
  if (r.ok) throw new Error('accepted');
  expect(r.diagnostics).toHaveLength(1);
  const solveResult = M.solve(snapshot(p as F05Input));
  expect([solveResult.status, solveResult.data]).toEqual(['invalid-input', undefined]);
  return r.diagnostics[0]!;
};
const without = (p: object, key: string) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== key));

describe('F05 input rules', () => {
  it('refuses what is missing, not finite, of the wrong kind or unknown', () => {
    for (const bad of [undefined, null, 3, [], 'open']) expect(refusedRun(bad).code).toBe('f05.not-valid');
    for (const key of Object.keys(M.F05_DEFAULT_INPUT)) {
      expect(refusedRun(without(M.F05_DEFAULT_INPUT, key)), key).toMatchObject({ code: 'f05.not-valid', fields: [key] });
      for (const value of [NaN, Infinity, '0.2', null]) expect(refusedRun(at({ [key]: value })), key).toMatchObject({ code: 'f05.not-valid', fields: [key] });
    }
    expect(refusedRun(at({ extra: 1 }))).toMatchObject({ code: 'f05.not-valid', fields: ['extra'], message: 'This file has a value the lab cannot use: extra.' });
    expect(refusedRun(at({ slip: NaN })).message).toBe('Enter a number for slip.');
    expect(refusedRun({ ...atLength(3), centreDistanceM: 1.2 })).toMatchObject({ code: 'f05.not-valid', fields: ['centreDistanceM'] });
  });

  it('asks for sizes above zero before it checks ranges', () => {
    for (const key of ['driverDiameterM', 'drivenDiameterM', 'centreDistanceM']) {
      for (const value of [0, -0, -1]) expect(refusedRun(at({ [key]: value })), key).toMatchObject({ code: 'f05.size-not-positive', fields: [key] });
    }
    expect(refusedRun(atLength(0))).toMatchObject({ code: 'f05.size-not-positive', fields: ['beltLengthM'] });
    expect(refusedRun(at({ driverDiameterM: 9, centreDistanceM: 0 })).code).toBe('f05.size-not-positive');
  });

  it('takes both ends of every range and nothing beyond them', () => {
    const base: Record<string, F05Input> = {
      driverDiameterM: at({ centreDistanceM: 5 }), drivenDiameterM: at({ centreDistanceM: 5 }), beltThicknessM: at(), slip: at(), driverSpeedRadPerS: at(),
      centreDistanceM: at({ driverDiameterM: 0.01, drivenDiameterM: 0.01 }), beltLengthM: atLength(3, { driverDiameterM: 0.01, drivenDiameterM: 0.01 }),
    };
    for (const [key, { min, max }] of Object.entries(M.F05_LIMITS)) {
      const width = max - min;
      for (const value of [min, max]) expect(M.validate({ ...base[key]!, [key]: value }).ok, `${key}=${value}`).toBe(true);
      for (const value of [min - 1e-9 * width, max + 1e-9 * width]) {
        const d = refusedRun({ ...base[key]!, [key]: value });
        expect(d.fields, key).toEqual([key]);
        expect(d.code, key).toBe(value <= 0 && key.match(/Diameter|Distance|Length/) ? 'f05.size-not-positive' : 'f05.out-of-range');
      }
    }
    expect(refusedRun(at({ driverDiameterM: 4 })).message).toBe('Choose a driver pulley diameter from 10 to 3000 mm.');
    expect(refusedRun(at({ slip: 0.3 })).message).toBe('Choose a slip from 0 to 20 %.');
    expect(refusedRun(atLength(200)).message).toBe('Choose a belt length from 0.05 to 100 m.');
  });

  it('copies an accepted input without minus zero and without changing it', () => {
    const p = at({ slip: -0, beltThicknessM: -0, driverSpeedRadPerS: -0 }), checked = M.validate(p);
    expect(checked.ok && badNumbers(checked.value)).toEqual([]);
    expect(Object.is(p.slip, -0)).toBe(true);
    const d = M.solve(snapshot(p));
    expect([d.status, badNumbers(d.data)]).toEqual(['valid', []]);
    expect(M.validate(at()).ok && M.validate(at())).toEqual({ ok: true, value: M.F05_DEFAULT_INPUT });
  });

  it('refuses a snapshot that is not of this model', () => {
    const good = snapshot(at());
    for (const change of [{ topicId: 'F04' }, { modelId: 'other' }, { modelVersion: '0.2.0' }, { schemaVersion: 2 }, { conventionId: 'G-xy-ccw-v1' },
      { solverConfig: { step: 1 } }, { extra: 1 }]) {
      const r = M.solve({ ...good, ...change } as unknown as Snapshot<F05Input>);
      expect([r.status, codes(r), r.data], JSON.stringify(change)).toEqual(['unsupported', ['f05.unsupported-snapshot'], undefined]);
    }
    expect(M.query({ runId: 'x', input: good, result: M.solve({ ...good, topicId: 'F04' }) }, 0).status).toBe('unsupported');
  });

  it('says what stops a run, with the number that would cure it', () => {
    const touching = M.solve(snapshot(at({ centreDistanceM: 0.34 })));
    expect([touching.status, touching.diagnostics[0]!.message]).toEqual(['infeasible', 'The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart.']);
    expect(touching.data).toEqual({ centreDistanceM: 0.34, centres: [[0, 0], [0.34, 0]] });
    const short = M.solve(snapshot(atLength(1.8)));
    expect([short.status, short.diagnostics[0]!.message]).toEqual(['infeasible', 'This belt is too short. Even with the pulleys touching, an open belt needs more than 1.865 m.']);
    expect(Object.keys(short.data!)).toEqual(['shortestBeltM']);
    expect(M.solve(snapshot(atLength(2, { drive: 'crossed' }))).diagnostics[0]!.message).toContain('a crossed belt needs more than 2.199 m.');
  });

  it('has the belt-too-short band at the shortest belt', () => {
    const shortest = 2 * Math.PI * 0.35;
    expect(codes(M.solve(snapshot(atLength(shortest, { drive: 'crossed' }))))).toEqual(['f05.belt-too-short']);
    expect(codes(M.solve(snapshot(atLength(shortest * (1 + 5e-13), { drive: 'crossed' }))))).toEqual(['f05.belt-too-short']);
    const just = solved(atLength(shortest * (1 + 1e-9), { drive: 'crossed' }));
    expect(just.centreDistanceM).toBeGreaterThan(0.35);
    // a centre distance found from a belt is never inside the touching band
    expect(M.solve(snapshot(at({ drive: 'crossed', centreDistanceM: just.centreDistanceM }))).status).toBe('valid');
  });

  it('leaves out the middle line of a crossed belt that does not fit on the larger circles', () => {
    const d = solved(at({ drive: 'crossed', centreDistanceM: 0.353 }));
    expect('centreLineLengthM' in d).toBe(false);
    expect(solved(at({ drive: 'crossed', centreDistanceM: 0.356 })).centreLineLengthM).toBeGreaterThan(0);
  });

  it('refuses a query that is not a number, off the belt or of no belt', () => {
    const run = runOf(at()), L = 3.518331958064979;
    for (const l of [NaN, Infinity, -Infinity]) expect([M.query(run, l).status, codes(M.query(run, l))]).toEqual(['invalid-input', ['f05.not-valid']]);
    for (const l of [-1e-9, L + 1e-9]) expect(codes(M.query(run, l))).toEqual(['f05.position-out-of-range']);
    expect(sampled(run, -1e-13)).toEqual(sampled(run, 0));
    expect(sampled(run, L + 1e-13).piece).toBe('arc-driven');
    expect(codes(M.query(runOf(atLength(1)), 0))).toEqual(['f05.no-belt']);
    const invalid = runOf(at({ slip: 1 }));
    expect([M.query(invalid, 0).status, codes(M.query(invalid, 0))]).toEqual(['invalid-input', ['f05.out-of-range']]);
  });

  it('turns nothing while the driver is at rest', () => {
    const q = sampled(runOf(at({ driverSpeedRadPerS: 0, drive: 'crossed' })), 1.5);
    expect([q.driverTurnRad, q.drivenTurnRad]).toEqual([0, 0]);
    expect(q.timeS).toMatchObject({ status: 'unsupported', code: 'f05.at-rest', valueSI: null });
    expect(badNumbers(q)).toEqual([]);
  });

  it('is deterministic and carries its identity', () => {
    expect(M.solve(snapshot(at()))).toEqual(M.solve(snapshot(at())));
    expect([M.TOPIC_ID, M.MODEL_ID, M.MODEL_VERSION, M.SCHEMA_VERSION, M.CONVENTION_ID]).toEqual(['F05', 'f05-belt-drive', '0.1.0', 1, 'F-xy-ccw-v1']);
    expect([M.model.kind, M.model.validate, M.model.solve]).toEqual(['swept', M.validate, M.solve]);
    near(M.F05_DEFAULT_INPUT.driverSpeedRadPerS, 94.2477796076938, 1e-12, 0, '900 rev/min');
  });
});

describe('F05 beltGeometry', () => {
  const pair = { drive: 'open', driverDiameterM: 0.2, drivenDiameterM: 0.5 } as const;

  it('gives exactly the fields of SSOT 2.7, without speed, thickness or slip', () => {
    const fields = ['arcDrivenM', 'arcDriverM', 'beltLengthM', 'beltLineAngleRad', 'centreDistanceM', 'centres', 'code', 'diagnostics', 'spanLengthM',
      'status', 'tangentPoints', 'wrapDrivenRad', 'wrapDriverRad'];
    const byCentres = geometry({ ...pair, given: 'centre-distance', centreDistanceM: 1.2 });
    expect(Object.keys(byCentres).sort()).toEqual(fields);
    const byLength = geometry({ ...pair, given: 'belt-length', beltLengthM: 3 });
    expect(Object.keys(byLength).sort()).toEqual([...fields, 'shortFormulaCentreDistanceM', 'shortFormulaCentreExcessM', 'shortestBeltM'].sort());
  });

  it('is the geometry of solve', () => {
    for (const p of [at(), at({ drive: 'crossed' }), atLength(3), atLength(3.2, { drive: 'crossed' })]) {
      const input = Object.fromEntries(Object.entries(p).filter(([k]) => !['beltThicknessM', 'slip', 'driverSpeedRadPerS'].includes(k)));
      expect(solved(p)).toMatchObject(geometryFields(geometry(input as unknown as BeltGeometryInput)));
    }
  });

  it('takes its own wider ranges and no key of a run', () => {
    const big = geometry({ drive: 'open', driverDiameterM: 4.775, drivenDiameterM: 0.1, given: 'belt-length', beltLengthM: 60 });
    expect(big.centreDistanceM).toBeGreaterThan(20);
    for (const [key, { min, max }] of Object.entries(M.BELT_GEOMETRY_LIMITS)) {
      for (const value of [min * (1 - 1e-9), max * (1 + 1e-9)]) {
        const input = key === 'beltLengthM' ? { ...pair, given: 'belt-length', beltLengthM: value } : { ...pair, given: 'centre-distance', centreDistanceM: 10, [key]: value };
        const r = M.beltGeometry(input as BeltGeometryInput);
        expect([r.status, r.code, r.diagnostics[0]!.fields], `${key}=${value}`).toEqual(['invalid-input', 'f05.out-of-range', [key]]);
      }
    }
    const extra = M.beltGeometry({ ...pair, given: 'centre-distance', centreDistanceM: 1, slip: 0 } as unknown as BeltGeometryInput);
    expect([extra.status, extra.code, extra.diagnostics[0]!.fields]).toEqual(['invalid-input', 'f05.not-valid', ['slip']]);
    expect(M.beltGeometry({ ...pair, given: 'centre-distance' } as unknown as BeltGeometryInput).code).toBe('f05.not-valid');
  });
});

// The terms the printed working shows are fields of the model; their expected values are the reference's `lesson` block.
describe('the terms of the formulas, for the printed working', () => {
  const run = (drive: Drive, d1: number, d2: number, size: { centreDistanceM: number } | { beltLengthM: number }): F05Data =>
    solved({ drive, driverDiameterM: d1, drivenDiameterM: d2, ...size, given: 'centreDistanceM' in size ? 'centre-distance' : 'belt-length', beltThicknessM: 0, slip: 0, driverSpeedRadPerS: 1 } as F05Input);
  const is = (got: number, key: string) => same(got, lessonValue(key), key);

  it('gives the sine of the belt-line angle of each case', () => {
    is(run('open', 0.2, 0.5, { centreDistanceM: 1.2 }).sinBeltLineAngle, 'preset.sineOpen');
    is(run('crossed', 0.2, 0.5, { centreDistanceM: 1.2 }).sinBeltLineAngle, 'preset.sineCrossed');
    is(run('open', 0.15, 0.45, { centreDistanceM: 0.9 }).sinBeltLineAngle, 'p003.sine');
    is(run('crossed', 0.3, 0.6, { centreDistanceM: 1.5 }).sinBeltLineAngle, 'p004.sine');
    is(run('open', 0.2, 0.5, { centreDistanceM: 0.35 * (1 + 1e-12) + 1e-12 }).sinBeltLineAngle, 'p005.touchSine');
    is(run('crossed', 0.16, 0.4, { centreDistanceM: 0.8 }).sinBeltLineAngle, 'p104.sine');
    is(run('crossed', 0.3, 0.5, { centreDistanceM: 0.5 }).sinBeltLineAngle, 'p106.sine');
  });

  it('gives half of each rim, the extra curve and the last term of the short formula', () => {
    const open = run('open', 0.2, 0.5, { centreDistanceM: 1.2 }), crossed = run('crossed', 0.2, 0.5, { centreDistanceM: 1.2 });
    is(open.halfRimsM, 'preset.piSum');
    is(open.extraArcM, 'preset.extraArc');
    is(open.shortFormulaLastTermM, 'preset.openTerm');
    is(crossed.shortFormulaLastTermM, 'preset.crossedTerm');
    const p105 = run('open', 0.24, 0.6, { centreDistanceM: 1.5 });
    is(p105.halfRimsM, 'p105.piSum');
    is(p105.extraArcM, 'p105.extraArc');
    is(run('crossed', 0.25, 0.35, { beltLengthM: 3 }).halfRimsM, 'p006.piSum');
    // Crossed, the extra curve is on R + r: with half of each rim it makes the two curves.
    same(crossed.halfRimsM + crossed.extraArcM, lessonValue('preset.crossedCurves'), 'preset.crossedCurves');
  });

  it('gives the one correction by hand with a belt of a given length, and not otherwise', () => {
    const cases = [
      ['p005.open', run('open', 0.2, 0.5, { beltLengthM: 3.2 })], ['p005.crossed', run('crossed', 0.2, 0.5, { beltLengthM: 3.2 })],
      ['p006', run('crossed', 0.25, 0.35, { beltLengthM: 3 })],
    ] as const;
    for (const [key, d] of cases) {
      const h = d.handCorrection!;
      is(h.beltLengthM, `${key}.length`);
      is(h.beltLineAngleRad, `${key}.gamma`);
      is(h.twiceCosine, `${key}.twiceCos`);
      near(h.excessM, lessonValue(`${key}.excess`), 1e-12, 0, `${key}.excess`);
      near(h.moveM, lessonValue(`${key}.move`), 1e-12, 0, `${key}.move`);
    }
    is(cases[0][1].handCorrection!.bM, 'p005.b');
    is(cases[2][1].handCorrection!.bM, 'p006.b');
    is(cases[2][1].handCorrection!.rootTermM2, 'p006.rootTerm');
    const p107 = run('open', 0.2, 0.4, { beltLengthM: 3 }).handCorrection!;
    is(p107.bM, 'p107.b');
    is(p107.rootTermM2, 'p107.rootTerm');
    expect(run('open', 0.2, 0.5, { centreDistanceM: 1.2 })).not.toHaveProperty('handCorrection');
  });

  it('turns the short formula round, also for a belt too short to fit, and says when there is no root', () => {
    const at = M.shortFormulaCentreDistance;
    is(at('open', 0.25, 0.35, 3)!, 'p006.slipOpenShort');
    is(at('open', 0.4, 0.8, 3)!, 'p107.slipDiameters');
    is(at('crossed', 0.2, 0.4, 3)!, 'p107.slipCrossed');
    is(at('open', 0.2, 0.3, 1.2)!, 'p108.slipOpenShort');
    is(at('open', 0.2, 0.3, 2.4)!, 'p108.slipOpenShortB');
    expect(at('crossed', 0.2, 0.3, 1.2)).toBeNull();
    same(at('open', 0.2, 0.5, 3.2)!, run('open', 0.2, 0.5, { beltLengthM: 3.2 }).shortFormulaCentreDistanceM!);
  });
});
