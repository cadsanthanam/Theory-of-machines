// Station 4's side of the engine exhibit. The exhibit itself (camera, engine frame, scene, rendered room) is shared with station 1 and lives in
// src/shared/plant/engine/; it draws what it is given and solves nothing. This file is where the M04 model meets it: every pose the exhibit shows at this
// station comes from model.ts through the functions below. It also holds this station's own part labels.
// Pure data and arithmetic, no three.js and no React, so the labels work out where to stand without the 3D code and a unit test checks the projection.
import { queryAt } from './model';
import type { Pose } from './model';
import { MM, DEG, ROD_MM, STEP_DEG, innerMm, inputOf, outerMm, runFor } from './station';
import type { CrankMm } from './station';

import { ENGINE, CYLINDER_WALLS, toScene } from '../../src/shared/plant/engine/engineView';
import type { EngineMotion, EnginePose, GhostPose, Vec3 } from '../../src/shared/plant/engine/engineView';
import type { PartInfo } from '../../src/shared/plant/pickStore';

// The exhibit's view, under the names this station has always used for it.
export { CYLINDER_WALLS, ENGINE, HOME, LIGHT, VIEW, project, toScene, verticalFov } from '../../src/shared/plant/engine/engineView';
export type { GhostPose, Vec3 } from '../../src/shared/plant/engine/engineView';

/** The pose of the chain for a crank length and angle, in model millimetres. Straight from the topic model. */
export function poseMm(crank: CrankMm | number, deg: number): EnginePose {
  const q = queryAt(inputOf(crank), deg * DEG) as Pose;
  return { a: [q.A![0] * MM, q.A![1] * MM], b: [q.B![0] * MM, q.B![1] * MM], x: q.x! * MM };
}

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

/** What the shared exhibit draws at this station: the rod, the live pose, and the stroke gauge (both ends, the ghost engine, the step ticks between the ends). All from the model. */
export const MOTION: EngineMotion = {
  rodMm: ROD_MM,
  pose: poseMm,
  gauge: crank => ({ innerMm: innerMm(crank), outerMm: outerMm(crank), ghosts: ghostPoses(crank), stepsMm: stepMarks(crank).slice(1, -1).map(m => m.x) }),
};

export type PartId = 'crank' | 'rod' | 'piston' | 'frame';
export interface PartLabel {
  readonly id: PartId;
  readonly text: string;
  /** Where the leader line ends, on the part, for the pose on show. */
  readonly anchor: (pose: ReturnType<typeof poseMm>) => Vec3;
  /** Where the label chip stands, in the engine frame. */
  readonly chip: Vec3;
  /** One plain sentence on what the part does, shown when the learner taps it (chapter SSOT PV6). The words are those of Concepts (lesson.ts, "Four links and four joints"), as chapter SSOT PV6 asks; draft wording `[New]`. */
  readonly role: string;
  /** Where the part can be tapped: line pieces along it in the engine frame, for the pose on show (plan item P2-4). */
  readonly reach: (pose: ReturnType<typeof poseMm>) => readonly (readonly [Vec3, Vec3])[];
}
const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
// Short names, four chips: the three moving links and the frame (the cylinder is part of the frame). Chips stand where the floating panel (right 38% of the stage) does not: above the engine and below the deck.
export const LABELS: readonly PartLabel[] = [
  { id: 'crank', text: 'Crank OA', chip: [-9.2, 15.1, 2.6], anchor: p => { const m = mid([0, 0], p.a); return toScene(m[0], m[1], ENGINE.armZ + ENGINE.thick / 2); },
    role: 'The crank OA turns about O. It is the link you turn.', reach: p => [[toScene(0, 0, ENGINE.armZ), toScene(p.a[0], p.a[1], ENGINE.armZ)]] },
  { id: 'rod', text: 'Rod AB', chip: [-2.6, 15.1, 2.6], anchor: p => { const m = mid(p.a, p.b); return toScene(m[0], m[1], ENGINE.rodZ + ENGINE.thick / 2); },
    role: 'The rod AB is pinned to the crank at A and to the piston at B. It carries the crank\u2019s motion to the piston.', reach: p => [[toScene(p.a[0], p.a[1], ENGINE.rodZ), toScene(p.b[0], p.b[1], ENGINE.rodZ)]] },
  { id: 'piston', text: 'Piston B', chip: [4.0, 15.1, 2.6], anchor: p => toScene(p.b[0] + 14, p.b[1], 0.1),
    role: 'The piston slides in the cylinder. Here you turn the crank, and the piston follows.', reach: p => { const b = toScene(p.b[0], p.b[1], 0); return [[[b[0] - ENGINE.skirt, b[1], 0], [b[0] + ENGINE.crown, b[1], 0]]]; } },
  { id: 'frame', text: 'Frame (fixed)', chip: [-6.4, 4.0, 2.6], anchor: () => [ENGINE.o.x - 2.2, ENGINE.o.y - 3.0, -0.6],
    role: 'The frame is the fixed link. It carries the crank pivot O and the cylinder.',
    // the crankcase wall around the wheel (its lower and left edges), the two walls of the cylinder, the head and the pedestal deck, as built in the exhibit's assets/src/engine.py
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
