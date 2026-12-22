// The fixed view of the Plant visit drive line station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/drive-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the other plant
// stations. Units: 1 unit = 100 mm in the scene; x right, y up, z toward the viewer, floor at y = 0. The shafts point at the viewer (along z), as in the 2D Experiment's view.
import { centreMm } from './station';
import type { OffsetMm } from './station';

import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';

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

/**
 * The grip on the input side (plan item P2-2): a turning bar through the input hub, square to its tongue, with a yellow knob at each end.
 * The middle disc only ever slides along the input tongue, so the ends of a bar square to it stand clear of the disc at every offset and angle.
 * Two knobs, because at the 30 mm offset the output hub hides one of them for part of the turn; the other is then in view (tests/grip.test.ts checks both).
 */
export const GRIP = { r: 6.25, z: 0.2, radius: 0.48, barWidth: 0.55, barDepth: 0.3, dead: 1 } as const;
export type GripSide = 1 | -1;
export const GRIP_SIDES: readonly GripSide[] = [1, -1];
/** The middle of a knob in the machine frame, for an input angle in degrees. `r` picks another point along the bar, at the same depth. */
export const gripAt = (deg: number, side: GripSide, r: number = GRIP.r): Vec3 => {
  const q = (deg * Math.PI) / 180;
  return [DRIVE.a.x - side * r * Math.sin(q), DRIVE.a.y + side * r * Math.cos(q), GRIP.z];
};

/** A model point (mm in the plane of the shafts, input shaft at the origin, y up) to a scene point, at depth z. */
export const toScene = (xMm: number, yMm: number, z = 0): Vec3 => [DRIVE.a.x + xMm * DRIVE.k, DRIVE.a.y + yMm * DRIVE.k, z];
/** The two shaft axes and the disc centre in the scene, for an offset and an input angle. */
export function poseScene(offset: OffsetMm | number, deg: number): { a: Vec3; b: Vec3; c: Vec3 } {
  const c = centreMm(offset, deg);
  return { a: toScene(0, 0), b: toScene(offset, 0), c: toScene(c[0], c[1]) };
}

export type PartId = 'input' | 'disc' | 'output' | 'frame';

// ---- the parts drawn apart (plan item P6-2; chapter SSOT V7, PV7): a drawing choice, never a pose ----
/** How far forward along the shafts each part is drawn, in scene units. The input hub stays on its shaft at the back panel. Zero for every part while the coupling is together. */
const TOGETHER: Readonly<Record<PartId, number>> = { input: 0, disc: 0, output: 0, frame: 0 };
const APART: Readonly<Record<PartId, number>> = { ...TOGETHER, disc: 4.2, output: 8.4 };
export const shiftOf = (apart: boolean): Readonly<Record<PartId, number>> => (apart ? APART : TOGETHER);
/** A point of a part where it is drawn: the same x and y, only further forward along the shafts. */
export const drawnAt = (point: Vec3, part: PartId, apart: boolean): Vec3 => [point[0], point[1], point[2] + shiftOf(apart)[part]];
/** The camera for the parts drawn apart: turned to the side, so the gaps show. It lies inside the look-around limits (chapter SSOT PV4); the station's home view comes back when the view closes. */
export const APART_VIEW: View = { eye: [24.9, 16.6, 25.8], target: [4.1, 8.6, 1.4] };
/** Where the label chips stand in that view, in the machine frame: above and below the parts, so no chip covers a tongue or a slot. */
export const APART_CHIPS: Readonly<Record<PartId, Vec3>> = { input: [-0.6, 14.4, -0.9], disc: [0, 16, 4.2], output: [0, 14, 9.6], frame: [-6.4, 0.2, 2.6] };
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (offset: number, deg: number) => Vec3;
  /** Where the label chip stands, in the machine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). Draft wording `[New]`, for faculty review. */
  readonly role: string;
  /** Where the part can be tapped besides its anchor: line pieces on it in the machine frame, for the pose on show (plan item P2-4). */
  readonly reach: (offset: number, deg: number) => readonly (readonly [Vec3, Vec3])[];
}
// Short names, four chips: the three moving parts and the frame. Chips stand where the floating panel (right 38% of the stage) does not: above and beside the machine.
export const LABELS: readonly PartLabel[] = [
  { id: 'input', text: 'Input hub', anchor: () => toScene(-DRIVE.hubR * 0.8, DRIVE.hubR * 0.3, DRIVE.inHubZ + 0.3), chip: [-6.2, 16, 2.6],
    role: 'The input hub is fixed on the input shaft and turns with it. Its tongue fits one slot of the middle disc. The bar with two yellow knobs turns it by hand.',
    // the two ends of the turning bar, where they stand out past the disc's rim
    reach: (_, d) => GRIP_SIDES.map(side => [gripAt(d, side, DRIVE.discR + 0.4), gripAt(d, side)] as const) },
  { id: 'disc', text: 'Middle disc', anchor: (o, d) => { const p = poseScene(o, d); return [p.c[0], p.c[1] + DRIVE.discR * 0.85, 0.3]; }, chip: [0.4, 16.3, 2.6],
    role: 'The middle disc has a slot on each face, a quarter turn apart. It can slide along the tongue of each hub but cannot turn on it. When the two shafts are set apart, it slides as they turn.',
    // the part of the disc that shows around the output hub: four short pieces from the hub's edge to the disc's rim
    reach: (o, d) => { const c = poseScene(o, d).c, a = DRIVE.hubR + 0.4, b = DRIVE.discR; return ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([x, y]) => [[c[0] + x * a, c[1] + y * a, 0.3], [c[0] + x * b, c[1] + y * b, 0.3]] as [Vec3, Vec3]); } },
  { id: 'output', text: 'Output hub', anchor: o => toScene(o + DRIVE.hubR * 0.8, -DRIVE.hubR * 0.3, DRIVE.outHubZ + 0.3), chip: [7.2, 16, 2.6],
    role: 'The output hub is fixed on the output shaft. Its tongue fits the other slot of the middle disc, so the disc turns it.',
    // across the front face of the hub, through the output shaft
    reach: o => { const b = toScene(o, 0, DRIVE.outHubZ + 0.3), r = DRIVE.hubR * 0.7; return [[[b[0] - r, b[1], b[2]], [b[0] + r, b[1], b[2]]]]; } },
  { id: 'frame', text: 'Frame (fixed)', anchor: () => [-6.2, 3.0, DRIVE.panelZ + 0.3], chip: [-5.6, 2.2, 2.6],
    role: 'The frame does not move. It carries the two shafts.', reach: () => [] },
];
/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const PARTS: readonly PartInfo[] = LABELS.map(l => ({ id: l.id, name: l.text, role: l.role }));

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 16, 22, -4] as const, far: 120 },
} as const;
