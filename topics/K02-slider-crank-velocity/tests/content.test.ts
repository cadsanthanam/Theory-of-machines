import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const dir = (p: Problem) => (p.fields.find((x) => x.id === 'dir') as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
const RPM = (2 * Math.PI) / 60;
// Model tolerance of topic SSOT 2.1 (KM3): 1e-9 relative to the natural scale, floor 1e-12.
const near = (a: number, b: number, natural: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.max(ref.tolerance.relative * natural, ref.tolerance.floor));
const fixture = (id: string) => ref.cases.find((c) => c.id === id)!;
// Test-only hand calculation with the closed forms of topic SSOT 2.4 (not the production model): piston velocity and rod angular velocity.
const hand = (rMm: number, lMm: number, deg: number, w: number) => {
  const r = rMm / 1000, n = lMm / rMm, t = (deg * Math.PI) / 180, root = Math.sqrt(n * n - Math.sin(t) ** 2);
  return { v: -r * w * (Math.sin(t) + (Math.sin(t) * Math.cos(t)) / root), w3: (-w * Math.cos(t)) / root, natural: r * Math.abs(w) };
};

// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4). Full-precision checks use the reference fixtures K02-F15 to K02-F19
// (reference.json, from the chapter reference script) or the SSOT 2.4 closed forms above, never the production model.
describe('K02 solved problems against the SSOT values', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K02-W1', 'K02-W2', 'K02-P1', 'K02-P2']); });
  it('W1: pin 5.03, piston 4.29 toward the shaft, ω3 -25.92', () => { const p = byId(solved, 'K02-W1'); expect(num(p, 'pin')).toBeCloseTo(5.03, 2); expect(num(p, 'piston')).toBeCloseTo(4.29, 2); expect(dir(p)).toBe(0); expect(num(p, 'w3')).toBeCloseTo(-25.92, 2); });
  it('W2: pin 1.88, piston 1.84, ω3 -4.02, relative 35.44, rubbing 0.53 and 0.04', () => {
    const p = byId(solved, 'K02-W2'); expect(num(p, 'pin')).toBeCloseTo(1.88, 2); expect(num(p, 'piston')).toBeCloseTo(1.84, 2); expect(num(p, 'w3')).toBeCloseTo(-4.02, 2);
    expect(num(p, 'rel')).toBeCloseTo(35.44, 2); expect(num(p, 'rubA')).toBeCloseTo(0.53, 2); expect(num(p, 'rubB')).toBeCloseTo(0.04, 2);
  });
  it('P1: pin 2.00, piston 1.51 toward the shaft, ω3 +5.12', () => { const p = byId(solved, 'K02-P1'); expect(num(p, 'pin')).toBeCloseTo(2, 2); expect(num(p, 'piston')).toBeCloseTo(1.51, 2); expect(dir(p)).toBe(0); expect(num(p, 'w3')).toBeCloseTo(5.12, 2); });
  it('P2: pin 4.71, piston 2.87 toward the shaft, ω3 -13.71', () => { const p = byId(solved, 'K02-P2'); expect(num(p, 'pin')).toBeCloseTo(4.71, 2); expect(num(p, 'piston')).toBeCloseTo(2.87, 2); expect(dir(p)).toBe(0); expect(num(p, 'w3')).toBeCloseTo(-13.71, 2); });
  it('every expected value equals reference fixtures K02-F15 to K02-F19 to the model tolerance (1e-9 of r ω)', () => {
    for (const [id, f] of [['K02-W1', 'K02-F15'], ['K02-W2', 'K02-F16'], ['K02-P1', 'K02-F17'], ['K02-P2', 'K02-F18']] as const) {
      const p = byId(solved, id), c = fixture(f), natural = (c.rMm / 1000) * Math.abs(c.omega);
      near(num(p, 'pin'), Math.hypot(c.expected.vA[0]!, c.expected.vA[1]!), natural); near(num(p, 'piston'), Math.abs(c.expected.vB[0]!), natural);
      expect(dir(p), id).toBe(c.expected.vB[0]! < 0 ? 0 : 1); near(num(p, 'w3'), c.expected.omega3, Math.abs(c.omega));
    }
    const w2 = byId(solved, 'K02-W2'), omega = 300 * RPM;
    near(num(w2, 'rel'), ref.f19.crankPin.relative, omega);
    near(num(w2, 'rubA'), (ref.f19.crankPinRadiusMm / 1000) * ref.f19.crankPin.relative, 0.015 * omega);
    near(num(w2, 'rubB'), (ref.f19.pistonPinRadiusMm / 1000) * ref.f19.pistonPin.relative, 0.010 * omega);
  });
  it('the answers printed in the SSOT table 3.3 are marked right; a reversed rod sense or a piston speed 10 percent high is marked wrong', () => {
    // field order: pin, piston, direction (0 toward the crank shaft), ω3 signed anticlockwise positive, then the W2 extras
    const printed: Record<string, string[]> = {
      'K02-W1': ['5.03', '4.29', '0', '-25.92'],
      'K02-W2': ['1.88', '1.84', '0', '-4.02', '35.44', '0.53', '0.04'],
      'K02-P1': ['2.00', '1.51', '0', '5.12'],
      'K02-P2': ['4.71', '2.87', '0', '-13.71']
    };
    for (const p of solved) {
      const v = printed[p.id]!;
      expect(p.fields.map((f) => f.id).slice(0, 4), p.id).toEqual(['pin', 'piston', 'dir', 'w3']);
      expect(markAll(v, p.fields).allRight, p.id).toBe(true);
      const reversed = [...v]; reversed[3] = String(-Number(v[3])); expect(markAll(reversed, p.fields).marks[3], p.id).toBe('wrong');
      const fast = [...v]; fast[1] = (Number(v[1]) * 1.1).toFixed(2); expect(markAll(fast, p.fields).marks[1], p.id).toBe('wrong');
    }
  });
  it('worked examples: two methods, one or two sentences a step, each 25 words or fewer; the equation route of W2 ends with the rubbing speeds', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25); } }
    const eq = byId(solved, 'K02-W2').methods![1]!.steps; expect(eq.at(-1)).toContain('0.04 m/s'); expect(eq.at(-2)).toContain('0.53 m/s');
    expect(byId(solved, 'K02-W1').methods![1]!.steps[0]).toBe('Change the speed first: ω2 = 1200 × 2π / 60 = 125.66 rad/s.');
  });
});
describe('K02 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K02-T1', 'K02-T2', 'K02-T3', 'K02-T4', 'K02-T5', 'K02-T6', 'K02-T7', 'K02-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 piston 2.77 toward the shaft, rod -16.6; T2 (return stroke) piston 0.849 away from the shaft, rod +11.7', () => {
    const a = byId(items, 'K02-T1'), b = byId(items, 'K02-T2'); expect(num(a, 'piston')).toBeCloseTo(2.77, 2); expect(dir(a)).toBe(0); expect(num(a, 'w3')).toBeCloseTo(-16.6, 1);
    expect(num(b, 'piston')).toBeCloseTo(0.849, 3); expect(dir(b)).toBe(1); expect(num(b, 'w3')).toBeCloseTo(11.7, 1);
  });
  it('T3 the peak is at 75.14° (reference fixture K02-F8) and 90° or 82° are refused; the mirror 284.9° is right too; T4 the second reason', () => {
    const t3 = byId(items, 'K02-T3'), f8 = ref.peaks.find((p) => p.id === 'K02-F8')!;
    expect(num(t3, 'theta')).toBeCloseTo(75.14, 2);
    expect(Math.abs(num(t3, 'theta') - (360 - (f8.thetaRad * 180) / Math.PI))).toBeLessThan(1e-4); // the reference gives the peak on the other half of the turn
    expect(markAll(['75'], t3.fields).allRight).toBe(true); expect(markAll(['284.9'], t3.fields).allRight).toBe(true); expect(markAll(['280'], t3.fields).allRight).toBe(false);
    expect(markAll(['90'], t3.fields).allRight).toBe(false); expect(markAll(['82'], t3.fields).allRight).toBe(false);
    expect(byId(items, 'K02-T4').fields[0]).toMatchObject({ answer: 1 });
  });
  it('T5 3.85 m/s (the short formula 3.84 is also accepted); T6 2.16 toward the shaft, rod +3.14', () => {
    const t5 = byId(items, 'K02-T5'); expect(num(t5, 'piston')).toBeCloseTo(3.85, 2); expect(markAll(['3.84'], t5.fields).allRight).toBe(true); expect(markAll(['4.2'], t5.fields).allRight).toBe(false);
    const t6 = byId(items, 'K02-T6'); expect(num(t6, 'piston')).toBeCloseTo(2.16, 2); expect(dir(t6)).toBe(0); expect(num(t6, 'w3')).toBeCloseTo(3.14, 2);
  });
  it('T7 relative 60.0 rad/s, rubbing 0.72 m/s; T8 relative 2.65 rad/s, rubbing 0.0238 m/s', () => {
    const t7 = byId(items, 'K02-T7'), t8 = byId(items, 'K02-T8'); expect(num(t7, 'rel')).toBeCloseTo(60, 1); expect(num(t7, 'rub')).toBeCloseTo(0.72, 2); expect(num(t8, 'rel')).toBeCloseTo(2.65, 2); expect(num(t8, 'rub')).toBeCloseTo(0.0238, 4);
  });
  it('T1, T2, T5 to T8 equal the SSOT 2.4 closed forms, worked here by hand, to the model tolerance', () => {
    const rows: [string, number, number, number, number][] = [['K02-T1', 50, 200, 35, 80], ['K02-T2', 60, 180, 210, 40], ['K02-T5', 45, 160, 50, 900 * RPM], ['K02-T6', 100, 300, 110, 250 * RPM]];
    for (const [id, r, l, d, w] of rows) {
      const p = byId(items, id), h = hand(r, l, d, w);
      near(num(p, 'piston'), Math.abs(h.v), h.natural);
      if (id !== 'K02-T5') { expect(dir(p), id).toBe(h.v < 0 ? 0 : 1); near(num(p, 'w3'), h.w3, Math.abs(w)); }
    }
    const h7 = hand(55, 220, 40, 480 * RPM), h8 = hand(80, 280, 125, 150 * RPM);
    near(num(byId(items, 'K02-T7'), 'rel'), Math.abs(480 * RPM - h7.w3), 480 * RPM); near(num(byId(items, 'K02-T7'), 'rub'), 0.012 * Math.abs(480 * RPM - h7.w3), 0.012 * 480 * RPM);
    near(num(byId(items, 'K02-T8'), 'rel'), Math.abs(h8.w3), 150 * RPM); near(num(byId(items, 'K02-T8'), 'rub'), 0.009 * Math.abs(h8.w3), 0.009 * 150 * RPM);
  });
});

describe('K02 sentence limit (working decision of 22 December 2026, provisional)', () => {
  it('no sentence of the lesson, the problems, the items or the station is longer than 25 words', () => {
    const text: string[] = [lesson.question, lesson.intro, lesson.task, lesson.trap, ...lesson.transfer, lesson.recap, lesson.quiz, ...lesson.options, lesson.reason, ...(lesson.feedback ?? []), ...lesson.prior.map((p) => p[1]), ...lesson.concepts.flatMap((c) => [c[0], c[1]])];
    for (const p of [...solved, ...items]) text.push(p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((f) => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? [...f.options, ...(f.slips ?? [])] : [])]));
    for (const choice of [0, 1, 2, 3]) { const s = bench(choice); text.push(s.title, s.question, ...s.guess, s.instruction, ...s.cards, ...s.cases, ...s.machine, ...s.term, ...s.captions, s.outcome, ...s.why, s.learned); }
    expect(text.length).toBeGreaterThan(150);
    for (const s of text) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
    for (const p of solved) for (const m of p.methods ?? []) for (const s of m.steps) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
  });
});
