import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K03-F11 to K03-F13 and K03-F20). Full-precision checks use reference.json
// (chapters/CH02-kinematics/reference/shaper_fixtures.py), never the production model.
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
  it('P1 (K03-F13): pin 0.44, along 0.3882 toward, across 0.2071, ω_L -1.0935, ram 0.2898 returning', () => {
    const p = byId(solved, 'K03-P1'); expect(num(p, 'pin')).toBeCloseTo(0.44, 12); expect(num(p, 'along')).toBeCloseTo(0.3882, 4); expect(ans(p, 'alongDir')).toBe(0);
    expect(num(p, 'across')).toBeCloseTo(0.2071, 4); expect(num(p, 'wl')).toBeCloseTo(-1.0935, 4); expect(num(p, 'ram')).toBeCloseTo(0.2898, 4); expect(ans(p, 'ramDir')).toBe(1);
  });
  it('P2 (K03-F20): pin 0.377, along 0.3412 away, across 0.1603, ω_L -1.2822, ram 0.2614 returning; the two parts are far enough apart that a swap is marked wrong', () => {
    const p = byId(solved, 'K03-P2'); expect(num(p, 'pin')).toBeCloseTo(0.377, 3); expect(num(p, 'along')).toBeCloseTo(0.3412, 4); expect(ans(p, 'alongDir')).toBe(1);
    expect(num(p, 'across')).toBeCloseTo(0.1603, 4); expect(num(p, 'wl')).toBeCloseTo(-1.2822, 4); expect(num(p, 'ram')).toBeCloseTo(0.2614, 4); expect(ans(p, 'ramDir')).toBe(1);
    const swapped = markAll(['0.38', '0.16', '1', '0.34', '-1.28', '0.26', '1'], p.fields).marks; expect([swapped[1], swapped[3]]).toEqual(['wrong', 'wrong']);
  });
  it('the answers printed in the SSOT table 3.3 are marked right; ω_L with its sign reversed or a ram speed 10 percent high is marked wrong', () => {
    // field order: pin, along the slot (size), its direction (0 toward the pivot, 1 away), across (size), ω_L (signed), ram (size), ram direction
    // (0 leftward, 1 rightward), then ω_rod (signed) for the worked examples. Values the SSOT table does not print (the W1 pin, the W2 ω_rod) are
    // the reference fixtures K03-F11 and K03-F12 rounded to two decimals.
    const printed: Record<string, string[]> = {
      'K03-W1': ['0.31', '0.11', '0', '0.30', '1.01', '0.18', '0', '0.12'],
      'K03-W2': ['0.38', '0.21', '1', '0.32', '1.02', '0.30', '0', '-0.16'],
      'K03-P1': ['0.44', '0.39', '0', '0.21', '-1.09', '0.29', '1'],
      'K03-P2': ['0.38', '0.34', '1', '0.16', '-1.28', '0.26', '1']
    };
    for (const p of solved) {
      const v = printed[p.id]!;
      expect(p.fields.map((f) => f.id).slice(0, 7), p.id).toEqual(['pin', 'along', 'alongDir', 'across', 'wl', 'ram', 'ramDir']);
      expect(markAll(v, p.fields).allRight, p.id).toBe(true);
      const flipped = [...v]; flipped[4] = String(-Number(v[4])); expect(markAll(flipped, p.fields).marks[4], p.id).toBe('wrong');
      const fast = [...v]; fast[5] = (Number(v[5]) * 1.1).toFixed(3); expect(markAll(fast, p.fields).marks[5], p.id).toBe('wrong');
    }
  });
  it('every expected value equals reference fixtures K03-F11 to K03-F13 and K03-F20 to the model tolerance (1e-9 of r ω, and of ω for rates)', () => {
    const rows: [string, { dMm: number; rMm: number; LMm: number; rodMm: number }, number, number][] = [
      ['K03-W1', { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 }, 120, Math.PI], ['K03-W2', { dMm: 240, rMm: 90, LMm: 300, rodMm: 400 }, 45, (40 * 2 * Math.PI) / 60],
      ['K03-P1', { dMm: 260, rMm: 110, LMm: 280, rodMm: 400 }, 230, 4], ['K03-P2', { dMm: 160, rMm: 60, LMm: 220, rodMm: 320 }, 315, 2 * Math.PI]];
    for (const [id, rig, deg, w] of rows) {
      const e = ref.cases.find((c) => JSON.stringify(c.rig) === JSON.stringify(rig) && c.degrees === deg && Math.abs(c.omega - w) < 1e-12)!.expected, p = byId(solved, id), vel = (rig.rMm / 1000) * w;
      const near = (a: number, b: number, natural: number, k: string) => expect(Math.abs(a - b), `${id} ${k}`).toBeLessThanOrEqual(1e-9 * natural);
      near(num(p, 'pin'), Math.hypot(...(e.vB as [number, number])), vel, 'pin'); near(num(p, 'along'), Math.abs(e.along), vel, 'along'); near(num(p, 'across'), Math.abs(e.across), vel, 'across');
      near(num(p, 'wl'), e.omegaL, w, 'wl'); near(num(p, 'ram'), Math.abs(e.vR), vel, 'ram');
      expect(ans(p, 'alongDir'), id).toBe(e.along < 0 ? 0 : 1); expect(ans(p, 'ramDir'), id).toBe(e.vR < 0 ? 0 : 1);
      if (p.fields.some((f) => f.id === 'wrod')) near(num(p, 'wrod'), e.omegaRod, w, 'wrod');
    }
  });
  it('worked examples: two methods, one or two sentences a step, each 25 words or fewer; W1 starts the equations with the speed change', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25); } }
    expect(byId(solved, 'K03-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω = 30 × 2π / 60 = 3.142 rad/s.');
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
  it('every sentence a learner reads in a problem is 25 words or fewer', () => { for (const p of [...solved, ...items]) for (const text of [p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation ?? '', ...(p.methods ?? []).flatMap((m) => m.steps)]) for (const x of sentences(text ?? '')) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(25); });
});
