import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K06-F15 to K06-F18). Full-precision checks use reference.json
// (from the chapter reference script), never the production model.
describe('K06 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K06-W1', 'K06-W2', 'K06-P1', 'K06-P2']); });
  // Each value meets its topic SSOT 3.3 print to the last printed digit: half a unit of that digit.
  const pr = (a: number, text: string) => { const d = (text.split('.')[1] ?? '').length; expect(Math.abs(a - Number(text)), text).toBeLessThanOrEqual(0.5 * 10 ** -d + 1e-12); };
  it('W1 and W2 to their last printed digit: 285 m/s² toward the shaft, |α3| 1975; 22.2, |α3| 215', () => {
    const a = byId(solved, 'K06-W1'), b = byId(solved, 'K06-W2');
    pr(num(a, 'aB'), '285'); expect(ans(a, 'dir')).toBe(0); pr(Math.abs(num(a, 'alpha3')), '1975');
    pr(num(b, 'aB'), '22.2'); expect(ans(b, 'dir')).toBe(0); pr(Math.abs(num(b, 'alpha3')), '215');
  });
  it('P1 and P2 to their last printed digit: 50.0 away from the shaft, |α3| 349; 42.4 away, |α3| 375', () => {
    const a = byId(solved, 'K06-P1'), b = byId(solved, 'K06-P2');
    pr(num(a, 'aB'), '50.0'); expect(ans(a, 'dir')).toBe(1); pr(Math.abs(num(a, 'alpha3')), '349');
    pr(num(b, 'aB'), '42.4'); expect(ans(b, 'dir')).toBe(1); pr(Math.abs(num(b, 'alpha3')), '375');
  });
  it('the answers printed in the SSOT table 3.3 are marked right; a piston acceleration 10 percent high or the wrong direction is marked wrong', () => {
    // field order: piston acceleration, direction (0 toward the crank shaft, 1 away), rod angular acceleration
    const printed: Record<string, string[]> = { 'K06-W1': ['285', '0', '1975'], 'K06-W2': ['22.2', '0', '215'], 'K06-P1': ['50.0', '1', '349'], 'K06-P2': ['42.4', '1', '375'] };
    for (const p of solved) {
      const v = printed[p.id]!;
      expect(p.fields.map((f) => f.id), p.id).toEqual(['aB', 'dir', 'alpha3']);
      expect(markAll(v, p.fields).allRight, p.id).toBe(true);
      expect(markAll([String(Number(v[0]) * 1.1), v[1]!, v[2]!], p.fields).marks[0], p.id).toBe('wrong');
      expect(markAll([v[0]!, v[1] === '0' ? '1' : '0', v[2]!], p.fields).marks[1], p.id).toBe('wrong');
    }
  });
  it('every expected value equals reference fixtures K06-F15 to K06-F18 to the model tolerance (1e-9 of r (ω² + |α|))', () => {
    for (const [id, f] of [['K06-W1', 'K06-F15'], ['K06-W2', 'K06-F16'], ['K06-P1', 'K06-F17'], ['K06-P2', 'K06-F18']] as const) {
      const c = ref.cases.find((x) => x.id === f)!, p = byId(solved, id), natural = (c.rMm / 1000) * (c.omega ** 2 + Math.abs(c.alpha));
      expect(Math.abs(num(p, 'aB') - Math.abs(c.expected.aB[0]!)), id).toBeLessThanOrEqual(1e-9 * natural);
      expect(ans(p, 'dir'), id).toBe(c.expected.aB[0]! < 0 ? 0 : 1);
      expect(Math.abs(num(p, 'alpha3') - c.expected.alpha3), id).toBeLessThanOrEqual((1e-9 * natural) / (c.lMm / 1000));
    }
  });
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
  it('each sentence of a prompt and a slip is 30 words or fewer (the limit this topic was built to; no SSOT clause sets one for items)', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
