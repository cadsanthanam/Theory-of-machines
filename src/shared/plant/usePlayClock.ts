import { useEffect, useRef } from 'react';

// The one clock behind every Plant visit Play button. It calls `onStep(seconds)` once per animation frame while `playing`.
// - A frame that arrives late is capped at MAX_STEP_MS, so a long stall (a sleeping tab, a shader compile) never jumps the machine across a dead centre.
//   The cap is 250 ms rather than 100 ms: on a device that draws only 4 to 10 frames a second the machine still turns at its stated speed (choppy, not slow),
//   which is what the learner reads as "running" (a 100 ms cap made a 10 fps device run at a quarter of its speed or less).
// - It never stops itself because the page reports `document.hidden`: the browser stops animation frames in a hidden tab anyway, and some embedded
//   views report hidden while they are on screen, which stopped Play at once.
export const MAX_STEP_MS = 250;
export function usePlayClock(playing: boolean, onStep: (seconds: number) => void): void {
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; }, [onStep]);
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (last !== null) step.current(Math.min(Math.max(now - last, 0), MAX_STEP_MS) / 1000);
      last = now;
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing]);
}
