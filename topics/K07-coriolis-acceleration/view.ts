// K07 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions and accelerations come from model.ts (K03 velocities over M05 positions); nothing is solved here. Every number in a sentence is formatted from the model.
import { fixedScale, formatAccel, formatSpeed } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { PRESET, PRESET_OMEGA } from '../K03-compound-linkage-velocity/model';
import { ARM_CASES, accelerationsAt, armAccel, coriolisZeros, peakCoriolis } from './model';
import type { Accelerations, ArmCase } from './model';

export const DEG = Math.PI / 180;
/** The declared speed of the shaper, 30 rev/min (KD-7: draft), shown by Play in real time (KV5: crank and slotted lever, one turn in 2 s). Only the shaper of activity 3 plays. */
export const OMEGA = PRESET_OMEGA;
export const PLAY_DEG_PER_S = OMEGA / DEG;
export const START_3 = 30;

/** One stage for all three activities, in its own units (1 unit = 1 mm of the rig, y down on the screen). The shaper has its lever pivot O at the origin and the crank centre above it; the plain arm is drawn on the same stage. */
export const STAGE = { x: -250, y: -440, w: 700, h: 500 } as const;
export const shorterSide = Math.min(STAGE.w, STAGE.h);
export const CRANK_CENTRE: Vec = [0, -PRESET.dMm];
export const SCALE_BAR_AT: Vec = [200, 20];
export const SCALE_BAR_V_AT: Vec = [200, -10];
/** The two ends of the shaper's ram rail along x, in stage units. */
export const RAIL_MM = [170, 360] as const;
export const toStage = (p: Vec): Vec => [p[0] * 1000, -p[1] * 1000];

/** The plain arm: pivot and angle on the stage (the arm points up and to the right), 350 mm long. The block sits `rho` metres out. */
export const ARM = { pivot: [-150, -130] as Vec, angleDeg: 25, lengthMm: 350 } as const;
export const armDir = (): { e: Vec; t: Vec } => { const a = ARM.angleDeg * DEG; return { e: [Math.cos(a), Math.sin(a)], t: [-Math.sin(a), Math.cos(a)] }; };
/** Stage point of the block of the arm (stage units, y down). */
export const blockAt = (rho: number): Vec => { const { e } = armDir(); return [ARM.pivot[0] + e[0] * rho * 1000, ARM.pivot[1] - e[1] * rho * 1000]; };

export const at3 = (deg: number, reversed = false): Accelerations => accelerationsAt(PRESET, deg * DEG, reversed ? -OMEGA : OMEGA);

export interface CycleStats { readonly longest: number; readonly coriolisMax: number; readonly zeros: readonly number[]; readonly zerosAtRest: readonly number[]; readonly zerosNoSlide: readonly number[]; readonly cutPeak: { size: number; deg: number }; readonly returnPeak: { size: number; deg: number } }
let cached: CycleStats | null = null;
/** KV2: the longest arrow over the full cycle (the pin's acceleration and every part), from 3600 crank positions; and the figures of activity 3. */
export function cycleStats(): CycleStats {
  if (cached) return cached;
  let longest = 0, coriolisMax = 0;
  for (let i = 0; i < 3600; i++) {
    const a = accelerationsAt(PRESET, (2 * Math.PI * i) / 3600, OMEGA);
    if (a.status !== 'valid') continue;
    longest = Math.max(longest, Math.hypot(a.aB![0], a.aB![1]), a.towardO!, Math.abs(a.path!), Math.abs(a.slide!), Math.abs(a.coriolis!));
    coriolisMax = Math.max(coriolisMax, Math.abs(a.coriolis!));
  }
  const zeros = coriolisZeros(PRESET, OMEGA);
  const rest = zeros.filter((d) => Math.abs(at3(d).omegaL!) < 1e-6), still = zeros.filter((d) => Math.abs(at3(d).s!) < 1e-6);
  const cutPeak = peakCoriolis(PRESET, OMEGA, 0, 90)!, returnPeak = peakCoriolis(PRESET, OMEGA, 180, 360)!;
  cached = { longest, coriolisMax, zeros, zerosAtRest: rest, zerosNoSlide: still, cutPeak, returnPeak };
  return cached;
}
export const scaleArmA = (): Scale => fixedScale(armAccel(ARM_CASES[0]!).size, shorterSide);
export const scaleArmV = (): Scale => fixedScale(Math.abs(ARM_CASES[0]!.s), shorterSide);
export const scale3 = (): Scale => fixedScale(cycleStats().longest, shorterSide);

export const SPEED_NOTE = `Shown for a crank speed of 30 rev/min (${OMEGA.toFixed(2)} rad/s) and an arm speed of 2 rad/s`;
export const badge = (playing: boolean): string => (playing ? `Real speed: one turn in ${Math.round((2 * Math.PI) / OMEGA)} s` : 'Stopped view at a steady speed');

export const INSTRUCTION_1 = 'Point the Coriolis arrow on the block, then press Check. Four cases.';
export const INSTRUCTION_2 = 'Press Next reason.';
export const INSTRUCTION_3 = 'Turn the crank and watch the Coriolis arrow at the block.';
export const CHOICES = ['Along the arm, outward', 'Along the arm, inward', 'Across the arm, on its anticlockwise side', 'Across the arm, on its clockwise side'] as const;
/** The index of the right choice for a case: the Coriolis part is always across the arm; the side follows the two signs. */
export const rightChoice = (c: ArmCase): number => (armAccel(c).side === 'anticlockwise' ? 2 : 3);
export const caseLabel = (c: ArmCase): string => `Arm turning ${c.omega > 0 ? 'anticlockwise' : 'clockwise'}, block sliding ${c.s > 0 ? 'outward' : 'inward'}`;
export const caseSentence = (c: ArmCase): string => `The arm turns ${c.omega > 0 ? 'anticlockwise' : 'clockwise'} at ${Math.abs(c.omega)} rad/s and the block slides ${c.s > 0 ? 'outward' : 'inward'} at ${formatSpeed(c.s)} m/s.`;
export const WRONG_1 = 'Not yet. Turn the slide arrow a quarter turn the way the arm is turning.';
export const RIGHT_1 = 'Right. It points across the arm.';
/** Observation of activity 1 (K07-A001), shown after the fourth case. From the model. */
export function observation1(): string {
  const c = ARM_CASES[0]!, a = armAccel(c);
  return `Turn the slide arrow a quarter turn the way the arm is turning: that is its direction. The size is 2 × ${Math.abs(c.omega)} × ${formatSpeed(c.s)} = ${formatAccel(a.size)} m/s² in all four cases.`;
}
/** Observation of activity 2 (K07-A002): one omega v and one more omega v. */
export function reasonSentence(press: number): string {
  const a = armAccel(ARM_CASES[0]!);
  if (press === 1) return `One ω × s = ${formatAccel(a.half)} m/s² because the slide arrow is being turned with the arm.`;
  if (press >= 2) return `One more ω × s because, further out, the arm carries the block faster. Together 2 ω s = ${formatAccel(a.size)} m/s².`;
  return '';
}
export const REASON_NEXT = ['Next reason', 'Next reason', 'Both reasons shown'] as const;

export const NO_SLIDE = 'The block is not sliding at this instant, so there is no Coriolis part.';
export const NO_TURN = 'The lever is not turning at this instant, so there is no Coriolis part.';
export const REVERSED = 'The block slides the other way and the lever turns the other way. The Coriolis part is the same.';
export function stateSentence(a: Accelerations): string {
  if (a.status === 'invalid-input') return a.message ?? 'The values are not valid.';
  if (Math.abs(a.omegaL!) < 0.005) return NO_TURN;
  if (Math.abs(a.s!) < 0.005) return NO_SLIDE;
  return '';
}
/** Observation of activity 3 (K07-A003), from the model: the zeros of the Coriolis part, counted. */
export function observation3(): string {
  // the SSOT sentence has 21 words (KF3 allows 20), so it is cut in two; every count is the model's
  const c = cycleStats(), times = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'];
  const n = c.zeros.length, rest = times[c.zerosAtRest.length] ?? `${c.zerosAtRest.length} times`, still = times[c.zerosNoSlide.length] ?? `${c.zerosNoSlide.length} times`;
  return `The Coriolis part is zero ${times[n] ?? `${n} times`} in a turn. ${rest.charAt(0).toUpperCase() + rest.slice(1)} the lever stops, and ${still} the block stops sliding.`;
}
export const peakSentence = (): string => { const c = cycleStats(); return `Greatest on the cutting side ${formatAccel(c.cutPeak.size)} m/s², on the return side ${formatAccel(c.returnPeak.size)} m/s².`; };
