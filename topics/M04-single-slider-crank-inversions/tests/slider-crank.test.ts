import { describe, expect, it } from 'vitest';
import reference from './reference-frame.json';
import { queryAt, runOf, TWO_PI, validateInput } from '../model';
import type { SliderCrankInput } from '../model';

const DEG = Math.PI / 180, TOL = 1e-10, ang = (a: number, b: number) => Math.abs(((a - b + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI);
const inp = (r: number, l: number, e: number, branch: 1 | -1): SliderCrankInput => ({ r, l, e, branch });

describe('M04 frame-fixed slider-crank against the independent 60-digit reference', () => {
  for (const row of reference.poses) {
    it(`pose ${row.id}`, () => {
      const q = queryAt(inp(row.r, row.l, row.e, row.b as 1 | -1), row.qDeg * DEG);
      expect(q.status).toBe(row.status);
      if (row.status !== 'valid') return;
      expect(Math.abs(q.x! - row.x!)).toBeLessThan(TOL + 1e-8 * Math.abs(row.x!));
      expect(Math.abs(q.D! - row.D!)).toBeLessThan(1e-12 + 1e-8 * Math.abs(row.D!));
      expect(Math.abs(q.h! - row.h!)).toBeLessThan(TOL);
      expect(Math.abs(q.theta3! / DEG - row.theta3Deg!)).toBeLessThan(1e-8);
      // The rod really has length l and B really lies on the guide line (closure, independent of the formula).
      const dx = q.B![0] - q.A![0], dy = q.B![1] - q.A![1];
      expect(Math.abs(Math.hypot(dx, dy) - row.l)).toBeLessThan(1e-12);
      expect(q.B![1]).toBe(row.e);
    });
  }
  for (const row of reference.runs) {
    it(`run ${row.id}: dead centres and stroke`, () => {
      const run = runOf(inp(row.r, row.l, row.e, row.b as 1 | -1));
      expect(run.classification).toBe('regular');
      expect(Math.abs(run.xMin! - row.xMin)).toBeLessThan(1e-9);
      expect(Math.abs(run.xMax! - row.xMax)).toBeLessThan(1e-9);
      expect(Math.abs(run.stroke! - row.stroke)).toBeLessThan(1e-12);
      // The extreme angles are where the model's own pose reaches the extremes; the reference found them by search.
      expect(ang(run.qMax!, row.qMaxDeg * DEG)).toBeLessThan(2e-7);
      expect(ang(run.qMin!, row.qMinDeg * DEG)).toBeLessThan(2e-7);
      expect(Math.abs(queryAt(inp(row.r, row.l, row.e, row.b as 1 | -1), run.qMax!).x! - run.xMax!)).toBeLessThan(1e-12);
      expect(Math.abs(queryAt(inp(row.r, row.l, row.e, row.b as 1 | -1), run.qMin!).x! - run.xMin!)).toBeLessThan(1e-12);
    });
  }
  it('centred stroke is exactly twice the crank length for any rod longer than the crank', () => {
    for (const [r, l] of [[0.03, 0.14], [0.04, 0.14], [0.05, 0.14], [0.04, 0.06], [0.02, 0.3]] as [number, number][]) expect(runOf(inp(r, l, 0, 1)).stroke).toBeCloseTo(2 * r, 14);
  });
  it('whole-run classes and policy rows from the SSOT ledger', () => {
    expect(runOf(inp(0.1, 0.06, 0, 1)).classification).toBe('event-limited');              // F05
    expect(runOf(inp(0.02, 0.04, 0.08, 1)).classification).toBe('infeasible');             // F19 (|e| > r + l)
    expect(runOf(inp(0.03125, 0.046875, 0.079, 1)).classification).toBe('infeasible');    // F28
    // F25 (e = r + l to within 3.5e-18 m) is NOT claimed: the SSOT decides it with exact binary64 expansions, this preview uses ordinary doubles.
    expect(runOf(inp(0.06, 0.06, 0, 1)).classification).toBe('event-limited');             // F07 (r = l)
    expect(runOf(inp(0.05, 0.15, 0, 1)).classification).toBe('regular');
  });
  it('tangent poses: roots meet and the slider position is the crank projection (F06, F07, F08)', () => {
    const f06 = queryAt(inp(0.1, 0.06, 0, 1), Math.asin(0.6));
    expect(f06.status).toBe('tangent'); expect(Math.abs(f06.x! - 0.08)).toBeLessThan(1e-12);
    expect(Math.asin(0.6) / DEG).toBeCloseTo(36.869897645844, 10);
    const f07 = queryAt(inp(0.06, 0.06, 0, 1), Math.PI / 2);
    expect(f07.status).toBe('tangent'); expect(Math.abs(f07.x!)).toBeLessThan(1e-12);
    const f08 = queryAt(inp(0.03125, 0.046875, 0.078125, 1), Math.PI / 2);
    expect(f08.status).toBe('tangent'); expect(f08.x!).toBeCloseTo(0, 12);
  });
  it('an unreachable crank angle is infeasible and returns no slider position (F05 at 90 degrees)', () => {
    const q = queryAt(inp(0.1, 0.06, 0, 1), Math.PI / 2);
    expect(q.status).toBe('infeasible'); expect(q.x).toBeUndefined(); expect(q.B).toBeUndefined();
  });
  it('rejects invalid input (F20, F21 policy rows)', () => {
    expect(validateInput(inp(0, 0.15, 0, 1))).toBe(false);
    expect(queryAt(inp(0, 0.15, 0, 1), 0).status).toBe('invalid-input');
    expect(queryAt(inp(0.05, 0.15, 0, 1), Number.NaN).status).toBe('invalid-input');
    expect(queryAt(inp(0.05, 0.15, 0, 1), TWO_PI + 0.1).status).toBe('invalid-input');
    expect(queryAt(inp(0.05, 0.15, 0, 1), -0.1).status).toBe('invalid-input');
    expect(queryAt({ r: 0.05, l: 0.15, e: 0, branch: 0 as unknown as 1 }, 0).status).toBe('invalid-input');
    expect(runOf(inp(0.05, 0.15, 0.2, 1)).classification).toBe('invalid-input');
  });
  it('closure over a seeded sweep: rod length and guide line hold at every sample', () => {
    let s = 20241216; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
    let checked = 0;
    for (let k = 0; k < 400; k++) {
      const r = 0.02 + rnd() * 0.1, l = 0.04 + rnd() * 0.26, e = (rnd() - 0.5) * 0.16, b: 1 | -1 = rnd() < 0.5 ? 1 : -1, q = rnd() * TWO_PI;
      const p = queryAt(inp(r, l, e, b), q);
      if (p.status !== 'valid') continue;
      checked++;
      expect(Math.abs(Math.hypot(p.B![0] - p.A![0], p.B![1] - p.A![1]) - l)).toBeLessThan(1e-12);
      expect(p.B![1]).toBe(e);
    }
    expect(checked).toBeGreaterThan(200);
  });
});
