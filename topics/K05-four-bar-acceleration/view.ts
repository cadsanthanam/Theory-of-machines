// K05 Experiment: the numbers and sentences of the stage, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions come from M03 and velocities from K01 through model.ts; nothing is solved here. Every number in a sentence is formatted from the model.
import { fixedScale, formatAccel, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Scale, Vec } from '../../src/shared/kinematics/arrows';
import { queryAt } from '../M03-four-bar/model';
import { accelerationsAt, rigInput, rockerStopAngles } from './model';
import type { Accelerations } from './model';
export { formatAccel };

/** The preset rig (crank, coupler, rocker, frame in mm), open assembly: the same four-bar as K01 (topic SSOT 2.2 and 2.4). */
export const PRESET = [30, 60, 70, 80] as const;
export const FRAME_MM = PRESET[3];
export const DEG = Math.PI / 180;
/** Slow motion of Play (KV5). */
export const SLOW = 5;

/** The stage in its own units (1 unit = 1 mm of the rig), y down on the screen. The acceleration diagram sits at the right (KV4). */
export const STAGE = { x: -90, y: -168, w: 430, h: 258 } as const;
export const SCALE_BAR_AT: Vec = [75, 68];
export const shorterSide = Math.min(STAGE.w, STAGE.h);
/** Stage point (y down) of a model point given in mm (y up). */
export const toStage = (p: readonly [number, number]): Vec => [p[0], -p[1]];
/** The origin o of the acceleration diagram: left of K01's, so that the long names of the chips (aBAn 0.282) stay inside the stage at 320 px. */
// Reserve room below c and to the right of the short normal component at 320 px.
export const POLE: Vec = [165, -48];

/** Declared crank speeds (KV5, KD-7: drafts): 10 rad/s, and 20 rad/s for "Twice the speed". */
export const OMEGA = 10, OMEGA_TWICE = 20;
/** Activity 1 and 3 start at 90 degrees, activity 2 at the whole degree nearest the rocker end's stop (48.19 degrees). */
export const START_1 = 90, START_2 = 48, BUILD_DEG = 90;

export const badge = (playing: boolean, omega: number): string => (playing ? `Slow motion: 1/${SLOW} of real speed` : `Stopped view at a steady ${omega} rad/s`);
export const speedNote = (omega: number): string => `Shown for a crank speed of ${omega} rad/s`;
/** Screen rate of Play: the declared speed slowed 1/5, in degrees of crank per second of screen time. */
export const playRate = (omega: number): number => (omega / SLOW) / DEG;

export const INSTRUCTION_1 = 'Turn the crank. Then press Twice the speed.';
export const INSTRUCTION_2 = 'Turn the crank and watch the two parts at B.';
/** What the three kinds of arrow at B are, in words (their shapes carry the same meaning, KV1). */
export const LEGEND_2 = 'Dashed arrow: toward the pivot O4. Dotted arrow: along the path. Solid arrow: the sum, a_B.';
export const TWICE_LABEL = 'Twice the speed', NORMAL_LABEL = 'Normal speed', SUM_LABEL = 'Show the sum';

/** The model at a whole-degree crank angle. */
export const at = (deg: number, omega: number = OMEGA, alpha = 0): Accelerations => accelerationsAt(PRESET, deg * DEG, omega, alpha);

/** KV2: the longest arrow of activity 1 is the pin's acceleration at the doubled speed; of activity 2 the longest part or sum at B over a turn (3600 positions). */
export const longest1 = (): number => lengthOf(at(START_1, OMEGA_TWICE).aA!);
let cachedLongest2 = 0;
export function longest2(): number {
  if (cachedLongest2) return cachedLongest2;
  let m = 0;
  for (let i = 0; i < 3600; i++) {
    const a = accelerationsAt(PRESET, (2 * Math.PI * i) / 3600, OMEGA);
    if (a.status === 'valid') m = Math.max(m, lengthOf(a.aB!), lengthOf(a.aBn!), lengthOf(a.aBt!));
  }
  return (cachedLongest2 = m);
}
export const scale1 = (): Scale => fixedScale(longest1(), shorterSide);
export const scale2 = (): Scale => fixedScale(longest2(), shorterSide);

/** The two stops of the rocker end: crank angles in degrees, extended first (from the closed form of K01). */
export function stops(): { extended: number; folded: number } {
  const s = rockerStopAngles(PRESET);
  return { extended: s[0]! / DEG, folded: s[1]! / DEG };
}
/** The part along the path of a_B at each stop, m/s² (the figures of activity 2). */
export function stopParts(): { extended: number; folded: number } {
  const s = stops();
  return { extended: lengthOf(accelerationsAt(PRESET, s.extended * DEG, OMEGA).aBt!), folded: lengthOf(accelerationsAt(PRESET, s.folded * DEG, OMEGA).aBt!) };
}

/** Observation of activity 1: the pin's speed and direction, and the square law, from the model. */
export function observation1(twice: boolean): string {
  const one = formatAccel(lengthOf(at(START_1, OMEGA).aA!)), two = formatAccel(lengthOf(at(START_1, OMEGA_TWICE).aA!));
  const base = `The pin's speed never changes, but its direction does. Its acceleration points to the centre: ${one} m/s².`;
  return twice ? `${base} At twice the speed it is four times as large: ${two} m/s².` : base;
}
/** Observation of activity 2, after Show the sum. */
export function observation2(): string {
  const p = stopParts();
  return `Where the rocker end stops, the part toward the pivot vanishes. The part along the path does not. It is ${formatAccel(p.extended)} m/s² at one end of the swing and ${formatAccel(p.folded)} m/s² at the other.`;
}

/** Exact sentences of the special states (topic SSOT 4). Speed of B is omega4 times the rocker length. */
export function stateSentence(a: Accelerations): string {
  if (a.status === 'singular') return 'The coupler and the rocker lie in one line here, so their accelerations cannot be found.';
  if (a.status === 'infeasible') return 'The crank cannot turn to this angle with these links.';
  if (a.status === 'invalid-input') return a.message ?? 'The values are not valid.';
  if (a.omega4 !== undefined && Math.abs(a.omega4) * (PRESET[2] / 1000) < 0.005) return 'The rocker end is still for this instant, and it is still accelerating: it is about to turn back.';
  return '';
}
export const NO_PART_SENTENCE = 'There is no part toward the pivot, because the point is not moving.';

/** Joint positions in mm (y up) at a whole-degree crank angle, or null when M03 has no pose there. */
export function poseAt(deg: number): { A: Vec; B: Vec } | null {
  const q = queryAt(rigInput(PRESET), deg * DEG);
  return q.A && q.B ? { A: q.A, B: q.B } : null;
}
