import { describe, expect, it } from 'vitest';
import { PRESET, PRESET_OMEGA, peakRamSpeeds, topSpeedRatio, velocitiesAt } from '../model';
import type { Shaper } from '../model';

const DEG = Math.PI / 180;
const at = (deg: number, s: Shaper = PRESET, w = PRESET_OMEGA) => velocitiesAt(s, deg * DEG, w);

describe('K03 velocities against the topic SSOT table (preset d 200, r 100, L 180, rod 270 at 30 rev/min)', () => {
  // [angle, along, across, omega_L, ram]
  const rows: [number, number, number, number, number][] = [
    [0, 0.281, 0.140, 0.628, -0.098], [30, 0.206, 0.237, 0.898, -0.151], [90, 0, 0.314, 1.047, -0.188],
  ];
  for (const [deg, along, across, wl, ram] of rows) it(`at ${deg} degrees`, () => {
    const v = at(deg);
    expect(v.status).toBe('valid');
    expect(v.along!).toBeCloseTo(along, 3); expect(v.across!).toBeCloseTo(across, 3);
    expect(v.omegaL!).toBeCloseTo(wl, 3); expect(v.vR!).toBeCloseTo(ram, 3);
  });
  it('the lever and the ram are still at 210 and 330 degrees (pin along the slot, rod not needed to say so)', () => {
    for (const deg of [210, 330]) { const v = at(deg); expect(Math.abs(v.across!)).toBeLessThan(1e-9); expect(Math.abs(v.omegaL!)).toBeLessThan(1e-9); expect(Math.abs(v.vR!)).toBeLessThan(1e-9); }
  });
  it('at 270 degrees the lever turns clockwise (minus pi) and the ram returns', () => { const v = at(270); expect(v.omegaL!).toBeCloseTo(-Math.PI, 6); expect(v.vR!).toBeCloseTo(0.565, 3); });
  it('top speeds: cutting 0.18850 at 90 degrees, return 0.56549 at 270 degrees, ratio (d + r) / (d - r) = 3', () => {
    const p = peakRamSpeeds(PRESET, PRESET_OMEGA)!;
    expect(p.cut.speed).toBeCloseTo(0.1885, 4); expect(p.cut.theta / DEG).toBeCloseTo(90, 1);
    expect(p.back.speed).toBeCloseTo(0.56549, 4); expect(p.back.theta / DEG).toBeCloseTo(270, 1);
    expect(topSpeedRatio(PRESET)).toBeCloseTo(3, 12);
  });
  it('solved problem W1: 120 degrees', () => {
    const v = at(120);
    expect(v.along!).toBeCloseTo(-0.108, 3); expect(v.across!).toBeCloseTo(0.295, 3); expect(v.omegaL!).toBeCloseTo(1.014, 3);
    expect(v.vR!).toBeCloseTo(-0.18, 2); expect(v.omegaRod!).toBeCloseTo(0.116, 3);
  });
});

describe('K03 consistency, whatever the angle', () => {
  it('the two parts of the pin velocity add to the pin velocity; the rod pin P and the ram pin obey the rigid-body rule', () => {
    for (let i = 0; i < 3600; i += 13) {
      const v = at(i / 10);
      expect(v.status).toBe('valid');
      expect(Math.hypot(v.along!, v.across!)).toBeCloseTo(Math.hypot(v.vB![0], v.vB![1]), 12);
      // v_R = v_P + omega_rod k x (R - P): the y part is zero because the ram pin stays on the guide
      const a = v.R![0] - v.P![0], b = v.R![1] - v.P![1];
      expect(v.vP![1] + v.omegaRod! * a).toBeCloseTo(0, 12);
      expect(v.vP![0] - v.omegaRod! * b).toBeCloseTo(v.vR!, 12);
    }
  });
  it('a numerical derivative of the ram position (per radian of crank angle, times the speed) gives the ram velocity', () => {
    for (const deg of [10, 75, 140, 200, 260, 320]) {
      const h = 1e-6, f = (t: number) => velocitiesAt(PRESET, t, PRESET_OMEGA).R![0], t0 = deg * DEG;
      expect(at(deg).vR!).toBeCloseTo(((f(t0 + h) - f(t0 - h)) / (2 * h)) * PRESET_OMEGA, 6);
    }
  });
  it('every velocity is proportional to the crank speed, and the positions do not change with it', () => { const a = at(50), b = at(50, PRESET, 2 * PRESET_OMEGA); expect(b.vR!).toBeCloseTo(2 * a.vR!, 12); expect(b.omegaL!).toBeCloseTo(2 * a.omegaL!, 12); expect(b.R).toEqual(a.R); });
  it('invalid input carries a message and no numbers', () => { const v = at(10, { ...PRESET, rMm: 250 }); expect(v.status).toBe('invalid-input'); expect(v.message).toBeTruthy(); expect(v.vR).toBeUndefined(); });
});
