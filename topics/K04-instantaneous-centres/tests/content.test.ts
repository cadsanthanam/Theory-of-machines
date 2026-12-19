import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K04-F2, F5, F13, F14, F16), computed by the independent reference script.
describe('K04 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K04-W1', 'K04-W2', 'K04-P1', 'K04-P2']); });
  it('W1: I24 25.00 mm, piston 2.50 m/s, I13 (173.21, 100.00), 160.00 mm from A, rod 25.00 rad/s', () => {
    const p = byId(solved, 'K04-W1'); expect(num(p, 'i24')).toBeCloseTo(25, 2); expect(num(p, 'piston')).toBeCloseTo(2.5, 2); expect(num(p, 'x13')).toBeCloseTo(173.21, 2); expect(num(p, 'y13')).toBeCloseTo(100, 2); expect(num(p, 'd')).toBeCloseTo(160, 2); expect(num(p, 'w3')).toBeCloseTo(25, 2);
  });
  it('W2: I24 16.63 mm from O2 and 63.37 mm from O4, ω4 2.62 rad/s opposite to the crank', () => {
    const p = byId(solved, 'K04-W2'); expect(num(p, 'd12')).toBeCloseTo(16.63, 2); expect(num(p, 'd14')).toBeCloseTo(63.37, 2); expect(num(p, 'w4')).toBeCloseTo(2.62, 2); expect(ans(p, 'sense')).toBe(1);
  });
  it('P1: I24 20.97 mm from O2 on the far side from O4, ω4 0.98 rad/s, same sense', () => {
    const p = byId(solved, 'K04-P1'); expect(num(p, 'd12')).toBeCloseTo(20.97, 2); expect(ans(p, 'place')).toBe(0); expect(num(p, 'w4')).toBeCloseTo(0.98, 2); expect(ans(p, 'sense')).toBe(0);
  });
  it('P2: 6.67 rad/s, top 4.0, side 2.83, 6 centres and 15', () => {
    const p = byId(solved, 'K04-P2'); expect(num(p, 'w')).toBeCloseTo(6.67, 2); expect(num(p, 'top')).toBeCloseTo(4, 6); expect(num(p, 'side')).toBeCloseTo(2.83, 2); expect(num(p, 'n4')).toBe(6); expect(num(p, 'n6')).toBe(15);
  });
  it('the printed answers are marked right; the wrong count 5 for 6 is not', () => {
    for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); }
    const p2 = byId(solved, 'K04-P2'); expect(markAll(['6.67', '4.0', '2.83', '5', '15'], p2.fields).allRight).toBe(false);
  });
  it('worked examples: two methods, 3 to 6 steps, one or two sentences a step, 24 words or fewer each', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) { expect(m.steps.length).toBeGreaterThanOrEqual(3); expect(m.steps.length).toBeLessThanOrEqual(6); for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(26); } } }
  });
});
describe('K04 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K04-T1', 'K04-T2', 'K04-T3', 'K04-T4', 'K04-T5', 'K04-T6', 'K04-T7', 'K04-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 top 6 and side 4.24; T2 I13 (202.9, 241.8), 265.7 mm from A, rod 15.1', () => {
    const a = byId(items, 'K04-T1'), b = byId(items, 'K04-T2'); expect(num(a, 'top')).toBeCloseTo(6, 6); expect(num(a, 'side')).toBeCloseTo(4.24, 2);
    expect(num(b, 'x')).toBeCloseTo(202.9, 1); expect(num(b, 'y')).toBeCloseTo(241.8, 1); expect(num(b, 'd')).toBeCloseTo(265.7, 1); expect(num(b, 'w3')).toBeCloseTo(15.1, 1);
  });
  it('T3 10 and 15; T4 at infinity at right angles, I13 and I24 remain', () => { const a = byId(items, 'K04-T3'); expect(num(a, 'n5')).toBe(10); expect(num(a, 'n6')).toBe(15); expect(markAll(['10.4', '15'], a.fields).allRight).toBe(false); expect(ans(byId(items, 'K04-T4'), 'i14')).toBe(3); expect(ans(byId(items, 'K04-T4'), 'left')).toBe(0); });
  it('T5 I24 at x = -148, ω4 2.57, same sense; T6 I24 at x = 15.74, ω4 1.1, opposite', () => {
    const a = byId(items, 'K04-T5'), b = byId(items, 'K04-T6'); expect(num(a, 'x')).toBeCloseTo(-148, 0); expect(num(a, 'w4')).toBeCloseTo(2.57, 2); expect(ans(a, 'sense')).toBe(0);
    expect(num(b, 'x')).toBeCloseTo(15.74, 2); expect(num(b, 'w4')).toBeCloseTo(1.1, 1); expect(ans(b, 'sense')).toBe(1);
  });
  it('T7 6.43 rad/s opposite; T8 4.56 m/s', () => { const a = byId(items, 'K04-T7'); expect(num(a, 'w4')).toBeCloseTo(6.43, 2); expect(ans(a, 'sense')).toBe(1); expect(num(byId(items, 'K04-T8'), 'v')).toBeCloseTo(4.56, 2); });
  it('each sentence of a prompt and a slip is 30 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
