// The camera of a Plant visit station: its fixed home view, and the limited look-around the learner may switch on (owner request, 17 December 2026;
// chapter SSOT PV4). Pure arithmetic, no three.js and no React, so the labels can follow the camera without the 3D code and a unit test checks the limits.
// Units: 1 unit = 100 mm; frame x right, y up, z toward the viewer, floor at y = 0.
export type Vec3 = readonly [number, number, number];
/** A station's fixed camera. `halfTan` is the tangent of half the horizontal field of view; `yaw` turns the machine about the vertical axis (radians). */
export interface Home { readonly eye: Vec3; readonly target: Vec3; readonly halfTan: number; readonly yaw: number }
export interface View { readonly eye: Vec3; readonly target: Vec3 }

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => scale(a, 1 / Math.hypot(...a));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const homeView = (home: Home): View => ({ eye: home.eye, target: home.target });

/** Vertical field of view in degrees for a stage of the given aspect (width / height): the width of the view is fixed, so its height follows the stage. */
export const verticalFovOf = (halfTan: number, aspect: number): number => (2 * Math.atan(halfTan / aspect) * 180) / Math.PI;

/** Where a point of the machine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left), seen from `view`. */
export function projectFrom(home: Home, view: View, point: Vec3, aspect: number): { x: number; y: number } {
  const c = Math.cos(home.yaw), s = Math.sin(home.yaw);
  const world: Vec3 = [point[0] * c + point[2] * s, point[1], -point[0] * s + point[2] * c];
  const forward = unit(sub(view.target, view.eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);
  const v = sub(world, view.eye), depth = dot(v, forward);
  return { x: (dot(v, right) / (depth * home.halfTan) + 1) / 2, y: (1 - dot(v, up) / (depth * (home.halfTan / aspect))) / 2 };
}

// How far the learner may go. Turn: 40 degrees either way. Tilt: 25 degrees above the home height, nothing below eye level (no looking up from under the floor).
// Distance: half to 1.3 times the home distance. Move: the look-at point stays within a box around home, so the machine cannot be lost.
export const LIMITS = { turn: (40 * Math.PI) / 180, tiltUp: (25 * Math.PI) / 180, tiltDown: (4 * Math.PI) / 180, near: 0.5, far: 1.3, move: [4, 3, 3] as Vec3 } as const;

interface Spherical { r: number; azimuth: number; polar: number }
const spherical = (v: View): Spherical => {
  const d = sub(v.eye, v.target), r = Math.hypot(...d);
  return { r, azimuth: Math.atan2(d[0], d[2]), polar: Math.acos(clamp(d[1] / r, -1, 1)) };
};
const fromSpherical = (target: Vec3, s: Spherical): View => ({ target, eye: add(target, [s.r * Math.sin(s.polar) * Math.sin(s.azimuth), s.r * Math.cos(s.polar), s.r * Math.sin(s.polar) * Math.cos(s.azimuth)]) });

/** The limits a view must stay inside, as OrbitControls wants them (polar and azimuth angles, distances). */
export function controlLimits(home: Home) {
  const h = spherical(homeView(home));
  return { minDistance: h.r * LIMITS.near, maxDistance: h.r * LIMITS.far, minPolarAngle: Math.max(0.05, h.polar - LIMITS.tiltUp), maxPolarAngle: h.polar + LIMITS.tiltDown, minAzimuthAngle: h.azimuth - LIMITS.turn, maxAzimuthAngle: h.azimuth + LIMITS.turn };
}

/** The nearest view inside the limits. A view already inside comes back unchanged. */
export function clampView(home: Home, view: View): View {
  const h = spherical(homeView(home)), s = spherical(view), l = controlLimits(home);
  const target: Vec3 = [0, 1, 2].map(i => clamp(view.target[i]!, home.target[i]! - LIMITS.move[i]!, home.target[i]! + LIMITS.move[i]!)) as unknown as Vec3;
  return fromSpherical(target, { r: clamp(s.r, l.minDistance, l.maxDistance), azimuth: clamp(s.azimuth, h.azimuth - LIMITS.turn, h.azimuth + LIMITS.turn), polar: clamp(s.polar, l.minPolarAngle, l.maxPolarAngle) });
}

/** True while the view is the station's home view (so the rendered backdrop, which only fits that camera, may be shown). */
export const isHome = (home: Home, view: View, eps = 1e-3): boolean => [0, 1, 2].every(i => Math.abs(view.eye[i]! - home.eye[i]!) < eps && Math.abs(view.target[i]! - home.target[i]!) < eps);

export type ViewAction = 'turn-left' | 'turn-right' | 'tilt-up' | 'tilt-down' | 'zoom-in' | 'zoom-out' | 'move-left' | 'move-right' | 'move-up' | 'move-down' | 'reset';
const TURN_STEP = (8 * Math.PI) / 180, TILT_STEP = (6 * Math.PI) / 180, ZOOM_STEP = 0.85, MOVE_STEP = 0.7;
/** One keyboard or button step from `view`, kept inside the limits. 'reset' returns the home view. */
export function stepView(home: Home, view: View, action: ViewAction): View {
  if (action === 'reset') return homeView(home);
  const s = spherical(view);
  let target = view.target;
  const forward = unit(sub(view.target, view.eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);
  switch (action) {
    case 'turn-left': s.azimuth -= TURN_STEP; break; // the camera goes left, so the machine turns to the right
    case 'turn-right': s.azimuth += TURN_STEP; break;
    case 'tilt-up': s.polar -= TILT_STEP; break;
    case 'tilt-down': s.polar += TILT_STEP; break;
    case 'zoom-in': s.r *= ZOOM_STEP; break;
    case 'zoom-out': s.r /= ZOOM_STEP; break;
    case 'move-left': target = sub(target, scale(right, MOVE_STEP)); break;
    case 'move-right': target = add(target, scale(right, MOVE_STEP)); break;
    case 'move-up': target = add(target, scale(up, MOVE_STEP)); break;
    case 'move-down': target = sub(target, scale(up, MOVE_STEP)); break;
  }
  return clampView(home, fromSpherical(target, s));
}
