import { describe, expect, it } from 'vitest';
import reference from './reference.json';
import { DEAD_ARM, H_MAX, H_MIN, armPerHandle, linkPin, toggleAt, validToggle } from '../model';
import type { ToggleDims } from '../model';

type Row = { hDeg: number; B: [number, number]; C: [number, number]; J: [number, number]; thetaDeg: number; rise: number; armPerHandle: number };
const DEG = Math.PI / 180, TOL = 1e-12;
const near = (a: number, b: number, tol = TOL) => expect(Math.abs(a - b)).toBeLessThan(tol);
const dims = reference.dims as unknown as ToggleDims;

describe('M07 toggle clamp against the independent 50-digit reference', () => {
  it('the reference dimensions are valid: the three pins are in line in the toggle position (hand check |AC| = 113 mm = 32 + 81)', () => {
    expect(validToggle(dims)).toBe(true);
    const C = linkPin(dims, DEAD_ARM);
    near(C[0], -0.03); near(C[1], 0.02);
    near(Math.hypot(dims.A[0] - C[0], dims.A[1] - C[1]), dims.a + dims.b);
  });
  for (const row of reference.poses as Row[]) {
    it(`pose at ${row.hDeg} degrees from the toggle position`, () => {
      const p = toggleAt(dims, row.hDeg * DEG);
      expect(p.status).toBe('valid');
      for (const k of ['B', 'C', 'J'] as const) { near(p[k]![0], row[k][0]); near(p[k]![1], row[k][1]); }
      near(p.theta! / DEG, row.thetaDeg, 1e-9); near(p.rise!, row.rise);
      // Geometry, not the formula: the rigid links keep their lengths.
      near(Math.hypot(p.B![0] - dims.A[0], p.B![1] - dims.A[1]), dims.a); near(Math.hypot(p.C![0] - p.B![0], p.C![1] - p.B![1]), dims.b);
      near(Math.hypot(p.J![0], p.J![1]), dims.jaw);
      // The instantaneous-centre formula agrees with the reference's numerical derivative.
      near(armPerHandle(dims, p)!, row.armPerHandle, 1e-8);
    });
  }
  it('in the toggle position the arm does not turn (d theta / d phi = 0) and the angle at B is 180 degrees', () => {
    const p = toggleAt(dims, 0);
    near(armPerHandle(dims, p)!, 0, 1e-12); near(p.toggleAngle!, Math.PI, 1e-12); near(p.rise!, 0, 1e-15);
    // Angle at B stays below 180 everywhere else in the working range.
    for (const d of [-8, -3, 3, 20, 60, 100]) expect(toggleAt(dims, d * DEG).toggleAngle!).toBeLessThan(Math.PI - 1e-4);
  });
  it('the arm angle is largest in the toggle position: the jaw rises on both sides of it (the over-centre side too)', () => {
    near(toggleAt(dims, 0).theta!, DEAD_ARM, 1e-12);
    for (const d of [-10, -5, -1, 1, 5, 30]) expect(toggleAt(dims, d * DEG).theta!).toBeLessThan(DEAD_ARM);
    for (const d of [-10, -5, -1, 1, 5, 30]) expect(toggleAt(dims, d * DEG).rise!).toBeGreaterThan(0);
  });
  it('opening from the toggle position the jaw rise grows without a reversal up to 110 degrees, and the arm turns slowest near the toggle position', () => {
    let last = -1;
    for (let d = 0; d <= 110; d += 1) { const r = toggleAt(dims, d * DEG).rise!; expect(r).toBeGreaterThan(last - 1e-15); last = r; }
    const rate = (d: number) => Math.abs(armPerHandle(dims, toggleAt(dims, d * DEG))!);
    expect(rate(5)).toBeLessThan(rate(30)); expect(rate(2)).toBeLessThan(rate(5)); expect(rate(30)).toBeGreaterThan(rate(100));
  });
  it('rejects invalid input: handle outside the range, non-finite values, pins not in line in the toggle position', () => {
    expect(toggleAt(dims, H_MIN - 0.01).status).toBe('invalid-input');
    expect(toggleAt(dims, H_MAX + 0.01).status).toBe('invalid-input');
    expect(toggleAt(dims, Number.NaN).status).toBe('invalid-input');
    expect(toggleAt({ ...dims, b: 0.08 }, 0).status).toBe('invalid-input');
    expect(toggleAt({ ...dims, jaw: 0 }, 0).status).toBe('invalid-input');
    expect(toggleAt({ ...dims, a: Number.NaN }, 0).status).toBe('invalid-input');
  });
});
