import { describe, expect, it } from 'vitest';
import reference from './reference.json';
import { locusOf, oldhamAt, oldhamOrbit, trammelAt, TWO_PI, validOldham, validTrammel, validYoke, yokeAt, yokeStroke } from '../model';

type Row = { id: string; model: string; qDeg: number; a?: number; b?: number; r?: number; e?: number; A?: [number, number]; B?: [number, number]; P?: [number, number]; C?: [number, number]; X?: number; h?: number; s?: number; t?: number };
const DEG = Math.PI / 180, TOL = 1e-12;
const near = (a: number, b: number, tol = TOL) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('M06 positions against the independent 50-digit reference', () => {
  for (const row of reference.poses as Row[]) {
    it(`${row.id} (${row.model} at ${row.qDeg} degrees)`, () => {
      const q = row.qDeg * DEG;
      if (row.model === 'trammel') {
        const p = trammelAt({ a: row.a!, b: row.b! }, q);
        expect(p.status).toBe('valid');
        for (const k of ['A', 'B', 'P'] as const) { near(p[k]![0], row[k]![0]); near(p[k]![1], row[k]![1]); }
        // Geometry, not the formula: the bar keeps length a + b, and P lies on it at AP = b, BP = a.
        const L = row.a! + row.b!, d = (u: readonly [number, number], v: readonly [number, number]) => Math.hypot(u[0] - v[0], u[1] - v[1]);
        near(d(p.A!, p.B!), L); near(d(p.A!, p.P!), row.b!); near(d(p.B!, p.P!), row.a!);
      } else if (row.model === 'yoke') {
        const p = yokeAt({ r: row.r! }, q);
        near(p.X!, row.X!); near(p.h!, row.h!); near(Math.hypot(p.Q![0], p.Q![1]), row.r!);
      } else {
        const p = oldhamAt({ e: row.e! }, q);
        near(p.C![0], row.C![0]); near(p.C![1], row.C![1]); near(p.s!, row.s!); near(p.t!, row.t!);
        // C really lies on both slot lines: the offset from A is along u, the offset from B is along v.
        const u: [number, number] = [Math.cos(q), Math.sin(q)], v: [number, number] = [-Math.sin(q), Math.cos(q)];
        near((p.C![0] - 0) * v[0] + (p.C![1] - 0) * v[1], 0, 1e-12);
        near((p.C![0] - row.e!) * u[0] + (p.C![1] - 0) * u[1], 0, 1e-12);
      }
    });
  }
  it('trammel loci: ellipse, circle, segments (SSOT 2.2)', () => {
    expect(locusOf({ a: 0.06, b: 0.03 })).toBe('ellipse');
    expect(locusOf({ a: 0.045, b: 0.045 })).toBe('circle');
    expect(locusOf({ a: 0, b: 0.04 })).toBe('y-segment');
    expect(locusOf({ a: 0.06, b: 0 })).toBe('x-segment');
    expect(locusOf({ a: 0.001, b: 0.001 })).toBeNull();
  });
  it('trammel width and height are 2a and 2b (chapter preset: 120 by 60 mm), at the quarter turns', () => {
    const x = { a: 0.06, b: 0.03 };
    near(trammelAt(x, 0).P![0], 0.06); near(trammelAt(x, Math.PI).P![0], -0.06);
    near(trammelAt(x, Math.PI / 2).P![1], 0.03); near(trammelAt(x, 1.5 * Math.PI).P![1], -0.03);
  });
  it('scotch yoke stroke is 2r (chapter: r = 25 mm gives 50 mm; presets 15 and 35)', () => {
    for (const r of [0.015, 0.025, 0.035]) { near(yokeStroke({ r }), 2 * r); near(yokeAt({ r }, 0).X! - yokeAt({ r }, Math.PI).X!, 2 * r); }
  });
  it('oldham centre circles the midpoint on a circle of diameter e, twice per turn; none for e = 0', () => {
    const x = { e: 0.02 };
    for (let k = 0; k <= 72; k++) {
      const c = oldhamAt(x, (TWO_PI * k) / 72).C!;
      near(Math.hypot(c[0] - 0.01, c[1]), 0.01, 1e-12);
    }
    const a = oldhamAt(x, 30 * DEG).C!, b = oldhamAt(x, 210 * DEG).C!;
    near(a[0], b[0]); near(a[1], b[1]); // the centre repeats after half a turn
    expect(oldhamOrbit(x)).toEqual({ diameter: 0.02, radius: 0.01, turnsPerShaftTurn: 2 });
    expect(oldhamOrbit({ e: 0 }).turnsPerShaftTurn).toBeNull();
    const z = oldhamAt({ e: 0 }, 45 * DEG); expect(z.C).toEqual([0, 0]); // C = A = B, no orbit and no fake offset
  });
  it('rejects invalid input: out-of-range sizes, non-finite values, angles outside 0 to 2 pi (SSOT invalid rows)', () => {
    expect(validTrammel({ a: 0.002, b: 0.002 })).toBe(false); expect(validTrammel({ a: 0, b: 0 })).toBe(false);
    expect(validTrammel({ a: -0.01, b: 0.04 })).toBe(false); expect(validTrammel({ a: 0.13, b: 0.04 })).toBe(false);
    expect(validTrammel({ a: Number.NaN, b: 0.04 })).toBe(false);
    expect(validYoke({ r: 0 })).toBe(false); expect(validYoke({ r: 0.13 })).toBe(false); expect(validYoke({ r: 0.005 })).toBe(true);
    expect(validOldham({ e: -0.001 })).toBe(false); expect(validOldham({ e: 0.041 })).toBe(false); expect(validOldham({ e: 0.04 })).toBe(true);
    expect(trammelAt({ a: 0.06, b: 0.04 }, Number.NaN).status).toBe('invalid-input');
    expect(trammelAt({ a: 0.06, b: 0.04 }, -0.1).status).toBe('invalid-input');
    expect(yokeAt({ r: 0.03 }, TWO_PI + 0.1).status).toBe('invalid-input');
    expect(oldhamAt({ e: 0.02 }, Number.POSITIVE_INFINITY).status).toBe('invalid-input');
    expect(yokeAt({ r: 0 }, 0).Q).toBeUndefined();
  });
});
