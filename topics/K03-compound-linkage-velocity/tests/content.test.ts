import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K03-F11 to K03-F14), computed by the independent reference script.
describe('K03 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K03-W1', 'K03-W2', 'K03-P1', 'K03-P2']); });
  it('W1 (K03-F11): pin 0.3142, along 0.108 toward the pivot, across 0.295, ω_L 1.014, ram 0.180 cutting, rod +0.116', () => {
    const p = byId(solved, 'K03-W1'); expect(num(p, 'pin')).toBeCloseTo(0.3142, 4); expect(num(p, 'along')).toBeCloseTo(0.108, 3); expect(ans(p, 'alongDir')).toBe(0);
    expect(num(p, 'across')).toBeCloseTo(0.295, 3); expect(num(p, 'wl')).toBeCloseTo(1.014, 3); expect(num(p, 'ram')).toBeCloseTo(0.1801, 4); expect(ans(p, 'ramDir')).toBe(0); expect(num(p, 'wrod')).toBeCloseTo(0.1162, 4);
  });
  it('W2 (K03-F12): pin 0.377, along 0.2062 away, across 0.3156, ω_L 1.017, ram 0.2977 cutting, rod -0.1565', () => {
    const p = byId(solved, 'K03-W2'); expect(num(p, 'pin')).toBeCloseTo(0.377, 3); expect(num(p, 'along')).toBeCloseTo(0.2062, 4); expect(ans(p, 'alongDir')).toBe(1);
    expect(num(p, 'across')).toBeCloseTo(0.3156, 4); expect(num(p, 'wl')).toBeCloseTo(1.017, 3); expect(num(p, 'ram')).toBeCloseTo(0.2977, 4); expect(ans(p, 'ramDir')).toBe(0); expect(num(p, 'wrod')).toBeCloseTo(-0.1565, 4);
  });
  it('P1 (K03-F13): pin 0.48, along 0.3511 toward, across 0.3273, ω_L -1.596, ram 0.4622 returning', () => {
    const p = byId(solved, 'K03-P1'); expect(num(p, 'pin')).toBeCloseTo(0.48, 3); expect(num(p, 'along')).toBeCloseTo(0.3511, 4); expect(ans(p, 'alongDir')).toBe(0);
    expect(num(p, 'across')).toBeCloseTo(0.3273, 4); expect(num(p, 'wl')).toBeCloseTo(-1.596, 3); expect(num(p, 'ram')).toBeCloseTo(0.4622, 4); expect(ans(p, 'ramDir')).toBe(1);
  });
  it('P2 (K03-F14): pin 0.377, along 0.269 away, across 0.2641, ω_L -2.356, ram 0.4959 returning', () => {
    const p = byId(solved, 'K03-P2'); expect(num(p, 'pin')).toBeCloseTo(0.377, 3); expect(num(p, 'along')).toBeCloseTo(0.269, 3); expect(ans(p, 'alongDir')).toBe(1);
    expect(num(p, 'across')).toBeCloseTo(0.2641, 4); expect(num(p, 'wl')).toBeCloseTo(-2.356, 3); expect(num(p, 'ram')).toBeCloseTo(0.4959, 4); expect(ans(p, 'ramDir')).toBe(1);
  });
  it('the printed answers are marked right', () => {
    for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); }
  });
  it('worked examples: two methods, one or two sentences a step, each 22 words or fewer; W1 starts the equations with the speed change', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(22); } }
    expect(byId(solved, 'K03-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω = 30 × 2π / 60 = 3.14 rad/s.');
  });
});
describe('K03 assessment items against the SSOT answers', () => {
  it('has the six items: two for each objective', () => { expect(items.map((p) => p.id)).toEqual(['K03-T1', 'K03-T2', 'K03-T3', 'K03-T4', 'K03-T5', 'K03-T6']); for (const lo of ['LO1', 'LO2', 'LO3']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 the order (b), (d), (c), (a) is the first option; T2 the rod pin P', () => { expect(ans(byId(items, 'K03-T1'), 'order')).toBe(0); expect((byId(items, 'K03-T1').fields[0] as unknown as { options: string[] }).options[0]).toBe('(b), (d), (c), (a)'); expect(ans(byId(items, 'K03-T2'), 'next')).toBe(1); });
  it('T3: pin 0.335, along 0.166 away, across 0.291, ω_L 1.02', () => {
    const p = byId(items, 'K03-T3'); expect(num(p, 'pin')).toBeCloseTo(0.335, 3); expect(num(p, 'along')).toBeCloseTo(0.166, 3); expect(ans(p, 'alongDir')).toBe(1); expect(num(p, 'across')).toBeCloseTo(0.291, 3); expect(num(p, 'wl')).toBeCloseTo(1.02, 2);
  });
  it('T4: pin 0.27, along 0.166 toward, across 0.213, ω_L -2.13 (clockwise)', () => {
    const p = byId(items, 'K03-T4'); expect(num(p, 'pin')).toBeCloseTo(0.27, 3); expect(num(p, 'along')).toBeCloseTo(0.166, 3); expect(ans(p, 'alongDir')).toBe(0); expect(num(p, 'across')).toBeCloseTo(0.213, 3); expect(num(p, 'wl')).toBeCloseTo(-2.13, 2);
  });
  it('T5: mid-cut 1.05, mid-return 2.09, ratio 2', () => { const p = byId(items, 'K03-T5'); expect(num(p, 'cut')).toBeCloseTo(1.05, 2); expect(num(p, 'back')).toBeCloseTo(2.09, 2); expect(num(p, 'ratio')).toBeCloseTo(2, 12); });
  it('T6: cutting 0.215, return 0.503, ratio 2.33', () => { const p = byId(items, 'K03-T6'); expect(num(p, 'cut')).toBeCloseTo(0.215, 3); expect(num(p, 'back')).toBeCloseTo(0.503, 3); expect(num(p, 'ratio')).toBeCloseTo(2.33, 2); });
  it('each sentence of a prompt and a slip is 40 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(40); });
});
