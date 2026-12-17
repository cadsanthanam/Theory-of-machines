// The floating choice panel of the Plant visit: it can be moved by mouse, touch or the arrow keys, and hidden (a small button then brings it back).
// On a phone, and in the still-image view, the panel sits below the stage as before and these window controls are not shown (CSS, lesson.css).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode, RefObject } from 'react';
import { GripHorizontal, X } from 'lucide-react';
import { clampOffset, keyMove } from './panelDrag';
import type { Offset } from './panelDrag';

interface Props {
  hostRef: RefObject<HTMLElement | null>;
  /** The part of the host the panel must stay on: the stage itself, not the notice and the More disclosure that the host also holds below it. */
  stageSelector: string;
  children: ReactNode;
  onHide: () => void;
}

export function FloatingPanel({ hostRef, stageSelector, children, onHide }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const offset = useRef<Offset>({ x: 0, y: 0 });
  const drag = useRef<{ id: number; sx: number; sy: number; from: Offset } | null>(null);
  const [shift, setShift] = useState<Offset>({ x: 0, y: 0 });

  // Move to `want`, limited to the stage. The layout position is the panel's box without its current shift.
  const place = useCallback((want: Offset) => {
    const host = hostRef.current, panel = panelRef.current, stage = host?.querySelector(stageSelector) ?? null;
    let next = want;
    if (stage && panel && panel.offsetParent !== null) {
      const h = stage.getBoundingClientRect(), p = panel.getBoundingClientRect();
      next = clampOffset(want, { left: p.left - offset.current.x, top: p.top - offset.current.y, width: p.width, height: p.height }, h);
    }
    offset.current = next; setShift(next);
  }, [hostRef, stageSelector]);

  // A smaller stage or a taller panel (another part chosen) must not leave the panel off the stage.
  useEffect(() => {
    const host = hostRef.current, panel = panelRef.current, stage = host?.querySelector(stageSelector);
    if (!stage || !panel || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => place(offset.current));
    observer.observe(stage); observer.observe(panel);
    return () => observer.disconnect();
  }, [hostRef, stageSelector, place]);

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, sx: event.clientX, sy: event.clientY, from: offset.current };
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (d && d.id === event.pointerId) place({ x: d.from.x + event.clientX - d.sx, y: d.from.y + event.clientY - d.sy });
  };
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag.current?.id === event.pointerId) { drag.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }
  };
  const key = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = keyMove(event.key, event.shiftKey, offset.current);
    if (!next) return;
    event.preventDefault(); place(next);
  };

  return <div className="plant-panel" data-testid="plant-panel" ref={panelRef} style={{ '--px': `${shift.x}px`, '--py': `${shift.y}px` } as React.CSSProperties}>
    <div className="plant-panel-bar">
      <button type="button" className="plant-grip" data-testid="plant-grip" aria-label="Move this panel. Drag it, or use the arrow keys; Home puts it back."
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
        <GripHorizontal size={18} aria-hidden="true" /><span aria-hidden="true">Move</span>
      </button>
      <button type="button" className="plant-hide" data-testid="plant-hide" aria-label="Hide this panel" onClick={onHide}><X size={18} aria-hidden="true" /></button>
    </div>
    {children}
  </div>;
}
