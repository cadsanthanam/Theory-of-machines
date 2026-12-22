import { describe, it, expect } from 'vitest';
import reference from './reference-csl.json';
import { cslPose, cslRun, crankRadiusForRatio, validateCsl, type CslParams } from '../model';

// Fixture parameters from the draft SSOT section 5 (metres, rpm). F-C4 and F-C5 use exact ideal dimensions.
const rpm = (n: number) => (n / 60) * (2 * Math.PI);
const cases: Record<string, CslParams> = {
  'F-C1': { d: 0.3, r: 0.12, L: 0.2, rodLength: 0.3, omega: rpm(60) },
  'F-C2': { d: 0.2, r: 0.1, L: 0.18, rodLength: 0.27, omega: rpm(30) },
  'F-C3': { d: 0.25, r: 0.15, L: 0.2, rodLength: 0.3, omega: rpm(60) },
  'F-C4': { d: 0.25, r: 0.25 * Math.sin(Math.PI / 7), L: 0.16, rodLength: 0.24, omega: rpm(60) },
  'F-C5': { d: 0.24, r: 0.24 * Math.sin((3 * Math.PI) / 14), L: 0.15, rodLength: 0.25, omega: rpm(90) },
  'F-C0': { d: 0.2, r: 0, L: 0.18, rodLength: 0.27, omega: rpm(30) },
  'F-C8': { d: 0.2, r: 0.16, L: 0.18, rodLength: 0.198, omega: rpm(120) },
};
const deg = (rad: number) => (rad * 180) / Math.PI;
const near = (a: number, b: number, atol: number, rtol = 1e-8) => Math.abs(a - b) <= atol + rtol * Math.abs(b);
const fields = reference.fieldNames;
const col = (id: string, name: string) => (reference.rows as Record<string, (number | null)[]>)[id]![fields.indexOf(name)]!;

describe('M05 crank and slotted lever against the independent reference', () => {
  for (const id of Object.keys(cases)) {
    it(`${id}: extrema, reversals, timing and sample poses`, () => {
      const run = cslRun(cases[id]!);
      expect(near(run.ramMin, col(id, 'xmin_m'), 1e-10)).toBe(true);
      expect(near(run.ramMax, col(id, 'xmax_m'), 1e-10)).toBe(true);
      expect(near(run.stroke, col(id, 'S_m'), 1e-10)).toBe(true);
      expect(near(cslPose(run, 0).ramX, col(id, 'x0_m'), 1e-10)).toBe(true);
      expect(near(cslPose(run, Math.PI / 2).ramX, col(id, 'x90_m'), 1e-10)).toBe(true);
      if (id === 'F-C0') {
        expect(run.thetaMax).toBeNull();
        expect(run.timing).toEqual({ none: 'No distinct strokes at zero crank radius' });
        expect(cslPose(run, 1).phase).toBe('stationary');
        return;
      }
      expect(near(deg(run.thetaMax!), col(id, 'thetaMax_deg'), 1e-9 * 180 / Math.PI)).toBe(true);
      expect(near(deg(run.thetaMin!), col(id, 'thetaMin_deg'), 1e-9 * 180 / Math.PI)).toBe(true);
      const t = run.timing as Exclude<typeof run.timing, { none: string }>;
      expect(near(deg(t.cutAngle), col(id, 'cut_deg'), 1e-9 * 180 / Math.PI)).toBe(true);
      expect(near(deg(t.returnAngle), col(id, 'return_deg'), 1e-9 * 180 / Math.PI)).toBe(true);
      expect(near(t.ratio, col(id, 'Q'), 1e-10)).toBe(true);
      expect(near(t.cutTime, col(id, 'tc_s'), 1e-10)).toBe(true);
      expect(near(t.returnTime, col(id, 'tr_s'), 1e-10)).toBe(true);
      expect(near(t.meanCutVelocity, col(id, 'meanCut_mps'), 1e-9)).toBe(true);
      expect(near(t.meanReturnVelocity, col(id, 'meanReturn_mps'), 1e-9)).toBe(true);
      expect(near(t.cutTime + t.returnTime, run.period, 1e-12)).toBe(true);
    });
  }
});

describe('M05 pose geometry', () => {
  it('keeps every link length and the guide height over a full cycle (closure residuals)', () => {
    for (const id of ['F-C1', 'F-C3', 'F-C8']) {
      const run = cslRun(cases[id]!);
      const { d, r, L, rodLength } = run.params;
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 720; i++) {
        const q = cslPose(run, (i / 720) * 2 * Math.PI);
        expect(Math.abs(Math.hypot(q.B.x - q.C.x, q.B.y - q.C.y) - r) / Math.max(d, r)).toBeLessThan(1e-9);
        expect(Math.abs(Math.hypot(q.P.x, q.P.y) - L) / L).toBeLessThan(1e-9);
        expect(Math.abs(Math.hypot(q.R.x - q.P.x, q.R.y - q.P.y) - rodLength) / rodLength).toBeLessThan(1e-9);
        expect(q.R.y).toBe(L);
        expect(q.R.x).toBeGreaterThan(q.P.x); // right-hand assembly
        expect(q.displacement).toBeGreaterThanOrEqual(0);
        lo = Math.min(lo, q.ramX); hi = Math.max(hi, q.ramX);
      }
      // Dense sampling stays inside the analytic extrema and approaches them.
      expect(lo).toBeGreaterThanOrEqual(run.ramMin - 1e-12);
      expect(hi).toBeLessThanOrEqual(run.ramMax + 1e-12);
      expect(run.ramMin - lo).toBeGreaterThan(-1e-4);
      expect(hi - run.ramMax).toBeGreaterThan(-1e-4);
    }
  });
  it('labels the cutting stroke as ram moving to -x and the return as +x, and the endpoints as reversals', () => {
    const run = cslRun(cases['F-C1']!);
    const t = run.timing as { cutAngle: number };
    const before = cslPose(run, run.thetaMax! - 0.2).ramX; // returning, then reversal-max
    expect(cslPose(run, run.thetaMax! - 0.2).phase).toBe('returning');
    expect(cslPose(run, 0).phase).toBe('cutting');
    expect(cslPose(run, run.thetaMax!).phase).toBe('reversal-max');
    expect(cslPose(run, run.thetaMin!).phase).toBe('reversal-min');
    expect(cslPose(run, run.thetaMax!).ramX).toBeGreaterThan(before);
    expect(cslPose(run, run.thetaMin!).ramX).toBeLessThan(cslPose(run, 0).ramX);
    expect(t.cutAngle).toBeGreaterThan(Math.PI);
    expect(cslPose(run, 0).ramX).toBeCloseTo(cslPose(run, 2 * Math.PI).ramX, 12); // seam
  });
  it('rejects out-of-range queries instead of wrapping them', () => {
    const run = cslRun(cases['F-C1']!);
    expect(() => cslPose(run, -0.1)).toThrow(RangeError);
    expect(() => cslPose(run, 7)).toThrow(RangeError);
    expect(() => cslPose(run, NaN)).toThrow(RangeError);
  });
});

describe('M05 input validation and inverse design', () => {
  it('says in plain English which value is out of range, with its limits and unit', () => {
    const ok = cases['F-C2']!, said = (patch: Partial<CslParams>) => { const v = validateCsl({ ...ok, ...patch }); return v.ok ? '' : v.reason; };
    expect(said({ d: 0.6 })).toBe('The distance between the fixed pivots must be between 20 and 500 mm.');
    expect(said({ r: 0.41 })).toBe('The crank radius must be between 0 and 400 mm.');
    expect(said({ L: 0.31 })).toBe('The lever length must be between 20 and 300 mm.');
    expect(said({ rodLength: 1 })).toBe('The rod length must be between 22 and 900 mm.');
    expect(said({ omega: 0.5 })).toMatch(/^The crank speed must be between [\d.]+ and [\d.]+ rad\/s, which is 10 to 120 rev\/min\.$/);
    expect(said({ r: 0.18 })).toBe('The crank radius must be zero, or between 1 and 80 percent of the distance between the fixed pivots.');
    expect(said({ rodLength: 0.19 })).toBe('The rod must be between 1.1 and 3 times as long as the lever.');
    expect(said({ L: NaN })).toBe('The lever length must be a number.');
    for (const patch of [{ d: 0.6 }, { r: 0.41 }, { r: 0.18 }, { L: NaN }, { rodLength: 0.19 }, { omega: 0.5 }]) expect(said(patch)).not.toMatch(/omega|rodLength|r\/d|finite/);
  });
  it('rejects values outside the draft domain with a reason', () => {
    const ok = cases['F-C1']!;
    expect(validateCsl(ok)).toEqual({ ok: true });
    expect(validateCsl({ ...ok, r: 0.25 })).toMatchObject({ ok: false }); // r/d above 0.8
    expect(validateCsl({ ...ok, rodLength: 0.21 })).toMatchObject({ ok: false }); // below 1.1 L
    expect(validateCsl({ ...ok, L: NaN })).toMatchObject({ ok: false });
    expect(() => cslRun({ ...ok, omega: 0 })).toThrow(RangeError);
  });
  it('pilot preset and its two what-ifs give ratios 2, 1.71 and 2.39 with L and rod unchanged', () => {
    const base = { d: 0.2, L: 0.18, rodLength: 0.27, omega: rpm(30) };
    const ratio = (r: number) => (cslRun({ ...base, r }).timing as { ratio: number }).ratio;
    expect(ratio(0.1)).toBeCloseTo(2, 12);
    expect(ratio(0.08)).toBeCloseTo(1.70995278172, 9);
    expect(ratio(0.12)).toBeCloseTo(2.38790990464, 9);
    for (const r of [0.08, 0.1, 0.12]) expect(validateCsl({ ...base, r })).toEqual({ ok: true });
  });
  it('inverse design reproduces the target time ratio (F-C2, Q = 2)', () => {
    const r = crankRadiusForRatio(0.2, 2);
    expect(r).toBeCloseTo(0.1, 12);
    const run = cslRun({ ...cases['F-C2']!, r });
    expect((run.timing as { ratio: number }).ratio).toBeCloseTo(2, 12);
    expect(() => crankRadiusForRatio(0.2, 0.5)).toThrow(RangeError);
  });
});
