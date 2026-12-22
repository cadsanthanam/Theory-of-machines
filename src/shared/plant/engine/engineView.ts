// The fixed view of the engine exhibit (the cutaway engine in the engine and pump house): one camera, shared by the 3D scene, the rendered backdrop and the
// labels a station draws over the stage. Two Plant stations show this exhibit: station 4 (M04, the engine itself) and station 1 (M01, its joints).
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/engine-house-plate.jpg) was rendered with exactly this camera (assets/src/house.py), the same building, windows and sun as the fixture bay and
// the shaper room (their cameras differ), so the three stations read as one building. Units: 1 unit = 100 mm in the scene; frame x right, y up, z toward the viewer, floor at y = 0.
// The engine is a cutaway teaching model drawn larger than life: the model's millimetres are scaled by ENGINE.k into scene units.
// Presentation only (master SSOT P2, A3): nothing here works out a position. The slider-crank model belongs to M04; a station passes the pose in (EngineMotion).
import { homeView, projectFrom } from '../camera';
import type { Home, View } from '../camera';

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

/** The pose of the chain in model millimetres from the crank pivot O, y up: the crank pin A, the piston pin B, and how far B stands from O along the cylinder line. */
export interface EnginePose { readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly x: number }
/** One pose of the chain kept on show while the learner turns the crank: which end of the travel it is, the crank angle and the pin positions in model millimetres. */
export interface GhostPose extends EnginePose { readonly end: 'out' | 'in'; readonly deg: number }
/** What the stroke gauge shows for one crank length, all from the station's model: the two ends of the piston pin's travel, the chain standing at each end, and the pin at equal steps of crank angle between them (millimetres from O). */
export interface StrokeGauge { readonly innerMm: number; readonly outerMm: number; readonly ghosts: readonly GhostPose[]; readonly stepsMm: readonly number[] }
/**
 * The engine's motion, worked out by the station that shows it. The exhibit draws what it is given and solves nothing: a station builds this from the
 * M04 slider-crank model, the one owner of these equations.
 */
export interface EngineMotion {
  /** Length of the connecting rod in millimetres. */
  readonly rodMm: number;
  /** The pose of the chain for a crank length (mm) and a crank angle (degrees). */
  readonly pose: (crankMm: number, deg: number) => EnginePose;
  /** The stroke gauge for a crank length. A station that never shows the stroke leaves it out. */
  readonly gauge?: (crankMm: number) => StrokeGauge;
}

/**
 * Which ends of the piston's travel the crank reaches or passes when it turns from one angle to the next, in degrees, the short way round. The cylinder line goes
 * through the crank pivot, so the ends are at 0 (out) and 180 (in). A jump of 60 degrees or more counts only where it lands: that is a leap, not a turn, and it keeps
 * Reset, which jumps back to 60 degrees, from counting as a pass over 0.
 */
export function endsPassed(from: number, to: number): { readonly out: boolean; readonly in: boolean } {
  const short = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180, turn = short(to - from);
  const reaches = (end: number) => {
    if (Math.abs(short(to - end)) <= 1.5) return true;
    const ahead = short(end - from);
    return Math.abs(turn) < 60 && (turn >= 0 ? ahead >= 0 && ahead <= turn : ahead <= 0 && ahead >= turn);
  };
  return { out: reaches(0), in: reaches(180) };
}

/** The two walls of the cylinder as line pieces in the engine frame (assets/src/engine.py: the half shell runs from 3.4 units right of O to the head face, between the bore and the outer radius). */
export const CYLINDER_WALLS: readonly (readonly [Vec3, Vec3])[] = [1, -1].map(side => {
  const y = ENGINE.o.y + (side * (ENGINE.bore + ENGINE.wall)) / 2;
  return [[ENGINE.o.x + 3.4, y, 0], [ENGINE.o.x + ENGINE.headFace, y, 0]] as const;
});

/** The lighting that matches the backdrop: the sun that casts the window patches on its floor (assets/src/house.py), and the light map yaw. */
export const LIGHT = {
  environmentRotation: Math.PI / 2,
  sun: { toward: [-0.75, 0.62, 0.22] as Vec3, intensity: 1.6, box: [-14, 14, 22, -6] as const, far: 120 },
} as const;
