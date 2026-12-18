// Pure arithmetic for dragging a part on the machine itself: one that turns about a pivot, or one that is placed on the mechanism plane
// (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan items P2-1, P2-2).
// No three.js and no React import, so it is unit-tested without a renderer and the poster rung loads none of it.
// The scene supplies the pointer's ray in the mechanism's own frame; this file turns it into an angle about a pivot or a point of the plane.
// It solves no mechanism: the value goes to the station's own state change, exactly as the slider's value does (chapter SSOT X3).
import { createStore } from './store';

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

/**
 * Where a ray meets the plane z = planeZ, with the ray's origin and direction given in the frame the plane is flat in.
 * Null when the ray runs along the plane or the plane lies behind the ray's origin.
 */
export function rayOnPlane(origin: Vec3, direction: Vec3, planeZ: number): Vec2 | null {
  const dz = direction[2];
  if (!(Math.abs(dz) > 1e-9)) return null;
  const t = (planeZ - origin[2]) / dz;
  if (!(t > 0) || !Number.isFinite(t)) return null;
  return [origin[0] + direction[0] * t, origin[1] + direction[1] * t];
}

const wrap360 = (d: number): number => ((d % 360) + 360) % 360;
/** The direction of `point` seen from `pivot`: degrees from +x, counter-clockwise, 0 to 360. Null within `deadRadius` of the pivot, where a direction is too unsteady to steer by. */
export function angleAbout(pivot: Vec2, point: Vec2, deadRadius = 0): number | null {
  const dx = point[0] - pivot[0], dy = point[1] - pivot[1];
  if (!(Math.hypot(dx, dy) > deadRadius)) return null;
  return wrap360((Math.atan2(dy, dx) * 180) / Math.PI);
}

/** A grab remembers how far the part stood from the pointer when it was taken hold of, so the part does not jump to the pointer. */
export interface Grab { readonly offset: number }
export const startGrab = (partDeg: number, pointerDeg: number): Grab => ({ offset: wrap360(partDeg - pointerDeg) });
/** The part's angle (0 to 360) for where the pointer is now. */
export const dragTo = (grab: Grab, pointerDeg: number): number => wrap360(pointerDeg + grab.offset);

/** A slide remembers where the part stood from the pointer when it was taken hold of, so a part that is placed on the plane does not jump to the pointer. */
export interface Slide { readonly dx: number; readonly dy: number }
export const startSlide = (part: Vec2, pointer: Vec2): Slide => ({ dx: part[0] - pointer[0], dy: part[1] - pointer[1] });
/** The part's place for where the pointer is now. */
export const slideTo = (slide: Slide, pointer: Vec2): Vec2 => [pointer[0] + slide.dx, pointer[1] + slide.dy];

/**
 * Whether a hand is on the machine. `dragging` lets the page pause Play the moment a part is taken hold of; `used` turns true at the first drag,
 * so a "drag me" hint can retire for the rest of the page session.
 */
export const plantHand = createStore<{ dragging: boolean; used: boolean }>({ dragging: false, used: false });
