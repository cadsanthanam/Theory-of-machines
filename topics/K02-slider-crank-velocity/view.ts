// K02 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions come from M04 through model.ts; nothing is solved here. Every number in a sentence is formatted from the model.
import { fixedScale, formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { queryAt } from '../M04-single-slider-crank-inversions/model';
import { peakPistonSpeed, rigInput, velocitiesAt } from './model';
import type { Velocities } from './model';

/** The preset rig (crank and rod in mm), in line, declared crank speed 100 rad/s anticlockwise (KV5, KD-7: draft). */
export const R_MM = 40, L_MM = 140, OMEGA = 100;
/** Slow motion of Play for the slider-crank: 1/20 (KV5). */
export const SLOW = 20;
export const DEG = Math.PI / 180;
/** Activity 1 starts at the extended stop; activities 2 and 3 at 75 degrees, the fastest point found at station 2.2 (KS9). */
export const START_DEG = 0, FAST_DEG = 75;

/** The stage in its own units (1 unit = 1 mm of the rig), y down on the screen; the pole diagram sits at the right (KV4). */
export const STAGE = { x: -100, y: -125, w: 500, h: 250 } as const;
export const POLE: Vec = [310, 0];
export const SCALE_BAR_AT: Vec = [-90, 106];
export const shorterSide = Math.min(STAGE.w, STAGE.h);

export interface CycleStats { readonly longest: number; readonly vA: number; readonly vBmax: number; readonly thetaMaxDeg: number }
let cached: CycleStats | null = null;
/** KV2: the longest arrow over the full cycle (pin, piston, piston relative to pin), from 3600 crank positions. */
export function cycleStats(): CycleStats {
  if (cached) return cached;
  let longest = 0;
  for (let i = 0; i < 3600; i++) {
    const v = velocitiesAt(R_MM, L_MM, (2 * Math.PI * i) / 3600, OMEGA);
    if (v.status !== 'valid') continue;
    longest = Math.max(longest, lengthOf(v.vA!), lengthOf(v.vB!), lengthOf(v.vBA!));
  }
  const peak = peakPistonSpeed(R_MM, L_MM, OMEGA)!;
  cached = { longest, vA: (R_MM / 1000) * OMEGA, vBmax: peak.speed, thetaMaxDeg: peak.theta / DEG };
  return cached;
}
export const stageScale = (): Scale => fixedScale(cycleStats().longest, shorterSide);

export const SPEED_NOTE = `Shown for a crank speed of ${OMEGA} rad/s`;
export const badge = (playing: boolean): string => (playing ? `Slow motion: 1/${SLOW} of real speed` : `Stopped view at a steady ${OMEGA} rad/s`);
/** Screen rate of Play: the declared speed slowed 1/20, in degrees of crank per second of screen time. */
export const PLAY_DEG_PER_S = (OMEGA / SLOW) / DEG;

export const INSTRUCTION_1 = "Turn the crank and watch the piston's arrow.";
export const INSTRUCTION_2 = 'Press Collect the arrows.';
export const COLLECT_LABEL = 'Collect the arrows';
/** The speed bar of activity 1 (task K02-A001): 0 to this many m/s, with one fixed notch at the pin's speed. */
export const BAR_MAX = 5;

/** Observation of activity 1 (K02-A001), shown after the first move. */
export const OBSERVATION_1 = 'The piston stops at both ends of its stroke. The crank pin never changes speed.';
/** Observation of activity 2 (K02-A002), from the model at the crank angle shown (default: the fastest piston, 75 degrees). The "slider's side is longer" explanation is given only where it is true. */
export function observation2(deg: number = FAST_DEG): string {
  const v = velocitiesAt(R_MM, L_MM, deg * DEG, OMEGA);
  if (v.status !== 'valid') return '';
  // the corner a of the triangle, between the pin's side (back to o) and the rod's side
  const corner = Math.round(Math.acos(-(v.vA![0] * v.vBA![0] + v.vA![1] * v.vBA![1]) / (lengthOf(v.vA!) * lengthOf(v.vBA!) || 1)) / DEG);
  const slider = lengthOf(v.vB!), pin = lengthOf(v.vA!);
  if (slider > pin) return `In the triangle the slider's side is longer than the pin's: ${formatSpeed(slider)} against ${formatSpeed(pin)} m/s. The pin's side and the rod's side meet at ${corner}°. The slider's side lies opposite this corner, the largest in the triangle, so it is the longest side.`;
  return `In the triangle the slider's side is ${formatSpeed(slider)} m/s and the pin's is ${formatSpeed(pin)} m/s. Turn the crank to about ${FAST_DEG}° to see the slider's side the longer.`;
}

/** Exact sentences of the special states (topic SSOT 4). */
export function stateSentence(v: Velocities): string {
  if (v.status === 'singular') return 'At this position the rod is at right angles to the stroke. The speed of the rod cannot be found from the triangle.';
  if (v.status === 'infeasible') return 'The crank cannot turn to this angle with these links.';
  if (v.status === 'invalid-input') return v.message ?? 'The values are not valid.';
  if (v.vB && Math.abs(v.vB[0]) < 0.005) return 'The slider is still for this instant. It is at the end of its stroke.';
  if (v.omega3 !== undefined && Math.abs(v.omega3) < 0.005) return 'At this crank angle the rod is not turning. The slider and the crank pin move at the same speed.';
  return '';
}

/** Whole-degree crank angle to the velocities. */
export const at = (deg: number): Velocities => velocitiesAt(R_MM, L_MM, deg * DEG, OMEGA);

/** Stage point (y down) of a model point given in mm (y up). */
export const toStage = (p: Vec): Vec => [p[0], -p[1]];
/** Joint positions in mm (y up) at a crank angle in degrees, or null when M04 has no pose there. */
export function poseAt(deg: number): { A: Vec; B: Vec } | null {
  const q = queryAt(rigInput(R_MM, L_MM), deg * DEG);
  return q.A && q.B ? { A: [q.A[0] * 1000, q.A[1] * 1000], B: [q.B[0] * 1000, q.B[1] * 1000] } : null;
}
