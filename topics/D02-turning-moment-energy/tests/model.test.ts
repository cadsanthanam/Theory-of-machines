// D02 model against the topic's independent fixtures (draft/fixtures.json, written by the Python reference and read in place), the property
// tests of SSOT 5.2, the two-crossings-in-one-cell case (5.5-F7) and the input rules no fixture covers. Expected numbers never come from
// the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D02AreasRun, D02CurveRun, D02Params, D02Query, D02Run, HarmonicCurve, HarmonicTerm, PolylineCurve } from '../model';

type Tolerance = { rtol: number; atol: number; scale: number };
type Fixture = { id: string; inputs: unknown; status: string; codes?: string[]; expected?: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];

const TURN = 2 * Math.PI;
const deg = (d: number) => (d * Math.PI) / 180;
const codes = (list: { code: string }[]) => list.map((d) => d.code).sort();
const run = (p: D02Params): D02CurveRun => {
  const r = model.d02Run(p);
  expect(r.status, codes(r.diagnostics).join()).toBe('valid');
  return r.data as D02CurveRun;
};
const query = (r: D02Run, angle: number) => {
  const q = model.d02Query(r, angle);
  expect(q.status).toBe('valid');
  const d = q.data as D02Query;
  const value = (n: D02Query['torqueNm']) => (n.status === 'valid' ? n.valueSI : Number.NaN);
  return { torque: value(d.torqueNm), load: value(d.loadTorqueNm), energy: value(d.storedEnergyJ) };
};
const harmonic = (meanTorqueNm: number, harmonics: HarmonicTerm[] = [], cycleSpanRad = TURN): HarmonicCurve => ({ kind: 'harmonic', cycleSpanRad, meanTorqueNm, harmonics });
const sine = (order: number, sinNm: number): HarmonicTerm => ({ order, cosNm: 0, sinNm });
const cosine = (order: number, cosNm: number): HarmonicTerm => ({ order, cosNm, sinNm: 0 });
const PRESET = harmonic(1000, [sine(2, 400), cosine(4, -150)]);
const corners = (vertices: [number, number][], span = TURN): PolylineCurve => ({ kind: 'polyline', cycleSpanRad: span, vertices: vertices.map(([a, t]) => [deg(a), t] as const) });
const F3 = corners([[0, 0], [60, 900], [150, 400], [180, 0], [240, -300], [330, -100], [360, 0]]);

/** Compares a model value with a fixture leaf, list or group of leaves; counts nothing that is not compared. */
function match(got: unknown, want: unknown, diagnostics: string[], what: string): void {
  if (Array.isArray(want)) {
    expect(got, what).toHaveLength(want.length);
    want.forEach((w, i) => match((got as unknown[])[i], w, diagnostics, `${what}[${i}]`));
    return;
  }
  if (typeof want !== 'object' || want === null) { expect(got, what).toEqual(want); return; }
  const w = want as Record<string, unknown>;
  if ('status' in w) {
    // A failed quantity: its status, and the diagnostic the run carries with it.
    expect((got as { status: string }).status, what).toBe(w.status);
    if (typeof w.diagnostic === 'string') expect(diagnostics, what).toContain(w.diagnostic);
    return;
  }
  if ('value' in w) {
    const plain = typeof got === 'object' && got !== null && 'valueSI' in got ? (got as { valueSI: unknown }).valueSI : got;
    const tolerance = w.tolerance as Tolerance | undefined, value = w.value;
    if (!tolerance) { expect(plain, what).toEqual(value); return; }
    const allowed = tolerance.atol + tolerance.rtol * tolerance.scale;
    const values = [value].flat() as number[], gots = [plain].flat() as number[];
    expect(gots, what).toHaveLength(values.length);
    values.forEach((v, i) => {
      expect(typeof gots[i], what).toBe('number');
      expect(Math.abs(gots[i]! - v), `${what}: ${gots[i]} for ${v}`).toBeLessThanOrEqual(allowed);
    });
    return;
  }
  for (const [key, leaf] of Object.entries(w)) match((got as Record<string, unknown>)[key], leaf, diagnostics, `${what}.${key}`);
}

describe('every fixture of draft/fixtures.json', () => {
  it('is here: 45 fixtures with unique names', () => { expect(fixtures).toHaveLength(45); expect(new Set(fixtures.map((c) => c.id)).size).toBe(45); });

  for (const c of fixtures) it(c.id, () => {
    const outcome = model.d02Run(c.inputs as D02Params);
    expect(outcome.status).toBe(c.status);
    if (c.status === 'invalid-input') {
      expect(codes(outcome.diagnostics)).toEqual([...c.codes!].sort());
      if (c.expected) match(outcome.data, c.expected, [], c.id);
      return;
    }
    const data = outcome.data as D02Run, diagnostics = outcome.diagnostics.map((d) => d.code);
    for (const [key, want] of Object.entries(c.expected!)) {
      let got: unknown = (data as unknown as Record<string, unknown>)[key];
      if (key === 'diagnostics') got = diagnostics;
      if (key === 'energyMaxAngleRad' || key === 'energyMinAngleRad') got = ((data as D02CurveRun)[key === 'energyMaxAngleRad' ? 'energyMax' : 'energyMin'] as { angleRad: number }).angleRad;
      match(got, want, diagnostics, `${c.id}.${key}`);
    }
  });
});

/** ∫(T − T_L) by Simpson's rule on queries, split at the breakpoints so that no corner or jump lies inside a piece. */
function simpson(r: D02CurveRun, to: number, cells = 200): number {
  const cuts = [...r.breakpointsRad.filter((b) => b < to), to];
  let sum = 0;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i]!, h = (cuts[i + 1]! - a) / cells;
    for (let j = 0; j <= cells; j++) {
      const q = query(r, a + Math.min(Math.max(j * h, 2e-9), cells * h - 2e-9));
      sum += ((q.torque - q.load) * h * (j === 0 || j === cells ? 1 : j % 2 ? 4 : 2)) / 3;
    }
  }
  return sum;
}
const swing = (r: D02CurveRun) => (r.fluctuationOfEnergyJ.status === 'valid' ? r.fluctuationOfEnergyJ.valueSI : Number.NaN);

describe('properties (SSOT 5.2)', () => {
  const valid = fixtures.filter((c) => c.status === 'valid' && (c.inputs as D02Params).curve.kind !== 'areas').map((c) => ({ id: c.id, r: run(c.inputs as D02Params) }));

  it('has ascending breakpoints from 0 to the cycle angle that hold every crossing, and crossings that alternate', () => {
    for (const { id, r } of valid) {
      expect(r.breakpointsRad[0], id).toBe(0);
      expect(r.breakpointsRad.at(-1), id).toBe(r.cycleSpanRad);
      r.breakpointsRad.forEach((b, i) => { if (i) expect(b, id).toBeGreaterThan(r.breakpointsRad[i - 1]!); });
      for (const c of r.crossingsRad) expect(r.breakpointsRad.some((b) => Math.abs(b - c) <= 1e-9), id).toBe(true);
      expect(r.crossingKinds.filter((k) => k === 'high').length, id).toBe(r.crossingKinds.length / 2);
      r.crossingKinds.forEach((kind, i) => expect(kind, id).not.toBe(r.crossingKinds[(i + 1) % r.crossingKinds.length]));
    }
  });

  it('has W = T_m Θ, E(0) = 0, E(Θ) = W − W_L and, when balanced, E_max ≥ 0 ≥ E_min', () => {
    for (const { id, r } of valid) {
      const scale = Math.max(Math.abs(r.workPerCycleJ), 1);
      expect(Math.abs(r.workPerCycleJ - r.meanTorqueNm * r.cycleSpanRad), id).toBeLessThanOrEqual(1e-9 * scale);
      expect(query(r, 0).energy, id).toBe(0);
      expect(Math.abs(query(r, r.cycleSpanRad).energy - r.netWorkPerCycleJ), id).toBeLessThanOrEqual(1e-9 * scale);
      if (r.energyMax.status !== 'valid' || r.energyMin.status !== 'valid') continue;
      expect(r.energyMax.valueJ, id).toBeGreaterThanOrEqual(0);
      expect(r.energyMin.valueJ, id).toBeLessThanOrEqual(0);
      // No sample of the stored energy lies outside the reported range.
      for (let i = 0; i <= 360; i++) {
        const e = query(r, (i / 360) * r.cycleSpanRad).energy;
        expect(e, id).toBeLessThanOrEqual(r.energyMax.valueJ + 1e-6);
        expect(e, id).toBeGreaterThanOrEqual(r.energyMin.valueJ - 1e-6);
      }
    }
  });

  it('gives the stored energy that the net torque integrates to', () => {
    for (const { id, r } of valid.filter(({ id }) => ['D02-F1', 'D02-F2', 'D02-F3', 'D02-F5', 'D02-F24', 'D02-F25', 'D02-F26', 'D02-F27'].includes(id))) {
      const to = 0.77 * r.cycleSpanRad, size = Math.max(Math.abs(r.workPerCycleJ), 100);
      expect(Math.abs(query(r, to).energy - simpson(r, to)), id).toBeLessThanOrEqual(2e-6 * size);
    }
  });

  it('adds equal parts: n times the work and the fluctuation of one', () => {
    for (const part of [PRESET, F3]) {
      const one = run({ curve: part }), three = run({ curve: { kind: 'sum', cycleSpanRad: TURN, parts: [0, 1, 2].map(() => ({ curve: part, delayRad: 0 })) } });
      expect(three.workPerCycleJ).toBeCloseTo(3 * one.workPerCycleJ, 6);
      expect(swing(three)).toBeCloseTo(3 * swing(one), 6);
    }
  });

  it('keeps the fluctuation under a constant added to both curves and a whole-period shift, and scales it with the torque', () => {
    const base = run({ curve: PRESET });
    const raised = run({ curve: harmonic(1500, PRESET.harmonics as HarmonicTerm[]), load: { kind: 'constant', torqueNm: 1500 } });
    expect(swing(raised)).toBeCloseTo(swing(base), 6);
    const doubled = run({ curve: harmonic(2000, [sine(2, 800), cosine(4, -300)]) });
    expect(swing(doubled)).toBeCloseTo(2 * swing(base), 6);
    expect(doubled.workPerCycleJ).toBeCloseTo(2 * base.workPerCycleJ, 6);
    const shifted = run({ curve: { kind: 'sum', cycleSpanRad: TURN, parts: [{ curve: PRESET, delayRad: -TURN }] } });
    expect(swing(shifted)).toBeCloseTo(swing(base), 6);
    expect(run({ curve: harmonic(1000, [sine(2, 400), cosine(4, -150), sine(7, 55)]) }).workPerCycleJ).toBeCloseTo(base.workPerCycleJ, 6);
  });

  it('gives a ledger the largest sum of a run of neighbouring areas', () => {
    for (const areas of [[320, -410, 280, -350, 490, -330], [5, 5, -10, 20, -20], [-7, 7]]) {
      const r = model.d02Run({ curve: { kind: 'areas', signedAreasMm2: areas, torqueScaleNmPerMm: 2, angleScaleRadPerMm: 0.5 } }).data as D02AreasRun;
      let largest = 0;
      for (let i = 0; i < areas.length; i++) for (let j = i, sum = 0; j < areas.length; j++) { sum += areas[j]!; largest = Math.max(largest, Math.abs(sum)); }
      expect(r.fluctuationMm2).toBe(largest);
    }
    const sized = model.d02Run({ curve: { kind: 'areas', signedAreasMm2: [100, -100], torqueScaleNmPerMm: 2, angleScaleRadPerMm: 0.5, meanTorqueNm: 50, cycleSpanRad: TURN } }).data as D02AreasRun;
    expect(sized.workPerCycleJ).toMatchObject({ status: 'valid', valueSI: 50 * TURN });
    expect(sized.coefficientOfFluctuationOfEnergy).toMatchObject({ status: 'valid', valueSI: 100 / (50 * TURN) });
  });
});

describe('crossings the samples could step over (SSOT 5.5-F7)', () => {
  // T − T_L = 200 (sin(θ + δ) − cos ε): two crossings, ε either side of θ = π/2 − δ. With δ half a cell and ε small, both lie inside one
  // 0.1° cell, and every sample there is below the line.
  // A dip shallower than 1e-12 of the largest torque is a touch (2.4.12); at ε = 1e-5 it is still well clear of that.
  for (const epsilon of [1e-4, 3e-5, 1e-5]) it(`finds both, ${2 * epsilon} rad apart`, () => {
    const delta = Math.PI / 3600, centre = Math.PI / 2 - delta;
    const curve = harmonic(1000, [{ order: 1, cosNm: 200 * Math.sin(delta), sinNm: 200 * Math.cos(delta) }]);
    const r = run({ curve, load: { kind: 'constant', torqueNm: 1000 + 200 * Math.cos(epsilon) } });
    expect(r.crossingsRad).toHaveLength(2);
    expect(Math.abs(r.crossingsRad[0]! - (centre - epsilon))).toBeLessThanOrEqual(1e-8);
    expect(Math.abs(r.crossingsRad[1]! - (centre + epsilon))).toBeLessThanOrEqual(1e-8);
    expect(r.crossingKinds).toEqual(['low', 'high']);
  });

  it('does not count a touch', () => {
    const delta = Math.PI / 3600;
    const curve = harmonic(1000, [{ order: 1, cosNm: 200 * Math.sin(delta), sinNm: 200 * Math.cos(delta) }]);
    expect(run({ curve, load: { kind: 'constant', torqueNm: 1200 } }).crossingsRad).toEqual([]);
  });
});

describe('the query', () => {
  const r = run({ curve: corners([[0, 0], [90, 100], [90, -100], [270, -100], [270, 100], [360, 0]]) });

  it('gives the value just after a jump and takes the cycle angle as given', () => {
    expect(query(r, deg(90)).torque).toBeCloseTo(-100, 9);
    expect(query(r, deg(270)).torque).toBeCloseTo(100, 9);
    expect(query(r, TURN).torque).toBeCloseTo(0, 9);
    expect(query(r, deg(450)).torque).toBeCloseTo(query(r, deg(90)).torque, 9);
    expect(query(r, deg(-45)).energy).toBeCloseTo(query(r, deg(315)).energy, 9);
    expect(r.crossingsRad).toHaveLength(2);
  });

  it('refuses a ledger and an angle that is not a number', () => {
    const ledger = model.d02Run({ curve: { kind: 'areas', signedAreasMm2: [1, -1], torqueScaleNmPerMm: 1, angleScaleRadPerMm: 1 } }).data as D02Run;
    expect(model.d02Query(ledger, 0).status).toBe('unsupported');
    expect(model.d02Query(r, Number.NaN).status).toBe('invalid-input');
  });

  it('works on a run that was copied as data', () => {
    const copy = JSON.parse(JSON.stringify(run({ curve: PRESET }))) as D02CurveRun;
    expect(query(copy, deg(45)).energy).toBeCloseTo(200, 6);
  });
});

describe('input rules no fixture covers', () => {
  const refused = (params: unknown) => {
    const r = model.d02Run(params as D02Params);
    expect(r.status).toBe('invalid-input');
    return codes(r.diagnostics);
  };
  const curve = (c: unknown) => refused({ curve: c });

  it('refuses what is missing, unknown or not a number', () => {
    expect(refused(null)).toEqual(['D02.not-finite']);
    expect(curve(undefined)).toEqual(['D02.kind-unknown']);
    expect(curve({ kind: 'spline' })).toEqual(['D02.kind-unknown']);
    expect(curve({ ...PRESET, meanTorqueNm: Number.NaN })).toEqual(['D02.not-finite']);
    expect(curve({ ...PRESET, phaseRad: 1 })).toEqual(['D02.unknown-field']);
    expect(refused({ curve: PRESET, load: { kind: 'fan' } })).toEqual(['D02.kind-unknown']);
    expect(refused({ curve: PRESET, load: { kind: 'curve', curve: { kind: 'engine' } } })).toEqual(['D02.kind-unknown']);
    expect(refused({ curve: { kind: 'areas', signedAreasMm2: [1, -1], torqueScaleNmPerMm: 1, angleScaleRadPerMm: 1 }, load: { kind: 'mean' } })).toEqual(['D02.unknown-field']);
  });

  it('refuses values beyond the limits', () => {
    expect(curve(harmonic(2e6))).toEqual(['D02.out-of-range']);
    expect(curve(harmonic(0, [sine(361, 1)]))).toEqual(['D02.out-of-range']);
    expect(curve(harmonic(0, Array.from({ length: 25 }, () => sine(1, 1))))).toEqual(['D02.out-of-range']);
    expect(curve(corners([[0, 0]]))).toEqual(['D02.too-few-vertices']);
    expect(curve(corners([[0, 0], [180, 1], [180, 2], [180, 3], [360, 0]]))).toEqual(['D02.out-of-range']);
    expect(curve({ kind: 'areas', signedAreasMm2: [], torqueScaleNmPerMm: 1, angleScaleRadPerMm: 0 })).toEqual(['D02.out-of-range']);
    expect(refused({ curve: PRESET, load: { kind: 'curve', curve: harmonic(1, [], 2 * TURN) } })).toEqual(['D02.load-span-differs']);
  });

  it('passes on the codes of the slider-crank model', () => {
    expect(curve({ kind: 'engine', engine: { crankRadiusM: 0.05, rodLengthM: 0.04, reciprocatingMassKg: 1, crankSpeedRadS: 1, strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 1 } } })).toEqual(['D01.rod-not-longer-than-crank']);
  });

  it('accepts the longest cycle and the highest order', () => {
    const r = run({ curve: harmonic(10, [sine(model.HARMONIC_ORDER_MAX, 5)], 100 * Math.PI) });
    expect(r.crossingsRad).toHaveLength(2 * model.HARMONIC_ORDER_MAX * 50);
  });
});
