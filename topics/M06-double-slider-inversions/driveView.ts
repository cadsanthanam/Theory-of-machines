// The fixed view of the Plant visit drive line station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/drive-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the other plant
// stations. Units: 1 unit = 100 mm in the scene; x right, y up, z toward the viewer, floor at y = 0. The shafts point at the viewer (along z), as in the 2D Experiment's view.
import { centreMm } from './station';
import type { OffsetMm } from './station';

import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [7.5, 11.2, 36] as Vec3,
  target: [6, 9, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the machine keeps its size on any stage shape. */
  halfTan: 0.5,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the machine about the vertical axis (radians), so the stack of hub, disc and hub reads in depth. */
  yaw: -0.38,
} as const;

/** Vertical field of view in degrees for a stage of the given aspect (width / height). */
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;

/** The station camera as the shared camera arithmetic (src/shared/plant/camera.ts) wants it. */
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
/** Where a point of the machine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). Seen from the home camera, or from `view` while the learner looks around. */
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

/**
 * The drive line, as built in assets/src/drive.py: the input shaft axis A on a back panel, the output shaft axis B beside it by the offset, both pointing at the viewer.
 * Layers (z, back to front): panel, input hub with its tongue, middle disc with a slot on each face, output tongue and hub.
 */
export const DRIVE = {
  a: { x: 0, y: 8.2 } as const,
  /** Scene units per millimetre of the model: a 30 mm offset is 3.6 units (360 mm), 12 times life size. */
  k: 0.12,
  panelZ: -2.2,
  hubR: 3.3, discR: 5.2, tongue: 0.7, slot: 0.8,
  /** Length of each hub's tongue. The disc must reach past a tongue's end for the largest slide (the largest offset, 30 mm, in scene units): discR >= 30 k + tongueLen / 2, checked in tests/geometry.test.ts. */
  tongueLen: 2.8,
  inHubZ: -1.2, discZ: 0, outHubZ: 1.2,
} as const;

/** A model point (mm in the plane of the shafts, input shaft at the origin, y up) to a scene point, at depth z. */
export const toScene = (xMm: number, yMm: number, z = 0): Vec3 => [DRIVE.a.x + xMm * DRIVE.k, DRIVE.a.y + yMm * DRIVE.k, z];
/** The two shaft axes and the disc centre in the scene, for an offset and an input angle. */
export function poseScene(offset: OffsetMm | number, deg: number): { a: Vec3; b: Vec3; c: Vec3 } {
  const c = centreMm(offset, deg);
  return { a: toScene(0, 0), b: toScene(offset, 0), c: toScene(c[0], c[1]) };
}

export type PartId = 'input' | 'disc' | 'output' | 'frame';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (offset: number, deg: number) => Vec3;
  /** Where the label chip stands, in the machine frame. */
  readonly chip: Vec3;
}
// Short names, four chips: the three moving parts and the frame. Chips stand where the floating panel (right 38% of the stage) does not: above and beside the machine.
export const LABELS: readonly PartLabel[] = [
  { id: 'input', text: 'Input hub', anchor: () => toScene(-DRIVE.hubR * 0.8, DRIVE.hubR * 0.3, DRIVE.inHubZ + 0.3), chip: [-6.2, 14.6, 2.6] },
  { id: 'disc', text: 'Middle disc', anchor: (o, d) => { const p = poseScene(o, d); return [p.c[0], p.c[1] + DRIVE.discR * 0.85, 0.3]; }, chip: [0.4, 14.9, 2.6] },
  { id: 'output', text: 'Output hub', anchor: o => toScene(o + DRIVE.hubR * 0.8, -DRIVE.hubR * 0.3, DRIVE.outHubZ + 0.3), chip: [7.2, 14.6, 2.6] },
  { id: 'frame', text: 'Frame (fixed)', anchor: () => [-6.2, 3.0, DRIVE.panelZ + 0.3], chip: [-5.6, 2.2, 2.6] },
];

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 16, 22, -4] as const, far: 120 },
} as const;
