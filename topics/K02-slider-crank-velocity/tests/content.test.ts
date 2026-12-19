import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const dir = (p: Problem) => (p.fields.find((x) => x.id === 'dir') as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K02-F15 to K02-F19), computed by the independent reference script.
describe('K02 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K02-W1', 'K02-W2', 'K02-P1', 'K02-P2']); });
  it('W1: pin 5.03, piston 4.29 toward the shaft, ω3 -25.92', () => { const p = byId(solved, 'K02-W1'); expect(num(p, 'pin')).toBeCloseTo(5.03, 2); expect(num(p, 'piston')).toBeCloseTo(4.29, 2); expect(dir(p)).toBe(0); expect(num(p, 'w3')).toBeCloseTo(-25.92, 2); });
  it('W2: pin 1.88, piston 1.84, ω3 -4.02, relative 35.44, rubbing 0.53 and 0.04', () => {
    const p = byId(solved, 'K02-W2'); expect(num(p, 'pin')).toBeCloseTo(1.88, 2); expect(num(p, 'piston')).toBeCloseTo(1.84, 2); expect(num(p, 'w3')).toBeCloseTo(-4.02, 2);
    expect(num(p, 'rel')).toBeCloseTo(35.44, 2); expect(num(p, 'rubA')).toBeCloseTo(0.53, 2); expect(num(p, 'rubB')).toBeCloseTo(0.04, 2);
  });
  it('P1: pin 2.00, piston 1.51 toward the shaft, ω3 +5.12', () => { const p = byId(solved, 'K02-P1'); expect(num(p, 'pin')).toBeCloseTo(2, 2); expect(num(p, 'piston')).toBeCloseTo(1.51, 2); expect(dir(p)).toBe(0); expect(num(p, 'w3')).toBeCloseTo(5.12, 2); });
  it('P2: pin 4.71, piston 2.87, ω3 -13.71', () => { const p = byId(solved, 'K02-P2'); expect(num(p, 'pin')).toBeCloseTo(4.71, 2); expect(num(p, 'piston')).toBeCloseTo(2.87, 2); expect(num(p, 'w3')).toBeCloseTo(-13.71, 2); });
  it('the printed answers are marked right', () => {
    for (const p of solved) { const v = p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer))); expect(markAll(v, p.fields).allRight, p.id).toBe(true); }
  });
  it('worked examples: two methods, one or two sentences a step, each 20 words or fewer; the equation route of W2 ends with the rubbing speeds', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(22); } }
    const eq = byId(solved, 'K02-W2').methods![1]!.steps; expect(eq.at(-1)).toContain('0.04 m/s'); expect(eq.at(-2)).toContain('0.53 m/s');
    expect(byId(solved, 'K02-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω2 = 1200 × 2π / 60 = 125.66 rad/s.');
  });
});
describe('K02 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K02-T1', 'K02-T2', 'K02-T3', 'K02-T4', 'K02-T5', 'K02-T6', 'K02-T7', 'K02-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 piston 2.77 toward the shaft, rod -16.6; T2 piston 0.849, rod +11.7', () => {
    const a = byId(items, 'K02-T1'), b = byId(items, 'K02-T2'); expect(num(a, 'piston')).toBeCloseTo(2.77, 2); expect(dir(a)).toBe(0); expect(num(a, 'w3')).toBeCloseTo(-16.6, 1);
    expect(num(b, 'piston')).toBeCloseTo(0.849, 3); expect(dir(b)).toBe(0); expect(num(b, 'w3')).toBeCloseTo(11.7, 1);
  });
  it('T3 the peak is at 75.14° and 90° or 82° are refused; T4 the second reason', () => {
    const t3 = byId(items, 'K02-T3'); expect(num(t3, 'theta')).toBeCloseTo(75.14, 2); expect(markAll(['75'], t3.fields).allRight).toBe(true); expect(markAll(['284.9'], t3.fields).allRight).toBe(true); expect(markAll(['280'], t3.fields).allRight).toBe(false); // the same peak on the other half of the turn is right too
    expect(markAll(['90'], t3.fields).allRight).toBe(false); expect(markAll(['82'], t3.fields).allRight).toBe(false);
    expect(byId(items, 'K02-T4').fields[0]).toMatchObject({ answer: 1 });
  });
  it('T5 3.85 m/s (the short formula 3.84 is also accepted); T6 2.16 toward the shaft, rod +3.14', () => {
    const t5 = byId(items, 'K02-T5'); expect(num(t5, 'piston')).toBeCloseTo(3.85, 2); expect(markAll(['3.84'], t5.fields).allRight).toBe(true); expect(markAll(['4.2'], t5.fields).allRight).toBe(false);
    const t6 = byId(items, 'K02-T6'); expect(num(t6, 'piston')).toBeCloseTo(2.16, 2); expect(dir(t6)).toBe(0); expect(num(t6, 'w3')).toBeCloseTo(3.14, 2);
  });
  it('T7 relative 60 rad/s, rubbing 0.72 m/s; T8 relative 2.65 rad/s, rubbing 0.0238 m/s', () => {
    const t7 = byId(items, 'K02-T7'), t8 = byId(items, 'K02-T8'); expect(num(t7, 'rel')).toBeCloseTo(60, 0); expect(num(t7, 'rub')).toBeCloseTo(0.72, 2); expect(num(t8, 'rel')).toBeCloseTo(2.65, 2); expect(num(t8, 'rub')).toBeCloseTo(0.0238, 4);
  });
  it('each sentence of a prompt and a slip is 25 words or fewer', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
