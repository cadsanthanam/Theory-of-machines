import { describe, expect, it } from 'vitest';
import { items, solve, solved } from '../content';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { markAll, printAnswer } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';
import reference from './reference.json';

// The right-hand sides are the values printed in the topic SSOT (3.3, fixtures K01-F13 to K01-F16), computed by the independent reference script.
const SSOT: Record<string, Record<string, number>> = {
  'K01-W1': { vA: 0.377, vB: 0.2341, vBA: 0.4804, w3: -8.006, w4: -3.345 },
  'K01-W2': { vA: 0.4, vB: 0.09813, vBA: 0.349, w3: -2.908, w4: 0.9813 },
  'K01-P1': { vA: 0.48, vB: 0.3741, vBA: 0.202, w3: -1.836, w4: 4.676 },
  'K01-P2': { vA: 0.5655, vB: 0.5481, vBA: 0.03991, w3: 0.2661, w4: -6.089 }
};
const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f; };

describe('K01 solved problems against the SSOT values', () => {
  it('has two worked examples and two practice problems, in that order of pairs', () => { expect(solved.map((p) => p.id)).toEqual(['K01-W1', 'K01-W2', 'K01-P1', 'K01-P2']); expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'practice', 'practice']); });
  for (const [id, want] of Object.entries(SSOT)) it(`${id}: every expected value is the SSOT 5.1 value to its four significant figures`, () => {
    const p = solved.find((x) => x.id === id)!;
    for (const [k, v] of Object.entries(want)) expect(num(p, k).expected, `${id} ${k}`).toBeCloseTo(v, Math.max(0, 4 - Math.floor(Math.log10(Math.abs(v))) - 1));
  });
  it('every expected value equals reference fixtures K01-F13 to K01-F16 to the model tolerance (1e-9 of r ω, and of ω for rates)', () => {
    for (const [id, f] of [['K01-W1', 'K01-F13'], ['K01-W2', 'K01-F14'], ['K01-P1', 'K01-F15'], ['K01-P2', 'K01-F16']] as const) {
      const c = reference.cases.find((x) => x.id === f)!, p = solved.find((x) => x.id === id)!, vel = (c.lengthsMm[0]! / 1000) * Math.abs(c.omega2), w = Math.abs(c.omega2);
      const near = (a: number, b: number, natural: number, k: string) => expect(Math.abs(a - b), `${id} ${k}`).toBeLessThanOrEqual(1e-9 * natural + 1e-12);
      near(num(p, 'vA').expected, Math.hypot(...(c.expected.vA as [number, number])), vel, 'vA'); near(num(p, 'vB').expected, Math.hypot(...(c.expected.vB as [number, number])), vel, 'vB'); near(num(p, 'vBA').expected, Math.hypot(...(c.expected.vBA as [number, number])), vel, 'vBA');
      near(num(p, 'w3').expected, c.expected.omega3, w, 'w3'); near(num(p, 'w4').expected, c.expected.omega4, w, 'w4');
    }
  });
  it('the answers printed in the SSOT table 3.3 (two decimals) are marked right, and a value 10 percent and 0.02 off is not', () => {
    // field order: v_A, v_B, v_BA, ω3, ω4 (signed, anticlockwise positive)
    const printed: Record<string, string[]> = {
      'K01-W1': ['0.38', '0.23', '0.48', '-8.01', '-3.34'], 'K01-W2': ['0.40', '0.10', '0.35', '-2.91', '0.98'],
      'K01-P1': ['0.48', '0.37', '0.20', '-1.84', '4.68'], 'K01-P2': ['0.57', '0.55', '0.0399', '0.27', '-6.09']
    };
    for (const p of solved) {
      expect(p.fields.map((f) => f.id), p.id).toEqual(['vA', 'vB', 'vBA', 'w3', 'w4']);
      expect(markAll(printed[p.id]!, p.fields).allRight, p.id).toBe(true);
      const off = p.fields.map((f) => (f.kind === 'number' ? (f.expected * 1.1 + Math.sign(f.expected || 1) * 0.02).toFixed(f.decimals + 1) : ''));
      expect(markAll(off, p.fields).marks.every((m) => m === 'wrong'), p.id).toBe(true);
    }
  });
  it('W1 prints the SSOT table answers: v_A 0.38, v_B 0.23, v_BA 0.48 m/s; ω3 -8.01, ω4 -3.34 rad/s', () => {
    expect(solved[0]!.fields.map(printAnswer)).toEqual(['0.38 m/s', '0.23 m/s', '0.48 m/s', '-8.01 rad/s', '-3.34 rad/s']);
  });
  it('worked examples give two methods of 5 to 16 steps each, one or two sentences per step, 25 words or fewer each; the equation route ends with both turning speeds and their sense', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) {
      expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']);
      for (const m of p.methods!) { expect(m.steps.length).toBeGreaterThanOrEqual(5); expect(m.steps.length).toBeLessThanOrEqual(16); for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25); } }
    }
    const eq = solved[0]!.methods![1]!.steps;
    expect(eq[0]).toBe('Change the speed first: ω2 = 120 × 2π / 60 = 12.566 rad/s.'); expect(eq.at(-1)).toMatch(/ω4 = v_B \/ O4B = −0\.2341 \/ 0\.070 = −3\.34 rad\/s, clockwise\./); expect(eq.at(-2)).toMatch(/= −8\.01 rad\/s, clockwise\./);
  });
  it('solve() refuses a pose with no solution, so a bad preset fails here', () => { expect(() => solve([30, 60, 70, 80], 30, 0)).toThrow(); });
});

describe('K01 assessment items against the SSOT answers', () => {
  const byId = (id: string) => items.find((p) => p.id === id)!;
  it('has the eight items of the SSOT, two per objective, none shown in Solve', () => {
    expect(items.map((p) => p.id)).toEqual(['K01-T1', 'K01-T2', 'K01-T3', 'K01-T4', 'K01-T5', 'K01-T6', 'K01-T7', 'K01-T8']);
    for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2);
    for (const p of items) { expect(p.kind).toBe('item'); expect(p.slip.length).toBeGreaterThan(10); }
  });
  it('T1 1.131 m/s at right angles; T2 the arrow at 210°; T3 v_A 0.35, v_B 0.1972, ω4 2.63; T4 v_B 0.07158, ω3 2.128', () => {
    expect(num(byId('K01-T1'), 'v').expected).toBeCloseTo(1.131, 3); expect(byId('K01-T1').fields[1]).toMatchObject({ answer: 2 });
    expect(byId('K01-T2').fields[0]).toMatchObject({ answer: 1 }); expect((byId('K01-T2').fields[0] as unknown as { options: string[] }).options[1]).toBe('The arrow at 210°');
    expect(num(byId('K01-T3'), 'vA').expected).toBeCloseTo(0.35, 6); expect(num(byId('K01-T3'), 'vB').expected).toBeCloseTo(0.1972, 4); expect(num(byId('K01-T3'), 'w4').expected).toBeCloseTo(2.63, 2);
    expect(num(byId('K01-T4'), 'vB').expected).toBeCloseTo(0.07158, 5); expect(num(byId('K01-T4'), 'w3').expected).toBeCloseTo(2.128, 3);
  });
  it('T5 v_B 0.455 and ω4 6.49; T6 the first statement; T7 v_P 0.221; T8 0.161', () => {
    expect(num(byId('K01-T5'), 'vB').expected).toBeCloseTo(0.455, 3); expect(num(byId('K01-T5'), 'w4').expected).toBeCloseTo(6.49, 2);
    expect(byId('K01-T6').fields[0]).toMatchObject({ answer: 0 });
    expect(num(byId('K01-T7'), 'vP').expected).toBeCloseTo(0.221, 3); expect(num(byId('K01-T8'), 'vM').expected).toBeCloseTo(0.161, 3);
  });
  it('K01-T5 is answered by proportion: it has no board, because its stem gives no directions', () => { expect(byId('K01-T5').diagram).toBeUndefined(); });
  it('the SSOT-stated given values of T5 and T7 agree with the model (0.303 and 4.33 at 120°; 0.3 and 0.186 at 30°)', () => {
    expect(solve([30, 60, 70, 80], 120, 10).vB).toBeCloseTo(0.303, 3); expect(solve([30, 60, 70, 80], 120, 10).omega4).toBeCloseTo(4.33, 2);
    expect(solve([30, 60, 70, 80], 30, 10).vA).toBeCloseTo(0.3, 6); expect(solve([30, 60, 70, 80], 30, 10).vB).toBeCloseTo(0.186, 3);
  });
});

it('K01 says once that station 3 of Chapter 1 shows the mirror image', () => {
  expect(JSON.stringify([lesson, solved, items, bench(0)]).match(/mirror/g)).toHaveLength(1);
  expect(lesson.intro).toContain('The beam engine at station 3 of Chapter 1 shows the mirror image of this linkage, with the same link lengths.');
});
describe('K01 sentence limit (working decision of 22 December 2026, provisional)', () => {
  it('no sentence of the lesson, the problems, the items or the station is longer than 25 words', () => {
    const text: string[] = [lesson.question, lesson.intro, lesson.task, lesson.trap, ...lesson.transfer, lesson.recap, lesson.quiz, ...lesson.options, lesson.reason, ...(lesson.feedback ?? []), ...lesson.prior.map((p) => p[1]), ...lesson.concepts.flatMap((c) => [c[0], c[1]])];
    for (const p of [...solved, ...items]) text.push(p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((f) => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? [...f.options, ...(f.slips ?? [])] : [])]));
    for (const choice of [0, 1, 2, 3]) { const s = bench(choice); text.push(s.title, s.question, ...s.guess, s.instruction, ...s.cards, ...s.cases, ...s.machine, ...s.term, ...s.captions, s.outcome, ...s.why, s.learned); }
    expect(text.length).toBeGreaterThan(150);
    for (const s of text) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
    for (const p of solved) for (const m of p.methods ?? []) for (const s of m.steps) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
  });
});
