// F06 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson, type Run, type Snapshot } from '../../../src/shared/scientific-run';
import * as M from '../model';
import type { F06Data, F06Input, WrapRatioInput } from '../model';

interface Entry { output: string; value?: unknown; unit?: string; atol?: number; rtol?: number; source: string; status?: string; atPsiRad?: number }
interface Case {
  label: string; inputs: Record<string, unknown>; query: number[] | null; expected: Entry[];
  expectedStatus: { status: string; code: string | null; source: string; field?: string };
}
interface Named { property: string; source: string; value?: number; tightTensionN?: number; slackTensionN?: number }
interface Fixture extends Case { id: string; purpose: string; variants?: Case[]; properties?: Named[]; entry?: string }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as {
  topicId: string; ssotRevision: string; tolerance: { rtol: number; atol: Record<string, number> }; fixtures: Fixture[];
};
const fixtures = file.fixtures;
const CASE_KEYS = ['label', 'inputs', 'query', 'expected', 'expectedStatus'];
const FIXTURE_KEYS = [...CASE_KEYS, 'id', 'purpose', 'variants', 'properties', 'entry'];
const ENTRY_KEYS = ['output', 'value', 'unit', 'atol', 'rtol', 'source', 'status', 'atPsiRad'];
const STATUS_KEYS = ['status', 'code', 'source', 'field'];
const unknownKeys = (o: object, known: string[]) => Object.keys(o).filter((k) => !known.includes(k));
const casesOf = (f: Fixture): Case[] => [f, ...(f.variants ?? [])];

/** The string "NaN" in a fixture input stands for a NaN double. */
const inputsOf = (c: Case) => Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? Number.NaN : v])) as unknown as F06Input;
const snapshot = (parametersSI: F06Input): Snapshot<F06Input> => ({
  topicId: 'F06', modelId: 'f06-belt-tension', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-xy-ccw-v1', parametersSI, solverConfig: {},
});
const runOf = (input: F06Input): Run<F06Input, F06Data> => ({ runId: 'test', input: snapshot(input), result: M.solve(snapshot(input)) });

/** A fixture number against the model's, within the entry's own tolerance, or the file's table by unit. */
function close(actual: unknown, expected: number, where: string, unit: string, atol?: number, rtol?: number) {
  const a = atol ?? file.tolerance.atol[unit], r = rtol ?? file.tolerance.rtol;
  expect(a, `${where}: no tolerance for unit ${unit}`).toBeDefined();
  expect(typeof actual, `${where}: ${String(actual)}`).toBe('number');
  expect(Math.abs((actual as number) - expected), `${where}: ${String(actual)} against ${expected}`).toBeLessThanOrEqual(a! + r * Math.abs(expected));
}
const valid = (input: F06Input): F06Data => {
  const out = M.solveBeltTension(input);
  if (out.status !== 'valid') throw Error(`${out.status} ${out.diagnostics.map((d) => d.code).join()}`);
  return out.data;
};
const ratioOf = (frictionCoefficient: number, wrapRad: number): number => {
  const r = M.wrapRatio({ frictionCoefficient, wrapRad });
  if (r.status !== 'valid') throw Error(r.code);
  return r.limitingRatio;
};

/** No minus zero anywhere, and nothing that is not JSON. */
function checkClean(value: unknown, where: string) {
  if (typeof value === 'number') expect(Object.is(value, -0), `${where}: minus zero`).toBe(false);
  else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) checkClean(v, `${where}.${k}`);
}

const exercised = new Set<string>();

function checkRatioCase(c: Case, where: string) {
  expect(c.query).toBeNull();
  const r = M.wrapRatio(inputsOf(c) as unknown as WrapRatioInput);
  expect({ status: r.status, code: r.code }, where).toEqual({ status: c.expectedStatus.status, code: c.expectedStatus.code });
  if (c.expectedStatus.field !== undefined) expect(r.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  if (r.status !== 'valid') { expect(c.expected).toEqual([]); return; }
  expect(r.diagnostics).toEqual([]);
  for (const e of c.expected) {
    expect(e.output, where).toBe('limitingRatio');
    close(r.limitingRatio, e.value as number, `${where} ${e.output}`, e.unit!, e.atol, e.rtol);
  }
}

function checkSolveCase(c: Case, where: string) {
  const input = inputsOf(c);
  const out = M.solveBeltTension(input);
  const run = runOf(input);
  if (!Object.values(c.inputs).includes('NaN')) {
    expect(run.result, `${where}: solve of the snapshot`).toEqual(out);
    canonicalJson(out);
  }
  checkClean(out, where);
  const data = (out.data ?? {}) as Record<string, unknown>;

  if (c.query !== null) {
    expect(out.status, where).toBe('valid');
    for (const psi of c.query) {
      const q = M.query(run, psi);
      expect(q.status, `${where} psi ${psi}`).toBe(c.expectedStatus.status);
      if (q.status === 'valid') {
        expect(q.data.psiRad).toBe(psi);
        close(q.data.grippingTensionN, q.data.tensionN - (data.centrifugalTensionN as number), `${where} gripping at ${psi}`, 'N');
        checkClean(q, where);
      } else expect(q.diagnostics[0]!.code, `${where} psi ${psi}`).toBe(c.expectedStatus.code);
    }
    const asked = c.expected.map((e) => e.atPsiRad);
    if (c.expectedStatus.status === 'valid') expect(asked, `${where}: every queried angle has a value`).toEqual(c.query);
    else expect(c.expected).toEqual([]);
    for (const e of c.expected) {
      expect(e.output).toBe('tensionN');
      const q = M.query(run, e.atPsiRad!);
      if (q.status !== 'valid') throw Error(where);
      close(q.data.tensionN, e.value as number, `${where} tension at ${e.atPsiRad}`, e.unit!, e.atol, e.rtol);
    }
    return;
  }

  expect(out.status, where).toBe(c.expectedStatus.status);
  const codes = out.diagnostics.map((d) => d.code);
  for (const d of out.diagnostics) expect(d.message.length).toBeGreaterThan(0);
  if (c.expectedStatus.code === null) {
    // The only diagnostics of a case without a code: those it lists, or the massless belt's when a limit is given.
    const listed = c.expected.find((e) => e.output === 'diagnostics');
    const massless = c.inputs.beltMassPerMetre === 0 && c.inputs.tensionLimitN !== undefined;
    expect(codes, where).toEqual(listed ? listed.value : massless ? ['f06.massless-belt'] : []);
  } else {
    expect(codes[0], where).toBe(c.expectedStatus.code);
  }
  if (c.expectedStatus.field !== undefined) expect(out.diagnostics[0]!.fields, where).toContain(c.expectedStatus.field);
  if (out.status === 'invalid-input') expect(c.expected).toEqual([]);

  for (const e of c.expected) {
    const at = `${where} ${e.output}`;
    expect(unknownKeys(e, ENTRY_KEYS), at).toEqual([]);
    expect(e.atPsiRad, at).toBeUndefined();
    if (e.output === 'diagnostics') continue; // checked above
    if (e.status !== undefined) {
      expect(e.status, at).toBe('absent');
      expect(Object.hasOwn(data, e.output), `${at} must be absent`).toBe(false);
      continue;
    }
    expect(Object.hasOwn(data, e.output), `${at} is missing`).toBe(true);
    if (typeof e.value === 'number') close(data[e.output], e.value, at, e.unit!, e.atol, e.rtol);
    else {
      expect(['string', 'boolean'], at).toContain(typeof e.value);
      expect(data[e.output], at).toBe(e.value);
    }
  }
}

// ---------------------------------------------------------------- the fixture properties
const GRID_MU = [0.05, 0.2, 0.35, 0.6];
const GRID_WRAP = [30, 120, 180, 250, 340].map((d) => (d * Math.PI) / 180);
const GRID_MASS = [0.1, 0.5, 1];
const GRID_LIMIT = [500, 3000];
const GRID_SPEED = [1, 10];
interface Point { mu: number; theta: number; m: number; v: number; limit: number }
/** The 240 cases of F06-F33. */
const GRID: Point[] = GRID_MU.flatMap((mu) => GRID_WRAP.flatMap((theta) => GRID_MASS.flatMap((m) => GRID_LIMIT.flatMap((limit) =>
  GRID_SPEED.map((v) => ({ mu, theta, m, v, limit }))))));
const flat = (g: Point) => ({
  section: 'flat', frictionCoefficient: g.mu, wrapDriverRad: g.theta, beltMassPerMetre: g.m, beltSpeedMPerS: g.v,
}) as const;
const atLimit = (g: Point): F06Input => ({ ...flat(g), given: 'tension-limit', tensionLimitN: g.limit });
/**
 * Power at the limit at another speed, through the model. Past its 100 m/s (mass 0.1 kg/m at 3000 N has its best speed there) the same
 * power comes from four times the mass at half the speed, doubled: (T - m v^2) v is unchanged but for the factor v.
 */
const powerAt = (g: Point, v: number): number => (v > 100 ? 2 * powerAt({ ...g, m: 4 * g.m }, v / 2) : valid(atLimit({ ...g, v })).powerW!);

const PROPERTIES: Record<string, (p: Named, f: Fixture) => void> = {
  'ratio of the whole tensions (not a model output)': (p, f) => {
    const d = valid(inputsOf(f));
    close(d.tightTensionN! / d.slackTensionN!, p.value!, p.property, '1');
  },
  'tensions at the slip power': (p, f) => {
    const input = inputsOf(f);
    const d = valid({ ...input, loadPowerW: valid(input).slipPowerW! } as F06Input);
    expect(d.slipState).toBe('on-the-point-of-slipping');
    close(d.tightTensionN, p.tightTensionN!, p.property, 'N');
    close(d.slackTensionN, p.slackTensionN!, p.property, 'N');
  },
  'ratio of the whole tensions in the second pair, below the limit (the common slip)': (p, f) => {
    const d = valid(inputsOf(f.variants![0]!));
    close(d.tightTensionN! / d.slackTensionN!, p.value!, p.property, '1');
    expect(d.tightTensionN! / d.slackTensionN!).toBeLessThan(d.limitingRatio);
    expect(d.grippingRatio!).toBeGreaterThan(d.limitingRatio);
  },
  "the other pulley's limit": (p, f) => {
    close(ratioOf(f.inputs.frictionCoefficient as number, f.inputs.wrapDrivenRad as number), p.value!, p.property, '1');
  },
  'the ratio rises with wrap': (p) => {
    close(Math.min(...GRID_MU.flatMap((mu) => GRID_WRAP.map((t) => ratioOf(mu, t + 0.01) - ratioOf(mu, t)))), p.value!, p.property, '1');
  },
  "a V-belt's ratio exceeds a flat belt's": (p) => {
    const factors = GRID_MU.flatMap((mu) => GRID_WRAP.flatMap((theta) => [30, 40, 60].map((groove) => {
      const base = { mu, theta, m: 0.1, v: 1, limit: 500 };
      const v = valid({ ...atLimit(base), section: 'v-belt', grooveAngleRad: (groove * Math.PI) / 180 });
      return v.limitingRatio / valid(atLimit(base)).limitingRatio;
    })));
    close(Math.min(...factors), p.value!, p.property, '1');
  },
  'the best speed beats its neighbours at 1 %': (p) => {
    const margins = GRID.map((g) => {
      const d = valid(atLimit(g)), vb = d.bestSpeedMPerS!;
      close(powerAt(g, vb), d.bestPowerW!, 'best power', 'W');
      return d.bestPowerW! - Math.max(powerAt(g, 0.99 * vb), powerAt(g, 1.01 * vb));
    });
    close(Math.min(...margins), p.value!, p.property, 'W');
  },
  "the slip power at the limit's initial tension equals the power at the limit": (p) => {
    const gaps = GRID.map((g) => {
      const lim = valid(atLimit(g));
      const d = valid({ ...flat(g), given: 'initial-tension', initialTensionN: lim.initialTensionN!, loadPowerW: 0 });
      return Math.abs(d.slipPowerW! / lim.powerW! - 1);
    });
    expect(gaps).toHaveLength(240);
    close(Math.max(...gaps), p.value!, p.property, '1');
  },
  'the pair at the limit is on the point of slipping': () => {
    const states = GRID.map((g) =>
      valid({ ...flat(g), given: 'tension-pair', tightTensionN: g.limit, slackTensionN: valid(atLimit(g)).slackTensionN! }).slipState);
    expect(states).toEqual(Array<string>(240).fill('on-the-point-of-slipping'));
  },
};

describe('F06 fixtures', () => {
  it('has a shape this test knows', () => {
    expect(file.topicId).toBe('F06');
    expect(file.ssotRevision).toBe('0.3');
    expect(fixtures).toHaveLength(39);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 39 }, (_, i) => `F06-F${i}`));
    for (const f of fixtures) {
      expect(unknownKeys(f, FIXTURE_KEYS), f.id).toEqual([]);
      for (const c of casesOf(f)) {
        expect(unknownKeys(c, f === c ? FIXTURE_KEYS : CASE_KEYS), f.id).toEqual([]);
        expect(unknownKeys(c.expectedStatus, STATUS_KEYS), f.id).toEqual([]);
        for (const e of c.expected) expect(unknownKeys(e, ENTRY_KEYS), f.id).toEqual([]);
      }
      if (f.entry !== undefined) expect(f.entry, f.id).toBe('wrapRatio');
      for (const p of f.properties ?? []) expect(Object.keys(PROPERTIES), f.id).toContain(p.property);
    }
  });

  for (const f of fixtures) {
    it(`${f.id}: ${f.purpose}`, () => {
      for (const c of casesOf(f)) {
        if (f.entry === 'wrapRatio') checkRatioCase(c, `${f.id} [${c.label}]`);
        else checkSolveCase(c, `${f.id} [${c.label}]`);
      }
      for (const p of f.properties ?? []) {
        expect(unknownKeys(p, ['property', 'source', 'value', 'tightTensionN', 'slackTensionN']), f.id).toEqual([]);
        PROPERTIES[p.property]!(p, f);
      }
      exercised.add(f.id);
    });
  }

  it('has exercised every fixture', () => {
    expect([...exercised].sort()).toEqual(fixtures.map((f) => f.id).sort());
    expect(fixtures.reduce((n, f) => n + casesOf(f).length, 0)).toBe(95);
  });
});

// ---------------------------------------------------------------- properties of SSOT 5.2
const preset = M.F06_DEFAULT_INPUT;
const common = {
  section: 'flat', frictionCoefficient: 0.3, wrapDriverRad: 2.89093699125366, wrapDrivenRad: 3.39224831592592, beltMassPerMetre: 0.35,
  beltSpeedMPerS: 9.42477796076938,
} as const;

describe('F06 properties', () => {
  it('has the ratio 1 at zero wrap or zero mu, rising with wrap', () => {
    for (const x of [0, 0.3, 6]) expect(ratioOf(x, 0)).toBe(1);
    for (const t of [0, 1, 20 * Math.PI]) expect(ratioOf(0, t)).toBe(1);
    let last = 0;
    for (let i = 0; i <= 200; i++) {
      const r = ratioOf(0.25, (i * 20 * Math.PI) / 200);
      expect(r).toBeGreaterThan(last);
      last = r;
    }
  });

  it("gives a V-belt a larger ratio than a flat belt, over the whole range of grooves, with wrapRatio's own number", () => {
    for (const degrees of [20, 30, 40, 60, 90]) {
      const d = valid({ ...preset, section: 'v-belt', grooveAngleRad: (degrees * Math.PI) / 180 });
      expect(d.limitingRatio).toBeGreaterThan(valid(preset).limitingRatio);
      expect(d.limitingRatio).toBe(ratioOf(d.effectiveCoefficient, d.governingWrapRad));
    }
    // The narrowest groove with mu 1 is inside the domain of the ratio entry, at ten turns.
    const widest = valid({ ...preset, section: 'v-belt', grooveAngleRad: Math.PI / 9, frictionCoefficient: 1, wrapDriverRad: 20 * Math.PI, wrapDrivenRad: 20 * Math.PI });
    expect(Number.isFinite(widest.limitingRatio)).toBe(true);
    expect(widest.effectiveCoefficient).toBeLessThan(6);
  });

  it('always takes the smaller wrap', () => {
    for (const a of [0.5, 2, 3, 4]) for (const b of [0.5, 2, 3, 4]) {
      const d = valid({ ...preset, wrapDriverRad: a, wrapDrivenRad: b });
      expect(d.governingWrapRad).toBe(Math.min(a, b));
      expect(d.governingPulley).toBe(a === b ? 'equal' : a < b ? 'driver' : 'driven');
    }
  });

  it('carries nothing at rest and at the no-power speed, most at the best speed, and never more than the massless belt', () => {
    for (const g of GRID) {
      const d = valid(atLimit(g));
      expect(powerAt(g, 0)).toBe(0);
      if (d.noPowerSpeedMPerS! <= 100) expect(Math.abs(powerAt(g, d.noPowerSpeedMPerS!))).toBeLessThanOrEqual(1e-9);
      expect(d.powerW!).toBeLessThanOrEqual(d.powerMassIgnoredW!);
      const curve = d.powerCurve!;
      expect(curve).toHaveLength(101);
      expect(curve[0]).toEqual({ beltSpeedMPerS: 0, powerW: 0 });
      expect(curve[100]).toEqual({ beltSpeedMPerS: d.noPowerSpeedMPerS, powerW: 0 });
      for (const p of curve) {
        expect(p.powerW).toBeGreaterThanOrEqual(0);
        expect(p.powerW).toBeLessThanOrEqual(d.bestPowerW! * (1 + 1e-12));
      }
    }
  });

  it('draws every point of the preset curve from the limit, the mass, the ratio and the no-power speed of the fixtures', () => {
    const of = (id: string, output: string) => fixtures.find((f) => f.id === `F06-${id}`)!.expected.find((e) => e.output === output)!.value as number;
    const ratio = of('F1', 'limitingRatio'), v0 = of('F2', 'noPowerSpeedMPerS'), curve = valid(preset).powerCurve!;
    expect(curve).toHaveLength(101);
    curve.forEach((p, i) => {
      const v = (v0 * i) / 100;
      expect(p.beltSpeedMPerS).toBeCloseTo(v, 9);
      expect(p.powerW).toBeCloseTo((900 - 0.35 * v * v) * (1 - 1 / ratio) * v, 6);
    });
  });

  it('gives the half rim pull and the two gripping tensions the reference prints', () => {
    const { lesson } = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { lesson: { key: string; value: number }[] };
    const want = (key: string) => lesson.find((e) => e.key === key)!.value;
    const atLimitData = valid(preset);
    expect(atLimitData.tightGrippingTensionN).toBeCloseTo(want('c4.grippingTight'), 9);
    expect(atLimitData.slackGrippingTensionN).toBeCloseTo(want('c4.grippingSlack'), 9);
    const range = valid({ ...common, given: 'power-required', loadPowerW: 3000, tensionLimitN: 900 });
    expect(range.halfRimPullN).toBeCloseTo(want('c4.halfRimPull'), 9);
    const belt = (mu: number, wrapDeg: number, m: number, v: number) =>
      ({ section: 'flat', frictionCoefficient: mu, wrapDriverRad: (wrapDeg * Math.PI) / 180, beltMassPerMetre: m, beltSpeedMPerS: v }) as const;
    const second = valid({ ...belt(0.35, 170, 0.25, 12), given: 'initial-tension', initialTensionN: 500, loadPowerW: 2500 });
    expect(second.halfRimPullN).toBeCloseTo(want('p006.halfRimPull'), 9);
    const fifth = valid({ ...belt(0.3, 160, 0.3, 10), given: 'initial-tension', initialTensionN: 450, loadPowerW: 3000 });
    expect(fifth.halfRimPullN).toBeCloseTo(want('p105.halfRimPull'), 9);
    expect(fifth.tightGrippingTensionN).toBeCloseTo(want('p105.grippingTight'), 9);
    expect(fifth.slackGrippingTensionN).toBeCloseTo(want('p105.grippingSlack'), 9);
    for (const [pair, tight, slack] of [[[600, 300], 'A', 'A'], [[650, 290], 'B', 'B']] as const) {
      const d = valid({ ...belt(0.3, 160, 0.2, 10), given: 'tension-pair', tightTensionN: pair[0], slackTensionN: pair[1] });
      expect(d.tightGrippingTensionN).toBeCloseTo(want('p101.grippingTight' + tight), 9);
      expect(d.slackGrippingTensionN).toBeCloseTo(want('p101.grippingSlack' + slack), 9);
    }
    // A pair whose slack side is not above T_c has no gripping ratio, and so no gripping tensions either.
    const impossible = valid({ ...common, given: 'tension-pair', tightTensionN: 900, slackTensionN: 20 });
    expect(impossible.tightGrippingTensionN).toBeUndefined();
    expect(impossible.slackGrippingTensionN).toBeUndefined();
  });

  it('never reports a pair below the limit as slipping, nor one above it as holding', () => {
    for (const g of GRID) {
      const L = ratioOf(g.mu, g.theta), tc = g.m * g.v * g.v, slackGrip = 100;
      const pair = (ratio: number) =>
        valid({ ...flat(g), given: 'tension-pair', tightTensionN: tc + ratio * slackGrip, slackTensionN: tc + slackGrip }).slipState;
      expect(pair(1 + (L - 1) * 0.999)).toBe('holding');
      expect(pair(L * 1.001)).toBe('slipping');
    }
  });

  it('closes the budget at the power at the limit, and never gives too few belts', () => {
    for (const g of GRID) {
      const lim = valid(atLimit(g));
      const budget = (loadPowerW: number) => valid({ ...flat(g), given: 'power-required', tensionLimitN: g.limit, loadPowerW });
      const at = budget(lim.powerW!);
      expect(at.budgetFeasible).toBe(true);
      expect(at.beltsNeeded).toBe(1);
      close(at.leastInitialTensionN, at.mostInitialTensionN!, 'budget closes', 'N');
      expect(budget(lim.powerW! * 0.999).budgetFeasible).toBe(true);
      expect(budget(lim.powerW! * 1.001).budgetFeasible).toBe(false);
      expect(budget(lim.powerW! * 1.001).beltsNeeded).toBe(2);
      for (const factor of [0.4, 1, 2, 3, 7.3]) {
        const load = lim.powerW! * factor;
        if (load > 2_000_000) continue;
        expect(budget(load).beltsNeeded! * lim.powerW!).toBeGreaterThanOrEqual(load * (1 - 1e-9));
      }
    }
    expect(valid({ ...common, given: 'power-required', tensionLimitN: 900, loadPowerW: 0 }).beltsNeeded).toBe(0);
  });

  it('queries the slack tension at psi 0, the tight tension at theta and rises between, also with a huge ratio', () => {
    const inputs: F06Input[] = [
      preset,
      { ...preset, section: 'v-belt', grooveAngleRad: Math.PI / 4 },
      { ...preset, wrapDriverRad: 20 * Math.PI, wrapDrivenRad: 20 * Math.PI, frictionCoefficient: 1 },
      { ...common, given: 'power-required', loadPowerW: 3000 },
      { ...common, given: 'tension-pair', tightTensionN: 900, slackTensionN: 396.111870083908 },
      { ...common, given: 'initial-tension', initialTensionN: 648.055935041954, loadPowerW: 4749.03374152649 },
    ];
    for (const input of inputs) {
      const run = runOf(input), d = valid(input);
      let last = 0;
      for (let i = 0; i <= 100; i++) {
        const q = M.query(run, (d.governingWrapRad * i) / 100);
        if (q.status !== 'valid') throw Error(q.diagnostics[0]!.code);
        expect(q.data.tensionN).toBeGreaterThanOrEqual(last);
        if (i === 0) close(q.data.tensionN, d.slackTensionN!, 'slack end', 'N');
        if (i === 100) close(q.data.tensionN, d.tightTensionN!, 'tight end', 'N');
        last = q.data.tensionN;
      }
    }
  });
});

// ---------------------------------------------------------------- input rules and states that no fixture covers
const codeOf = (raw: unknown): string | undefined => {
  const r = M.validate(raw);
  return r.ok ? undefined : r.diagnostics[0]!.code;
};
const BY_GIVEN: Record<string, Record<string, number>> = {
  'tension-limit': { tensionLimitN: 900 },
  'initial-tension': { initialTensionN: 500, loadPowerW: 1000 },
  'tension-pair': { tightTensionN: 600, slackTensionN: 300 },
  'power-required': { loadPowerW: 1000 },
};

describe('F06 input rules', () => {
  it('accepts each way of giving the tensions and needs exactly its keys', () => {
    for (const [given, keys] of Object.entries(BY_GIVEN)) {
      const good: Record<string, unknown> = { ...common, given, ...keys };
      expect(codeOf(good), given).toBeUndefined();
      for (const k of [...Object.keys(keys), 'section', 'frictionCoefficient', 'wrapDriverRad', 'beltMassPerMetre', 'beltSpeedMPerS', 'given']) {
        const missing = { ...good };
        delete missing[k];
        expect(codeOf(missing), `${given} without ${k}`).toBe('f06.not-valid');
      }
      for (const k of Object.keys(good)) {
        for (const value of [undefined, null, Number.NaN, Number.POSITIVE_INFINITY, '1', {}])
          expect(codeOf({ ...good, [k]: value }), `${given} ${k} ${String(value)}`).toBe('f06.not-valid');
      }
    }
  });

  it('allows a tension limit only where SSOT 2.2 does, and no key of another mode', () => {
    for (const given of ['initial-tension', 'power-required'])
      expect(codeOf({ ...common, given, ...BY_GIVEN[given], tensionLimitN: 900 }), given).toBeUndefined();
    expect(codeOf({ ...common, given: 'tension-pair', ...BY_GIVEN['tension-pair'], tensionLimitN: 900 })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, loadPowerW: 0 })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, initialTensionN: 0 })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, tightTensionN: 1 })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, grooveAngleRad: 0.7 })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, section: 'rope' })).toBe('f06.not-valid');
    expect(codeOf({ ...preset, given: 'speed' })).toBe('f06.not-valid');
    for (const raw of [null, undefined, 3, 'x', [preset]]) expect(codeOf(raw)).toBe('f06.not-valid');
  });

  it('holds every range, ends included, and names the field', () => {
    const vee = { ...preset, section: 'v-belt', grooveAngleRad: Math.PI / 4 };
    const bases: Record<string, Record<string, unknown>> = {
      grooveAngleRad: vee, frictionCoefficient: preset, wrapDriverRad: preset, wrapDrivenRad: preset, beltMassPerMetre: preset,
      beltSpeedMPerS: preset, tensionLimitN: preset, initialTensionN: { ...common, given: 'initial-tension', ...BY_GIVEN['initial-tension'] },
      loadPowerW: { ...common, given: 'power-required', ...BY_GIVEN['power-required'] },
    };
    for (const [key, base] of Object.entries(bases)) {
      const { min, max } = M.F06_LIMITS[key as keyof typeof M.F06_LIMITS];
      for (const x of [min, max]) expect(codeOf({ ...base, [key]: x }), `${key} ${x}`).toBeUndefined();
      for (const x of [min - 1e-6, max * (1 + 1e-9) + 1e-9]) {
        const r = M.validate({ ...base, [key]: x });
        if (r.ok) throw Error(`${key} ${x} accepted`);
        expect(r.diagnostics[0]).toMatchObject({ code: 'f06.out-of-range', fields: [key] });
      }
    }
    const pair = { ...common, given: 'tension-pair' };
    expect(codeOf({ ...pair, tightTensionN: 100_000, slackTensionN: 100_000 })).toBeUndefined();
    expect(codeOf({ ...pair, tightTensionN: 1, slackTensionN: 0 })).toBe('f06.out-of-range');
    expect(codeOf({ ...pair, tightTensionN: 100_001, slackTensionN: 1 })).toBe('f06.out-of-range');
    expect(codeOf({ ...pair, tightTensionN: 1, slackTensionN: 2 })).toBe('f06.tight-below-slack');
  });

  it('returns a copy without -0 and leaves the input alone', () => {
    const raw = Object.freeze({ ...preset, frictionCoefficient: -0, beltSpeedMPerS: -0 });
    const r = M.validate(raw);
    if (!r.ok) throw Error('refused');
    checkClean(r.value, 'value');
    expect(r.value).not.toBe(raw);
    checkClean(M.solveBeltTension(raw), 'outcome');
    checkClean(M.solveBeltTension({ ...common, frictionCoefficient: -0, given: 'power-required', loadPowerW: -0, tensionLimitN: 900 }), 'outcome');
    expect(M.solveBeltTension({ ...preset, frictionCoefficient: 2 }).status).toBe('invalid-input');
  });

  it('refuses a snapshot of anything else', () => {
    const good = snapshot(preset);
    for (const bad of [
      { ...good, topicId: 'F05' }, { ...good, modelId: 'x' }, { ...good, modelVersion: '0.2.0' }, { ...good, schemaVersion: 2 },
      { ...good, conventionId: 'x' }, { ...good, solverConfig: { a: 1 } }, { ...good, extra: 1 },
    ]) {
      const out = M.solve(bad as Snapshot<F06Input>);
      expect(out.status).toBe('unsupported');
      expect(out.diagnostics[0]!.code).toBe('f06.unsupported-snapshot');
    }
  });

  it('refuses wrapRatio inputs that are not exactly the two numbers in range', () => {
    const code = (raw: unknown) => M.wrapRatio(raw as WrapRatioInput).code;
    expect(code({ frictionCoefficient: 0, wrapRad: 0 })).toBeNull();
    expect(code({ frictionCoefficient: 6, wrapRad: 20 * Math.PI })).toBeNull();
    for (const raw of [null, {}, { frictionCoefficient: 0.3 }, { wrapRad: 1 }, { frictionCoefficient: 0.3, wrapRad: Number.NaN },
      { frictionCoefficient: '0.3', wrapRad: 1 }, { frictionCoefficient: 0.3, wrapRad: 1, beltSpeedMPerS: 0 }])
      expect(code(raw), JSON.stringify(raw)).toBe('f06.not-valid');
    for (const raw of [{ frictionCoefficient: -1e-9, wrapRad: 1 }, { frictionCoefficient: 0.3, wrapRad: -1e-9 },
      { frictionCoefficient: 6.000001, wrapRad: 1 }, { frictionCoefficient: 0.3, wrapRad: 20 * Math.PI + 1e-9 }])
      expect(code(raw), JSON.stringify(raw)).toBe('f06.out-of-range');
  });

  it('refuses a query where the tension round the wrap is not given', () => {
    const codes = (input: F06Input, psi = 1) => {
      const q = M.query(runOf(input), psi);
      return [q.status, q.status === 'valid' ? null : q.diagnostics[0]!.code];
    };
    const loaded = { ...common, given: 'initial-tension' } as const;
    expect(codes({ ...loaded, initialTensionN: 648.055935041954, loadPowerW: 3000 })).toEqual(['unsupported', 'f06.below-limit']);
    expect(codes({ ...loaded, initialTensionN: 400, loadPowerW: 3000 })).toEqual(['unsupported', 'f06.slipping']);
    expect(codes({ ...loaded, initialTensionN: 400, loadPowerW: 10_000 })).toEqual(['unsupported', 'f06.slipping']);
    expect(codes({ ...loaded, initialTensionN: 30, loadPowerW: 0 })).toEqual(['unsupported', 'f06.slipping']); // no grip
    expect(codes(preset, Number.NaN)).toEqual(['invalid-input', 'f06.not-valid']);
    expect(codes({ ...preset, beltSpeedMPerS: 55 })).toEqual(['infeasible', 'f06.centrifugal-over-limit']);
    expect(codes({ ...preset, frictionCoefficient: 2 })).toEqual(['invalid-input', 'f06.out-of-range']);
  });

  it('gives the states that no fixture holds', () => {
    // A pair with the slack side at or below the centrifugal tension (31.1 N).
    const low = valid({ ...common, given: 'tension-pair', tightTensionN: 600, slackTensionN: 30 });
    expect(low.slipState).toBe('slipping');
    expect(low.grippingRatio).toBeUndefined();
    const none = valid({ ...common, given: 'tension-pair', tightTensionN: 30, slackTensionN: 30 });
    expect(none.slipState).toBe('no-grip');
    for (const k of ['tightTensionN', 'slackTensionN', 'rimPullN', 'powerW', 'grippingRatio', 'wrapNeededRad'] as const) expect(none[k]).toBeUndefined();
    // No friction: an initial tension cannot carry any load, and with no load it is at its (unit) limit.
    const smooth = { ...common, frictionCoefficient: 0, given: 'initial-tension', initialTensionN: 500 } as const;
    expect(valid({ ...smooth, loadPowerW: 1 })).toMatchObject({ slipState: 'no-grip', slipPowerW: 0 });
    expect(valid({ ...smooth, loadPowerW: 0 })).toMatchObject({ slipState: 'on-the-point-of-slipping', slipPowerW: 0 });
    // Power required: no load, a belt at rest and a limit below the centrifugal tension.
    const idle = valid({ ...common, given: 'power-required', loadPowerW: 0, tensionLimitN: 900 });
    expect(idle).toMatchObject({ slipState: 'on-the-point-of-slipping', budgetFeasible: true, mostInitialTensionN: 900 });
    expect(idle.grippingRatio).toBeUndefined();
    close(idle.leastInitialTensionN, idle.centrifugalTensionN, 'no load', 'N');
    expect(valid({ ...common, beltSpeedMPerS: 0, given: 'power-required', loadPowerW: 0 }).powerW).toBe(0);
    const rest = M.solveBeltTension({ ...common, beltSpeedMPerS: 0, given: 'power-required', loadPowerW: 1 });
    expect([rest.status, rest.diagnostics[0]!.code]).toEqual(['unsupported', 'f06.at-rest']);
    const fast = valid({ ...common, beltSpeedMPerS: 55, given: 'power-required', loadPowerW: 1000, tensionLimitN: 900 });
    expect(fast).toMatchObject({ budgetFeasible: false, speedState: 'above-best' });
    expect(fast.powerAtLimitW).toBeUndefined();
    expect(fast.beltsNeeded).toBeUndefined();
    // A grip too slight for any finite tension.
    const slight = M.solveBeltTension({ ...common, frictionCoefficient: 5e-324, wrapDriverRad: 1, wrapDrivenRad: 1, given: 'power-required', loadPowerW: 1000 });
    expect([slight.status, slight.diagnostics[0]!.code]).toEqual(['infeasible', 'f06.no-grip']);
    // A mass so small that no speed is a finite number is treated as far as the speeds go like no mass.
    expect(valid({ ...preset, beltMassPerMetre: 5e-324 }).bestSpeedMPerS).toBeUndefined();
    // An infeasible run still has the curve of its belt.
    const over = M.solveBeltTension({ ...preset, beltSpeedMPerS: 55 });
    expect(over.status).toBe('infeasible');
    expect(over.data?.powerCurve).toHaveLength(101);
    expect(over.data?.tightTensionN).toBeUndefined();
    expect(over.data?.powerW).toBeUndefined();
  });
});

// ---------------------------------------------------------------- the short piece, against section 12 of the reference output
describe('F06 forces on a short piece', () => {
  const lesson = (file as unknown as { lesson: { key: string; value: number }[] }).lesson;
  const ref = (key: string): number => lesson.find((e) => e.key === key)!.value;
  const run = runOf(M.F06_DEFAULT_INPUT), degree = Math.PI / 180;

  it('gives the end tensions, the push, the friction limit and the end pulls of a 1 degree piece at 90 degrees', () => {
    const out = M.pieceForces(run, 90 * degree, degree);
    if (out.status !== 'valid') throw Error(out.diagnostics[0]!.code);
    const d = out.data;
    for (const [got, key] of [
      [d.slackEndTensionN, 'c1.slackEndTension'], [d.tightEndTensionN, 'c1.tightEndTension'], [d.differenceN, 'c1.difference'],
      [d.rimPushN, 'c1.rimPush'], [d.frictionLimitN, 'c1.frictionLimit'], [d.inwardPullN, 'c1.inwardPull'],
      [d.alongPullN, 'c1.alongPull'], [d.remainderN, 'c1.remainder'],
    ] as const) close(got, ref(key), key, 'N', 1e-9);
    close(M.flankPushN(d.rimPushN, 40 * degree), ref('c1.flankPush'), 'c1.flankPush', 'N', 1e-9);
  });

  it('refuses a piece with no width or with an end off the arc, and a run with no tension round the wrap', () => {
    for (const width of [0, -1, Number.NaN, Math.PI]) expect(M.pieceForces(run, 1, width).status).toBe('invalid-input');
    expect(M.pieceForces(run, 0, degree).status).toBe('unsupported');
    expect(M.pieceForces(run, 200 * degree, degree).status).toBe('unsupported');
    expect(M.pieceForces(runOf({ ...M.F06_DEFAULT_INPUT, beltSpeedMPerS: 55 }), 1, degree).status).toBe('infeasible');
  });
});
