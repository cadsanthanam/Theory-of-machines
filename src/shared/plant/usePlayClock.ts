import { useEffect, useRef } from 'react';

// The one clock behind every Plant visit Play button. It calls `onStep(seconds)` once per animation frame while `playing`.
// - A frame that arrives late is capped at MAX_STEP_MS, so a long stall (a sleeping tab, a shader compile) never jumps the machine across a dead centre.
//   The cap is 250 ms rather than 100 ms: on a device that draws only 4 to 10 frames a second the machine still turns at its stated speed (choppy, not slow),
//   which is what the learner reads as "running" (a 100 ms cap made a 10 fps device run at a quarter of its speed or less).
// - It holds when the page changes from visible to hidden and goes on when the page is visible again (master SSOT U4). The first frame after the hold only
//   starts the clock, so the hidden time never moves the machine. Only the change counts: some embedded views report `document.hidden` from the start while
//   they are on screen, and Play must run there (owner report 17 December 2026).
export const MAX_STEP_MS = 250;
export function usePlayClock(playing: boolean, onStep: (seconds: number) => void): void {
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; }, [onStep]);
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null, wasHidden = document.hidden, held = false;
    const frame = (now: number) => {
      if (!held) {
        if (last !== null) step.current(Math.min(Math.max(now - last, 0), MAX_STEP_MS) / 1000);
        last = now;
      }
      id = requestAnimationFrame(frame);
    };
    const visibility = () => {
      if (!document.hidden) held = false;
      else if (!wasHidden) { held = true; last = null; }
      wasHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', visibility);
    id = requestAnimationFrame(frame);
    return () => { document.removeEventListener('visibilitychange', visibility); cancelAnimationFrame(id); };
  }, [playing]);
}
