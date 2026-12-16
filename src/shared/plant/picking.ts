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
