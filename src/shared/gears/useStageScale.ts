// Stage units per screen pixel of a drawing, so that labels and line widths keep their size on every screen.
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export function useStageScale(stageWidth: number): { readonly svg: RefObject<SVGSVGElement | null>; readonly u: number } {
  const svg = useRef<SVGSVGElement>(null), [px, setPx] = useState(700);
  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => { const w = el.getBoundingClientRect().width; if (w > 0) setPx(w); };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return { svg, u: stageWidth / px };
}
