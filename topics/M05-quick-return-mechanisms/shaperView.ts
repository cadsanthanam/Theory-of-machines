// The fixed view of the Plant visit shaper: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (a rendered room, assets/machine-shop-plate.jpg) was rendered with exactly this camera (assets/src/room.py), so the floor, walls and
// the live machine agree in perspective. Units: 1 unit = 100 mm; machine frame x right, y up, z toward the viewer, floor at y = 0.
import { cslPose, cslRun } from './model';
import type { CslRun } from './model';
import type { CaseValues } from './plantStore';
import type { PartId } from './parts';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [4.8, 9.5, 36] as Vec3,
  target: [4.2, 4.8, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the machine keeps its size on any stage shape. */
  halfTan: 0.3401,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the machine about the vertical axis (radians), so its right-hand side faces the viewer a little. */
  yaw: -0.35,
} as const;

/** Vertical field of view in degrees for a stage of the given aspect (width / height). */
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
const forward = unit(sub(VIEW.target, VIEW.eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);

/** Where a point of the machine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). */
export function project(point: Vec3, aspect: number): { x: number; y: number } {
  const c = Math.cos(VIEW.yaw), s = Math.sin(VIEW.yaw);
  const world: Vec3 = [point[0] * c + point[2] * s, point[1], -point[0] * s + point[2] * c];
  const v = sub(world, VIEW.eye), depth = dot(v, forward);
  return { x: (dot(v, right) / (depth * VIEW.halfTan) + 1) / 2, y: (1 - dot(v, up) / (depth * (VIEW.halfTan / aspect))) / 2 };
}

/** Height of the ram line above the floor. The mechanism is placed so the ram stays here for every lever length (display placement only). */
export const RAM_LINE = 4.6;
/** The lever pivot O sits below the ram line by the lever length (model: the ram runs at y = L above O). */
export const pivotHeight = (leverMm: number): number => RAM_LINE - leverMm / 100;

/** The casting's window (assets/src/casting.py): x -1.95 to 2.0, y 1.9 to 7.4, its interior wall at z -0.6, the guard glass at z 1.07. */
export const WINDOW = { cx: 0.02, cy: 4.65, width: 3.75, height: 5.3, wall: -0.6, glass: 1.07, left: -1.95, right: 2, bottom: 1.9, top: 7.4 } as const;

/** Metres of the model to scene units (1 unit = 100 mm). */
export const K = 10;
/** The model's parameters for a case (lengths in metres). */
export const modelParams = (c: CaseValues) => ({ d: c.d / 1000, r: c.r / 1000, L: c.L / 1000, rodLength: c.rod / 1000, omega: Math.PI });
let lastRun: { key: string; run: CslRun } | undefined;
/** The model run for a case, kept for the next call: the labels ask for it on every frame of the animation. */
export function runFor(c: CaseValues): CslRun {
  const key = `${c.r}|${c.L}|${c.d}|${c.rod}`;
  if (lastRun?.key !== key) lastRun = { key, run: cslRun(modelParams(c)) };
  return lastRun.run;
}
/** The ram's centre x at a driver angle, in scene units: the model's rod end R (the ram frame's origin), plus the half of the ram that carries the tool. */
const ramX = (c: CaseValues, theta: number) => cslPose(runFor(c), theta).R.x * K + 0.6;

export interface ShaperLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the case and the driver angle on show (the ram moves, so its label follows it). */
  readonly anchor: (c: CaseValues, theta: number) => Vec3;
  /** Where the label chip stands, in the machine frame. */
  readonly chip: Vec3;
}
const wheelCentre = (c: CaseValues) => pivotHeight(c.L) + c.d / 100;
export const shaperLabels: readonly ShaperLabel[] = [
  { id: 'cover', text: 'Guard', anchor: () => [-1.95, 7.35, 1.2], chip: [-9.6, 10.2, 1] },
  { id: 'crank', text: 'Crank (bull gear)', anchor: c => [-0.8, wheelCentre(c) + 0.8, 0], chip: [-9.6, 7.6, 1] },
  { id: 'lever', text: 'Slotted lever', anchor: c => [0.05, pivotHeight(c.L) + 0.75, 0.1], chip: [-9.6, 4.9, 1] },
  { id: 'rod', text: 'Connecting rod', anchor: () => [1.3, RAM_LINE, 0.3], chip: [5.2, 9.2, 1] },
  { id: 'ram', text: 'Ram', anchor: (c, theta) => [ramX(c, theta), RAM_LINE + 0.1, 0.5], chip: [10.8, 9.6, 1] },
  { id: 'frame', text: 'Frame', anchor: () => [5.8, 0.5, 3.3], chip: [10.8, 0.4, 3.5] },
];

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/room.py), and the yaw of the light map rendered from the same room. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 14, 14, -10] as const, far: 120 },
} as const;
