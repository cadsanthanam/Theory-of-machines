// Moving the floating choice panel (pure arithmetic, so a unit test can check it without a browser).
// The panel keeps its place in the page layout and is shifted with a translate; the shift is limited so the whole panel stays on the stage.
export interface Offset { readonly x: number; readonly y: number }
export interface Box { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

export const STEP = 20, BIG_STEP = 60; // keyboard move, in CSS px (Shift moves further)

/** Limit a shift so the panel box (its layout position `base`, before any shift) stays inside the host box, with `pad` px to spare. */
export function clampOffset(want: Offset, base: Box, host: Box, pad = 6): Offset {
  const lo = (hostEdge: number, baseEdge: number) => hostEdge + pad - baseEdge;
  const hi = (hostEdge: number, baseEdge: number, size: number) => hostEdge - pad - (baseEdge + size);
  const range = (min: number, max: number, v: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v))); // a panel larger than the stage centres
  return {
    x: range(lo(host.left, base.left), hi(host.left + host.width, base.left, base.width), want.x),
    y: range(lo(host.top, base.top), hi(host.top + host.height, base.top, base.height), want.y),
  };
}

/** Arrow keys move the panel by a step (Shift: a larger one); Home puts it back. Returns null for any other key. */
export function keyMove(key: string, shift: boolean, from: Offset): Offset | null {
  const s = shift ? BIG_STEP : STEP;
  switch (key) {
    case 'ArrowLeft': return { x: from.x - s, y: from.y };
    case 'ArrowRight': return { x: from.x + s, y: from.y };
    case 'ArrowUp': return { x: from.x, y: from.y - s };
    case 'ArrowDown': return { x: from.x, y: from.y + s };
    case 'Home': return { x: 0, y: 0 };
    default: return null;
  }
}
