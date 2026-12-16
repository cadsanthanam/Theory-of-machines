import { describe, expect, it } from 'vitest';
import { MIN_TARGET_PX, hitThickness, pixelsPerUnit } from '../../src/shared/plant/picking';

describe('picking helpers', () => {
  it('pixelsPerUnit follows the pinhole formula', () => {
    // 35 degree fov at distance 10: the view height covers 2 * 10 * tan(17.5 degrees) units.
    const units = 2 * 10 * Math.tan((17.5 * Math.PI) / 180);
    expect(pixelsPerUnit(400, 35, 10)).toBeCloseTo(400 / units, 9);
  });
  it('pixelsPerUnit is 0 for an empty viewport or a camera at the part', () => {
    expect(pixelsPerUnit(0, 35, 10)).toBe(0);
    expect(pixelsPerUnit(400, 35, 0)).toBe(0);
  });
  it('a thin part gets a proxy at least 44 px across', () => {
    const scale = 40; // px per unit
    const t = hitThickness(0.2, scale);
    expect(t * scale).toBeGreaterThanOrEqual(MIN_TARGET_PX - 1e-9);
  });
  it('a part that is already large keeps its own size', () => {
    expect(hitThickness(3, 40)).toBe(3);
  });
  it('without a measured scale the proxy is the part itself', () => {
    expect(hitThickness(0.2, 0)).toBe(0.2);
  });
});
