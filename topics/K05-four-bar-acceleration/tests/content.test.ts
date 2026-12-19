import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K05-F11 to K05-F14), computed by the independent reference script.
describe('K05 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K05-W1', 'K05-W2', 'K05-P1', 'K05-P2']); });
  const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
  it('W1: a_A 3.00, a_B 1.52 all along the path, α3 +3.61, α4 -21.7', () => { const p = byId(solved, 'K05-W1'); close(num(p, 'aA'), 3, 0.005); close(num(p, 'aB'), 1.52, 0.005); close(num(p, 'aBn'), 0, 1e-6); close(num(p, 'aBt'), 1.52, 0.005); close(num(p, 'alpha3'), 3.61, 0.005); close(num(p, 'alpha4'), -21.7, 0.05); });
  it('W2: a_A 3.20, a_B 4.51 (toward the pivot 0.0963, along the path 4.50), α3 +20.9, α4 +45.0', () => { const p = byId(solved, 'K05-W2'); close(num(p, 'aA'), 3.2, 0.005); close(num(p, 'aB'), 4.51, 0.005); close(num(p, 'aBn'), 0.0963, 0.0005); close(num(p, 'aBt'), 4.5, 0.005); close(num(p, 'alpha3'), 20.9, 0.05); close(num(p, 'alpha4'), 45, 0.05); });
  it('P1: a_A 3.35, a_B 4.75, α3 +13.6, α4 +47.5', () => { const p = byId(solved, 'K05-P1'); close(num(p, 'aA'), 3.35, 0.005); close(num(p, 'aB'), 4.75, 0.005); close(num(p, 'alpha3'), 13.6, 0.05); close(num(p, 'alpha4'), 47.5, 0.05); });
  it('P2: a_A 5.76, a_B 4.29 (toward the pivot 1.75, along the path 3.91), α3 +35.2, α4 +48.9', () => { const p = byId(solved, 'K05-P2'); close(num(p, 'aA'), 5.76, 0.005); close(num(p, 'aB'), 4.29, 0.005); close(num(p, 'aBn'), 1.75, 0.005); close(num(p, 'aBt'), 3.91, 0.005); close(num(p, 'alpha3'), 35.2, 0.05); close(num(p, 'alpha4'), 48.9, 0.05); });
  it('the printed answers are marked right', () => { for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); } });
  it('worked examples: two methods, one or two sentences a step, 24 words or fewer each; W1 says the rocker is not turning', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(3); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(24); } }
    expect(byId(solved, 'K05-W1').methods![1]!.steps.join(' ')).toContain('The rocker is not turning at this instant');
  });
});
describe('K05 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K05-T1', 'K05-T2', 'K05-T3', 'K05-T4', 'K05-T5', 'K05-T6', 'K05-T7', 'K05-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 6.48, 1.35, 6.62; T2 3 and 0.96 against the motion', () => {
    const a = byId(items, 'K05-T1'), b = byId(items, 'K05-T2'); expect(num(a, 'n')).toBeCloseTo(6.48, 2); expect(num(a, 't')).toBeCloseTo(1.35, 2); expect(num(a, 'a')).toBeCloseTo(6.62, 2);
    expect(num(b, 'n')).toBeCloseTo(3, 6); expect(num(b, 't')).toBeCloseTo(0.96, 6); expect(ans(b, 'dir')).toBe(1);
  });
  it('T3 the second statement; T4 the second statement', () => { expect(ans(byId(items, 'K05-T3'), 'which')).toBe(1); expect(ans(byId(items, 'K05-T4'), 'which')).toBe(1); });
  it('T5 a_B 3.72, α3 +32.7, α4 +49.1; T6 a_B 1.14, α3 +7.11, α4 -13.4', () => {
    const a = byId(items, 'K05-T5'), b = byId(items, 'K05-T6'); expect(num(a, 'aB')).toBeCloseTo(3.72, 2); expect(num(a, 'alpha3')).toBeCloseTo(32.7, 1); expect(num(a, 'alpha4')).toBeCloseTo(49.1, 1);
    expect(num(b, 'aB')).toBeCloseTo(1.14, 2); expect(num(b, 'alpha3')).toBeCloseTo(7.11, 2); expect(num(b, 'alpha4')).toBeCloseTo(-13.4, 1);
  });
  it('T7 4.6 m/s² (2.05 × 2.25); T8 the first statement', () => { expect(num(byId(items, 'K05-T7'), 'aB')).toBeCloseTo(4.6, 1); expect(ans(byId(items, 'K05-T8'), 'which')).toBe(0); });
  it('each sentence of a prompt and a slip is 30 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
