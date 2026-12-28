// C05 view: what the Experiment will show. Values are compared with draft/fixtures.json, which the reference scripts write without the
// models; the rest checks the words, the plot, the drawing and the fields of "Change the cam".
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import { accelerationCurve, ACTIVITIES, camOf, changeSentence, CHAPTER, CHANGE_CHOICES, curves, done, findLeast, followerAt, lawSentence, lawValues, meetsLimit, onGround, peaksOf, pointedReturnDeg, pressureCurve, read, START, tableRows, textsOf, undercutSentence, verdictSentences } from '../view';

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
  it('plots the acceleration over one turn', () => {
    const a = accelerationCurve(CHAPTER);
    expect(a).toHaveLength(361);
    expect(Math.max(...a.filter((p) => p[0] <= CHAPTER.riseDeg).map((p) => Math.abs(p[1])))).toBeCloseTo(9.87, 2);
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
