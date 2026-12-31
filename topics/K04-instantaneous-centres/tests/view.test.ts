import { describe, expect, it } from 'vitest';
import { CLAMP, wheelAt } from '../model';
import { ClampFigure } from '../ClampFigure';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { lesson } from '../lesson';
import {
  BUILD_DEGS, DEG, ENGINE, FOUR_OMEGA, FOUR_STAGE, INSTRUCTION_1, INSTRUCTION_3, PARALLEL_SENTENCE, ROLL_MAX, ROLL_MIN, STAGE_E, STAGE_W, START_3, STILL_SENTENCE, WHEEL_R, WHEEL_V,
  CLAMP_DEGS, CLAMP_STAGE, at3, badge, clampAt, clampSentence, clampTitle, engineAt, engineHandles, fourPose, observation1, observation3, onFourStage, speedNote, state3, toStage, wheelCentre
} from '../view';

const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const insideBox = (b: { x: number; y: number; w: number; h: number }, p: readonly [number, number], m = 0) => p[0] >= b.x + m && p[0] <= b.x + b.w - m && p[1] >= b.y + m && p[1] <= b.y + b.h - m;

describe('K04 stage layout', () => {
  it('the wheel, the top point and its arrow stay inside the stage over the whole roll', () => {
    const w = wheelAt(WHEEL_R, WHEEL_V)!, unitsPer = (0.3 * Math.min(STAGE_W.w, STAGE_W.h)) / w.top.speed;
    for (let phi = ROLL_MIN; phi <= ROLL_MAX; phi++) {
      const c = wheelCentre(phi), R = WHEEL_R * 1000;
      expect(insideBox(STAGE_W, [c[0] - R, c[1] - R], 4)).toBe(true); expect(insideBox(STAGE_W, [c[0] + R, c[1] + R], 0)).toBe(true);
      expect(insideBox(STAGE_W, [c[0] + R + w.side.speed * unitsPer * Math.SQRT1_2, c[1] + w.side.speed * unitsPer * Math.SQRT1_2], 20)).toBe(true); // the tip of the arrow at the rim point level with the centre, going right and down
      expect(insideBox(STAGE_W, [c[0] + w.top.speed * unitsPer, c[1] - R], 30)).toBe(true); // the top arrow's tip with room for its letter
    }
  });
  it('the engine rig and both centres (60 and 90 degrees) are inside the build stage; the crossing at 60 degrees is on the page', () => {
    for (const d of BUILD_DEGS) { const h = engineHandles(d)!; for (const p of [h.A, h.B, [0, 0] as const]) expect(insideBox(STAGE_E, toStage(p), 10)).toBe(true); }
    const c = engineAt(60); expect(insideBox(STAGE_E, toStage(c.I13!), 20)).toBe(true);
    const c30 = engineAt(30); expect(insideBox(STAGE_E, toStage(c30.I13!), 20)).toBe(true);
  });
  it('the four-bar rig and I24 at the start angle are inside the stage', () => {
    const p = fourPose(START_3)!; for (const q of [p.A, p.B]) expect(insideBox(FOUR_STAGE, toStage(q), 10)).toBe(true);
    expect(onFourStage(at3(START_3).I24!)).toBe(true); expect(onFourStage(-200)).toBe(false); expect(onFourStage(1000)).toBe(false);
  });
});

describe('K04 sentences (KV7, KF3)', () => {
  it('observation 1 is formed from the model: 10 rad/s x 0.141 m = 1.41 m/s and 10 rad/s x 0.200 m = 2.00 m/s', () => {
    expect(observation1()).toBe("Every point of the wheel moves at the wheel's turning speed times its distance from the contact point. 10 rad/s × 0.141 m = 1.41 m/s at the rim point level with the centre. 10 rad/s × 0.200 m = 2.00 m/s at the top.");
  });
  it('observation 3 at 300 degrees: 16.6 / 63.4 = 0.26, opposite ways; at 60 degrees the same way', () => {
    expect(observation3(at3(300))).toBe('Rocker turning speed / crank turning speed = 16.6 / 63.4 = 0.26. They turn opposite ways.');
    expect(observation3(at3(60))).toBe('Rocker turning speed / crank turning speed = 13.0 / 93.0 = 0.14. They turn the same way.');
  });
  it('no angle gives a ratio the learner cannot read: every valid angle has a finite ratio and consistent distances', () => {
    for (let d = 0; d < 360; d++) { const c = at3(d); if (c.status !== 'valid') continue; expect(Number.isFinite(c.ratio!)).toBe(true); expect(Math.abs(c.d12! / c.d14! - c.ratio!)).toBeLessThan(1e-9); }
  });
  it('states: off the page, infeasible, invalid, nothing at 300 degrees', () => {
    expect(state3(at3(300), true)).toBe('');
    const far = (() => { for (let d = 0; d < 360; d++) { const c = at3(d); if (c.status === 'valid' && !onFourStage(c.I24!)) return c; } return null; })();
    if (far) expect(state3(far, false)).toMatch(/^The crossing point is off the page, \d+ mm from O2\.$/);
    expect(state3({ status: 'infeasible' }, true)).toBe('The crank cannot turn to this angle with these links.');
  });
  it('every sentence is at most 20 words', () => {
    const all = [...CLAMP_DEGS.flatMap((d) => [clampSentence(clampAt(d)), clampTitle(d)]), observation1(), observation3(at3(300)), observation3(at3(60)), INSTRUCTION_1, INSTRUCTION_3, PARALLEL_SENTENCE, STILL_SENTENCE, badge(10), speedNote(10), state3({ status: 'infeasible' }, true)];
    for (const text of all) for (const s of sentences(text)) expect(words(s), s).toBeLessThanOrEqual(20);
  });
  it('the declared speeds and angles of the presets', () => { expect(FOUR_OMEGA).toBe(10); expect(ENGINE.omega).toBe(100); expect(BUILD_DEGS).toEqual([60, 90]); expect(DEG).toBeCloseTo(Math.PI / 180, 15); expect(badge(10)).toBe('Stopped view at a steady 10 rad/s'); });
});

describe('K04 clamp pictures (Concepts C7)', () => {
  it('one pose part way and one in line, with the distances, the ratio and the jaw from the model', () => {
    expect(CLAMP_DEGS).toEqual([55, 5]);
    expect(clampSentence(clampAt(55))).toBe('I₂₄ is 46.2 mm from O₂ and 39.1 mm from O₄. Arm speed / handle speed = 46.2 / 39.1 = 1.18. The jaw moves 2.2 mm for each degree of the handle.');
    expect(clampSentence(clampAt(5))).toBe('I₂₄ is at O₂. Arm speed / handle speed = 0.0 / 85.4 = 0.00. The jaw does not move at this instant, although the handle does.');
    expect(clampSentence(clampAt(200))).toBe('The clamp has no position here.');
  });
  it('every pin, both pivots, the jaw and the centre are inside the stage', () => {
    for (const d of CLAMP_DEGS) { const c = clampAt(d); for (const p of [c.B!, c.C!, c.J!, c.I24!, [0, 0] as const, [CLAMP.A[0] * 1000, CLAMP.A[1] * 1000] as const]) expect(insideBox(CLAMP_STAGE, toStage(p), 20), `${d}: ${p}`).toBe(true); }
  });
  it('the figure draws both poses, each with its centre at the model point and a text for a screen reader', () => {
    const html = renderToStaticMarkup(createElement(ClampFigure));
    for (const d of CLAMP_DEGS) {
      const I = toStage(clampAt(d).I24!);
      expect(html).toContain(`data-testid="k04-clamp-${d}"`); expect(html).toContain(`cx="${I[0]}" cy="${I[1]}"`); expect(html).toContain(`aria-label="${clampTitle(d)}. ${clampSentence(clampAt(d))}"`);
    }
  });
  it('the block on the speed ratio points to the pictures and answers the opening question about the jaw', () => {
    expect(lesson.question).toBe('Why can the jaw pause while the handle moves?');
    const [title, body] = lesson.concepts[6]!;
    expect(title).toBe('Read the ratio'); expect(body).toContain('The two clamp pictures'); expect(body).toContain('the arm and its jaw stop while the handle still moves');
  });
});

it('one name: the lesson introduces "still point" once, and no other learner text of the topic uses it', () => {
  expect(JSON.stringify(lesson).match(/still point/g)).toHaveLength(1);
  for (const f of ['bench.ts', 'build.ts', 'content.ts', 'view.ts', 'run.ts', 'TryBuild.tsx', 'TryCentres.tsx', 'TryRodLine.tsx', 'TryWheel.tsx', 'ClampFigure.tsx']) expect(readFileSync(`topics/K04-instantaneous-centres/${f}`, 'utf8'), f).not.toMatch(/still point/);
});
