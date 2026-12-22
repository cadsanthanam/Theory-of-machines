// The fixed view of the Plant visit wiper design station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/pivot-office-plate.jpg) was rendered with exactly this camera (assets/src/office.py), the same building, windows and sun as the other plant
// stations. Units: 1 unit = 100 mm in the scene; x right, y up, z toward the viewer, floor at y = 0. The drawing board is tilted like a drafting table and drawn
// 6 times life size; drawing millimetres (x right, y up the board, height off the paper) map to the scene through toScene.
import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';
import { MM, caseOf, marksMm, pivotMm } from './station';
import type { StationSnapshot } from './station';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [5.0, 9.2, 16.5] as Vec3,
  target: [5.0, 6.2, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the board keeps its size on any stage shape. */
  halfTan: 0.6,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  yaw: 0,
} as const;
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

/**
 * The drawing board as built in assets/src/board.py: a slab tilted 40 degrees from the horizontal about its middle, a sheet of paper on it. `k` is scene units per drawing
 * millimetre (0.06: six times life size). The drawing origin (0, 0) is the middle of the board; the paper spans x -65 to 65 and y -50 to 60 mm.
 */
export const BOARD = {
  k: 0.06,
  pos: [0, 6.8, 0] as Vec3,
  tilt: (40 * Math.PI) / 180,
  paper: { x: [-65, 65] as const, y: [-50, 60] as const },
  slab: { halfX: 83, y: [-75, 75] as const },
} as const;
/** The turn that carries the flat board frame (x right, y away, z up) to the tilted one: the group's rotation about x in three.js is this angle. */
export const BOARD_ROT = -Math.PI / 2 + BOARD.tilt;

/** A point of the board (drawing mm, and height off the paper in mm) to a scene point. */
export function toScene(xMm: number, yMm: number, hMm = 0): Vec3 {
  const k = BOARD.k, lx = xMm * k, ly = yMm * k, lz = hMm * k, c = Math.cos(BOARD_ROT), s = Math.sin(BOARD_ROT);
  return [BOARD.pos[0] + lx, BOARD.pos[1] + ly * c - lz * s, BOARD.pos[2] + ly * s + lz * c];
}

export type PartId = 'blade' | 'arm' | 'peg' | 'target' | 'board';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the state on show. */
  readonly anchor: (s: StationSnapshot) => Vec3;
  /** Where the label chip stands, in the machine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). Draft wording `[New]`, in the words of Concepts (lesson.ts): marks A and B, a peg that is tried as the pivot. */
  readonly role: string;
  /** Where the part can be tapped besides its anchor: line pieces along it in the machine frame, for the state on show (plan item P2-4). */
  readonly reach: (s: StationSnapshot) => readonly (readonly [Vec3, Vec3])[];
}
const mid = (p: readonly [number, number], q: readonly [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const at = (p: readonly [number, number], h: number): Vec3 => toScene(p[0], p[1], h);
// Short names, five chips. Chips stand on the left and above the board, clear of the floating panel (right 38% of the stage).
export const LABELS: readonly PartLabel[] = [
  { id: 'blade', text: 'Wiper blade', anchor: s => { const m = marksMm(s.case, s.peg, s.turn); return at(mid(m.A, m.B), 3); }, chip: toScene(-88, 58, 40),
    role: 'The wiper blade is the rigid piece that carries marks A and B. It has to get from position 1 to position 2.', reach: s => { const m = marksMm(s.case, s.peg, s.turn); return [[at(m.A, 3), at(m.B, 3)]]; } },
  { id: 'arm', text: 'Wiper arm', anchor: s => { const m = marksMm(s.case, s.peg, s.turn); return at(mid(s.peg, m.A), 5.5); }, chip: toScene(-88, -14, 40),
    role: 'The wiper arm joins the blade to the peg. Arm and blade turn about the peg as one rigid piece.', // from a quarter of the way out, so a tap on the peg itself names the peg
    reach: s => { const m = marksMm(s.case, s.peg, s.turn); return [[at([s.peg[0] + (m.A[0] - s.peg[0]) * 0.25, s.peg[1] + (m.A[1] - s.peg[1]) * 0.25], 5.5), at(m.A, 5.5)]]; } },
  { id: 'peg', text: 'Peg', anchor: s => at(s.peg, 8), chip: toScene(-50, -76, 40),
    role: 'The peg is the pin that is tried as the pivot. The wiper turns about it, and you choose where it stands on the board.', reach: () => [] },
  { id: 'target', text: 'Target position', anchor: s => { const b = caseOf(s.case).blade; return at(mid([b.A2[0] * MM, b.A2[1] * MM], [b.B2[0] * MM, b.B2[1] * MM]), 1); }, chip: toScene(30, 76, 40),
    role: 'The target is position 2 of the blade, with its marks at A2 and B2.', reach: s => { const b = caseOf(s.case).blade; return [[at([b.A2[0] * MM, b.A2[1] * MM], 1), at([b.B2[0] * MM, b.B2[1] * MM], 1)]]; } },
  { id: 'board', text: 'Drawing board (fixed)', anchor: () => toScene(78, -70, 0), chip: toScene(60, -92, 20),
    role: 'The drawing board does not move. It is the frame the peg is set in.', reach: () => [] },
];
/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const PARTS: readonly PartInfo[] = LABELS.map(l => ({ id: l.id, name: l.text, role: l.role }));
/** The crossing of the two centre lines, drawing mm. */
export const crossing = (s: StationSnapshot): readonly [number, number] => pivotMm(s.case);

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/office.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-12, 14, 14, -6] as const, far: 120 },
} as const;
