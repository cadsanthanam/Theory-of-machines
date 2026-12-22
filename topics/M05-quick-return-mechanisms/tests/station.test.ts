// The teaching loop of station 5 (chapter SSOT PV15): every sentence against an independent calculation of the two stroke angles.
import { describe, expect, it } from 'vitest';
import { partById } from '../parts';
import { START_CASE, startSnapshot } from '../plantStore';
import type { CaseKey, CaseValues, Guess, PlantSnapshot } from '../plantStore';
import { GUESSES, actual, arrive, caseKey, cranksTested, equation, finishTurn, guessLabel, guessLine, headline, isStart, learned, outcome, progressText, question, reasonFor, recordOf, setGuess } from '../station';
import { sentences, words } from '../../../src/shared/learning/authoring';

// Independent of model.ts: the ram position from the joints, and the angle turned while the ram moves left, counted in steps of 0.01 degree.
const ram = (c: CaseValues, deg: number) => {
  const t = (deg * Math.PI) / 180, x = c.r * Math.cos(t), y = c.d + c.r * Math.sin(t), q = Math.hypot(x, y), px = (c.L * x) / q, py = (c.L * y) / q;
  return px + Math.sqrt(c.rod ** 2 - (c.L - py) ** 2);
};
const cache = new Map<string, { cut: number; stroke: number }>();
const swept = (c: CaseValues) => {
  const key = caseKey(c), known = cache.get(key);
  if (known) return known;
  let left = 0, lo = Infinity, hi = -Infinity, before = ram(c, 0);
  for (let i = 1; i <= 36000; i++) { const x = ram(c, i / 100); if (x < before) left++; lo = Math.min(lo, x); hi = Math.max(hi, x); before = x; }
  const out = { cut: left / 100, stroke: hi - lo };
  cache.set(key, out);
  return out;
};
const values = (id: 'crank' | 'lever' | 'frame' | 'rod') => partById(id).choices.map(c => c.value);
const all: CaseValues[] = values('crank').flatMap(r => values('lever').flatMap(L => values('frame').flatMap(d => values('rod').map(rod => ({ r, L, d, rod })))));
const at = (patch: Partial<PlantSnapshot>, from: PlantSnapshot = startSnapshot): PlantSnapshot => ({ ...from, ...patch });
const play = (s: PlantSnapshot) => at(finishTurn(s), s);

describe('station 5, question and guess', () => {
  it('asks one question, with three guesses, and does not answer it', () => {
    expect(GUESSES).toHaveLength(3);
    for (const c of all) {
      expect(question(c).match(/\?/g), caseKey(c)).toHaveLength(1);
      expect(new Set(GUESSES.map(g => guessLabel(c, g))).size).toBe(3);
      expect(question(c)).not.toMatch(/\b(longer|bigger|smaller|quicker|faster|slower)\b/);
    }
    expect(question(START_CASE)).toContain('compare with the time for the return?');
    expect(question({ ...START_CASE, r: 80, d: 240 })).toBe('Compared with the start machine, how big a share of each turn does the cut take now?');
  });
  it('the right guess is the one the swept motion gives, for all 81 cases, and each of the three is right somewhere', () => {
    const seen = new Set<Guess>();
    for (const c of all) {
      const share = swept(c).cut, against = isStart(c) ? 180 : swept(START_CASE).cut, expected: Guess = Math.abs(share - against) < 0.05 ? 'same' : share < against ? 'less' : 'more';
      expect(actual(c), caseKey(c)).toBe(expected); seen.add(actual(c));
    }
    expect(seen.size).toBe(3);
  });
  it('a guess can be set, changed and cleared until the turn is finished, and then it is locked', () => {
    let s = at(setGuess(startSnapshot, 'same')); expect(recordOf(s).guess).toBe('same');
    expect(recordOf(at(setGuess(s, 'same'), s)).guess).toBeNull();
    s = at(setGuess(s, 'more'), s); expect(recordOf(s).guess).toBe('more');
    s = play(s); expect(recordOf(s)).toEqual({ guess: 'more', tested: true });
    expect(setGuess(s, 'less')).toEqual({}); expect(finishTurn(s)).toEqual({});
    expect(recordOf(at({ r: 80 }, s))).toEqual({ guess: null, tested: false }); // another case has its own record
  });
});

describe('station 5, outcome', () => {
  it('says nothing before a full turn, and then the ratio of the swept angles, for all 81 cases', () => {
    for (const c of all) {
      const s = at(c); expect(outcome(s)).toBe('');
      const { cut } = swept(c);
      expect(headline(c)).toBe(`With the ${c.r} mm crank, cutting takes about ${(cut / (360 - cut)).toFixed(1)} times as long as the return.`);
      expect(outcome(play(s)).startsWith(headline(c))).toBe(true);
    }
  });
  it('comments on a guess only when one was made, and says whether it matched', () => {
    expect(guessLine(START_CASE, null)).toBe('');
    expect(guessLine(START_CASE, 'more')).toBe('You guessed more time: that matches.');
    expect(guessLine(START_CASE, 'same')).toBe('You guessed the same time; the cut takes more time.');
    expect(guessLine({ ...START_CASE, rod: 310 }, 'more')).toBe('You guessed a bigger share; it is the same share as on the start machine.');
    expect(guessLine({ ...START_CASE, d: 240 }, 'more')).toBe('You guessed a bigger share; it is a smaller share than on the start machine.');
    for (const c of all) for (const g of GUESSES) expect(guessLine(c, g).endsWith('that matches.')).toBe(g === actual(c));
  });
  it('the reason carries the angles and the stroke of the swept motion', () => {
    expect(reasonFor(null, START_CASE)).toContain('turns 240° during the cut and only 120° during the return');
    for (const c of all) {
      const { cut, stroke } = swept(c);
      const [a, b] = (reasonFor(null, c).match(/[\d.]+(?=°)/g) ?? []).map(Number);
      expect(Math.abs(a! - cut), caseKey(c)).toBeLessThan(0.08); expect(Math.abs(b! - (360 - cut)), caseKey(c)).toBeLessThan(0.08);
      if (!isStart(c)) expect(Math.abs(Number(/now ([\d.]+) mm/.exec(reasonFor('L', c))![1]) - stroke), caseKey(c)).toBeLessThan(0.06);
    }
  });
  it('the equation can be retraced from its printed numbers, for all 81 cases', () => {
    for (const c of all) {
      const [first, second, third] = equation(c), alpha = Number(/α = ([\d.]+)°/.exec(first!)![1]), [, sine] = /= ([\d.]+), so/.exec(first!)!;
      expect(Number((c.r / c.d).toFixed(3))).toBe(Number(sine)); expect(Math.abs(Math.sin((alpha * Math.PI) / 180) - Number(sine))).toBeLessThan(0.0015);
      const cut = Number(/= ([\d.]+)° during the cut/.exec(second!)![1]), back = Number(/= ([\d.]+)° during the return/.exec(second!)![1]);
      expect(Number((180 + 2 * alpha).toFixed(1)), caseKey(c)).toBe(cut); expect(Number((180 - 2 * alpha).toFixed(1)), caseKey(c)).toBe(back);
      const [, x, y, q] = /= ([\d.]+) \/ ([\d.]+) = ([\d.]+)\.$/.exec(third!)!;
      expect([Number(x), Number(y)]).toEqual([cut, back]); expect(Number((cut / back).toFixed(2)), caseKey(c)).toBe(Number(q));
      expect(Math.abs(cut - swept(c).cut), caseKey(c)).toBeLessThan(0.08);
    }
  });
});

describe('station 5, what did you learn', () => {
  it('comes only after all three cranks are tested with the pivots where they are, with the swept ratios', () => {
    let s = startSnapshot;
    for (const [i, r] of [100, 80, 120].entries()) { expect(learned(s)).toBe(''); s = play(at({ r }, s)); expect(progressText(s)).toBe(`Cranks tested: ${i + 1} of 3`); }
    const ratio = (r: number, d: number) => { const { cut } = swept({ ...START_CASE, r, d }); return (cut / (360 - cut)).toFixed(1); };
    expect(learned(s)).toContain(`With the pivots 200 mm apart, cutting took about ${ratio(80, 200)}, ${ratio(100, 200)} and ${ratio(120, 200)} times as long as the return for cranks of 80, 100 and 120 mm.`);
    expect(learned(s)).toContain('This holds for a steady crank that is shorter than the distance between the pivots.');
    expect(learned(at({ L: 210, rod: 310 }, s))).toBe(learned(s)); // lever and rod do not change the times
    const apart = at({ d: 160 }, s);
    expect(cranksTested(apart)).toEqual([]); expect(learned(apart)).toBe('');
    const again = [80, 100, 120].reduce((q, r) => play(at({ r }, q)), apart);
    expect(learned(again)).toContain(`With the pivots 160 mm apart, cutting took about ${ratio(80, 160)}, ${ratio(100, 160)} and ${ratio(120, 160)} times`);
  });
  it('keeps to short plain sentences with no internal name', () => {
    const s = [80, 100, 120].reduce((q, r) => play(at({ r }, q)), startSnapshot);
    const keys: (CaseKey | null)[] = [null, 'r', 'L', 'd', 'rod'];
    for (const line of [arrive, learned(s), ...all.flatMap(c => [question(c), headline(c), ...equation(c), ...keys.map(k => reasonFor(k, c)), ...GUESSES.map(g => guessLine(c, g))])]) {
      expect(line).not.toMatch(/\b(M0\d|SSOT|LO\d|omega|theta)\b|counter-?clockwise/);
      for (const x of sentences(line)) expect(words(x), x).toBeLessThanOrEqual(30);
    }
  });
});
