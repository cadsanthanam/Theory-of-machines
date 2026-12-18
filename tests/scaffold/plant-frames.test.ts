import { describe, expect, it } from 'vitest';
import { FRAME_MINIMUM, FRAME_WARMUP, FRAME_WINDOW, createFrameLog, frameLine, frameStats, percentile, plantFrames, showFrameReadout } from '../../src/shared/plant/frameStats';

// Frame-time readout (plan item P1-3): the statistic, the log the stage keeps, and the sentence under More.
describe('plant frame-time readout', () => {
  it('percentile uses the nearest-rank rule', () => {
    const oneToTwenty = Array.from({ length: 20 }, (_, i) => i + 1);
    expect(percentile(oneToTwenty, 95)).toBe(19); // 19 of 20 values are at or below 19
    expect(percentile(oneToTwenty, 100)).toBe(20);
    expect(percentile(oneToTwenty, 50)).toBe(10);
    expect(percentile([5], 95)).toBe(5);
    expect(percentile([3, 1, 2], 0)).toBe(1); // unsorted input, lowest value
    expect(Number.isNaN(percentile([], 95))).toBe(true);
  });
  it('gives no figure for too few frames, and the median and the slowest 5 percent otherwise', () => {
    expect(frameStats(Array.from({ length: FRAME_MINIMUM - 1 }, () => 16))).toBeNull();
    // 100 frames: 94 at 16 ms and 6 at 50 ms. The median is 16; the 95th value in order is a 50.
    const stats = frameStats([...Array.from({ length: 94 }, () => 16), ...Array.from({ length: 6 }, () => 50)])!;
    expect(stats).toEqual({ count: 100, medianMs: 16, slowMs: 50 });
    // with only 5 slow frames in 100 the 95th value is still a 16: "the slowest 5 percent took 16 ms or longer" is true, and 50 would overstate it
    expect(frameStats([...Array.from({ length: 95 }, () => 16), ...Array.from({ length: 5 }, () => 50)])!.slowMs).toBe(16);
  });
  it('the log skips the gap before Play, the warm-up frames and bad values, and keeps only the newest window', () => {
    const log = createFrameLog();
    log.add(4000); // the gap since the last frame drawn before Play: a pause, not a frame
    for (let i = 0; i < FRAME_WARMUP; i += 1) log.add(200); // shader compilation
    expect(log.size()).toBe(0);
    log.add(0); log.add(-3); log.add(NaN); log.add(Infinity);
    expect(log.size()).toBe(0);
    for (let i = 0; i < FRAME_MINIMUM; i += 1) log.add(20);
    expect(log.stats()).toEqual({ count: FRAME_MINIMUM, medianMs: 20, slowMs: 20 });
    // Pause, then Play again: the first gap is dropped once more, the warm-up is not repeated
    log.resume(); log.add(9000); log.add(20);
    expect(log.size()).toBe(FRAME_MINIMUM + 1);
    expect(log.stats()!.slowMs).toBe(20);
    // the window: old frames leave as new ones arrive
    for (let i = 0; i < FRAME_WINDOW; i += 1) log.add(10);
    expect(log.stats()).toEqual({ count: FRAME_WINDOW, medianMs: 10, slowMs: 10 });
  });
  it('the sentence says what was measured, in which view, and says so when nothing was', () => {
    expect(frameLine(null, null)).toBe('Frame time: not measured yet. It is measured while the machine runs on Play.');
    expect(frameLine({ count: 300, medianMs: 16.667, slowMs: 21.34 }, 'full'))
      .toBe('Frame time on Play: median 16.7 ms (about 60 frames a second). The slowest 5 percent of frames took 21.3 ms or longer. View: Full 3D. Frames measured: 300.');
    expect(frameLine({ count: 80, medianMs: 100, slowMs: 180 }, 'light')).toContain('about 10 frames a second');
    expect(frameLine({ count: 80, medianMs: 100, slowMs: 180 }, 'light')).toContain('View: Lighter 3D.');
    // no speed of the machine, no force: the line is about the drawing only (PV14)
    expect(frameLine({ count: 80, medianMs: 100, slowMs: 180 }, 'light')).not.toMatch(/rpm|newton|torque|force/i);
  });
  it('starts empty, and is off where no build information says "preview" (unit tests, the plant harness)', () => {
    expect(plantFrames.get()).toEqual({ stats: null, rung: null });
    expect(showFrameReadout()).toBe(false);
  });
});
