import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K06-F15 to K06-F18), computed by the independent reference script.
describe('K06 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K06-W1', 'K06-W2', 'K06-P1', 'K06-P2']); });
  it('W1: 285 m/s² toward the shaft, |α3| 1975; W2: 22.2, |α3| 215', () => {
    const a = byId(solved, 'K06-W1'), b = byId(solved, 'K06-W2');
    expect(Math.abs(num(a, 'aB') - 285)).toBeLessThan(0.6); expect(ans(a, 'dir')).toBe(0); expect(Math.abs(Math.abs(num(a, 'alpha3')) - 1975)).toBeLessThan(1);
    expect(Math.abs(num(b, 'aB') - 22.2)).toBeLessThan(0.06); expect(ans(b, 'dir')).toBe(0); expect(Math.abs(Math.abs(num(b, 'alpha3')) - 215)).toBeLessThan(1);
  });
  it('P1: 50.0 away from the shaft, |α3| 349; P2: 42.4 away, |α3| 375', () => {
    const a = byId(solved, 'K06-P1'), b = byId(solved, 'K06-P2');
    expect(Math.abs(num(a, 'aB') - 50)).toBeLessThan(0.06); expect(ans(a, 'dir')).toBe(1); expect(Math.abs(Math.abs(num(a, 'alpha3')) - 349)).toBeLessThan(1);
    expect(Math.abs(num(b, 'aB') - 42.4)).toBeLessThan(0.06); expect(ans(b, 'dir')).toBe(1); expect(Math.abs(Math.abs(num(b, 'alpha3')) - 375)).toBeLessThan(1);
  });
  it('the printed answers are marked right', () => { for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); } });
  it('worked examples: two methods, one or two sentences a step, 22 words or fewer each; W2 starts with the rev/min change', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(22); } }
    expect(byId(solved, 'K06-W2').methods![1]!.steps[0]).toBe('Change the speed first: ω2 = 300 × 2π / 60 = 31.42 rad/s.');
    expect(byId(solved, 'K06-W1').methods![1]!.steps.at(-1)).toContain('283 m/s²'); // the short formula of the SSOT table, labelled approximate
  });
});
describe('K06 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K06-T1', 'K06-T2', 'K06-T3', 'K06-T4', 'K06-T5', 'K06-T6', 'K06-T7', 'K06-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 113 toward the shaft; T2 19.3 away (the short formula 19.4 also accepted)', () => {
    const a = byId(items, 'K06-T1'), b = byId(items, 'K06-T2'); expect(num(a, 'aB')).toBeCloseTo(113, 0); expect(ans(a, 'dir')).toBe(0);
    expect(num(b, 'aB')).toBeCloseTo(19.3, 1); expect(ans(b, 'dir')).toBe(1); expect(markAll(['19.4', '1'], b.fields).allRight).toBe(true);
  });
  it('T3 173 and 104, the extended stop is larger; T4 29.6 and 14.8', () => {
    const a = byId(items, 'K06-T3'), b = byId(items, 'K06-T4'); expect(num(a, 'ext')).toBeCloseTo(173, 0); expect(num(a, 'fold')).toBeCloseTo(104, 0); expect(ans(a, 'larger')).toBe(0);
    expect(num(b, 'ext')).toBeCloseTo(29.6, 1); expect(num(b, 'fold')).toBeCloseTo(14.8, 1);
  });
  it('T5 zero at 70.7° (and 90° is refused); T6 the second statement', () => {
    const a = byId(items, 'K06-T5'); expect(num(a, 'theta')).toBeCloseTo(70.7, 1); expect(markAll(['70'], a.fields).allRight).toBe(true); expect(markAll(['289.3'], a.fields).allRight).toBe(true); expect(markAll(['291'], a.fields).allRight).toBe(true); expect(markAll(['280'], a.fields).allRight).toBe(false); // the second zero of the turn (SSOT 3.4) is accepted
    expect(markAll(['90'], a.fields).allRight).toBe(false); expect(ans(byId(items, 'K06-T6'), 'where')).toBe(1);
  });
  it('T7 yes, 0.41 percent; T8 no, 3.64 percent', () => {
    const a = byId(items, 'K06-T7'), b = byId(items, 'K06-T8'); expect(ans(a, 'yes')).toBe(0); expect(num(a, 'share')).toBeCloseTo(0.41, 2); expect(ans(b, 'yes')).toBe(1); expect(num(b, 'share')).toBeCloseTo(3.64, 2);
  });
  it('each sentence of a prompt and a slip is 30 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
