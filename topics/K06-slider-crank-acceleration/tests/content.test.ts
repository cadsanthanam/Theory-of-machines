import { describe, expect, it } from 'vitest';
import { items, solved } from '../content';
import { bench } from '../bench';
import { lesson } from '../lesson';
import { markAll } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';
import ref from './reference.json';

const num = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id)!; if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const ans = (p: Problem, id: string) => (p.fields.find((x) => x.id === id) as unknown as { answer: number }).answer;
const byId = (list: readonly Problem[], id: string) => list.find((p) => p.id === id)!;
/** Words of a sentence for the reading limit (KF3). Numbers, symbols and operators of a printed equation are not counted: the limit is about prose. */
const prose = (s: string) => s.trim().split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w) || /^(a|A|I)$/.test(w)).length;
/** Independent reference: the piston position x = r cos θ + √(l² − r² sin² θ), differentiated by central differences in time. No production model. */
function motion(rMm: number, lMm: number, deg: number, w: number, al = 0) {
  const h = 1e-5, r = rMm / 1000, l = lMm / 1000, th = (t: number) => (deg * Math.PI) / 180 + w * t + (al * t * t) / 2;
  const x = (t: number) => r * Math.cos(th(t)) + Math.sqrt(l * l - (r * Math.sin(th(t))) ** 2), rod = (t: number) => -Math.asin((r * Math.sin(th(t))) / l), d2 = (g: (t: number) => number) => (g(h) - 2 * g(0) + g(-h)) / (h * h);
  return { a: d2(x), alpha3: d2(rod) };
}
// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K06-F15 to K06-F18). Full-precision checks use reference.json
// (from the chapter reference script), never the production model.
describe('K06 solved problems against the SSOT values', () => {
  it('has the five problems of the SSOT, each practice opposite the worked example of its kind (W1 and P1 steady, W3 and P2 speeding up)', () => {
    expect(solved.map((p) => p.id)).toEqual(['K06-W1', 'K06-W3', 'K06-W2', 'K06-P1', 'K06-P2']);
    for (const [a, b, text] of [['K06-W1', 'K06-P1', 'steady'], ['K06-W3', 'K06-P2', 'speeding up']] as const) for (const id of [a, b]) expect(byId(solved, id).given!.at(-1), id).toContain(text);
  });
  it('every problem at one crank angle says where the angle starts and which way the crank turns, and names no other problem', () => {
    for (const p of [...solved, byId(items, 'K06-T1'), byId(items, 'K06-T2')]) { const g = p.given!.join('. '); expect(g, p.id).toMatch(/Crank angle \d+°, measured anticlockwise from the extended stop/); expect(g, p.id).toMatch(/Crank turning anticlockwise at/); }
    for (const p of [...solved, ...items]) expect(JSON.stringify([p.prompt, p.given, p.hint, p.slip, p.explanation, p.methods]), p.id).not.toMatch(/K0\d|preset|counter-clockwise/);
  });
  it('W3 (speeding up) equals an independent solution: 40.5 m/s² toward the shaft, α3 +166', () => {
    const p = byId(solved, 'K06-W3'), r = motion(60, 210, 50, 30, 150); expect(num(p, 'aB')).toBeCloseTo(-r.a, 3); expect(ans(p, 'dir')).toBe(0); expect(num(p, 'alpha3')).toBeCloseTo(r.alpha3, 2);
    pr(num(p, 'aB'), '40.5'); pr(num(p, 'alpha3'), '166');
  });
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
    const printed: Record<string, string[]> = { 'K06-W1': ['285', '0', '1975'], 'K06-W2': ['22.2', '0', '215'], 'K06-W3': ['40.5', '0', '166'], 'K06-P1': ['50.0', '1', '349'], 'K06-P2': ['42.4', '1', '375'] };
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
  it('worked examples: two methods, one or two sentences a step, 25 words or fewer each; W2 starts with the rev/min change', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(prose(x), x).toBeLessThanOrEqual(25); } }
    expect(byId(solved, 'K06-W2').methods![1]!.steps[0]).toBe('Change the speed first: ω2 = 300 × 2π / 60 = 31.42 rad/s. Keep 31.416 for the next steps.');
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
  it('T7 yes, 0.57 percent; T8 no, 2.67 percent (closed form 1/√(n² − 1) − 1/n at 90°), with rod ratios the Experiment does not print', () => {
    const gap = (n: number) => 100 * (1 / Math.sqrt(n * n - 1) - 1 / n); expect(num(byId(items, 'K06-T7'), 'share')).toBeCloseTo(gap(4.5), 3); expect(num(byId(items, 'K06-T8'), 'share')).toBeCloseTo(gap(2.75), 3);
    const a = byId(items, 'K06-T7'), b = byId(items, 'K06-T8'); expect(ans(a, 'yes')).toBe(0); expect(num(a, 'share')).toBeCloseTo(0.57, 2); expect(ans(b, 'yes')).toBe(1); expect(num(b, 'share')).toBeCloseTo(2.67, 2);
  });
});

describe('K06 sentence limit (working decision of 22 December 2026, provisional)', () => {
  it('no sentence of the lesson, the problems, the items or the station is longer than 25 words (in a worked step, symbols and numbers of a printed equation are not counted)', () => {
    const text: string[] = [lesson.question, lesson.intro, lesson.task, lesson.trap, ...lesson.transfer, lesson.recap, lesson.quiz, ...lesson.options, lesson.reason, ...(lesson.feedback ?? []), ...lesson.prior.map((p) => p[1]), ...lesson.concepts.flatMap((c) => [c[0], c[1]])];
    for (const p of [...solved, ...items]) text.push(p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((f) => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? [...f.options, ...(f.slips ?? [])] : [])]));
    for (const choice of [0, 1, 2, 3]) { const s = bench(choice); text.push(s.title, s.question, ...s.guess, s.instruction, ...s.cards, ...s.cases, ...s.machine, ...s.term, ...s.captions, s.outcome, ...s.why, s.learned); }
    expect(text.length).toBeGreaterThan(150);
    for (const s of text) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
    for (const p of solved) for (const m of p.methods ?? []) for (const s of m.steps) for (const x of sentences(s)) expect(prose(x), x).toBeLessThanOrEqual(25);
  });
});
