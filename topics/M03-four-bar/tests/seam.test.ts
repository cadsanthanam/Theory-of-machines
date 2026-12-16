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

describe('M03 review findings on unreachable angles and non-finite input', () => {
  it('an unreachable handle angle moves to the real motion limit, where the links line up (grashof set, 70 mm link fixed)', async () => {
    const { nearestReachable, runOf } = await import('../model');
    const x = inputOf(lengthSets[0].mm, 3), run = runOf(x);
    const edge = nearestReachable(run, 0)!;
    expect(edge / DEG).toBeCloseTo(21.78678929826181, 9);
    // The screen keeps whole angles in degrees: the real round trip radians -> degrees -> radians must still land on the limit (review finding on PR 33).
    const back = (edge / DEG) * DEG;
    const q = queryAt(x, back);
    expect(q.status).toBe('event-limited');
    expect(Math.min(q.mu!, Math.PI - q.mu!)).toBeLessThan(1e-9); // coupler and output are collinear: a genuine limit
    expect(nearestReachable(run, 190 * DEG)! / DEG).toBeCloseTo(286.60154959902025, 9); // 190 is in the gap; 286.6 is nearer than 73.4
  });
  it('rejects non-finite coupler coordinates instead of returning a NaN point', async () => {
    const { validateInput } = await import('../model');
    const x = inputOf(lengthSets[0].mm, 2);
    expect(validateInput({ ...x, couplerV: Number.NaN })).not.toBeNull();
    expect(validateInput({ ...x, couplerU: Number.POSITIVE_INFINITY })).not.toBeNull();
    expect(queryAt({ ...x, couplerV: Number.NaN }, 1).status).toBe('invalid-input');
  });
});
