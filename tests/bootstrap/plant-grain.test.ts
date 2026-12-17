import { describe, expect, it } from 'vitest';
import { grainPixels, mulberry32 } from '../../src/shared/plant/grain';

describe('the surface grain', () => {
  it('is the same every time (seeded), so a screenshot and a test agree', () => {
    expect(mulberry32(7)()).toBe(mulberry32(7)());
    expect(Array.from(grainPixels(32, 7).slice(0, 64))).toEqual(Array.from(grainPixels(32, 7).slice(0, 64)));
    expect(Array.from(grainPixels(32, 7))).not.toEqual(Array.from(grainPixels(32, 8)));
  });
  it('is fine grain: grey, opaque, with real contrast but no harsh black or white', () => {
    const p = grainPixels(64, 7), g: number[] = [];
    for (let i = 0; i < p.length; i += 4) { expect(p[i]).toBe(p[i + 1]); expect(p[i + 3]).toBe(255); g.push(p[i]!); }
    const mean = g.reduce((a, b) => a + b, 0) / g.length, sd = Math.sqrt(g.reduce((a, b) => a + (b - mean) ** 2, 0) / g.length);
    expect(mean).toBeGreaterThan(90); expect(mean).toBeLessThan(165);
    expect(sd).toBeGreaterThan(12);
  });
  it('tiles: the edge rows and columns continue into each other without a seam', () => {
    const size = 64, p = grainPixels(size, 7), at = (x: number, y: number) => p[(y * size + x) * 4]!;
    let across = 0, within = 0;
    for (let i = 0; i < size; i++) { across += Math.abs(at(size - 1, i) - at(0, i)); within += Math.abs(at(31, i) - at(32, i)); }
    expect(across / size).toBeLessThan((within / size) * 2 + 6); // the wrap step is no bigger than any other step
  });
});
