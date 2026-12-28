// D08 model against every case of draft/fixtures.json (read in place; its numbers come from the independent reference script), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { afterAll, describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { PRESET as D07_PRESET, snapshotOf as d07Snapshot, solve as d07Solve } from '../../D07-rotating-mass-balance-one-plane/model';
import * as model from '../model';
import { twoPlaneBalanceRun } from '../run';
import { createRun } from '../../../src/shared/scientific-run';
import type { AxialArrow, Params, QueryData, RunData, ShaftMass } from '../model';
import type { Outcome, Run, Snapshot } from '../../../src/shared/scientific-run';

const DEG = Math.PI / 180, TURN = 2 * Math.PI;

interface Fixture {
  id: string;
  inputs: Record<string, unknown>;
  expected: Record<string, unknown>;
  units?: Record<string, string>;
  tolerance: Record<string, unknown>;
}
const fixtures = file.fixtures as unknown as Fixture[];
const byId = (id: string): Fixture => fixtures.find((f) => f.id === id)!;

const PARAM_KEYS = ['masses', 'planes', 'correctionRadii', 'bearings', 'speedRadPerS', 'referenceM', 'trial'] as const;
/** The model's own input keys of a fixture. What a fixture leaves out is the preset's (the fixtures file says so under "defaults"). */
function paramsOf(inputs: object, patch: Partial<Params> = {}): Params {
  const own = inputs as Record<string, unknown>;
  const base = own.base ? (byId(own.base as string).inputs as Record<string, unknown>) : own;
  const picked: Record<string, unknown> = {};
  for (const key of PARAM_KEYS) if (key in base) picked[key] = base[key];
  return { ...model.PRESET, ...(picked as Partial<Params>), ...patch };
}
const F1 = paramsOf(byId('D08-F1').inputs);
const preset = (patch: Partial<Params> = {}): Params => ({ ...F1, ...patch });

const solve = (p: Params) => model.solve(model.snapshotOf(p));
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
function solved(p: Params): RunData {
  const r = solve(p);
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return (r as { data: RunData }).data;
}
const runOf = (p: Params): Run<Params, RunData> => ({ runId: 'test', input: model.snapshotOf(p), result: solve(p) });
function at(p: Params, phiRad: number): QueryData {
  const q = model.query(runOf(p), phiRad);
  expect(q.status).toBe('valid');
  return (q as { data: QueryData }).data;
}
const num = (v: unknown): number => { expect(typeof v).toBe('number'); return v as number; };
const wrapped = (angle: number): number => { const t = ((angle % TURN) + TURN) % TURN; return t > Math.PI ? t - TURN : t; };

/** The exact balance masses of a case, as trial masses. */
function exactTrial(p: Params): NonNullable<Params['trial']> {
  const d = solved(p);
  return { l: { massKg: num(d.correctionMassL), angleRad: num(d.correctionAngleL) }, m: { massKg: num(d.correctionMassM), angleRad: num(d.correctionAngleM) } };
}

// ---------------------------------------------------------------------------------------------------- comparing with a fixture

function compare(actual: unknown, want: unknown, tol: unknown, unit: string | undefined, what: string, diagnostics: string[]): void {
  if (typeof want === 'number') {
    if (tol === 'exact') { expect(actual, what).toBe(want); return; }
    const { rtol, atol } = tol as { rtol: number; atol: number };
    expect(Number.isFinite(rtol) && Number.isFinite(atol), `${what} has a numeric tolerance`).toBe(true);
    expect(unit, `${what} has a unit`).toBeDefined();
    expect(typeof actual, what).toBe('number');
    const difference = unit === 'rad' ? wrapped((actual as number) - want) : (actual as number) - want;
    expect(Math.abs(difference), what).toBeLessThanOrEqual(atol + rtol * Math.abs(want));
  } else if (typeof want === 'object' && want !== null && 'atMost' in want) {
    expect(typeof actual, what).toBe('number');
    expect(Math.abs(actual as number), what).toBeLessThanOrEqual((want as { atMost: number }).atMost);
  } else if (typeof want === 'object' && want !== null && 'status' in want && !(typeof actual === 'object' && actual !== null && 'code' in actual)) {
    // A quantity that has no value; a refusal of the whole case, {status, code}, is compared as it is by the last branch.
    const { status, code } = want as { status: string; code?: string };
    expect(tol, what).toBe('exact');
    expect(actual, what).toMatchObject({ valueSI: null, status }); // a withheld quantity, never a zero
    if (code) expect(diagnostics, what).toContain(code);
  } else expect(actual, what).toEqual(want);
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
    eq(key: string, actual: unknown, diagnostics: string[] = []) {
      claim(key);
      compare(actual, f.expected[key], f.tolerance[key], f.units?.[key], `${f.id} ${key}`, diagnostics);
      compared.push(`${f.id} ${key}`);
    },
    /** For an expected value that is a word about the result: the caller asserts what it says just before calling this. */
    stated(key: string, word: string) {
      claim(key);
      expect(f.expected[key], `${f.id} ${key}`).toBe(word);
      compared.push(`${f.id} ${key}`);
    },
    /** For an expected key that is not a model output. The reason is kept and counted. */
    aside(key: string, reason: string) { claim(key); setAside.set(`${f.id} ${key}`, reason); },
    done() { expect([...seen].sort(), `${f.id}: every expected key is compared or set aside`).toEqual(Object.keys(f.expected).sort()); },
  };
}
type Ledger = ReturnType<typeof ledger>;
type Handler = (f: Fixture, c: Ledger) => void;

/** Every expected key that is a run output of the model. */
const outputs: Handler = (f, c) => {
  const r = solve(paramsOf(f.inputs));
  expect(r.status).toBe('valid');
  const d = (r as { data: RunData }).data as unknown as Record<string, unknown>;
  for (const key of Object.keys(f.expected)) {
    expect(Object.keys(d), `${f.id} ${key} is a model output`).toContain(key);
    c.eq(key, d[key], codes(r));
  }
};

/** SSOT 3.7: the outer bounds of the two corrections, computed from the model's own quantities. */
function drawingBounds(p: Params) {
  const d = solved(p), gap = p.planes.mM - p.planes.lM, arrows = d.coupleScale - d.sumMassRadius * gap; // Σ m r |arm|
  const boundM = (0.025 * (arrows + d.couple)) / gap;
  return { d, gap, boundM, boundL: 0.025 * (d.sumMassRadius + num(d.correctionM) + num(d.correctionL)) + boundM, couple: 0.025 * (arrows + d.couple) };
}
const graphical: Handler = (f, c) => {
  const p = paramsOf(f.inputs), { d, boundM, boundL } = drawingBounds(p);
  const worst = drawingCorners(p, f.inputs.constructionForceKgMPerUnit as number, f.inputs.constructionCoupleKgM2PerUnit as number);
  for (const key of ['unbalance', 'unbalanceAngle', 'couple', 'coupleAngle', 'correctionL', 'correctionMassL', 'correctionAngleL', 'correctionM', 'correctionMassM', 'correctionAngleM', 'balanceState'] as const) c.eq(key, d[key]);
  c.eq('boundM', boundM);
  c.eq('boundL', boundL);
  for (const [key, mine, bound] of [['worstDrawingErrorM', worst.m, boundM], ['worstDrawingErrorL', worst.l, boundL]] as const) {
    c.aside(key, 'calibration of the marking rule by the reference, not a model output; checked here to lie inside the bound');
    expect(f.expected[key] as number).toBeLessThanOrEqual(bound);
    expect(mine, `${f.id}: the extreme drawings the marking accepts stay inside the bound`).toBeLessThanOrEqual(bound);
  }
};

interface Case { name: string; change: Record<string, unknown> }
/** D08-F1 with the changes of one input case. JSON cannot hold NaN, so the fixtures write it as a string. */
function changed(change: Record<string, unknown>): { raw: Params; phiRad?: number } {
  const raw = structuredClone(preset()) as unknown as Record<string, unknown>;
  let phiRad: number | undefined;
  for (const [path, given] of Object.entries(change)) {
    const value = given === 'NaN' ? NaN : given;
    const mass = /^masses\[0\]\.(\w+)$/.exec(path), nested = /^(planes|bearings|correctionRadii)\.(\w+)$/.exec(path);
    if (mass) (raw.masses as Record<string, unknown>[])[0]![mass[1]!] = value;
    else if (nested) (raw[nested[1]!] as Record<string, unknown>)[nested[2]!] = value;
    else if (path === 'query.phiRad') phiRad = value as number;
    else if (['masses', 'speedRadPerS', 'phase'].includes(path)) raw[path] = value;
    else throw new Error(`unknown change ${path}`);
  }
  return { raw: raw as unknown as Params, ...(phiRad === undefined ? {} : { phiRad }) };
}
const refusals: Handler = (f, c) => {
  const cases = f.inputs.cases as Case[];
  expect(cases.map((k) => k.name).sort()).toEqual(Object.keys(f.expected).sort());
  for (const k of cases) {
    const { raw, phiRad } = changed(k.change);
    let r: Outcome<unknown>;
    if (phiRad === undefined) {
      r = solve(raw);
      const checked = model.validate(raw);
      expect(checked.ok, k.name).toBe(false);
      expect(codes({ diagnostics: checked.ok ? [] : checked.diagnostics })).toEqual(codes(r));
    } else r = model.query(runOf(raw), phiRad);
    expect(r.data, k.name).toBeUndefined();
    const [code, ...others] = codes(r);
    expect(others, k.name).toEqual([]);
    c.eq(k.name, { status: r.status, code });
  }
};

// ---------------------------------------------------------------------------------------------------- the drawing marking of SSOT 3.7

type Point = readonly [number, number];
const polar = (size: number, angle: number): Point => [size * Math.cos(angle), size * Math.sin(angle)];
const sizeOf = (v: Point) => Math.hypot(v[0], v[1]);
const angleOf = (v: Point) => Math.atan2(v[1], v[0]);
const plus = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
/** The four corners of what the marking accepts for one arrow or one reading: ±1° and ±1 % or ±0.5 u, whichever is larger. */
function corners(v: Point, scalePerUnit: number): Point[] {
  const size = sizeOf(v), length = Math.max(0.01 * size, 0.5 * scalePerUnit), angle = angleOf(v);
  return [-1, 1].flatMap((i) => [-1, 1].map((j) => polar(size + i * length, angle + j * DEG)));
}
/** Every head of the polygon whose arrows are each drawn at a corner of the marking limits. */
const drawings = (arrows: readonly Point[], scalePerUnit: number): Point[] =>
  arrows.reduce<Point[]>((heads, a) => { const c = corners(a, scalePerUnit); return heads.flatMap((h) => c.map((one) => plus(h, one))); }, [[0, 0]]);
const arrowsOf = (p: Params, weight: (m: ShaftMass) => number): Point[] => p.masses.map((m) => polar(weight(m), m.angleRad));

/** The largest error a drawing that passes the marking can reach in each correction (kg·m): couple polygon, then force polygon. */
function drawingCorners(p: Params, forceScale: number, coupleScale: number): { m: number; l: number } {
  const d = solved(p), gap = p.planes.mM - p.planes.lM;
  const exactM: Point = [num(d.correctionMX), num(d.correctionMY)], exactL: Point = [num(d.correctionLX), num(d.correctionLY)];
  const couple = arrowsOf(p, (m) => m.massKg * m.radiusM * (m.axialM - p.planes.lM));
  const readings = drawings(couple, coupleScale).flatMap((end) => corners([-end[0], -end[1]], coupleScale)).map((side): Point => [side[0] / gap, side[1] / gap]);
  const masses = drawings(arrowsOf(p, (m) => m.massKg * m.radiusM), forceScale);
  // Only the readings at the edge of the set matter for the worst case: the extreme ones in 36 directions.
  const edge = new Set<Point>();
  for (let k = 0; k < 36; k++) edge.add(readings.reduce((best, r) => (dot(r, k) > dot(best, k) ? r : best)));
  let worstL = 0;
  for (const own of edge) for (const drawn of corners(own, forceScale)) for (const end of masses) {
    const head = plus(end, drawn);
    for (const read of corners([-head[0], -head[1]], forceScale)) worstL = Math.max(worstL, sizeOf(minus(read, exactL)));
  }
  return { m: Math.max(...readings.map((r) => sizeOf(minus(r, exactM)))), l: worstL };
}
const dot = (v: Point, k: number) => v[0] * Math.cos((k * TURN) / 36) + v[1] * Math.sin((k * TURN) / 36);

// ---------------------------------------------------------------------------------------------------- the answer rule (D08-F40)

/** SSOT 3.6: the fixed part of the tolerance, in the unit printed beside the field. */
const ATOL = { mass: 0.0005, force: 0.05, couple: 0.05 };
const RTOL = 0.005;
const near = (answer: number, expected: unknown, kind: keyof typeof ATOL) => Math.abs(answer - num(expected)) <= ATOL[kind] + RTOL * Math.abs(num(expected));
const nearDeg = (answer: number, expected: unknown) => Math.abs(wrapped(answer * DEG - num(expected))) <= 0.5 * DEG;
/** Typed masses in kg and angles in degrees for both planes against the model's corrections. */
const massesAccepted = (d: RunData, l: number, lDeg: number, m: number, mDeg: number) =>
  near(l, d.correctionMassL, 'mass') && nearDeg(lDeg, d.correctionAngleL) && near(m, d.correctionMassM, 'mass') && nearDeg(mDeg, d.correctionAngleM);
const loadsAccepted = (d: RunData, a: number, b: number) => near(a, d.bearingForceA, 'force') && near(b, d.bearingForceB, 'force');
const caseOf = (id: string) => paramsOf(byId(id).inputs);
const shaftsOfF32 = () => byId('D08-F32').inputs.shafts as Record<'P' | 'Q' | 'R', object>;
/** D08-F39: the pair of masses with the i-th pair of planes. */
const pairOfF39 = (i: number) => paramsOf(byId('D08-F39').inputs, { planes: (byId('D08-F39').inputs.planePairs as Params['planes'][])[i]! });
const coupleAbout = (p: Params, referenceM: number) => solved({ ...p, referenceM }).couple;
/** The arrow sum with every arm taken positive: the slip of D08-P104. */
const armsAllPositive = (p: Params, referenceM: number) => model.sumCouple(
  p.masses.map((m): AxialArrow => ({ weight: m.massKg * m.radiusM, angle_rad: m.angleRad, axialM: referenceM + Math.abs(m.axialM - referenceM) })), referenceM).size;

/** Each marking check of D08-F40: whether the rule should accept what is typed, and whether it does. Typed values are those of SSOT 3.4, 3.5. */
function answerChecks(): Record<string, { should: boolean; does: () => boolean }> {
  const accept = (does: () => boolean) => ({ should: true, does }), reject = (does: () => boolean) => ({ should: false, does });
  const d = (id: string) => solved(caseOf(id));
  const states = () => (['P', 'Q', 'R'] as const).map((k) => solved(paramsOf(shaftsOfF32()[k])).balanceState);
  const classed = (...answer: RunData['balanceState'][]) => states().every((s, i) => s === answer[i]);
  const p103 = caseOf('D08-F34'), p104 = caseOf('D08-F35'), p005 = caseOf('D08-F28'), p007 = caseOf('D08-F30');
  const load105 = () => { const r = d('D08-F36'); return { a: num(r.bearingForceA), b: num(r.bearingForceB), total: at(caseOf('D08-F36'), 0).totalForce }; };
  const p107 = () => { const p = caseOf('D08-F38'), r = solved(p); return { r, moment: at(p, 0).residualCoupleVector! }; };
  const p108 = (i: number) => num(solved(pairOfF39(i)).correctionMassL);
  return {
    'P101: shaft A fully, B at rest only, C unbalanced (exact set)': accept(() => classed('fully-balanced', 'balanced-at-rest-only', 'unbalanced')),
    'P101: shaft C taken as balanced (equal masses opposite)': reject(() => classed('fully-balanced', 'balanced-at-rest-only', 'fully-balanced')),
    'P103: printed answers accepted (masses 3 s.f., angles 1 decimal)': accept(() => massesAccepted(solved(p103), 0.606, 215.5, 0.668, 27.2)),
    'P103: arms from the shaft end (mass in M)': reject(() => near(coupleAbout(p103, 0) / (p103.planes.mM - p103.planes.lM) / p103.correctionRadii.mM, solved(p103).correctionMassM, 'mass')),
    'P103: C_M left out of the force polygon (mass in L)': reject(() => near(solved(p103).unbalance / p103.correctionRadii.lM, solved(p103).correctionMassL, 'mass')),
    'P104: printed answers accepted': accept(() => massesAccepted(solved(p104), 0.812, 28.7, 0.886, 275.6)),
    'P104: every arm positive from M (mass in L)': reject(() => near(armsAllPositive(p104, p104.planes.mM) / (p104.planes.mM - p104.planes.lM) / p104.correctionRadii.lM, solved(p104).correctionMassL, 'mass')),
    'P105: printed loads accepted': accept(() => loadsAccepted(d('D08-F36'), 1640, 1840)),
    'P105: bearings swapped': reject(() => loadsAccepted(d('D08-F36'), load105().b, load105().a)),
    'P105: total split equally (bearing A)': reject(() => near(load105().total / 2, load105().a, 'force')),
    'P106: printed load accepted': accept(() => loadsAccepted(d('D08-F37'), 947, 947)),
    'P106: speed left in rev/min': reject(() => near(num(d('D08-F37').bearingForceA) * (1800 / caseOf('D08-F37').speedRadPerS) ** 2, d('D08-F37').bearingForceA, 'force')),
    'P106: couple arm taken as the bearing span': reject(() => near((num(d('D08-F37').bearingForceA) * 600) / 400, d('D08-F37').bearingForceA, 'force')),
    'P107: printed couple and loads accepted': accept(() => near(452, p107().moment, 'couple') && near(646, p107().r.residualBearingForceA, 'force') && near(646, p107().r.residualBearingForceB, 'force')),
    'P107: nothing left (0 N m)': reject(() => near(0, p107().moment, 'couple')),
    'P108: printed mass at 100 mm gap accepted': accept(() => near(1.0, p108(1), 'mass')),
    'P108: mass unchanged as the planes close (0.167 kg)': reject(() => near(p108(0), p108(1), 'mass')),
    'P002, P006, P102: every drawing within the geometry marking is accepted': accept(() => {
      const two = ([['D08-F25'], ['D08-F29']] as const).every(([id]) => {
        const i = byId(id).inputs, p = caseOf(id), bounds = drawingBounds(p);
        const worst = drawingCorners(p, i.constructionForceKgMPerUnit as number, i.constructionCoupleKgM2PerUnit as number);
        return worst.m <= bounds.boundM && worst.l <= bounds.boundL;
      });
      const p = caseOf('D08-F33'), scale = byId('D08-F33').inputs.constructionCoupleKgM2PerUnit as number, r = solved(p);
      const ends = drawings(arrowsOf(p, (m) => m.massKg * m.radiusM * (m.axialM - p.referenceM!)), scale).flatMap((end) => corners(end, scale));
      return two && ends.every((end) => sizeOf(minus(end, [r.coupleX, r.coupleY])) <= drawingBounds(p).couple);
    }),
    'P102: third couple arrow turned 180 deg': reject(() => {
      const p = caseOf('D08-F33'), r = solved(p);
      const arrows = arrowsOf(p, (m) => m.massKg * m.radiusM * (m.axialM - p.referenceM!));
      const end = arrows.reduce<Point>((sum, a, i) => plus(sum, i === 2 ? [-a[0], -a[1]] : a), [0, 0]);
      return sizeOf(minus(end, [r.coupleX, r.coupleY])) <= drawingBounds(p).couple;
    }),
    'P005: printed answers and loads accepted': accept(() => massesAccepted(solved(p005), 0.74, 249.9, 0.451, 36.9) && loadsAccepted(solved(p005), 548, 334)),
    'P005: couple divided by 500 mm (mass in M)': reject(() => near(solved(p005).couple / 0.5 / p005.correctionRadii.mM, solved(p005).correctionMassM, 'mass')),
    'P005: couple divided by 500 mm (mass in L)': reject(() => {
      const r = solved(p005), k = (p005.planes.mM - p005.planes.lM) / 0.5;
      return near(Math.hypot(-r.unbalanceX - k * num(r.correctionMX), -r.unbalanceY - k * num(r.correctionMY)) / p005.correctionRadii.lM, r.correctionMassL, 'mass');
    }),
    'P005: M mass left out of the force sum (mass in L)': reject(() => near(solved(p005).unbalance / p005.correctionRadii.lM, solved(p005).correctionMassL, 'mass')),
    'P006: printed answers accepted': accept(() => massesAccepted(d('D08-F29'), 0.579, 273.4, 0.49, 96.1)),
    'P007: printed answers accepted': accept(() => massesAccepted(solved(p007), 1.23, 223.9, 0.533, 353.5)),
    'P007: L mass placed along the closing side (angle)': reject(() => nearDeg(num(solved(p007).coupleAngle) / DEG - 180, solved(p007).correctionAngleL)),
    'P007: z used as the arm (mass in L)': reject(() => near(coupleAbout(p007, 0) / (p007.planes.mM - p007.planes.lM) / p007.correctionRadii.lM, solved(p007).correctionMassL, 'mass')),
    'P008: printed load and masses accepted': accept(() => massesAccepted(d('D08-F31'), 0.289, 210, 0.289, 30) && loadsAccepted(d('D08-F31'), 456, 456)),
  };
}

// ---------------------------------------------------------------------------------------------------- one handler for each fixture

const handlers: Record<string, Handler> = {
  'D08-F0': outputs,
  'D08-F1': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    for (const key of Object.keys(f.expected)) {
      if (key === 'bearingForceAfterCorrection') {
        const after = preset({ trial: exactTrial(p) }), left = solved(after);
        let worst = Math.max(num(left.residualBearingForceA), num(left.residualBearingForceB));
        for (let i = 0; i <= 72; i++) { const q = at(after, (i * TURN) / 72); worst = Math.max(worst, num(q.residualBearingForceA), num(q.residualBearingForceB)); }
        c.eq(key, worst);
      } else c.eq(key, d[key as keyof RunData]);
    }
  },
  'D08-F2': (f, c) => {
    (f.inputs.referencesM as number[]).forEach((referenceM, n) => {
      const d = solved(paramsOf(f.inputs, { referenceM }));
      expect(d.referenceZ).toBe(referenceM);
      for (const key of ['couple', 'correctionL', 'correctionM'] as const) c.eq(`reference${n}.${key}`, d[key]);
    });
  },
  'D08-F3': (f, c) => {
    const s = f.inputs.shiftM as number, p = paramsOf(f.inputs);
    const d = solved({
      ...p, masses: p.masses.map((m) => ({ ...m, axialM: m.axialM + s })), planes: { lM: p.planes.lM + s, mM: p.planes.mM + s },
      bearings: { aM: p.bearings.aM + s, bM: p.bearings.bM + s },
    });
    for (const key of ['correctionMassL', 'correctionMassM', 'bearingForceA', 'bearingForceB'] as const) c.eq(key, d[key]);
  },
  'D08-F4': (f, c) => {
    const [slow, fast] = (f.inputs.speedsRadPerS as number[]).map((speedRadPerS) => solved(paramsOf(f.inputs, { speedRadPerS })));
    c.eq('bearingForceA450', slow!.bearingForceA); c.eq('bearingForceB450', slow!.bearingForceB);
    c.eq('bearingForceA1800', fast!.bearingForceA); c.eq('bearingForceB1800', fast!.bearingForceB);
    c.eq('ratio1800To900', num(fast!.bearingForceA) / num(solved(preset()).bearingForceA));
  },
  'D08-F5': outputs,
  'D08-F6': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    for (const key of ['residualUnbalance', 'residualForceBalanced', 'residualCouple', 'residualCoupleAngle', 'residualCoupleBalanced', 'coupleMoment', 'residualBearingForceA', 'residualBearingForceB'] as const) c.eq(key, d[key]);
    // The trial mass of activity A002 is D07's one-plane rule applied in plane L.
    const one = model.onePlaneBalance(preset())!;
    expect(Math.abs(one.massKg - p.trial!.l!.massKg)).toBeLessThanOrEqual(1e-12);
    expect(Math.abs(wrapped(one.angleRad - p.trial!.l!.angleRad))).toBeLessThanOrEqual(1e-9);
    // The couple left, read from the residual itself.
    expect(Math.abs(at(p, 0).residualCoupleVector! - (f.expected.coupleMoment as number))).toBeLessThanOrEqual(1e-5);
  },
  'D08-F7': (f, c) => {
    const i = f.inputs as unknown as { trialMasses: { lKg: number; mKg: number }; trialAngleSetsRad: Record<string, [number, number]> };
    expect(Object.keys(i.trialAngleSetsRad)).toEqual(['at208_44', 'at0_0', 'exact']);
    const fitted = ([l, m]: [number, number]) => solved(paramsOf(f.inputs, { trial: { l: { massKg: i.trialMasses.lKg, angleRad: l }, m: { massKg: i.trialMasses.mKg, angleRad: m } } }));
    for (const name of ['at208_44', 'at0_0'] as const) {
      const d = fitted(i.trialAngleSetsRad[name]!);
      c.eq(`${name}.residualBearingForceA`, d.residualBearingForceA); c.eq(`${name}.residualBearingForceB`, d.residualBearingForceB);
    }
    for (const deg of [43, 44]) c.eq(`couplePlaneM${deg}.residualCouple`, solved(paramsOf(f.inputs, { trial: { m: { massKg: i.trialMasses.mKg, angleRad: deg * DEG } } })).residualCouple);
    const d = fitted(i.trialAngleSetsRad.exact!);
    c.eq('exact.residualForceBalanced', d.residualForceBalanced); c.eq('exact.residualCoupleBalanced', d.residualCoupleBalanced);
  },
  'D08-F8': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    const fs = f.inputs.forceScaleKgMPerUnit as number, cs = f.inputs.coupleScaleKgM2PerUnit as number;
    [0, 1, 2].forEach((n) => {
      c.eq(`coupleArrow${n + 1}Units`, Math.abs(d.massRadiusArm[n]!) / cs);
      c.eq(`forceArrow${n + 1}Units`, d.massRadius[n]! / fs);
    });
    c.eq('closingCoupleUnits', (num(d.correctionM) * (p.planes.mM - p.planes.lM)) / cs);
    c.eq('forceArrowMUnits', num(d.correctionM) / fs);
    c.eq('closingForceUnits', num(d.correctionL) / fs);
  },
  'D08-F9': (f, c) => {
    const i = f.inputs as unknown as {
      trialMasses: { lKg: number; mKg: number }; mOnlyAnglesDeg: number[]; lAnglesDegWithMAt44: number[];
      coupleClosedBelowKgM2: number; forceClosedBelowKgM: number;
    };
    expect([i.mOnlyAnglesDeg.length, i.lAnglesDegWithMAt44.length]).toEqual([8, 6]);
    const m = (deg: number) => ({ massKg: i.trialMasses.mKg, angleRad: deg * DEG });
    for (const deg of i.mOnlyAnglesDeg) c.eq(`m${deg}.coupleClosed`, num(solved(paramsOf(f.inputs, { trial: { m: m(deg) } })).residualCouple) < i.coupleClosedBelowKgM2);
    for (const deg of i.lAnglesDegWithMAt44) {
      const d = solved(paramsOf(f.inputs, { trial: { l: { massKg: i.trialMasses.lKg, angleRad: deg * DEG }, m: m(44) } }));
      c.eq(`l${deg}.forceClosed`, num(d.residualUnbalance) < i.forceClosedBelowKgM);
    }
  },
  'D08-F10': outputs,
  'D08-F11': (f, c) => {
    const i = f.inputs as unknown as { planesCentreM: number; planeGapsM: number[] };
    expect(i.planeGapsM).toHaveLength(5);
    i.planeGapsM.forEach((gap, n) => {
      const r = solve(paramsOf(f.inputs, { planes: { lM: i.planesCentreM - gap / 2, mM: i.planesCentreM + gap / 2 } }));
      expect(r.status).toBe('valid');
      const d = (r as { data: RunData }).data;
      c.eq(`gap${n}.correctionMassL`, d.correctionMassL, codes(r)); c.eq(`gap${n}.correctionMassM`, d.correctionMassM, codes(r));
    });
  },
  'D08-F12': outputs,
  'D08-F13': outputs,
  'D08-F14': outputs,
  'D08-F15': outputs,
  'D08-F16': (f, c) => {
    const p = paramsOf(f.inputs), first = solved(p), orders = f.inputs.massOrders as number[][];
    expect(orders).toHaveLength(6);
    let largest = 0;
    for (const order of orders) {
      const d = solved({ ...p, masses: order.map((i) => p.masses[i]!) });
      largest = Math.max(largest,
        Math.hypot(num(d.correctionLX) - num(first.correctionLX), num(d.correctionLY) - num(first.correctionLY)),
        Math.hypot(num(d.correctionMX) - num(first.correctionMX), num(d.correctionMY) - num(first.correctionMY)));
    }
    const last = solved({ ...p, masses: orders[5]!.map((i) => p.masses[i]!) });
    c.eq('correctionMassL', last.correctionMassL); c.eq('correctionMassM', last.correctionMassM);
    c.eq('largestChangeOfCorrectionsKgM', largest);
  },
  'D08-F17': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    for (const key of ['bearingForceA', 'bearingForceB', 'coupleMoment'] as const) c.eq(key, d[key]);
    // At rest there is no force to point anywhere, and an export at any angle gives zeros.
    expect(d.bearingForceAAngle).toMatchObject({ status: 'underdetermined' });
    const q = at(p, 1);
    expect([q.bearingForceA, q.bearingForceB, q.totalForce, q.coupleVector]).toEqual([0, 0, 0, 0]);
    expect(q.bearingForceAAngle).toMatchObject({ valueSI: null });
  },
  'D08-F18': outputs,
  'D08-F19': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p), m = p.masses[0]!, mr = m.massKg * m.radiusM;
    // A lever share is the part of the mass's own arrow that the plane's correction opposes: C = −share × p.
    const share = (x: unknown, y: unknown) => -(num(x) * Math.cos(m.angleRad) + num(y) * Math.sin(m.angleRad)) / mr;
    c.eq('shareL', share(d.correctionLX, d.correctionLY));
    c.eq('shareM', share(d.correctionMX, d.correctionMY));
    for (const key of ['correctionMassL', 'correctionAngleL', 'correctionMassM', 'correctionAngleM'] as const) c.eq(key, d[key]);
  },
  'D08-F20': refusals,
  'D08-F21': refusals,
  'D08-F22': refusals,
  'D08-F23': refusals,
  'D08-F24': outputs,
  'D08-F25': graphical,
  'D08-F26': outputs,
  'D08-F27': outputs,
  'D08-F28': outputs,
  'D08-F29': graphical,
  'D08-F30': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    let largest = 0;
    for (const referenceM of f.inputs.referencesM as number[]) {
      const e = solved({ ...p, referenceM });
      largest = Math.max(largest,
        Math.hypot(num(e.correctionLX) - num(d.correctionLX), num(e.correctionLY) - num(d.correctionLY)),
        Math.hypot(num(e.correctionMX) - num(d.correctionMX), num(e.correctionMY) - num(d.correctionMY)));
    }
    for (const key of Object.keys(f.expected)) c.eq(key, key === 'largestChangeBetweenReferencesKgM' ? largest : d[key as keyof RunData]);
  },
  'D08-F31': outputs,
  'D08-F32': (f, c) => {
    const shafts = f.inputs.shafts as Record<string, object>;
    expect(Object.keys(shafts)).toEqual(['P', 'Q', 'R']);
    const d = Object.fromEntries(Object.entries(shafts).map(([name, inputs]) => [name, solved(paramsOf(inputs))]));
    for (const key of Object.keys(f.expected)) {
      const [name, output] = key.split('.') as [string, keyof RunData];
      c.eq(key, d[name]![output]);
    }
  },
  'D08-F33': (f, c) => {
    const p = paramsOf(f.inputs), { d, couple: bound } = drawingBounds(p), scale = f.inputs.constructionCoupleKgM2PerUnit as number;
    for (const key of ['unbalance', 'forceBalanced', 'couple', 'coupleAngle', 'balanceState'] as const) c.eq(key, d[key]);
    c.eq('coupleReadingBound', bound);
    c.aside('worstCoupleReading', 'calibration of the marking rule by the reference, not a model output; checked here to lie inside the bound');
    expect(f.expected.worstCoupleReading as number).toBeLessThanOrEqual(bound);
    const ends = drawings(arrowsOf(p, (m) => m.massKg * m.radiusM * (m.axialM - p.referenceM!)), scale).flatMap((end) => corners(end, scale));
    expect(Math.max(...ends.map((end) => sizeOf(minus(end, [d.coupleX, d.coupleY]))))).toBeLessThanOrEqual(bound);
  },
  'D08-F34': outputs,
  'D08-F35': outputs,
  'D08-F36': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    c.eq('bearingForceA', d.bearingForceA); c.eq('bearingForceB', d.bearingForceB);
    const after = solved({ ...p, trial: exactTrial(p) }), none = 1e-9 * p.speedRadPerS ** 2 * d.sumMassRadius;
    expect(num(after.residualBearingForceA)).toBeLessThanOrEqual(none);
    expect(num(after.residualBearingForceB)).toBeLessThanOrEqual(none);
    c.stated('bearingForcesAfterTwoPlaneBalancing', 'zero');
  },
  'D08-F37': (f, c) => {
    const d = solved(paramsOf(f.inputs));
    for (const key of ['bearingForceA', 'bearingForceB', 'coupleMoment'] as const) c.eq(key, d[key]);
    expect(Math.abs(wrapped(num(d.bearingForceAAngle) - num(d.bearingForceBAngle) - Math.PI))).toBeLessThanOrEqual(1e-9);
    c.stated('bearingForceDirections', 'opposite');
  },
  'D08-F38': (f, c) => {
    const p = paramsOf(f.inputs), d = solved(p);
    for (const key of ['residualForceBalanced', 'coupleMoment', 'residualBearingForceA', 'residualBearingForceB'] as const) c.eq(key, d[key]);
    expect(Math.abs(wrapped(num(d.residualBearingForceAAngle) - num(d.residualBearingForceBAngle) - Math.PI))).toBeLessThanOrEqual(1e-9);
    c.stated('bearingForceDirections', 'opposite');
    expect(Math.abs(at(p, 0).residualCoupleVector! - (f.expected.coupleMoment as number))).toBeLessThanOrEqual(1e-5);
    // The item's trial mass is the one-plane rule's, printed to four figures in SSOT 3.5; the fixture holds it in full.
    const one = model.onePlaneBalance({ ...p, trial: {} })!;
    expect(Math.abs(one.massKg - p.trial!.l!.massKg)).toBeLessThanOrEqual(1e-12);
    expect(Math.abs(wrapped(one.angleRad - p.trial!.l!.angleRad))).toBeLessThanOrEqual(1e-9);
  },
  'D08-F39': (f, c) => {
    expect(f.inputs.planePairs).toHaveLength(3);
    const masses = [0, 1, 2].map((i) => solved(pairOfF39(i)));
    masses.forEach((d, i) => { c.eq(`pair${i}.correctionMassL`, d.correctionMassL); c.eq(`pair${i}.correctionMassM`, d.correctionMassM); });
    c.eq('ratioGap100ToGap600', num(masses[1]!.correctionMassL) / num(masses[0]!.correctionMassL));
  },
  'D08-F40': (f, c) => {
    expect(f.inputs.rtol).toBe(RTOL);
    const checks = answerChecks(), keys = Object.keys(f.expected).filter((k) => /^(c|practiceC)heck\d+$/.test(k)), used = new Set<string>();
    const behaving = { check: 0, practiceCheck: 0 }, total = { check: 0, practiceCheck: 0 };
    for (const key of keys) {
      const { case: text } = f.expected[key] as { case: string };
      expect(Object.keys(checks), `${key}: ${text}`).toContain(text);
      used.add(text);
      const { should, does } = checks[text]!, ok = does() === should, kind = key.startsWith('practice') ? 'practiceCheck' : 'check';
      total[kind]++; if (ok) behaving[kind]++;
      c.eq(key, { case: text, behavesAsIntended: ok });
    }
    expect(used.size).toBe(Object.keys(checks).length);
    c.eq('behavingAsIntended', `${behaving.check} of ${total.check}`);
    c.eq('practiceBehavingAsIntended', `${behaving.practiceCheck} of ${total.practiceCheck}`);
  },
  'D08-F41': (f, c) => {
    const p = paramsOf(f.inputs), phis = (f.inputs.query as { phiRad: number[] }).phiRad;
    expect(phis).toHaveLength(3);
    phis.forEach((phi, n) => {
      const q = at(p, phi);
      for (const key of ['bearingForceAX', 'bearingForceAY', 'bearingForceBX', 'bearingForceBY', 'totalForceX', 'totalForceY', 'coupleVectorX', 'coupleVectorY'] as const) c.eq(`phi${n}.${key}`, q[key]);
    });
  },
};

describe('D08 fixtures', () => {
  it('are the 42 cases D08-F0 to D08-F41, of this model and convention', () => {
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 42 }, (_, i) => `D08-F${i}`));
    expect(Object.keys(handlers).sort()).toEqual(fixtures.map((f) => f.id).sort());
    expect([file.modelId, file.modelVersion, file.conventionId]).toEqual([model.MODEL_ID, model.MODEL_VERSION, model.CONVENTION_ID]);
    expect(model.validate(model.PRESET).ok).toBe(true);
    // The model's preset is the fixtures' preset.
    expect(solved(model.PRESET).unbalance).toBeCloseTo(solved(F1).unbalance, 15);
    expect(solved(model.PRESET).couple).toBeCloseTo(solved(F1).couple, 15);
  });
  it.each(fixtures.map((f) => [f.id, f] as const))('%s', (id, f) => {
    const c = ledger(f);
    handlers[id]!(f, c);
    c.done();
    handled.push(id);
  }, 60_000);
  afterAll(() => {
    // Nothing is skipped in silence: every fixture ran and every expected key was compared, or set aside with its reason.
    expect(handled).toHaveLength(42);
    const expectedKeys = fixtures.reduce((n, f) => n + Object.keys(f.expected).length, 0);
    expect(compared.length + setAside.size).toBe(expectedKeys);
    expect(expectedKeys).toBe(397);
    expect([...setAside.keys()]).toEqual(['D08-F25 worstDrawingErrorM', 'D08-F25 worstDrawingErrorL', 'D08-F29 worstDrawingErrorM', 'D08-F29 worstDrawingErrorL', 'D08-F33 worstCoupleReading']);
    expect(compared.length).toBe(392);
  });
});

// ---------------------------------------------------------------------------------------------------- the property tests of SSOT 5.2

/** A small fixed-seed generator, so that the same cases are tried on every run. */
function cases(n: number): Params[] {
  let state = 20261224;
  const next = (low: number, high: number) => { state = (state * 48271) % 2147483647; return low + (high - low) * (state / 2147483647); };
  return Array.from({ length: n }, () => {
    const lM = next(-1, 0), aM = next(-1.2, -0.2);
    return {
      masses: Array.from({ length: 1 + Math.floor(next(0, 5.999)) }, () => ({ massKg: next(0.1, 3), radiusM: next(0.02, 0.3), angleRad: next(0, TURN), axialM: next(-1.5, 1.5) })),
      planes: { lM, mM: lM + next(0.2, 1) }, correctionRadii: { lM: next(0.1, 1), mM: next(0.1, 1) },
      bearings: { aM, bM: aM + next(0.3, 2) }, speedRadPerS: next(1, 300),
    };
  });
}
const vec = (x: unknown, y: unknown): Point => [num(x), num(y)];
const closeTo = (a: Point, b: Point, within: number, what: string) => expect(sizeOf(minus(a, b)), what).toBeLessThanOrEqual(within);

describe('D08 properties', () => {
  const many = cases(60);
  it('keeps the corrections for every reference plane and order, and moves U_z by −U Δz', () => {
    for (const p of many) {
      const d = solved(p), scale = 1e-12 * (d.coupleScale + d.sumMassRadius * 6);
      for (const referenceM of [-3, p.planes.mM, 1.7]) {
        const e = solved({ ...p, referenceM }), dz = referenceM - p.planes.lM;
        closeTo(vec(e.correctionLX, e.correctionLY), vec(d.correctionLX, d.correctionLY), 0, 'C_L');
        closeTo(vec(e.correctionMX, e.correctionMY), vec(d.correctionMX, d.correctionMY), 0, 'C_M');
        closeTo([e.coupleX, e.coupleY], [d.coupleX - d.unbalanceX * dz, d.coupleY - d.unbalanceY * dz], scale, 'U_z');
        // SSOT 2.4 (5), moments about the reference plane, gives the same C_M as the taught route about L.
        const gap = p.planes.mM - p.planes.lM, lever = p.planes.lM - referenceM;
        closeTo(vec(d.correctionMX, d.correctionMY), [(-e.coupleX + e.unbalanceX * lever) / gap, (-e.coupleY + e.unbalanceY * lever) / gap], scale / gap, 'C_M (5)');
      }
      const reversed = solved({ ...p, masses: [...p.masses].reverse() });
      closeTo(vec(reversed.correctionLX, reversed.correctionLY), vec(d.correctionLX, d.correctionLY), 1e-12 * num(d.correctionScale), 'order');
    }
  });
  it('is unchanged when every position is shifted by the same amount', () => {
    for (const p of many) {
      const s = 0.4, d = solved(p);
      const e = solved({
        ...p, masses: p.masses.map((m) => ({ ...m, axialM: m.axialM + s })), planes: { lM: p.planes.lM + s, mM: p.planes.mM + s },
        bearings: { aM: p.bearings.aM + s, bM: p.bearings.bM + s },
      });
      closeTo(vec(e.correctionLX, e.correctionLY), vec(d.correctionLX, d.correctionLY), 1e-11 * num(d.correctionScale), 'C_L');
      closeTo([e.coupleX, e.coupleY], [d.coupleX, d.coupleY], 1e-11 * d.coupleScale, 'U_z');
      closeTo(vec(e.bearingForceAX, e.bearingForceAY), vec(d.bearingForceAX, d.bearingForceAY), 1e-9 * (1 + num(d.bearingForceA) + num(d.bearingForceB)), 'F_A');
    }
  });
  it('gives bearing forces that grow with ω² and add up to D07\'s total force ω² U', () => {
    for (const p of many) {
      const d = solved(p), twice = solved({ ...p, speedRadPerS: 2 * p.speedRadPerS }), within = 1e-9 * (1 + num(d.bearingForceA) + num(d.bearingForceB));
      expect(Math.abs(num(twice.bearingForceA) - 4 * num(d.bearingForceA))).toBeLessThanOrEqual(4 * within);
      const w2 = p.speedRadPerS ** 2;
      closeTo(plus(vec(d.bearingForceAX, d.bearingForceAY), vec(d.bearingForceBX, d.bearingForceBY)), [w2 * d.unbalanceX, w2 * d.unbalanceY], within, 'F_A + F_B');
      const one = d07Solve(d07Snapshot({
        ...D07_PRESET, speedRadPerS: p.speedRadPerS,
        masses: p.masses.map(({ massKg, radiusM, angleRad }) => ({ massKg, radiusM, angleRad })),
      }));
      expect(one.status).toBe('valid');
      expect(Math.abs((one as { data: { rotatingForce: number } }).data.rotatingForce - w2 * d.unbalance)).toBeLessThanOrEqual(within);
    }
  });
  it('closes both polygons and frees both bearings at every angle after the exact corrections', () => {
    for (const p of many) {
      const fitted = { ...p, trial: exactTrial(p) }, d = solved(fitted), w2 = p.speedRadPerS ** 2, none = 1e-10 * w2 * (d.sumMassRadius + num(d.correctionScale)) * 10;
      expect([d.residualForceBalanced, d.residualCoupleBalanced]).toEqual([true, true]);
      expect(d.residualUnbalanceAngle).toMatchObject({ status: 'underdetermined' });
      for (let i = 0; i <= 8; i++) {
        const q = at(fitted, (i * TURN) / 8);
        expect(num(q.residualBearingForceA)).toBeLessThanOrEqual(none);
        expect(num(q.residualBearingForceB)).toBeLessThanOrEqual(none);
        expect(q.residualCoupleVector).toBeLessThanOrEqual(none);
      }
    }
  });
  it('pushes the two bearings equally and oppositely when the shaft is balanced at rest only', () => {
    for (const angleRad of [0, 0.7, 2.5, 4.9]) {
      const p = preset({ masses: [{ massKg: 0.7, radiusM: 0.13, angleRad, axialM: 0.15 }, { massKg: 0.7, radiusM: 0.13, angleRad: (angleRad + Math.PI) % TURN, axialM: 0.65 }] });
      const d = solved(p), span = p.bearings.bM - p.bearings.aM;
      expect(d.balanceState).toBe('balanced-at-rest-only');
      closeTo(vec(d.bearingForceAX, d.bearingForceAY), [-num(d.bearingForceBX), -num(d.bearingForceBY)], 1e-9 * num(d.bearingForceA), 'F_A = −F_B');
      expect(num(d.bearingForceA)).toBeCloseTo(d.coupleMoment / span, 8);
    }
  });
  it('returns at 2π exactly the values at 0, with the reference mark turned counter-clockwise in between', () => {
    const p = preset({ trial: { l: { massKg: 0.3, angleRad: 1 }, m: { massKg: 0.2, angleRad: 5 } } });
    expect(at(p, TURN)).toEqual(at(p, 0));
    const q = at(p, Math.PI / 2);
    expect(q.massPositions[0]!.xM).toBeCloseTo(0, 15);
    expect(q.massPositions[0]!.yM).toBeCloseTo(0.1, 15);
    expect(q.massPositions[0]!.zM).toBe(0.2);
    expect(q.trialMassPositions!.l!.zM).toBe(p.planes.lM);
    expect(q.trialMassPositions!.m!.yM).toBeCloseTo(0.125 * Math.sin(5 + Math.PI / 2), 15);
    const d = solved(p);
    expect(wrapped(num(q.bearingForceAAngle) - num(d.bearingForceAAngle) - Math.PI / 2)).toBeCloseTo(0, 12);
    expect(q.bearingForceA).toBe(d.bearingForceA);
  });
  it('turns the couple vector a quarter turn ahead of U_z, as the moment of the pulls about the reference plane shows', () => {
    for (const p of many.slice(0, 20)) {
      const d = solved(p), w2 = p.speedRadPerS ** 2, within = 1e-9 * w2 * d.coupleScale;
      for (const phi of [0, 1.1, 4]) {
        const q = at(p, phi);
        // r × F for a pull F = ω² m r (cos, sin) at the height z − z_ref: (−(z − z_ref) F_y, (z − z_ref) F_x).
        const moment = q.massPositions.reduce<Point>((sum, at3, i) => {
          const m = p.masses[i]!.massKg, arm = at3.zM - d.referenceZ;
          return plus(sum, [-arm * w2 * m * at3.yM, arm * w2 * m * at3.xM]);
        }, [0, 0]);
        closeTo([q.coupleVectorX, q.coupleVectorY], moment, within, 'moment');
        if (!d.coupleBalanced) expect(wrapped(num(q.coupleVectorAngle) - num(d.coupleAngle) - phi - Math.PI / 2)).toBeCloseTo(0, 9);
      }
    }
  });
  it('sums any number of arm-weighted arrows with signed arms, and judges the sum against the caller\'s scale', () => {
    const cranks = Array.from({ length: 12 }, (_, i): AxialArrow => ({ weight: 1, angle_rad: ((i % 4) * TURN) / 4, axialM: 0.1 * i }));
    const about0 = model.sumCouple(cranks, 0), about1 = model.sumCouple(cranks, 1);
    expect(about0.size).toBeCloseTo(about1.size, 12); // the arrows of this set cancel, so the plane does not matter
    expect(about0.totalWeight).toBeCloseTo(6.6, 12);
    const behind = model.sumCouple([{ weight: 2, angle_rad: 0, axialM: -0.5 }], 0);
    expect([behind.x, behind.size, behind.totalWeight, behind.balanced]).toEqual([-1, 1, 1, false]);
    expect(behind.angle_rad).toBeCloseTo(Math.PI, 15);
    const none = model.sumCouple([{ weight: 2, angle_rad: 1, axialM: 0.5 }], 0.5, 3);
    expect([none.size, none.totalWeight, none.balanced, none.angle_rad]).toEqual([0, 3, true, null]);
  });
});

// ---------------------------------------------------------------------------------------------------- rules no fixture covers

const fault = (raw: unknown) => {
  const r = model.validate(raw);
  expect(r.ok, JSON.stringify(raw)).toBe(false);
  return (r as { diagnostics: { code: string; message: string; fields: string[] }[] }).diagnostics;
};
const oneFault = (raw: unknown, code: string, field?: string) => {
  const list = fault(raw);
  expect(list.map((d) => d.code)).toEqual([code]);
  if (field) expect(list[0]!.fields).toContain(field);
  return list[0]!.message;
};
const withMass = (patch: Record<string, unknown>) => ({ ...preset(), masses: [{ ...F1.masses[0]!, ...patch }] });

describe('input rules', () => {
  it('refuses a missing, non-finite or unknown value by name', () => {
    for (const key of ['masses', 'planes', 'correctionRadii', 'bearings', 'speedRadPerS']) {
      const raw: Record<string, unknown> = { ...preset() };
      delete raw[key];
      oneFault(raw, 'd08.not-valid', key);
    }
    for (const bad of [null, 3, 'x', []]) oneFault(bad, 'd08.not-valid');
    for (const key of ['massKg', 'radiusM', 'angleRad', 'axialM']) for (const value of [undefined, NaN, Infinity, '1', null]) oneFault(withMass({ [key]: value }), 'd08.not-valid', `masses.0.${key}`);
    oneFault(withMass({ colour: 1 }), 'd08.not-valid', 'masses.0.colour');
    oneFault({ ...preset(), planes: { lM: 0, mM: 1, n: 2 } }, 'd08.not-valid', 'planes.n');
    oneFault({ ...preset(), bearings: { aM: 0 } }, 'd08.not-valid', 'bearings.bM');
    oneFault({ ...preset(), correctionRadii: { lM: 0.1 } }, 'd08.not-valid', 'correctionRadii.mM');
    oneFault({ ...preset(), referenceM: undefined }, 'd08.not-valid', 'referenceM');
    oneFault({ ...preset(), trial: null }, 'd08.not-valid', 'trial');
    oneFault({ ...preset(), trial: { n: { massKg: 1, angleRad: 0 } } }, 'd08.not-valid', 'trial.n');
    oneFault({ ...preset(), trial: { l: undefined } }, 'd08.not-valid', 'trial.l');
    oneFault({ ...preset(), trial: { m: { massKg: 1, angleRad: 0, radiusM: 0.1 } } }, 'd08.not-valid', 'trial.m.radiusM');
    const sparse: unknown[] = [F1.masses[0]]; sparse[2] = F1.masses[1];
    expect(fault({ ...preset(), masses: sparse }).map((d) => d.code)).toEqual(['d08.not-valid']);
  });
  it('refuses trial masses, reference planes, radii and positions outside their ranges, each with its sentence', () => {
    expect(oneFault({ ...preset(), trial: { l: { massKg: 0, angleRad: 0 } } }, 'd08.mass-not-positive', 'trial.l.massKg')).toBe('A mass must be more than zero.');
    expect(oneFault({ ...preset(), trial: { m: { massKg: 100.1, angleRad: 0 } } }, 'd08.out-of-range', 'trial.m.massKg')).toBe('Choose a mass from 0 to 100 kg.');
    expect(oneFault({ ...preset(), trial: { m: { massKg: 1, angleRad: -0.1 } } }, 'd08.out-of-range', 'trial.m.angleRad')).toBe('Give the angle from 0° up to, but not including, 360°.');
    expect(oneFault({ ...preset(), referenceM: -3.1 }, 'd08.out-of-range', 'referenceM')).toBe('Choose a reference plane position from −3 to 3 m.');
    expect(oneFault({ ...preset(), planes: { lM: -3.001, mM: 0 } }, 'd08.out-of-range', 'planes.lM')).toBe('Choose a position along the shaft from −3 to 3 m.');
    expect(oneFault({ ...preset(), bearings: { aM: 0, bM: 3.001 } }, 'd08.out-of-range', 'bearings.bM')).toContain('position along the shaft');
    for (const mM of [-0.1, 2.001]) expect(oneFault({ ...preset(), correctionRadii: { lM: 0.1, mM } }, 'd08.out-of-range', 'correctionRadii.mM')).toBe('Choose a balance radius from 0 to 2 m.');
    expect(oneFault(withMass({ massKg: 101 }), 'd08.out-of-range', 'masses.0.massKg')).toBe('Choose a mass from 0 to 100 kg.');
  });
  it('reports several faults together and accepts the ends of every range', () => {
    expect(fault({ ...preset(), planes: { lM: 1, mM: 0 }, speedRadPerS: -1, masses: [] }).map((d) => d.code).sort()).toEqual(['d08.mass-count', 'd08.plane-order', 'd08.speed-negative']);
    const edge: Params = {
      masses: Array.from({ length: 6 }, () => ({ massKg: 100, radiusM: 2, angleRad: 0, axialM: -3 })),
      planes: { lM: -3, mM: 3 }, correctionRadii: { lM: 2, mM: 2 }, bearings: { aM: -3, bM: 3 }, speedRadPerS: 1000, referenceM: 3,
      trial: { l: { massKg: 100, angleRad: 0 } },
    };
    expect(model.validate(edge)).toEqual({ ok: true, value: edge });
    expect(solve(withMass({ radiusM: 0 }) as Params).status).toBe('valid');
  });
  it('returns a fresh copy and fills nothing in', () => {
    const raw = preset({ trial: {} }), checked = model.validate(raw);
    expect(checked).toEqual({ ok: true, value: raw });
    expect(checked.ok && checked.value.masses[0]).not.toBe(raw.masses[0]);
    const d = solved(raw);
    expect(d.residualUnbalance).toBeUndefined();
    expect(d.referenceZ).toBe(raw.planes.lM);
    expect(at(raw, 0).trialMassPositions).toBeUndefined();
  });
  it('accepts a run as the run adapter records it, with the one-plane model version and nothing else', async () => {
    const run = await twoPlaneBalanceRun.run(model.PRESET);
    expect(run.input.solverConfig).toEqual({ modelD07: '0.1.0' });
    expect(model.solve(run.input)).toEqual(run.result);
    expect(run.result.status).toBe('valid');
  });
  it('refuses a snapshot of another model, version or solver setting, and passes a refused run on to the query', () => {
    const good = model.snapshotOf(preset());
    for (const patch of [{ topicId: 'D07' }, { modelId: 'd07-one-plane-balance' }, { modelVersion: '0.2.0' }, { schemaVersion: 2 }, { conventionId: 'other' }, { solverConfig: {} }, { solverConfig: { modelD07: '0.2.0' } }, { solverConfig: { modelD07: '0.1.0', n: 1 } }, { solverConfig: { n: 1 } }]) {
      const r = model.solve({ ...good, ...patch });
      expect([r.status, codes(r)]).toEqual(['unsupported', ['d08.unsupported-snapshot']]);
    }
    const bad = runOf(preset({ speedRadPerS: -1 }));
    expect(model.query(bad, 0)).toMatchObject({ status: 'invalid-input' });
    expect(codes(model.query(runOf(preset()), NaN))).toEqual(['d08.not-valid']);
  });
  it('withholds what has no value, with the sentence of SSOT 2.6', () => {
    const coincide = solve(preset({ planes: { lM: 0.4, mM: 0.4 }, bearings: { aM: 0.3, bM: 0.3 } }));
    expect([coincide.status, codes(coincide)]).toEqual(['valid', ['d08.planes-coincide', 'd08.bearings-coincide']]);
    expect(coincide.diagnostics[0]!.message).toBe('Two balance masses in the same plane can only add a force there; they cannot make a couple. Move the planes apart.');
    expect(coincide.diagnostics[1]!.message).toBe('A shaft on one bearing cannot carry a couple. Put the bearings at different places.');
    const q = at(preset({ bearings: { aM: 0.3, bM: 0.3 } }), 1);
    expect(q.bearingForceAX).toMatchObject({ status: 'singular', valueSI: null });
    expect(q.totalForce).toBeGreaterThan(0);
    const d = (coincide as { data: RunData }).data;
    expect(d.correctionScale).toMatchObject({ status: 'singular' });
    const heavy = solve(preset({ planes: { lM: 0.3995, mM: 0.4005 } }));
    expect(codes(heavy)).toEqual(['d08.correction-too-heavy', 'd08.correction-too-heavy']);
    expect(heavy.diagnostics[0]!.message).toBe('The balance mass in plane L would have to be 315 kg, beyond the 100 kg limit of this model. Move the planes apart or use a larger radius.');
    // Barely above the limit: enough figures are printed to show it.
    expect(solve(paramsOf(byId('D08-F18').inputs)).diagnostics[0]!.message).toContain('100.003 kg');
    // A balance radius a hair above zero asks for more mass than a number can hold.
    const huge = solve(preset({ correctionRadii: { lM: 5e-324, mM: 0.1 } }));
    expect(huge.diagnostics[0]!.message).toContain('immeasurably large');
    expect(model.onePlaneBalance(preset({ correctionRadii: { lM: 1e-6, mM: 0.1 } }))).toBeNull();
    // A balanced shaft has nothing for one plane to do but a zero mass with no angle.
    expect(model.onePlaneBalance(paramsOf(byId('D08-F5').inputs))).toBeNull();
  });
  it('withholds the shares, rather than state a number that is not finite, when two places are almost the same', () => {
    const d = solved(preset({ planes: { lM: 0, mM: 5e-324 }, bearings: { aM: 0, bM: 5e-324 } }));
    expect(d.correctionL).toMatchObject({ status: 'singular' });
    expect(d.bearingForceA).toMatchObject({ status: 'singular' });
    const close = solved(preset({ planes: { lM: 0, mM: 1e-200 } }));
    expect(num(close.correctionL)).toBeGreaterThan(1e190);
    expect(close.correctionMassL).toMatchObject({ status: 'infeasible' });
  });
  it('gives results that the shared run record accepts: plain, finite JSON', async () => {
    const trial = { l: { massKg: 0.3, angleRad: 1 } };
    const tries = [preset({ trial }), preset({ planes: { lM: 0.4, mM: 0.4 }, trial }), preset({ bearings: { aM: 0.3, bM: 0.3 }, trial }),
      preset({ planes: { lM: 0, mM: 5e-324 }, bearings: { aM: 0, bM: 5e-324 } }), preset({ correctionRadii: { lM: 5e-324, mM: 0.1 } }), preset({ speedRadPerS: 0, trial })];
    for (const p of tries) {
      const run = await createRun(model.snapshotOf(p), (raw) => raw as Snapshot<Params>, model.solve);
      expect(run.result.status).toBe('valid');
      expect(model.query(run, 1).status).toBe('valid');
    }
  });
  it('calls an unbalanced shaft unbalanced even when its couple about the chosen plane is zero', () => {
    const d = solved(preset({ masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0, axialM: 0.1 }] }));
    expect([d.balanceState, d.coupleBalanced, d.forceBalanced]).toEqual(['unbalanced', true, false]);
    expect(d.coupleAngle).toMatchObject({ status: 'underdetermined', reason: 'there is no couple to point anywhere' });
    expect(d.massRadiusArm).toEqual([0]);
  });
  it('gives no direction to a bearing force that is zero in exact arithmetic', () => {
    // The one mass sits at bearing B, so bearing A feels nothing.
    const d = solved(preset({ masses: [{ massKg: 1, radiusM: 0.1, angleRad: 1, axialM: 0.8 }] }));
    expect(d.bearingForceAAngle).toMatchObject({ status: 'underdetermined' });
    expect(num(d.bearingForceB)).toBeCloseTo(0.1 * F1.speedRadPerS ** 2, 9);
  });
});
