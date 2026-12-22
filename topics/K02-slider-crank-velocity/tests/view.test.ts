import { describe, expect, it } from 'vitest';
import { fixedScale, formatSpeed, sideAB, velocityTriangle } from '../../../src/shared/kinematics/arrows';
import { DEG, FAST_DEG, INSTRUCTION_1, INSTRUCTION_2, OBSERVATION_1, OMEGA, POLE, SCALE_BAR_AT, STAGE, at, badge, cycleStats, observation2, poseAt, shorterSide, stageScale, stateSentence, toStage } from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;

describe('K02 stage layout (KV2, KV4)', () => {
  const scale = stageScale();
  it('the longest arrow of the whole cycle is 30 percent of the shorter side', () => {
    expect(cycleStats().longest * scale.unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
    expect(cycleStats().vA).toBeCloseTo(4, 12);
    expect(cycleStats().vBmax).toBeCloseTo(4.160976, 5);
    expect(cycleStats().thetaMaxDeg).toBeCloseTo(75.14, 2);
  });
  it('every pose and every arrow at 3600 crank angles lies inside the stage', () => {
    let worstX = -Infinity;
    for (let i = 0; i < 3600; i++) {
      const deg = i / 10, pose = poseAt(deg), v = at(deg);
      expect(pose).not.toBeNull();
      const A = toStage(pose!.A), B = toStage(pose!.B);
      for (const p of [A, B]) expect(inside(p, 20)).toBe(true);
      const tip = (s: readonly [number, number], vec: readonly [number, number]) => [s[0] + vec[0] * scale.unitsPer, s[1] - vec[1] * scale.unitsPer] as const;
      for (const t of [tip(A, v.vA!), tip(B, v.vB!)]) { expect(inside(t, 12)).toBe(true); worstX = Math.max(worstX, t[0]); }
    }
    // the right-most arrow tip of the rig stays left of the pole diagram's left edge
    expect(worstX).toBeLessThan(POLE[0] - cycleStats().vBmax * scale.unitsPer);
  });
  it('the pole diagram and the scale bar fit for every angle, and the third side is v_BA of the model (KV4)', () => {
    for (let i = 0; i < 3600; i++) {
      const v = at(i / 10), t = velocityTriangle(v.vA!, v.vB!);
      for (const p of [t.a, t.b]) expect(inside([POLE[0] + p[0] * scale.unitsPer, POLE[1] - p[1] * scale.unitsPer], 14)).toBe(true);
      const ab = sideAB(t);
      expect(Math.abs(ab[0] - v.vBA![0]) + Math.abs(ab[1] - v.vBA![1])).toBeLessThan(1e-12);
    }
    expect(inside([SCALE_BAR_AT[0] + scale.barUnits + 40, SCALE_BAR_AT[1] + 12], 0)).toBe(true);
  });
  it('the scale does not change with the angle', () => { expect(stageScale()).toEqual(fixedScale(cycleStats().longest, shorterSide)); });
});

describe('K02 sentences (KV7, KF3)', () => {
  it('observation 2 is formed from the model at 75 degrees: 4.16 against 4.00 m/s', () => {
    expect(observation2(0)).toBe("In the triangle the slider's side is 0.00 m/s and the pin's is 4.00 m/s. Turn the crank to about 75° to see the slider's side the longer."); // away from the fastest position the explanation of 'longer' is not given
    expect(observation2(75)).toBe("In the triangle the slider's side is longer than the pin's: 4.16 against 4.00 m/s. The pin's side and the rod's side meet at 91°. The slider's side lies opposite this corner, the largest in the triangle, so it is the longest side.");
    expect(observation2()).toBe("In the triangle the slider's side is longer than the pin's: 4.16 against 4.00 m/s. The pin's side and the rod's side meet at 91°. The slider's side lies opposite this corner, the largest in the triangle, so it is the longest side.");
    expect(formatSpeed(Math.abs(at(FAST_DEG).vB![0]))).toBe('4.16');
  });
  it('every sentence is at most 20 words', () => {
    for (const text of [observation2(), OBSERVATION_1, INSTRUCTION_1, INSTRUCTION_2, badge(true), badge(false), stateSentence(at(0)), stateSentence(at(90)), stateSentence({ status: 'singular' }), stateSentence({ status: 'infeasible' })])
      for (const s of text.split(/(?<=\.)\s+/)) expect(words(s)).toBeLessThanOrEqual(20);
  });
  it('the two modes of the badge are named (KV5)', () => { expect(badge(false)).toBe('Stopped view at a steady 100 rad/s'); expect(badge(true)).toBe('Slow motion: 1/20 of real speed'); expect(OMEGA).toBe(100); });
  it('the stop sentence shows at both stops, the not-turning sentence at the quarter turn, nothing in between', () => {
    expect(stateSentence(at(0))).toBe('The slider is still for this instant. It is at the end of its stroke.');
    expect(stateSentence(at(180))).toBe('The slider is still for this instant. It is at the end of its stroke.');
    expect(stateSentence(at(90))).toBe('At this crank angle the rod is not turning. The slider and the crank pin move at the same speed.');
    expect(stateSentence(at(30))).toBe('');
    expect(DEG).toBeCloseTo(Math.PI / 180, 15);
  });
});
