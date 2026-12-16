import { describe, it, expect } from 'vitest';
import fixtures from '../../../topics/M03-four-bar/tests/fixtures.json';
import { queryAt, runOf, validateInput } from '../model';
import type { FourBarInput } from '../model';

// The 24 independent reference fixtures of the draft SSOT (cosine-law and bearing reference, SI units).
const mm = (m: number) => Math.round(m * 1000);
const input = (i: { lengthsSI: number[]; groundIndex: number; inputIndex: number; branch: number; couplerU: number; couplerV: number }): FourBarInput =>
  ({ lengthsMm: i.lengthsSI.map(mm) as [number, number, number, number], groundIndex: i.groundIndex, inputIndex: i.inputIndex, branch: i.branch as 1 | -1, couplerU: i.couplerU, couplerV: i.couplerV });
const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

describe('M03 four-bar model against the independent fixtures', () => {
  for (const fx of fixtures.fixtures) {
    it(`${fx.id}: classification, domain, events and pose`, () => {
      const e = fx.expected as any, x = input(fx.input as any);
      if (e.runStatus === 'invalid-input') { expect(validateInput(x)).not.toBeNull(); return; }
      const run = runOf(x);
      expect(run.classification).toBe(e.classification);
      expect(run.status).toBe(e.runStatus);
      if (!e.domain) return;
      expect([run.rolesMm!.g, run.rolesMm!.a, run.rolesMm!.b, run.rolesMm!.c].map((v) => v / 1000)).toEqual([e.rolesSI[0], e.rolesSI[1], e.rolesSI[2], e.rolesSI[3]]);
      expect(close(run.domain!.alpha, e.domain.alpha, 1e-12)).toBe(true);
      expect(close(run.domain!.beta, e.domain.beta, 1e-12)).toBe(true);
      expect(run.domain!.intervals.length).toBe(e.domain.intervals.length);
      run.domain!.intervals.forEach((iv, k) => { expect(close(iv[0], e.domain.intervals[k][0], 1e-12)).toBe(true); expect(close(iv[1], e.domain.intervals[k][1], 1e-12)).toBe(true); });
      expect(run.domain!.events.map((v) => v.kind)).toEqual(e.domain.events.map((v: any) => v.kind));
      run.domain!.events.forEach((v, k) => expect(close(v.theta, e.domain.events[k].theta, 1e-12)).toBe(true));
      const q = queryAt(x, fx.thetaRad), eq = e.query;
      expect(q.status).toBe(eq.status);
      if (eq.A && q.A) {
        for (const key of ['A', 'B', 'P'] as const) {
          expect(close(q[key]![0] / 1000, eq[key][0], 1e-12)).toBe(true);
          expect(close(q[key]![1] / 1000, eq[key][1], 1e-12)).toBe(true);
        }
        expect(close(q.mu!, eq.muRad, 1e-9)).toBe(true);
        expect(close(q.acuteMu!, eq.acuteMuRad, 1e-9)).toBe(true);
      }
    });
  }
});

// Property check on a seeded set of random assemblable chains: every valid pose keeps all four link lengths.
describe('M03 four-bar closure on random chains', () => {
  it('keeps link lengths and reports roles for every ground and input choice', () => {
    let seed = 20261216;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    let poses = 0;
    for (let n = 0; n < 200; n++) {
      const lengthsMm = [0, 0, 0, 0].map(() => 10 + Math.floor(rnd() * 91)) as [number, number, number, number];
      for (const groundIndex of [1, 2, 3, 4]) for (const inputIndex of [((groundIndex % 4) + 1), (((groundIndex + 2) % 4) + 1)]) for (const branch of [1, -1] as const) {
        const x: FourBarInput = { lengthsMm, groundIndex, inputIndex, branch, couplerU: 0.5, couplerV: 0 };
        const run = runOf(x);
        if (!run.rolesMm || !run.domain) continue;
        const { g, a, b, c } = run.rolesMm;
        for (const [s, e] of run.domain.intervals) for (let k = 1; k < 6; k++) {
          const q = queryAt(x, s + ((e - s) * k) / 6);
          if (q.status !== 'valid') continue;
          poses++;
          const d = (p: readonly [number, number], r: readonly [number, number]) => Math.hypot(p[0] - r[0], p[1] - r[1]);
          expect(Math.abs(d([0, 0], q.A!) - a)).toBeLessThan(1e-9);
          expect(Math.abs(d(q.A!, q.B!) - b)).toBeLessThan(1e-7);
          expect(Math.abs(d(q.B!, [g, 0]) - c)).toBeLessThan(1e-7);
        }
      }
    }
    expect(poses).toBeGreaterThan(1000);
  });
  it('input must be a neighbour of the fixed link', () => {
    expect(validateInput({ lengthsMm: [55, 25, 60, 40], groundIndex: 1, inputIndex: 3, branch: 1, couplerU: 0.5, couplerV: 0 })).not.toBeNull();
  });
});
