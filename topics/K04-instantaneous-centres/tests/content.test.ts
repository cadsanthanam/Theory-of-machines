import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
const rad = Math.PI / 180;
// KM3 (topic SSOT 2.1): 1e-9 relative to the natural scale, floor 1e-12.
const near = (a: number, b: number, scale: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * scale + 1e-12);
// The value meets the topic SSOT print to its last printed digit.
const printed = (a: number, text: string) => { const d = (text.split('.')[1] ?? '').length; expect(Math.abs(a - Number(text)), text).toBeLessThanOrEqual(0.5 * 10 ** -d + 1e-12); };
const engine = (id: string) => ref.engines.find((e) => e.id === id)!;
const fourbar = (id: string) => ref.fourbars.find((f) => f.id === id)!;

// Hand closed forms written from the SSOT rules, independent of the topic model.
// Slider-crank: I13 is where the crank line meets the vertical through the piston pin; ω3 = ω r / |A I13|.
const engineHand = (r: number, l: number, deg: number, w: number) => {
  const t = deg * rad, xB = r * Math.cos(t) + Math.sqrt(l * l - (r * Math.sin(t)) ** 2), d = xB / Math.cos(t) - r;
  return { x: xB, y: xB * Math.tan(t), d, w3: (w * r) / d };
};
// Four-bar O2 at 0, O4 at (d, 0): B from two circles (open assembly: B on the left of the line from A to O4),
// I24 where the coupler line meets the frame line, and ω4 = ω2 x / (x - d) from the shared point's velocity.
const fourHand = (a: number, b: number, c: number, d: number, deg: number, w2: number) => {
  const A = [a * Math.cos(deg * rad), a * Math.sin(deg * rad)] as const, ex = d - A[0], ey = -A[1], L = Math.hypot(ex, ey);
  const along = (b * b - c * c + L * L) / (2 * L), up = Math.sqrt(b * b - along * along);
  const B = [A[0] + (along * ex - up * ey) / L, A[1] + (along * ey + up * ex) / L] as const;
  const x = A[0] - (A[1] * (B[0] - A[0])) / (B[1] - A[1]);
  return { x, w4: (w2 * x) / (x - d) };
};

describe('K04 solved problems against the reference and the SSOT prints', () => {
  it('has the four problems of the SSOT', () => { expect(solved.map((p) => p.id)).toEqual(['K04-W1', 'K04-W2', 'K04-P1', 'K04-P2']); });
  it('W1 equals reference fixture K04-F2 to KM3: I24 height, piston speed, I13, its distance from A and the rod speed', () => {
    const p = byId(solved, 'K04-W1'), f = engine('K04-F2'), r = f.rMm, rw = (f.rMm / 1000) * f.omega;
    near(num(p, 'i24'), f.I24y, r); near(num(p, 'piston'), Math.abs(f.pistonSpeed), rw);
    near(num(p, 'x13'), f.I13![0]!, r); near(num(p, 'y13'), f.I13![1]!, r); near(num(p, 'd'), f.distA!, r); near(num(p, 'w3'), Math.abs(f.omega3), f.omega);
  });
  it('W2 equals reference fixture K04-F5 to KM3, and the sense is opposite because the ratio is negative', () => {
    const p = byId(solved, 'K04-W2'), f = fourbar('K04-F5'), a = f.lengthsMm[0]!;
    near(num(p, 'd12'), f.d12, a); near(num(p, 'd14'), f.d14, a); near(num(p, 'w4'), Math.abs(f.omega4), f.omega2);
    expect(f.ratio).toBeLessThan(0); expect(ans(p, 'sense')).toBe(1);
  });
  it('P1 equals reference case K04-P1 (fixture K04-F16) to KM3: I24 outside the pivots on the O2 side, same sense', () => {
    const p = byId(solved, 'K04-P1'), f = fourbar('K04-P1'), a = f.lengthsMm[0]!;
    near(num(p, 'd12'), f.d12, a); near(num(p, 'w4'), Math.abs(f.omega4), f.omega2);
    expect(f.I24x).toBeLessThan(0); expect(ans(p, 'place')).toBe(0);
    expect(f.ratio).toBeGreaterThan(0); expect(ans(p, 'sense')).toBe(0);
  });
  it('P2 equals the closed forms of fixtures K04-F13 and K04-F14: ω = v / R, top 2v, side v√2, n (n - 1) / 2', () => {
    const p = byId(solved, 'K04-P2');
    near(num(p, 'w'), 2 / 0.3, 2 / 0.3); near(num(p, 'top'), 4, 2); near(num(p, 'side'), 2 * Math.SQRT2, 2);
    expect(num(p, 'n4')).toBe((4 * 3) / 2); expect(num(p, 'n6')).toBe((6 * 5) / 2);
  });
  const prints: Record<string, string[]> = {
    'K04-W1': ['25.00', '2.50', '173.21', '100.00', '160.00', '25.00'],
    'K04-W2': ['16.63', '63.37', '2.62', '1'],
    'K04-P1': ['20.97', '0', '0.98', '0'],
    'K04-P2': ['6.67', '4.0', '2.83', '6', '15'],
  };
  it.each(Object.keys(prints))('%s: every value meets the topic SSOT 3.3 print to its last digit', (id) => {
    const p = byId(solved, id);
    p.fields.forEach((f, i) => { if (f.kind === 'number') printed(f.expected, prints[id]![i]!); else expect(String(ans(p, f.id))).toBe(prints[id]![i]); });
  });
  it.each(Object.keys(prints))('%s: the SSOT printed answers are marked right; one 10 percent high or a swapped sense is not', (id) => {
    const p = byId(solved, id), v = prints[id]!;
    expect(markAll(v, p.fields).allRight).toBe(true);
    const i = p.fields.findIndex((f) => f.kind === 'number' && f.expected > 1);
    expect(markAll(v.map((x, j) => (j === i ? String(Number(x) * 1.1) : x)), p.fields).allRight).toBe(false);
    const s = p.fields.findIndex((f) => f.id === 'sense');
    if (s >= 0) expect(markAll(v.map((x, j) => (j === s ? String(1 - Number(x)) : x)), p.fields).allRight).toBe(false);
  });
  it('P2: the wrong count 5 for 6 is marked wrong', () => { expect(markAll(['6.67', '4.0', '2.83', '5', '15'], byId(solved, 'K04-P2').fields).allRight).toBe(false); });
  it('worked examples: two methods, 3 to 10 steps, one or two sentences a step, 26 words or fewer each (the limit this topic was built to; no SSOT clause sets one for worked steps)', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) { expect(m.steps.length).toBeGreaterThanOrEqual(3); expect(m.steps.length).toBeLessThanOrEqual(10); for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(26); } } }
  });
});

describe('K04 assessment items against hand closed forms and the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K04-T1', 'K04-T2', 'K04-T3', 'K04-T4', 'K04-T5', 'K04-T6', 'K04-T7', 'K04-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 equals the rolling closed form (top 2v, side v√2) and the prints 6 and 4.24', () => {
    const a = byId(items, 'K04-T1'); near(num(a, 'top'), 6, 3); near(num(a, 'side'), 3 * Math.SQRT2, 3); printed(num(a, 'side'), '4.24');
  });
  it('T2 equals the hand I13 construction to KM3 and the prints (202.9, 241.8), 265.7 mm and 15.1 rad/s', () => {
    const b = byId(items, 'K04-T2'), h = engineHand(50, 175, 50, 80);
    near(num(b, 'x'), h.x, 50); near(num(b, 'y'), h.y, 50); near(num(b, 'd'), h.d, 50); near(num(b, 'w3'), h.w3, 80);
    printed(num(b, 'x'), '202.9'); printed(num(b, 'y'), '241.8'); printed(num(b, 'd'), '265.7'); printed(num(b, 'w3'), '15.1');
  });
  it('T3 10 and 15 from n (n - 1) / 2, and 10.4 is marked wrong; T4 at infinity at right angles, I13 and I24 remain', () => { const a = byId(items, 'K04-T3'); expect(num(a, 'n5')).toBe(10); expect(num(a, 'n6')).toBe(15); expect(markAll(['10.4', '15'], a.fields).allRight).toBe(false); expect(ans(byId(items, 'K04-T4'), 'i14')).toBe(3); expect(ans(byId(items, 'K04-T4'), 'left')).toBe(0); });
  it('the hand four-bar construction reproduces the reference I24 of K04-F5 and K04-P1, so its open assembly is the model\'s', () => {
    for (const f of [fourbar('K04-F5'), fourbar('K04-P1')]) { const [a, b, c, d] = f.lengthsMm as [number, number, number, number]; const h = fourHand(a, b, c, d, f.thetaRad / rad, f.omega2); near(h.x, f.I24x, a); near(h.w4, f.omega4, f.omega2); }
  });
  it('T5 equals the hand construction to KM3: I24 at x = -148, ω4 2.57 rad/s, the same sense', () => {
    const a = byId(items, 'K04-T5'), h = fourHand(55, 130, 100, 140, 135, 5);
    near(num(a, 'x'), h.x, 55); near(num(a, 'w4'), Math.abs(h.w4), 5); expect(h.w4).toBeGreaterThan(0); expect(ans(a, 'sense')).toBe(0);
    printed(num(a, 'x'), '-148'); printed(num(a, 'w4'), '2.57');
  });
  it('T6 equals the hand construction to KM3: I24 at x = 15.74, ω4 1.10 rad/s, opposite', () => {
    const b = byId(items, 'K04-T6'), h = fourHand(40, 120, 90, 130, 250, 8);
    near(num(b, 'x'), h.x, 40); near(num(b, 'w4'), Math.abs(h.w4), 8); expect(h.w4).toBeLessThan(0); expect(ans(b, 'sense')).toBe(1);
    printed(num(b, 'x'), '15.74'); printed(num(b, 'w4'), '1.10');
  });
  it('T7 15 x 24 / 56 = 6.43 rad/s, opposite because I24 is between the pivots; T8 120 x 0.038 = 4.56 m/s', () => {
    const a = byId(items, 'K04-T7'); near(num(a, 'w4'), (15 * 24) / 56, 15); printed(num(a, 'w4'), '6.43'); expect(ans(a, 'sense')).toBe(1);
    near(num(byId(items, 'K04-T8'), 'v'), 120 * 0.038, 4.56);
  });
  it('each sentence of a prompt and a slip is 30 words or fewer (the limit this topic was built to; no SSOT clause sets one for items)', () => { for (const p of items) for (const x of [...sentences(p.prompt), ...sentences(p.slip)]) expect(words(x), p.id + ': ' + x).toBeLessThanOrEqual(30); });
});
