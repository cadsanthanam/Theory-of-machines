import { describe, expect, it } from 'vitest';
import { apply, start } from '../../../src/shared/construction/construction';
import type { Action, History } from '../../../src/shared/construction/construction';
import { REFUSAL, WRONG_PARALLEL, compare, describeItems, expected, firstWrong, hintFor, hintStep, kit, readings, refusalFor, solution, solved } from '../build';
import { START_POINTS } from '../build';
import { engineCentres } from '../model';

const DEG = Math.PI / 180;
const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
type L = Extract<Action, { tool: 'line' }>;

describe('K04 activity 2 at 60 degrees: the target comes from the model', () => {
  const k = kit(60), run = (actions: readonly Action[]): History => { let h = start({ ...START_POINTS(k) }); for (const a of actions) { const r = apply(h, k.links, a); if (!r.ok) throw new Error(r.reason); h = r.history; } return h; };
  const good = solution(k), c = run(good).present;
  it('has the two lines and the crossing, and the crossing is I13 of the model, (155.65, 269.59) mm, 271.29 mm from A', () => {
    expect(good).toHaveLength(3); expect(expected(k)).toHaveLength(3); expect(k.steps).toHaveLength(3);
    const m = engineCentres(40, 140, 60 * DEG, 100);
    expect(c.points['i']![0]).toBeCloseTo(m.I13![0], 9); expect(c.points['i']![1]).toBeCloseTo(m.I13![1], 9);
    expect(c.points['i']![0]).toBeCloseTo(155.65, 2); expect(c.points['i']![1]).toBeCloseTo(269.59, 2);
  });
  it('is right at every step; Compare matches with the sentence of the topic SSOT', () => {
    for (let n = 0; n <= 3; n++) expect(firstWrong(run(good.slice(0, n)).present, k)).toBeNull();
    const m = compare(c, k)!; expect(m.pass).toBe(true); expect(m.sentence).toBe('Your point gives the rod a turning speed of 14.74 rad/s. The model gives 14.74 rad/s.');
  });
  it('reads the rod turning speed from the learner point, clockwise at 60 degrees', () => { const r = readings(c, k)!; expect(r.omega3).toBeCloseTo(14.7442, 3); expect(r.sense).toBe('clockwise'); });
  it('solved() equals the solution', () => { expect(solved(k).points['i']).toEqual(c.points['i']); });
  it('a line through A along the pin velocity instead of across it is wrong at step 1', () => {
    expect(firstWrong(run([{ ...(good[0] as L), relation: 'parallel' }]).present, k)).toBe(0);
  });
  it('the second line at right angles to the stroke is the right one; a line along the stroke is wrong at step 2 and gives a different centre', () => {
    const h = run([good[0]!, { ...(good[1] as L), relation: 'parallel' }, good[2]!]).present;
    expect(firstWrong(h, k)).toBe(1); expect(compare(h, k)!.pass).toBe(false);
  });
  it('has no comparison before the crossing is marked', () => { expect(compare(run(good.slice(0, 2)).present, k)).toBeNull(); });
  it('hints talk about the first wrong step, else the next step; three rungs', () => {
    expect(hintStep(run([]).present, k)).toBe(0); expect(hintStep(run(good.slice(0, 2)).present, k)).toBe(2);
    expect(hintFor(k, 1, 0)).toBeNull(); expect(hintFor(k, 1, 1)).toEqual({ text: k.steps[1]!.hints.plain, link: null, faint: false });
    expect(hintFor(k, 1, 2)).toEqual({ text: k.steps[1]!.hints.tool, link: 'vB', faint: false }); expect(hintFor(k, 1, 3)).toEqual({ text: k.steps[1]!.hints.shown, link: 'vB', faint: true });
  });
  it('no sentence is longer than 20 words, and none speaks of force', () => {
    const texts = [...k.steps.flatMap((s) => [s.caption, s.hints.plain, s.hints.tool, s.hints.shown]), REFUSAL['parallel']!, WRONG_PARALLEL];
    for (const x of texts) for (const s of sentences(x)) expect(words(s), s).toBeLessThanOrEqual(20);
    expect(texts.join(' ')).not.toMatch(/\bforce|torque|mass\b/i);
    expect(describeItems(c, k)).toHaveLength(3);
  });
});

describe('K04 activity 2 at 90 degrees: the lines are parallel, the rod is not turning', () => {
  const k = kit(90);
  it('the target has no centre and the construction has only the two lines; the kit refuses the crossing in words', () => {
    expect(k.target.I13).toBeNull(); expect(solution(k)).toHaveLength(2);
    let h = start({ ...START_POINTS(k) }); for (const a of solution(k)) { const r = apply(h, k.links, a); if (!r.ok) throw new Error(r.reason); h = r.history; }
    const r = apply(h, k.links, { tool: 'cross', lines: ['l1', 'l2'], name: 'i' });
    expect(r.ok).toBe(false); expect(!r.ok && r.reason).toBe('parallel');
    expect(REFUSAL['parallel']).toBe('Your two lines are parallel. They never cross: the rod is not turning at this instant.');
  });
  it('the exact omega3 is zero and the piston speed is the pin speed, 4.00 m/s (K02)', () => { expect(Math.abs(k.target.omega3)).toBeLessThan(1e-12); expect(Math.abs(k.target.vBVec[0])).toBeCloseTo(4, 9); });
});

describe('K04 the parallel refusal says what is true (review finding)', () => {
  it('at 60 degrees, where the model has a still point, parallel lines come from a wrong choice and the tool does not say the rod is not turning', () => {
    expect(refusalFor(kit(60))['parallel']).toBe(WRONG_PARALLEL); expect(WRONG_PARALLEL).not.toContain('not turning');
    expect(kit(60).target.I13).not.toBeNull();
  });
  it('at 90 degrees the lines are truly parallel and the rod is not turning, so the physical sentence is used', () => {
    expect(kit(90).target.I13).toBeNull(); expect(refusalFor(kit(90))['parallel']).toBe(REFUSAL['parallel']);
  });
});
