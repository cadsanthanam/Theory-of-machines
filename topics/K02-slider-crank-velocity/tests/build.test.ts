import { describe, expect, it } from 'vitest';
import { apply, start } from '../../../src/shared/construction/construction';
import type { Action, History } from '../../../src/shared/construction/construction';
import { BUILD_DEG, LINKS, STEPS, compare, describeItems, firstWrong, hintFor, hintStep, readings, solution, solved, stepIndex, target } from '../build';
import { velocitiesAt } from '../model';

const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const run = (actions: readonly Action[]): History => { let h = start({ o: [0, 0] }); for (const a of actions) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error(r.reason); h = r.history; } return h; };

describe('K02 activity 3: the target comes from the model', () => {
  const t = target();
  it('starts at 75 degrees with the pin at 4.00 m/s and the piston at 4.16 m/s', () => {
    expect(BUILD_DEG).toBe(75);
    expect(Math.hypot(...t.a)).toBeCloseTo(4, 12); expect(t.vB).toBeCloseTo(4.16, 2);
    const v = velocitiesAt(40, 140, (75 * Math.PI) / 180, 100);
    expect(t.b[0]).toBeCloseTo(v.vB![0], 12); expect(t.omega3).toBeCloseTo(v.omega3!, 12);
  });
  it('the three links are the crank, the rod and the stroke line', () => { expect(LINKS.map((l) => l.id)).toEqual(['crank', 'rod', 'guide']); expect(LINKS[2]!.dir).toEqual([1, 0]); });
});

describe('K02 activity 3: the right construction and the wrong ones', () => {
  const t = target(), good = solution(t), c = run(good).present;
  it('closes the triangle on the model: b is the end of v_B and the side a-b is v_BA', () => {
    expect(c.points['b']![0]).toBeCloseTo(t.b[0], 9); expect(Math.abs(c.points['b']![1])).toBeLessThan(1e-9);
    const v = velocitiesAt(40, 140, (75 * Math.PI) / 180, 100);
    expect(c.points['b']![0] - c.points['a']![0]).toBeCloseTo(v.vBA![0], 9); expect(c.points['b']![1] - c.points['a']![1]).toBeCloseTo(v.vBA![1], 9);
  });
  it('is right at every step; Compare matches with the sentence of the topic SSOT', () => {
    for (let n = 0; n <= 4; n++) expect(firstWrong(run(good.slice(0, n)).present, t)).toBeNull();
    const k = compare(c, t)!; expect(k.pass).toBe(true); expect(k.sentence).toBe('Your triangle gives v_B = 4.16 m/s. The model gives 4.16 m/s.');
  });
  it('reads the piston speed (negative: toward the crank shaft) and omega3 from the learner triangle', () => {
    const r = readings(c)!; const v = velocitiesAt(40, 140, (75 * Math.PI) / 180, 100);
    expect(r.piston).toBeCloseTo(v.vB![0], 9); expect(r.omega3).toBeCloseTo(v.omega3!, 9); expect(r.piston).toBeLessThan(0);
  });
  it('solved() equals the solution; step index counts items', () => { expect(solved(t).points['b']).toEqual(c.points['b']); expect(stepIndex(run([]).present)).toBe(0); expect(stepIndex(c)).toBe(4); });
  it('v_A along the crank (the common slip) is wrong at step 1 and the comparison says so', () => {
    const bad: Action = { ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' };
    const h = run([bad, good[1]!, good[2]!, good[3]!]).present;
    expect(firstWrong(h, t)).toBe(0); const k = compare(h, t)!; expect(k.pass).toBe(false); expect(k.verdict).toMatch(/do not match/);
  });
  it('the piston line drawn at right angles to the stroke is wrong at step 3 and gives another v_B', () => {
    const l2 = good[2] as Extract<Action, { tool: 'line' }>;
    const h = run([good[0]!, good[1]!, { ...l2, relation: 'perpendicular' }, good[3]!]).present;
    expect(firstWrong(h, t)).toBe(2); expect(compare(h, t)!.pass).toBe(false);
  });
  it('the rod line drawn along the rod is wrong at step 2', () => { const l1 = good[1] as Extract<Action, { tool: 'line' }>; expect(firstWrong(run([good[0]!, { ...l1, relation: 'parallel' }]).present, t)).toBe(1); });
  it('has no comparison before b is marked', () => { expect(compare(run(good.slice(0, 3)).present, t)).toBeNull(); });
});

describe('K02 activity 3: hints and sentences', () => {
  const t = target(), good = solution(t);
  it('hints talk about the first wrong step, else the next to do', () => {
    expect(hintStep(run([]).present, t)).toBe(0); expect(hintStep(run(good.slice(0, 2)).present, t)).toBe(2);
    expect(hintStep(run([{ ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' }, good[1]!]).present, t)).toBe(0);
  });
  it('has three rungs: plain words, the tool and link, the faint answer', () => {
    expect(hintFor(2, 0)).toBeNull(); expect(hintFor(2, 1)).toEqual({ text: STEPS[2]!.hints.plain, link: null, faint: false });
    expect(hintFor(2, 2)).toEqual({ text: STEPS[2]!.hints.tool, link: 'guide', faint: false }); expect(hintFor(2, 3)).toEqual({ text: STEPS[2]!.hints.shown, link: 'guide', faint: true });
  });
  it('no sentence is longer than 20 words, and none speaks of force', () => {
    const texts = STEPS.flatMap((s) => [s.caption, s.hints.plain, s.hints.tool, s.hints.shown]);
    for (const x of texts) for (const s of sentences(x)) expect(words(s), s).toBeLessThanOrEqual(20);
    expect(texts.join(' ')).not.toMatch(/\bforce|torque|mass\b/i);
    expect(describeItems(run(good).present)).toHaveLength(4);
  });
});
