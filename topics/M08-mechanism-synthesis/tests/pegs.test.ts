// pegs.ts: the small pure functions the written sections add on top of the M08 model (what a peg on one centre line can do, the
// centre line as an equation, how many pegs carry a blade, the miss for each millimetre of peg error).
// Checked against the independent reference (tests/content-reference.json, exact fractions, no production import) and against
// cases worked by hand here. model.ts itself is unchanged, and this file says so by listing its exports.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as model from '../model';
import type { Blade, Pt } from '../model';
import { carries, equalReachLine, missRate, onCentreLine, pegCount, pegOnLine, reach } from '../pegs';

type P2 = readonly [number, number];
interface PegRef { at: P2; carries: string; toA1: number; toA2: number }
interface Ref { input: { A1: P2; B1: P2; A2: P2; B2: P2 }; expected: { rawA: number[]; rawB: number[]; pivots: string; pivot?: P2; rate?: number; size: number; peg?: PegRef; pegs?: PegRef[] } }
const reference = JSON.parse(readFileSync(fileURLToPath(new URL('./content-reference.json', import.meta.url)), 'utf8')) as { cases: Record<string, Ref & { input: { kind: string } }> };
const blades = Object.entries(reference.cases).filter(([, c]) => c.input.kind === 'blade');
const m = (p: P2): Pt => [p[0] / 1000, p[1] / 1000];
const bladeOf = (c: Ref['input']): Blade => ({ A1: m(c.A1), B1: m(c.B1), A2: m(c.A2), B2: m(c.B2) });
// A blade worked by hand: a quarter turn anticlockwise about the origin. A (0.03, 0) goes to (0, 0.03), B (0.05, 0) to (0, 0.05).
const quarter: Blade = { A1: [0.03, 0], B1: [0.05, 0], A2: [0, 0.03], B2: [0, 0.05] };

describe('M08 pegs: the model is unchanged', () => {
  it('model.ts exports what it exported before the written sections', () => {
    expect(Object.keys(model).sort()).toEqual(['centreLine', 'landing', 'miss', 'missFormula', 'offLine', 'pivotOf', 'rotateAbout', 'turnAngle', 'validBlade']);
  });
});

describe('M08 pegs: a peg and one mark', () => {
  it('reach is the straight distance', () => {
    expect(reach([0, 0], [0.03, 0.04])).toBeCloseTo(0.05, 12); expect(reach([0.01, 0.01], [0.01, 0.01])).toBe(0);
  });
  it('a peg is on the centre line of a move only if it is equally far from both ends', () => {
    expect(onCentreLine([0.02, 0.02], quarter.A1, quarter.A2)).toBe(true);
    expect(onCentreLine([0.02, 0.021], quarter.A1, quarter.A2)).toBe(false);
    expect(reach([0.02, 0.02], quarter.A1)).toBeCloseTo(reach([0.02, 0.02], quarter.A2), 12);
  });
  it('pegOnLine puts a peg t along the centre line, positive to the left of the move, and its arm follows Pythagoras', () => {
    // A move of 0.08 m to the right: the centre line is upright through (0.04, 0); left of the move is up.
    const from: Pt = [0, 0], to: Pt = [0.08, 0], p = pegOnLine(from, to, 0.03);
    expect(p[0]).toBeCloseTo(0.04, 12); expect(p[1]).toBeCloseTo(0.03, 12);
    expect(reach(p, from)).toBeCloseTo(0.05, 12); expect(reach(p, to)).toBeCloseTo(0.05, 12);
    expect(pegOnLine(from, to, -0.03)[1]).toBeCloseTo(-0.03, 12);
    for (const t of [-0.07, 0, 0.011, 0.2]) { const q = pegOnLine([0.012, -0.03], [-0.02, 0.017], t); expect(onCentreLine(q, [0.012, -0.03], [-0.02, 0.017])).toBe(true); expect(reach(q, [0.012, -0.03])).toBeCloseTo(Math.hypot(reach([0.012, -0.03], [-0.02, 0.017]) / 2, t), 12); }
  });
  it('equalReachLine is the centre line as a x + b y = c: every reference line, and its own two ends are equally far from any point on it', () => {
    for (const [id, c] of blades) {
      const a = equalReachLine(c.input.A1, c.input.A2), b = equalReachLine(c.input.B1, c.input.B2);
      expect([a.a, a.b, a.c], id).toEqual(c.expected.rawA); expect([b.a, b.b, b.c], id).toEqual(c.expected.rawB);
    }
    const e = equalReachLine([1, 2], [5, 4]); // by hand: 8x + 4y = 25 + 16 - 1 - 4 = 36
    expect(e).toEqual({ a: 8, b: 4, c: 36 });
    const on: Pt = [3, 3]; // the middle of the move: 24 + 12 = 36
    expect(e.a * on[0] + e.b * on[1]).toBe(e.c); expect(reach(on, [1, 2])).toBeCloseTo(reach(on, [5, 4]), 12);
    expect(blades.length).toBe(19);
  });
});

describe('M08 pegs: a peg and the blade', () => {
  it('carries says which marks a peg can take to their targets: both only at the pivot', () => {
    expect(carries(quarter, [0, 0])).toBe('both');
    expect(carries(quarter, [0.02, 0.021])).toBe('neither');
    // The marks of this blade lie on one line through the pivot, so both centre lines are the line y = x. A peg on it that is not
    // the pivot is equally far from both places of each mark, yet it does not carry the blade: the model's miss there is not zero.
    expect(onCentreLine([0.02, 0.02], quarter.A1, quarter.A2) && onCentreLine([0.02, 0.02], quarter.B1, quarter.B2)).toBe(true);
    expect(model.miss(quarter, [0.02, 0.02]).A).toBeGreaterThan(0.01);
    expect(carries(quarter, [0.02, 0.02])).toBe('each');
    // A blade whose marks are not in line with the pivot: a quarter turn about the origin of A (0.03, 0) and B (0.03, 0.02).
    const offset: Blade = { A1: [0.03, 0], B1: [0.03, 0.02], A2: [0, 0.03], B2: [-0.02, 0.03] };
    expect(carries(offset, [0, 0])).toBe('both'); expect(carries(offset, [0.02, 0.02])).toBe('A'); expect(carries(offset, [0.005, 0.025])).toBe('B'); expect(carries(offset, [0.02, 0.01])).toBe('neither');
    const pegs = blades.flatMap(([id, c]) => [...(c.expected.peg ? [c.expected.peg] : []), ...(c.expected.pegs ?? [])].map((p) => [id, c, p] as const));
    for (const [id, c, p] of pegs) expect(carries(bladeOf(c.input), m(p.at)), id).toBe(p.carries);
    expect(new Set(pegs.map(([, , p]) => p.carries))).toEqual(new Set(['A', 'B', 'neither']));
    for (const [id, c] of blades) if (c.expected.pivot) expect(carries(bladeOf(c.input), m(c.expected.pivot)), id).toBe('both');
  });
  it('pegCount is one for a blade that turns, none for a blade that slides, invalid for a blade that changes length', () => {
    for (const [id, c] of blades) expect(pegCount(bladeOf(c.input)), id).toBe(c.expected.pivots);
    expect(blades.filter(([, c]) => c.expected.pivots === 'none').map(([id]) => id)).toEqual(['figure-slide', 'M08-P028']);
    expect(pegCount(quarter)).toBe('one');
    expect(pegCount({ ...quarter, B2: [0, 0.06] })).toBe('invalid');
    expect(pegCount({ A1: [0, 0], B1: [0.02, 0], A2: [0.01, 0.01], B2: [0.03, 0.01] })).toBe('none');
  });
  it('missRate is the miss for one unit of peg error, 2 sin(turn / 2), and there is none for a blade that slides', () => {
    expect(missRate(quarter)).toBeCloseTo(Math.SQRT2, 12);
    for (const [id, c] of blades) {
      const r = missRate(bladeOf(c.input));
      if (c.expected.pivots === 'none') expect(r, id).toBeNull();
      else { expect(r, id).toBeCloseTo(c.expected.rate!, 9); expect(r, id).toBeCloseTo(2 * Math.sin((c.expected.size * Math.PI) / 360), 9); }
    }
    // It is a rate: the model's own miss for a peg 3 mm from the pivot is three times the miss for 1 mm.
    const C = model.pivotOf(quarter)!, at = (d: number): Pt => [C[0] + d, C[1]];
    expect(model.miss(quarter, at(0.003)).A).toBeCloseTo(3 * model.miss(quarter, at(0.001)).A, 12);
    expect(model.miss(quarter, at(0.001)).A).toBeCloseTo(missRate(quarter)! * 0.001, 12);
  });
});
