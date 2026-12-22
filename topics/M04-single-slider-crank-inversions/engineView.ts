// The fixed view of the Plant visit engine station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/engine-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the fixture bay and
// the shaper room (their cameras differ), so the three stations read as one building. Units: 1 unit = 100 mm in the scene; frame x right, y up, z toward the viewer, floor at y = 0.
// The engine is a cutaway teaching model drawn larger than life: the model's millimetres are scaled by ENGINE.k into scene units.
import { queryAt } from './model';
import type { Pose } from './model';
import { MM, DEG, STEP_DEG, inputOf, runFor } from './station';
import type { CrankMm } from './station';

import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';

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

/** The station camera as the shared camera arithmetic (src/shared/plant/camera.ts) wants it. */
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
/** Where a point of the engine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). Seen from the home camera, or from `view` while the learner looks around. */
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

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

/** One pose of the chain kept on show while the learner turns the crank: which end of the travel it is, the crank angle and the pin positions in model millimetres. */
export interface GhostPose { readonly end: 'out' | 'in'; readonly deg: number; readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly x: number }
/**
 * The two dead-centre poses for a crank, for the faint second engine drawn inside "Show the stroke" (plan item P2-3). The angles are the model's own
 * (runOf: the crank angles of the furthest-out and furthest-in piston), not typed in here, and the poses come from the same poseMm as the live parts.
 */
export function ghostPoses(crank: CrankMm | number): readonly GhostPose[] {
  const run = runFor(crank);
  return ([['out', run.qMax!], ['in', run.qMin!]] as const).map(([end, q]) => { const deg = q / DEG; return { end, deg, ...poseMm(crank, deg) }; });
}
/** Where the piston pin stands at each equal step of crank angle over the half turn from the outer end to the inner end (mm from the crank pivot), from the model. */
export function stepMarks(crank: CrankMm | number): readonly { readonly deg: number; readonly x: number }[] {
  const out: { deg: number; x: number }[] = [];
  for (let deg = 0; deg <= 180; deg += STEP_DEG) out.push({ deg, x: poseMm(crank, deg).x });
  return out;
}

/** The two walls of the cylinder as line pieces in the engine frame (assets/src/engine.py: the half shell runs from 3.4 units right of O to the head face, between the bore and the outer radius). */
export const CYLINDER_WALLS: readonly (readonly [Vec3, Vec3])[] = [1, -1].map(side => {
  const y = ENGINE.o.y + (side * (ENGINE.bore + ENGINE.wall)) / 2;
  return [[ENGINE.o.x + 3.4, y, 0], [ENGINE.o.x + ENGINE.headFace, y, 0]] as const;
});

export type PartId = 'crank' | 'rod' | 'piston' | 'frame';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (pose: ReturnType<typeof poseMm>) => Vec3;
  /** Where the label chip stands, in the engine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). Draft wording `[New]`: this topic's Concepts section is not written yet. */
  readonly role: string;
  /** Where the part can be tapped: line pieces along it in the engine frame, for the pose on show (plan item P2-4). */
  readonly reach: (pose: ReturnType<typeof poseMm>) => readonly (readonly [Vec3, Vec3])[];
}
const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
// Short names, four chips: the three moving links and the frame (the cylinder is part of the frame). Chips stand where the floating panel (right 38% of the stage) does not: above the engine and below the deck.
export const LABELS: readonly PartLabel[] = [
  { id: 'crank', text: 'Crank OA', chip: [-9.2, 15.1, 2.6], anchor: p => { const m = mid([0, 0], p.a); return toScene(m[0], m[1], ENGINE.armZ + ENGINE.thick / 2); },
    role: 'The crank turns about the fixed pivot O. It is the link you turn.', reach: p => [[toScene(0, 0, ENGINE.armZ), toScene(p.a[0], p.a[1], ENGINE.armZ)]] },
  { id: 'rod', text: 'Rod AB', chip: [-2.6, 15.1, 2.6], anchor: p => { const m = mid(p.a, p.b); return toScene(m[0], m[1], ENGINE.rodZ + ENGINE.thick / 2); },
    role: 'The rod joins the crank pin A to the piston pin B. It carries the crank\u2019s motion to the piston.', reach: p => [[toScene(p.a[0], p.a[1], ENGINE.rodZ), toScene(p.b[0], p.b[1], ENGINE.rodZ)]] },
  { id: 'piston', text: 'Piston B', chip: [4.0, 15.1, 2.6], anchor: p => toScene(p.b[0] + 14, p.b[1], 0.1),
    role: 'The piston slides to and fro along the cylinder. It is the link that is driven.', reach: p => { const b = toScene(p.b[0], p.b[1], 0); return [[[b[0] - ENGINE.skirt, b[1], 0], [b[0] + ENGINE.crown, b[1], 0]]]; } },
  { id: 'frame', text: 'Frame (fixed)', chip: [-6.4, 4.0, 2.6], anchor: () => [ENGINE.o.x - 2.2, ENGINE.o.y - 3.0, -0.6],
    role: 'The frame does not move. It carries the crank pivot O and the cylinder that guides the piston.',
    // the crankcase wall around the wheel (its lower and left edges), the two walls of the cylinder, the head and the pedestal deck, as built in assets/src/engine.py
    reach: () => {
      const { x, y } = ENGINE.o, at = (px: number, py: number): Vec3 => [px, py, 0];
      return [
        [at(x - 3.3, y - 3.3), at(x + 3.3, y - 3.3)], [at(x - 3.3, y - 3.3), at(x - 3.3, y + 3.3)],
        ...CYLINDER_WALLS,
        [at(x + ENGINE.headFace + 0.55, y - 2), at(x + ENGINE.headFace + 0.55, y + 2)],
        [at(x - 3.8, ENGINE.deck - 0.25), at(x + 12, ENGINE.deck - 0.25)],
      ];
    } },
];

/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const PARTS: readonly PartInfo[] = LABELS.map(l => ({ id: l.id, name: l.text, role: l.role }));

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 14, 22, -6] as const, far: 120 },
} as const;
