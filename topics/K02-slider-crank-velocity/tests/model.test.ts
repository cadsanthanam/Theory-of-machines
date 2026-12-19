import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import { peakPistonSpeed, rigInput, shortFormulaSpeed, velocitiesAt } from '../model';
import { queryAt } from '../../M04-single-slider-crank-inversions/model';

const tol = (natural: number) => Math.max(ref.tolerance.relative * natural, ref.tolerance.floor);
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol(natural));

describe('K02 velocities against the independent reference (fixtures K02-F0 to F7, F15 to F18)', () => {
  for (const c of ref.cases) it(`${c.id} r ${c.rMm} l ${c.lMm} theta ${(c.thetaRad * 180 / Math.PI).toFixed(2)} deg omega ${c.omega.toFixed(3)}`, () => {
    const v = velocitiesAt(c.rMm, c.lMm, c.thetaRad, c.omega), natural = (c.rMm / 1000) * Math.abs(c.omega);
    expect(v.status).toBe('valid');
    near(v.xMm!, c.expected.xMm, c.expected.xMm);
    near(v.vA![0], c.expected.vA[0]!, natural); near(v.vA![1], c.expected.vA[1]!, natural);
    near(v.vB![0], c.expected.vB[0]!, natural); expect(v.vB![1]).toBe(0);
    near(v.omega3!, c.expected.omega3, Math.abs(c.omega));
    // closing the triangle: v_B = v_A + v_BA, and v_BA is at right angles to the rod
    near(v.vB![0], v.vA![0] + v.vBA![0], natural); near(v.vB![1], v.vA![1] + v.vBA![1], natural);
  });
  it('a sign mutation would be caught: the piston moves toward the crank shaft (negative) for 0 < theta < 180 degrees', () => {
    for (let d = 1; d < 180; d++) expect(velocitiesAt(40, 140, (d * Math.PI) / 180, 100).vB![0]).toBeLessThan(0);
    for (let d = 181; d < 360; d++) expect(velocitiesAt(40, 140, (d * Math.PI) / 180, 100).vB![0]).toBeGreaterThan(0);
  });
});

describe('K02 properties (SSOT 5.1, 5.2)', () => {
  it('the piston is at rest and the rod turns at omega r / l at both stops (F1, F7)', () => {
    for (const d of [0, 180]) { const v = velocitiesAt(40, 140, (d * Math.PI) / 180, 100); expect(Math.abs(v.vB![0])).toBeLessThan(1e-9); expect(Math.abs(v.omega3!)).toBeCloseTo(100 * 40 / 140, 9); }
  });
  it('at 90 and 270 degrees the rod is not turning and the piston speed equals the pin speed (F5, F9)', () => {
    for (const d of [90, 270]) { const v = velocitiesAt(40, 140, (d * Math.PI) / 180, 100); expect(Math.abs(v.omega3!)).toBeLessThan(1e-9); expect(Math.abs(v.vB![0])).toBeCloseTo(4, 9); }
  });
  it('the velocity of B relative to A is at right angles to the rod over 3600 crank positions', () => {
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, v = velocitiesAt(40, 140, t, 100), q = queryAt(rigInput(40, 140), t);
      if (v.status !== 'valid') continue;
      const rod: [number, number] = [q.B![0] - q.A![0], q.B![1] - q.A![1]];
      expect(Math.abs(v.vBA![0] * rod[0] + v.vBA![1] * rod[1])).toBeLessThan(1e-9);
    }
  });
  it('the speed is the same direction-for-direction when the crank reverses (omega -> -omega reverses every velocity)', () => {
    const a = velocitiesAt(40, 140, 1.1, 100), b = velocitiesAt(40, 140, 1.1, -100);
    expect(b.vB![0]).toBeCloseTo(-a.vB![0], 12); expect(b.omega3!).toBeCloseTo(-a.omega3!, 12);
  });
});

describe('K02 greatest piston speed (F8, F10 to F14) and the pin-speed crossing (F9)', () => {
  for (const p of ref.peaks) it(`${p.id} r ${p.rMm} l ${p.lMm} omega ${p.omega}`, () => {
    const k = peakPistonSpeed(p.rMm, p.lMm, p.omega)!;
    near(k.speed, p.speed, (p.rMm / 1000) * p.omega);
    const mirror = 2 * Math.PI - p.thetaRad, expectedTheta = p.thetaRad <= Math.PI ? p.thetaRad : mirror;
    expect(Math.abs(k.theta - expectedTheta)).toBeLessThan(1e-6);
  });
  it('matches the SSOT figures: 4.161 m/s at 75.14 degrees (1.04 times the pin), 3.068 at 78.40, 5.313 at 72.26, 4.314 at 70.73, 4.041 at 82.03, 8.322 at 200 rad/s', () => {
    const rows: [number, number, number, number, number][] = [[40, 140, 100, 4.161, 75.14], [30, 140, 100, 3.068, 78.4], [50, 140, 100, 5.313, 72.26], [40, 100, 100, 4.314, 70.73], [40, 280, 100, 4.041, 82.03], [40, 140, 200, 8.322, 75.14]];
    for (const [r, l, w, speed, deg] of rows) { const k = peakPistonSpeed(r, l, w)!; expect(k.speed).toBeCloseTo(speed, 3); expect((k.theta * 180) / Math.PI).toBeCloseTo(deg, 2); }
  });
  it('the piston first reaches the pin speed on the way up at 61.04 degrees (F9)', () => {
    const f = (d: number) => Math.abs(velocitiesAt(40, 140, (d * Math.PI) / 180, 100).vB![0]) - 4;
    expect(f(61.0449)).toBeLessThan(0.0005); expect(f(61.0449 - 1)).toBeLessThan(0); expect(f(61.0449 + 1)).toBeGreaterThan(0);
    expect(61.04497562814016).toBeCloseTo(ref.f9RiseRad * 180 / Math.PI, 8);
  });
});

describe('K02 rubbing speed (F19) and the short formula (F20)', () => {
  it('K02-W2 pins: relative angular speed 35.44 and 4.022 rad/s, rubbing speeds 0.5316 and 0.04022 m/s', () => {
    const v = velocitiesAt(60, 240, Math.PI / 3, 300 * 2 * Math.PI / 60), w2 = 300 * 2 * Math.PI / 60;
    const crank = Math.abs(v.omega3! - w2), piston = Math.abs(v.omega3!);
    near(crank, ref.f19.crankPin.relative, w2); near(piston, ref.f19.pistonPin.relative, w2);
    expect(crank).toBeCloseTo(35.44, 2); expect(piston).toBeCloseTo(4.022, 3);
    expect(0.015 * crank).toBeCloseTo(0.5316, 4); expect(0.010 * piston).toBeCloseTo(0.04022, 5);
  });
  it('the short formula differs from the exact speed by at most 0.40 percent of r omega for n = 3.5', () => {
    let worst = 0;
    for (let i = 0; i < 7200; i++) { const t = (2 * Math.PI * i) / 7200; worst = Math.max(worst, Math.abs(shortFormulaSpeed(40, 140, t, 100) - velocitiesAt(40, 140, t, 100).vB![0]) / 4); }
    expect(worst).toBeCloseTo(ref.f20WorstShortFormula, 9); expect(worst * 100).toBeCloseTo(0.40, 2);
  });
});

describe('K02 boundaries (F21 to F23)', () => {
  it('l <= r is not offered: invalid input with its sentence, never a silent value', () => { const v = velocitiesAt(60, 50, Math.PI / 2, 100); expect(v.status).toBe('invalid-input'); expect(v.message).toBe('This topic offers a rod longer than the crank.'); });
  it('a crank below the M04 range is invalid and names the range (F23)', () => { const v = velocitiesAt(10, 140, 1, 100); expect(v.status).toBe('invalid-input'); expect(v.message).toBe('Crank from 20 to 120 mm, rod from 40 to 300 mm.'); });
  it('rejects a zero, infinite or oversized crank speed', () => { for (const w of [0, Infinity, NaN, 1001, -1001]) expect(velocitiesAt(40, 140, 1, w).status).toBe('invalid-input'); });
  it('rejects an angle outside 0 to 2 pi through the M04 validation', () => { expect(velocitiesAt(40, 140, -0.1, 100).status).toBe('invalid-input'); expect(velocitiesAt(40, 140, 7, 100).status).toBe('invalid-input'); });
});
