import { describe, it, expect } from 'vitest';
import { lowerRung, median, shouldStepDown, startingRung, webgl2Available } from '../../src/shared/plant/rungs';

describe('Plant visit fallback ladder', () => {
  it('starts at full only when WebGL 2 exists and steps down one rung at a time to the poster', () => {
    expect(startingRung(true)).toBe('full');
    expect(startingRung(false)).toBe('poster');
    expect([lowerRung('full'), lowerRung('light'), lowerRung('poster')]).toEqual(['light', 'poster', 'poster']);
  });
  it('probes WebGL 2 without throwing and releases the probe context', () => {
    let lost = 0;
    const gl = { getExtension: () => ({ loseContext: () => { lost++; } }) };
    expect(webgl2Available({ createElement: () => ({ getContext: () => gl }) } as unknown as Document)).toBe(true);
    expect(lost).toBe(1);
    expect(webgl2Available({ createElement: () => ({ getContext: () => null }) } as unknown as Document)).toBe(false);
    expect(webgl2Available({ createElement: () => { throw new Error('blocked'); } } as unknown as Document)).toBe(false);
  });
  it('steps down only on a settled median above the 30 fps interval', () => {
    const warm = Array(10).fill(200);
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(shouldStepDown([...warm, ...Array(60).fill(40)])).toBe(true);
    expect(shouldStepDown([...warm, ...Array(60).fill(16)])).toBe(false);
    expect(shouldStepDown([...warm, ...Array(59).fill(40)])).toBe(false);
    expect(shouldStepDown([...Array(10).fill(500), ...Array(60).fill(30)])).toBe(false);
  });
});
