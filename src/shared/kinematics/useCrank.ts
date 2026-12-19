// Chapter 2 shared hooks for a crank lab (chapter SSOT KV3, KV4, KV5): the crank angle with drag, keys and Play at a slowed rate, and
// the 600 ms "collect the arrows" translation. React state only; no drawing and no science here.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { COLLECT_MS, collectProgress } from './arrows';

export const DEG = Math.PI / 180;
export const wrapDeg = (d: number): number => ((d % 360) + 360) % 360;
export const reducedMotion = (): boolean => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface CrankOptions {
  /** Crank angle at entry, in degrees. */
  readonly startDeg: number;
  /** Screen rate of Play, in degrees per second of screen time (the declared speed slowed for viewing, KV5). */
  readonly playDegPerS: number;
  /** Width of the stage in its own units, so the size observer can give pixels per unit. */
  readonly stageW: number;
  /** The crank shaft in stage units (y down); the stage origin when omitted. A drag turns the crank about this point. */
  readonly pivot?: readonly [number, number];
}

export function useCrank({ startDeg, playDegPerS, stageW, pivot = [0, 0] }: CrankOptions) {
  const [deg, setDegState] = useState(startDeg), [playing, setPlaying] = useState(false), [touched, setTouched] = useState(false), [px, setPx] = useState(1);
  const svg = useRef<SVGSVGElement | null>(null), degRef = useRef(startDeg), dragging = useRef(false);
  degRef.current = deg;

  const setAngle = useCallback((d: number) => { const w = wrapDeg(d); degRef.current = w; setDegState(w); }, []);
  const move = useCallback((d: number) => { setTouched(true); setPlaying(false); setAngle(Math.round(d)); }, [setAngle]);
  const reset = useCallback(() => { setPlaying(false); setAngle(startDeg); setTouched(false); }, [setAngle, startDeg]);
  const toggle = useCallback(() => { setTouched(true); setPlaying((p) => !p); }, []);

  // the size observer: screen pixels per stage unit (labels and heads keep their pixel size)
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { const r = e?.contentRect; if (r && r.width > 0) setPx(r.width / stageW); });
    ro.observe(node);
    return () => ro.disconnect();
  }, [stageW]);

  // Play: the declared speed, slowed for viewing (KV5); stops when the page is hidden
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (t: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) setAngle(degRef.current + (playDegPerS * Math.min(t - last, 100)) / 1000);
      last = t; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing, playDegPerS, setAngle]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, []);

  // dragging the crank pin: the angle of the pointer about the crank shaft (the stage origin unless a pivot is given; y flipped back to y up)
  const angleOf = (e: ReactPointerEvent<SVGElement>): number | null => {
    const node = svg.current, m = node?.getScreenCTM();
    if (!node || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return Math.atan2(-(p.y - pivot[1]), p.x - pivot[0]) / DEG;
  };
  const handle = {
    onPointerDown: (e: ReactPointerEvent<SVGElement>) => { dragging.current = true; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); setTouched(true); setPlaying(false); },
    onPointerMove: (e: ReactPointerEvent<SVGElement>) => { if (!dragging.current) return; const a = angleOf(e); if (a !== null) move(a); },
    onPointerUp: (e: ReactPointerEvent<SVGElement>) => { dragging.current = false; (e.currentTarget as Element).releasePointerCapture?.(e.pointerId); },
    onPointerCancel: (e: ReactPointerEvent<SVGElement>) => { dragging.current = false; (e.currentTarget as Element).releasePointerCapture?.(e.pointerId); }
  };
  const keys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); move(deg + 5); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); move(deg - 5); }
  };
  return { deg, playing, touched, px, svg, move, reset, toggle, handle, keys, setPlaying };
}

/** The 600 ms translation of "collect the arrows" (KV4); under reduced motion it is a cut. */
export function useCollect() {
  const [pressedAt, setPressedAt] = useState<number | null>(null), [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (pressedAt === null) return;
    if (reducedMotion()) { setElapsed(COLLECT_MS); return; }
    let id = 0;
    const frame = (t: number) => { const e = t - pressedAt; setElapsed(e); if (e < COLLECT_MS) id = requestAnimationFrame(frame); };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [pressedAt]);
  const press = () => { setElapsed(0); setPressedAt(typeof performance !== 'undefined' ? performance.now() : 0); };
  const clear = () => { setPressedAt(null); setElapsed(0); };
  return { collected: pressedAt !== null, progress: pressedAt === null ? 0 : collectProgress(elapsed, reducedMotion()), press, clear };
}
