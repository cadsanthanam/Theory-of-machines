import { describe, expect, it } from 'vitest';
import { ARM_CASES, armAccel } from '../model';
import { PLAY_DEG_PER_S, CHOICES, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, NO_SLIDE, NO_TURN, OMEGA, REVERSED, SCALE_BAR_AT, SCALE_BAR_V_AT, STAGE, WRONG_1, RIGHT_1, ARM, at3, badge, blockAt, caseLabel, caseSentence, cycleStats, observation1, observation3, peakSentence, reasonSentence, rightChoice, scale3, scaleArmA, scaleArmV, shorterSide, stateSentence, toStage, armDir } from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

describe('K07 stage layout (KV2, KV4)', () => {
  it('the longest arrow of the cycle is 30 percent of the shorter side; the arm arrows are 30 percent for 2.00 m/s2 and 0.50 m/s', () => {
    expect(cycleStats().longest * scale3().unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
    expect(cycleStats().longest).toBeCloseTo(1.9739208, 6);
    expect(2 * scaleArmA().unitsPer).toBeCloseTo(0.3 * shorterSide, 9); expect(0.5 * scaleArmV().unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
  });
  it('every point and every arrow tip of the shaper over 3600 crank angles lies inside the stage', () => {
    const k = scale3().unitsPer;
    for (const reversed of [false, true]) for (let i = 0; i < 3600; i++) {
      const a = at3(i / 10, reversed), B = toStage(a.B!);
      for (const p of [B, toStage(a.P!), toStage(a.R!)]) expect(inside(p, 14)).toBe(true);
      const vecs = [a.aB!, [-a.e![0] * a.towardO!, -a.e![1] * a.towardO!], [a.t![0] * a.path!, a.t![1] * a.path!], [a.e![0] * a.slide!, a.e![1] * a.slide!], [a.t![0] * a.coriolis!, a.t![1] * a.coriolis!]] as const;
      for (const v of vecs) expect(inside([B[0] + v[0] * k, B[1] - v[1] * k], 8)).toBe(true);
    }
    expect(inside([SCALE_BAR_AT[0] + scale3().barUnits + 40, SCALE_BAR_AT[1] + 12])).toBe(true);
    expect(inside([SCALE_BAR_V_AT[0] + scaleArmV().barUnits + 40, SCALE_BAR_V_AT[1] - 12])).toBe(true);
  });
  it('the arm, the block and the arrows of all four cases lie inside the stage', () => {
    const { e, t } = armDir(), end: [number, number] = [ARM.pivot[0] + e[0] * ARM.lengthMm, ARM.pivot[1] - e[1] * ARM.lengthMm];
    expect(inside(end, 10)).toBe(true); expect(inside(ARM.pivot, 70)).toBe(true);
    for (const c of ARM_CASES) {
      const B = blockAt(c.rho), a = armAccel(c);
      for (const tip of [[B[0] + e[0] * c.s * scaleArmV().unitsPer, B[1] - e[1] * c.s * scaleArmV().unitsPer], [B[0] + t[0] * a.coriolis * scaleArmA().unitsPer, B[1] - t[1] * a.coriolis * scaleArmA().unitsPer]] as const) expect(inside(tip, 8)).toBe(true);
    }
  });
  it('the zeros of the Coriolis part come from the model: four, two at the lever stops and two where the block stops', () => {
    const c = cycleStats(); expect(c.zeros).toHaveLength(4); expect(c.zerosAtRest.map(Math.round)).toEqual([210, 330]); expect(c.zerosNoSlide.map(Math.round)).toEqual([90, 270]);
  });
});

describe('K07 sentences (KV7, KF3)', () => {
  it('every sentence is at most 20 words', () => {
    const all = [INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, WRONG_1, RIGHT_1, NO_SLIDE, NO_TURN, REVERSED, badge(true), badge(false), observation1(), observation3(), peakSentence(), reasonSentence(1), reasonSentence(2), ...ARM_CASES.map(caseSentence), ...ARM_CASES.map(caseLabel), ...CHOICES, stateSentence(at3(90)), stateSentence(at3(210))];
    for (const text of all) for (const s of sentences(text)) expect(words(s), s).toBeLessThanOrEqual(20);
  });
  it('the sentences are formed from the model', () => {
    expect(observation1()).toBe('Turn the slide arrow a quarter turn the way the arm is turning: that is its direction. The size is 2 × 2 × 0.50 = 2.00 m/s² in all four cases.');
    expect(observation3()).toBe('The Coriolis part is zero four times in a turn. Twice the lever stops, and twice the block stops sliding.');
    expect(reasonSentence(1)).toBe('One ω × s = 1.00 m/s² because the slide arrow is being turned with the arm.');
    expect(reasonSentence(2)).toBe('One more ω × s because, further out, the arm carries the block faster. Together 2 ω s = 2.00 m/s².');
    expect(peakSentence()).toBe('Greatest on the cutting side 0.391 m/s², on the return side 0.862 m/s².');
    expect(caseSentence(ARM_CASES[3]!)).toBe('The arm turns clockwise at 2 rad/s and the block slides inward at 0.50 m/s.');
  });
  it('the right choice of each case follows the two signs: across the arm, anticlockwise side for outward + anticlockwise or inward + clockwise', () => {
    expect(ARM_CASES.map(rightChoice)).toEqual([2, 3, 3, 2]);
    expect(CHOICES[2]).toBe('Across the arm, on its anticlockwise side');
  });
  it('the state sentences show at the stops of the lever and of the block and nowhere else', () => {
    expect(stateSentence(at3(90))).toBe(NO_SLIDE); expect(stateSentence(at3(270))).toBe(NO_SLIDE); expect(stateSentence(at3(210))).toBe(NO_TURN); expect(stateSentence(at3(330))).toBe(NO_TURN);
    for (const d of [0, 30, 150, 300]) expect(stateSentence(at3(d))).toBe('');
  });
  it('the two modes of the badge are named (KV5)', () => { expect(badge(false)).toBe('Stopped view at a steady speed'); expect(badge(true)).toBe('Real speed: one turn in 2 s'); expect(OMEGA).toBeCloseTo(Math.PI, 12); expect(360 / PLAY_DEG_PER_S).toBeCloseTo(2, 12); });
});
