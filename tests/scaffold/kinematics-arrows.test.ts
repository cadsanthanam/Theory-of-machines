import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { COLLECT_MS, MIN_ARROW_PX, collectProgress, contrastRatio, fixedScale, formatAccel, formatFor, formatSpeed, niceBar, shapeOf, sideAB, velocityTriangle, ARROW_STYLES } from '../../src/shared/kinematics/arrows';

describe('arrow kit: fixed scale (KV2)', () => {
  it('makes the longest arrow 30 percent of the shorter side', () => {
    const s = fixedScale(0.4265, 185);
    expect(0.4265 * s.unitsPer).toBeCloseTo(55.5, 9);
    expect(s.barValue).toBe(0.2);
    expect(s.barUnits).toBeCloseTo(0.2 * s.unitsPer, 12);
  });
  it('prints a bar of 1, 2 or 5 times a power of ten not above the longest value', () => {
    expect(niceBar(0.4265)).toBe(0.2); expect(niceBar(0.5)).toBe(0.5); expect(niceBar(4.16)).toBe(2); expect(niceBar(9)).toBe(5); expect(niceBar(10)).toBe(10); expect(niceBar(0.099)).toBe(0.05);
    expect(niceBar(0)).toBe(0);
  });
  it('rejects a non-positive input rather than inventing a scale', () => { expect(() => fixedScale(0, 100)).toThrow(RangeError); expect(() => fixedScale(1, 0)).toThrow(RangeError); });
  it('does not change with the learner: the scale depends on the activity inputs only (same inputs, same scale)', () => { expect(fixedScale(0.4265, 185)).toEqual(fixedScale(0.4265, 185)); });
});

describe('arrow kit: shapes (KV1, KV3)', () => {
  const s = fixedScale(0.4265, 185), px = 1.1;
  it('a value that shows as 0.00 is a ring, never nothing', () => { expect(shapeOf(0, s, px)).toBe('zero'); expect(shapeOf(0.0049, s, px)).toBe('zero'); });
  it('an arrow under 8 screen pixels is a chip, otherwise an arrow', () => {
    const justUnder = (MIN_ARROW_PX - 0.01) / (s.unitsPer * px);
    expect(shapeOf(justUnder, s, px)).toBe('chip');
    expect(shapeOf(MIN_ARROW_PX / (s.unitsPer * px) + 1e-9, s, px)).toBe('arrow');
  });
  it('formats speeds to two decimals as KV7 says', () => { expect(formatSpeed(0.4265)).toBe('0.43'); expect(formatSpeed(-0.1863)).toBe('0.19'); expect(formatSpeed(0.0001)).toBe('0.00'); });
  it('has the five kinds with one head for velocity and two for every acceleration kind', () => {
    expect(Object.values(ARROW_STYLES).map((k) => k.heads)).toEqual([1, 2, 2, 2, 2]);
    expect(ARROW_STYLES.ac.ring).toBe(true); expect(ARROW_STYLES.an.dash).not.toBeNull(); expect(ARROW_STYLES.at.dash).not.toEqual(ARROW_STYLES.an.dash);
  });
});

describe('arrow kit: collecting the arrows (KV4)', () => {
  it('builds o-a, a-b, o-b with a-b equal to vB minus vA, head to tail', () => {
    const t = velocityTriangle([0.3, 0], [0.1, 0.2]);
    expect(sideAB(t)).toEqual([0.1 - 0.3, 0.2]);
    expect([t.a[0] + sideAB(t)[0], t.a[1] + sideAB(t)[1]]).toEqual([t.b[0], t.b[1]]);
  });
  it('moves in 600 ms and cuts under reduced motion', () => {
    expect(COLLECT_MS).toBe(600);
    expect(collectProgress(0, false)).toBe(0); expect(collectProgress(300, false)).toBeCloseTo(0.5, 12); expect(collectProgress(600, false)).toBe(1); expect(collectProgress(9999, false)).toBe(1);
    expect(collectProgress(1, true)).toBe(1); expect(collectProgress(0, true)).toBe(0);
  });
});

describe('arrow kit: colours reach 3:1 on the stage in both themes (master U6)', () => {
  const css = readFileSync('src/shared/kinematics/arrows.css', 'utf8'), design = readFileSync('src/shared/design.css', 'utf8');
  const block = (src: string, head: RegExp) => { const m = head.exec(src)!; return src.slice(m.index, src.indexOf('}', m.index)); };
  const pick = (b: string, name: string) => new RegExp(`${name}:(#[0-9A-Fa-f]{6})`).exec(b)![1]!;
  const light = block(css, /^:root\{/m), dark = block(css, /:root\[data-theme=dark\]\{/);
  const stageLight = pick(design, '--stage'), stageDark = pick(block(design, /:root\[data-theme=dark\]/), '--stage');
  for (const name of ['--arrow-v', '--arrow-a', '--arrow-an', '--arrow-at', '--arrow-ac']) {
    it(`${name} light and dark`, () => {
      expect(contrastRatio(pick(light, name), stageLight)).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(pick(dark, name), stageDark)).toBeGreaterThanOrEqual(3);
    });
  }
});

describe('arrow kit: acceleration rounding (KV7)', () => {
  it('three significant figures below 1000, whole numbers from 1000 up, and 0 for nothing', () => {
    expect(formatAccel(514.2857)).toBe('514'); expect(formatAccel(-285.714)).toBe('286'); expect(formatAccel(119.257)).toBe('119'); expect(formatAccel(3.369)).toBe('3.37');
    expect(formatAccel(2057.14)).toBe('2057'); expect(formatAccel(999.4)).toBe('999'); expect(formatAccel(999.6)).toBe('1000'); expect(formatAccel(0.004)).toBe('0'); expect(formatAccel(-0.001)).toBe('0');
  });
  it('a velocity arrow prints speeds and every acceleration kind prints accelerations', () => {
    expect(formatFor('v', 4.1609)).toBe('4.16'); for (const k of ['a', 'an', 'at', 'ac'] as const) expect(formatFor(k, 286.4)).toBe('286');
  });
});
