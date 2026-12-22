import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { accelerationsAt, accelerationsFromPose, rockerStopAngles } from '../model';

const tol = (natural: number) => Math.max(ref.tolerance.relative * natural, ref.tolerance.floor);
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol(natural));
const len = (v: readonly [number, number]) => Math.hypot(v[0], v[1]);
const DEG = Math.PI / 180;
const P = [30, 60, 70, 80] as const;

describe('K05 accelerations against the independent reference (fixtures K05-F1 to F9, F12 to F14)', () => {
  for (const c of ref.cases) it(`${c.id} ${c.lengthsMm.join('/')} theta ${(c.thetaRad / DEG).toFixed(2)} deg omega2 ${c.omega2} alpha2 ${c.alpha2}`, () => {
    const a = accelerationsAt(c.lengthsMm as [number, number, number, number], c.thetaRad, c.omega2, c.alpha2), natural = (c.lengthsMm[0]! / 1000) * (c.omega2 ** 2 + Math.abs(c.alpha2));
    expect(a.status).toBe('valid');
    for (const [k, got] of [['aA', a.aA], ['aBn', a.aBn], ['aBt', a.aBt], ['aB', a.aB], ['aBAn', a.aBAn], ['aBAt', a.aBAt]] as const) {
      const want = (c.expected as unknown as Record<string, [number, number]>)[k]!;
      near(got![0], want[0], natural); near(got![1], want[1], natural);
    }
    near(a.omega3!, c.expected.w3, Math.abs(c.omega2)); near(a.omega4!, c.expected.w4, Math.abs(c.omega2));
    near(a.alpha3!, c.expected.al3, natural / (c.lengthsMm[1]! / 1000)); near(a.alpha4!, c.expected.al4, natural / (c.lengthsMm[2]! / 1000));
  });
});

describe('K05 properties (SSOT 5.1)', () => {
  it('the loop closes at 3600 crank angles: a_A + a_BA parts = a_B normal + tangential parts', () => {
    for (let i = 0; i < 3600; i += 3) {
      const a = accelerationsAt(P, (2 * Math.PI * i) / 3600, 10);
      if (a.status !== 'valid') continue;
      for (let k = 0; k < 2; k++) expect(Math.abs(a.aA![k]! + a.aBAn![k]! + a.aBAt![k]! - a.aB![k]!)).toBeLessThan(1e-9);
    }
  });
  it('at a steady crank every acceleration is 3.00 m/s2 at the pin, whatever the angle (a_A = omega2^2 a), toward the crank shaft', () => {
    // toward the crank shaft: a_A = -omega2^2 times the crank vector (a cos theta, a sin theta)
    for (const d of [0, 45, 90, 200, 300]) { const a = accelerationsAt(P, d * DEG, 10); near(a.aA![0], -3 * Math.cos(d * DEG), 3); near(a.aA![1], -3 * Math.sin(d * DEG), 3); expect(a.aAt![0] === 0 && a.aAt![1] === 0).toBe(true); }
  });
  it('the two stops of the rocker end are at 48.19 and 240.00 degrees (F2, F6), where the part toward the pivot vanishes', () => {
    const s = rockerStopAngles(P);
    expect(s.length).toBe(2); expect(Math.abs(s[0]! - ref.stops.extendedRad)).toBeLessThan(1e-9); expect(Math.abs(s[1]! - ref.stops.foldedRad)).toBeLessThan(1e-9);
    expect(s[0]! / DEG).toBeCloseTo(48.19, 2); expect(s[1]! / DEG).toBeCloseTo(240, 6);
    for (const t of s) { const a = accelerationsAt(P, t, 10); expect(len(a.aBn!)).toBeLessThan(1e-6); }
    // the chapter reference output prints a_B = 5.2827 and 1.5155 m/s2 at the two stops
    const e = accelerationsAt(P, s[0]!, 10), f = accelerationsAt(P, s[1]!, 10);
    expect(len(e.aB!)).toBeCloseTo(5.2827, 4); expect(len(f.aB!)).toBeCloseTo(1.5155, 4);
  });
  it('the square law: doubling the crank speed multiplies every acceleration and both angular accelerations by 4 (F8)', () => {
    for (const t of [0.4, Math.PI / 2, 2.8, 5.1]) {
      const one = accelerationsAt(P, t, 10), two = accelerationsAt(P, t, 20);
      for (const k of ['aA', 'aBn', 'aBt', 'aB', 'aBAn', 'aBAt'] as const) for (const j of [0, 1]) near(two[k]![j]!, 4 * one[k]![j]!, 12);
      near(two.alpha3!, 4 * one.alpha3!, 12 / 0.06); near(two.alpha4!, 4 * one.alpha4!, 12 / 0.07);
    }
    expect(len(accelerationsAt(P, Math.PI / 2, 20).aB!)).toBeCloseTo(8.18, 2);
  });
  it('reversing the crank leaves the accelerations unchanged (F9)', () => {
    for (const t of [0.4, 1.3, 2.8, 5.1]) {
      const a = accelerationsAt(P, t, 10), b = accelerationsAt(P, t, -10);
      for (const k of ['aA', 'aBn', 'aBt', 'aB', 'aBAn', 'aBAt'] as const) for (const j of [0, 1]) near(b[k]![j]!, a[k]![j]!, 3);
      near(b.alpha3!, a.alpha3!, 3 / 0.06); near(b.alpha4!, a.alpha4!, 3 / 0.07);
    }
  });
  it('the stopped-end values at 20 rad/s are 21.1 and 6.06 m/s2, a factor of 3.49 (F10)', () => {
    const s = rockerStopAngles(P), e = len(accelerationsAt(P, s[0]!, 20).aB!), f = len(accelerationsAt(P, s[1]!, 20).aB!);
    near(e, ref.f10.extended, 12); near(f, ref.f10.folded, 12); expect(e / f).toBeCloseTo(3.49, 2);
  });
  it('the SSOT table at 10 rad/s: 2.87, 4.21, 2.05, 2.04, 1.52, 2.50 m/s2 at 0, 60, 90, 180, 240, 300 degrees', () => {
    const rows: [number, number][] = [[0, 2.87], [60, 4.21], [90, 2.05], [180, 2.04], [240, 1.52], [300, 2.5]];
    for (const [d, v] of rows) expect(len(accelerationsAt(P, d * DEG, 10).aB!)).toBeCloseTo(v, 2);
  });
  it('a crank that is speeding up adds a part along its path: a_A = 3.35 m/s2 in K05-P1 (F13)', () => {
    const a = accelerationsAt([50, 120, 100, 150], 45 * DEG, 8, 20); expect(len(a.aA!)).toBeCloseTo(3.35, 2); expect(len(a.aAt!)).toBeCloseTo(1, 12);
  });
});

describe('K05 boundaries (F15 to F17)', () => {
  it('coupler and rocker in one line is singular (F15, crank arccos(-1/4) taken exactly)', () => { expect(accelerationsAt([40, 30, 50, 60], Math.acos(-0.25), 10).status).toBe('singular'); });
  it('no assembly is infeasible (F16) and a short link is invalid input with the M03 message (F17)', () => {
    expect(accelerationsAt([50, 40, 30, 100], Math.PI / 2, 10).status).toBe('infeasible');
    const v = accelerationsAt([8, 60, 70, 80], 1, 10); expect(v.status).toBe('invalid-input'); expect(v.message).toBe('lengths must be four whole millimetres from 10 to 300');
  });
  it('rejects a zero or oversized crank speed and a huge alpha2', () => {
    for (const w of [0, NaN, 1001]) expect(accelerationsAt(P, 1, w).status).toBe('invalid-input');
    expect(accelerationsAt(P, 1, 10, 2e5).status).toBe('invalid-input');
  });
  it('a pose with the coupler and rocker parallel by hand is singular', () => {
    expect(accelerationsFromPose({ O2: [0, 0], A: [0.1, 0], B: [0.2, 0], O4: [0.3, 0] }, 1).status).toBe('singular');
  });
});
