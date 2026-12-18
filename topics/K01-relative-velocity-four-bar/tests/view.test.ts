import { describe, expect, it } from 'vitest';
import { fixedScale, formatSpeed, sideAB, velocityTriangle } from '../../../src/shared/kinematics/arrows';
import { velocitiesAt } from '../model';
import { DEG, OMEGA, POLE, PRESET, SCALE_BAR_AT, STAGE, cycleStats, observation1, OBSERVATION_2, poseAt, stageScale, stateSentence, shorterSide, badge, INSTRUCTION_1, INSTRUCTION_2, at } from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;

describe('K01 stage layout (KV2, KV4)', () => {
  const scale = stageScale();
  it('the longest arrow of the whole cycle is 30 percent of the shorter side', () => {
    expect(cycleStats().longest * scale.unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
    expect(cycleStats().longest).toBeCloseTo(0.4264749, 6);
  });
  it('every pose and every arrow, at 3600 crank angles, lies inside the stage, clear of the pole diagram', () => {
    let worstX = -Infinity;
    for (let i = 0; i < 3600; i++) {
      const deg = i / 10, pose = poseAt(deg), v = at(deg);
      expect(pose).not.toBeNull();
      for (const p of [pose!.A, pose!.B] as const) expect(inside([p[0], -p[1]], 4)).toBe(true);
      const tip = (start: readonly [number, number], vec: readonly [number, number]) => [start[0] + vec[0] * scale.unitsPer, start[1] - vec[1] * scale.unitsPer] as const;
      const A = [pose!.A[0], -pose!.A[1]] as const, B = [pose!.B[0], -pose!.B[1]] as const;
      for (const t of [tip(A, v.vA!), tip(B, v.vB!), tip(B, v.vBA!)]) { expect(inside([t[0], t[1]], 24)).toBe(true); worstX = Math.max(worstX, t[0]); }
    }
    // the right-most arrow tip near the rig stays left of the pole diagram's left edge
    expect(worstX).toBeLessThan(POLE[0] - cycleStats().longest * scale.unitsPer);
  });
  it('the pole diagram and the scale bar fit for every angle', () => {
    for (let i = 0; i < 3600; i += 7) {
      const v = at(i / 10), t = velocityTriangle(v.vA!, v.vB!);
      for (const p of [t.a, t.b]) expect(inside([POLE[0] + p[0] * scale.unitsPer, POLE[1] - p[1] * scale.unitsPer], 20)).toBe(true);
      const ab = sideAB(t);
      expect(Math.abs(ab[0] - v.vBA![0]) + Math.abs(ab[1] - v.vBA![1])).toBeLessThan(1e-12); // KV4: the third side is v_BA of the model
    }
    expect(inside([SCALE_BAR_AT[0] + scale.barUnits + 40, SCALE_BAR_AT[1] + 20], 0)).toBe(true);
    expect(SCALE_BAR_AT[0] + scale.barUnits).toBeLessThan(STAGE.x + STAGE.w);
  });
  it('the scale does not change with the angle or the speed shown', () => { expect(stageScale()).toEqual(fixedScale(cycleStats().longest, shorterSide)); });
});

describe('K01 sentences (KV7, KF3)', () => {
  it('observation 1 is formed from the model: 0.30 m/s, and 0.00 to 0.43 m/s', () => {
    expect(observation1()).toBe('Each arrow stays at right angles to its own link. Pin A always moves at 0.30 m/s. The rocker end B changes between 0.00 and 0.43 m/s.');
    expect(formatSpeed(cycleStats().vA)).toBe('0.30');
  });
  it('every sentence is at most 20 words', () => {
    for (const text of [observation1(), OBSERVATION_2, INSTRUCTION_1, INSTRUCTION_2, badge(true), badge(false), stateSentence(at(48.19)), stateSentence({ status: 'singular' }), stateSentence({ status: 'infeasible' })])
      for (const s of text.split(/(?<=\.)\s+/)) expect(words(s)).toBeLessThanOrEqual(20);
  });
  it('the two modes of the badge are named (KV5)', () => {
    expect(badge(false)).toBe('Stopped view at a steady 10 rad/s'); expect(badge(true)).toBe('Slow motion: 1/5 of real speed'); expect(OMEGA).toBe(10);
  });
  it('the stop sentence shows at the two stops and not at the start position', () => {
    const stop = 'The rocker end is still for this instant. The crank and the coupler are in one straight line.';
    expect(stateSentence(velocitiesAt(PRESET, 48.18968510422141 * DEG, OMEGA))).toBe(stop);
    expect(stateSentence(velocitiesAt(PRESET, 240 * DEG, OMEGA))).toBe(stop);
    expect(stateSentence(at(90))).toBe('');
  });
});
