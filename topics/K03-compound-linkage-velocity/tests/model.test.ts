import { describe, expect, it } from 'vitest';
import { PRESET, PRESET_OMEGA, peakRamSpeeds, topSpeedRatio, velocitiesAt } from '../model';
import type { Shaper } from '../model';
import { validateCsl } from '../../M05-quick-return-mechanisms/model';
import ref from './reference.json';

const DEG = Math.PI / 180;
const at = (deg: number, s: Shaper = PRESET, w = PRESET_OMEGA) => velocitiesAt(s, deg * DEG, w);

type Key = 'along' | 'across' | 'omegaL' | 'vR' | 'omegaRod';
// A value printed in the SSOT is matched to its last printed digit. A printed 0 is an exact zero of the SSOT, so it gets
// the KM3 tolerance of topic SSOT 2.1 instead: 1e-9 of the natural scale (r ω for speeds, ω for rates), floor 1e-12.
const natural = (k: Key) => (k === 'omegaL' || k === 'omegaRod' ? PRESET_OMEGA : 0.1 * PRESET_OMEGA);
const printed = (a: number, text: string, what: string, scale = 1) => expect(Math.abs(a - Number(text)), `${what} against the printed ${text}`).toBeLessThanOrEqual(Number(text) === 0 ? Math.max(1e-9 * scale, 1e-12) : 0.5 * 10 ** -((text.split('.')[1] ?? '').length) + 1e-12);
describe('K03 velocities against the topic SSOT fixtures (preset d 200, r 100, L 180, rod 270 at 30 rev/min)', () => {
  // SSOT 5.1 K03-F1 to K03-F7 and K03-F11: along the slot, across, ω_L, ram, ω_rod
  const rows: [string, number, Record<Key, string>][] = [
    ['K03-F1', 0, { along: '0.281', across: '0.1405', omegaL: '0.6283', vR: '-0.09759', omegaRod: '-0.1878' }],
    ['K03-F2', 30, { along: '0.2057', across: '0.2375', omegaL: '0.8976', vR: '-0.1507', omegaRod: '-0.196' }],
    ['K03-F3', 90, { along: '0', across: '0.3142', omegaL: '1.047', vR: '-0.1885', omegaRod: '0' }],
    ['K03-F4', 150, { along: '-0.2057', across: '0.2375', omegaL: '0.8976', vR: '-0.1546', omegaRod: '0.196' }],
    ['K03-F5', 210, { along: '-0.3142', across: '0', omegaL: '0', vR: '0', omegaRod: '0' }],
    ['K03-F6', 270, { along: '0', across: '-0.3142', omegaL: '-3.142', vR: '0.5655', omegaRod: '0' }],
    ['K03-F7', 330, { along: '0.3142', across: '0', omegaL: '0', vR: '0', omegaRod: '0' }],
    ['K03-F11', 120, { along: '-0.108', across: '0.295', omegaL: '1.014', vR: '-0.1801', omegaRod: '0.1162' }]
  ];
  for (const [id, deg, print] of rows) it(`${id} at ${deg} degrees: the reference values to 1e-9 of r ω, and the SSOT 5.1 printed values to their last digit`, () => {
    const v = at(deg), e = ref.cases.find((c) => c.rig.rMm === 100 && c.rig.dMm === 200 && c.degrees === deg && c.omega === PRESET_OMEGA)!.expected;
    expect(v.status).toBe('valid');
    const vel = 0.1 * PRESET_OMEGA;
    for (const k of ['along', 'across', 'vR'] as const) expect(Math.abs(v[k]! - e[k]), k).toBeLessThanOrEqual(1e-9 * vel);
    for (const k of ['omegaL', 'omegaRod'] as const) expect(Math.abs(v[k]! - e[k]), k).toBeLessThanOrEqual(1e-9 * PRESET_OMEGA);
    expect(Math.hypot(...v.vB!)).toBeCloseTo(0.3142, 4);
    for (const [k, text] of Object.entries(print) as [Key, string][]) printed(v[k]!, text, `${id} ${k}`, natural(k));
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
});

describe('K03 consistency, whatever the angle', () => {
  it('the two parts of the pin velocity add to the pin velocity; the rod pin P and the ram pin obey the rigid-body rule', () => {
    for (let i = 0; i < 3600; i++) {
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
  it('every velocity is proportional to the crank speed, and the positions do not change with it', () => {
    for (const deg of [50, 160, 290]) {
      const a = at(deg), b = at(deg, PRESET, 2 * PRESET_OMEGA);
      for (const k of ['along', 'across', 'vR', 'omegaL', 'omegaRod'] as const) expect(b[k]!).toBeCloseTo(2 * a[k]!, 12);
      for (const k of ['vB', 'vP'] as const) for (const j of [0, 1]) expect(b[k]![j]!).toBeCloseTo(2 * a[k]![j]!, 12);
      expect(b.R).toEqual(a.R); expect(b.P).toEqual(a.P); expect(b.B).toEqual(a.B);
    }
  });
  it('K03-F19, motor reversed (ω = -π rad/s) at 30 degrees: every velocity changes sign, to the printed values, and no position moves', () => {
    const a = at(30), b = at(30, PRESET, -PRESET_OMEGA);
    expect(b.status).toBe('valid');
    printed(Math.hypot(b.vB![0], b.vB![1]), '0.3142', 'pin'); printed(b.along!, '-0.2057', 'along'); printed(b.across!, '-0.2375', 'across');
    printed(b.omegaL!, '-0.8976', 'omegaL'); printed(b.vR!, '0.1507', 'vR'); printed(b.omegaRod!, '0.196', 'omegaRod');
    for (let i = 0; i < 360; i++) {
      const f = at(i), r = at(i, PRESET, -PRESET_OMEGA);
      for (const k of ['along', 'across', 'vR', 'omegaL', 'omegaRod'] as const) expect(r[k]! + f[k]!, `${k} at ${i}`).toBeCloseTo(0, 14);
      expect([r.B, r.P, r.R]).toEqual([f.B, f.P, f.R]);
    }
    expect(b.R).toEqual(a.R);
  });
  it('motor reversed: the stroke toward -x is now the quick one, so the two greatest ram speeds change places', () => {
    const p = peakRamSpeeds(PRESET, -PRESET_OMEGA)!;
    expect(p.cut.speed).toBeCloseTo(0.56549, 4); expect(p.cut.theta / DEG).toBeCloseTo(270, 1);
    expect(p.back.speed).toBeCloseTo(0.1885, 4); expect(p.back.theta / DEG).toBeCloseTo(90, 1);
  });
  it('invalid input carries the M05 message and no numbers: ω = 0.5 rad/s in either sense (K03-F17), ω = 0 or not a number, and r = 180 mm (K03-F18)', () => {
    // the sentences belong to M05, so they are read from its model and not repeated here
    const m05 = (rMm: number, omega: number) => { const c = validateCsl({ d: 0.2, r: rMm / 1000, L: 0.18, rodLength: 0.27, omega }); return c.ok ? '' : c.reason; };
    for (const w of [0.5, -0.5, 0, NaN]) { const v = at(10, PRESET, w); expect(v.status, String(w)).toBe('invalid-input'); expect(v.message, String(w)).toBe(m05(100, Math.abs(w))); expect(v.message!.length).toBeGreaterThan(10); expect(v.vR).toBeUndefined(); }
    const big = at(10, { ...PRESET, rMm: 180 }); expect(big.status).toBe('invalid-input'); expect(big.message).toBe(m05(180, PRESET_OMEGA)); expect(big.message!.length).toBeGreaterThan(10); expect(big.vR).toBeUndefined(); expect(big.omegaL).toBeUndefined();
  });
});
