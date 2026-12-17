// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_STEP_MS, usePlayClock } from '../../src/shared/plant/usePlayClock';

// The Plant visit Play clock (owner report 17 December 2026: the engine did not run). A fake animation-frame queue drives it frame by frame.
let queue: Array<(now: number) => void> = [];
const frame = (now: number) => { const run = queue; queue = []; act(() => run.forEach(f => f(now))); };
beforeEach(() => {
  queue = [];
  vi.stubGlobal('requestAnimationFrame', (f: (now: number) => void) => queue.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => { queue = []; });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('usePlayClock', () => {
  it('steps in real time on a device that draws only five frames a second (a 100 ms cap ran it at half speed)', () => {
    const steps: number[] = [];
    renderHook(() => usePlayClock(true, s => steps.push(s)));
    for (const t of [1000, 1200, 1400, 1600]) frame(t);
    expect(steps).toEqual([0.2, 0.2, 0.2]); // the first frame only starts the clock
  });
  it('caps one long stall so the machine cannot jump across a dead centre', () => {
    const steps: number[] = [];
    renderHook(() => usePlayClock(true, s => steps.push(s)));
    frame(0); frame(5000);
    expect(steps).toEqual([MAX_STEP_MS / 1000]);
  });
  it('keeps running when the page reports itself hidden (some embedded views do while on screen)', () => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    const steps: number[] = [];
    renderHook(() => usePlayClock(true, s => steps.push(s)));
    frame(0); frame(16);
    document.dispatchEvent(new Event('visibilitychange'));
    frame(32);
    expect(steps.length).toBe(2);
    delete (document as unknown as { hidden?: boolean }).hidden;
  });
  it('does nothing while paused and stops when paused', () => {
    const steps: number[] = [];
    const { rerender } = renderHook(({ playing }) => usePlayClock(playing, s => steps.push(s)), { initialProps: { playing: false } });
    frame(0); frame(16);
    expect(steps).toEqual([]);
    rerender({ playing: true }); frame(100); frame(116);
    expect(steps.length).toBe(1);
    rerender({ playing: false }); frame(132); frame(148);
    expect(steps.length).toBe(1);
  });
});
