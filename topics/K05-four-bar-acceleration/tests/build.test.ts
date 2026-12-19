import { describe, expect, it } from 'vitest';
import { apply, directionFor, senseOrder, start } from '../../../src/shared/construction/construction';
import type { Action, History } from '../../../src/shared/construction/construction';
import { BUILD_DEG, LINKS, STEPS, compare, describeItems, expected, firstWrong, hintFor, hintStep, makeSteps, readings, solution, solved, stepIndex, target } from '../build';
import { accelerationsAt } from '../model';
import { PRESET } from '../view';

const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const run = (actions: readonly Action[]): History => { let h = start({ o: [0, 0] }); for (const a of actions) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error(r.reason); h = r.history; } return h; };
type V = Extract<Action, { tool: 'vector' }>;
type L = Extract<Action, { tool: 'line' }>;

describe('K05 activity 3: the target comes from the model', () => {
  const t = target();
  it('starts at 90 degrees: a_A 3.00, the coupler part 0.282, the rocker part 0.910, a_B 2.05 m/s2', () => {
    expect(BUILD_DEG).toBe(90);
    expect(t.sizes.a).toBeCloseTo(3, 12); expect(t.sizes.c).toBeCloseTo(0.282, 3); expect(t.sizes.d).toBeCloseTo(0.91, 2); expect(t.aB).toBeCloseTo(2.046, 2);
    const m = accelerationsAt(PRESET, Math.PI / 2, 10);
    expect(t.b[0]).toBeCloseTo(m.aB![0], 12); expect(t.alpha3).toBeCloseTo(m.alpha3!, 12); expect(t.alpha4).toBeCloseTo(m.alpha4!, 12);
    expect(t.alpha3).toBeCloseTo(31.0, 0); expect(t.alpha4).toBeCloseTo(26.2, 0);
  });
  it('the three links are the crank, the coupler and the rocker', () => { expect(LINKS.map((l) => l.id)).toEqual(['crank', 'rod', 'rocker']); expect(expected(t)).toHaveLength(6); expect(STEPS).toHaveLength(6); });
});

describe('K05 activity 3: the right construction and the wrong ones', () => {
  const t = target(), good = solution(t), c = run(good).present;
  it('closes the diagram on the model: c = a + part toward A, d = part toward O4, b is a_B and both crossing lines pass through it', () => {
    const m = accelerationsAt(PRESET, Math.PI / 2, 10);
    expect(c.points['b']![0]).toBeCloseTo(m.aB![0], 9); expect(c.points['b']![1]).toBeCloseTo(m.aB![1], 9);
    expect(c.points['c']![0] - c.points['a']![0]).toBeCloseTo(m.aBAn![0], 9); expect(c.points['d']![1]).toBeCloseTo(m.aBn![1], 9);
    expect(c.points['b']![0] - c.points['c']![0]).toBeCloseTo(m.aBAt![0], 9); expect(c.points['b']![1] - c.points['d']![1]).toBeCloseTo(m.aBt![1], 9);
  });
  it('is right at every step; Compare matches with the sentence of the topic SSOT', () => {
    for (let n = 0; n <= 6; n++) expect(firstWrong(run(good.slice(0, n)).present, t)).toBeNull();
    const k = compare(c, t)!; expect(k.pass).toBe(true); expect(k.sentence).toBe('Your diagram gives a_B = 2.05 m/s². The model gives 2.05 m/s².');
  });
  it('reads alpha3 and alpha4 from the learner diagram, with their signs', () => {
    const r = readings(c)!, m = accelerationsAt(PRESET, Math.PI / 2, 10);
    expect(r.alpha3).toBeCloseTo(m.alpha3!, 8); expect(r.alpha4).toBeCloseTo(m.alpha4!, 8); expect(r.alpha3).toBeGreaterThan(0); expect(r.alpha4).toBeGreaterThan(0);
  });
  it('the way of each vector step in the answer-neutral order of the form is 0, 0 and 1 (the browser test relies on it)', () => {
    const ways = [0, 1, 3].map((i) => { const a = good[i] as V, order = senseOrder(LINKS.find((l) => l.id === a.link)!, a.relation); return order.indexOf(a.sense); });
    expect(ways).toEqual([0, 0, 1]);
    for (const i of [0, 1, 3]) { const a = good[i] as V; expect(directionFor(LINKS.find((l) => l.id === a.link)!, a.relation, a.sense)).toBeDefined(); }
  });
  it('solved() equals the solution; step index counts items', () => { expect(solved(t).points['b']).toEqual(c.points['b']); expect(stepIndex(run([]).present)).toBe(0); expect(stepIndex(c)).toBe(6); });
  it('the pin arrow at right angles to the crank (a speed-type slip) is wrong at step 1 and the comparison says so', () => {
    const bad: Action = { ...(good[0] as V), relation: 'perpendicular' };
    const h = run([bad, ...good.slice(1)]).present;
    expect(firstWrong(h, t)).toBe(0); const k = compare(h, t)!; expect(k.pass).toBe(false); expect(k.verdict).toMatch(/do not match/);
  });
  it('the coupler part pointing away from A is wrong at step 2', () => {
    const bad: Action = { ...(good[1] as V), sense: (-(good[1] as V).sense) as 1 | -1 };
    expect(firstWrong(run([good[0]!, bad]).present, t)).toBe(1);
  });
  it('a line along the coupler instead of across it is wrong at step 3; one along the rocker instead of across it is wrong at step 5', () => {
    expect(firstWrong(run([good[0]!, good[1]!, { ...(good[2] as L), relation: 'parallel' }]).present, t)).toBe(2);
    expect(firstWrong(run([...good.slice(0, 4), { ...(good[4] as L), relation: 'parallel' }]).present, t)).toBe(4);
  });
  it('the rocker part with the wrong size is not allowed by the kit (the size is given), the wrong way is wrong at step 4', () => {
    const bad: Action = { ...(good[3] as V), sense: (-(good[3] as V).sense) as 1 | -1 };
    expect(firstWrong(run([...good.slice(0, 3), bad]).present, t)).toBe(3);
  });
  it('has no comparison before b is marked', () => { expect(compare(run(good.slice(0, 5)).present, t)).toBeNull(); });
});

describe('K05 activity 3: hints and sentences', () => {
  const t = target(), good = solution(t);
  it('hints talk about the first wrong step, else the next to do', () => {
    expect(hintStep(run([]).present, t)).toBe(0); expect(hintStep(run(good.slice(0, 2)).present, t)).toBe(2); expect(hintStep(run(good.slice(0, 5)).present, t)).toBe(5);
    expect(hintStep(run([{ ...(good[0] as V), relation: 'perpendicular' }, good[1]!]).present, t)).toBe(0);
  });
  it('has three rungs: plain words, the tool and link, the faint answer', () => {
    expect(hintFor(2, 0)).toBeNull(); expect(hintFor(2, 1)).toEqual({ text: STEPS[2]!.hints.plain, link: null, faint: false });
    expect(hintFor(2, 2)).toEqual({ text: STEPS[2]!.hints.tool, link: 'rod', faint: false }); expect(hintFor(2, 3)).toEqual({ text: STEPS[2]!.hints.shown, link: 'rod', faint: true });
  });
  it('sizes in the captions are formatted from the model (3.00, 0.282, 0.910)', () => {
    const caps = makeSteps(t).map((s) => s.caption);
    expect(caps[0]).toContain('3.00 m/s²'); expect(caps[1]).toContain('0.282 m/s²'); expect(caps[3]).toContain('0.910 m/s²');
  });
  it('no sentence is longer than 20 words, and none speaks of force', () => {
    const texts = STEPS.flatMap((s) => [s.caption, s.hints.plain, s.hints.tool, s.hints.shown, s.vector?.sizeText ?? '']);
    for (const x of texts) for (const s of sentences(x)) expect(words(s), s).toBeLessThanOrEqual(20);
    expect(texts.join(' ')).not.toMatch(/\bforce|torque|mass\b/i);
    expect(describeItems(run(good).present)).toHaveLength(6);
  });
});
