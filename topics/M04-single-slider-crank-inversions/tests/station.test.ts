import { describe, expect, it } from 'vitest';
import { queryAt, runOf } from '../model';
import { CRANKS, DEG, GUESSES, ROD_MM, allTested, chooseCrank, compareLine, endsLine, equation, foundText, guessLabel, guessLine, headline, innerMm, inputOf, isTested, learned, outcome, outerMm, progressText, question, runFor, setGuess, sliderMm, startSnapshot, stepTravel, stepsLine, strokeMm, testedCount, toggleStroke, turnTo } from '../station';
import type { CrankMm, StationSnapshot } from '../station';

const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Do the test the way a learner does: turn the handle to each dead centre in turn. */
function testCrank(s: StationSnapshot, crank: CrankMm): StationSnapshot {
  let now = apply(s, chooseCrank(s, crank));
  now = apply(now, turnTo(now, 0)); now = apply(now, turnTo(now, 180));
  return now;
}

describe('the numbers come from the topic model', () => {
  it('gives stroke 2r and the two dead centres rod + crank and rod - crank for the three cranks (chapter SSOT M04: r = 40 mm, rod 140 mm, stroke 80 mm)', () => {
    expect(CRANKS.map(strokeMm)).toEqual([60, 80, 100]);
    expect(CRANKS.map(outerMm)).toEqual([170, 180, 190]);
    expect(CRANKS.map(innerMm)).toEqual([110, 100, 90]);
  });
  it('is the model run, not a copy of it', () => {
    const run = runOf(inputOf(40));
    expect(run.classification).toBe('regular');
    expect(strokeMm(40)).toBe(Math.round(run.stroke! * 1000));
    expect(sliderMm(40, 60)).toBeCloseTo(queryAt(inputOf(40), 60 * DEG).x! * 1000, 9);
    expect(runFor(50).xMax! * 1000).toBeCloseTo(ROD_MM + 50, 9);
  });
  it('writes the equation from the same numbers', () => {
    expect(equation(40)).toBe('stroke = (rod + crank) − (rod − crank) = (140 + 40) − (140 − 40) = 180 − 100 = 80 mm = 2 × 40 mm');
    expect(equation(30)).toBe('stroke = (rod + crank) − (rod − crank) = (140 + 30) − (140 − 30) = 170 − 110 = 60 mm = 2 × 30 mm');
  });
});

describe('the test: both dead centres must be seen', () => {
  it('starts untested, at the start crank and angle, with nothing shown', () => {
    expect(startSnapshot.crank).toBe(40); expect(startSnapshot.deg).toBe(60);
    expect(testedCount(startSnapshot)).toBe(0); expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe(''); expect(startSnapshot.stroke).toBe(false);
  });
  it('a turn that passes the outer centre (0) counts it; the inner centre (180) still has to be seen', () => {
    let s = apply(startSnapshot, turnTo(startSnapshot, 20)); // 60 -> 20: not there yet
    expect(s.records[40]).toMatchObject({ out: false, in: false });
    s = apply(s, turnTo(s, 350)); // 20 -> 350 the short way passes 0
    expect(s.records[40]).toMatchObject({ out: true, in: false });
    expect(isTested(s.records[40])).toBe(false);
    expect(foundText(s.records[40])).toBe('Ends seen: 1 of 2');
    s = apply(s, turnTo(s, 175)); s = apply(s, turnTo(s, 185)); // passes 180 in steps
    expect(isTested(s.records[40])).toBe(true);
    expect(foundText(s.records[40])).toBe('Ends seen: 2 of 2');
  });
  it('a slow turn in either direction counts, and the angle wraps', () => {
    let s: StationSnapshot = apply(startSnapshot, turnTo(startSnapshot, 359));
    expect(s.deg).toBe(359); expect(s.records[40].out).toBe(true); // 60 -> 359: short way is backwards through 0
    s = apply(s, turnTo(s, 361)); expect(s.deg).toBe(1);
    s = apply(startSnapshot, turnTo(startSnapshot, 120)); s = apply(s, turnTo(s, 190));
    expect(s.records[40].in).toBe(true); // 120 -> 190 passes 180
  });
  it('a jump of more than a quarter turn counts only where it lands (the slider set straight to 180 or 0)', () => {
    let s = apply(startSnapshot, turnTo(startSnapshot, 180)); // 60 -> 180 is a jump
    expect(s.records[40]).toMatchObject({ out: false, in: true });
    s = apply(s, turnTo(s, 0)); // 180 -> 0 is a half turn
    expect(s.records[40]).toMatchObject({ out: true, in: true });
  });
  it('a jump that skips over a dead centre does not count it', () => {
    const s = apply(startSnapshot, turnTo(startSnapshot, 300)); // 60 -> 300 the short way passes 0, but it is a 120 degree jump
    expect(s.records[40].out).toBe(false);
  });
  it('seeing the ends on one crank does not test another', () => {
    const s = testCrank(startSnapshot, 30);
    expect(isTested(s.records[30])).toBe(true); expect(isTested(s.records[40])).toBe(false); expect(isTested(s.records[50])).toBe(false);
    expect(testedCount(s)).toBe(1); expect(progressText(s)).toBe('Cranks tested: 1 of 3');
  });
  it('turning to the angle it already has changes nothing', () => expect(turnTo(startSnapshot, 60)).toEqual({}));
});

describe('the optional guess', () => {
  it('is a number of crank lengths shown as millimetres, and starts empty', () => {
    expect(GUESSES).toEqual([1, 2, 3]);
    expect(GUESSES.map(g => guessLabel(40, g))).toEqual(['40 mm', '80 mm', '120 mm']);
    expect(startSnapshot.records[40].guess).toBeNull();
  });
  it('can be set, changed and cleared before the test, and is locked after it', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 1));
    expect(s.records[40].guess).toBe(1);
    s = apply(s, setGuess(s, 3)); expect(s.records[40].guess).toBe(3);
    s = apply(s, setGuess(s, 3)); expect(s.records[40].guess).toBeNull();
    s = apply(s, setGuess(s, 1)); s = testCrank(s, 40);
    expect(setGuess(s, 2)).toEqual({}); expect(s.records[40].guess).toBe(1);
  });
  it('is never marked: the line says it matched or gives the model number, in neutral words', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 2)); s = testCrank(s, 40);
    expect(guessLine(s.records[40], 40)).toBe('You guessed 80 mm: that matches.');
    let t = apply(startSnapshot, setGuess(startSnapshot, 1)); t = testCrank(t, 40);
    expect(guessLine(t.records[40], 40)).toBe('You guessed 40 mm; the stroke is 80 mm. Show the stroke explains why.');
    expect(guessLine(startSnapshot.records[40], 40)).toBe('');
  });
});

describe('the sentences', () => {
  it('says nothing about the result before the test is done, then gives headline, guess, comparison and the two ends', () => {
    expect(outcome(startSnapshot)).toBe('');
    let s = apply(startSnapshot, chooseCrank(startSnapshot, 50)); s = apply(s, setGuess(s, 1)); s = testCrank(s, 50);
    expect(outcome(s)).toBe('The piston travelled 100 mm between its two ends: twice the 50 mm crank. You guessed 50 mm; the stroke is 100 mm. Show the stroke explains why. Compared with the 40 mm crank: 10 mm more crank gives 20 mm more stroke. At the ends the crank and rod line up: the piston pin is 190 mm from the crank pivot with the crank pointing out (rod + crank), and 90 mm with it folded back (rod − crank).');
  });
  it('compares only against the start crank, in both directions', () => {
    expect(compareLine(40)).toBe('');
    expect(compareLine(30)).toBe('Compared with the 40 mm crank: 10 mm less crank gives 20 mm less stroke.');
    expect(compareLine(50)).toBe('Compared with the 40 mm crank: 10 mm more crank gives 20 mm more stroke.');
  });
  it('asks a question for each crank and the headline never claims force, speed or load (PV14)', () => {
    expect(question(40)).toBe('With a 40 mm crank, how far does the piston travel between its two ends?');
    expect(question(30)).toContain('30 mm crank now');
    for (const c of CRANKS) for (const t of [headline(c), endsLine(c), equation(c), question(c)]) expect(t).not.toMatch(/force|load|pressure|torque|speed|power|friction/i);
  });
  it('gives what did you learn only after all three cranks are tested, from the model numbers', () => {
    let s = startSnapshot;
    for (const c of [30, 40] as const) { s = testCrank(s, c); expect(learned(s)).toBe(''); expect(allTested(s)).toBe(false); }
    s = testCrank(s, 50);
    expect(allTested(s)).toBe(true);
    expect(learned(s)).toBe('You found strokes of 60 mm for a 30 mm crank, 80 mm for a 40 mm crank, 100 mm for a 50 mm crank. In this in-line engine the piston always travels twice the crank length between its two ends: furthest out when crank and rod line up one way, furthest in when they fold back.');
  });
  it('toggles the stroke markers without changing the test', () => {
    const s = apply(startSnapshot, toggleStroke(startSnapshot));
    expect(s.stroke).toBe(true); expect(apply(s, toggleStroke(s)).stroke).toBe(false);
    expect(testedCount(s)).toBe(0);
  });
  it('choosing the crank already on show changes nothing', () => expect(chooseCrank(startSnapshot, 40)).toEqual({}));
});

describe('equal steps of the crank, unequal steps of the piston (the ticks inside Show the stroke)', () => {
  // Reference values worked outside the code from x = r cos q + sqrt(l^2 - r^2 sin^2 q), rod 140 mm (Python, double precision).
  const reference: Record<number, number[]> = { 30: [4.825, 12.607, 15.82, 14.18, 9.355, 3.213], 40: [6.795, 17.558, 21.483, 18.517, 11.724, 3.923], 50: [8.949, 22.916, 27.368, 22.632, 13.687, 4.449] };
  it('gives the six 30 degree steps from the model, and they add up to the stroke', () => {
    for (const c of CRANKS) {
      const steps = stepTravel(c);
      expect(steps.map(s => [s.from, s.to])).toEqual([[0, 30], [30, 60], [60, 90], [90, 120], [120, 150], [150, 180]]);
      steps.forEach((s, i) => expect(s.mm, `${c} mm step ${i}`).toBeCloseTo(reference[c]![i]!, 3));
      expect(steps.reduce((a, s) => a + s.mm, 0)).toBeCloseTo(strokeMm(c), 9);
    }
  });
  it('says so in one sentence, naming the smallest and the largest step and no speed', () => {
    expect(stepsLine(40)).toBe('The small ticks on the bar show the piston pin at every 30 degrees of crank. Equal steps of the crank do not move the piston by equal amounts: 3.9 mm between 150 and 180 degrees, 21.5 mm between 60 and 90 degrees.');
    expect(stepsLine(30)).toContain('3.2 mm between 150 and 180 degrees, 15.8 mm between 60 and 90 degrees');
    expect(stepsLine(50)).toContain('4.4 mm between 150 and 180 degrees, 27.4 mm between 60 and 90 degrees');
    for (const c of CRANKS) expect(stepsLine(c)).not.toMatch(/speed|fast|slow|force|time/i);
  });
});
