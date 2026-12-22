import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { accelerationsAt, shortFormulaAccel, worstShortFormulaError, zeroAcceleration } from '../model';
import { bench } from '../bench';
import { RODS, R_MM } from '../view';
import { peakPistonSpeed, velocitiesAt } from '../../K02-slider-crank-velocity/model';

const tol = (natural: number) => Math.max(ref.tolerance.relative * natural, ref.tolerance.floor);
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol(natural));
const DEG = Math.PI / 180;

describe('K06 accelerations against the independent reference (fixtures K06-F0 to F3, F5 to F7, F15 to F18)', () => {
  for (const c of ref.cases) it(`${c.id} r ${c.rMm} l ${c.lMm} theta ${(c.thetaRad / DEG).toFixed(2)} deg omega ${c.omega.toFixed(3)} alpha ${c.alpha}`, () => {
    const a = accelerationsAt(c.rMm, c.lMm, c.thetaRad, c.omega, c.alpha), natural = (c.rMm / 1000) * (c.omega * c.omega + Math.abs(c.alpha));
    expect(a.status).toBe('valid');
    near(a.aA![0], c.expected.aA[0]!, natural); near(a.aA![1], c.expected.aA[1]!, natural);
    near(a.aB![0], c.expected.aB[0]!, natural); expect(a.aB![1]).toBe(0);
    near(a.alpha3!, c.expected.alpha3, natural / (c.lMm / 1000));
    if (c.alpha === 0) near(shortFormulaAccel(c.rMm, c.lMm, c.thetaRad, c.omega), c.expected.short, natural);
  });
  it('the loop closes: a_B = a_A + a_BA normal part + a_BA tangential part, and the tangential part is at right angles to the rod', () => {
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, a = accelerationsAt(40, 140, t, 100);
      if (a.status !== 'valid') continue;
      const x = a.aA![0] + a.aBAn![0] + a.aBAt![0], y = a.aA![1] + a.aBAn![1] + a.aBAt![1];
      expect(Math.abs(x - a.aB![0])).toBeLessThan(1e-9); expect(Math.abs(y)).toBeLessThan(1e-9);
      const v = velocitiesAt(40, 140, t, 100), rod: [number, number] = [a.xMm! / 1000 - 0.04 * Math.cos(t), -0.04 * Math.sin(t)];
      expect(Math.abs(a.aBAt![0] * rod[0] + a.aBAt![1] * rod[1])).toBeLessThan(1e-9);
      // the normal part points from B toward A along the rod and its size is omega3^2 times the rod length
      expect(a.aBAn![0] * rod[0] + a.aBAn![1] * rod[1]).toBeLessThanOrEqual(1e-12);
      expect(Math.hypot(a.aBAn![0], a.aBAn![1])).toBeCloseTo(v.omega3! ** 2 * 0.14, 9);
    }
  });
  it('a finite-difference check: the piston acceleration is the second difference of the position (an independent route inside the test)', () => {
    const x = (t: number) => velocitiesAt(40, 140, t, 100).xMm! / 1000, h = 1e-4 / 100;
    for (const d of [20, 75, 130, 200, 310]) { const t = d * DEG, fd = (x(t + 100 * h) - 2 * x(t) + x(t - 100 * h)) / (h * h); expect(Math.abs(fd - accelerationsAt(40, 140, t, 100).aB![0])).toBeLessThan(0.5); }
  });
});

describe('K06 stops and zero (F4, F8 to F11, F19)', () => {
  it('at the extended stop the crank pin gives r omega^2 toward the shaft and the rod adds omega3^2 l the same way: 400 + 114.29 = 514.29 (F9)', () => {
    const a = accelerationsAt(40, 140, 0, 100);
    expect(a.aA![0]).toBeCloseTo(-400, 9); expect(a.aBAn![0]).toBeCloseTo(-114.2857142857, 7); expect(a.aB![0]).toBeCloseTo(-514.2857142857, 7);
    expect(Math.abs(a.aBAt![0])).toBeLessThan(1e-9); expect(Math.abs(a.alpha3!)).toBeLessThan(1e-9);
  });
  it('at the folded stop the two parts point opposite ways: 400 - 114.29 = 285.71, away from the crank shaft (F9)', () => {
    const a = accelerationsAt(40, 140, Math.PI, 100);
    expect(a.aA![0]).toBeCloseTo(400, 9); expect(a.aBAn![0]).toBeCloseTo(-114.2857142857, 7); expect(a.aB![0]).toBeCloseTo(285.7142857143, 7);
  });
  for (const s of ref.stops) it(`${s.id} r ${s.rMm} l ${s.lMm} omega ${s.omega}`, () => {
    near(accelerationsAt(s.rMm, s.lMm, 0, s.omega).aB![0], s.extended, (s.rMm / 1000) * s.omega ** 2);
    near(accelerationsAt(s.rMm, s.lMm, Math.PI, s.omega).aB![0], s.folded, (s.rMm / 1000) * s.omega ** 2);
  });
  it('the SSOT 5.1 figures for the stops (F8 to F11): 364.3 / 235.7, 514.3 / 285.7, 678.6 / 321.4, 2057 / 1143 m/s2, and in g 37.1 / 24, 52.4 / 29.1, 69.2 / 32.8, 210 / 117', () => {
    const rows: [number, number, number, string, string, string, string][] = [[30, 140, 100, '364.3', '235.7', '37.1', '24'], [40, 140, 100, '514.3', '285.7', '52.4', '29.1'], [50, 140, 100, '678.6', '321.4', '69.2', '32.8'], [40, 140, 200, '2057', '1143', '210', '117']];
    // a value printed in the SSOT is matched to its last printed digit
    const printed = (a: number, text: string) => expect(Math.abs(a - Number(text)), text).toBeLessThanOrEqual(0.5 * 10 ** -((text.split('.')[1] ?? '').length) + 1e-12);
    for (const [r, l, w, e, f, ge, gf] of rows) {
      const ext = -accelerationsAt(r, l, 0, w).aB![0], fold = accelerationsAt(r, l, Math.PI, w).aB![0];
      printed(ext, e); printed(fold, f); printed(ext / 9.80665, ge); printed(fold / 9.80665, gf);
    }
  });
  it('the acceleration is zero at 75.1356 degrees, within 1e-6 rad of the greatest piston speed of the K02 model, which is at the printed 75.1356 degrees (F4, F19)', () => {
    const z = zeroAcceleration(40, 140, 100)!;
    expect(Math.abs(z - ref.zero.thetaRad)).toBeLessThan(1e-9); expect(z / DEG).toBeCloseTo(75.1356, 4);
    near(accelerationsAt(40, 140, z, 100).aB![0], 0, 0.04 * 100 * 100);
    // F19: the zero coincides with the speed peak of the K02 model to 1e-6 rad, and that peak is at the 75.1356 degrees topic SSOT 5.1 prints
    const peak = peakPistonSpeed(40, 140, 100)!.theta;
    expect(Math.abs(z - peak)).toBeLessThan(1e-6); expect(peak / DEG).toBeCloseTo(75.1356, 4);
  });
  it('the short formula at the zero is 3.37 m/s2, and at 90 degrees it is 114 against the exact 119 (F4, F5)', () => {
    expect(Math.abs(shortFormulaAccel(40, 140, ref.zero.thetaRad, 100))).toBeCloseTo(3.37, 2);
    expect(shortFormulaAccel(40, 140, 90 * DEG, 100)).toBeCloseTo(114.2857, 3); expect(accelerationsAt(40, 140, 90 * DEG, 100).aB![0]).toBeCloseTo(119.257, 3);
  });
});

describe('K06 the short formula against the exact one (F12 to F14)', () => {
  for (const e of ref.errors) it(`${e.id} r ${e.rMm} l ${e.lMm}`, () => {
    const w = worstShortFormulaError(e.rMm, e.lMm, e.omega);
    expect(Math.abs(w.share - e.share)).toBeLessThan(1e-9);
  });
  it('is 3.64, 1.24 and 0.41 percent of r omega^2 for rods of 100, 140 and 200 mm, and falls as the rod gets longer', () => {
    const p = [100, 140, 200].map((l) => worstShortFormulaError(40, l, 100).share * 100);
    expect(p[0]).toBeCloseTo(3.64, 2); expect(p[1]).toBeCloseTo(1.24, 2); expect(p[2]).toBeCloseTo(0.41, 2);
    expect(p[0]! > p[1]! && p[1]! > p[2]!).toBe(true);
  });
});

describe('K06 signs, reversal and boundaries', () => {
  it('reversing the crank leaves the acceleration unchanged (it depends on omega squared); a_B and the rod angular acceleration keep their sign', () => {
    for (const t of [0.3, 1.1, 2.5, 4.0, 5.6]) {
      const a = accelerationsAt(40, 140, t, 100), b = accelerationsAt(40, 140, t, -100);
      near(b.aB![0], a.aB![0], 0.04 * 100 * 100); near(b.alpha3!, a.alpha3!, (0.04 * 100 * 100) / 0.14);
    }
  });
  it('a crank that is speeding up changes the answer (F18 differs from F17)', () => {
    const c17 = ref.cases.find((c) => c.id === 'K06-F17')!, c18 = ref.cases.find((c) => c.id === 'K06-F18')!;
    expect(Math.abs(c17.expected.aB[0]! - c18.expected.aB[0]!)).toBeGreaterThan(5);
    const p1 = accelerationsAt(50, 200, 120 * DEG, 40).aB![0], p2 = accelerationsAt(50, 200, 120 * DEG, 40, 200).aB![0];
    near(p1 - p2, c17.expected.aB[0]! - c18.expected.aB[0]!, 0.05 * (40 * 40 + 200));
    expect(p1).toBeCloseTo(50, 1); expect(p2).toBeCloseTo(42.4, 1); // SSOT 5.1 prints 50 and 42.4
  });
  it('invalid input says so: a zero or oversized speed, a huge alpha, an angle outside 0 to 2 pi', () => {
    for (const w of [0, NaN, 1001]) expect(accelerationsAt(40, 140, 1, w).status).toBe('invalid-input');
    expect(accelerationsAt(40, 140, 1, 100, 2e5).status).toBe('invalid-input');
    expect(accelerationsAt(40, 140, 7, 100).status).toBe('invalid-input');
  });
  it('K06-F21: a 10 mm crank (below the M04 range) is invalid input and the sentence names the range 20 to 120 mm', () => {
    const a = accelerationsAt(10, 140, 1, 100); expect(a.status).toBe('invalid-input'); expect(a.message).toBe('Crank from 20 to 120 mm, rod from 40 to 300 mm.'); expect(a.aB).toBeUndefined();
  });
  // Ruled on 22 December 2026 (working decision, provisional): the lengths are inside their ranges, but the rod cannot reach the stroke line.
  it('K06-F20 (r 60, l 50, 90 degrees): infeasible, with no numbers; at exactly arcsin(5/6) it is singular', () => {
    expect(accelerationsAt(60, 50, Math.PI / 2, 100)).toEqual({ status: 'infeasible' });
    const a = accelerationsAt(60, 50, Math.asin(5 / 6), 100); expect(a.status).toBe('singular'); expect(a.aB).toBeUndefined();
  });
  it('the searches over a full turn refuse a rod no longer than the crank', () => {
    for (const l of [50, 60]) { expect(accelerationsAt(60, l, 0.5, 100).status).toBe('valid'); expect(() => worstShortFormulaError(60, l, 100)).toThrow(RangeError); expect(zeroAcceleration(60, l, 100)).toBeNull(); }
  });
  it('every rod the Experiment and the station offer is longer than the crank', () => {
    for (const l of RODS) expect(l).toBeGreaterThan(R_MM);
    for (const choice of [0, 1, 2, 3]) { const parts = bench(choice).frame(0).parts, len = (name: string) => { const p = parts.find((x) => x.name === name)!; return Math.hypot(p.q[0] - p.p[0], p.q[1] - p.p[1]); }; expect(len('Rod')).toBeGreaterThan(len('Crank')); }
  });
});
