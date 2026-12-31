import { describe, expect, it } from 'vitest';
import { fixedScale } from '../../../src/shared/kinematics/arrows';
import { velocitiesAt } from '../../K02-slider-crank-velocity/model';
import { accelerationsAt, shortFormulaAccel } from '../model';
import {
  BAR_MAX, FOLDED_DEG, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_3, L_MM, OBSERVATION_1, OMEGA, POLE, R_MM, RODS, ROW, SCALE_BAR_AT, STAGE, STOP_SENTENCES, at, badge, longestFor, observation2, observation3,
  poseAt, rodsScale, shorterSide, stageScale, stateSentence, stopOf, toStage, DEG
} from '../view';

const inside = (p: readonly [number, number], margin = 0) => p[0] >= STAGE.x + margin && p[0] <= STAGE.x + STAGE.w - margin && p[1] >= STAGE.y + margin && p[1] <= STAGE.y + STAGE.h - margin;
const words = (s: string) => s.trim().split(/\s+/).length;

describe('K06 where the acceleration is greatest (the sentences of activity 1 and concept C3)', () => {
  /** Independent of the model: second derivative of x = cos θ + √(n² − sin² θ) by its closed form, in units of r ω². */
  const accel = (n: number, deg: number) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return -(c + (n * n * (c * c - s * s) + s ** 4) / (n * n - s * s) ** 1.5); };
  const outwardPeak = (n: number) => { let best = 90; for (let i = 9000; i <= 18000; i++) if (accel(n, i / 100) > accel(n, best) + 1e-12) best = i / 100; return best; };
  // rod: the angle of the greatest outward value and that value at 100 rad/s; the stop itself is the greatest only from about 3.79 cranks up
  it.each([[100, 124.44, 280.67, 240], [140, 154.84, 287.12, 285.71], [200, 180, 320, 320]])('rod %i mm: the greatest outward value is at %f degrees', (rod, deg, peak, atStop) => {
    const n = rod / R_MM, found = outwardPeak(n); expect(found).toBeCloseTo(deg, 1); expect(accel(n, found) * 400).toBeCloseTo(peak, 1); expect(accel(n, 180) * 400).toBeCloseTo(atStop, 1);
    const model = accelerationsAt(R_MM, rod, found * DEG, OMEGA); if (model.status !== 'valid') throw new Error(model.status); expect(model.aB![0]).toBeCloseTo(peak, 1);
  });
  it('covers every rod the topic offers, and the extended stop is the greatest size of the whole turn for each', () => {
    expect([...RODS].sort((a, b) => a - b)).toEqual([100, 140, 200]);
    for (const rod of RODS) { const n = rod / R_MM; for (let d = 1; d < 360; d++) expect(Math.abs(accel(n, d))).toBeLessThan(Math.abs(accel(n, 0))); }
  });
  it('the folded stop stops being the greatest outward value below n = 3.79, the root of n³ − 4n² + 3 = 0', () => { expect(3.79129 ** 3 - 4 * 3.79129 ** 2 + 3).toBeCloseTo(0, 3); expect(outwardPeak(3.78)).toBeLessThan(180); expect(outwardPeak(3.8)).toBe(180); });
  it('the sentences say so', () => {
    expect(OBSERVATION_1).toBe('The acceleration is greatest at the extended stop. At the folded stop it is smaller, but not zero. It is zero where the piston is fastest, at 75° and 285°.');
    expect(accel(L_MM / R_MM, 75.1356)).toBeCloseTo(0, 5); expect(accel(L_MM / R_MM, 284.8644)).toBeCloseTo(0, 5);
    expect(STOP_SENTENCES.extended).toBe('The slider is still for this instant, and its acceleration is at its greatest here.');
    expect(STOP_SENTENCES.folded).toBe('The slider is still for this instant, but its acceleration is not zero. It is a little greater just before and just after this stop.');
  });
});

describe('K06 stage layout (KV2, KV4)', () => {
  const scale = stageScale();
  it('the longest arrow of the whole turn is 30 percent of the shorter side: the piston at the extended stop, 514.29 m/s2', () => {
    expect(longestFor(L_MM)).toBeCloseTo(514.2857142857, 7);
    expect(longestFor(L_MM) * scale.unitsPer).toBeCloseTo(0.3 * shorterSide, 9);
    expect(scale).toEqual(fixedScale(longestFor(L_MM), shorterSide));
  });
  it('activity 3 has one scale for the three rods, from the shortest rod (560 m/s2)', () => {
    expect(Math.max(...RODS.map(longestFor))).toBeCloseTo(560, 9); expect(longestFor(100)).toBeCloseTo(560, 9);
    expect(rodsScale().unitsPer).toBeCloseTo((0.3 * shorterSide) / 560, 12);
  });
  it('every pose and the piston arrow at 3600 crank angles lie inside the stage (activity 1)', () => {
    for (let i = 0; i < 3600; i++) {
      const deg = i / 10, pose = poseAt(deg)!, a = at(deg), B = toStage(pose.B), A = toStage(pose.A);
      for (const p of [A, B]) expect(inside(p, 20)).toBe(true);
      expect(inside([B[0] + a.aB![0] * scale.unitsPer, B[1]], 12)).toBe(true);
      expect(inside([A[0] + a.aA![0] * scale.unitsPer, A[1] - a.aA![1] * scale.unitsPer], 12)).toBe(true);
    }
  });
  it('the pole diagram at both stops: three rows inside the stage, clear of the rig, closing as a_B = a_A + a_BA', () => {
    for (const d of [0, 180]) {
      const a = at(d), A = a.aA![0] * scale.unitsPer, P = a.aBAn![0] * scale.unitsPer, S = a.aB![0] * scale.unitsPer;
      expect(Math.abs(A + P - S)).toBeLessThan(1e-9);
      for (const x of [POLE[0], POLE[0] + A, POLE[0] + A + P, POLE[0] + S]) expect(inside([x, POLE[1] + 2 * ROW], 14)).toBe(true);
      // the left-most point of the diagram stays right of the slider block at its right-most position (x = 180 + 15 mm)
      expect(Math.min(POLE[0], POLE[0] + A, POLE[0] + A + P, POLE[0] + S)).toBeGreaterThan(R_MM + L_MM + 15 + 10);
    }
    expect(Math.abs(ROW)).toBeGreaterThanOrEqual(22);
  });
  it('activity 3: rig, exact arrow and short-formula arrow stay inside the stage for every rod and angle, and the scale bar fits', () => {
    const s = rodsScale();
    for (const l of RODS) for (let i = 0; i < 3600; i++) {
      const deg = i / 10, pose = poseAt(deg, l)!, a = at(deg, l), B = toStage(pose.B), sh = shortFormulaAccel(R_MM, l, deg * DEG, OMEGA);
      expect(inside([B[0] + a.aB![0] * s.unitsPer, B[1]], 12)).toBe(true);
      expect(inside([B[0] + sh * s.unitsPer, B[1] + 16], 12)).toBe(true);
      expect(inside([B[0] + 15, B[1]], 0)).toBe(true);
    }
    expect(inside([SCALE_BAR_AT[0] + s.barUnits + 60, SCALE_BAR_AT[1] + 12], 0)).toBe(true);
  });
  it('the scale does not change with the angle, and the speed bar covers the piston speed (4.16 m/s under 5)', () => {
    expect(stageScale()).toBe(scale);
    let top = 0; for (let i = 0; i < 3600; i++) top = Math.max(top, Math.abs(velocitiesAt(R_MM, L_MM, (2 * Math.PI * i) / 3600, OMEGA).vB![0]));
    expect(top).toBeLessThan(BAR_MAX);
  });
});

describe('K06 sentences (KV7, KF3)', () => {
  it('observation 2 comes from the model at each stop: 400 and 114 m/s2 add to 514, and take from each other to 286', () => {
    expect(observation2('extended')).toBe("At both stops the crank pin's acceleration is 400 m/s², toward the crank shaft. The rod adds a part of 114 m/s², along its own line, toward the crank pin. Here the two point the same way, so they add: 514 m/s².");
    expect(observation2('folded')).toBe("At both stops the crank pin's acceleration is 400 m/s², toward the crank shaft. The rod adds a part of 114 m/s², along its own line, toward the crank pin. Here they point opposite ways, so they take from each other: 286 m/s².");
  });
  it('observation 3 gives 3.64, 1.24 and 0.41 percent for the three rods', () => {
    expect(observation3(100)).toBe('With the 100 mm rod the short formula is out by about 3.64 % of r ω² at most. The longer the rod, the smaller the difference.');
    expect(observation3(140)).toContain('about 1.24 %'); expect(observation3(200)).toContain('about 0.41 %');
  });
  it('every sentence is at most 20 words', () => {
    const all = [observation2('extended'), observation2('folded'), ...RODS.map(observation3), OBSERVATION_1, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_3, STOP_SENTENCES.extended, STOP_SENTENCES.folded, badge(true), badge(false), stateSentence(at(75.13558695385622)),
      stateSentence({ status: 'singular' }), stateSentence({ status: 'infeasible' })];
    for (const text of all) for (const s of text.split(/(?<=\.)\s+/)) expect(words(s)).toBeLessThanOrEqual(20);
  });
  it('the two modes of the badge are named (KV5)', () => { expect(badge(false)).toBe('Stopped view at a steady 100 rad/s'); expect(badge(true)).toBe('Slow motion: 1/20 of real speed'); });
  it('the not-changing-speed sentence shows only where the acceleration is zero (75.1356 degrees), nothing at the stops or at 30 degrees', () => {
    expect(stateSentence(at(75.13558695385622))).toBe('The slider is not changing speed at this instant. It is at its greatest speed.');
    expect(stateSentence(at(0))).toBe(''); expect(stateSentence(at(30))).toBe('');
  });
  it('the stops are found from the angle', () => { expect(stopOf(0)).toBe('extended'); expect(stopOf(360)).toBe('extended'); expect(stopOf(FOLDED_DEG)).toBe('folded'); expect(stopOf(90)).toBeNull(); });
});
