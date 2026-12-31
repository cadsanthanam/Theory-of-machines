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
/** Independent reference: B by the intersection of two circles, its motion by central differences in time of θ(t) = θ + ωt + αt²/2. No production model. */
function motionOfB([a, b, c, g]: readonly number[], deg: number, w: number, al: number) {
  const h = 1e-4, at = (t: number) => {
    const th = (deg * Math.PI) / 180 + w * t + (al * t * t) / 2, A = [a! * Math.cos(th), a! * Math.sin(th)], dx = g! - A[0]!, dy = -A[1]!, d = Math.hypot(dx, dy), k = (b! * b! - c! * c! + d * d) / (2 * d), m = Math.sqrt(b! * b! - k * k);
    const B = [A[0]! + (k * dx - m * dy) / d, A[1]! + (k * dy + m * dx) / d];
    return { B, coupler: Math.atan2(B[1]! - A[1]!, B[0]! - A[0]!), rocker: Math.atan2(B[1]!, B[0]! - g!) };
  };
  const p = at(h), o = at(0), n = at(-h), second = (x: number, y: number, z: number) => (x - 2 * y + z) / (h * h);
  const aB = [0, 1].map((i) => second(p.B[i]!, o.B[i]!, n.B[i]!) / 1000), u = [Math.cos(o.rocker), Math.sin(o.rocker)];
  return { above: o.B[1]! > 0, aB: Math.hypot(aB[0]!, aB[1]!), aBn: Math.abs(aB[0]! * u[0]! + aB[1]! * u[1]!), aBt: Math.abs(aB[1]! * u[0]! - aB[0]! * u[1]!), alpha3: second(p.coupler, o.coupler, n.coupler), alpha4: second(p.rocker, o.rocker, n.rocker) };
}
// Literal right-hand sides are the values printed in the topic SSOT (3.3, 3.4; fixtures K05-F11 to K05-F14). Full-precision checks use reference.json
// (from the chapter reference script), never the production model; reference.json has no K05-F11 case, and W1 is its K05-F6 (the same pose).
describe('K05 solved problems against the SSOT values', () => {
  it('has the five problems of the SSOT, each practice opposite the worked example of its kind (W2 and P2 steady, W3 and P1 speeding up)', () => {
    expect(solved.map((p) => p.id)).toEqual(['K05-W2', 'K05-W3', 'K05-W1', 'K05-P2', 'K05-P1']);
    for (const [a, b, text] of [['K05-W2', 'K05-P2', 'steady'], ['K05-W3', 'K05-P1', 'speeding up']] as const) for (const id of [a, b]) expect(byId(solved, id).given!.at(-1), id).toContain(text);
  });
  it('every four-bar problem says where the crank angle starts, which way the crank turns and what open assembly means, and names no other problem', () => {
    const all = [...solved, byId(items, 'K05-T5'), byId(items, 'K05-T6')];
    for (const p of all) { const g = p.given!.join('. '); expect(g, p.id).toMatch(/Crank angle \d+°, measured anticlockwise from the frame line/); expect(g, p.id).toMatch(/Crank turning anticlockwise at/); expect(g, p.id).toContain('Open assembly: the rocker end B is above the frame line'); }
    for (const p of [...solved, ...items]) expect(JSON.stringify([p.prompt, p.given, p.hint, p.slip, p.explanation, p.methods]), p.id).not.toMatch(/K0\d|preset|counter-clockwise/);
  });
  it('W3, T5 and T6 equal an independent solution (circle intersection and differences in time)', () => {
    for (const [p, rig, deg, w, al] of [[byId(solved, 'K05-W3'), [45, 130, 100, 140], 75, 6, 20], [byId(items, 'K05-T5'), [35, 90, 75, 100], 60, 10, 0], [byId(items, 'K05-T6'), [45, 110, 85, 120], 200, 6, 0]] as const) {
      const r = motionOfB(rig, deg, w, al); expect(r.above).toBe(true);
      for (const id of ['aB', 'aBn', 'alpha3', 'alpha4', ...(p.id === 'K05-W3' ? ['aBt'] : [])] as const) expect(num(p, id), p.id + ' ' + id).toBeCloseTo(r[id as 'aB'], 3);
    }
    expect(num(byId(solved, 'K05-W3'), 'aA')).toBeCloseTo(0.045 * Math.hypot(36, 20), 9);
  });
  const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
  // Each value meets its topic SSOT 3.3 print to the last printed digit (half a unit of it). A printed 0 is an exact zero, so it gets the
  // KM3 tolerance of topic SSOT 2.1: 1e-9 of the natural scale r ω² (3 m/s² here), floor 1e-12.
  const pr = (a: number, text: string) => { const d = (text.split('.')[1] ?? '').length; expect(Math.abs(a - Number(text)), text).toBeLessThanOrEqual(Number(text) === 0 ? 3e-9 : 0.5 * 10 ** -d + 1e-12); };
  it('W1, every value to its last printed digit: a_A 3.00, a_B 1.52 all along the path, α3 +3.61, α4 -21.7', () => { const p = byId(solved, 'K05-W1'); pr(num(p, 'aA'), '3.00'); pr(num(p, 'aB'), '1.52'); pr(num(p, 'aBn'), '0'); pr(num(p, 'aBt'), '1.52'); pr(num(p, 'alpha3'), '3.61'); pr(num(p, 'alpha4'), '-21.7'); });
  it('W2, every value to its last printed digit: a_A 3.20, a_B 4.51 (toward the pivot 0.0963, along the path 4.50), α3 +20.9, α4 +45.0', () => { const p = byId(solved, 'K05-W2'); pr(num(p, 'aA'), '3.20'); pr(num(p, 'aB'), '4.51'); pr(num(p, 'aBn'), '0.0963'); pr(num(p, 'aBt'), '4.50'); pr(num(p, 'alpha3'), '20.9'); pr(num(p, 'alpha4'), '45.0'); });
  it('P1, every value to its last printed digit: a_A 3.35, a_B 4.75, α3 +13.6, α4 +47.5', () => { const p = byId(solved, 'K05-P1'); pr(num(p, 'aA'), '3.35'); pr(num(p, 'aB'), '4.75'); pr(num(p, 'alpha3'), '13.6'); pr(num(p, 'alpha4'), '47.5'); });
  it('P2, every value to its last printed digit: a_A 5.76, a_B 4.29 (toward the pivot 1.75, along the path 3.91), α3 +35.2, α4 +48.9', () => { const p = byId(solved, 'K05-P2'); pr(num(p, 'aA'), '5.76'); pr(num(p, 'aB'), '4.29'); pr(num(p, 'aBn'), '1.75'); pr(num(p, 'aBt'), '3.91'); pr(num(p, 'alpha3'), '35.2'); pr(num(p, 'alpha4'), '48.9'); });
  it('the answers printed in the SSOT table 3.3 are marked right; a_B 10 percent high or α4 with its sign reversed is marked wrong', () => {
    // field order: a_A, a_B toward the pivot, a_B along the path, a_B, α3, α4 (signed). P1's two parts of a_B are not printed in the SSOT table;
    // they are the chapter reference output's aB_n 0.0963 and aB_t 4.7499 for K05-P1.
    const printed: Record<string, string[]> = {
      'K05-W1': ['3.00', '0', '1.52', '1.52', '3.61', '-21.7'],
      'K05-W2': ['3.20', '0.0963', '4.50', '4.51', '20.9', '45.0'],
      'K05-W3': ['1.85', '0.473', '1.76', '1.82', '6.00', '17.6'], // the independent solution above
      'K05-P1': ['3.35', '0.0963', '4.75', '4.75', '13.6', '47.5'],
      'K05-P2': ['5.76', '1.75', '3.91', '4.29', '35.2', '48.9']
    };
    for (const p of solved) {
      const v = printed[p.id]!;
      expect(p.fields.map((f) => f.id), p.id).toEqual(['aA', 'aBn', 'aBt', 'aB', 'alpha3', 'alpha4']);
      expect(markAll(v, p.fields).allRight, p.id).toBe(true);
      const high = [...v]; high[3] = (Number(v[3]) * 1.1).toFixed(2); expect(markAll(high, p.fields).marks[3], p.id).toBe('wrong');
      const flipped = [...v]; flipped[5] = String(-Number(v[5])); expect(markAll(flipped, p.fields).marks[5], p.id).toBe('wrong');
    }
  });
  it('every expected value equals the reference cases to the model tolerance (W1 the folded stop K05-F6, W2 K05-F12, P1 K05-F13, P2 K05-F14)', () => {
    const len = (v: readonly number[]) => Math.hypot(v[0]!, v[1]!);
    for (const [id, f] of [['K05-W1', 'K05-F6'], ['K05-W2', 'K05-F12'], ['K05-P1', 'K05-F13'], ['K05-P2', 'K05-F14']] as const) {
      const c = ref.cases.find((x) => x.id === f)!, p = byId(solved, id), natural = (c.lengthsMm[0]! / 1000) * (c.omega2 ** 2 + Math.abs(c.alpha2));
      close(num(p, 'aA'), len(c.expected.aA), 1e-9 * natural); close(num(p, 'aBn'), len(c.expected.aBn), 1e-9 * natural); close(num(p, 'aBt'), len(c.expected.aBt), 1e-9 * natural); close(num(p, 'aB'), len(c.expected.aB), 1e-9 * natural);
      close(num(p, 'alpha3'), c.expected.al3, (1e-9 * natural) / (c.lengthsMm[1]! / 1000)); close(num(p, 'alpha4'), c.expected.al4, (1e-9 * natural) / (c.lengthsMm[2]! / 1000));
    }
  });
  it('worked examples: two methods, one to three sentences a step, 25 words or fewer each; W1 says the rocker is not turning', () => {
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods!.map((m) => m.name)).toEqual(['By construction', 'By the equations']); for (const m of p.methods!) for (const s of m.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(3); for (const x of sentences(s)) expect(prose(x), x).toBeLessThanOrEqual(25); } }
    expect(byId(solved, 'K05-W1').methods![1]!.steps.join(' ')).toContain('The rocker is not turning at this instant');
    expect(byId(solved, 'K05-W1').methods![0]!.steps.join(' ')).toContain('There is nothing to draw for it.'); // no zero-length line to draw
  });
});
describe('K05 assessment items against the SSOT answers', () => {
  it('has the eight items, two per objective', () => { expect(items.map((p) => p.id)).toEqual(['K05-T1', 'K05-T2', 'K05-T3', 'K05-T4', 'K05-T5', 'K05-T6', 'K05-T7', 'K05-T8']); for (const lo of ['LO1', 'LO2', 'LO3', 'LO4']) expect(items.filter((p) => p.lo === lo)).toHaveLength(2); });
  it('T1 6.48, 1.35, 6.62; T2 3 and 0.96 against the motion', () => {
    const a = byId(items, 'K05-T1'), b = byId(items, 'K05-T2'); expect(num(a, 'n')).toBeCloseTo(6.48, 2); expect(num(a, 't')).toBeCloseTo(1.35, 2); expect(num(a, 'a')).toBeCloseTo(6.62, 2);
    expect(num(b, 'n')).toBeCloseTo(3, 6); expect(num(b, 't')).toBeCloseTo(0.96, 6); expect(ans(b, 'dir')).toBe(1);
  });
  it('T3 the second statement; T4 the second statement', () => { expect(ans(byId(items, 'K05-T3'), 'which')).toBe(1); expect(ans(byId(items, 'K05-T4'), 'which')).toBe(1); });
  it('T3 and T4: the feedback names the slip of each wrong option', () => {
    const [a, b] = [byId(items, 'K05-T3').slip, byId(items, 'K05-T4').slip]; expect(a).toContain('If you said yes:'); expect(a).toContain('If you said toward the pivot only:'); expect(b).toContain('If you said yes:'); expect(b).toContain('If you chose 0.30: that is ω r = 10 × 0.030 = 0.30 m/s');
  });
  it('T5 a_B 3.72, α3 +32.7, α4 +49.1; T6 a_B 1.14, α3 +7.11, α4 -13.4', () => {
    const a = byId(items, 'K05-T5'), b = byId(items, 'K05-T6'); expect(num(a, 'aB')).toBeCloseTo(3.72, 2); expect(num(a, 'alpha3')).toBeCloseTo(32.7, 1); expect(num(a, 'alpha4')).toBeCloseTo(49.1, 1);
    expect(num(b, 'aB')).toBeCloseTo(1.14, 2); expect(num(b, 'alpha3')).toBeCloseTo(7.11, 2); expect(num(b, 'alpha4')).toBeCloseTo(-13.4, 1);
  });
  it('T7 4.6 m/s² (2.05 × 2.25); T8 the first statement', () => { expect(num(byId(items, 'K05-T7'), 'aB')).toBeCloseTo(4.6, 1); expect(ans(byId(items, 'K05-T8'), 'which')).toBe(0); });
});

it('K05 opens with a question about what can be seen, not about what made the rocker move', () => {
  expect(lesson.question).toBe('Its speed is zero for a moment. Is its acceleration zero too?');
  expect(lesson.intro).toMatch(/^The end of the rocker is at rest for an instant only/); // says at once whose speed is meant
});
describe('K05 sentence limit (working decision of 22 December 2026, provisional)', () => {
  it('no sentence of the lesson, the problems, the items or the station is longer than 25 words (in a worked step, symbols and numbers of a printed equation are not counted)', () => {
    const text: string[] = [lesson.question, lesson.intro, lesson.task, lesson.trap, ...lesson.transfer, lesson.recap, lesson.quiz, ...lesson.options, lesson.reason, ...(lesson.feedback ?? []), ...lesson.prior.map((p) => p[1]), ...lesson.concepts.flatMap((c) => [c[0], c[1]])];
    for (const p of [...solved, ...items]) text.push(p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((f) => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? [...f.options, ...(f.slips ?? [])] : [])]));
    for (const choice of [0, 1, 2, 3]) { const s = bench(choice); text.push(s.title, s.question, ...s.guess, s.instruction, ...s.cards, ...s.cases, ...s.machine, ...s.term, ...s.captions, s.outcome, ...s.why, s.learned); }
    expect(text.length).toBeGreaterThan(150);
    for (const s of text) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(25);
    for (const p of solved) for (const m of p.methods ?? []) for (const s of m.steps) for (const x of sentences(s)) expect(prose(x), x).toBeLessThanOrEqual(25);
  });
});
