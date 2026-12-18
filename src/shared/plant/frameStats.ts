// Frame-time readout for the Plant visit (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P1-3; master U7 asks for 30 frames a second).
// It turns "is it smooth on this device?" into three numbers anyone can read off the screen: the median frame time, the time the slowest
// 5 percent of frames took, and the view (rung) they were drawn in. Measured on the device, kept on the device: nothing is stored or sent.
// Pure logic and one small store, no three.js import. The 3D stage feeds the log; the page shows the line under More in the preview build.
import { median, rungLabels } from './rungs';
import type { Rung } from './rungs';
import { createStore } from './store';

/** The newest frame intervals kept, so the numbers follow the device as it warms up or is throttled. About five seconds at 60 frames a second. */
export const FRAME_WINDOW = 300;
/** The first frames of a stage include shader compilation and are not counted (the same number as the step-down rule in rungs.ts). */
export const FRAME_WARMUP = 10;
/** Fewer frames than this give no figure: the slowest 5 percent would rest on one or two frames. */
export const FRAME_MINIMUM = 60;

export interface FrameStats {
  /** Frames the figures rest on. */
  readonly count: number;
  /** Median time from one frame to the next, in milliseconds. */
  readonly medianMs: number;
  /** The 95th percentile of the same: one frame in twenty took this long or longer. */
  readonly slowMs: number;
}

/** The p-th percentile by the nearest-rank rule: the smallest value with at least p percent of the values at or below it. NaN for an empty list. */
export function percentile(values: readonly number[], p: number): number {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))]!;
}

/** The figures for a list of frame intervals in milliseconds, or null while there are too few to say anything. */
export function frameStats(intervalsMs: readonly number[]): FrameStats | null {
  if (intervalsMs.length < FRAME_MINIMUM) return null;
  return { count: intervalsMs.length, medianMs: median(intervalsMs), slowMs: percentile(intervalsMs, 95) };
}

/**
 * The log one stage keeps while the machine runs on Play. Only then does the stage draw every frame, so only then is the time between two
 * frames the time the device needed; while it waits for a touch it draws on demand and the gaps say nothing.
 * `resume()` is called when Play starts: the gap since the last frame drawn before it is a pause, not a frame.
 */
export function createFrameLog() {
  let warm = 0, skip = true;
  const kept: number[] = [];
  return {
    resume() { skip = true; },
    add(intervalMs: number) {
      if (skip) { skip = false; return; }
      if (!(intervalMs > 0) || !Number.isFinite(intervalMs)) return;
      if (warm < FRAME_WARMUP) { warm += 1; return; }
      kept.push(intervalMs);
      if (kept.length > FRAME_WINDOW) kept.shift();
    },
    size: () => kept.length,
    stats: () => frameStats(kept),
  };
}
export type FrameLog = ReturnType<typeof createFrameLog>;

/** What the stage last measured, for the line under More. `stats` is null until enough frames have been drawn on Play in this view. */
export const plantFrames = createStore<{ stats: FrameStats | null; rung: Rung | null }>({ stats: null, rung: null });

const one = (ms: number) => ms.toFixed(1);
/** The line under More, in plain words. */
export function frameLine(stats: FrameStats | null, rung: Rung | null): string {
  if (!stats || !rung) return 'Frame time: not measured yet. It is measured while the machine runs on Play.';
  return `Frame time on Play: median ${one(stats.medianMs)} ms (about ${Math.round(1000 / stats.medianMs)} frames a second). `
    + `The slowest 5 percent of frames took ${one(stats.slowMs)} ms or longer. View: ${rungLabels[rung]}. Frames measured: ${stats.count}.`;
}

/** The readout is a review aid of the preview build; a production build does not show it. */
export const showFrameReadout = (): boolean => typeof __TOMM_BUILD_INFO__ !== 'undefined' && __TOMM_BUILD_INFO__.mode === 'preview';
