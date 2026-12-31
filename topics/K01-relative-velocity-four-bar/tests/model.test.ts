import { describe, it, expect } from 'vitest';
import reference from './reference.json';
import { peakRockerEndSpeed, rockerStopAngles, velocitiesAt, velocitiesFromPose, SINGULAR_RELATIVE } from '../model';
import type { Vec } from '../model';
import { rigInput } from '../model';
import { queryAt } from '../../M03-four-bar/model';

// Fixtures K01-F0 to K01-F21 of the topic SSOT 5.1; expected numbers come from chapters/CH02-kinematics/reference/ch02_reference.py.
// Tolerance KM3: 1e-9 relative to the natural scale (r w for velocities, w for angular rates), floor 1e-12.
const REL = reference.tolerance.relative, FLOOR = reference.tolerance.floor;
const near = (got: number, want: number, natural: number) => Math.abs(got - want) <= REL * natural + FLOOR;
const nearVec = (got: Vec, want: number[], natural: number) => { expect(near(got[0], want[0]!, natural)).toBe(true); expect(near(got[1], want[1]!, natural)).toBe(true); };
const DEG = Math.PI / 180;

describe('K01 velocity layer against the independent fixtures', () => {
  for (const fx of reference.cases) {
    it(`${fx.id}${fx.note ? ` (${fx.note})` : ''}`, () => {
      const lengths = fx.lengthsMm as [number, number, number, number];
      const v = velocitiesAt(lengths, fx.thetaRad, fx.omega2, fx.u);
      expect(v.status).toBe('valid');
      const vel = (lengths[0] / 1000) * Math.abs(fx.omega2), rate = Math.abs(fx.omega2), e = fx.expected;
      nearVec(v.vA!, e.vA, vel); nearVec(v.vB!, e.vB, vel); nearVec(v.vBA!, e.vBA, vel); nearVec(v.vP!, e.vP, vel);
      expect(near(v.omega3!, e.omega3, rate)).toBe(true);
      expect(near(v.omega4!, e.omega4, rate)).toBe(true);
    });
  }

  for (const fx of reference.poseCases) {
    it(`${fx.id}: pose given directly`, () => {
      const v = velocitiesFromPose({ O2: fx.O2 as unknown as Vec, A: fx.A as unknown as Vec, B: fx.B as unknown as Vec, O4: fx.O4 as unknown as Vec }, fx.omega2, fx.u);
      expect(v.status).toBe('valid');
      const e = fx.expected;
      nearVec(v.vA!, e.vA, 0.1 * fx.omega2); nearVec(v.vB!, e.vB, 0.1 * fx.omega2); nearVec(v.vBA!, e.vBA, 0.1 * fx.omega2);
      expect(near(v.omega3!, e.omega3, fx.omega2)).toBe(true);
      expect(near(v.omega4!, e.omega4, fx.omega2)).toBe(true);
      // the three quantities stated in the SSOT, by hand: w3 = w4 = -2 rad/s and v_B = (0.2, 0) m/s
      expect(v.omega3).toBeCloseTo(-2, 12); expect(v.omega4).toBeCloseTo(-2, 12);
      expect(v.vB![0]).toBeCloseTo(0.2, 12); expect(Math.abs(v.vB![1])).toBeLessThan(1e-12);
    });
  }

  it('K01-F8 and K01-F9: the rocker end is at rest at the two closed-form stops', () => {
    const P = [30, 60, 70, 80] as [number, number, number, number];
    const stops = rockerStopAngles(P);
    expect(stops).toHaveLength(2);
    expect(stops[0]! / DEG).toBeCloseTo(48.18968510422141, 9);
    expect(stops[1]! / DEG).toBeCloseTo(240, 9);
    for (const t of stops) {
      const v = velocitiesAt(P, t, 10);
      expect(v.status).toBe('valid');
      expect(Math.abs(v.omega4!)).toBeLessThan(1e-9);
    }
    expect(velocitiesAt(P, stops[0]!, 10).omega3).toBeCloseTo(-5, 9);
    expect(velocitiesAt(P, stops[1]!, 10).omega3).toBeCloseTo(5, 9);
  });

  for (const pk of reference.peaks) {
    it(`${pk.id}: greatest rocker-end speed over a turn`, () => {
      const p = peakRockerEndSpeed(pk.lengthsMm as [number, number, number, number], pk.omega2)!;
      // the maximum is flat: agreement in speed is far tighter than in angle
      expect(near(p.speed, pk.speed, (pk.lengthsMm[0]! / 1000) * pk.omega2)).toBe(true);
      expect(Math.abs(p.theta - pk.thetaRad)).toBeLessThan(1e-6);
    });
  }

  it('K01-F10 convergence: grid 3600 against 36000', () => {
    const P = [30, 60, 70, 80] as [number, number, number, number];
    const a = peakRockerEndSpeed(P, 10, 3600)!, b = peakRockerEndSpeed(P, 10, 36000)!;
    expect(Math.abs(a.speed - b.speed)).toBeLessThan(1e-12);
  });

  it('K01-F18: coupler and rocker in one line is singular, with no invented arrows', () => {
    const s = reference.singular;
    expect(s.relativeDeterminant).toBeLessThan(SINGULAR_RELATIVE);
    const v = velocitiesAt(s.lengthsMm as [number, number, number, number], s.thetaRad, s.omega2);
    expect(v.status).toBe('singular');
    expect(v.vB).toBeUndefined(); expect(v.vBA).toBeUndefined(); expect(v.omega3).toBeUndefined();
    expect(v.vA).toBeDefined(); // the crank point still moves; only the coupler and rocker arrows are hidden
  });

  it('K01-F19: no assembly at that crank angle is infeasible', () => {
    const s = reference.infeasible;
    expect(s.referencePoseExists).toBe(false);
    expect(velocitiesAt(s.lengthsMm as [number, number, number, number], s.thetaRad, s.omega2).status).toBe('infeasible');
  });

  it('K01-F20: a length outside the domain is invalid input with the M03 message', () => {
    const v = velocitiesAt(reference.invalid.lengthsMm as [number, number, number, number], 1, 10);
    expect(v.status).toBe('invalid-input');
    expect(v.message).toBe(reference.invalid.message);
  });

  it('zero or runaway crank speed is invalid input, never a silent zero', () => {
    for (const w of [0, NaN, Infinity, 1001]) expect(velocitiesAt([30, 60, 70, 80], 1, w).status).toBe('invalid-input');
  });
});

describe('K01 properties', () => {
  const P = [30, 60, 70, 80] as [number, number, number, number];
  it('v_BA closes the triangle (v_B - v_A) and is at right angles to AB at 3600 crank positions', () => {
    let n = 0;
    for (let i = 0; i < 3600; i++) {
      const t = (2 * Math.PI * i) / 3600, v = velocitiesAt(P, t, 10);
      if (v.status !== 'valid') continue;
      const rel: Vec = [v.vB![0] - v.vA![0], v.vB![1] - v.vA![1]];
      expect(Math.abs(rel[0] - v.vBA![0])).toBeLessThan(1e-12);
      expect(Math.abs(rel[1] - v.vBA![1])).toBeLessThan(1e-12);
      // AB from the M03 positions of the same pose
      const q = queryAt(rigInput(P), t), ab: Vec = [q.B![0] - q.A![0], q.B![1] - q.A![1]];
      expect(Math.abs(v.vBA![0] * ab[0] + v.vBA![1] * ab[1])).toBeLessThanOrEqual(1e-9 * Math.hypot(...v.vBA!) * Math.hypot(...ab) + 1e-15);
      n++;
    }
    expect(n).toBe(3600);
  });
  it('doubling the crank speed doubles every output; reversing it flips every velocity and both rates', () => {
    for (const t of [0.4, 90 * DEG, 2.8, 5.1]) {
      const one = velocitiesAt(P, t, 10), two = velocitiesAt(P, t, 20), rev = velocitiesAt(P, t, -10);
      for (const k of ['vA', 'vB', 'vBA', 'vP'] as const) for (const j of [0, 1]) {
        expect(near(two[k]![j]!, 2 * one[k]![j]!, 0.6)).toBe(true); expect(near(rev[k]![j]!, -one[k]![j]!, 0.3)).toBe(true);
      }
      for (const k of ['omega3', 'omega4'] as const) { expect(near(two[k]!, 2 * one[k]!, 20)).toBe(true); expect(near(rev[k]!, -one[k]!, 10)).toBe(true); }
    }
  });
  it('the crossed assembly is the mirror image about the frame line (M03 branch -1, mirrored crank angle and reversed crank turn)', () => {
    for (const deg of [20, 100, 200, 330]) {
      const open = velocitiesAt(P, deg * DEG, 10, 0.5, 1), mirror = velocitiesAt(P, (360 - deg) * DEG, -10, 0.5, -1);
      expect(open.status).toBe('valid'); expect(mirror.status).toBe('valid');
      expect(Math.abs(mirror.omega3! + open.omega3!)).toBeLessThan(1e-9);
      expect(Math.abs(mirror.omega4! + open.omega4!)).toBeLessThan(1e-9);
      expect(Math.abs(mirror.vB![0] - open.vB![0])).toBeLessThan(1e-9);
      expect(Math.abs(mirror.vB![1] + open.vB![1])).toBeLessThan(1e-9);
    }
  });
});
