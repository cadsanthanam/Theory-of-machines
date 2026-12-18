// K01 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions come from M03 through model.ts; nothing is solved here. Every number in a sentence is formatted from the model.
import { formatSpeed, fixedScale } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { queryAt } from '../M03-four-bar/model';
import { velocitiesAt, peakRockerEndSpeed, rigInput } from './model';
import type { Velocities } from './model';

/** The preset rig (crank, coupler, rocker, frame in mm), open assembly, declared crank speed 10 rad/s counter-clockwise (KV5, KD-7: drafts). */
export const PRESET = [30, 60, 70, 80] as const;
export const OMEGA = 10;
/** Slow motion of Play for the four-bar (KV5, `[New]`). */
export const SLOW = 5;
export const DEG = Math.PI / 180;
/** Station entry position (task K01-A001): 90 degrees, paused. */
export const START_DEG = 90;

/** The stage in its own units (1 unit = 1 mm of the rig), y down on the screen. The pole diagram sits at the right (KV4). */
export const STAGE = { x: -90, y: -168, w: 430, h: 258 } as const;
export const POLE: Vec = [235, -20];
export const SCALE_BAR_AT: Vec = [75, 68];
export const shorterSide = Math.min(STAGE.w, STAGE.h);

export interface CycleStats { readonly longest: number; readonly vA: number; readonly vBmin: number; readonly vBmax: number }
let cached: CycleStats | null = null;
/** KV2: the longest arrow over the full cycle, and the range of the rocker-end speed, from 3600 crank positions. */
export function cycleStats(): CycleStats {
  if (cached) return cached;
  let longest = 0, vBmin = Infinity;
  for (let i = 0; i < 3600; i++) {
    const v = velocitiesAt(PRESET, (2 * Math.PI * i) / 3600, OMEGA);
    if (v.status !== 'valid') continue;
    const sizes = [v.vA!, v.vB!, v.vBA!].map((p) => Math.hypot(p[0], p[1]));
    longest = Math.max(longest, ...sizes);
    vBmin = Math.min(vBmin, sizes[1]!);
  }
  const vA = PRESET[0] / 1000 * OMEGA, peak = peakRockerEndSpeed(PRESET, OMEGA)!;
  cached = { longest, vA, vBmin, vBmax: peak.speed };
  return cached;
}
export const stageScale = (): Scale => fixedScale(cycleStats().longest, shorterSide);

/** The text beside the scale bar (KV5). */
export const SPEED_NOTE = `Shown for a crank speed of ${OMEGA} rad/s`;
/** The badge of KV5: two named modes. */
export const badge = (playing: boolean): string => (playing ? `Slow motion: 1/${SLOW} of real speed` : `Stopped view at a steady ${OMEGA} rad/s`);

export const INSTRUCTION_1 = 'Turn the crank and watch the two arrows.';
export const INSTRUCTION_2 = 'Press Collect the arrows.';
export const COLLECT_LABEL = 'Collect the arrows';

/** Observation of activity 1 (task K01-A001): shown after the first turn. Numbers from the model. */
export function observation1(): string {
  const s = cycleStats();
  return `Each arrow stays at right angles to its own link. Pin A always moves at ${formatSpeed(s.vA)} m/s. The rocker end B changes between ${formatSpeed(s.vBmin)} and ${formatSpeed(s.vBmax)} m/s.`;
}
export const OBSERVATION_2 = 'The arrows close a triangle. The third side is how B moves as seen from A, and it is at right angles to the rod.';

/** Exact sentences of the special states (topic SSOT 4). The stop is announced where v_B shows as 0.00. */
export function stateSentence(v: Velocities): string {
  if (v.status === 'singular') return 'The coupler and the rocker lie in one line here, so their speeds cannot be found. No arrow is drawn for them.';
  if (v.status === 'infeasible') return 'The crank cannot turn to this angle with these links.';
  if (v.status === 'invalid-input') return v.message ?? 'The values are not valid.';
  if (v.vB && Math.hypot(v.vB[0], v.vB[1]) < 0.005) return 'The rocker end is still for this instant. The crank and the coupler are in one straight line.';
  return '';
}

/** Whole degrees of crank angle to the pose's velocities. */
export const at = (deg: number, u = 0.5): Velocities => velocitiesAt(PRESET, deg * DEG, OMEGA, u);

/** Turning rate of the crank during Play: the declared speed, slowed for viewing (KV5), in degrees per second of screen time. */
export const PLAY_DEG_PER_S = (OMEGA / SLOW) / DEG;

/** Stage point (y down) of a model point given in mm (y up). */
export const toStage = (p: readonly [number, number]): Vec => [p[0], -p[1]];
export const FRAME_MM = PRESET[3];

/** Joint positions in mm (y up) at a whole-degree crank angle, or null when M03 has no pose there. */
export function poseAt(deg: number): { A: Vec; B: Vec } | null {
  const q = queryAt(rigInput(PRESET), deg * DEG);
  return q.A && q.B ? { A: q.A, B: q.B } : null;
}
