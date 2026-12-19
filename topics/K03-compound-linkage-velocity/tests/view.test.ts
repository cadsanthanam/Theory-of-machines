import { describe, expect, it } from 'vitest';
import { lengthOf } from '../../../src/shared/kinematics/arrows';
import { INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_1, NEXT_LINK, OBSERVATION_1, OMEGA, REST_SENTENCE, SCALE_BAR_AT, STAGE, at, badge, cycleStats, linkSentence, observation3, passed, scale1, scale23, shorterSide, stateSentence, toStage } from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;

describe('K03 stage layout (KV2, KV4)', () => {
  it('the longest arrow of the cycle is 30 percent of the shorter side', () => { expect(cycleStats().longest * scale23().unitsPer).toBeCloseTo(0.3 * shorterSide, 9); });
  it('activity 1 scale is set by the pin: the pin arrow is 30 percent of the shorter side', () => { expect(cycleStats().pin * scale1().unitsPer).toBeCloseTo(0.3 * shorterSide, 9); expect(cycleStats().pin).toBeCloseTo(Math.PI * 0.1, 12); });
  it('every point and every arrow tip over 3600 crank angles lies inside the stage', () => {
    const s = scale23().unitsPer, s1 = scale1().unitsPer;
    for (let i = 0; i < 3600; i++) {
      const v = at(i / 10), B = toStage(v.B!), P = toStage(v.P!), R = toStage(v.R!);
      for (const p of [B, P, R]) expect(inside(p, 14)).toBe(true);
      const tip = (s0: readonly [number, number], vec: readonly [number, number], k: number) => [s0[0] + vec[0] * k, s0[1] - vec[1] * k] as const;
      for (const t of [tip(B, v.vB!, s), tip(P, v.vP!, s), tip(R, [v.vR!, 0], s), tip(B, v.vB!, s1)]) expect(inside(t, 8)).toBe(true);
    }
    expect(inside([SCALE_BAR_AT[0] + scale23().barUnits + 40, SCALE_BAR_AT[1] + 12])).toBe(true);
  });
  it('the cycle figures are the model figures: 0.1885 and 0.5655 m/s, ratio 3, time ratio 2', () => {
    const c = cycleStats();
    expect(c.cut.speed).toBeCloseTo(0.1885, 4); expect(c.back.speed).toBeCloseTo(0.56549, 4);
    expect(c.topRatio).toBeCloseTo(3, 12); expect(c.timeRatio).toBeCloseTo(2, 6);
    expect(c.cut.deg).toBeCloseTo(90, 1); expect(c.back.deg).toBeCloseTo(270, 1);
    expect(c.longest).toBeGreaterThanOrEqual(c.back.speed - 1e-9);
  });
  it('the two parts of the pin arrow make the pin arrow, at every angle', () => {
    for (let i = 0; i < 3600; i += 11) { const v = at(i / 10); const sx = v.e![0] * v.along! + v.t![0] * v.across!, sy = v.e![1] * v.along! + v.t![1] * v.across!; expect(Math.hypot(sx - v.vB![0], sy - v.vB![1])).toBeLessThan(1e-12); expect(lengthOf(v.vB!)).toBeCloseTo(cycleStats().pin, 12); }
  });
});

describe('K03 sentences (KV7, KF3)', () => {
  it('every sentence is at most 20 words', () => {
    const all = [INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_1, OBSERVATION_1, REST_SENTENCE, badge(true), badge(false), observation3(), ...NEXT_LINK, stateSentence(at(0)), stateSentence(at(210)), stateSentence({ status: 'invalid-input', message: 'x' }), linkSentence(1, at(30)), linkSentence(2, at(30)), linkSentence(3, at(30)), linkSentence(3, at(270))];
    for (const text of all) for (const s of text.split(/(?<=\.)\s+/)) expect(words(s)).toBeLessThanOrEqual(20);
  });
  it('the sentences are formed from the model', () => {
    expect(observation3()).toBe('Top speed on the cut 0.19 m/s, on the return 0.57 m/s: 3.00 times as fast. The cut takes 2.00 times as long as the return.');
    expect(linkSentence(3, at(90))).toBe('The ram moves at 0.19 m/s, cutting.');
    expect(linkSentence(3, at(270))).toBe('The ram moves at 0.57 m/s, returning.');
    expect(linkSentence(1, at(90))).toBe('The lever point under the pin moves at 0.31 m/s, at right angles to the lever.');
    expect(linkSentence(1, { status: 'invalid-input' })).toBe('');
  });
  it('the lever-at-rest sentence shows where the pin moves along the slot and nowhere else', () => {
    expect(stateSentence(at(210))).toBe(REST_SENTENCE); expect(stateSentence(at(330))).toBe(REST_SENTENCE);
    for (const d of [0, 30, 90, 150, 270]) expect(stateSentence(at(d))).toBe('');
  });
  it('the two modes of the badge are named (KV5)', () => { expect(badge(false)).toBe('Stopped view at a steady 30 rev/min'); expect(badge(true)).toBe('Slow motion: 1/5 of real speed'); expect(OMEGA).toBeCloseTo(Math.PI, 12); });
});

describe('K03 activity 3: when a stroke counts as seen', () => {
  it('forward and backward steps across the peak count, a step that stops short does not, no move counts nothing', () => {
    expect(passed(80, 100, 90)).toBe(true); expect(passed(100, 80, 90)).toBe(true);
    expect(passed(60, 80, 90)).toBe(false); expect(passed(120, 100, 90)).toBe(false);
    expect(passed(90, 90, 90)).toBe(false);
  });
  it('a one-degree move off the peak counts (the slider moves in whole degrees), a jump past it counts, and wrapping at 360 works', () => {
    expect(passed(90, 91, 90)).toBe(true); expect(passed(90, 89, 90)).toBe(true);
    expect(passed(91, 269, 90)).toBe(false); expect(passed(269, 271, 270)).toBe(true);
    expect(passed(350, 10, 0)).toBe(true); expect(passed(10, 350, 0)).toBe(true); expect(passed(350, 340, 0)).toBe(false);
  });
});
