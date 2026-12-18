// Pure helpers for picking parts in a Plant station (chapter SSOT PV6, U6: 44 px targets).
// No three.js import, so they are unit-tested without a renderer and the poster rung loads nothing.

export const MIN_TARGET_PX = 44;

/** Screen pixels per scene unit for a perspective camera, at a given distance from the camera. */
export function pixelsPerUnit(viewportHeightPx: number, fovDegrees: number, distance: number): number {
  if (!(viewportHeightPx > 0) || !(distance > 0)) return 0;
  return viewportHeightPx / (2 * distance * Math.tan((fovDegrees * Math.PI) / 360));
}

/**
 * Thickness, in scene units, of an invisible hit proxy: the part's own thickness, grown so the proxy is at least
 * `minPx` across on screen. Never smaller than the visible part.
 */
export function hitThickness(partUnits: number, pxPerUnit: number, minPx = MIN_TARGET_PX): number {
  if (!(pxPerUnit > 0)) return partUnits;
  return Math.max(partUnits, minPx / pxPerUnit);
}

// ---- naming a part by tapping it (chapter SSOT PV6; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P2-4) ----
/** A point on the stage, in CSS pixels from its top left corner. */
export type Px = readonly [number, number];
/** Where one part can be tapped: line pieces along it, in stage pixels. A piece whose two ends are the same point is a spot. */
export interface PickShape { readonly id: string; readonly pieces: readonly (readonly [Px, Px])[] }

/** Distance in pixels from a point to a line piece (to its nearer end when the foot of the perpendicular falls outside it). */
export function distanceToPiece(p: Px, a: Px, b: Px): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
/**
 * The part under a tap: the one whose pieces come nearest, provided the tap is within `reachPx` of it. The default reach is half of 44 px each side,
 * so every piece is a target at least 44 px across, however thin the part is drawn (chapter SSOT X9). Null when the tap is on nothing.
 * The first listed wins a tie, so a station lists its moving parts before its frame.
 */
export function pickPart(tap: Px, shapes: readonly PickShape[], reachPx = MIN_TARGET_PX / 2): string | null {
  let best: string | null = null, gap = Infinity;
  for (const shape of shapes) for (const [a, b] of shape.pieces) {
    const d = distanceToPiece(tap, a, b);
    if (d <= reachPx && d < gap) { gap = d; best = shape.id; }
  }
  return best;
}
