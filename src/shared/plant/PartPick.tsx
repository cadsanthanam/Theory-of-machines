// Tap a part of the machine to name it (chapter SSOT PV6; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P2-4).
// Three small pieces a station's page and overlay put together:
//  - useStageTap: tells the overlay where on the stage a tap landed. A tap is a press and release on the 3D canvas without movement, so a drag of a part,
//    a look-around drag and a page scroll are never taps. It listens only; it takes no event away from the drag targets or the camera.
//  - usePartTap: the same for a station whose parts are in a list: it matches the tap against each part's reach (a target at least 44 px across) and names the part.
//  - PickRing: a ring drawn over the stage at the named part.
//  - PartSelect: the same choice as a list, for the keyboard and for screen readers (chapter SSOT X9). It sits in More, so the controls on screen stay few (X1).
// The line that names the part is drawn by the shell under the stage (PlantVisit.tsx). No three.js import.
import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { TAP_SLOP_PX, namePart, plantPick } from './pickStore';
import type { PartInfo } from './pickStore';
import { pickPart } from './picking';
import type { Px } from './picking';

/** Calls `onTap` with the tap's place on the stage (pixels from its top left) and the stage's size. `anchor` is any element inside the stage. */
export function useStageTap(anchor: RefObject<HTMLElement | null>, onTap: (at: Px, box: { w: number; h: number }) => void): void {
  const latest = useRef(onTap);
  useEffect(() => { latest.current = onTap; });
  useEffect(() => {
    const stage = anchor.current?.closest<HTMLElement>('[data-testid="plant-stage"]');
    if (!stage) return;
    let down: { id: number; x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => { down = event.isPrimary && event.button === 0 && event.target instanceof HTMLCanvasElement ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null; };
    const far = (event: PointerEvent, start: { x: number; y: number }) => Math.hypot(event.clientX - start.x, event.clientY - start.y) > TAP_SLOP_PX;
    // Once the pointer has gone further than a tap allows, the press is a drag for good, even when it comes back to where it began before the release.
    // The window hears the move wherever the pointer is, also outside the stage and while a part or the camera holds the pointer.
    const onMove = (event: PointerEvent) => { if (down && down.id === event.pointerId && far(event, down)) down = null; };
    const onUp = (event: PointerEvent) => {
      const start = down;
      down = null;
      if (!start || start.id !== event.pointerId || far(event, start)) return;
      const r = stage.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) latest.current([event.clientX - r.left, event.clientY - r.top], { w: r.width, h: r.height });
    };
    const onCancel = () => { down = null; };
    stage.addEventListener('pointerdown', onDown, true); stage.addEventListener('pointerup', onUp, true); stage.addEventListener('pointercancel', onCancel, true);
    window.addEventListener('pointermove', onMove, true);
    return () => {
      stage.removeEventListener('pointerdown', onDown, true); stage.removeEventListener('pointerup', onUp, true); stage.removeEventListener('pointercancel', onCancel, true);
      window.removeEventListener('pointermove', onMove, true);
    };
  }, [anchor]);
}

/** A point on the stage as fractions of its width and height (0, 0 is top left), as a station's `project` gives it. */
export interface Frac { readonly x: number; readonly y: number }
/** Where one part can be tapped on the stage, for the pose and the camera on show: line pieces along it (a piece with both ends the same is a spot). */
export interface TapTarget { readonly id: string; readonly pieces: readonly (readonly [Frac, Frac])[] }
/**
 * Names the part under a tap, and clears the name when the tap is on nothing. `targets` is asked at the moment of the tap, so it sees the pose on show.
 * With `onPick` the station decides what a tap does (station 1 chooses the joint); without it the part is named in the line under the stage.
 * Returns the id of the part named now, when it is one of `parts`.
 */
export function usePartTap(anchor: RefObject<HTMLElement | null>, parts: readonly PartInfo[], targets: () => readonly TapTarget[], onPick?: (id: string | null) => void): string | null {
  const picked = useSyncExternalStore(plantPick.subscribe, () => plantPick.get().part);
  useStageTap(anchor, (at, size) => {
    const id = pickPart(at, targets().map(t => ({ id: t.id, pieces: t.pieces.map(([a, b]) => [[a.x * size.w, a.y * size.h], [b.x * size.w, b.y * size.h]] as const) })));
    if (onPick) onPick(id); else namePart(parts, id);
  });
  return picked && parts.some(p => p.id === picked.id) ? picked.id : null;
}
/** What a label chip needs to be a second way to name its part: the selected look, and a press that names the part or lets go of it. Mouse and touch only; chips stay hidden from assistive technology. */
export const chipPick = (base: string, parts: readonly PartInfo[], picked: string | null, id: string): { className: string; onClick: () => void } =>
  ({ className: picked === id ? `${base} is-selected` : base, onClick: () => namePart(parts, picked === id ? null : id) });

const ring: CSSProperties = {
  position: 'absolute', width: 30, height: 30, transform: 'translate(-50%, -50%)', borderRadius: '50%', border: '3px solid #fff', outline: '2px solid #0f172a',
  boxShadow: '0 0 0 1px #0f172a inset', pointerEvents: 'none',
};
/** A ring over the stage at the named part. `x` and `y` are fractions of the stage's width and height. Display only. */
export function PickRing({ x, y }: { x: number; y: number }) {
  return <div data-testid="plant-pick-ring" aria-hidden="true" style={{ ...ring, left: `${(x * 100).toFixed(2)}%`, top: `${(y * 100).toFixed(2)}%` }} />;
}

/** The parts of the station as a list: the keyboard and screen reader route to the same line a tap gives. */
export function PartSelect({ parts }: { parts: readonly PartInfo[] }) {
  const picked = useSyncExternalStore(plantPick.subscribe, () => plantPick.get().part);
  const id = useId();
  return <div className="my-2">
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={id}>Name a part</label>
      <select id={id} data-testid="plant-part-select" value={picked && parts.some(p => p.id === picked.id) ? picked.id : ''} onChange={event => namePart(parts, event.target.value || null)} className="min-h-11 rounded-md border border-control bg-surface px-2">
        <option value="">None</option>
        {parts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </div>
    <p className="text-sm text-muted">Tap a part of the machine, or pick one here, to see what it does.</p>
  </div>;
}
