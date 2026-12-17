// The fixed view of the Plant visit fixture bay: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/fixture-bay-plate.jpg) was rendered with exactly this camera (assets/src/bay.py). Units: 1 unit = 100 mm; frame x right,
// y up, z toward the viewer, floor at y = 0. The mechanism's drawing units (mechanisms.ts) are scaled by FIXTURE.scale into these.
import { poseOf } from './mechanisms';
import type { Pose } from './mechanisms';
import type { RigId } from './station';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [7, 12.9, 36] as Vec3,
  target: [5.4, 10.8, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the table keeps its size on any stage shape. */
  halfTan: 0.42,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the table about the vertical axis (radians), so its right-hand side faces the viewer a little. */
  yaw: -0.2,
} as const;

/** Vertical field of view in degrees for a stage of the given aspect (width / height). */
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec3): Vec3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
const forward = unit(sub(VIEW.target, VIEW.eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);

/** Where a point of the table frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). */
export function project(point: Vec3, aspect: number): { x: number; y: number } {
  const c = Math.cos(VIEW.yaw), s = Math.sin(VIEW.yaw);
  const world: Vec3 = [point[0] * c + point[2] * s, point[1], -point[0] * s + point[2] * c];
  const v = sub(world, VIEW.eye), depth = dot(v, forward);
  return { x: (dot(v, right) / (depth * VIEW.halfTan) + 1) / 2, y: (1 - dot(v, up) / (depth * (VIEW.halfTan / aspect))) / 2 };
}

/**
 * The fixture, as built in assets/src/table.py: the fixed pins A and D (E in the five-bar) sit on two pedestals on the upright plate at height
 * `pivotY`, 600 mm apart. The bars ride in four layers in front of the pedestals, one layer per bar, so every pin passes through its bars.
 */
export const FIXTURE = {
  scale: 1.5,                                  // scene units per drawing unit (the frame pins are 4 drawing units apart: 600 mm)
  pivot: { x: 0, y: 9.5 } as const,            // pin A
  tableTop: 7.6, plateFront: -0.4, pedestalTop: 0.28,
  layerZ: [0.5, 0.9, 1.3, 1.7] as const,       // centre of each bar layer
  thick: 0.3,
} as const;

/** A mechanism point (drawing units, y up) to a scene point in the table frame, at depth z. */
export const toScene = (p: { x: number; y: number }, z = 0): Vec3 => [FIXTURE.pivot.x + p.x * FIXTURE.scale, FIXTURE.pivot.y + p.y * FIXTURE.scale, z];

export type BarId = 'AB' | 'BC' | 'CD' | 'DE' | 'BD';
export type BarRole = 'input' | 'coupler' | 'output' | 'brace';
export interface BarDef { readonly id: BarId; readonly from: string; readonly to: string; readonly layer: number; readonly role: BarRole; readonly name: string }
/** Which bars each rig has, in which layer, and what the label says. The pose's `bars` and `brace` follow the same order (mechanisms.ts). */
export const BARS: Readonly<Record<RigId, readonly BarDef[]>> = {
  fourbar: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Input bar AB · Hand 1' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Coupler BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Output bar CD' },
  ],
  braced: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Input bar AB' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Coupler BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Output bar CD' },
    { id: 'BD', from: 'B', to: 'D', layer: 3, role: 'brace', name: 'Brace BD' },
  ],
  fivebar: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Input bar AB · Hand 1' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Link BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Link CD' },
    { id: 'DE', from: 'D', to: 'E', layer: 3, role: 'input', name: 'Hand 2 · bar DE' },
  ],
};
/** The pins that carry a hand knob: the free end of each input bar (the joint a hand turns its bar by). */
export const HAND_PINS: Readonly<Record<RigId, readonly string[]>> = { fourbar: ['B'], braced: [], fivebar: ['B', 'D'] };
/** Joints fixed to the plate. */
export const FIXED_PINS: Readonly<Record<RigId, readonly string[]>> = { fourbar: ['A', 'D'], braced: ['A', 'D'], fivebar: ['A', 'E'] };

/** Layers whose bars meet at a pin, lowest first. */
export function pinLayers(rig: RigId, pin: string): number[] {
  return BARS[rig].filter(b => b.from === pin || b.to === pin).map(b => b.layer).sort((a, b) => a - b);
}
/** Scene z of the front face of the topmost bar at a pin, where its head sits. */
export function pinTopZ(rig: RigId, pin: string): number {
  const layers = pinLayers(rig, pin);
  return FIXTURE.layerZ[layers[layers.length - 1] ?? 0]! + FIXTURE.thick / 2;
}

export interface BarLabel {
  readonly id: BarId | 'frame';
  readonly text: string;
  /** Where the leader line ends, on the bar (its middle, for the pose on show) or on the frame. */
  readonly anchor: (pose: Pose) => Vec3;
  /** Where the label chip stands, in the table frame. */
  readonly chip: Vec3;
}
const mid = (pose: Pose, a: string, b: string, z: number): Vec3 => {
  const p = pose.joints[a]!, q = pose.joints[b]!;
  return toScene({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, z);
};
// Chips stand where the floating choice panel (right 36% of the stage) does not: a column left of the rig, a row above it, and one under pin E.
const CHIPS: Readonly<Record<BarId, Vec3>> = { AB: [-6.2, 12.6, 2.6], BC: [1.2, 16.5, 2.6], BD: [-3.4, 16.5, 2.6], CD: [6.2, 16.5, 2.6], DE: [7, 8.5, 2.6] };
export function labelsFor(rig: RigId): readonly BarLabel[] {
  const bars = BARS[rig].map<BarLabel>(b => ({
    id: b.id, text: b.name, chip: CHIPS[b.id],
    anchor: pose => mid(pose, b.from, b.to, FIXTURE.layerZ[b.layer]! + FIXTURE.thick / 2),
  }));
  return [...bars, { id: 'frame', text: 'Frame (fixed): counts as one link', anchor: () => [-3.2, FIXTURE.tableTop, 2.4], chip: [-3.4, 5.4, 2.6] }];
}

/** The pose of a rig for the hand angles on show. The poses are the topic model's; this only scales them into the scene. */
export function sceneJoints(rig: RigId, values: readonly number[]): Readonly<Record<string, Vec3>> | null {
  const pose = poseOf(rig, values);
  if (!pose) return null;
  const out: Record<string, Vec3> = {};
  for (const [id, p] of Object.entries(pose.joints)) out[id] = toScene(p);
  return out;
}

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/bay.py, the same sun as the shaper room), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 14, 22, -6] as const, far: 120 },
} as const;
