// D07 model against every case of draft/fixtures.json (read in place; its numbers come from the independent reference script), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { afterAll, describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { canonicalJson, createRun, immutableJson } from '../../../src/shared/scientific-run';
import type { Run, Snapshot } from '../../../src/shared/scientific-run';
import * as model from '../model';
import { onePlaneBalanceRun } from '../run';
import type { Correction, Params, PointMass, QueryData, RunData } from '../model';

const DEG = Math.PI / 180, TURN = 2 * Math.PI, G = 9.80665;

interface Fixture {
  id: string;
  inputs: Record<string, unknown>;
  expected: Record<string, unknown>;
  unit: Record<string, string>;
  tolerance: unknown;
}
const fixtures = file.fixtures as unknown as Fixture[];
const byId = (id: string): Fixture => fixtures.find((f) => f.id === id)!;
const F1 = byId('D07-F1').inputs as unknown as Params & { solverConfig: object };
/** What a fixture leaves out (no expected value of that fixture depends on it) is taken from D07-F1, the preset. */
const paramsOf = (inputs: object, patch: Partial<Params> = {}): Params => {
  const own = inputs as Partial<Params>;
  const trialMass = patch.trialMass ?? own.trialMass;
  return {
    masses: patch.masses ?? own.masses ?? F1.masses,
    speedRadPerS: patch.speedRadPerS ?? own.speedRadPerS ?? F1.speedRadPerS,
    correction: patch.correction ?? own.correction ?? F1.correction,
    ...(trialMass ? { trialMass } : {}),
  };
};
const preset = (patch: Partial<Params> = {}) => paramsOf(F1, patch);
const oneMass = (mr: number, angleRad = 0): PointMass[] => [{ massKg: 1, radiusM: mr, angleRad }];

const solve = (p: Params) => model.solve(model.snapshotOf(p));
function solved(p: Params): RunData {
  const r = solve(p);
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
}
const runOf = (p: Params): Run<Params, RunData> => ({ runId: 'test', input: model.snapshotOf(p), result: solve(p) });
function at(p: Params, phi: number): QueryData {
  const q = model.query(runOf(p), phi);
  if (q.status !== 'valid') throw new Error(q.status);
  return q.data;
}
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);

const wrapped = (d: number) => d - TURN * Math.round(d / TURN);
type Numbers = { rtol: number; atol: number };
/** One expected value against one actual value, by the tolerance the fixture gives. */
function compare(actual: unknown, want: unknown, tol: unknown, unit: string, what: string): void {
  if (Array.isArray(want)) {
    expect(Array.isArray(actual), what).toBe(true);
    expect((actual as unknown[]).length, what).toBe(want.length);
    want.forEach((w, i) => compare((actual as unknown[])[i], w, tol, unit, `${what}[${i}]`));
  } else if (typeof want === 'number') {
    expect(typeof actual, what).toBe('number');
    if (tol === 'exact') { expect(actual, what).toBe(want); return; }
    const { rtol, atol } = tol as Numbers;
    expect(Number.isFinite(rtol) && Number.isFinite(atol), `${what} has a numeric tolerance`).toBe(true);
    const difference = unit === 'rad' ? wrapped((actual as number) - want) : (actual as number) - want;
    expect(Math.abs(difference), what).toBeLessThanOrEqual(atol + rtol * Math.abs(want));
  } else if (typeof want === 'object' && want !== null && 'atMost' in want) {
    expect(typeof actual, what).toBe('number');
    expect(Math.abs(actual as number), what).toBeLessThanOrEqual((want as { atMost: number }).atMost);
  } else if (typeof want === 'object' && want !== null && 'reason' in want) {
    expect(actual, what).toMatchObject({ valueSI: null, ...want }); // a withheld quantity
  } else expect(actual, what).toEqual(want); // words, true or false, and {status, code} of a refusal
}

const compared: string[] = [], setAside = new Map<string, string>(), handled: string[] = [];
function ledger(f: Fixture) {
  const seen = new Set<string>();
  const claim = (key: string) => {
    expect(Object.keys(f.expected), `${f.id} ${key} is an expected key`).toContain(key);
    expect(seen.has(key), `${f.id} ${key} is used once`).toBe(false);
    seen.add(key);
  };
  return {
    eq(key: string, actual: unknown) {
      claim(key);
      const tol = typeof f.tolerance === 'string' ? f.tolerance : (f.tolerance as Record<string, unknown>)[key];
      compare(actual, f.expected[key], tol, f.unit[key]!, `${f.id} ${key}`);
      compared.push(`${f.id} ${key}`);
    },
    /** For an expected value that is a sentence: the caller asserts what it says just before calling this. */
    stated(key: string, sentence: string) {
      claim(key);
      expect(f.expected[key], `${f.id} ${key}`).toBe(sentence);
      compared.push(`${f.id} ${key}`);
    },
    /** For an expected key that is not a model output. The reason is kept and counted. */
    aside(key: string, reason: string) { claim(key); setAside.set(`${f.id} ${key}`, reason); },
    done() { expect([...seen].sort(), `${f.id}: every expected key is compared or set aside`).toEqual(Object.keys(f.expected).sort()); },
  };
}
type Ledger = ReturnType<typeof ledger>;
type Handler = (f: Fixture, c: Ledger) => void;

/** The graphical outer bound of SSOT 3.7, applied to the model's own S and |U|. */
const tau = (d: RunData) => 0.025 * (d.sumMassRadius + d.unbalance);
const sizeAndAngle: Handler = (f, c) => {
  const d = solved(paramsOf(f.inputs));
  for (const key of ['unbalanceX', 'unbalanceY', 'unbalance', 'unbalanceAngle'] as const) c.eq(key, d[key]);
};
/** U, and whichever of the force, the correction and the graphical bound the fixture asks for. */
const problem: Handler = (f, c) => {
  sizeAndAngle(f, c);
  const d = solved(paramsOf(f.inputs));
  for (const key of ['rotatingForce', 'correctionMass', 'correctionAngle'] as const) if (key in f.expected) c.eq(key, d[key]);
  if ('graphicalTolerance' in f.expected) {
    c.eq('graphicalTolerance', tau(d));
    c.aside('worstDrawingError', 'calibration of the marking rule by seeded sampling in the reference; checked here to lie within tau');
    expect(f.expected.worstDrawingError as number).toBeLessThanOrEqual(tau(d));
  }
};

interface Case { change?: string; key?: string; value?: unknown; query?: { phiRad: number } }
/** D07-F1 with one change, as written in an input case. JSON cannot hold NaN, so the fixtures write it as a string. */
function changed(k: Case): unknown {
  const raw = structuredClone(preset()) as unknown as Record<string, unknown>, value = k.value === 'NaN' ? NaN : k.value;
  const inMass = /^masses\[0\]\.(\w+)$/.exec(k.change!);
  if (inMass) (raw.masses as Record<string, unknown>[])[0]![inMass[1]!] = value;
  else if (k.change === 'add key') raw[k.key!] = value;
  else if (k.change === 'correction' || k.change === 'speedRadPerS' || k.change === 'masses') raw[k.change] = value;
  else throw new Error(`unknown change ${k.change}`);
  return raw;
}
const refusals: Handler = (f, c) => {
  const results = (f.inputs.cases as Case[]).map((k) => {
    const raw = changed(k) as Params, checked = model.validate(raw), r = solve(raw);
    expect(checked.ok).toBe(false);
    expect(r.data).toBeUndefined();
    const [code, ...others] = codes(r);
    expect(others).toEqual([]);
    expect(codes({ diagnostics: checked.ok ? [] : checked.diagnostics })).toEqual([code]);
    return { status: r.status, code };
  });
  expect(f.tolerance).toBe('exact');
  expect(results).toHaveLength((f.expected.cases as unknown[]).length);
  expect(results).toEqual(f.expected.cases);
  c.eq('cases', results);
};

// ---------------------------------------------------------------------------------------------------- the answer rule (D07-F40)

/** SSOT 3.6: the fixed part of the tolerance, in the unit printed beside the field. */
const ATOL = { mr: 0.05, mass: 0.0005, radius: 0.5, force: 0.05, speed: 0.5, moment: 0.0005 };
const RTOL = 0.005;
const near = (answer: number, expected: number, kind: keyof typeof ATOL) => Math.abs(answer - expected) <= ATOL[kind] + RTOL * Math.abs(expected);
const nearDeg = (answer: number, expected: number) => Math.abs(wrapped((answer - expected) * DEG)) <= 0.5 * DEG;
const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
const degOf = (angle: unknown) => (angle as number) / DEG;
const mmOf = (metres: number) => metres * 1000;
const kgmm = (v: number) => v * 1000;

type Point = readonly [number, number];
/** The reading rule of SSOT 3.7, in kg·m and degrees: first against the learner's own closing side, then within tau of the exact U. */
function readingAccepted(own: Point, reading: Point, scaleKgM: number, exact: RunData): boolean {
  const size = Math.hypot(...own), length = Math.max(0.01 * size, 0.5 * scaleKgM);
  const turn = wrapped(Math.atan2(reading[1], reading[0]) - Math.atan2(own[1], own[0]));
  const ownRule = Math.abs(Math.hypot(...reading) - size) <= length && Math.abs(turn) <= 1 * DEG + 1e-12;
  return ownRule && Math.hypot(reading[0] - exact.unbalanceX, reading[1] - exact.unbalanceY) <= tau(exact);
}
const polar = (size: number, angle: number): Point => [size * Math.cos(angle), size * Math.sin(angle)];
const closingSide = (arrows: readonly Point[]): Point => [arrows.reduce((s, a) => s + a[0], 0), arrows.reduce((s, a) => s + a[1], 0)];

interface Share { a: number; b: number; c: number; d: number; e: number }
function trialShares(f: Fixture): Share {
  const options = f.inputs.trialOptions as Record<keyof Share, PointMass>;
  const share = (k: keyof Share) => solved(paramsOf(f.inputs, { trialMass: options[k] })).residualShare as number;
  return { a: share('a'), b: share('b'), c: share('c'), d: share('d'), e: share('e') };
}
/** Placements that leave under 1 % of the shake: the options are given to three figures. */
const balancing = (s: Share) => (Object.keys(s) as (keyof Share)[]).filter((k) => s[k] < 0.01);

/** What each marking check of D07-F40 types, judged against the value the model gives for that item. */
function answerChecks(): { item: string; accepted: boolean }[] {
  const p101 = solved(paramsOf(byId('D07-F32').inputs)), p102 = solved(paramsOf(byId('D07-F33').inputs)), p103 = solved(paramsOf(byId('D07-F34').inputs));
  const p005 = solved(paramsOf(byId('D07-F28').inputs)), p108 = byId('D07-F39').inputs as unknown as Params;
  const moment = Math.abs(at(paramsOf(p108), 0).weightMoment), sense108 = at(paramsOf(p108), 0).senseAtRelease;
  const p007 = byId('D07-F30').inputs as unknown as { masses: PointMass[]; correctionCases: Correction[] };
  const given = solved(preset({ masses: p007.masses, correction: p007.correctionCases[0]! })), radius = solved(preset({ masses: p007.masses, correction: p007.correctionCases[1]! }));
  const force105 = (omega: number) => {
    const known = solved(preset({ masses: oneMass(1), speedRadPerS: (1500 * Math.PI) / 30 })).rotatingForce;
    return solved(preset({ masses: oneMass(96 / known), speedRadPerS: omega })).rotatingForce;
  };
  const f2250 = force105((2250 * Math.PI) / 30), f750 = force105((750 * Math.PI) / 30);
  const rpm106 = (() => {
    const i = byId('D07-F37').inputs as unknown as { unbalanceKgM: number; forceLimitN: number };
    const atOne = solved(preset({ masses: oneMass(i.unbalanceKgM), speedRadPerS: 1 })).rotatingForce;
    return (Math.sqrt(i.forceLimitN / atOne) * 30) / Math.PI;
  })();
  const p008 = byId('D07-F31').inputs as unknown as { unbalanceKgM: number; forceLimitN: number; heavySideAngleRad: number; correctionCases: Correction[] };
  const wheel = (rpm: number) => solved(preset({ masses: oneMass(p008.unbalanceKgM, p008.heavySideAngleRad), speedRadPerS: (rpm * Math.PI) / 30, correction: p008.correctionCases[0]! }));
  const w3000 = wheel(3000), w3600 = wheel(3600), limit008 = 3000 * Math.sqrt(p008.forceLimitN / w3000.rotatingForce);
  const set104 = balancing(trialShares(byId('D07-F35')));
  const discs = byId('D07-F38').inputs as unknown as { discA: { masses: PointMass[] }; discB: { masses: PointMass[] } };
  const a = preset({ masses: discs.discA.masses }), b = preset({ masses: discs.discB.masses });
  const stays = solved(a).balanced && !solved(b).balanced ? 'A' : solved(b).balanced ? 'B' : 'neither';
  const bottomLine = degOf(wrapped(-Math.PI / 2 - (solved(b).restRotorAngle as number))), senseB = at(b, 0).senseAtRelease;
  const marked107 = (disc: string, line: number, sense: string) => disc === stays && nearDeg(line, bottomLine) && sense === senseB;

  const r101 = (size: number, angle: number) => near(size, kgmm(p101.unbalance), 'mr') && nearDeg(angle, degOf(p101.unbalanceAngle));
  const r103 = (mass: number, angle: number) => near(mass, p103.correctionMass as number, 'mass') && nearDeg(angle, degOf(p103.correctionAngle));
  const r105 = (fast: number, slow: number) => near(fast, f2250, 'force') && near(slow, f750, 'force');
  const r106 = (rpm: number) => near(rpm, rpm106, 'speed');
  const r108 = (size: number, sense = 'clockwise') => near(size, moment, 'moment') && sense === sense108;
  const r005 = (u: number, angle: number, force: number, mass: number, massAngle: number) => near(u, kgmm(p005.unbalance), 'mr') && nearDeg(angle, degOf(p005.unbalanceAngle))
    && near(force, p005.rotatingForce, 'force') && near(mass, p005.correctionMass as number, 'mass') && nearDeg(massAngle, degOf(p005.correctionAngle));
  const r007 = (mm: number, angle: number, mass: number, m: number) => near(mm, mmOf(given.correctionRadius as number), 'radius') && nearDeg(angle, degOf(given.correctionAngle))
    && near(mass, radius.correctionMass as number, 'mass') && near(m, given.greatestWeightMoment, 'moment');
  const r008 = (slow: number, fast: number, rpm: number, grams: number, angle: number) => near(slow, w3000.rotatingForce, 'force') && near(fast, w3600.rotatingForce, 'force')
    && near(rpm, limit008, 'speed') && near(grams / 1000, w3000.correctionMass as number, 'mass') && nearDeg(angle, degOf(w3000.correctionAngle));

  // P102. The construction kit's drawing: arrows of m r at the mass angles, the learner's reading of the closing side.
  const scale = 0.001, masses102 = paramsOf(byId('D07-F33').inputs).masses;
  const arrows = (length: (mr: number) => number, angle: (rad: number, i: number) => number) => masses102.map((m, i) => polar(length(m.massKg * m.radiusM), angle(m.angleRad, i)));
  const edge = closingSide(arrows((mr) => mr + Math.max(0.01 * mr, 0.5 * scale), (rad) => rad + 1 * DEG));
  const edgeReading = polar(Math.hypot(...edge) * 1.01, Math.atan2(edge[1], edge[0]) + 1 * DEG);
  const wrong = closingSide(arrows((mr) => mr, (rad, i) => (i === 2 ? 145 * DEG : rad)));
  const fromCentre = polar(0.08, 40 * DEG); // the longest arrow, read as U

  return [
    { item: 'P101', accepted: r101(26.0, 6.7) },
    { item: 'P101', accepted: r101(189, 6.7) },
    { item: 'P101', accepted: r101(26.0, 327) },
    { item: 'P101', accepted: r101(26.0, 186.7) },
    { item: 'P102', accepted: readingAccepted(edge, edgeReading, scale, p102) },
    { item: 'P102', accepted: readingAccepted(wrong, wrong, scale, p102) },
    { item: 'P102', accepted: readingAccepted(fromCentre, fromCentre, scale, p102) },
    { item: 'P103', accepted: r103(1.29, 307.2) },
    { item: 'P103', accepted: r103(1.29, 127.2) },
    { item: 'P103', accepted: r103(1.29, 250) },
    { item: 'P103', accepted: r103(0.0253, 307.2) },
    { item: 'P105', accepted: r105(216, 24.0) },
    { item: 'P105', accepted: r105(144, 24.0) },
    { item: 'P105', accepted: r105(216, 48) },
    { item: 'P106', accepted: r106(1007) },
    { item: 'P106', accepted: r106(105) },
    { item: 'P106', accepted: r106(106103) },
    { item: 'P106', accepted: r106(31.8) },
    { item: 'P108', accepted: r108(0.118) },
    { item: 'P108', accepted: r108(0.11772) },
    { item: 'P108', accepted: r108(117.7) },
    { item: 'P108', accepted: r108(0.012) },
    { item: 'P005', accepted: r005(21.5, 246.8, 191, 0.119, 66.8) },
    { item: 'P005', accepted: r005(21.5, 66.8, 191, 0.119, 66.8) },
    { item: 'P005', accepted: r005(21.5, 246.8, 190600, 0.119, 66.8) },
    { item: 'P007', accepted: r007(134, 271.1, 3.34, 3.28) },
    { item: 'P007', accepted: r007(835, 271.1, 3.34, 3.28) },
    { item: 'P008', accepted: r008(83.9, 121, 2316, 8.5, 130) },
    { item: 'P008', accepted: r008(83.9, 100.7, 2316, 8.5, 130) },
    { item: 'P008', accepted: r008(83.9, 121, 2316, 8.5, 310) },
    { item: 'P104', accepted: sameSet(['a', 'e'], set104) },
    { item: 'P104', accepted: sameSet(['a', 'b', 'e'], set104) },
    { item: 'P104', accepted: sameSet(['a', 'c', 'e'], set104) },
    { item: 'P104', accepted: sameSet(['a', 'd', 'e'], set104) },
    { item: 'P104', accepted: sameSet(['a'], set104) },
    { item: 'P107', accepted: marked107('A', 0, 'clockwise') },
    { item: 'P107', accepted: marked107('B', 0, 'clockwise') },
    { item: 'P107', accepted: marked107('A', 180, 'clockwise') },
    { item: 'P107', accepted: marked107('A', 0, 'counter-clockwise') },
    { item: 'P108', accepted: r108(0.118, 'counter-clockwise') },
    { item: 'P106', accepted: r106(1010) },
  ];
}

// ---------------------------------------------------------------------------------------------------- one handler for each fixture

const handlers: Record<string, Handler> = {
  'D07-F0': (f, c) => {
    const d = solved(paramsOf(f.inputs));
    for (const key of ['unbalanceX', 'unbalanceY', 'correctionMass', 'correctionAngle'] as const) c.eq(key, d[key]);
  },
  'D07-F1': (f, c) => {
    const d = solved(paramsOf(f.inputs));
    for (const key of Object.keys(f.expected)) c.eq(key, d[key as keyof RunData]);
  },
  'D07-F2': (f, c) => {
    const [slow, fast] = (f.inputs.speedsRadPerS as number[]).map((w) => solved(preset({ speedRadPerS: w })).rotatingForce);
    const middle = solved(preset()).rotatingForce;
    c.eq('rotatingForce600', slow); c.eq('rotatingForce2400', fast);
    c.eq('ratio600To1200', slow! / middle); c.eq('ratio2400To1200', fast! / middle);
  },
  'D07-F3': (f, c) => {
    const i = f.inputs as unknown as { trialMass: PointMass; trialAnglesRad: number[] };
    expect(i.trialAnglesRad).toHaveLength(9);
    i.trialAnglesRad.forEach((angleRad, n) => {
      const d = solved(preset({ trialMass: { ...i.trialMass, angleRad } }));
      for (const key of ['residual', 'residualForce', 'residualShare', 'residualClosed'] as const) if (`trial${n}.${key}` in f.expected) c.eq(`trial${n}.${key}`, d[key]);
    });
  },
  'D07-F4': (f, c) => {
    const p = preset(), phi = (f.inputs.query as { phiRad: number }).phiRad, d = solved(p), q = at(p, phi);
    c.eq('greatestWeightMoment', d.greatestWeightMoment);
    c.eq('weightMoment', q.weightMoment);
    c.eq('senseAtRelease', q.senseAtRelease);
    c.eq('restRotorAngle', d.restRotorAngle);
    c.eq('turnToRestClockwise', -(q.turnToRest as number)); // the model signs the turn counter-clockwise
    c.eq('unbalanceWorldAngleAtRest', (d.unbalanceAngle as number) + (d.restRotorAngle as number));
  },
  'D07-F5': (f, c) => {
    const masses = f.inputs.masses as PointMass[], phi = (f.inputs.query as { phiRad: number }).phiRad;
    const d = solved(paramsOf(f.inputs));
    c.eq('greatestWeightMoment', d.greatestWeightMoment);
    c.eq('weightMoment', at(paramsOf(f.inputs), phi).weightMoment);
    c.eq('balanced', d.balanced);
    c.eq('restRotorAngle', d.restRotorAngle);
    // The fixture's note: the same outputs when the balance mass is the trial mass instead of a fourth mass.
    const trial = paramsOf(f.inputs, { masses: masses.slice(0, 3), trialMass: masses[3]! }), t = solved(trial);
    expect(t.residualClosed).toBe(true);
    expect(t.restRotorAngle).toEqual(d.restRotorAngle);
    expect(t.greatestWeightMoment).toBeLessThanOrEqual(G * 0.066 * 1e-12);
    expect(Math.abs(at(trial, phi).weightMoment)).toBeLessThanOrEqual(G * 0.066 * 1e-12);
  },
  'D07-F6': (f, c) => {
    const p = preset(), phis = (f.inputs.queries as { phiRad: number[] }).phiRad;
    const [q0, q90, q360] = phis.map((phi) => at(p, phi));
    for (const [name, q] of [['phi0', q0!], ['phi90', q90!]] as const) {
      c.eq(`${name}.forceOnBearingsX`, q.forceOnBearingsX); c.eq(`${name}.forceOnBearingsY`, q.forceOnBearingsY); c.eq(`${name}.weightMoment`, q.weightMoment);
    }
    expect(q360).toEqual(q0);
    c.stated('phi360', 'returns exactly the phi0 values (the query reduces 2 pi to 0)');
    c.aside('directEvaluationDifferenceAt2Pi', 'what the reference gets by evaluating at 2 pi itself; the model reduces 2 pi to 0 and never does');
  },
  'D07-F7': (f, c) => {
    const d = solved(preset()), scale = f.inputs.scaleKgMPerUnit as number;
    c.eq('arrowLengthsUnits', d.massRadius.map((v) => v / scale));
    let x = 0, y = 0;
    c.eq('headsUnits', d.massRadius.map((_, i) => { x += d.massRadiusX[i]!; y += d.massRadiusY[i]!; return [x / scale, y / scale]; }));
    c.eq('closingSideUnits', d.unbalance / scale);
    c.eq('graphicalTolerance', tau(d));
    c.aside('worstDrawingError', 'calibration of the marking rule by seeded sampling in the reference; used by the next key');
    c.eq('worstWithinTolerance', (f.expected.worstDrawingError as number) <= tau(d));
  },
  'D07-F8': (f, c) => {
    const d = solved(paramsOf(f.inputs));
    for (const key of Object.keys(f.expected)) c.eq(key, d[key as keyof RunData]);
  },
  'D07-F9': (f, c) => {
    const d = solved(paramsOf(F1, { speedRadPerS: f.inputs.speedRadPerS as number }));
    c.eq('rotatingForce', d.rotatingForce);
    const spinning = solved(preset());
    expect(d.correctionMass).toBe(spinning.correctionMass);
    compare(d.correctionMass, byId('D07-F1').expected.correctionMass, { rtol: 1e-9, atol: 4.125e-10 }, 'kg', 'F9 against F1');
    c.stated('correctionMass', 'unchanged from D07-F1');
  },
  'D07-F10': (f, c) => {
    const d = solved(paramsOf(f.inputs)), without = solved(preset());
    c.eq('unbalanceX', d.unbalanceX); c.eq('unbalanceY', d.unbalanceY);
    c.eq('changeFromF1', Math.hypot(d.unbalanceX - without.unbalanceX, d.unbalanceY - without.unbalanceY));
  },
  'D07-F11': (f, c) => {
    const base = solved(preset()), wants = byId('D07-F1').expected, orders = f.inputs.orders as number[][];
    expect(orders).toHaveLength(6);
    let largest = 0;
    for (const order of orders) {
      const d = solved(preset({ masses: order.map((i) => F1.masses[i]!) }));
      compare(d.unbalance, wants.unbalance, { rtol: 1e-9, atol: 6.6e-11 }, 'kg m', `order ${order.join('')}`);
      largest = Math.max(largest, Math.hypot(d.unbalanceX - base.unbalanceX, d.unbalanceY - base.unbalanceY) / base.sumMassRadius);
    }
    c.stated('unbalance', 'equal to D07-F1 within the model tolerance for every order');
    expect(largest).toBeLessThan(1e-9);
    c.aside('largestChangeOverS', "the reference's own figure over its two routes; the model's largest change is asserted below 1e-9 just above");
    expect(f.expected.largestChangeOverS as number).toBeLessThan(1e-9);
  },
  'D07-F12': (f, c) => {
    const radius = (F1.correction as { radiusM: number }).radiusM;
    const [a, b] = (f.inputs.speedsRadPerS as number[]).map((w) => solved(preset({ speedRadPerS: w })).rotatingForce / (w * w * radius));
    c.eq('correctionMassFromForce600', a); c.eq('correctionMassFromForce2400', b);
  },
  'D07-F13': (f, c) => {
    (f.inputs.correctionRadiiM as number[]).forEach((radiusM, i) => {
      const d = solved(preset({ correction: { kind: 'add', given: 'radius', radiusM } }));
      c.eq(`correctionMass${i}`, d.correctionMass);
      c.eq(`correctionMassRadius${i}`, d.correctionMassRadius);
      expect((d.correctionMass as number) * radiusM).toBeCloseTo(d.correctionMassRadius, 15);
    });
  },
  'D07-F14': (f, c) => {
    const [far, within] = (f.inputs.correctionCases as Correction[]).map((correction) => solve(paramsOf(f.inputs, { correction })));
    expect(far!.status).toBe('valid'); expect(within!.status).toBe('valid');
    expect(codes(within!)).toEqual([]);
    c.eq('case0.radiusNeeded', far!.data!.radiusNeeded);
    const refused = far!.data!.correctionRadius as { status: string };
    expect(refused).toMatchObject({ valueSI: null, unitSI: 'm' });
    c.eq('case0.correctionRadius', { status: refused.status, code: codes(far!).join() });
    expect(far!.diagnostics[0]!.message).toBe('This balance mass is too light: it would have to sit 3.34 m from the axis, beyond the 2 m limit of this model. Choose a heavier balance mass.');
    c.eq('case1.correctionRadius', within!.data!.correctionRadius);
    expect(within!.data!.radiusNeeded).toBeUndefined();
  },
  'D07-F15': (f, c) => {
    const r = solve(paramsOf(f.inputs));
    c.eq('status', r.status);
    c.eq('unbalance', r.data!.unbalance);
  },
  'D07-F16': refusals, 'D07-F17': refusals, 'D07-F18': refusals, 'D07-F19': refusals, 'D07-F20': refusals, 'D07-F21': refusals, 'D07-F22': refusals,
  'D07-F23': (f, c) => {
    const run = runOf(preset()), cases = f.inputs.cases as Case[], wants = f.expected.cases as { status: string; code?: string }[];
    expect(cases).toHaveLength(3); expect(wants).toHaveLength(3);
    c.eq('cases', cases.map((k) => {
      const q = model.query(run, k.query!.phiRad);
      if (q.status !== 'valid') { expect(q.data).toBeUndefined(); return { status: q.status, code: codes(q).join() }; }
      expect(q.data).toEqual(at(preset(), 0));
      return { status: q.status, equals: 'the phi = 0 query of D07-F6' };
    }));
  },
  'D07-F24': problem, 'D07-F25': problem,
  'D07-F26': (f, c) => {
    const [remove, add] = (f.inputs.correctionCases as Correction[]).map((correction) => solved(paramsOf(f.inputs, { correction })));
    c.eq('remove.correctionMass', remove!.correctionMass); c.eq('remove.correctionAngle', remove!.correctionAngle);
    c.eq('add.correctionMass', add!.correctionMass); c.eq('add.correctionAngle', add!.correctionAngle);
    c.eq('rotatingForce', add!.rotatingForce);
    c.eq('greatestWeightMoment', add!.greatestWeightMoment);
  },
  'D07-F27': (f, c) => {
    // A lesson calculation: the unbalance comes from the known force by the model's own force law, and the model then runs at each speed.
    const i = f.inputs as { knownForceN: number; knownSpeedRadPerS: number; newSpeedsRadPerS: number[]; targetForceN: number };
    const perKgM = solved(preset({ masses: oneMass(1), speedRadPerS: i.knownSpeedRadPerS })).rotatingForce, mr = i.knownForceN / perKgM;
    const force = (w: number) => solved(preset({ masses: oneMass(mr), speedRadPerS: w })).rotatingForce;
    c.eq('unbalance', solved(preset({ masses: oneMass(mr) })).unbalance);
    c.eq('force1800', force(i.newSpeedsRadPerS[0]!)); c.eq('force600', force(i.newSpeedsRadPerS[1]!));
    const target = i.knownSpeedRadPerS * Math.sqrt(i.targetForceN / force(i.knownSpeedRadPerS)); // the force goes as the square of the speed
    c.eq('speedForTargetForceRadPerS', target);
    expect(force(target)).toBeCloseTo(i.targetForceN, 9);
  },
  'D07-F28': problem, 'D07-F29': problem,
  'D07-F30': (f, c) => {
    const [byMass, byRadius] = (f.inputs.correctionCases as Correction[]).map((correction) => solved(paramsOf(f.inputs, { correction })));
    c.eq('unbalance', byMass!.unbalance); c.eq('unbalanceAngle', byMass!.unbalanceAngle);
    c.eq('givenMass.correctionRadius', byMass!.correctionRadius); c.eq('givenMass.correctionAngle', byMass!.correctionAngle);
    c.eq('givenRadius.correctionMass', byRadius!.correctionMass);
    c.eq('greatestWeightMoment', byMass!.greatestWeightMoment);
  },
  'D07-F31': (f, c) => {
    const i = f.inputs as unknown as { unbalanceKgM: number; speedsRadPerS: number[]; forceLimitN: number; correctionCases: Correction[]; heavySideAngleRad: number };
    const wheel = (w: number) => solved(preset({ masses: oneMass(i.unbalanceKgM, i.heavySideAngleRad), speedRadPerS: w, correction: i.correctionCases[0]! }));
    const [slow, fast] = i.speedsRadPerS.map(wheel);
    c.eq('force3000', slow!.rotatingForce); c.eq('force3600', fast!.rotatingForce);
    c.eq('ratio', fast!.rotatingForce / slow!.rotatingForce);
    const limit = i.speedsRadPerS[0]! * Math.sqrt(i.forceLimitN / slow!.rotatingForce);
    c.eq('speedLimitRadPerS', limit); c.eq('speedLimitRevPerMin', (limit * 30) / Math.PI);
    expect(wheel(limit).rotatingForce).toBeCloseTo(i.forceLimitN, 9);
    c.eq('remove.correctionMass', slow!.correctionMass); c.eq('remove.correctionAngle', slow!.correctionAngle);
  },
  'D07-F32': problem, 'D07-F33': problem,
  'D07-F34': problem,
  'D07-F35': (f, c) => {
    const d = solved(paramsOf(f.inputs));
    c.eq('unbalance', d.unbalance); c.eq('unbalanceAngle', d.unbalanceAngle);
    const shares = trialShares(f);
    for (const k of ['a', 'b', 'c', 'd', 'e'] as const) c.eq(`option_${k}.residualShare`, shares[k]);
    const set = balancing(shares);
    expect(set).toEqual(f.expected.balancingSet);
    c.eq('balancingSet', sameSet(set, f.expected.balancingSet as string[]) ? f.expected.balancingSet : set);
    // The same two places with the mass not rounded to three figures.
    const options = f.inputs.trialOptions as Record<'a' | 'e', PointMass>;
    for (const k of ['a', 'e'] as const) {
      const exact = { ...options[k], massKg: d.unbalance / options[k].radiusM };
      c.eq(`option_${k}_exactMass.residualClosed`, solved(paramsOf(f.inputs, { trialMass: exact })).residualClosed);
    }
  },
  'D07-F36': (f, c) => {
    const i = f.inputs as { knownForceN: number; knownSpeedRadPerS: number; newSpeedsRadPerS: number[] };
    const mr = i.knownForceN / solved(preset({ masses: oneMass(1), speedRadPerS: i.knownSpeedRadPerS })).rotatingForce;
    const [fast, slow] = i.newSpeedsRadPerS.map((w) => solved(preset({ masses: oneMass(mr), speedRadPerS: w })).rotatingForce);
    c.eq('force2250', fast); c.eq('force750', slow);
  },
  'D07-F37': (f, c) => {
    const i = f.inputs as { unbalanceKgM: number; forceLimitN: number };
    const force = (w: number) => solved(preset({ masses: oneMass(i.unbalanceKgM), speedRadPerS: w })).rotatingForce;
    const limit = Math.sqrt(i.forceLimitN / force(1));
    c.eq('speedLimitRadPerS', limit); c.eq('speedLimitRevPerMin', (limit * 30) / Math.PI);
    expect(force(limit)).toBeCloseTo(i.forceLimitN, 9);
  },
  'D07-F38': (f, c) => {
    const i = f.inputs as unknown as { discA: { masses: PointMass[] }; discB: { masses: PointMass[]; query: { phiRad: number } } };
    const a = solved(preset({ masses: i.discA.masses })), pb = preset({ masses: i.discB.masses }), b = solved(pb);
    c.eq('discA.unbalance', a.unbalance); c.eq('discA.balanced', a.balanced);
    c.eq('discB.unbalance', b.unbalance); c.eq('discB.unbalanceAngle', b.unbalanceAngle);
    c.eq('discB.restRotorAngle', b.restRotorAngle);
    c.eq('discB.weightMoment', at(pb, i.discB.query.phiRad).weightMoment);
  },
  'D07-F39': (f, c) => {
    const p = paramsOf(f.inputs), phi = (f.inputs.query as { phiRad: number }).phiRad, q = at(p, phi), d = solved(p);
    c.eq('weightMoment', q.weightMoment);
    c.eq('sizeOfMoment', Math.abs(q.weightMoment));
    c.eq('senseAtRelease', q.senseAtRelease);
    let worst = 0;
    for (const radiusM of [0.05, 0.16, 2]) {
      const trialMass = { massKg: d.unbalance / radiusM, radiusM, angleRad: d.correctionAngle as number };
      worst = Math.max(worst, Math.abs(at({ ...p, trialMass }, phi).weightMoment));
    }
    expect(worst).toBeLessThanOrEqual(G * d.sumMassRadius * 1e-12);
    c.stated('weightMomentAfterExactCorrection', "rounding only (zero rule on U', any balance radius)");
  },
  'D07-F40': (f, c) => {
    expect((f.inputs as { rtol: number }).rtol).toBe(RTOL);
    const got = answerChecks(), keys = Object.keys(f.expected).filter((k) => k.startsWith('check'));
    expect(keys).toHaveLength(41);
    expect(got).toHaveLength(41);
    let intended = 0;
    keys.forEach((key, n) => {
      const want = f.expected[key] as { item: string; case: string; accepted: boolean };
      expect(key).toBe(`check${String(n).padStart(2, '0')}`);
      if (got[n]!.accepted === want.accepted) intended += 1;
      c.eq(key, { item: got[n]!.item, case: want.case, accepted: got[n]!.accepted });
    });
    c.eq('behavingAsIntended', `${intended} of ${got.length}`);
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('has 41 fixtures with 245 expected values, and one check for each fixture', () => {
    expect(file.topic).toBe('D07');
    expect([file.modelId, file.modelVersion, file.conventionId]).toEqual([model.MODEL_ID, model.MODEL_VERSION, model.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 41 }, (_, i) => `D07-F${i}`));
    expect(Object.keys(handlers).sort()).toEqual(fixtures.map((f) => f.id).sort());
    expect(fixtures.reduce((n, f) => n + Object.keys(f.expected).length, 0)).toBe(245);
  });
  for (const f of fixtures) it(f.id, () => {
    const c = ledger(f);
    handlers[f.id]!(f, c);
    c.done();
    handled.push(f.id);
  });
  // Runs after all the cases above, so that a case that was filtered out or returned early cannot pass unnoticed.
  afterAll(() => {
    expect(handled).toHaveLength(41);
    expect(compared).toHaveLength(239);
    expect([...setAside.keys()].sort()).toEqual(['D07-F11 largestChangeOverS', 'D07-F25 worstDrawingError', 'D07-F29 worstDrawingError', 'D07-F33 worstDrawingError', 'D07-F6 directEvaluationDifferenceAt2Pi', 'D07-F7 worstDrawingError']);
  });
});

// ---------------------------------------------------------------------------------------------------- property tests (SSOT 5.2)

/** The mass lists of the fixtures and a fixed set of generated ones. */
function cases(): PointMass[][] {
  const listed = fixtures.map((f) => f.inputs.masses).filter((m): m is PointMass[] => Array.isArray(m));
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const made = Array.from({ length: 40 }, () => Array.from({ length: 1 + Math.floor(next() * 6) }, () => ({ massKg: 0.01 + next() * 20, radiusM: next() * 1.5, angleRad: next() * TURN })));
  return [...listed, ...made];
}
const grid = Array.from({ length: 73 }, (_, i) => (i === 72 ? TURN : i * 5 * DEG));

describe('properties', () => {
  const all = cases();
  it('is a real set of cases', () => { expect(all.length).toBeGreaterThan(50); expect(all.some((m) => m.length === 6)).toBe(true); });
  it('twice the speed gives four times the force, and the correction does not depend on the speed', () => {
    for (const masses of all) {
      const slow = solved(preset({ masses, speedRadPerS: 100 })), fast = solved(preset({ masses, speedRadPerS: 200 }));
      expect(fast.rotatingForce).toBeCloseTo(4 * slow.rotatingForce, 6);
      expect([fast.correctionMass, fast.correctionAngle]).toEqual([slow.correctionMass, slow.correctionAngle]);
    }
  });
  it('the order of the masses does not change U', () => {
    for (const masses of all) {
      const d = solved(preset({ masses }));
      for (const order of [[...masses].reverse(), [...masses.slice(1), masses[0]!]]) {
        const other = solved(preset({ masses: order }));
        expect(Math.hypot(other.unbalanceX - d.unbalanceX, other.unbalanceY - d.unbalanceY)).toBeLessThanOrEqual(1e-12 * d.sumMassRadius);
      }
    }
  });
  it('any balance radius asks for the same m r, and the exact correction leaves no force at any rotor angle', () => {
    for (const masses of all) {
      const d = solved(preset({ masses }));
      if (d.balanced) continue;
      for (const radiusM of [0.01, 0.16, 2]) {
        const c = solved(preset({ masses, correction: { kind: 'add', given: 'radius', radiusM } }));
        expect((c.correctionMass as number) * radiusM).toBeCloseTo(d.unbalance, 12);
      }
      const radiusM = 2, trialMass = { massKg: d.unbalance / radiusM, radiusM, angleRad: d.correctionAngle as number };
      if (trialMass.massKg > model.MASS_MAX_KG) continue;
      const p = preset({ masses, trialMass }), run = runOf(p);
      expect(run.result.data!.residualClosed).toBe(true);
      for (const phi of grid) {
        const q = model.query(run, phi);
        expect(q.data!.residualForceOnBearings).toBeLessThanOrEqual(p.speedRadPerS ** 2 * (d.sumMassRadius + d.unbalance) * 1e-12);
      }
    }
  });
  it('2π gives exactly what 0 gives, and the rest angle puts U straight down', () => {
    for (const masses of all) {
      const p = preset({ masses }), d = solved(p);
      expect(at(p, TURN)).toEqual(at(p, 0));
      if (d.balanced) continue;
      const rest = d.restRotorAngle as number, q = at(p, rest), perForce = p.speedRadPerS ** 2;
      expect(Math.abs(wrapped(Math.atan2(q.forceOnBearingsY, q.forceOnBearingsX) - 270 * DEG))).toBeLessThan(1e-9);
      expect(Math.abs(q.weightMoment)).toBeLessThanOrEqual(G * d.sumMassRadius * 1e-9);
      expect(q.senseAtRelease).toBe('stays');
      expect(q.forceOnBearings).toBeCloseTo(perForce * d.unbalance, 6);
    }
  });
  it('a balanced disc has no weight moment and stays at every angle', () => {
    const p = paramsOf(byId('D07-F8').inputs);
    for (const phi of grid) {
      const q = at(p, phi);
      expect(Math.abs(q.weightMoment)).toBeLessThanOrEqual(G * 0.3 * 1e-12);
      expect([q.senseAtRelease, q.turnToRest]).toEqual(['stays', 0]);
      expect(q.forceOnBearingsAngle).toMatchObject({ valueSI: null, status: 'underdetermined' });
    }
  });
  it('every run and query is plain JSON with no hole and no number that is not finite', async () => {
    for (const p of [preset(), preset({ speedRadPerS: 0 }), paramsOf(byId('D07-F8').inputs), ...all.slice(0, 5).map((masses) => preset({ masses, correction: { kind: 'remove', given: 'mass', massKg: 0.001 } }))]) {
      const run = await createRun(model.snapshotOf(p), (raw) => raw as Snapshot<Params>, model.solve);
      expect(run.runId).toMatch(/^[0-9a-f]{64}$/);
      expect(run.result.status).toBe('valid');
      for (const phi of [0, 1, TURN]) {
        const q = model.query(run, phi);
        expect(q.status).toBe('valid');
        expect(() => canonicalJson(q)).not.toThrow();
      }
      expect(() => immutableJson(run.result)).not.toThrow();
    }
  });
});

describe('the arrow sum that other topics may take', () => {
  it('has no count limit', () => {
    const eight = Array.from({ length: 8 }, (_, i) => ({ weight: 1, angle_rad: (i * TURN) / 8 }));
    const sum = model.sumArrows(eight);
    expect([sum.totalWeight, sum.balanced, sum.angle_rad]).toEqual([8, true, null]);
    expect(model.sumArrows([...eight, { weight: 2, angle_rad: -Math.PI / 2 }])).toMatchObject({ balanced: false, totalWeight: 10, angle_rad: 3 * (Math.PI / 2) });
  });
  it('with unit weights judges a crank arrangement on its own scale: first order balanced, second order not', () => {
    const cranks = [0, Math.PI, Math.PI, 0], order = (k: number) => model.sumArrows(cranks.map((a) => ({ weight: 1, angle_rad: k * a })));
    expect(order(1).balanced).toBe(true);
    expect(order(2)).toMatchObject({ balanced: false, size: 4, angle_rad: 0 });
  });
  it('keeps what a plain sum would lose, and treats no arrows and zero weights as balanced', () => {
    const sum = model.sumArrows([{ weight: 1, angle_rad: 0 }, { weight: 1e-17, angle_rad: 0 }, { weight: 1, angle_rad: Math.PI }]);
    expect(sum.x).toBe(1e-17);
    expect(model.sumArrows([])).toMatchObject({ size: 0, balanced: true });
    expect(model.sumArrows([{ weight: 0, angle_rad: 1 }])).toMatchObject({ size: 0, balanced: true });
  });
  it('never returns 2π for an angle a rounding step below zero', () => {
    expect(model.sumArrows([{ weight: 1, angle_rad: -1e-18 }]).angle_rad).toBeLessThan(1);
  });
});

// ---------------------------------------------------------------------------------------------------- rules no fixture covers

describe('input rules', () => {
  const refused = (raw: unknown, ...want: string[]) => {
    const v = model.validate(raw);
    expect(v.ok).toBe(false);
    if (!v.ok) expect([...new Set(codes(v))].sort()).toEqual(want.sort());
    const r = solve(raw as Params);
    expect([r.status, r.data]).toEqual(['invalid-input', undefined]);
  };
  const base = () => structuredClone(preset()) as unknown as Record<string, unknown>;
  const withMass = (patch: object) => ({ ...base(), masses: [{ ...F1.masses[0]!, ...patch }] });
  const withTrial = (patch: object) => ({ ...base(), trialMass: { massKg: 0.1, radiusM: 0.16, angleRad: 0, ...patch } });
  const withCorrection = (correction: unknown) => ({ ...base(), correction });

  it('the exported preset is the default of the specification', () => {
    expect(model.PRESET).toEqual({ masses: F1.masses, speedRadPerS: F1.speedRadPerS, correction: F1.correction });
    expect(model.validate(model.PRESET).ok).toBe(true);
  });
  it('accepts the ends of every range and returns a copy', () => {
    const ends = { masses: [{ massKg: 100, radiusM: 2, angleRad: 0 }, { massKg: 1e-9, radiusM: 0, angleRad: TURN - 1e-9 }], speedRadPerS: 1000, correction: { kind: 'remove', given: 'mass', massKg: 100 }, trialMass: { massKg: 100, radiusM: 2, angleRad: 0 } };
    const v = model.validate(ends);
    expect(v).toEqual({ ok: true, value: ends });
    if (v.ok) expect(v.value.masses).not.toBe(ends.masses);
  });
  it('refuses what is not there or not a number', () => {
    for (const raw of [null, 3, 'x', [], undefined]) expect(model.validate(raw).ok).toBe(false);
    for (const key of ['masses', 'speedRadPerS', 'correction']) { const raw = base(); delete raw[key]; refused(raw, 'd07.not-valid'); }
    for (const value of [NaN, Infinity, -Infinity, '0.2', null, undefined]) {
      for (const key of ['massKg', 'radiusM', 'angleRad']) refused(withMass({ [key]: value }), 'd07.not-valid');
      refused({ ...base(), speedRadPerS: value }, 'd07.not-valid');
    }
    refused({ ...base(), trialMass: undefined }, 'd07.not-valid');
    refused({ ...base(), masses: {} }, 'd07.not-valid');
    refused({ ...base(), masses: new Array(2) }, 'd07.not-valid');
    refused(withMass({ colour: 1 }), 'd07.not-valid');
    refused(withTrial({ colour: 1 }), 'd07.not-valid');
    refused(withCorrection({ kind: 'add', given: 'radius', radiusM: 0.1, extra: 1 }), 'd07.not-valid');
    refused(withCorrection({ kind: 'drill', given: 'radius', radiusM: 0.1 }), 'd07.not-valid');
    refused(withCorrection({ kind: 'add', given: 'weight', radiusM: 0.1 }), 'd07.not-valid');
    refused(withCorrection({ kind: 'add', given: 'radius', radiusM: NaN }), 'd07.not-valid');
    refused(withCorrection({ kind: 'add', given: 'mass', massKg: Infinity }), 'd07.not-valid');
    refused(withCorrection(5), 'd07.not-valid');
  });
  it('refuses a correction stated twice, not at all, or with the wrong one', () => {
    refused(withCorrection({ kind: 'add', given: 'radius' }), 'd07.correction-spec');
    refused(withCorrection({ kind: 'add', given: 'radius', massKg: 1 }), 'd07.correction-spec');
    refused(withCorrection({ kind: 'add', given: 'mass', radiusM: 1 }), 'd07.correction-spec');
  });
  it('refuses the correction and trial values outside their ranges', () => {
    refused(withCorrection({ kind: 'add', given: 'radius', radiusM: 2.001 }), 'd07.out-of-range');
    refused(withCorrection({ kind: 'add', given: 'radius', radiusM: -0.1 }), 'd07.out-of-range');
    refused(withCorrection({ kind: 'add', given: 'mass', massKg: 100.001 }), 'd07.out-of-range');
    refused(withCorrection({ kind: 'add', given: 'mass', massKg: -1 }), 'd07.out-of-range');
    refused(withMass({ massKg: 100.001 }), 'd07.out-of-range');
    refused(withTrial({ massKg: 0 }), 'd07.mass-not-positive');
    refused(withTrial({ radiusM: 0 }), 'd07.out-of-range');
    refused(withTrial({ radiusM: 2.001 }), 'd07.out-of-range');
    refused(withTrial({ angleRad: TURN }), 'd07.out-of-range');
  });
  it('gives the sentence of the specification and names the field', () => {
    const v = model.validate({ ...base(), speedRadPerS: 2000, masses: [{ massKg: 0, radiusM: 3, angleRad: 7 }] });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.diagnostics.map((d) => [d.code, d.message, d.fields])).toEqual([
      ['d07.mass-not-positive', 'A mass must be more than zero. To show material drilled out, choose Remove for the balance.', ['masses.0.massKg']],
      ['d07.out-of-range', 'Choose a radius from 0 to 2 m.', ['masses.0.radiusM']],
      ['d07.out-of-range', 'Give the angle from 0° up to, but not including, 360°.', ['masses.0.angleRad']],
      ['d07.out-of-range', 'Choose a speed from 0 to 1000 rad/s.', ['speedRadPerS']],
    ]);
  });
  it('accepts a run as the run adapter records it, with no solver setting', async () => {
    const run = await onePlaneBalanceRun.run(model.PRESET);
    expect(run.input.solverConfig).toEqual({});
    expect(model.solve(run.input)).toEqual(run.result);
    expect(run.result.status).toBe('valid');
  });
  it('solves only its own snapshot', () => {
    const good = model.snapshotOf(preset());
    for (const patch of [{ topicId: 'D08' }, { modelId: 'other' }, { modelVersion: '9' }, { schemaVersion: 2 }, { conventionId: 'other' }, { solverConfig: { steps: 1 } }]) {
      const r = model.solve({ ...good, ...patch });
      expect([r.status, r.data, codes(r)]).toEqual(['unsupported', undefined, ['d07.unsupported-snapshot']]);
    }
  });
  it('queries only a solved run at a finite angle inside the turn', () => {
    const run = runOf(preset());
    for (const phi of [NaN, Infinity]) expect([model.query(run, phi).status, codes(model.query(run, phi))]).toEqual(['invalid-input', ['d07.not-valid']]);
    for (const phi of [-1e-12, TURN + 1e-12]) expect(codes(model.query(run, phi))).toEqual(['d07.rotor-angle-out-of-range']);
    const failed = runOf(preset({ speedRadPerS: -1 }));
    expect([model.query(failed, 0).status, model.query(failed, 0).data, codes(model.query(failed, 0))]).toEqual(['invalid-input', undefined, ['d07.speed-negative']]);
  });
});

describe('states of SSOT 2.6', () => {
  it('leaves the residual quantities out when there is no trial mass', () => {
    const d = solved(preset());
    for (const key of ['residual', 'residualX', 'residualY', 'residualAngle', 'residualClosed', 'residualShare', 'residualForce', 'correctionRadius', 'radiusNeeded']) expect(d).not.toHaveProperty(key);
    const q = at(preset(), 0);
    for (const key of ['trialMassPosition', 'residualForceOnBearings', 'residualForceOnBearingsX', 'residualForceOnBearingsY', 'residualForceOnBearingsAngle']) expect(q).not.toHaveProperty(key);
  });
  it('points what is left with a trial mass, on the disc and in the fixed frame', () => {
    // A trial mass whose m r is that of U makes the two arrows equal, so what is left points halfway between them.
    const balance = byId('D07-F1').expected.correctionMass as number, unbalanceDeg = (byId('D07-F1').expected.unbalanceAngle as number) / DEG;
    for (const trialDeg of [0, 90]) {
      const p = preset({ trialMass: { massKg: balance, radiusM: 0.16, angleRad: trialDeg * DEG } }), halfway = (unbalanceDeg + trialDeg) / 2;
      expect((solved(p).residualAngle as number) / DEG).toBeCloseTo(halfway, 9);
      expect((at(p, 0).residualForceOnBearingsAngle as number) / DEG).toBeCloseTo(halfway, 9);
      expect((at(p, 100 * DEG).residualForceOnBearingsAngle as number) / DEG).toBeCloseTo(halfway + 100, 9);
    }
  });
  it('gives what is left no direction when nothing is left, and its force none at rest', () => {
    const closed = preset({ trialMass: { massKg: byId('D07-F1').expected.correctionMass as number, radiusM: 0.16, angleRad: byId('D07-F1').expected.correctionAngle as number } });
    expect(solved(closed).residualAngle).toMatchObject({ valueSI: null, status: 'underdetermined' });
    expect(at(closed, 1).residualForceOnBearingsAngle).toMatchObject({ valueSI: null, status: 'underdetermined' });
    const still = preset({ speedRadPerS: 0, trialMass: { massKg: 0.1, radiusM: 0.16, angleRad: 0 } });
    expect(typeof solved(still).residualAngle).toBe('number');
    expect(at(still, 1).residualForceOnBearingsAngle).toMatchObject({ valueSI: null, status: 'underdetermined' });
  });
  it('places the masses and the trial mass, and turns the force with the disc', () => {
    const p = preset({ trialMass: { massKg: 0.1, radiusM: 0.16, angleRad: Math.PI } }), q = at(p, Math.PI / 2);
    expect(q.massPositions).toHaveLength(3);
    expect(q.massPositions[0]!.xM).toBeCloseTo(0, 15); expect(q.massPositions[0]!.yM).toBeCloseTo(0.15, 15);
    expect(q.trialMassPosition!.yM).toBeCloseTo(-0.16, 15);
    // SSOT 4: turned 90 degrees, the preset is pushed 268 N toward 122 degrees.
    expect(q.forceOnBearings).toBeCloseTo(268.31, 2);
    expect((q.forceOnBearingsAngle as number) / DEG).toBeCloseTo(121.98, 2);
  });
  it('has no force and no force direction at rest, and keeps its correction', () => {
    const q = at(preset({ speedRadPerS: 0 }), 1);
    expect([q.forceOnBearings, q.forceOnBearingsAngle]).toMatchObject([0, { status: 'underdetermined' }]);
  });
  it('a balanced disc with a given mass has no radius to find', () => {
    const d = solved(paramsOf(byId('D07-F8').inputs, { correction: { kind: 'add', given: 'mass', massKg: 0.1 } }));
    expect(d.correctionRadius).toEqual({ valueSI: null, unitSI: 'm', status: 'underdetermined', reason: 'already balanced: any mass off the axis would unbalance it' });
    expect(d).not.toHaveProperty('correctionMass');
  });
  it('masses all on the axis are balanced', () => {
    const d = solved(preset({ masses: [{ massKg: 1, radiusM: 0, angleRad: 1 }] }));
    expect([d.sumMassRadius, d.balanced, d.correctionMass]).toEqual([0, true, 0]);
  });
  it('a trial mass on a balanced disc has no share to report, and gives the disc a heavy side', () => {
    const p = paramsOf(byId('D07-F8').inputs, { trialMass: { massKg: 0.1, radiusM: 0.16, angleRad: 0 } }), d = solved(p);
    expect(d.residualShare).toMatchObject({ valueSI: null, status: 'underdetermined' });
    expect(d.residualClosed).toBe(false);
    expect(d.restRotorAngle as number).toBeCloseTo((3 * Math.PI) / 2, 9);
  });
  it('removing is along U and adding is opposite, the same size', () => {
    const add = solved(preset()), remove = solved(preset({ correction: { kind: 'remove', given: 'radius', radiusM: 0.16 } }));
    expect(remove.correctionMass).toBe(add.correctionMass);
    expect(remove.correctionAngle).toBe(add.unbalanceAngle);
  });
  it('says either way when the heavy side is straight up', () => {
    const q = at(preset({ masses: oneMass(0.01, Math.PI / 2) }), 0);
    expect([q.senseAtRelease, q.turnToRest]).toMatchObject(['either-way', { valueSI: null, status: 'underdetermined' }]);
    expect(at(preset({ masses: oneMass(0.01, 100 * DEG) }), 0).senseAtRelease).toBe('counter-clockwise');
    expect(at(preset({ masses: oneMass(0.01, 80 * DEG) }), 0).senseAtRelease).toBe('clockwise');
  });
  it('does not hand out a number that is not finite when the radius or the mass is a hair above zero', () => {
    const heavy = solved(preset({ correction: { kind: 'add', given: 'radius', radiusM: 1e-320 } }));
    expect(heavy.correctionMass).toMatchObject({ valueSI: null, status: 'infeasible' });
    const r = solve(preset({ correction: { kind: 'add', given: 'mass', massKg: 1e-320 } }));
    expect(codes(r)).toEqual(['d07.correction-out-of-reach']);
    expect(r.data).not.toHaveProperty('radiusNeeded');
    expect(() => canonicalJson(r)).not.toThrow();
  });
});

describe('the force and speed relation on its own (SSOT 2.5, revision 0.6)', () => {
  const numbers = (id: string) => ({ inputs: byId(id).inputs as unknown as Record<string, number> & { newSpeedsRadPerS: number[] }, want: (key: string) => (byId(id).expected as Record<string, number>)[key]! });
  const close = (actual: unknown, want: number) => { expect(typeof actual).toBe('number'); expect(Math.abs((actual as number) - want)).toBeLessThanOrEqual(1e-9 * Math.abs(want)); };
  it('P004: the unbalance from a known force, the force at new speeds and the speed for a force', () => {
    const { inputs, want } = numbers('D07-F27'), u = model.unbalanceFromForce(inputs.knownForceN!, inputs.knownSpeedRadPerS!) as number;
    close(u, want('unbalance'));
    close(model.forceAtSpeed(u, inputs.newSpeedsRadPerS[0]!), want('force1800'));
    close(model.forceAtSpeed(u, inputs.newSpeedsRadPerS[1]!), want('force600'));
    close(model.speedForForce(u, inputs.targetForceN!), want('speedForTargetForceRadPerS'));
  });
  it('P105 and P106', () => {
    const five = numbers('D07-F36'), u = model.unbalanceFromForce(five.inputs.knownForceN!, five.inputs.knownSpeedRadPerS!) as number;
    close(model.forceAtSpeed(u, five.inputs.newSpeedsRadPerS[0]!), five.want('force2250'));
    close(model.forceAtSpeed(u, five.inputs.newSpeedsRadPerS[1]!), five.want('force750'));
    const six = numbers('D07-F37');
    close(model.speedForForce(six.inputs.unbalanceKgM!, six.inputs.forceLimitN!), six.want('speedLimitRadPerS'));
  });
  it('is the force of the solved run, and withholds what has no value', () => {
    const d = solved(preset());
    expect(model.forceAtSpeed(d.unbalance, preset().speedRadPerS)).toBe(d.rotatingForce);
    for (const none of [model.unbalanceFromForce(1, 0), model.unbalanceFromForce(-1, 10), model.speedForForce(0, 10), model.speedForForce(0.01, -1), model.speedForForce(Number.NaN, 1)])
      expect(none).toMatchObject({ valueSI: null, status: 'underdetermined' });
  });
});
