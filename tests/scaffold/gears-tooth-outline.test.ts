// Shared tooth outline for the Gears topics. Expected radii and tooth thicknesses come from the chapter reference (fixtures.json) or from
// closed forms written here; the involute is checked by its string property, not by repeating the drawing code.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drivenDrawAngleRad, flankPoints, gearOutline, toothZero } from '../../src/shared/gears/toothOutline';
import type { Mesh } from '../../src/shared/gears/toothOutline';
import type { Vec } from '../../src/shared/kinematics/arrows';

interface Fixture { id: string; inputs: { z1: number; z2: number; mesh: Mesh; module_m: number }; expected: { outputs: Record<string, number> } }
const fixtures = (JSON.parse(readFileSync('chapters/CH03-gears/reference/fixtures.json', 'utf8')) as { fixtures: Fixture[] }).fixtures;
const pairOf = (id: string) => {
  const { inputs, expected } = fixtures.find((f) => f.id === id)!, o = (k: string) => expected.outputs[k]! * 1000;
  const spec = (n: 1 | 2) => ({ teeth: n === 1 ? inputs.z1 : inputs.z2, baseRadiusMm: o(`baseRadius${n}_m`), pitchRadiusMm: o(`pitchRadius${n}_m`), tipRadiusMm: o(`tipRadius${n}_m`), rootRadiusMm: o(`rootRadius${n}_m`), ring: n === 2 && inputs.mesh === 'internal' });
  return { ...inputs, one: spec(1), two: spec(2), a: o('centreDistance_m'), circularPitch: o('circularPitch_m') };
};
const radius = (p: Vec) => Math.hypot(p[0], p[1]), angle = (p: Vec) => Math.atan2(p[1], p[0]);

describe('flankPoints is the involute of the base circle', () => {
  const pts = flankPoints(33.829, 33.829, 40, 40);
  it('starts on the base circle at angle 0, ends at the asked radius and unwinds anticlockwise', () => {
    expect(pts).toHaveLength(40);
    expect(pts[0]).toEqual([33.829, 0]);
    expect(radius(pts[39]!)).toBeCloseTo(40, 10);
    for (let i = 1; i < 40; i++) { expect(angle(pts[i]!)).toBeGreaterThan(angle(pts[i - 1]!)); expect(radius(pts[i]!)).toBeGreaterThan(radius(pts[i - 1]!)); }
  });
  it('is the end of a taut string: the tangent from each point touches the base circle, and its length is the arc unwound', () => {
    for (const p of pts.slice(1)) {
      const string = Math.sqrt(radius(p) ** 2 - 33.829 ** 2), touch = angle(p) + Math.acos(33.829 / radius(p)); // polar angle of the tangent point
      expect(33.829 * touch).toBeCloseTo(string, 9);
    }
  });
  it('refuses a radius inside the base circle, where no involute exists', () => { expect(() => flankPoints(33.829, 31, 40, 5)).toThrow(); });
});

/** Width of tooth 0 along the circle of radius r, from the outline (straight lines between its points). */
function thicknessAt(outline: readonly Vec[], r: number): number {
  const tooth = toothZero(outline), hits: number[] = [];
  for (let i = 1; i < tooth.length; i++) {
    const a = tooth[i - 1]!, b = tooth[i]!, ra = radius(a), rb = radius(b);
    if ((ra - r) * (rb - r) < 0) hits.push(angle(a) + ((angle(b) - angle(a)) * (r - ra)) / (rb - ra));
  }
  expect(hits).toHaveLength(2);
  return r * Math.abs(hits[1]! - hits[0]!);
}

describe('gearOutline', () => {
  const cases = ['G01-F1', 'G01-F2'].flatMap((id) => { const p = pairOf(id); return [{ name: id + ' gear 1', spec: p.one, pitch: p.circularPitch }, { name: id + ' gear 2', spec: p.two, pitch: p.circularPitch }]; });
  for (const { name, spec, pitch } of cases) it(name + ': reference tip and root radii, one tooth per count, half a pitch thick on the pitch circle', () => {
    const fine = gearOutline({ ...spec, pointsPerFlank: 200 }), radii = fine.map(radius), lo = Math.min(...radii), hi = Math.max(...radii);
    expect(lo).toBeCloseTo(Math.min(spec.tipRadiusMm, spec.rootRadiusMm), 9);
    expect(hi).toBeCloseTo(Math.max(spec.tipRadiusMm, spec.rootRadiusMm), 9);
    expect(fine.length % spec.teeth).toBe(0);
    expect(thicknessAt(fine, spec.pitchRadiusMm)).toBeCloseTo(pitch / 2, 3);
    const tooth = toothZero(fine), middle = tooth.reduce((s, p) => s + angle(p), 0) / tooth.length;
    expect(middle).toBeCloseTo(0, 9);
    const tips = tooth.filter((p) => Math.abs(radius(p) - spec.tipRadiusMm) < 1e-9);
    expect(tips.length).toBeGreaterThanOrEqual(3); // tooth 0 is the metal: its middle reaches the tip circle
  });
  it('the flank crosses the pitch circle at the pressure angle of the reference (20 degrees)', () => {
    for (const id of ['G01-F1', 'G01-F2']) for (const spec of [pairOf(id).one, pairOf(id).two]) {
      const tooth = toothZero(gearOutline({ ...spec, pointsPerFlank: 400 })), i = tooth.findIndex((p, k) => k > 0 && (radius(tooth[k - 1]!) - spec.pitchRadiusMm) * (radius(p) - spec.pitchRadiusMm) <= 0);
      const a = tooth[i - 1]!, b = tooth[i]!, along = Math.atan2(b[1] - a[1], b[0] - a[0]), radial = angle([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      expect(Math.abs(Math.tan(along - radial))).toBeCloseTo(Math.tan((20 * Math.PI) / 180), 2);
    }
  });
  it('below the base circle the flank is a radial line to the root', () => {
    const { one } = pairOf('G01-F1'), tooth = toothZero(gearOutline(one));
    expect(one.rootRadiusMm).toBeLessThan(one.baseRadiusMm);
    expect(radius(tooth[0]!)).toBeCloseTo(one.rootRadiusMm, 9);
    expect(radius(tooth[1]!)).toBeCloseTo(one.baseRadiusMm, 9);
    expect(angle(tooth[0]!)).toBeCloseTo(angle(tooth[1]!), 12);
  });
  it('a tooth whose flanks meet early ends in a point inside the tip circle', () => {
    const r = 10, tall = gearOutline({ teeth: 10, baseRadiusMm: r * Math.cos(Math.PI / 6), pitchRadiusMm: r, tipRadiusMm: 14, rootRadiusMm: 8 });
    expect(Math.max(...tall.map(radius))).toBeLessThan(13.5);
    for (const p of toothZero(tall).slice(0, 8)) expect(angle(p)).toBeLessThan(1e-9);
  });
  it('refuses circles in the wrong order', () => { expect(() => gearOutline({ teeth: 20, baseRadiusMm: 9, pitchRadiusMm: 10, tipRadiusMm: 9.5, rootRadiusMm: 8 })).toThrow(); });
});

const isInside = (p: Vec, o: readonly Vec[]) => {
  let inside = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [xi, yi] = o[i]!, [xj, yj] = o[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
/** Distance from a point to the nearest side of a closed outline, in mm. */
const toSide = (p: Vec, o: readonly Vec[]) => {
  let nearest = Infinity;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [xi, yi] = o[i]!, [xj, yj] = o[j]!, t = Math.max(0, Math.min(1, ((p[0] - xi) * (xj - xi) + (p[1] - yi) * (yj - yi)) / ((xj - xi) ** 2 + (yj - yi) ** 2)));
    nearest = Math.min(nearest, Math.hypot(p[0] - xi - t * (xj - xi), p[1] - yi - t * (yj - yi)));
  }
  return nearest;
};
const place = (o: readonly Vec[], a: number, cx: number): Vec[] => o.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);

describe('drivenDrawAngleRad puts the teeth of gear 2 in the spaces of gear 1', () => {
  for (const id of ['G01-F1', 'G01-F2']) {
    const p = pairOf(id), one = gearOutline({ ...p.one, pointsPerFlank: 16 }), two = gearOutline({ ...p.two, pointsPerFlank: 16 }), internal = p.mesh === 'internal', cx = internal ? -p.a : p.a;
    const worst = (shift: number) => {
      let w = 0;
      for (let k = 0; k < 24; k++) {
        const t = (2 * Math.PI * k) / (24 * p.z1), g1 = place(one, t, 0), g2 = place(two, drivenDrawAngleRad(t, p.z1, p.z2, p.mesh) + shift, cx);
        const near = (q: Vec) => Math.hypot(q[0] - p.one.pitchRadiusMm, q[1]) < 3.5 * p.module_m * 1000;
        // A ring's outline bounds its hole, so gear 1 overlaps the ring where it leaves that outline.
        for (const q of g1.filter(near)) if (isInside(q, g2) !== internal) w = Math.max(w, toSide(q, g2));
        for (const q of g2.filter(near)) if (isInside(q, g1)) w = Math.max(w, toSide(q, g1));
      }
      return w;
    };
    it(`${id}: no overlap at 24 driver angles over one tooth pitch, and a clear overlap when gear 2 is half a tooth out`, () => {
      expect(worst(0)).toBeLessThan(0.01 * p.module_m * 1000); // the drawing's straight segments cut the curve by less than this
      expect(worst(Math.PI / p.z2)).toBeGreaterThan(0.3 * p.module_m * 1000);
    });
  }
  it('turns gear 2 by one of its own teeth for each tooth of gear 1, the opposite way outside and the same way inside', () => {
    expect(drivenDrawAngleRad((2 * Math.PI) / 18, 18, 45, 'external') - drivenDrawAngleRad(0, 18, 45, 'external')).toBeCloseTo((-2 * Math.PI) / 45, 12);
    expect(drivenDrawAngleRad((2 * Math.PI) / 24, 24, 84, 'internal') - drivenDrawAngleRad(0, 24, 84, 'internal')).toBeCloseTo((2 * Math.PI) / 84, 12);
  });
});
