import { describe, expect, it } from 'vitest';
import { fixedScale } from '../../../src/shared/kinematics/arrows';
import { lengthOf } from '../../../src/shared/kinematics/arrows';
import {
  DEG, INSTRUCTION_1, INSTRUCTION_2, LEGEND_2, NO_PART_SENTENCE, OMEGA, OMEGA_TWICE, SCALE_BAR_AT, STAGE, START_1, START_2, at, badge, longest1, longest2, observation1, observation2, playRate, poseAt, scale1, scale2,
  shorterSide, speedNote, stateSentence, stopParts, stops, toStage
} from '../view';
import { accelerationsAt } from '../model';
import { PRESET } from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

describe('K05 stage layout (KV2)', () => {
  it('activity 1: the longest arrow is the pin at twice the speed, 12.0 m/s2, and is 30 percent of the shorter side; at 10 rad/s it is a quarter as long', () => {
    expect(longest1()).toBeCloseTo(12, 12); expect(longest1() * scale1().unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
    expect(lengthOf(at(START_1, OMEGA).aA!) * scale1().unitsPer * 4).toBeCloseTo(0.3 * shorterSide, 9);
    expect(scale1()).toEqual(fixedScale(12, shorterSide));
  });
  it('activity 1: crank pin and arrow tip stay inside the stage for every angle at both speeds', () => {
    for (const w of [OMEGA, OMEGA_TWICE]) for (let i = 0; i < 3600; i += 3) {
      const d = i / 10, pose = poseAt(d)!, A = toStage(pose.A), a = at(d, w).aA!, s = scale1();
      if (!pose) continue;
      expect(inside(A, 20)).toBe(true); expect(inside([A[0] + a[0] * s.unitsPer, A[1] - a[1] * s.unitsPer], 12)).toBe(true);
    }
  });
  it('activity 2: the longest of a_B and its two parts over the turn is 6.19 m/s2, and every part and the sum stay inside the stage at 3600 angles', () => {
    expect(longest2()).toBeCloseTo(6.1929, 3);
    const s = scale2();
    for (let i = 0; i < 3600; i++) {
      const d = i / 10, a = at(d); if (a.status !== 'valid') continue;
      const B = toStage(poseAt(d)!.B);
      for (const v of [a.aBn!, a.aBt!, a.aB!]) expect(inside([B[0] + v[0] * s.unitsPer, B[1] - v[1] * s.unitsPer], 12)).toBe(true);
    }
    expect(inside([SCALE_BAR_AT[0] + s.barUnits + 60, SCALE_BAR_AT[1] + 12], 0)).toBe(true);
  });
});

describe('K05 sentences (KV7, KF3)', () => {
  it('observation 1 is formed from the model: 3.00 and 12.0 m/s2', () => {
    expect(observation1(false)).toBe("The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s².");
    expect(observation1(true)).toBe("The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s². At twice the speed it is four times as large: 12.0 m/s².");
  });
  it('observation 2 gives the part along the path at the two stops: 5.28 and 1.52 m/s2 (F2, F6)', () => {
    expect(observation2()).toBe('Where the rocker end stops, the part toward the pivot vanishes. The part along the path does not. It is 5.28 m/s² at one end of the swing and 1.52 m/s² at the other.');
    expect(stopParts().extended).toBeCloseTo(5.2827, 3); expect(stopParts().folded).toBeCloseTo(1.5155, 3);
    expect(stops().extended).toBeCloseTo(48.19, 2); expect(stops().folded).toBeCloseTo(240, 6);
  });
  it('every sentence is at most 20 words', () => {
    const all = [LEGEND_2, observation1(true), observation2(), INSTRUCTION_1, INSTRUCTION_2, NO_PART_SENTENCE, badge(true, 10), badge(false, 20), speedNote(20), stateSentence(at(START_2)), stateSentence({ status: 'singular' }), stateSentence({ status: 'infeasible' })];
    for (const text of all) for (const s of sentences(text)) expect(words(s), s).toBeLessThanOrEqual(20);
  });
  it('the modes of the badge are named (KV5), Play is 1/5 of the declared speed', () => {
    expect(badge(false, 10)).toBe('Stopped view at a steady 10 rad/s'); expect(badge(false, 20)).toBe('Stopped view at a steady 20 rad/s'); expect(badge(true, 10)).toBe('Slow motion: 1/5 of real speed');
    expect(playRate(10)).toBeCloseTo((10 / 5) / DEG, 12);
  });
  it('the rocker end at 48 degrees is shown as still, and at 90 degrees it is not', () => {
    expect(stateSentence(at(START_2))).toBe('The rocker end is still for this instant, and it is still accelerating: it is about to turn back.');
    expect(stateSentence(at(240))).toBe('The rocker end is still for this instant, and it is still accelerating: it is about to turn back.');
    expect(stateSentence(at(90))).toBe('');
  });
  it('at 48 degrees the part toward the pivot shows as zero and the part along the path as 5.30', () => {
    const a = accelerationsAt(PRESET, START_2 * DEG, OMEGA); expect(lengthOf(a.aBn!)).toBeLessThan(0.005); expect(lengthOf(a.aBt!)).toBeCloseTo(5.299, 3);
  });
});
