// C05 view: what the Experiment will show. Values are compared with draft/fixtures.json, which the reference scripts write without the
// models; the rest checks the words, the plot, the drawing and the fields of "Change the cam".
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import type { LawKey } from '../../C02-follower-motion-laws/model';
import { CASES } from '../content';
import { choiceFor, jerkPieces, searchRange, segments, sweepValues, valueRows, accelerationEnd, accelerationPeak, accelerationPieces, accelerationRows, ACTIVITIES, camOf, changeInstruction, changeSentence, CHAPTER, CHANGE_CHOICES, curves, done, findLeast, followerAt, lawSentence, lawValues, meetsLimit, onGround, peaksOf, pointedReturnDeg, pressureCurve, read, ruleSentence, START, tableRows, textsOf, undercutSentence, verdictSentences, fig, plain } from '../view';

const expected = <T,>(id: string): T => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const sharp = { ...START, returnDeg: 30 };

describe('the sentences of the activities', () => {
  it('says what each change does at the least value that works', () => {
    expect(changeSentence(START, 'base-radius')).toBe('A base circle of 32.9 mm brings the return to 30°; the cam is 2.9 mm larger in radius.');
    expect(changeSentence(START, 'offset')).toBe('1.70 mm to the left brings the return to 30°, and the rise goes up to 18.9°.');
    expect(changeSentence(START, 'stroke-angle')).toBe('A return over 63.6° gives 30°, leaving 116.4° of dwell.');
    expect(changeSentence(START, 'roller-radius')).toBe('A roller of 12.9 mm brings the return to 30°, and leaves 12.97 mm for the cam.');
  });
  it('names the stroke that is over, and the rise when it is the worse one', () => {
    expect(changeInstruction(START)).toBe('The return is over the 30° line. Choose one change and bring it under.');
    expect(changeInstruction(CASES.P105)).toBe('The rise is over the 30° line. Choose one change and bring it under.');
    expect(changeSentence(CASES.P105, 'base-radius')).toBe('A base circle of 12.8 mm brings the rise to 30°; the cam is 0.8 mm larger in radius.');
    expect(changeSentence(CASES.P105, 'roller-radius')).toContain('brings the rise to 30°');
    expect(changeSentence(CASES.P105, 'stroke-angle')).toMatch(/^A rise over /);
  });
  it('gives the model’s sentence, not a growth, for a cam already within the limit', () => {
    const inside = { ...CASES.P105, baseMm: 15 };
    expect(changeInstruction(inside)).toBe('No stroke is over the 30° line. Try a change and see what it does.');
    expect(changeSentence(inside, 'base-radius')).toBe(findLeast(inside, 'base-radius').sentence);
  });
  it('names the rule that "Find the least" works to', () => {
    expect(ruleSentence(START, 'base-radius')).toBe('The rule: the pressure angle on both strokes at or below 30°.');
    expect(ruleSentence(START, 'offset')).toBe('The rule: the pressure angle on the return at or below 30°.');
    expect(ruleSentence(CASES.P105, 'stroke-angle')).toBe('The rule: the pressure angle on the rise at or below 30°.');
  });
  it('does not compare simple harmonic with itself', () => {
    expect(lawSentence(CHAPTER, 'simple-harmonic')).toMatch(/^Simple harmonic is the law the others are compared with/);
    expect(lawSentence(CHAPTER, 'simple-harmonic')).not.toContain('against');
  });
  it('gives the model’s own sentence with "Find the least"', () => {
    expect(findLeast(START, 'base-radius')).toMatchObject({ state: 'found', whole: 33, sentence: 'The least base circle radius that meets the rule is 32.92 mm; in whole millimetres, 33 mm.' });
    expect(findLeast(START, 'base-radius').value).toBeCloseTo(1000 * expected<{ value_m: number }>('C05-F5').value_m, 6);
  });
  it('says where the tip becomes a point and what a flat face needs', () => {
    expect(pointedReturnDeg(START)).toBeCloseTo(deg(expected<{ pointedReturnAngle_rad: number }>('C05-F11').pointedReturnAngle_rad), 6);
    expect(undercutSentence(START)).toBe('At a return of 32.9° the cam’s tip becomes a point; any shorter and the cam is undercut.');
    expect(undercutSentence({ ...START, tip: 'flat-face' })).toBe('With a flat face this 60° return already fails; the base circle must be larger than 70 mm.');
    expect(undercutSentence({ ...START, tip: 'flat-face', baseMm: 80 })).toContain('A flat face can follow this cam');
  });
  it('compares a law with simple harmonic motion', () => {
    expect(lawSentence(CHAPTER, 'cycloidal')).toBe('Cycloidal removes the step in acceleration, with a peak of 12.6 m/s² against 9.87 m/s², and the pressure angle on the rise becomes 21.2° against 17.0°.');
    expect(lawSentence(CHAPTER, 'uniform-acceleration')).toContain('keeps the step');
    expect(lawValues(CHAPTER, 'uniform-velocity')).toBeNull();
  });
  it('passes on the model’s verdicts', () => {
    expect(verdictSentences(START)).toEqual(['The return reaches 31.5°, over the 30° line. Choose one change to bring it under.']);
    expect(verdictSentences(sharp).some((m) => m.startsWith('This cam is undercut.'))).toBe(true);
  });
});

describe('values shown', () => {
  it('the largest angles are the reference’s', () => {
    const want = expected<{ peaks: { rise: { pressureAngle_rad: number }; return: { pressureAngle_rad: number; camAngle_rad: number } } }>('C05-F2').peaks, got = peaksOf(START);
    expect([got.rise, got.fall, got.fallAt]).toEqual([want.rise.pressureAngle_rad, want.return.pressureAngle_rad, want.return.camAngle_rad].map((x) => expect.closeTo(deg(x), 6)));
    expect(meetsLimit(START)).toBe(false);
    expect(meetsLimit({ ...START, baseMm: 33 })).toBe(true);
  });
  it('the table carries the reference’s numbers', () => {
    expect(tableRows(START)[1]!.cells).toEqual(['30°', '2.93', '13.9', 'to the left', '62.44']);
    expect(tableRows(START)[7]!.cells[3]).toBe('to the right');
  });
});

describe('the plot and the drawing', () => {
  it('cuts the plot at the line: only the return is over', () => {
    const pieces = pressureCurve(START);
    expect(pieces.map((p) => p.over)).toEqual([false, true, false]);
    for (const p of pieces.filter((x) => x.over)) { expect(p.points[0]![0]).toBeGreaterThan(180); expect(p.points.at(-1)![0]).toBeLessThan(240); }
    expect(pressureCurve({ ...START, baseMm: 33 }).map((p) => p.over)).toEqual([false]);
  });
  it('dots the undercut stretch and rings only a pointed tip', () => {
    expect(curves(START).cam.map((p) => p.cannotBeCut)).toEqual([false]);
    expect(curves(sharp).cam.map((p) => p.cannotBeCut)).toEqual([false, true, false]);
    expect(curves(START).pointedAt).toBeNull();
    expect(curves(START)).toMatchObject({ baseMm: 30, primeMm: 40 });
  });
  it('the roller’s centre on the ground is the pitch point turned with the cam', () => {
    for (const t of [30, 150, 210]) {
      const p = camOf(START).at((t * Math.PI) / 180).pitchPoint, g = onGround([1000 * p[0], 1000 * p[1]], t), c = followerAt(START, t);
      expect(g[0]).toBeCloseTo(c[0], 9); expect(g[1]).toBeCloseTo(c[1], 9);
    }
  });
  it('plots the acceleration over the rise and the top wait, with the motion topic’s peak', () => {
    const byLaw = expected<{ byLaw: { law: string; peakAcceleration_m_per_s2: number }[] }>('C05-F16').byLaw;
    for (const [name, law] of [['SHM', 'simple-harmonic'], ['CYC', 'cycloidal'], ['P345', 'polynomial-345']] as const) {
      const s = { ...CHAPTER, riseLaw: law }, points = accelerationPieces(s).filter((p) => p !== null);
      expect(accelerationPeak(s)).toBeCloseTo(byLaw.find((r) => r.law === name)!.peakAcceleration_m_per_s2, 6);
      // The return has its own law and larger steps; nothing of it is drawn.
      expect(Math.max(...points.map((p) => p[0]))).toBeCloseTo(accelerationEnd(s), 9);
      expect(Math.max(...points.map((p) => Math.abs(p[1])))).toBeLessThanOrEqual(accelerationPeak(s) + 1e-9);
    }
  });
  it('lists the same acceleration under the plot, with both sides of a step', () => {
    const rows = accelerationRows({ ...CHAPTER, riseLaw: 'uniform-acceleration' }), peak = accelerationPeak({ ...CHAPTER, riseLaw: 'uniform-acceleration' });
    expect(rows.map((r) => r[0])).toContain(`${plain(CHAPTER.riseDeg / 2)}°, just before`);
    expect(rows.find((r) => r[0] === `${plain(CHAPTER.riseDeg / 2)}°, just before`)![1]).toBe(fig(peak, 2));
    expect(rows.find((r) => r[0] === `${plain(CHAPTER.riseDeg / 2)}°, just after`)![1]).toBe(fig(-peak, 2));
    expect(rows.at(-1)![0]).toBe(`${plain(accelerationEnd(CHAPTER))}°`);
  });
  it('steps by twice its peak half way up a uniform-acceleration rise', () => {
    const want = expected<{ byLaw: { law: string; peakAcceleration_m_per_s2: number }[] }>('C05-F16').byLaw.find((r) => r.law === 'PAR')!;
    expect(lawValues(CHAPTER, 'uniform-acceleration')!.midStep).toBeCloseTo(2 * want.peakAcceleration_m_per_s2, 6);
    expect(lawValues(CHAPTER, 'cycloidal')!.midStep).toBe(0);
  });
});

describe('change the cam', () => {
  it('reads back what it showed', () => { expect(read(textsOf(START), START)).toEqual({ settings: START, errors: {}, message: '' }); });
  it('gives the sentence of the field that is wrong, and no cam', () => {
    const bad = read({ ...textsOf(START), limit: '46', base: '14', offset: '2.5', roller: 'x' }, START);
    expect(bad.settings).toBeNull();
    expect(bad.errors).toEqual({
      limit: 'The limit must be a whole number of degrees from 20 to 45.', base: 'The base circle radius must be a whole number of millimetres from 15 to 100.',
      offset: 'The position of the follower line must be a whole number of millimetres from −15 to 15.', roller: 'Enter a number.',
    });
  });
  it('passes on the model’s own rules', () => { expect(read({ ...textsOf(START), rise: '180', top: '180' }, START).message).toContain('no room left'); });
});

describe('activities', () => {
  it('has three, and each is done by the action it asks for', () => {
    expect(ACTIVITIES.map((a) => a.key)).toEqual(['change', 'undercut', 'laws']);
    expect(CHANGE_CHOICES.map((c) => c.key)).toEqual(['base-radius', 'offset', 'stroke-angle', 'roller-radius']);
    expect(done.change(START, false)).toBe(false); expect(done.change(START, true)).toBe(true); expect(done.change({ ...START, baseMm: 40 }, false)).toBe(true);
    expect(done.undercut(30, true)).toBe(true); expect(done.undercut(40, true)).toBe(false); expect(done.undercut(30, false)).toBe(false);
    expect(done.laws(new Set(['cycloidal', 'simple-harmonic']))).toBe(false); expect(done.laws(new Set(['cycloidal', 'simple-harmonic', 'polynomial-345']))).toBe(true);
  });
});

describe('the change offered for a cam', () => {
  it('makes the stroke that pushes harder longer', () => {
    expect(choiceFor(START, 'stroke-angle')).toMatchObject({ label: 'Return angle', field: 'returnDeg' });
    expect(choiceFor(CASES.P003, 'stroke-angle')).toMatchObject({ label: 'Rise angle', field: 'riseDeg' });
    expect(choiceFor(CASES.P003, 'base-radius').field).toBe('baseMm');
  });
  it('gives the values of the fixed table in the units of the controls', () => {
    expect(sweepValues(START, 'base-radius')).toEqual([20, 30, 40, 50, 60]);
    expect(sweepValues(START, 'offset')).toEqual([-15, -10, -5, 0, 5, 10, 15]);
    expect(sweepValues(START, 'stroke-angle')).toEqual([90, 60, 45, 40, 35, 30]);
  });
  it('says what “Find the least” tries', () => {
    expect(searchRange(START, 'base-radius')).toMatch(/^\d+ values from 5 mm to 200 mm$/);
    // The return pushes harder here, and moving the follower line left is what eases it, so only that side is searched.
    expect(searchRange(START, 'offset')).toMatch(/^\d+ values from 0 mm to 15 mm to the left$/);
  });
  it('keeps a value the cam on the page already has, and refuses another outside the range', () => {
    expect(read(textsOf(CASES.P101), CASES.P101)).toEqual({ settings: CASES.P101, errors: {}, message: '' });
    expect(read({ ...textsOf(CASES.P101), base: '13' }, CASES.P101).errors.base).toContain('from 15 to 100');
    expect(read(textsOf(CASES.P010), CASES.P010).errors).toEqual({});
  });
});

describe('the parts named under the plot, the jerk and the values', () => {
  it('names the four parts and leaves out a wait of no length', () => {
    expect(segments(START).map((x) => [x.name, x.from, x.to])).toEqual([['Rise', 0, 120], ['Wait at the top', 120, 180], ['Return', 180, 240], ['Wait at the bottom', 240, 360]]);
    expect(segments({ ...START, topDeg: 0 })).toHaveLength(3);
  });
  it('draws the jerk the reference states for each law on the chapter cam', () => {
    const largest = (law: LawKey) => Math.max(...jerkPieces({ ...CHAPTER, riseLaw: law }).map((p) => (p ? Math.abs(p[1]) : 0)));
    for (const law of ['simple-harmonic', 'cycloidal', 'polynomial-345'] as const) expect(largest(law) / lawValues(CHAPTER, law)!.jerk, law).toBeCloseTo(1, 3);
    expect(largest('uniform-acceleration')).toBe(0);
  });
  it('lists every value in use, and leaves out the roller and the line for a flat face', () => {
    expect(new Map(valueRows(START)).get('Return')).toBe('60°, simple harmonic');
    expect(new Map(valueRows(CASES.P010)).has('Follower line')).toBe(false);
  });
});
