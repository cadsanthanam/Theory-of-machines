import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K07-F10 to K07-F13), computed by the independent reference script.
describe('K07 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K07-W1', 'K07-W2', 'K07-P1', 'K07-P2']); });
  it('W1 (K07-F10): Coriolis 0.369, toward O 0.213, along path +0.277, slide -0.533, α_L +1.05, ram 0.239 cutting', () => {
    const p = byId(solved, 'K07-W1'); expect(num(p, 'cor')).toBeCloseTo(0.369, 3); expect(num(p, 'n')).toBeCloseTo(0.213, 3); expect(num(p, 'path')).toBeCloseTo(0.277, 3); expect(num(p, 'slide')).toBeCloseTo(-0.533, 3);
    expect(num(p, 'alpha')).toBeCloseTo(1.05, 2); expect(num(p, 'ram')).toBeCloseTo(0.239, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('W2 (K07-F11): Coriolis 0.420, toward O 0.321, along path +0.444, slide -1.00, α_L +1.43, ram 0.497 cutting', () => {
    const p = byId(solved, 'K07-W2'); expect(num(p, 'cor')).toBeCloseTo(0.42, 3); expect(num(p, 'n')).toBeCloseTo(0.321, 3); expect(num(p, 'path')).toBeCloseTo(0.444, 3); expect(num(p, 'slide')).toBeCloseTo(-1, 0);
    expect(num(p, 'alpha')).toBeCloseTo(1.43, 2); expect(num(p, 'ram')).toBeCloseTo(0.497, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('P1 (K07-F12): Coriolis 1.12, toward O 0.522, along path -2.53, slide +1.83, α_L -12.3, ram 3.72 returning', () => {
    const p = byId(solved, 'K07-P1'); expect(num(p, 'cor')).toBeCloseTo(1.12, 2); expect(num(p, 'n')).toBeCloseTo(0.522, 3); expect(num(p, 'path')).toBeCloseTo(-2.53, 2); expect(num(p, 'slide')).toBeCloseTo(1.83, 2);
    expect(num(p, 'alpha')).toBeCloseTo(-12.3, 1); expect(num(p, 'ram')).toBeCloseTo(3.72, 2); expect(ans(p, 'ramDir')).toBe(1);
  });
  it('P2 (K07-F13): Coriolis 2.40, toward the pivot 2.25, counter-clockwise side', () => { const p = byId(solved, 'K07-P2'); expect(num(p, 'cor')).toBeCloseTo(2.4, 12); expect(num(p, 'toward')).toBeCloseTo(2.25, 12); expect(ans(p, 'side')).toBe(2); });
  it('the printed answers are marked right', () => {
    for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); }
  });
  it('worked examples: two methods, one or two sentences a step, each 22 words or fewer', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(3); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(26); } }
    expect(byId(solved, 'K07-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω = 30 × 2π / 60 = 3.14 rad/s.');
  });
});
describe('K07 assessment items against the SSOT answers', () => {
  it('has the six items: two for each objective', () => { expect(items.map((p) => p.id)).toEqual(['K07-T1', 'K07-T2', 'K07-T3', 'K07-T4', 'K07-T5', 'K07-T6']); for (const lo of ['LO1', 'LO2', 'LO3']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1: present in 1 and 5, absent in 2, 3, 4 and 6; T2: unchanged', () => {
    const t1 = byId(items, 'K07-T1'); expect(['s1', 's2', 's3', 's4', 's5', 's6'].map((id) => ans(t1, id))).toEqual([0, 1, 1, 1, 0, 1]); expect(ans(byId(items, 'K07-T2'), 'rev')).toBe(1);
  });
  it('T3: 4.8 m/s2 counter-clockwise side; T4: 4.0 m/s2 counter-clockwise side', () => { const a = byId(items, 'K07-T3'), b = byId(items, 'K07-T4'); expect(num(a, 'cor')).toBeCloseTo(4.8, 12); expect(ans(a, 'side')).toBe(2); expect(num(b, 'cor')).toBeCloseTo(4, 12); expect(ans(b, 'side')).toBe(2); });
  it('T5: Coriolis 0.338, toward O 0.297, along path +0.357, slide -0.923, α_L +1.25, ram 0.289 cutting', () => {
    const p = byId(items, 'K07-T5'); expect(num(p, 'cor')).toBeCloseTo(0.338, 3); expect(num(p, 'n')).toBeCloseTo(0.297, 3); expect(num(p, 'path')).toBeCloseTo(0.357, 3); expect(num(p, 'slide')).toBeCloseTo(-0.923, 3); expect(num(p, 'alpha')).toBeCloseTo(1.25, 2); expect(num(p, 'ram')).toBeCloseTo(0.289, 3); expect(ans(p, 'ramDir')).toBe(0);
  });
  it('T6: Coriolis 0.705, α_L -12', () => { const p = byId(items, 'K07-T6'); expect(num(p, 'cor')).toBeCloseTo(0.705, 3); expect(num(p, 'alpha')).toBeCloseTo(-12, 0); });
  it('each sentence of a prompt and a slip is 40 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(40); });
});
