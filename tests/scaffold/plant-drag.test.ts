import { describe, expect, it } from 'vitest';
import { angleAbout, dragTo, plantHand, rayOnPlane, slideTo, startGrab, startSlide } from '../../src/shared/plant/drag';

describe('dragging a turning part on the machine: the arithmetic (plan item P2-1)', () => {
  it('finds where a ray meets the mechanism plane', () => {
    // Straight down the z axis from z = 10 onto the plane z = 2: the point under the origin.
    expect(rayOnPlane([3, 4, 10], [0, 0, -1], 2)).toEqual([3, 4]);
    // A slanted ray: from (0, 0, 10) along (1, 2, -2) reaches z = 0 after t = 5, at (5, 10).
    const p = rayOnPlane([0, 0, 10], [1, 2, -2], 0)!;
    expect(p[0]).toBeCloseTo(5, 12); expect(p[1]).toBeCloseTo(10, 12);
    // The direction need not be a unit vector.
    const q = rayOnPlane([0, 0, 10], [10, 20, -20], 0)!;
    expect(q[0]).toBeCloseTo(5, 12); expect(q[1]).toBeCloseTo(10, 12);
  });
  it('gives no point for a ray along the plane or pointing away from it', () => {
    expect(rayOnPlane([0, 0, 10], [1, 0, 0], 0)).toBeNull();
    expect(rayOnPlane([0, 0, 10], [0, 0, 1], 0)).toBeNull();
    expect(rayOnPlane([0, 0, 0], [0, 0, -1], 0)).toBeNull(); // the origin is on the plane: nothing ahead of it
  });
  it('reads the angle of a point about a pivot, counter-clockwise from +x, 0 to 360', () => {
    const pivot = [-4.2, 10] as const;
    expect(angleAbout(pivot, [-2.2, 10])).toBeCloseTo(0, 12);
    expect(angleAbout(pivot, [-4.2, 12])).toBeCloseTo(90, 12);
    expect(angleAbout(pivot, [-6.2, 10])).toBeCloseTo(180, 12);
    expect(angleAbout(pivot, [-4.2, 8])).toBeCloseTo(270, 12);
    expect(angleAbout(pivot, [-3.2, 9])).toBeCloseTo(315, 12);
  });
  it('gives no angle inside the dead radius, where a small hand movement would swing the part wildly', () => {
    expect(angleAbout([0, 0], [0.1, 0], 0.2)).toBeNull();
    expect(angleAbout([0, 0], [0, 0])).toBeNull();
    expect(angleAbout([0, 0], [0.3, 0], 0.2)).toBe(0);
  });
  it('a grab keeps the part where it is and then follows the hand by the same amount, across the 0/360 seam', () => {
    // The part stands at 60 degrees; the pointer takes hold a little off, at 52 degrees: nothing jumps.
    const grab = startGrab(60, 52);
    expect(dragTo(grab, 52)).toBeCloseTo(60, 12);
    // The hand moves 30 degrees on: so does the part.
    expect(dragTo(grab, 82)).toBeCloseTo(90, 12);
    // Back across zero.
    expect(dragTo(grab, 350)).toBeCloseTo(358, 12);
    expect(dragTo(startGrab(355, 358), 4)).toBeCloseTo(1, 12);
  });
  it('the hand store starts with no hand on the machine', () => {
    expect(plantHand.get()).toEqual({ dragging: false, used: false });
  });
});

describe('dragging a part that is placed on the plane: the arithmetic (plan item P2-2)', () => {
  it('keeps the part where it stood under the pointer, so it does not jump to the pointer', () => {
    const slide = startSlide([3, -2], [3.4, -1.5]);
    expect(slideTo(slide, [3.4, -1.5])).toEqual([3, -2]);
    const moved = slideTo(slide, [5.4, 0.5]);
    expect(moved[0]).toBeCloseTo(5, 12);
    expect(moved[1]).toBeCloseTo(0, 12);
  });
});
