import { describe, expect, it } from 'vitest';
import { apply, redo, start, undo } from '../../../src/shared/construction/construction';
import type { Action, History } from '../../../src/shared/construction/construction';
import { BUILD_DEG, LINKS, STEPS, compare, firstWrong, hintFor, hintStep, nextHint, readOmegas, solution, solved, stepIndex, target } from '../build';
import { PRESET } from '../view';
import { velocitiesAt } from '../model';

const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const run = (actions: readonly Action[]): History => {
  let h = start({ o: [0, 0] });
  for (const a of actions) { const r = apply(h, LINKS, a); if (!r.ok) throw new Error(r.reason); h = r.history; }
  return h;
};

describe('K01 activity 3: the target comes from the model', () => {
  const t = target();
  it('starts at 90 degrees with v_A 0.30 m/s and the values of fixture K01-F1 (v_B 0.2524 m/s)', () => {
    expect(BUILD_DEG).toBe(90);
    expect(Math.hypot(...t.a)).toBeCloseTo(0.3, 12);
    expect(t.vB).toBeCloseTo(0.2524, 4);
    expect(t.omega3).toBeCloseTo(-2.17, 2); expect(t.omega4).toBeCloseTo(3.61, 2); // topic SSOT 2.2 table, 90 degrees
    expect(t.largest).toBeCloseTo(0.3, 12);
  });
  it('agrees with the velocity layer directly (not through the view)', () => {
    const v = velocitiesAt(PRESET, Math.PI / 2, 10);
    expect(v.status).toBe('valid');
    expect(t.b[0]).toBeCloseTo(v.vB![0], 12); expect(t.b[1]).toBeCloseTo(v.vB![1], 12);
  });
  it('the link directions are the pose of the model at 90 degrees', () => {
    expect(LINKS.map((l) => l.id)).toEqual(['crank', 'rod', 'rocker']);
    expect(LINKS[0]!.dir[0]).toBeCloseTo(0, 9); expect(LINKS[0]!.dir[1]).toBeCloseTo(30, 9);
  });
});

describe('K01 activity 3: the right construction', () => {
  const t = target(), h = run(solution(t)), c = h.present;
  it('closes the triangle on the model: b is the end of v_B and the side a-b is v_BA', () => {
    expect(c.points['b']![0]).toBeCloseTo(t.b[0], 9); expect(c.points['b']![1]).toBeCloseTo(t.b[1], 9);
    const v = velocitiesAt(PRESET, Math.PI / 2, 10);
    expect(c.points['b']![0] - c.points['a']![0]).toBeCloseTo(v.vBA![0], 9); expect(c.points['b']![1] - c.points['a']![1]).toBeCloseTo(v.vBA![1], 9);
  });
  it('is right at every step and compares as a match, with the sentence of the topic SSOT', () => {
    for (let n = 0; n <= 4; n++) expect(firstWrong(run(solution(t).slice(0, n)).present, t)).toBeNull();
    const k = compare(c, t)!;
    expect(k.pass).toBe(true);
    expect(k.sentence).toBe('Your triangle gives v_B = 0.25 m/s. The model gives 0.25 m/s.');
  });
  it('reads the turning rates of the model from the learner\'s triangle, with sign (omega3 -2.17, omega4 +3.61 rad/s)', () => {
    const w = readOmegas(c)!;
    expect(w.omega3).toBeCloseTo(t.omega3, 9); expect(w.omega4).toBeCloseTo(t.omega4, 9);
  });
  it('the same construction built by the helper is identical', () => { expect(solved(t).points['b']).toEqual(c.points['b']); });
  it('counts the step by the items drawn', () => { expect(stepIndex(run([]).present)).toBe(0); expect(stepIndex(c)).toBe(4); });
});

describe('K01 activity 3: wrong choices are drawn, found at the right step, and not corrected', () => {
  const t = target(), good = solution(t);
  it('v_A drawn along the crank (the common slip) is wrong at step 1, and the comparison says so', () => {
    const bad: Action = { ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' };
    const h = run([bad, good[1]!, good[2]!, good[3]!]).present;
    expect(firstWrong(h, t)).toBe(0);
    const k = compare(h, t)!;
    expect(k.pass).toBe(false);
    expect(k.verdict).toMatch(/do not match/);
  });
  it('v_A drawn the right way but pointing the wrong way is wrong at step 1', () => {
    const v = good[0] as Extract<Action, { tool: 'vector' }>;
    expect(firstWrong(run([{ ...v, sense: -v.sense as 1 | -1 }]).present, t)).toBe(0);
  });
  it('the rod line drawn along the rod (not at right angles) is wrong at step 2', () => {
    const l1 = good[1] as Extract<Action, { tool: 'line' }>;
    expect(firstWrong(run([good[0]!, { ...l1, relation: 'parallel' }]).present, t)).toBe(1);
  });
  it('the rod line drawn through o instead of a is wrong at step 2', () => {
    const l1 = good[1] as Extract<Action, { tool: 'line' }>;
    expect(firstWrong(run([good[0]!, { ...l1, through: 'o' }]).present, t)).toBe(1);
  });
  it('the rocker line drawn at right angles to the rod is wrong at step 3', () => {
    const l2 = good[2] as Extract<Action, { tool: 'line' }>;
    expect(firstWrong(run([good[0]!, good[1]!, { ...l2, link: 'rod' }]).present, t)).toBe(2);
  });
  it('shows by how much: a wrong triangle gives another v_B', () => {
    const l2 = good[2] as Extract<Action, { tool: 'line' }>;
    const h = run([good[0]!, good[1]!, { ...l2, relation: 'parallel' }, good[3]!]).present, k = compare(h, t)!;
    expect(k.pass).toBe(false);
    expect(Math.abs(k.measured - k.exact)).toBeGreaterThan(0.01);
  });
  it('has no comparison before b is marked', () => { expect(compare(run(good.slice(0, 3)).present, t)).toBeNull(); });
  it('wrong choices that make parallel lines cannot be crossed, and the refusal leaves the work as it was', () => {
    const l1 = good[1] as Extract<Action, { tool: 'line' }>;
    const h = run([good[0]!, l1, { tool: 'line', through: 'o', link: 'rod', relation: 'perpendicular', id: 'l2' }]);
    const r = apply(h, LINKS, good[3]!);
    expect(r).toEqual({ ok: false, reason: 'parallel' });
    expect(h.present.items).toHaveLength(3);
  });
  it('Undo takes the last step back and Redo brings it again', () => {
    const h = run(good);
    expect(undo(h).present.items).toHaveLength(3);
    expect(redo(undo(h)).present.points['b']).toEqual(h.present.points['b']);
  });
});

describe('K01 activity 3: hint ladder (KF13) and sentences (KF3)', () => {
  const t = target(), good = solution(t);
  it('hints talk about the first wrong step, else the next step to do', () => {
    expect(hintStep(run([]).present, t)).toBe(0);
    expect(hintStep(run(good.slice(0, 2)).present, t)).toBe(2);
    const bad = run([{ ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' }, good[1]!]).present;
    expect(hintStep(bad, t)).toBe(0);
  });
  it('has three rungs: plain words, the tool and link, the faint answer', () => {
    expect(hintFor(1, 0)).toBeNull();
    expect(hintFor(1, 1)).toEqual({ text: STEPS[1]!.hints.plain, link: null, faint: false });
    expect(hintFor(1, 2)).toEqual({ text: STEPS[1]!.hints.tool, link: 'rod', faint: false });
    expect(hintFor(1, 3)).toEqual({ text: STEPS[1]!.hints.shown, link: 'rod', faint: true });
    expect([0, 1, 2, 3].map((l) => nextHint(l as 0 | 1 | 2 | 3))).toEqual([1, 2, 3, 3]);
  });
  it('no sentence of a caption, hint or verdict is longer than 20 words, and no learner text is empty', () => {
    const texts = STEPS.flatMap((s) => [s.caption, s.hints.plain, s.hints.tool, s.hints.shown]);
    for (const x of texts) { expect(x.length).toBeGreaterThan(0); for (const s of sentences(x)) expect(words(s), s).toBeLessThanOrEqual(20); }
    for (const x of [compare(solved(t), t)!.sentence, compare(run([{ ...(good[0] as Extract<Action, { tool: 'vector' }>), relation: 'parallel' }, good[1]!, good[2]!, good[3]!]).present, t)!.verdict]) for (const s of sentences(x)) expect(words(s), s).toBeLessThanOrEqual(20);
  });
  it('the words of a hint do not state force or an invented rule: they use only right angles, turning and crossing', () => {
    const all = STEPS.flatMap((s) => [s.caption, s.hints.plain, s.hints.tool, s.hints.shown]).join(' ');
    expect(all).not.toMatch(/\bforce|torque|mass\b/i);
  });
});
