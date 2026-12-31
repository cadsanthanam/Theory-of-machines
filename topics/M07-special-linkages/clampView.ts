// The fixed view of the Plant visit toggle clamp station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/clamp-shop-plate.jpg) was rendered with exactly this camera (assets/src/shop.py), the same building, windows and sun as the other plant
// stations. Units: 1 unit = 100 mm in the scene; x right, y up, z toward the viewer, floor at y = 0. The clamp is drawn 6 times life size and seen from the side.
import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';
import { DIMS, MM, OVER, pinsMm } from './station';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [8.6, 11.2, 36] as Vec3,
  target: [7.1, 9, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the machine keeps its size on any stage shape. */
  halfTan: 0.5,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the machine about the vertical axis (radians), so the plates read in depth. */
  yaw: -0.3,
} as const;
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

/**
 * The clamp as built in assets/src/clamp.py: the arm pivot D at (0, 5.2) on a bedplate, the handle pivot A beside it. `k` is scene units per millimetre of the model (0.06: six times life size).
 * Layers (z in mm, mirrored about the middle plane): arm bar, base cheeks at D, link plates, handle plates, base ears at A.
 */
export const CLAMP = {
  d: { x: 0, y: 5.2 } as const,
  k: 0.06,
  /** Top face of the bedplate, 60 mm below D, and the top of the workpiece, 25 mm below the arm line in the toggle position (where the pad stands). */
  plateY: 5.2 - 0.06 * 60,
  workTop: 5.2 - 0.06 * 25,
  /** z layers, mm: [inner, outer] of each plate (each exists on both sides). */
  layers: { arm: [0, 5], cheek: [6.5, 11.5], link: [13, 18], handle: [19.5, 24.5], ear: [26, 31] } as const,
  /** Spindle length from the arm line down to the pad (mm) and the pad radius. */
  spindle: 25, padR: 11,
} as const;

/** Model millimetres in the clamp plane (D at the origin, y up) to a scene point, at a depth of zMm. */
export const toScene = (xMm: number, yMm: number, zMm = 0): Vec3 => [CLAMP.d.x + xMm * CLAMP.k, CLAMP.d.y + yMm * CLAMP.k, zMm * CLAMP.k];
export interface PoseScene { a: Vec3; b: Vec3; c: Vec3; d: Vec3; j: Vec3; /** arm angle, link angle and crank angle (radians, from +x, anticlockwise) */ theta: number; gamma: number; phi: number }
/** All pins in the scene for a handle angle H (degrees from the stop), at a depth of zMm. */
export function poseScene(H: number, zMm = 0): PoseScene {
  const p = pinsMm(H), A = [DIMS.A[0] * MM, DIMS.A[1] * MM] as const;
  const phi = Math.atan2(p.B[1] - A[1], p.B[0] - A[0]), gamma = Math.atan2(p.C[1] - p.B[1], p.C[0] - p.B[0]);
  return { a: toScene(A[0], A[1], zMm), b: toScene(p.B[0], p.B[1], zMm), c: toScene(p.C[0], p.C[1], zMm), d: toScene(0, 0, zMm), j: toScene(p.J[0], p.J[1], zMm), theta: p.theta, gamma, phi };
}
/** The pose kept on show as a faint clamp inside "Show toggle position" (plan item P2-3): the toggle position itself, handle at OVER degrees, from the same poseScene as the live parts. */
export const ghostPose = (zMm = 0): PoseScene => poseScene(OVER, zMm);
/** A point given in the arm's own frame (mm: x along the arm from D toward the jaw, y across it, positive to the arm's left) as a scene point at depth zMm. */
export function armPoint(H: number, lx: number, ly: number, zMm = 0): Vec3 {
  const t = pinsMm(H).theta, c = Math.cos(t), s = Math.sin(t);
  return toScene(lx * c - ly * s, lx * s + ly * c, zMm);
}
/** A point given in the handle's own frame (mm: x from A toward the pin B, y across it) as a scene point at depth zMm. */
export function handlePoint(H: number, lx: number, ly: number, zMm = 0): Vec3 {
  const p = pinsMm(H), phi = Math.atan2(p.B[1] - DIMS.A[1] * MM, p.B[0] - DIMS.A[0] * MM), c = Math.cos(phi), s = Math.sin(phi);
  return toScene(DIMS.A[0] * MM + lx * c - ly * s, DIMS.A[1] * MM + lx * s + ly * c, zMm);
}

export type PartId = 'handle' | 'link' | 'arm' | 'pad' | 'base' | 'work';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the handle angle on show. */
  readonly anchor: (H: number) => Vec3;
  /** Where the label chip stands, in the machine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). Draft wording `[New]`: the handle, link, arm and base sentences are those of Concepts (lesson.ts parts). */
  readonly role: string;
  /** Where the part can be tapped besides its anchor: line pieces along it in the machine frame, for the handle angle on show (plan item P2-4). */
  readonly reach: (H: number) => readonly (readonly [Vec3, Vec3])[];
}
/** The far end of the handle's rubber grip in the handle's own frame, mm (geometry.ts HANDLE.gripTo; kept here so this file loads no three.js, and a unit test holds the two equal). */
export const GRIP_END_MM = -112;
const mid = (p: Vec3, q: Vec3, t = 0.5): Vec3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
// Short names, six chips. Chips stand above and beside the machine, clear of the floating panel (right 38% of the stage).
export const LABELS: readonly PartLabel[] = [
  { id: 'handle', text: 'Handle', anchor: H => handlePoint(H, -70, 0, 22), chip: [6.0, 13.2, 2.4],
    role: 'The handle turns about A. Its short end, the handle crank AB, carries pin B.', reach: H => [[handlePoint(H, DIMS.a * MM, 0, 22), handlePoint(H, GRIP_END_MM, 0, 22)]] },
  { id: 'link', text: 'Link', anchor: H => { const p = poseScene(H, 15.5); return mid(p.b, p.c); }, chip: [-1.6, 12.4, 2.4],
    role: 'The link joins pin B on the handle to pin C on the clamp arm.', reach: H => { const p = poseScene(H, 15.5); return [[p.b, p.c]]; } },
  { id: 'arm', text: 'Clamp arm', anchor: H => armPoint(H, 60, 0, 0), chip: [-7.4, 12.8, 2.4],
    role: 'The clamp arm turns about D. It carries pin C and, further out, the jaw J that comes down on the work.', reach: H => [[armPoint(H, 0, 0, 0), armPoint(H, DIMS.jaw * MM, 0, 0)]] },
  { id: 'pad', text: 'Pad', anchor: H => armPoint(H, DIMS.jaw * MM, CLAMP.spindle * 0.55, 0), chip: [-9.4, 9.0, 2.4],
    role: 'The pad is the part of the jaw J that touches the work. How far it travels is what this station measures.', reach: () => [] },
  { id: 'base', text: 'Base (fixed)', anchor: () => toScene(120, -52, 34), chip: [7.6, 0.2, 3.0],
    role: 'The base does not move. It carries the two fixed pivots: A for the handle and D for the clamp arm.', reach: () => [] },
  { id: 'work', text: 'Workpiece', anchor: () => toScene(-135, -42, 0), chip: [-8.6, 1.0, 2.8],
    role: 'The workpiece is the block under the pad. It is not a link of the clamp.', reach: () => [] },
];
/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const PARTS: readonly PartInfo[] = LABELS.map(l => ({ id: l.id, name: l.text, role: l.role }));

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/shop.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 16, 22, -4] as const, far: 120 },
} as const;
