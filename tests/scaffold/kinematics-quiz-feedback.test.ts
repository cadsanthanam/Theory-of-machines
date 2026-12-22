import { describe, expect, it } from 'vitest';
import { NEUTRAL_RETRY, quizReply } from '../../src/shared/kinematics/Reading';
import { lesson as k1 } from '../../topics/K01-relative-velocity-four-bar/lesson';
import { lesson as k2 } from '../../topics/K02-slider-crank-velocity/lesson';
import { lesson as k3 } from '../../topics/K03-compound-linkage-velocity/lesson';
import { lesson as k4 } from '../../topics/K04-instantaneous-centres/lesson';

describe('Summary quiz: each wrong option is answered for what it is', () => {
  const quiz = { key: 1, reason: 'Because.', feedback: ['Zero is wrong.', '', ''] };
  it('gives the reason, the text of the option, or a neutral sentence where the lesson has none', () => {
    expect(quizReply(quiz, 1)).toBe('Correct. Because.'); expect(quizReply(quiz, 0)).toBe('Try again. Zero is wrong.');
    expect(quizReply(quiz, 2)).toBe('Try again. ' + NEUTRAL_RETRY); expect(quizReply({ key: 1, reason: 'Because.' }, 0)).toBe('Try again. ' + NEUTRAL_RETRY);
    expect(quizReply(quiz, undefined)).toContain('unmarked');
  });
  for (const l of [k1, k2, k3, k4]) it(`${l.id}: every wrong option has its own text, and none of them is the page's general warning`, () => {
    expect(l.feedback).toHaveLength(l.options.length);
    const wrong = l.feedback!.filter((_, i) => i !== l.key);
    expect(l.feedback![l.key]).toBe(''); expect(new Set(wrong).size).toBe(l.options.length - 1);
    for (const s of wrong) { expect(s.length).toBeGreaterThan(20); expect(s).not.toBe(l.trap); }
  });
});

describe('K02 and K04: the figures and the picture named in the lesson text', () => {
  // slider-crank 40 mm, 140 mm, from the closed form of topic SSOT 2.4; not the production model
  const ratio = (deg: number) => { const t = (deg * Math.PI) / 180; return Math.sin(t) * (1 + Math.cos(t) / Math.sqrt(3.5 ** 2 - Math.sin(t) ** 2)); };
  it('K02 recap: the slider is faster than the pin from about 61 to 90 degrees, and fastest at about 75, before mid-stroke at about 82', () => {
    expect(ratio(60.9)).toBeLessThan(1); expect(ratio(61.1)).toBeGreaterThan(1); expect(ratio(89.9)).toBeGreaterThan(1); expect(ratio(90.1)).toBeLessThan(1);
    const all = Array.from({ length: 1801 }, (_, i) => i / 10), peak = all.reduce((a, b) => (ratio(b) > ratio(a) ? b : a)); expect(Math.round(peak)).toBe(75);
    const slider = (deg: number) => { const t = (deg * Math.PI) / 180; return 40 * Math.cos(t) + Math.sqrt(140 ** 2 - (40 * Math.sin(t)) ** 2); }; // the stroke runs from 180 mm to 100 mm
    expect(slider(82)).toBeLessThan(140); expect(slider(81)).toBeGreaterThan(140);
    for (const figure of ['61°', '90°', '75°']) expect(k2.recap).toContain(figure);
  });
  it('K04: the words of option 4 say what its picture draws (zero, left, double left)', () => { expect(k4.options[3]).toBe('Zero, left, double left'); });
});
