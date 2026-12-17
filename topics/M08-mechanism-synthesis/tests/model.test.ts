import { describe, expect, it } from 'vitest';
import reference from './reference.json';
import { centreLine, landing, miss, missFormula, offLine, pivotOf, rotateAbout, turnAngle, validBlade } from '../model';
import type { Blade, Pt } from '../model';

const MM = 1e-3, DEG = Math.PI / 180;
const m = (p: readonly number[]): Pt => [p[0]! * MM, p[1]! * MM];
type Ref = typeof reference.source;
const blade = (r: Ref): Blade => ({ A1: m(r.A1), B1: m(r.B1), A2: m(r.A2), B2: m(r.B2) });
const near = (a: number, b: number, tol = 1e-12) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('M08 model against the exact rational reference (complex-number centre formula, no bisectors)', () => {
  for (const [name, r] of Object.entries(reference) as [string, Ref][]) {
    it(`${name}: the crossing of the two centre lines is the exact pivot, and the turn is the exact angle`, () => {
      const b = blade(r), c = pivotOf(b)!;
      near(c[0], r.pivot[0]! * MM); near(c[1], r.pivot[1]! * MM);
      near(turnAngle(b), Math.atan2(r.sin, r.cos));
    });
    it(`${name}: landing points and misses match the exact values for seven pegs`, () => {
      const b = blade(r), psi = turnAngle(b);
      for (const p of r.pegs) {
        const L = landing(b, m(p.peg), psi), mi = miss(b, m(p.peg));
        near(L.A[0], p.landA[0]! * MM); near(L.A[1], p.landA[1]! * MM); near(L.B[0], p.landB[0]! * MM); near(L.B[1], p.landB[1]! * MM);
        near(mi.A, p.missA * MM); near(mi.B, p.missB * MM);
        // after the full turn both marks miss by the same distance, 2 sin(theta/2) d
        near(mi.A, mi.B); near(mi.A, missFormula(b, m(p.peg))!);
      }
    });
  }
  it('the chapter case: A1(20,0) B1(20,30) -> A2(0,20) B2(-30,20) mm turns 90 degrees about (0,0)', () => {
    const b = blade(reference.source);
    near(turnAngle(b) / DEG, 90, 1e-9); const c = pivotOf(b)!; near(c[0], 0); near(c[1], 0);
    expect(miss(b, [0, 0]).A).toBeLessThan(1e-12);
  });
});

describe('M08 model: centre lines and boundaries', () => {
  it('a centre line holds exactly the points equally far from the two ends, and the pivot is on both', () => {
    const b = blade(reference.tilt), La = centreLine(b.A1, b.A2), Lb = centreLine(b.B1, b.B2), c = pivotOf(b)!;
    near(offLine(La, c), 0); near(offLine(Lb, c), 0);
    for (const X of [[0.01, 0.02], [-0.03, 0.04], [0.05, -0.01]] as Pt[]) {
      const dA1 = Math.hypot(X[0] - b.A1[0], X[1] - b.A1[1]), dA2 = Math.hypot(X[0] - b.A2[0], X[1] - b.A2[1]);
      expect(Math.sign(offLine(La, X))).toBe(Math.sign(dA1 - dA2)); // positive on the side of A2: the end the point is nearer to
    }
  });
  it('a pivot on the A centre line only lands A on its target at some turn, but the blade then points the wrong way', () => {
    const b = blade(reference.source), La = centreLine(b.A1, b.A2);
    const P: Pt = [La.mid[0] + 0.02 * -La.n[1], La.mid[1] + 0.02 * La.n[0]]; // slide along the line
    near(offLine(La, P), 0);
    const dist1 = Math.hypot(P[0] - b.A1[0], P[1] - b.A1[1]), dist2 = Math.hypot(P[0] - b.A2[0], P[1] - b.A2[1]);
    near(dist1, dist2);
    // some turn carries A1 to A2 about P ...
    const psi = Math.atan2(b.A2[1] - P[1], b.A2[0] - P[0]) - Math.atan2(b.A1[1] - P[1], b.A1[0] - P[0]);
    const a = rotateAbout(P, b.A1, psi); near(a[0], b.A2[0]); near(a[1], b.A2[1]);
    // ... but B misses unless P is the pivot
    const B = rotateAbout(P, b.B1, psi); expect(Math.hypot(B[0] - b.B2[0], B[1] - b.B2[1])).toBeGreaterThan(1e-3);
  });
  it('a pure slide (parallel centre lines) has no pivot', () => {
    const slide: Blade = { A1: [0, 0], B1: [0.03, 0], A2: [0.02, 0.01], B2: [0.05, 0.01] };
    expect(validBlade(slide)).toBe(true); expect(pivotOf(slide)).toBeNull(); near(turnAngle(slide), 0);
  });
  it('both marks on one line through the pivot: the centre lines coincide, the pivot is still found (Codex P2 on PR 60)', () => {
    const b: Blade = { A1: [0.02, 0], B1: [0.04, 0], A2: [0, 0.02], B2: [0, 0.04] };
    expect(validBlade(b)).toBe(true); near(turnAngle(b) / DEG, 90, 1e-9);
    const c = pivotOf(b)!; near(c[0], 0); near(c[1], 0);
    const half: Blade = { A1: [0.02, 0], B1: [0.04, 0], A2: [-0.02, 0], B2: [-0.04, 0] }; // half turn about the origin
    const h = pivotOf(half)!; near(h[0], 0); near(h[1], 0);
    near(missFormula(b, [0.01, 0.01])!, 2 * Math.sin(Math.PI / 4) * Math.hypot(0.01, 0.01));
  });
  it('invalid blades are refused: a stretched blade, a mark that does not move, a non-finite number', () => {
    expect(pivotOf({ A1: [0, 0], B1: [0.03, 0], A2: [0, 0.02], B2: [0, 0.06] })).toBeNull();
    expect(validBlade({ A1: [0, 0], B1: [0.03, 0], A2: [0, 0], B2: [0.03, 0] })).toBe(false);
    expect(validBlade({ A1: [0, 0], B1: [0.03, NaN], A2: [0, 0.02], B2: [-0.03, 0.02] })).toBe(false);
  });
  it('the turn is signed: a clockwise move gives a negative angle and the same pivot rule', () => {
    const b: Blade = { A1: [0.02, 0], B1: [0.02, 0.03], A2: [0, -0.02], B2: [0.03, -0.02] }; // 90 degrees clockwise about the origin
    near(turnAngle(b) / DEG, -90, 1e-9); const c = pivotOf(b)!; near(c[0], 0); near(c[1], 0);
  });
});
