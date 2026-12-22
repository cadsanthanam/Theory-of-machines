// The fixed view of the Plant visit fixture bay: one camera, shared by the 3D scene, the rendered backdrop and the labels drawn over the stage.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
// The backdrop (assets/fixture-bay-plate.jpg) was rendered with exactly this camera (assets/src/bay.py). Units: 1 unit = 100 mm; frame x right,
// y up, z toward the viewer, floor at y = 0. The mechanism's drawing units (mechanisms.ts) are scaled by FIXTURE.scale into these.
import { poseOf } from './mechanisms';
import type { Pose } from './mechanisms';
import type { RigId } from './station';

import { homeView, projectFrom } from '../../src/shared/plant/camera';
import type { Home, View } from '../../src/shared/plant/camera';
import type { PartInfo } from '../../src/shared/plant/pickStore';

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

/** The station camera as the shared camera arithmetic (src/shared/plant/camera.ts) wants it. */
export const HOME: Home = { eye: VIEW.eye, target: VIEW.target, halfTan: VIEW.halfTan, yaw: VIEW.yaw };
/** Where a point of the table frame lands on a stage of the given aspect, as fractions of its width and height (0, 0 is top left). Seen from the home camera, or from `view` while the learner looks around. */
export const project = (point: Vec3, aspect: number, view: View = homeView(HOME)): { x: number; y: number } => projectFrom(HOME, view, point, aspect);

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
/** Which bars each rig has, in which layer, and what the label says. The names are the lesson's (sketches.ts, the four-bar) and the hand sliders' (crank).
 * The pose's `bars` and `brace` follow the same order (mechanisms.ts). */
export const BARS: Readonly<Record<RigId, readonly BarDef[]>> = {
  fourbar: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Crank AB · Hand 1' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Coupler BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Rocker CD' },
  ],
  braced: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Crank AB' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Coupler BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Rocker CD' },
    { id: 'BD', from: 'B', to: 'D', layer: 3, role: 'brace', name: 'Brace BD' },
  ],
  fivebar: [
    { id: 'AB', from: 'A', to: 'B', layer: 0, role: 'input', name: 'Left crank AB · Hand 1' },
    { id: 'BC', from: 'B', to: 'C', layer: 1, role: 'coupler', name: 'Link BC' },
    { id: 'CD', from: 'C', to: 'D', layer: 2, role: 'output', name: 'Link CD' },
    { id: 'DE', from: 'D', to: 'E', layer: 3, role: 'input', name: 'Right crank DE · Hand 2' },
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
  /** One plain sentence on what the part is, shown when the learner taps it (chapter SSOT PV6). Built from the rig's own data (its pins, which are fixed, which carry a hand). Draft wording `[New]`. */
  readonly role: string;
  /** Where the part can be tapped besides its anchor: line pieces along it in the table frame, for the pose on show (plan item P2-4). */
  readonly reach: (pose: Pose) => readonly (readonly [Vec3, Vec3])[];
}
/** What a bar is, in one sentence, from the rig's data: its two pins, which of them is fixed to the plate and which carries a hand knob. */
export function barRole(rig: RigId, b: BarDef): string {
  const ends = [b.from, b.to], fixed = ends.filter(e => FIXED_PINS[rig].includes(e)), hand = b.role === 'input' ? ends.filter(e => HAND_PINS[rig].includes(e)) : []; // the knob at a pin turns the input bar it ends, not the bar joined to it there
  return [`A rigid bar pinned at ${b.from} and ${b.to}. It counts as one link.`, fixed.length ? `Pin ${fixed.join(' and ')} is fixed to the plate.` : '', hand.length ? `A hand moves the bar by pin ${hand.join(' and ')}.` : ''].filter(Boolean).join(' ');
}
const mid = (pose: Pose, a: string, b: string, z: number): Vec3 => {
  const p = pose.joints[a]!, q = pose.joints[b]!;
  return toScene({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, z);
};
// Chips stand where the floating choice panel (right 36% of the stage) does not: a column left of the rig, a row above it, and one under pin E.
const CHIPS: Readonly<Record<BarId, Vec3>> = { AB: [-6.2, 12.6, 2.6], BC: [1.2, 16.5, 2.6], BD: [-3.4, 16.5, 2.6], CD: [6.2, 16.5, 2.6], DE: [5.2, 8.5, 2.6] };
export function labelsFor(rig: RigId): readonly BarLabel[] {
  const bars = BARS[rig].map<BarLabel>(b => ({
    id: b.id, text: b.name, chip: CHIPS[b.id],
    anchor: pose => mid(pose, b.from, b.to, FIXTURE.layerZ[b.layer]! + FIXTURE.thick / 2),
    role: barRole(rig, b),
    reach: pose => [[toScene(pose.joints[b.from]!, FIXTURE.layerZ[b.layer]!), toScene(pose.joints[b.to]!, FIXTURE.layerZ[b.layer]!)]],
  }));
  return [...bars, { id: 'frame', text: 'Frame (fixed): counts as one link', anchor: () => [-3.2, FIXTURE.tableTop, 2.4], chip: [-3.4, 5.4, 2.6],
    role: `The plate does not move. It carries the fixed pins ${FIXED_PINS[rig].join(' and ')}.`, reach: () => [] }];
}
/** The same parts as the page names them: for the line under the stage and the "Name a part" list (src/shared/plant/pickStore.ts). */
export const partsFor = (rig: RigId): readonly PartInfo[] => labelsFor(rig).map(l => ({ id: l.id, name: l.text, role: l.role }));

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
