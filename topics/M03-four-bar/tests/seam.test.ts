// The rocking length set with the 80 mm link fixed has a reachable interval that crosses the 0/360 seam
// (scanned at 1 deg: valid from 0 and again up to 360, with an unreachable gap between). Playback must wrap
// modulo 360 and let the model decide the real motion limits (review finding on PR 27).
import { describe, expect, it } from 'vitest';
import { inputOf, lengthSets } from '../TryFourBar';
import { queryAt } from '../model';

const DEG = Math.PI / 180;
const reachable = (g: number, d: number) => ['valid', 'event-limited'].includes(queryAt(inputOf(lengthSets[1].mm, g), d * DEG).status);

describe('M03 seam-crossing intervals', () => {
  it('rocking set, 80 mm link fixed: both sides of the seam are reachable, the middle is not', () => {
    expect(reachable(3, 0.5)).toBe(true);
    expect(reachable(3, 359.5)).toBe(true);
    expect(reachable(3, 180)).toBe(false);
  });
  it('rocking set, 60 mm link fixed: the interval does not cross the seam', () => {
    expect(reachable(2, 0.5)).toBe(false);
    expect(reachable(2, 180)).toBe(true);
  });
});
