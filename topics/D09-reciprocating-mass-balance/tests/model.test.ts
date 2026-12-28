// D09 model against every fixture of draft/fixtures.json, read in place, plus the properties of SSOT 5.2 and the input rules that no
// fixture covers. Expected numbers come from the fixtures or from closed forms written here, never from the model under test.
import { describe, expect, it, vi } from 'vitest';
import data from '../draft/fixtures.json';
import * as model from '../model';
import type { Params, QueryData, RunData } from '../model';
import type { Run } from '../../../src/shared/scientific-run';
import { d01ForcesAt, d01InertiaForceAt } from '../../D01-slider-crank-forces-torque/model';

type Bag = Record<string, unknown>;
type Tolerance = { rtol: number; atol: number } | 'exact';
interface Fixture { id: string; inputs: Bag; expected: Bag; tolerance: unknown }
// Several tests here search or sweep a whole cycle and take seconds; under a loaded machine the default 5 s limit is too short.
vi.setConfig({ testTimeout: 30_000 });

const fixtures = data.fixtures as unknown as Fixture[];
const TURN = 2 * Math.PI;

// ------------------------------------------------------------------------------------------------ running a fixture case

/** The parameters of a fixture case: everything but the solver settings, the query and the grid list. */
function paramsOf(inputs: Bag): Params {
  const params = Object.fromEntries(Object.entries(inputs).filter(([k]) => k !== 'solverConfig' && k !== 'query' && k !== 'gridPoints'));
  // JSON cannot hold a number that is not finite; the file writes it as the word "NaN".
  if (params.reciprocatingMassKg === 'NaN') params.reciprocatingMassKg = NaN;
  return params as unknown as Params;
}
function runOf(params: Params, solverConfig: Bag = {}): Run<Params, RunData> {
  const snapshot = model.snapshotOf(params);
  // A fixture's empty solver configuration means no setting of its own; anything it adds reaches the model beside the model versions.
  const input = { ...snapshot, solverConfig: { ...snapshot.solverConfig, ...solverConfig } };
  return { runId: 'test', input, result: model.solve(input) };
}
function solved(params: Params): RunData {
  const { result } = runOf(params);
  if (result.status !== 'valid') throw new Error(`${result.status} ${result.diagnostics.map((d) => d.code).join()}`);
  return result.data;
}
function queried(params: Params, theta: number): QueryData {
  const found = model.query(runOf(params), theta);
  if (found.status !== 'valid') throw new Error(found.status);
  return found.data;
}

/** Cosine or sine amplitude of order k of a quantity of the crank angle, from 360 queries. */
function amplitude(values: readonly number[], k: number, part: typeof Math.cos): number {
  return (2 / values.length) * values.reduce((sum, v, j) => sum + v * part((k * j * TURN) / values.length), 0);
}
const turnOfQueries = (params: Params): QueryData[] => {
  const run = runOf(params);
  return Array.from({ length: 360 }, (_, j) => {
    const found = model.query(run, (j * TURN) / 360);
    if (found.status !== 'valid') throw new Error(found.status);
    return found.data;
  });
};

/** What the model says for one expected key of one case. Each name here is a key the fixtures use. */
function actualOf(inputs: Bag, key: string): unknown {
  const params = paramsOf(inputs);
  if (key === 'status' || key === 'code') {
    const run = runOf(params, (inputs.solverConfig ?? {}) as Bag);
    const query = inputs.query as { thetaRad: number } | undefined;
    const outcome = query ? model.query(run, query.thetaRad) : run.result;
    if (key === 'status') return outcome.status;
    expect(outcome.diagnostics, 'one diagnostic').toHaveLength(1);
    return outcome.diagnostics[0]!.code;
  }
  if (key === 'diagnostics') return runOf(params).result.diagnostics.map((d) => d.code);

  // Quantities at a crank angle, or at each angle of a list.
  const atAngle: Record<string, (q: QueryData, P: number) => unknown> = {
    exactForce: (q) => q.cylinders[0]!.exactForce,
    primary: (q) => q.cylinders[0]!.primary,
    secondary: (q) => q.cylinders[0]!.secondary,
    shortForm: (q) => q.cylinders[0]!.shortForm,
    // Not an output of its own (P102 asks the learner for it): the gap between two outputs as a share of P.
    apartPercentOfP: (q, P) => (100 * Math.abs(q.cylinders[0]!.exactForce - q.cylinders[0]!.shortForm)) / P,
    primaryLeftAlong: (q) => q.counterweightLeft!.alongPrimary,
    primaryLeftAcross: (q) => q.counterweightLeft!.across,
    primaryLeftSize: (q) => q.counterweightLeft!.primarySize,
    primaryLeftDirectionRad: (q) => q.counterweightLeft!.primaryDirectionRad,
    exactForceLeftAlong: (q) => q.counterweightLeft!.alongExact,
    engineExactForce: (q) => q.engine.exactForce,
    enginePrimaryForce: (q) => q.engine.primaryForce,
    engineSecondaryForce: (q) => q.engine.secondaryForce,
    engineExactCouple: (q) => q.engine.exactCouple,
  };
  if (atAngle[key]) {
    const theta = (inputs.query as { thetaRad: number | number[] }).thetaRad, P = solved(params).primaryAmplitude;
    const at = (t: number) => atAngle[key]!(queried(params, t), P);
    return Array.isArray(theta) ? theta.map(at) : at(theta);
  }

  // The orders of the force left by a counterweight (F4), read off the queries round a turn.
  const left: Record<string, [number, typeof Math.cos, 'alongExact' | 'across']> = {
    firstAlong: [1, Math.cos, 'alongExact'], firstAcross: [1, Math.sin, 'across'],
    second: [2, Math.cos, 'alongExact'], fourth: [4, Math.cos, 'alongExact'], sixth: [6, Math.cos, 'alongExact'],
  };
  if (left[key]) {
    const [order, part, which] = left[key]!;
    return Math.abs(amplitude(turnOfQueries(params).map((q) => q.counterweightLeft![which]), order, part));
  }

  const run = solved(params), harmonics = run.exactHarmonics;
  const ofRun: Record<string, () => unknown> = {
    motionState: () => run.motionState,
    rodToCrankRatio: () => run.rodToCrankRatio,
    primaryAmplitude: () => run.primaryAmplitude,
    secondaryAmplitude: () => run.secondaryAmplitude,
    forceAtExtendedStop: () => run.stopForces.extendedN,
    forceAtFoldedStop: () => run.stopForces.foldedN,
    exactSecondHarmonic: () => harmonics!.h2,
    exactHarmonic1: () => harmonics!.h1,
    exactHarmonic2: () => harmonics!.h2,
    exactHarmonic4: () => harmonics!.h4,
    exactHarmonic6: () => harmonics!.h6,
    exactHarmonic8: () => harmonics!.h8,
    shortFormLargestError: () => run.shortFormLargestError.forceN,
    shortFormLargestErrorAngleRad: () => run.shortFormLargestError.angleRad,
    shortFormLargestErrorPercentOfP: () => run.shortFormLargestError.percentOfP,
    counterweightMassKg: () => run.counterweight!.massKg,
    primaryLeftLargestAlong: () => run.primaryLeftLargest!.along,
    primaryLeftLargestAcross: () => run.primaryLeftLargest!.across,
    primaryLeftLargestAny: () => run.primaryLeftLargest!.any,
    exactLeftLargestAlong: () => run.exactLeftLargest!.along.value,
    exactLeftLargestAcross: () => run.exactLeftLargest!.across.value,
    exactLeftLargestAny: () => run.exactLeftLargest!.any.value,
    exactLeftLargestAnyAngleRad: () => run.exactLeftLargest!.any.angleRad,
    primaryForce: () => run.primaryForce,
    primaryCouple: () => run.primaryCouple,
    secondaryForce: () => run.secondaryForce,
    secondaryCouple: () => run.secondaryCouple,
    primaryForceBalanced: () => run.primaryForceBalanced,
    primaryCoupleBalanced: () => run.primaryCoupleBalanced,
    secondaryForceBalanced: () => run.secondaryForceBalanced,
    secondaryCoupleBalanced: () => run.secondaryCoupleBalanced,
    orderState: () => run.orderState,
    balanceState: () => run.balanceState,
    exactLargestForce: () => run.exactLargestForce.value,
    exactLargestForceAngleRad: () => run.exactLargestForce.angleRad,
    exactFourthOrderForce: () => run.exactOrderAmplitudes!.find((o) => o.order === 4)!.forceN,
  };
  expect(Object.keys(ofRun), `no model output is mapped to "${key}"`).toContain(key);
  return ofRun[key]!();
}

// ------------------------------------------------------------------------------------------------ comparing

/** Every single value inside an expected entry: the things that must each be compared. */
const leaves = (value: unknown): number => (value !== null && typeof value === 'object' ? Object.values(value).reduce((n: number, v) => n + leaves(v), 0) : 1);

/** Compares one expected value, or list or record of values, and returns how many single values it compared. */
function compare(got: unknown, want: unknown, tolerance: Tolerance, angle: boolean, what: string): number {
  if (Array.isArray(want)) {
    expect(Array.isArray(got), what).toBe(true);
    expect(got as unknown[], what).toHaveLength(want.length);
    return want.reduce((n: number, w, i) => n + compare((got as unknown[])[i], w, tolerance, angle, `${what} ${i}`), 0);
  }
  if (want !== null && typeof want === 'object') {
    expect(Object.keys(got as Bag).sort(), what).toEqual(Object.keys(want).sort());
    return Object.entries(want).reduce((n, [k, w]) => n + compare((got as Bag)[k], w, tolerance, angle, `${what} ${k}`), 0);
  }
  if (typeof want !== 'number' || tolerance === 'exact') {
    expect(got, what).toBe(want);
    return 1;
  }
  expect(typeof got, `${what} has a value`).toBe('number');
  let difference = (got as number) - want;
  if (angle) difference -= TURN * Math.round(difference / TURN);
  expect(Math.abs(difference), `${what}: got ${String(got)}, expected ${want}`).toBeLessThanOrEqual(tolerance.atol + tolerance.rtol * Math.abs(want));
  return 1;
}

/** One case: every expected key, under the tolerance the fixture gives it. No tolerance may be left without a value. */
function checkCase(inputs: Bag, expected: Bag, tolerance: unknown, what: string): number {
  const shared = typeof tolerance === 'string' || (tolerance !== null && typeof tolerance === 'object' && 'rtol' in tolerance);
  if (!shared) for (const key of Object.keys(tolerance as Bag)) expect(Object.keys(expected), `${what}: tolerance without a value`).toContain(key);
  return Object.entries(expected).reduce((n, [key, want]) => {
    // A key without a tolerance beside it is a word or a flag, which is compared exactly; a number must have one.
    const spec = (shared ? tolerance : (tolerance as Bag)[key]) as Tolerance | undefined;
    if (spec === undefined) expect(typeof want, `${what} ${key}: a number without a tolerance`).not.toBe('number');
    return n + compare(actualOf(inputs, key), want, spec ?? 'exact', key.endsWith('Rad'), `${what} ${key}`);
  }, 0);
}

/** The marking rule of SSOT 3.6. It is a learner answer rule, not a model output, so it is applied here as written. */
interface Marking { case: string; answer: number; expectedValue: number; atol: number; rtol: number; unit: string }
const ATOL_BY_UNIT: Record<string, number> = { N: 0.05, 'N m': 0.05, kg: 0.0005, 'share of m_R r': 0.005, '% of P': 0.05 };

function checkFixture(f: Fixture): number {
  if (f.id === 'D09-F41') {
    const answers = f.inputs.cases as Marking[], verdicts = f.expected.cases as { accepted: boolean }[];
    expect(verdicts).toHaveLength(answers.length);
    return answers.reduce((n, a, i) => {
      expect(a.atol, a.case).toBe(ATOL_BY_UNIT[a.unit]);
      expect([0.005, 0.001], a.case).toContain(a.rtol);
      expect(Object.keys(verdicts[i]!)).toEqual(['accepted']);
      expect(Math.abs(a.answer - a.expectedValue) <= a.atol + a.rtol * Math.abs(a.expectedValue), a.case).toBe(verdicts[i]!.accepted);
      return n + 1;
    }, 0);
  }
  if (f.id === 'D09-F20') {
    // The stated grids, and then the model's own doubling, against the same series-route values.
    const cases = f.inputs.cases as Bag[], wants = f.expected.cases as Bag[], spec = (f.tolerance as { cases: Tolerance }).cases;
    expect(wants).toHaveLength(cases.length);
    return cases.reduce((n, inputs, i) => {
      for (const points of f.inputs.gridPoints as number[]) {
        const found = model.exactHarmonicsOnGrid(paramsOf(inputs), points);
        if (found.status !== 'valid') throw new Error(found.status);
        const h = found.data, named = { exactHarmonic1: h.h1, exactHarmonic2: h.h2, exactHarmonic4: h.h4, exactHarmonic6: h.h6, exactHarmonic8: h.h8 };
        compare(named, wants[i], spec, false, `${f.id} case ${i} on ${points} points`);
      }
      return n + checkCase(inputs, wants[i]!, spec, `${f.id} case ${i}`);
    }, 0);
  }
  const whole = f.tolerance as Bag | string;
  if ('cases' in f.inputs) {
    expect(Object.keys(f.inputs)).toEqual(['cases']);
    expect(Object.keys(f.expected)).toEqual(['cases']);
    const cases = f.inputs.cases as Bag[], wants = f.expected.cases as Bag[];
    expect(wants).toHaveLength(cases.length);
    const perCase = typeof whole === 'string' ? whole : (whole.cases as unknown);
    if (typeof whole !== 'string') expect(Object.keys(whole)).toEqual(['cases']);
    if (Array.isArray(perCase)) expect(perCase).toHaveLength(cases.length);
    return cases.reduce((n, inputs, i) => n + checkCase(inputs, wants[i]!, Array.isArray(perCase) ? perCase[i] : perCase, `${f.id} case ${i}`), 0);
  }
  return checkCase(f.inputs, f.expected, whole, f.id);
}

const expectedLeaves = (f: Fixture): number => ('cases' in f.expected ? leaves(f.expected.cases) : leaves(f.expected));

describe('every fixture of draft/fixtures.json', () => {
  const compared = new Map<string, number>();
  for (const f of fixtures) it(f.id, () => {
    const n = checkFixture(f);
    expect(n, 'every expected value of the fixture was compared').toBe(expectedLeaves(f));
    compared.set(f.id, n);
  });
  it('was all of them: 43 fixtures and every expected value', () => {
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 43 }, (_, i) => `D09-F${i}`));
    expect(compared.size).toBe(43);
    expect(fixtures.reduce((n, f) => n + expectedLeaves(f), 0)).toBe(466);
    expect([...compared.values()].reduce((a, b) => a + b, 0)).toBe(466);
  });
});

// ------------------------------------------------------------------------------------------------ properties (SSOT 5.2)

/** A small fixed-seed generator, so that the sweep is the same every run. */
function seeded(seed: number) {
  let s = seed;
  return (low: number, high: number) => { s = (s * 48271) % 2147483647; return low + (high - low) * (s / 2147483647); };
}
const cylinderParams = (pick: ReturnType<typeof seeded>): Params => {
  const r = pick(0.02, 0.08);
  return { crankRadiusM: r, rodLengthM: pick(1.3 * r, 0.3), reciprocatingMassKg: pick(0.1, 50), crankSpeedRadS: pick(1, 1000), cylinders: [{ crankAngleRad: 0 }] };
};
const engine = (angles: readonly number[], positions: readonly number[], patch: Partial<Params> = {}): Params =>
  ({ ...model.PRESET, cylinders: angles.map((crankAngleRad, i) => ({ crankAngleRad, axialM: positions[i]! })), ...patch });
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const near = (got: number, want: number, within: number, what?: string) => expect(Math.abs(got - want), what ?? `${got} against ${want}`).toBeLessThanOrEqual(within);

describe('properties of one cylinder', () => {
  it("the force at every angle is D01's inertia force, and the closed form of SSOT 2.4", () => {
    const p = model.PRESET, P = 320, n = 3.5, run = runOf(p);
    const mechanism = { crankRadiusM: p.crankRadiusM, rodLengthM: p.rodLengthM, reciprocatingMassKg: p.reciprocatingMassKg, crankSpeedRadS: p.crankSpeedRadS };
    for (let degrees = 0; degrees <= 360; degrees++) {
      const t = radians(degrees), found = model.query(run, t);
      if (found.status !== 'valid') throw new Error(found.status);
      const force = found.data.cylinders[0]!.exactForce;
      const alone = d01InertiaForceAt(mechanism, t), full = d01ForcesAt({ ...mechanism, strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 0 } }, t);
      if (alone.status !== 'valid' || full.status !== 'valid') throw new Error('D01 refused');
      near(force, alone.data.inertiaForceAwayFromShaftN, 1e-9 * P);
      near(force, full.data.inertiaForceAwayFromShaftN, 1e-9 * P);
      near(force, P * (Math.cos(t) + (n * n * Math.cos(2 * t) + Math.sin(t) ** 4) / (n * n - Math.sin(t) ** 2) ** 1.5), 1e-9 * P);
      near(found.data.cylinders[0]!.shortForm, found.data.cylinders[0]!.primary + found.data.cylinders[0]!.secondary, 1e-12 * P);
    }
  });
  it('the two printed parts of the exact formula give the exact force of the reference', () => {
    for (const id of ['D09-F27', 'D09-F31', 'D09-F36']) {
      const { inputs, expected } = fixtures.find((f) => f.id === id)!;
      const theta = (inputs.query as { thetaRad: number }).thetaRad, p = paramsOf(inputs), n = p.rodLengthM / p.crankRadiusM;
      const P = p.reciprocatingMassKg * p.crankRadiusM * p.crankSpeedRadS ** 2, { a, b } = model.exactFormulaParts(n, theta);
      near(P * (Math.cos(theta) + a / b), expected.exactForce as number, 1e-9 * P, id);
    }
    // The parts themselves, from the closed forms at a quarter and a half turn.
    const quarter = model.exactFormulaParts(3, Math.PI / 2), half = model.exactFormulaParts(3, Math.PI);
    near(quarter.a, -8, 1e-12); near(quarter.b, 8 ** 1.5, 1e-12); near(half.a, 9, 1e-12); near(half.b, 27, 1e-12);
  });
  it('gives what the short form misses, as a force and as a share of P and of the exact force (fixture F36)', () => {
    const f36 = fixtures.find((f) => f.id === 'D09-F36')!, theta = (f36.inputs.query as { thetaRad: number }).thetaRad;
    const c = queried(paramsOf(f36.inputs), theta).cylinders[0]!, want = f36.expected as { exactForce: number; shortForm: number; apartPercentOfP: number };
    near(c.shortFormMiss.forceN, want.exactForce - want.shortForm, 1e-8);
    near(c.shortFormMiss.percentOfP as number, want.apartPercentOfP, 1e-8);
    near(c.shortFormMiss.percentOfExact as number, (100 * (want.exactForce - want.shortForm)) / want.exactForce, 1e-8);
    expect(queried({ ...model.PRESET, reciprocatingMassKg: 0 }, 0).cylinders[0]!.shortFormMiss).toEqual({
      forceN: 0, percentOfP: { valueSI: null, unitSI: '%', status: 'underdetermined', reason: model.REASONS.noShare },
      percentOfExact: { valueSI: null, unitSI: '%', status: 'underdetermined', reason: model.REASONS.noExact },
    });
  });
  it('gives the short form of the force left along the stroke: the once-a-turn part left and the secondary', () => {
    const f32 = fixtures.find((f) => f.id === 'D09-F32')!, p = paramsOf(f32.inputs), theta = (f32.inputs.query as { thetaRad: number }).thetaRad;
    const q = queried(p, theta);
    near(q.counterweightLeft!.alongShort, q.counterweightLeft!.alongPrimary + q.cylinders[0]!.secondary, 1e-9);
    // SSOT 3.4, practice 2: the short form left along is -533.0 N
    near(q.counterweightLeft!.alongShort, -533.0, 0.05);
  });
  it('gives the best share, at which the two largest once-a-turn forces are equal (fixture F38)', () => {
    const f38 = fixtures.find((f) => f.id === 'D09-F38')!, share = (f38.inputs.counterweight as { share: number }).share;
    for (const from of [0, 0.3, 1]) expect(solved({ ...paramsOf(f38.inputs), counterweight: { share: from } }).bestShare).toBe(share);
    const at = solved(paramsOf(f38.inputs)).primaryLeftLargest!;
    near(at.along, at.across, 1e-9);
    near(at.any, (f38.expected as { primaryLeftLargestAny: number }).primaryLeftLargestAny, 1e-8);
  });
  it('the primary is the exact once-a-turn part, over 40 random cylinders', () => {
    const pick = seeded(7);
    for (let i = 0; i < 40; i++) {
      const p = cylinderParams(pick), run = solved(p), P = p.reciprocatingMassKg * p.crankRadiusM * p.crankSpeedRadS ** 2;
      near(run.exactHarmonics!.h1, P, 1e-11 * P);
    }
  });
  it('has no odd harmonic beyond the first', () => {
    for (const p of [model.PRESET, { ...model.PRESET, crankRadiusM: 0.12, rodLengthM: 0.15 }]) {
      const forces = turnOfQueries(p).map((q) => q.cylinders[0]!.exactForce), P = solved(p).primaryAmplitude;
      for (const k of [3, 5, 7, 9]) { near(amplitude(forces, k, Math.cos), 0, 1e-12 * P); near(amplitude(forces, k, Math.sin), 0, 1e-12 * P); }
    }
  });
  it('the largest once-a-turn force left is max(1 - c, c) P, least at a half, and no harmonic above the first changes', () => {
    const bare = turnOfQueries(model.PRESET).map((q) => q.cylinders[0]!.exactForce);
    for (const share of [0, 0.2, 0.5, 0.8, 1]) {
      const p: Params = { ...model.PRESET, counterweight: { share } }, turn = turnOfQueries(p);
      near(Math.max(...turn.map((q) => q.counterweightLeft!.primarySize)), Math.max(1 - share, share) * 320, 1e-9);
      expect(solved(p).primaryLeftLargest!.any).toBeGreaterThanOrEqual(160);
      for (const k of [2, 4, 6]) near(amplitude(turn.map((q) => q.counterweightLeft!.alongExact), k, Math.cos), amplitude(bare, k, Math.cos), 1e-10);
      for (const k of [2, 4, 6]) near(amplitude(turn.map((q) => q.counterweightLeft!.across), k, Math.sin), 0, 1e-10);
    }
  });
  it('every force scales with the mass and with the square of the speed', () => {
    const base = solved(model.PRESET), heavy = solved({ ...model.PRESET, reciprocatingMassKg: 2.4 }), fast = solved({ ...model.PRESET, crankSpeedRadS: 300 });
    for (const [other, factor] of [[heavy, 3], [fast, 9]] as const) {
      near(other.primaryAmplitude, factor * base.primaryAmplitude, 1e-9);
      near(other.stopForces.foldedN, factor * base.stopForces.foldedN, 1e-9);
      near(other.exactHarmonics!.h4, factor * base.exactHarmonics!.h4, 1e-9);
      near(other.exactLargestForce.value, factor * base.exactLargestForce.value, 1e-8);
    }
  });
});

describe('properties of an engine', () => {
  const amplitudes = (r: RunData) => [r.primaryForce, r.primaryCouple, r.secondaryForce, r.secondaryCouple];
  it('the four amplitudes do not change when every crank is turned or the engine is reversed', () => {
    const pick = seeded(19);
    for (let i = 0; i < 25; i++) {
      const count = 2 + Math.floor(pick(0, 6.999)), angles = Array.from({ length: count }, () => pick(0, TURN - 1e-9));
      const positions = Array.from({ length: count }, (_, k) => -0.4 + 0.1 * k + pick(0, 0.05));
      const shift = pick(0, TURN), base = amplitudes(solved(engine(angles, positions)));
      const turned = amplitudes(solved(engine(angles.map((a) => (a + shift) % TURN), positions)));
      const reversed = amplitudes(solved(engine([...angles].reverse(), [...positions].reverse().map((z) => -z))));
      base.forEach((v, k) => { near(turned[k]!, v, 1e-8); near(reversed[k]!, v, 1e-8); });
    }
  });
  it('six cylinders: both orders cancel and the force left is the sixth-order part and its multiples', () => {
    const angles = [0, 240, 120, 120, 240, 0].map(radians), p = engine(angles, [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25]);
    const run = solved(p), forces = turnOfQueries(p).map((q) => q.engine.exactForce), h6 = solved(model.PRESET).exactHarmonics!.h6;
    expect(run.balanceState).toBe('primary-and-secondary-balanced');
    for (const k of [1, 2, 3, 4, 5, 7, 8]) near(amplitude(forces, k, Math.cos), 0, 1e-10);
    near(amplitude(forces, 6, Math.cos), 6 * h6, 1e-10);
    // The 12th and higher parts are what is left beside 6 H6: far smaller, but not rounding.
    near(run.exactLargestForce.value, 6 * Math.abs(h6), 1e-4 * 6 * Math.abs(h6));
  });
  it('a couple of an order whose force cancels is the same about every plane', () => {
    const angles = [0, 120, 240].map(radians), middle = solved(engine(angles, [-0.1, 0, 0.1])), moved = solved(engine(angles, [0.4, 0.5, 0.6]));
    near(moved.primaryCouple, middle.primaryCouple, 1e-10);
    near(moved.secondaryCouple, middle.secondaryCouple, 1e-10);
  });
  it('one crank angle and the whole turn later give the same values', () => {
    const p = engine([0, 90, 200].map(radians), [-0.1, 0, 0.2]);
    expect(queried(p, TURN)).toEqual(queried(p, 0));
    expect(queried(p, TURN).thetaRad).toBe(0);
  });
  it('a largest value reached twice is reported at the smaller angle, and the couple at its own', () => {
    const run = solved(engine([0, Math.PI], [-0.05, 0.05]));
    near(run.shortFormLargestError.angleRad as number, Math.PI / 2, 1e-6);
    near(run.exactLargestCouple.angleRad as number, 0, 1e-6);
    // Two cylinders 180 degrees apart: the couple is 0.05 (F(t + 180°) - F(t)), largest at the stops, 2 P x 0.05 = 32 N m.
    near(run.exactLargestCouple.value, 32, 1e-9);
  });
  it('gives the exact amplitude of each order as a size', () => {
    const run = solved(model.PRESET), h = run.exactHarmonics!;
    expect(run.exactOrderAmplitudes!.map((o) => o.order)).toEqual([1, 2, 4, 6, 8]);
    expect(run.exactOrderAmplitudes!.map((o) => o.forceN)).toEqual([h.h1, h.h2, h.h4, h.h6, h.h8].map(Math.abs));
    expect(run.exactOrderAmplitudes!.every((o) => o.coupleNm === 0)).toBe(true);
  });
});

// ------------------------------------------------------------------------------------------------ states without a value

describe('states', () => {
  it('a phasor that cancels and a quantity that is zero all round have no angle', () => {
    const run = solved(engine([0, Math.PI, Math.PI, 0], [-0.15, -0.05, 0.05, 0.15]));
    expect(run.forcePhasor['1'].angleRad).toMatchObject({ valueSI: null, status: 'underdetermined', reason: model.REASONS.cancel });
    expect(run.forcePhasor['2'].angleRad).toBeCloseTo(0, 9);
    expect(run.couplePhasor['1'].angleRad).toMatchObject({ status: 'underdetermined' });
    expect(run.exactLargestCouple.angleRad).toMatchObject({ status: 'underdetermined', reason: model.REASONS.zeroAllRound });
  });
  it('with no mass every force is a plain zero, the arrangement is still judged and there is no share of P', () => {
    const run = solved({ ...engine([0, Math.PI], [-0.05, 0.05]), reciprocatingMassKg: 0, crankRadiusM: 0.12, rodLengthM: 0.15 });
    for (const v of [run.primaryAmplitude, run.stopForces.extendedN, run.primaryForce, run.primaryCouple, run.exactLargestForce.value, run.exactHarmonics!.h2]) expect(Object.is(v, 0)).toBe(true);
    expect(run.motionState).toBe('no-reciprocating-mass');
    expect(run.orderState['1']).toBe('force-balanced-only');
    expect(run.shortFormLargestError.percentOfP).toMatchObject({ valueSI: null, status: 'underdetermined' });
    expect(run.exactLargestForce.angleRad).toMatchObject({ status: 'underdetermined' });
    expect(runOf({ ...model.PRESET, crankSpeedRadS: 0, reciprocatingMassKg: 0 }).result.data!.motionState).toBe('no-reciprocating-mass');
  });
  it('at a whole counterweight nothing is left to point anywhere at 0°, and the mass needs a radius', () => {
    const p: Params = { ...model.PRESET, counterweight: { share: 1 } };
    expect(queried(p, 0).counterweightLeft!.primaryDirectionRad).toMatchObject({ status: 'underdetermined' });
    expect(solved(p).counterweight).toEqual({ massRadiusKgM: expect.closeTo(0.032, 12) as number });
    expect(solved(model.PRESET).counterweight).toBeUndefined();
    expect(solved({ ...model.PRESET, counterweight: { share: 0 } }).exactLeftLargest!.across.angleRad).toMatchObject({ status: 'underdetermined' });
    expect(queried(model.PRESET, 1).counterweightLeft).toBeUndefined();
  });
  it('a rod barely longer than the crank: the harmonics are left out with a diagnostic, the force is still given', () => {
    const p: Params = { ...model.PRESET, crankRadiusM: 0.12, rodLengthM: 0.12 + 2e-9 };
    const { result } = runOf(p);
    expect(result.status).toBe('valid');
    expect(result.diagnostics.map((d) => d.code)).toEqual(['d09.short-form-poor', 'd09.harmonics-not-converged']);
    expect(result.data!.exactHarmonics).toBeUndefined();
    expect(result.data!.exactOrderAmplitudes).toBeUndefined();
    expect(Number.isFinite(queried(p, Math.PI / 2).cylinders[0]!.exactForce)).toBe(true);
  });
  it('the short form is called poor only above 5 % of P', () => {
    const codes = (n: number) => runOf({ ...model.PRESET, rodLengthM: 0.04 * n }).result.diagnostics.map((d) => d.code);
    expect(codes(2.3)).toEqual([]);
    expect(codes(2.25)).toEqual(['d09.short-form-poor']);
  });
});

// ------------------------------------------------------------------------------------------------ input rules with no fixture

describe('input rules', () => {
  const refused = (raw: unknown, code: string, ...fields: string[]) => {
    const r = model.validate(raw);
    if (r.ok) throw new Error('accepted');
    expect(r.diagnostics.map((d) => d.code)).toEqual([code]);
    expect(r.diagnostics[0]!.fields).toEqual(fields);
    expect(r.diagnostics[0]!.message.length).toBeGreaterThan(10);
  };
  const with_ = (patch: Bag) => ({ ...model.PRESET, ...patch });
  it('every bound is inside the range and the next value outside it', () => {
    expect(model.validate(with_({ crankRadiusM: 0.02, rodLengthM: 0.04, reciprocatingMassKg: 0, crankSpeedRadS: 0 })).ok).toBe(true);
    expect(model.validate(with_({ crankRadiusM: 0.12, rodLengthM: 0.3, reciprocatingMassKg: 50, crankSpeedRadS: 1000 })).ok).toBe(true);
    expect(model.validate(engine([0, 1], [-3, 3])).ok).toBe(true);
    expect(model.validate(with_({ counterweight: { share: 1, radiusM: 2 } })).ok).toBe(true);
    refused(with_({ crankRadiusM: 0.02, rodLengthM: 0.0399 }), 'd09.out-of-range', 'rodLengthM');
    refused(with_({ counterweight: { share: 0.5, radiusM: 2.001 } }), 'd09.out-of-range', 'counterweight.radiusM');
    refused(engine([0, 1], [-3.001, 0]), 'd09.out-of-range', 'cylinders.0.axialM');
    refused(with_({ cylinders: [{ crankAngleRad: -0.1 }] }), 'd09.out-of-range', 'cylinders.0.crankAngleRad');
  });
  it("a rod longer than the crank by no more than D01's clearance counts as not longer", () => {
    refused(with_({ crankRadiusM: 0.05, rodLengthM: 0.05 + 5e-10 }), 'd09.rod-not-longer-than-crank', 'rodLengthM');
  });
  it('missing, non-finite, unknown and wrongly shaped entries', () => {
    const rest: Bag = { ...model.PRESET };
    delete rest.crankSpeedRadS;
    refused(rest, 'd09.not-valid', 'crankSpeedRadS');
    refused(null, 'd09.not-valid', 'parametersSI');
    refused(with_({ crankSpeedRadS: Infinity }), 'd09.not-valid', 'crankSpeedRadS');
    refused(with_({ cylinders: {} }), 'd09.not-valid', 'cylinders');
    refused(with_({ cylinders: [null] }), 'd09.not-valid', 'cylinders.0');
    refused(with_({ cylinders: [{ crankAngleRad: 0, axialM: 0 }] }), 'd09.not-valid', 'cylinders.0.axialM');
    refused(with_({ cylinders: [{ crankAngleRad: 0, axialM: 0 }, { crankAngleRad: 0 }] }), 'd09.not-valid', 'cylinders.1.axialM');
    // eslint-disable-next-line no-sparse-arrays
    refused(with_({ cylinders: [{ crankAngleRad: 0, axialM: 0 }, , { crankAngleRad: 0, axialM: 1 }] }), 'd09.not-valid', 'cylinders.1');
    refused(with_({ counterweight: 0.5 }), 'd09.not-valid', 'counterweight');
    refused(with_({ counterweight: undefined }), 'd09.not-valid', 'counterweight');
    refused(with_({ counterweight: {} }), 'd09.not-valid', 'counterweight.share');
    refused(with_({ counterweight: { share: 0.5, massKg: 1 } }), 'd09.not-valid', 'counterweight.massKg');
  });
  it('cylinders at the same place are out of order', () => { refused(engine([0, 1], [0.1, 0.1]), 'd09.cylinder-order', 'cylinders.1.axialM'); });
  it('names every field once for each sentence', () => {
    const r = model.validate(engine([7, 8], [-5, 5]));
    expect(r.ok ? [] : r.diagnostics.map((d) => [d.code, d.fields])).toEqual([
      ['d09.out-of-range', ['cylinders.0.crankAngleRad', 'cylinders.1.crankAngleRad']],
      ['d09.out-of-range', ['cylinders.0.axialM', 'cylinders.1.axialM']],
    ]);
  });
  it('a snapshot for another model, version or setting is unsupported; a bad one is invalid', () => {
    const snapshot = model.snapshotOf(model.PRESET);
    for (const patch of [{ modelVersion: '0.2.0' }, { conventionId: 'other' }, { solverConfig: { step: 1 } }]) {
      const r = model.solve({ ...snapshot, ...patch });
      expect([r.status, r.diagnostics.map((d) => d.code)]).toEqual(['unsupported', ['d09.unsupported-snapshot']]);
    }
    expect(model.solve(model.snapshotOf({ ...model.PRESET, crankRadiusM: 1 })).status).toBe('invalid-input');
  });
  it('a query with no number, or of a refused run, gives no values', () => {
    const run = runOf(model.PRESET), bad = model.query(run, NaN), failed = model.query(runOf({ ...model.PRESET, crankRadiusM: 1 }), 0);
    expect([bad.status, bad.diagnostics[0]!.code]).toEqual(['invalid-input', 'd09.not-valid']);
    expect([failed.status, failed.data]).toEqual(['invalid-input', undefined]);
  });
  it('a grid for the harmonics has a whole number of points, more than sixteen', () => {
    for (const points of [16, 360.5, NaN, 2 ** 17 + 1]) expect(model.exactHarmonicsOnGrid(model.PRESET, points).status).toBe('invalid-input');
    expect(model.exactHarmonicsOnGrid({ ...model.PRESET, crankRadiusM: 1 }, 360).status).toBe('invalid-input');
  });
});
