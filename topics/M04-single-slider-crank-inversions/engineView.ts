// The fixed view of the Plant visit engine station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/engine-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the fixture bay and
// the shaper room (their cameras differ), so the three stations read as one building. Units: 1 unit = 100 mm in the scene; frame x right, y up, z toward the viewer, floor at y = 0.
// The engine is a cutaway teaching model drawn larger than life: the model's millimetres are scaled by ENGINE.k into scene units.
import { queryAt } from './model';
import type { Pose } from './model';
import { MM, DEG, inputOf } from './station';
import type { CrankMm } from './station';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [5, 10.5, 36] as Vec3,
  target: [3.4, 8.4, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the engine keeps its size on any stage shape. */
  halfTan: 0.45,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the engine about the vertical axis (radians), so its right-hand side faces the viewer a little. */
  yaw: -0.1,
} as const;

/** Vertical field of view in degrees for a stage of the given aspect (width / height). */
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
const forward = unit(sub(VIEW.target, VIEW.eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);

/** Where a point of the engine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). */
export function project(point: Vec3, aspect: number): { x: number; y: number } {
  const c = Math.cos(VIEW.yaw), s = Math.sin(VIEW.yaw);
  const world: Vec3 = [point[0] * c + point[2] * s, point[1], -point[0] * s + point[2] * c];
  const v = sub(world, VIEW.eye), depth = dot(v, forward);
  return { x: (dot(v, right) / (depth * VIEW.halfTan) + 1) / 2, y: (1 - dot(v, up) / (depth * (VIEW.halfTan / aspect))) / 2 };
}

/**
 * The engine, as built in assets/src/engine.py: the crank pivot O at (-4.2, 10.0) on the back wall of the open crankcase, the cylinder to the right on the
 * same height, its head face 10.45 units from O. Layers (z): the flywheel and crank arm behind, the rod in the middle plane z = 0 with the piston, the crank pin
 * and its handle in front.
 */
export const ENGINE = {
  o: { x: -4.2, y: 10.0 } as const,
  /** Scene units per millimetre of the model: a 40 mm crank is 1.92 units (192 mm), 2.4 times life size. */
  k: 0.048,
  deck: 6.45,
  bore: 1.1, wall: 1.55, headFace: 10.45,
  armZ: -0.3, rodZ: 0, thick: 0.3,
  /** Radius of the flywheel and the width of the crank arm. */
  flywheel: 3.0, arm: 0.9,
  /** The piston: pin at its pin boss, crown this far ahead of the pin, skirt this far behind. */
  crown: 1.1, skirt: 1.0, pistonR: 1.05,
} as const;

/** A model point (mm from the crank pivot, y up) to a scene point in the engine frame, at depth z. */
export const toScene = (xMm: number, yMm: number, z = 0): Vec3 => [ENGINE.o.x + xMm * ENGINE.k, ENGINE.o.y + yMm * ENGINE.k, z];

/** The pose of the chain for a crank length and angle, in model millimetres. Straight from the topic model. */
export function poseMm(crank: CrankMm | number, deg: number): { a: readonly [number, number]; b: readonly [number, number]; x: number } {
  const q = queryAt(inputOf(crank), deg * DEG) as Pose;
  return { a: [q.A![0] * MM, q.A![1] * MM], b: [q.B![0] * MM, q.B![1] * MM], x: q.x! * MM };
}

export type PartId = 'crank' | 'rod' | 'piston' | 'cylinder' | 'frame';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (pose: ReturnType<typeof poseMm>) => Vec3;
  /** Where the label chip stands, in the engine frame. */
  readonly chip: Vec3;
}
const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
// Chips stand where the floating panel (right 38% of the stage) does not: above the engine and below the deck.
export const LABELS: readonly PartLabel[] = [
  { id: 'crank', text: 'Crank OA · the handle', chip: [-9.2, 15.1, 2.6], anchor: p => { const m = mid([0, 0], p.a); return toScene(m[0], m[1], ENGINE.armZ + ENGINE.thick / 2); } },
  { id: 'rod', text: 'Connecting rod AB', chip: [-2.6, 15.1, 2.6], anchor: p => { const m = mid(p.a, p.b); return toScene(m[0], m[1], ENGINE.rodZ + ENGINE.thick / 2); } },
  { id: 'piston', text: 'Piston: the slider B', chip: [4.0, 15.1, 2.6], anchor: p => toScene(p.b[0] + 14, p.b[1], 0.1) },
  { id: 'cylinder', text: 'Cylinder: the fixed guide', chip: [1.8, 4.0, 2.6], anchor: () => [ENGINE.o.x + 7.2, ENGINE.o.y - ENGINE.wall, 0] },
  { id: 'frame', text: 'Frame (fixed): counts as one link', chip: [-6.4, 4.0, 2.6], anchor: () => [ENGINE.o.x - 2.2, ENGINE.o.y - 3.0, -0.6] },
];

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 14, 22, -6] as const, far: 120 },
} as const;
