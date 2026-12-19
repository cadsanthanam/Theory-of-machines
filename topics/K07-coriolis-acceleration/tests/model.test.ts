import { describe, expect, it } from 'vitest';
import { ARM_CASES, ARM_PRESET, accelerationsAt, armAccel, coriolisZeros, peakCoriolis } from '../model';
import type { Shaper } from '../model';

const DEG = Math.PI / 180, W = Math.PI, RPM = (2 * Math.PI) / 60;
const PRESET: Shaper = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
const at = (deg: number, s: Shaper = PRESET, w = W) => accelerationsAt(s, deg * DEG, w);

describe('K07 shaper against the topic SSOT fixtures (preset at 30 rev/min)', () => {
  // [angle, coriolis, toward O, along path, slide, alpha_L, ram] : fixtures K07-F2 to K07-F8
  const rows: [number, number, number, number, number, number, number][] = [
    [0, 0.353, 0.0883, 0.53, -0.353, 2.37, -0.414], [30, 0.369, 0.213, 0.277, -0.533, 1.05, -0.239], [90, 0, 0.329, 0, -0.658, 0, 0],
    [150, -0.369, 0.213, -0.277, -0.533, -1.05, 0.212], [210, 0, 0, -0.987, 0, -5.7, 0.934], [270, 0, 0.987, 0, 1.97, 0, 0], [330, 0, 0, 0.987, 0, 5.7, -0.842]
  ];
  for (const [deg, c, n, p, sl, al, ram] of rows) it(`at ${deg} degrees`, () => {
    const a = at(deg);
    expect(a.status).toBe('valid');
    expect(a.coriolis!).toBeCloseTo(c, 3); expect(a.towardO!).toBeCloseTo(n, 3); expect(a.path!).toBeCloseTo(p, 2); expect(a.slide!).toBeCloseTo(sl, Math.abs(sl) >= 1 ? 2 : 3);
    expect(a.alphaL!).toBeCloseTo(al, 2); expect(a.aR!).toBeCloseTo(ram, 3);
  });
  it('the pin acceleration is 0.987 m/s2 at every angle, toward the crank centre', () => {
    for (let i = 0; i < 3600; i += 17) { const a = at(i / 10); expect(Math.hypot(a.aB![0], a.aB![1])).toBeCloseTo(0.1 * W * W, 12); }
  });
  it('the four parts close on the pin acceleration at 3600 positions (K07-F16)', () => { for (let i = 0; i < 3600; i++) expect(at(i / 10).residual!).toBeLessThan(1e-14); });
  it('the Coriolis part is zero at 90, 210, 270 and 330 degrees (K07-F9 property) and nowhere else', () => {
    const z = coriolisZeros(PRESET, W); expect(z).toHaveLength(4);
    [90, 210, 270, 330].forEach((d, i) => expect(z[i]!).toBeCloseTo(d, 8));
  });
  it('the extremes of the Coriolis part: 0.391 at 16.20 degrees on the cut side, 0.862 at 291.35 and 248.65 on the return side (K07-F9)', () => {
    const a = peakCoriolis(PRESET, W, 0, 90)!, b = peakCoriolis(PRESET, W, 180, 360)!, c = peakCoriolis(PRESET, W, 200, 260)!;
    expect(a.size).toBeCloseTo(0.391, 3); expect(a.deg).toBeCloseTo(16.2, 1); expect(b.size).toBeCloseTo(0.862, 3); expect(b.deg).toBeCloseTo(291.35, 1); expect(c.deg).toBeCloseTo(248.65, 1);
    expect(peakCoriolis(PRESET, 2 * W, 180, 360)!.size).toBeCloseTo(3.45, 2); // at 60 rev/min
  });
  it('reversing the crank leaves every acceleration unchanged and flips the sliding speed (K07-F14, K07-F15)', () => {
    for (const deg of [30, 300]) { const a = at(deg), b = at(deg, PRESET, -W); expect(b.coriolis!).toBeCloseTo(a.coriolis!, 12); expect(b.aR!).toBeCloseTo(a.aR!, 12); expect(b.alphaL!).toBeCloseTo(a.alphaL!, 12); expect(b.s!).toBeCloseTo(-a.s!, 12); }
    expect(at(30).coriolis!).toBeCloseTo(0.369, 3); expect(at(300).coriolis!).toBeCloseTo(-0.759, 3); expect(at(300).aR!).toBeCloseTo(-2.243, 3); expect(at(30).s!).toBeCloseTo(0.2057, 4); expect(at(300).s!).toBeCloseTo(0.2535, 4);
  });
  it('invalid input (crank speed 0.5 rad/s, below the M05 range) carries a message and no numbers (K07-F17)', () => { const a = at(30, PRESET, 0.5); expect(a.status).toBe('invalid-input'); expect(a.message).toBeTruthy(); expect(a.coriolis).toBeUndefined(); });
});

describe('K07 solved problem and item cases (fixtures K07-F10 to K07-F12 and the unseen items)', () => {
  it('W2 (K07-F11): 240/90/300/400 mm, 45 degrees, 40 rev/min', () => {
    const a = at(45, { dMm: 240, rMm: 90, LMm: 300, rodMm: 400 }, 40 * RPM);
    expect(a.coriolis!).toBeCloseTo(0.42, 2); expect(a.towardO!).toBeCloseTo(0.321, 3); expect(a.path!).toBeCloseTo(0.444, 3); expect(a.slide!).toBeCloseTo(-1, 0); expect(a.alphaL!).toBeCloseTo(1.43, 2); expect(a.aR!).toBeCloseTo(-0.497, 3);
  });
  it('P1 (K07-F12): 300/120/300/420 mm, 240 degrees, 4 rad/s', () => {
    const a = at(240, { dMm: 300, rMm: 120, LMm: 300, rodMm: 420 }, 4);
    expect(a.coriolis!).toBeCloseTo(1.12, 2); expect(a.towardO!).toBeCloseTo(0.522, 3); expect(a.path!).toBeCloseTo(-2.53, 2); expect(a.slide!).toBeCloseTo(1.83, 2); expect(a.alphaL!).toBeCloseTo(-12.3, 1); expect(a.aR!).toBeCloseTo(3.72, 2);
  });
  it('T5: 220/80/200/300 mm, 50 degrees, 40 rev/min', () => {
    const a = at(50, { dMm: 220, rMm: 80, LMm: 200, rodMm: 300 }, 40 * RPM);
    expect(a.coriolis!).toBeCloseTo(0.338, 3); expect(a.towardO!).toBeCloseTo(0.297, 3); expect(a.path!).toBeCloseTo(0.357, 3); expect(a.slide!).toBeCloseTo(-0.923, 3); expect(a.alphaL!).toBeCloseTo(1.25, 2); expect(a.aR!).toBeCloseTo(-0.289, 3);
  });
  it('T6: 180/90/160/240 mm, 250 degrees, 3 rad/s', () => {
    const a = at(250, { dMm: 180, rMm: 90, LMm: 160, rodMm: 240 }, 3);
    expect(a.coriolis!).toBeCloseTo(0.705, 3); expect(a.alphaL!).toBeCloseTo(-12, 0); expect(a.slide!).toBeCloseTo(1.09, 2); expect(a.aR!).toBeCloseTo(2, 0);
  });
});

describe('K07 plain turning arm (K07-F1, K07-F13, K07-T3, K07-T4)', () => {
  it('the preset arm: Coriolis 2.00 m/s2 counter-clockwise side, 1.20 m/s2 toward the pivot', () => { const a = armAccel(ARM_PRESET); expect(a.size).toBeCloseTo(2, 12); expect(a.side).toBe('counter-clockwise'); expect(a.towardPivot).toBeCloseTo(1.2, 12); expect(a.half).toBeCloseTo(1, 12); });
  it('the four cases: the side of the arm follows the product of the two signs, the size stays 2.00', () => {
    expect(ARM_CASES.map((c) => armAccel(c).side)).toEqual(['counter-clockwise', 'clockwise', 'clockwise', 'counter-clockwise']);
    for (const c of ARM_CASES) expect(armAccel(c).size).toBeCloseTo(2, 12);
  });
  it('P2: clockwise 3 rad/s, 0.25 m out, inward at 0.4 m/s: 2.40, 2.25 toward the pivot, counter-clockwise side', () => { const a = armAccel({ omega: -3, rho: 0.25, s: -0.4 }); expect(a.size).toBeCloseTo(2.4, 12); expect(a.towardPivot).toBeCloseTo(2.25, 12); expect(a.side).toBe('counter-clockwise'); });
  it('T3 4.8 m/s2 counter-clockwise; T4 4 m/s2 counter-clockwise', () => { expect(armAccel({ omega: 4, rho: 0.35, s: 0.6 }).size).toBeCloseTo(4.8, 12); const b = armAccel({ omega: -2.5, rho: 0.3, s: -0.8 }); expect(b.size).toBeCloseTo(4, 12); expect(b.side).toBe('counter-clockwise'); });
  it('no sliding or no turning: no Coriolis part', () => { expect(armAccel({ omega: 2, rho: 0.3, s: 0 }).side).toBe('none'); expect(armAccel({ omega: 0, rho: 0.3, s: 0.5 }).side).toBe('none'); });
});
