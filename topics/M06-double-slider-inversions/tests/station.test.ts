import { describe, expect, it } from 'vitest';
import { oldhamAt, oldhamOrbit } from '../model';
import { DEG, MM, OFFSETS, START_DEG, START_OFFSET, allTested, centreMm, chooseOffset, circleMm, compareLine, equation, foundText, guessLine, headline, isTested, learned, outcome, outputDeg, positionsSeen, progressText, question, readout, setGuess, slide, startSnapshot, testedCount, toggleCircle, turnTo, turnsPerTurn } from '../station';
import type { OffsetMm, StationSnapshot } from '../station';

const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Turn the shaft the way a learner does: steps of at most 60 degrees through a full circle. */
const fullTurn = (s: StationSnapshot): StationSnapshot => { let now = s; for (const a of [120, 180, 240, 300, 360, 60, 120]) now = apply(now, turnTo(now, a)); return now; };
const testOffset = (s: StationSnapshot, o: OffsetMm): StationSnapshot => fullTurn(apply(s, chooseOffset(s, o)));

describe('the numbers come from the topic model', () => {
  it('the disc centre circles the midpoint of the shafts on a circle one offset across, twice per turn (chapter SSOT M06; model.ts)', () => {
    expect(OFFSETS.map(circleMm)).toEqual([0, 10, 30]);
    expect(OFFSETS.map(turnsPerTurn)).toEqual([null, 2, 2]);
    expect(oldhamOrbit({ e: 0.03 }).radius * MM).toBeCloseTo(15, 9);
  });
  it('the disc centre is on both slot lines (independent check): C - A along the input slot, C - B along the output slot, at every angle', () => {
    for (const e of [10, 30]) for (let d = 0; d < 360; d += 7) {
      const q = d * DEG, [cx, cy] = centreMm(e, d), u = [Math.cos(q), Math.sin(q)], v = [-Math.sin(q), Math.cos(q)];
      // cross products with the slot directions vanish: C lies on the line through A along u and on the line through B along v
      expect(cx * u[1]! - cy * u[0]!).toBeCloseTo(0, 9);
      expect((cx - e) * v[1]! - cy * v[0]!).toBeCloseTo(0, 9);
    }
  });
  it('the output slot stays a quarter turn on from the input slot, so the output hub turns exactly with the input (ideal speed unchanged)', () => {
    for (let d = 0; d < 360; d += 11) expect(outputDeg(d)).toBe(d);
    expect(readout(125.4)).toBe('Input 125° · Output 125°');
  });
  it('is the model pose, not a copy of it', () => {
    const p = oldhamAt({ e: 0.03 }, 70 * DEG);
    expect(centreMm(30, 70)[0]).toBeCloseTo(p.C![0] * MM, 9);
    expect(slide(30, 70).s).toBeCloseTo(p.s! * MM, 9);
    expect(slide(0, 70)).toEqual({ s: 0, t: 0 });
    expect(Math.max(...Array.from({ length: 361 }, (_, d) => Math.abs(slide(30, d).s)))).toBeCloseTo(30, 6);
  });
});

describe('the test: a full turn of the input shaft', () => {
  it('starts untested at the start offset and angle with nothing shown', () => {
    expect(startSnapshot.offset).toBe(START_OFFSET); expect(startSnapshot.deg).toBe(START_DEG);
    expect(testedCount(startSnapshot)).toBe(0); expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe(''); expect(startSnapshot.circle).toBe(false);
  });
  it('a quarter turn is not enough; a full circle is', () => {
    const quarter = apply(startSnapshot, turnTo(startSnapshot, 150));
    expect(isTested(quarter.records[10])).toBe(false);
    const full = fullTurn(startSnapshot);
    expect(isTested(full.records[10])).toBe(true);
    expect(outcome(full)).toContain('turned exactly as far as the input');
  });
  it('a jump counts only where it lands', () => {
    const jumped = apply(startSnapshot, turnTo(startSnapshot, 240));
    expect(jumped.records[10].seen & (1 << 5)).toBe(0);
    expect(jumped.records[10].seen & (1 << 8)).not.toBe(0);
    expect(positionsSeen(jumped.records[10])).toBe(2);
  });
  it('each offset keeps its own record', () => {
    let s = testOffset(startSnapshot, 30);
    s = apply(s, chooseOffset(s, 0));
    expect(isTested(s.records[30])).toBe(true); expect(isTested(s.records[0])).toBe(false); expect(testedCount(s)).toBe(1);
  });
  it('all three offsets tested reveal what did you learn, and not before', () => {
    let s = testOffset(startSnapshot, 10); s = testOffset(s, 30);
    expect(learned(s)).toBe('');
    s = testOffset(s, 0);
    expect(allTested(s)).toBe(true); expect(progressText(s)).toBe('Offsets tested: 3 of 3');
    expect(learned(s)).toContain('0 mm: no slide; 10 mm: a circle 10 mm across; 30 mm: a circle 30 mm across.');
    expect(learned(s)).toContain('the output shaft turned exactly with the input');
  });
});

describe('guess and sentences', () => {
  it('a guess is optional, can be cleared, and is locked after the test', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'different'));
    expect(s.records[10].guess).toBe('different');
    s = apply(s, setGuess(s, 'different')); expect(s.records[10].guess).toBeNull();
    s = apply(s, setGuess(s, 'different')); s = fullTurn(s);
    expect(setGuess(s, 'same')).toEqual({});
    expect(guessLine(s.records[10])).toBe('You guessed a different speed; the output turned exactly with the input at every angle. Show the circle explains how.');
    expect(guessLine({ guess: 'same', seen: 0 })).toBe('You guessed the same speed: that matches.');
    expect(guessLine({ guess: null, seen: 0 })).toBe('');
  });
  it('asks one question per offset and compares the circle with the start offset', () => {
    expect(question(10)).toBe('With the shafts 10 mm apart, will the output shaft turn at the same speed as the input?');
    expect(question(0)).toBe('Now in line, 0 mm apart. Will the output shaft turn at the same speed as the input?');
    expect(question(30)).toBe('30 mm apart now. Will the output shaft turn at the same speed as the input?');
    expect(compareLine(10)).toBe('');
    expect(compareLine(30)).toBe('Compared with the 10 mm offset: the circle is 20 mm wider, and the speed is the same.');
    expect(compareLine(0)).toBe('Compared with the 10 mm offset: the circle is gone, and the speed is the same.');
  });
  it('the outcome says what the model gives for each offset', () => {
    expect(headline(30)).toBe('The output shaft turned exactly as far as the input, all the way round, with the shafts 30 mm apart. The middle disc slid up to 30 mm either way along each slot (60 mm end to end), and its centre went twice round a circle 30 mm across for each turn.');
    expect(headline(0)).toContain('did not slide at all');
  });
  it('writes the equation from the same offset', () => {
    expect(equation(30)).toBe('disc centre = (e cos² q, e cos q sin q) = (e/2 + (e/2) cos 2q, (e/2) sin 2q): a circle of diameter e = 30 mm about the midpoint of the shafts, twice per turn');
    expect(equation(0)).toContain('nothing slides');
  });
  it('reports progress without giving the answer away, and toggles the circle', () => {
    expect(foundText(startSnapshot.records[10])).toBe('Positions seen: 1 of 12');
    expect(apply(startSnapshot, toggleCircle(startSnapshot)).circle).toBe(true);
  });
});
