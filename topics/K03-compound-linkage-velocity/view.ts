// K03 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions and velocities come from model.ts (M05 positions); nothing is solved here. Every number in a sentence is formatted from the model.
import { fixedScale, formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { cslRun } from '../M05-quick-return-mechanisms/model';
import { PRESET, PRESET_OMEGA, peakRamSpeeds, toParams, topSpeedRatio, velocitiesAt } from './model';
import type { Velocities } from './model';

export const DEG = Math.PI / 180;
/** The declared speed, 30 rev/min (KD-7: draft), shown by Play in real time (KV5: crank and slotted lever, one turn in 2 s). */
export const OMEGA = PRESET_OMEGA;
export const PLAY_DEG_PER_S = OMEGA / DEG;
export const START_1 = 30, START_3 = 90;

/** The stage in its own units (1 unit = 1 mm of the rig, y down on the screen): the lever pivot O at the origin, the crank centre above it, the ram rail to the right. */
export const STAGE = { x: -250, y: -385, w: 700, h: 430 } as const;
export const CRANK_CENTRE: Vec = [0, -PRESET.dMm];
export const SCALE_BAR_AT: Vec = [200, 12];
/** The two ends of the ram's rail along x, in stage units. */
export const RAIL_MM = [170, 360] as const;
export const shorterSide = Math.min(STAGE.w, STAGE.h);
export const toStage = (p: Vec): Vec => [p[0] * 1000, -p[1] * 1000];

export const at = (deg: number): Velocities => velocitiesAt(PRESET, deg * DEG, OMEGA);

export interface CycleStats { readonly pin: number; readonly longest: number; readonly cut: { speed: number; deg: number }; readonly back: { speed: number; deg: number }; readonly timeRatio: number; readonly topRatio: number; readonly meanCut: number; readonly meanBack: number }
let cached: CycleStats | null = null;
/** KV2: the longest arrow of activities 2 and 3 over the full cycle (pin, rod pin P, ram), from 3600 crank positions; and the figures of activity 3. */
export function cycleStats(): CycleStats {
  if (cached) return cached;
  let longest = 0;
  for (let i = 0; i < 3600; i++) {
    const v = velocitiesAt(PRESET, (2 * Math.PI * i) / 3600, OMEGA);
    if (v.status !== 'valid') continue;
    longest = Math.max(longest, lengthOf(v.vB!), lengthOf(v.vP!), Math.abs(v.vR!));
  }
  const peaks = peakRamSpeeds(PRESET, OMEGA)!, run = cslRun(toParams(PRESET, OMEGA));
  if (!('ratio' in run.timing)) throw new Error('K03 view: the preset has distinct strokes');
  cached = { pin: (PRESET.rMm / 1000) * OMEGA, longest, cut: { speed: peaks.cut.speed, deg: peaks.cut.theta / DEG }, back: { speed: peaks.back.speed, deg: peaks.back.theta / DEG },
    timeRatio: run.timing.ratio, topRatio: topSpeedRatio(PRESET), meanCut: Math.abs(run.timing.meanCutVelocity), meanBack: run.timing.meanReturnVelocity };
  return cached;
}
/** Activity 1 draws the pin and its two parts only: its scale is set by the pin's speed. Activities 2 and 3 share the scale of the longest arrow of the cycle. */
export const scale1 = (): Scale => fixedScale(cycleStats().pin, shorterSide);
export const scale23 = (): Scale => fixedScale(cycleStats().longest, shorterSide);

export const SPEED_NOTE = `Shown for a crank speed of 30 rev/min (${OMEGA.toFixed(2)} rad/s)`;
export const badge = (playing: boolean): string => (playing ? `Real speed: one turn in ${Math.round((2 * Math.PI) / OMEGA)} s` : 'Stopped view at a steady 30 rev/min');

export const INSTRUCTION_1 = "Turn the crank and watch the pin's arrow split in two.";
export const INSTRUCTION_2 = 'Press Next link to follow the speed to the ram.';
export const INSTRUCTION_3 = 'Press Play and watch one full turn. Or drag the crank round.';
export const LEGEND_1 = 'S: along the slot. T: across the slot.';
export const NEXT_LINK = ['Next link: the lever point', 'Next link: the rod pin P', 'Next link: the ram'] as const;
export const LINK_NAMES = ['the lever point under the pin', 'the rod pin P', 'the ram'] as const;

/** Observation of activity 1 (K03-A001), shown after the first move. Two sentences (KF3). */
export const OBSERVATION_1 = 'Only the part across the slot turns the lever. Where the pin moves straight along the slot, the lever stops.';
/** The special state of the lever at rest (SSOT 4): the pin moves straight along the slot. */
export const REST_SENTENCE = 'The lever is still for this instant. The pin is moving straight along the slot.';
export function stateSentence(v: Velocities): string {
  if (v.status === 'invalid-input') return v.message ?? 'The values are not valid.';
  if (v.across !== undefined && Math.abs(v.across) < 0.005) return REST_SENTENCE;
  return '';
}
/** What the arrows of each press of Next link mean, from the model at the angle shown. Returns the sentence for press 1, 2 or 3. */
export function linkSentence(press: number, v: Velocities): string {
  if (v.status !== 'valid') return '';
  if (press === 1) return `The lever point under the pin moves at ${formatSpeed(Math.abs(v.across!))} m/s, at right angles to the lever.`;
  if (press === 2) return `The rod pin P moves at ${formatSpeed(lengthOf(v.vP!))} m/s, at right angles to the lever.`;
  return `The ram moves at ${formatSpeed(Math.abs(v.vR!))} m/s, ${v.vR! < 0 ? 'cutting' : v.vR! > 0 ? 'returning' : 'not moving'}.`;
}
/** Observation of activity 3 (K03-A003), from the model: shown once both strokes have been seen at their greatest speed. */
export function observation3(): string {
  const c = cycleStats();
  return `Top speed on the cut ${formatSpeed(c.cut.speed)} m/s, on the return ${formatSpeed(c.back.speed)} m/s: ${c.topRatio.toFixed(2)} times as fast. The cut takes ${c.timeRatio.toFixed(2)} times as long as the return.`;
}
/** The crank angle (degrees) of the greatest cutting and return speed, and the one-sided window within which the learner counts as having seen it (one slider step either side). */
export const peakDegs = () => { const c = cycleStats(); return { cut: c.cut.deg, back: c.back.deg }; };

/** True when the angle `peak` lies on the short arc between two successive crank angles (degrees): the learner has passed it, by a step, a drag or Play. */
export const passed = (a: number, b: number, peak: number): boolean => {
  const wrap = (x: number) => ((x % 360) + 360) % 360, d = wrap(b - a), p = wrap(peak - a);
  if (d === 0) return false; // no move, nothing passed
  // within a degree and a half of the peak counts as at it (the slider moves in whole degrees); a short step counts as passing when the peak lies between the two angles
  if (Math.abs(wrap(b - peak + 180) - 180) <= 1.5) return true;
  return d <= 180 ? p <= d : wrap(a - peak) <= wrap(a - b);
};
