// K06 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions come from M04 and velocities from K02 through model.ts; nothing is solved here. Every number in a sentence is formatted from the model.
import { fixedScale, formatAccel, formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { queryAt } from '../M04-single-slider-crank-inversions/model';
import { rigInput } from '../K02-slider-crank-velocity/model';
import { accelerationsAt, worstShortFormulaError, zeroAcceleration } from './model';
import type { Accelerations } from './model';

/** The preset rig (crank 40 mm; rod 140 mm, with 100 and 200 mm offered in activity 3), in line, crank speed 100 rad/s anticlockwise (KV5, KD-7: draft). */
export const R_MM = 40, L_MM = 140, OMEGA = 100;
export const RODS = [100, 140, 200] as const;
/** Slow motion of Play for the slider-crank: 1/20 (KV5). */
export const SLOW = 20;
export const DEG = Math.PI / 180;
/** Activity 1 starts at the extended stop (0), activity 2 at the extended stop too, with a second button for the folded stop (180). */
export const START_DEG = 0, EXTENDED_DEG = 0, FOLDED_DEG = 180, MIDDLE_DEG = 90;

/** The stage in its own units (1 unit = 1 mm of the rig), y down on the screen; the pole diagram of activity 2 sits at the right (KV4). */
export const STAGE = { x: -100, y: -125, w: 500, h: 250 } as const;
export const POLE: Vec = [305, -20];
/** The three rows of the pole diagram are this far apart on the screen, so that parts lying along one line do not hide each other. */
export const ROW = 24;
export const SCALE_BAR_AT: Vec = [-90, 106];
export const shorterSide = Math.min(STAGE.w, STAGE.h);

/** KV2: the longest arrow over a full turn for one rod (the crank pin's r omega^2 or the piston's acceleration), from 3600 crank positions. */
export function longestFor(lMm: number): number {
  let longest = (R_MM / 1000) * OMEGA * OMEGA;
  for (let i = 0; i < 3600; i++) {
    const a = accelerationsAt(R_MM, lMm, (2 * Math.PI * i) / 3600, OMEGA);
    if (a.status === 'valid') longest = Math.max(longest, lengthOf(a.aB!), lengthOf(a.aA!), lengthOf(a.aBAn!));
  }
  return longest;
}
const scales = new Map<number, Scale>();
/** The scale of activities 1 and 2 is the 140 mm rod's; activity 3 uses one scale for all three rods, from the longest of them (KV2). */
export const stageScale = (): Scale => { let s = scales.get(0); if (!s) { s = fixedScale(longestFor(L_MM), shorterSide); scales.set(0, s); } return s; };
export const rodsScale = (): Scale => { let s = scales.get(1); if (!s) { s = fixedScale(Math.max(...RODS.map(longestFor)), shorterSide); scales.set(1, s); } return s; };

export const SPEED_NOTE = `Shown for a crank speed of ${OMEGA} rad/s`;
export const badge = (playing: boolean): string => (playing ? `Slow motion: 1/${SLOW} of real speed` : `Stopped view at a steady ${OMEGA} rad/s`);
/** Screen rate of Play: the declared speed slowed 1/20, in degrees of crank per second of screen time. */
export const PLAY_DEG_PER_S = (OMEGA / SLOW) / DEG;
/** Activity 1 shows the piston's speed on a bar of this size (m/s), so that the speed and the acceleration can be read side by side. */
export const BAR_MAX = 5;

export const INSTRUCTION_1 = "Turn the crank and watch the piston's arrow.";
export const INSTRUCTION_2 = 'Press Extended stop, then Folded stop, and collect the arrows at each.';
export const INSTRUCTION_3 = 'Choose a rod length and turn the crank.';
export const LEGEND_3 = 'Upper arrow: the exact acceleration. Lower, faded arrow: the short formula, which is approximate.';
export const COLLECT_LABEL = 'Collect the arrows';

/** Observation of activity 1: the two angles of zero acceleration come from the model. That the extended stop is the greatest and the folded one is not
 *  (for the rods up to about 3.79 cranks long) is checked for every rod the topic offers in tests/view.test.ts. */
const zeroDeg = zeroAcceleration(R_MM, L_MM, OMEGA)! / DEG;
export const OBSERVATION_1 = `The acceleration is greatest at the extended stop. At the folded stop it is smaller, but not zero. It is zero where the piston is fastest, at ${zeroDeg.toFixed(0)}° and ${(360 - zeroDeg).toFixed(0)}°.`;

/** The state of activity 2: which stop the crank is at, or neither. */
export type Stop = 'extended' | 'folded' | null;
export const stopOf = (deg: number): Stop => (Math.round(deg) % 360 === EXTENDED_DEG ? 'extended' : Math.round(deg) % 360 === FOLDED_DEG ? 'folded' : null);

/** Observation of activity 2 (K06-A002), after Collect at a stop. Sentences are cut to the sentence limit of KF3; every number is from the model. */
export function observation2(stop: 'extended' | 'folded'): string {
  const a = accelerationsAt(R_MM, L_MM, (stop === 'extended' ? EXTENDED_DEG : FOLDED_DEG) * DEG, OMEGA);
  if (a.status !== 'valid') return '';
  const total = formatAccel(lengthOf(a.aB!));
  return `At both stops the crank pin's acceleration is ${formatAccel(lengthOf(a.aA!))} m/s², toward the crank shaft. The rod adds a part of ${formatAccel(lengthOf(a.aBAn!))} m/s², along its own line, toward the crank pin. `
    + (stop === 'extended' ? `Here the two point the same way, so they add: ${total} m/s².` : `Here they point opposite ways, so they take from each other: ${total} m/s².`);
}

/** Observation of activity 3 (K06-A003) for one rod: the largest difference over a turn, from the model. */
export function observation3(lMm: number): string {
  const w = worstShortFormulaError(R_MM, lMm, OMEGA);
  return `With the ${lMm} mm rod the short formula is out by about ${(w.share * 100).toFixed(2)} % of r ω² at most. The longer the rod, the smaller the difference.`;
}

/** Exact sentences of the special states (topic SSOT 4). */
export function stateSentence(a: Accelerations): string {
  if (a.status === 'singular') return 'At this position the rod is at right angles to the stroke. The acceleration cannot be found from the diagram.';
  if (a.status === 'infeasible') return 'The crank cannot turn to this angle with these links.';
  if (a.status === 'invalid-input') return a.message ?? 'The values are not valid.';
  if (a.aB && Math.abs(a.aB[0]) < 0.005) return 'The slider is not changing speed at this instant. It is at its greatest speed.';
  return '';
}
/** The sentence for a piston that is at rest: only when its speed is zero, which the caller knows from K02. */
export const STOP_SENTENCES = {
  extended: 'The slider is still for this instant, and its acceleration is at its greatest here.',
  folded: 'The slider is still for this instant, but its acceleration is not zero. It is a little greater just before and just after this stop.'
} as const;

/** Whole-degree crank angle to the accelerations, for the preset rod or another one. */
export const at = (deg: number, lMm: number = L_MM): Accelerations => accelerationsAt(R_MM, lMm, deg * DEG, OMEGA);

/** Stage point (y down) of a model point given in mm (y up). */
export const toStage = (p: Vec): Vec => [p[0], -p[1]];
/** Joint positions in mm (y up) at a crank angle in degrees, or null when M04 has no pose there. */
export function poseAt(deg: number, lMm: number = L_MM): { A: Vec; B: Vec } | null {
  const q = queryAt(rigInput(R_MM, lMm), deg * DEG);
  return q.A && q.B ? { A: [q.A[0] * 1000, q.A[1] * 1000], B: [q.B[0] * 1000, q.B[1] * 1000] } : null;
}
export { formatAccel, formatSpeed };
