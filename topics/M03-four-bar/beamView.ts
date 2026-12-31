// The fixed view of the Plant visit beam engine station: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/beam-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the other plant
// stations (their cameras differ). Units: 1 unit = 100 mm in the scene; x right, y up, z toward the viewer, floor at y = 0.
// The engine is a teaching model drawn larger than life: the model's millimetres are scaled by BEAM.k and turned by BEAM.rho into scene units.
import { queryAt } from './model';
import { DEG, FRAME_MM, beamRange, endPoses, inputOf } from './station';
import type { CrankMm, EndPose } from './station';

import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';

export type Vec3 = readonly [number, number, number];
export const VIEW = {
  eye: [10, 11.2, 36] as Vec3,
  target: [9, 9, 0] as Vec3,
  /** tan of half the horizontal field of view: the width of the view is fixed, so the engine keeps its size on any stage shape. */
  halfTan: 0.5,
  /** Aspect (width / height) of the rendered backdrop. A wider stage shows the middle of it; a narrower one extends the edge rows. */
  plateAspect: 1.2,
  /** Turn of the engine about the vertical axis (radians), so its right-hand side faces the viewer a little. */
  yaw: -0.08,
} as const;

/** Vertical field of view in degrees for a stage of the given aspect (width / height). */
export const verticalFov = (aspect: number): number => (2 * Math.atan(VIEW.halfTan / aspect) * 180) / Math.PI;

/** The station camera as the shared camera arithmetic (src/shared/plant/camera.ts) wants it. */
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
/** Where a point of the engine frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). Seen from the home camera, or from `view` while the learner looks around. */
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

/**
 * The engine, as built in assets/src/beam.py: the beam pivot D on top of the samson post, the crank shaft O lower right on a round crank housing. The model's frame
 * line OD (80 mm) is turned by `rho` so the beam swings about the horizontal. Layers (z): the crank arm behind, the rod in the middle plane z = 0,
 * the beam in front.
 */
export const BEAM = {
  d: { x: 0, y: 13.8 } as const,
  /** Scene units per millimetre of the model: a 30 mm crank is 3 units (300 mm), 10 times life size. */
  k: 0.1,
  /** Turn of the model frame (counter-clockwise, radians): the crank shaft O stands 8 units from D, down and to the right. */
  rho: 132 * DEG,
  armZ: -0.3, rodZ: 0, beamZ: 0.3, thick: 0.3,
  /** Width of the crank arm and of the beam at its pivot; the housing plate behind the crank. */
  arm: 0.9, beamHalf: 0.55, housing: 6.9,
  /** The beam's arm on the far side of the pivot, as a fraction of the working arm, and the counterweight at its end. */
  tail: 0.8, weightR: 0.95,
} as const;

/** A model point (mm in the frame's own axes: crank shaft O at the origin, beam pivot D at (frame, 0), y up) to a scene point, at depth z. */
export function toScene(xMm: number, yMm: number, z = 0): Vec3 {
  const u = (xMm - FRAME_MM) * BEAM.k, v = yMm * BEAM.k, c = Math.cos(BEAM.rho), s = Math.sin(BEAM.rho);
  return [BEAM.d.x + u * c - v * s, BEAM.d.y + u * s + v * c, z];
}
/** The crank shaft O in the scene (it matches OX, OY in assets/src/beam.py). */
export const O_SCENE: Vec3 = toScene(0, 0);

/** The pose of the chain for a crank length and angle, in model millimetres and the beam's scene angle. Straight from the topic model; null where the model has no pose. */
export interface BeamPose { readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly beam: number }
export function poseMm(crank: CrankMm | number, deg: number): BeamPose | null {
  const q = queryAt(inputOf(crank), (((deg % 360) + 360) % 360) * DEG);
  if (!q.A || !q.B || (q.status !== 'valid' && q.status !== 'event-limited')) return null;
  const d = toScene(FRAME_MM, 0), b = toScene(q.B[0], q.B[1]);
  return { a: [q.A[0], q.A[1]], b: [q.B[0], q.B[1]], beam: Math.atan2(b[1] - d[1], b[0] - d[0]) };
}
/** The poses a station frame can fall back on: the pose, or the start pose when the model has none (never happens inside the reachable arc). */
export const poseOr = (crank: CrankMm | number, deg: number): BeamPose => poseMm(crank, deg) ?? poseMm(crank, 60)!;

/** The end poses on show inside "Show the rule" (station.ts endPoses), as poses of the chain from the same poseMm as the live parts. */
export function ghostPoses(crank: CrankMm | number): readonly (BeamPose & EndPose)[] {
  return endPoses(crank).flatMap(e => { const p = poseMm(crank, e.deg); return p ? [{ ...e, ...p }] : []; });
}
/** The path of the rod pin B about the beam pivot D, as scene angles (radians, counter-clockwise from +x): from one end of the beam's swing to the other. From the model's beam range. */
export function swingArc(crank: CrankMm | number): { readonly from: number; readonly to: number } {
  const r = beamRange(crank);
  return { from: r.min * DEG + BEAM.rho, to: r.max * DEG + BEAM.rho };
}

export type PartId = 'crank' | 'rod' | 'beam' | 'frame';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (pose: BeamPose) => Vec3;
  /** Where the label chip stands, in the engine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). Draft wording `[New]`: each part is also given the name the lesson uses for that link (input, coupler, output, fixed link; working decision C1-21 of 22 December 2026). */
  readonly role: string;
  /** Where the part can be tapped besides its anchor: line pieces along it in the engine frame, for the pose on show (plan item P2-4). */
  readonly reach: (pose: BeamPose) => readonly (readonly [Vec3, Vec3])[];
}
const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
// Short names, four chips: the three moving links and the frame. Chips stand where the floating panel (right 38% of the stage) does not: above the engine and beside its foot.
export const LABELS: readonly PartLabel[] = [
  { id: 'crank', text: 'Crank OA', chip: [10.8, 17.2, 2.6], anchor: p => { const m = mid([0, 0], p.a); return toScene(m[0], m[1], BEAM.armZ + BEAM.thick / 2); },
    role: 'The crank turns about the crank shaft O. It is the input, the link you turn.', reach: p => [[toScene(0, 0, BEAM.armZ), toScene(p.a[0], p.a[1], BEAM.armZ)]] },
  { id: 'rod', text: 'Rod AB', chip: [3.4, 20.8, 2.6], anchor: p => { const m = mid(p.a, p.b); return toScene(m[0], m[1], BEAM.rodZ + BEAM.thick / 2); },
    role: 'The rod is the coupler. It joins the crank pin A to the beam pin B and carries the motion from the crank to the beam.', reach: p => [[toScene(p.a[0], p.a[1], BEAM.rodZ), toScene(p.b[0], p.b[1], BEAM.rodZ)]] },
  { id: 'beam', text: 'Beam DB', chip: [-4.2, 20.8, 2.6], anchor: p => { const m = mid([FRAME_MM, 0], p.b); return toScene(m[0], m[1], BEAM.beamZ + BEAM.thick / 2); },
    role: 'The beam rocks about its fixed pivot D. It is the output, the link that is driven.',
    // from the counterweight end, through the pivot D, to the pin B
    reach: p => { const t = BEAM.tail; return [[toScene(FRAME_MM - (p.b[0] - FRAME_MM) * t, -p.b[1] * t, BEAM.beamZ), toScene(p.b[0], p.b[1], BEAM.beamZ)]]; } },
  { id: 'frame', text: 'Frame (fixed)', chip: [-3.4, 3.2, 2.6], anchor: () => [0, 6.2, -0.9],
    role: 'The frame is the fixed link. It carries the crank shaft O and the beam pivot D.', reach: () => [] },
];
/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const PARTS: readonly PartInfo[] = LABELS.map(l => ({ id: l.id, name: l.text, role: l.role }));

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 18, 26, -4] as const, far: 120 },
} as const;
