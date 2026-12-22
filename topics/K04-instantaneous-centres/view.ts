// K04 Experiment: the numbers and sentences of the stages, with no drawing and no React (topic SSOT 3.2 and 4).
// Positions come from M03 and M04 through model.ts; nothing is solved here. Every number in a sentence is formatted from the model.
import { queryAt as queryFourBar } from '../M03-four-bar/model';
import { queryAt as querySlider } from '../M04-single-slider-crank-inversions/model';
import { formatSpeed } from '../../src/shared/kinematics/arrows';
import { clampCentres, engineCentres, fourBarCentres, wheelAt } from './model';
import type { ClampCentres, FourBarCentres, Vec } from './model';
export { formatSpeed };
export const DEG = Math.PI / 180;

/** Wheel (activity 1) `[New]`: radius 100 mm, centre moving at 1.00 m/s, so 10 rad/s, rolling without slip. */
export const WHEEL_R = 0.1, WHEEL_V = 1;
/** The wheel's stage in mm (y down): the ground at y = 0, the centre at height R, the top at 2 R. The learner rolls it by whole degrees of turn. */
export const STAGE_W = { x: -260, y: -245, w: 580, h: 300 } as const;
export const ROLL_MIN = -75, ROLL_MAX = 75;
/** Centre of the wheel on the stage (mm) after it has turned phi degrees: it rolls R phi to the right. */
export const wheelCentre = (phiDeg: number): Vec => [WHEEL_R * 1000 * phiDeg * DEG, -WHEEL_R * 1000];

/** Engine (activity 2): crank 40 mm, rod 140 mm at 100 rad/s, started at 60 degrees; 90 degrees shows the parallel lines. */
export const ENGINE = { r: 40, l: 140, omega: 100 } as const;
export const BUILD_DEGS = [60, 90] as const;
/** The engine's stage in mm (y down): tall enough for the crossing point at 60 degrees (270 mm above the crank shaft). */
export const STAGE_E = { x: -100, y: -325, w: 500, h: 445 } as const;
export const SCALE_BAR_E: Vec = [-90, 92];

/** Four-bar (activity 3): preset 30/60/70/80 mm (crank, coupler, rocker, frame; topic SSOT 2.2) at 10 rad/s, started at 300 degrees (K04-W2). */
export const FOUR = [30, 60, 70, 80] as const;
export const FOUR_OMEGA = 10, START_3 = 300;
/** The four-bar's stage in mm (y down): the crank shaft O2 at the origin, the frame line along x. */
export const FOUR_STAGE = { x: -90, y: -168, w: 430, h: 258 } as const;

export const INSTRUCTION_1 = 'Roll the wheel. Then press Measure from the contact point.';
export const INSTRUCTION_3 = "Press Extend the rod's line to the frame line.";
export const MEASURE_LABEL = 'Measure from the contact point', EXTEND_LABEL = "Extend the rod's line";
export const speedNote = (omega: number): string => `Shown for a turning speed of ${omega} rad/s`;
export const badge = (omega: number): string => `Stopped view at a steady ${omega} rad/s`;

/** Observation of activity 1 (K04-A001): from the wheel model. Three short sentences (KF3). */
export function observation1(): string {
  const w = wheelAt(WHEEL_R, WHEEL_V)!;
  return `Every point of the wheel moves at the wheel's turning speed times its distance from the contact point. ${w.omega} rad/s × ${w.side.distance.toFixed(3)} m = ${formatSpeed(w.side.speed)} m/s at the rim point level with the centre. ${w.omega} rad/s × ${w.top.distance.toFixed(3)} m = ${formatSpeed(w.top.speed)} m/s at the top.`;
}
export const STILL_SENTENCE = 'The contact point is still for this instant, though the wheel is moving.';

/** The sentence after Compare in activity 2 comes from build.ts; the parallel case is the kit's refusal. */
export const PARALLEL_SENTENCE = 'Your two lines are parallel. They never cross: the rod is not turning at this instant.';

/** Observation of activity 3 (K04-A003), from the model, and the states. */
export function observation3(c: FourBarCentres): string {
  if (c.status === 'at-infinity') return "The rod's line and the frame line never cross: the crank and the rocker turn at the same speed.";
  if (c.status !== 'valid') return '';
  return `Rocker turning speed / crank turning speed = ${c.d12!.toFixed(1)} / ${c.d14!.toFixed(1)} = ${c.ratio!.toFixed(2)}. ${c.sameSense ? 'They turn the same way.' : 'They turn opposite ways.'}`;
}
export function state3(c: FourBarCentres, onStage: boolean): string {
  if (c.status === 'infeasible') return 'The crank cannot turn to this angle with these links.';
  if (c.status === 'invalid-input' || c.status === 'singular') return c.message ?? 'The values are not valid.';
  if (c.status === 'valid' && !onStage) return `The crossing point is off the page, ${Math.abs(c.I24!).toFixed(0)} mm from O2.`;
  return '';
}
export const at3 = (deg: number): FourBarCentres => fourBarCentres(FOUR, deg * DEG, FOUR_OMEGA);
/** True when the crossing point on the frame line is inside the four-bar stage (with a margin of 10 mm). */
export const onFourStage = (x: number): boolean => x >= FOUR_STAGE.x + 10 && x <= FOUR_STAGE.x + FOUR_STAGE.w - 10;

/** Joint positions in mm (y up), or null when M03 or M04 has no pose there. */
export function engineHandles(deg: number): { A: Vec; B: Vec } | null {
  const q = querySlider({ r: ENGINE.r / 1000, l: ENGINE.l / 1000, e: 0, branch: 1 }, deg * DEG);
  return q.A && q.B ? { A: [q.A[0] * 1000, q.A[1] * 1000], B: [q.B[0] * 1000, q.B[1] * 1000] } : null;
}
export const engineAt = (deg: number) => engineCentres(ENGINE.r, ENGINE.l, deg * DEG, ENGINE.omega);
export function fourPose(deg: number): { A: Vec; B: Vec } | null {
  const q = queryFourBar({ lengthsMm: FOUR, groundIndex: 4, inputIndex: 1, branch: 1, couplerU: 0.5, couplerV: 0 }, deg * DEG);
  return q.A && q.B ? { A: q.A, B: q.B } : null;
}
export const toStage = (p: readonly [number, number]): Vec => [p[0], -p[1]];

/* ---------- toggle clamp (Concepts C7): two still pictures ---------- */
/** Handle angles of the two pictures, degrees from the stop: about the middle of the swing, and the three pins in one line. */
export const CLAMP_DEGS = [55, 5] as const;
/** The stage of both pictures in mm (y down), one scale for both. */
export const CLAMP_STAGE = { x: -130, y: -98, w: 292, h: 158 } as const;
export const clampAt = (handleDeg: number): ClampCentres => clampCentres(handleDeg * DEG);
export const clampTitle = (handleDeg: number): string => (handleDeg === 5 ? 'Handle and link in one line' : 'Handle part way') + ` (handle at ${handleDeg}°)`;
/** What the picture shows, from the model. The distances are measured from I24 to the two fixed pivots. */
export function clampSentence(c: ClampCentres): string {
  if (c.status !== 'valid') return 'The clamp has no position here.';
  const d12 = c.d12!.toFixed(1), d14 = c.d14!.toFixed(1), ratio = c.ratio!.toFixed(2);
  if (c.sameSense === undefined) return `I₂₄ is at O₂. Arm speed / handle speed = ${d12} / ${d14} = ${ratio}. The jaw does not move at this instant, although the handle does.`;
  return `I₂₄ is ${d12} mm from O₂ and ${d14} mm from O₄. Arm speed / handle speed = ${d12} / ${d14} = ${ratio}. The jaw moves ${c.jawPerDegree!.toFixed(1)} mm for each degree of the handle.`;
}
