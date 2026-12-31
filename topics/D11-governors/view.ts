// D11 view: turns the model's SI results into millimetres and rev/min for the drawing and the graph, holds the steps of the three
// activities, and words what they show. Every speed, radius, lift and class comes from model.ts; this file scales, places, rounds and words.
import {
  RAD_S_PER_REV_MIN, armHeight, hartnellControllingLineN, queryGovernor, radiusAtLift, solveGovernor, solveSleeveResponse, squaredSpeedShifts, travelGrid, weightN,
} from './model';
import type { GovernorInput, GovernorPoint, GovernorRun, HartnellInput, PorterInput, SleeveResponse, StabilityClass } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

export const rpmOf = (radPerS: number): number => radPerS / RAD_S_PER_REV_MIN;
export const radPerS = (rpm: number): number => rpm * RAD_S_PER_REV_MIN;
/** A rounded number with a true minus sign, and never "−0". */
export function fig(x: number, decimals = 0): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
const mm = (m: number) => m * 1000;
/** The model's data for a case that is known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function dataOf<T>(r: Outcome<T>): T {
  if (r.status !== 'valid') throw new Error('D11 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export const runOf = (p: GovernorInput): GovernorRun => dataOf(solveGovernor(p));
export const pointOf = (p: GovernorInput, radiusM: number): GovernorPoint => dataOf(queryGovernor(p, radiusM));

/** The governor of Activities 1 and 2, and the one of Activity 3 (its spring force is the learner's choice). */
export const PORTER: PorterInput = { governorType: 'porter', ballMassKg: 1.5, sleeveMassKg: 12, armLengthM: 0.25, radiusLowM: 0.15, radiusHighM: 0.2, sleeveFrictionN: 0 };
export const WATT_SAME_ARMS = { governorType: 'watt', ballMassKg: 1.5, armLengthM: 0.25, radiusLowM: 0.15, radiusHighM: 0.2 } as const;
export const HARTNELL: HartnellInput = { governorType: 'hartnell', ballMassKg: 2, sleeveMassKg: 5, ballArmM: 0.12, sleeveArmM: 0.08, fulcrumRadiusM: 0.12, springStiffnessNPerM: 20_000, springForceLowN: 1000, radiusLowM: 0.1, radiusHighM: 0.14, sleeveFrictionN: 0 };

/** Points of a balance-speed curve, in the units of the graph. */
export interface CurvePoint { readonly radiusMm: number; readonly rpm: number }
export const curve = (p: GovernorInput): readonly CurvePoint[] => travelGrid(p).map((r) => ({ radiusMm: mm(r), rpm: rpmOf(pointOf(p, r).equilibriumSpeed) }));
/** The fixed axes of the graph of each activity; they are never rescaled while the learner works. */
export const AXES = { porter: { radiusMm: [150, 200], rpm: [140, 260] }, hartnell: { radiusMm: [100, 140], rpm: [380, 500] } } as const;

// ── Activity 1: change the load ──────────────────────────────────────────────────────────────────────────────────────────
export const LOADS = [100, 50, 0] as const;
export type Load = (typeof LOADS)[number];
/** The drawn throttle link: wide open with the sleeve at the bottom, shut at the top, in a straight line between. It is only illustrative. */
export function loadState(load: Load) {
  const lift = runOf(PORTER).sleeveLiftM!, radiusM = radiusAtLift(PORTER, lift * (1 - load / 100)), q = pointOf(PORTER, radiusM);
  return { load, radiusM, liftM: q.liftM!, rpm: rpmOf(q.equilibriumSpeed), throttleOpen: load / 100 };
}
export function loadSentence(load: Load): string {
  const s = loadState(load), full = loadState(100);
  if (load === 100) return `At full load the throttle is wide open, the sleeve is on its bottom stop and the engine runs at ${fig(s.rpm)} rev/min.`;
  if (load === 50) return `At half load the balls move out, the sleeve rises ${fig(mm(s.liftM))} mm and the engine settles at ${fig(s.rpm)} rev/min.`;
  return `With no load the balls move out to the top stop, the sleeve rises ${fig(mm(s.liftM))} mm and the engine settles at ${fig(s.rpm)} rev/min instead of ${fig(full.rpm)}.`;
}
export type SpeedGuess = 'faster' | 'slower' | 'the same';
export const loadExplored = (chosen: readonly Load[]): boolean => LOADS.every((l) => chosen.includes(l));
export function loadFigures() {
  const r = runOf(PORTER), w = runOf(WATT_SAME_ARMS);
  return {
    range: `Range: ${fig(rpmOf(r.speedRange), 1)} rev/min. Sensitiveness: ${fig(r.sensitiveness!, 3)}.`,
    watt: `Watt governor with the same arms: ${fig(rpmOf(w.speedLow), 1)} to ${fig(rpmOf(w.speedHigh), 1)} rev/min.`,
    wattSays: 'Without the heavy sleeve the same arms would run three times slower.',
    throttle: 'The throttle link here is a simple drawing: wide open at the bottom, shut at the top. A real engine’s speed also depends on how its torque changes.',
    flywheel: 'A heavier flywheel? It evens the speed inside each cycle. It cannot bring the average speed back.',
  };
}

// ── Activity 2: the sticky sleeve ────────────────────────────────────────────────────────────────────────────────────────
export const SPEED_RANGE = { min: 150, max: 260, step: 1 } as const;
export const FRICTION_N = 20;
export const sticky = (frictionOn: boolean): PorterInput => ({ ...PORTER, sleeveFrictionN: frictionOn ? FRICTION_N : 0 });

export interface StickyState {
  readonly frictionOn: boolean;
  readonly rpm: number;
  readonly radiusM: number;
  readonly response: SleeveResponse | null;
  /** The sentence about the first rise and the first fall after it, once seen. */
  readonly rose: string;
  readonly fell: string;
}
export const START_RADIUS_M = 0.175, START_RPM = 212;
export const stickyStart = (frictionOn = true): StickyState => ({ frictionOn, rpm: START_RPM, radiusM: START_RADIUS_M, response: null, rose: '', fell: '' });
const moved = (from: number, to: number) => Math.abs(to - from) > 1e-9;

/** One committed speed: the sleeve starts from where the last case left it. */
export function stickyStep(s: StickyState, rpm: number): StickyState {
  const p = sticky(s.frictionOn), response = dataOf(solveSleeveResponse({ ...p, currentRadiusM: s.radiusM, speedRadPerS: radPerS(rpm) }));
  const before = pointOf(p, s.radiusM), up = response.newRadiusM > s.radiusM && moved(s.radiusM, response.newRadiusM), down = response.newRadiusM < s.radiusM && moved(s.radiusM, response.newRadiusM);
  return {
    ...s, rpm, radiusM: response.newRadiusM, response,
    rose: s.rose || !up || !s.frictionOn ? s.rose : `Going up, the sleeve did not move until ${fig(rpmOf(before.riseSpeed!))} rev/min.`,
    fell: s.fell || !down || !s.rose ? s.fell : `Coming down, it stayed put until ${fig(rpmOf(before.fallSpeed!.valueSI!))} rev/min.`,
  };
}
export const stickyExplored = (s: StickyState): boolean => !!s.rose && !!s.fell;
/** The band at the starting radius, said once both ways have been seen. */
export function bandSentence(): string {
  const q = pointOf(sticky(true), START_RADIUS_M);
  return `At ${fig(mm(START_RADIUS_M))} mm the sleeve does not move at all between ${fig(rpmOf(q.fallSpeed!.valueSI!))} and ${fig(rpmOf(q.riseSpeed!))} rev/min.`;
}
/** What the last committed speed did, in words. */
export function stateSentence(s: StickyState): string {
  const r = s.response, to = () => `${fig(mm(s.radiusM))} mm`, lift = () => `${fig(mm(r!.liftM!))} mm`;
  if (!r) return s.frictionOn ? 'The sleeve stays put: friction holds it.' : 'The balls stay where they are: this is their speed.';
  if (!s.frictionOn && r.state === 'rose') return `Without friction the sleeve follows every change of speed. The balls move out to ${to()} and the sleeve rises to ${lift()}.`;
  if (!s.frictionOn && r.state === 'fell') return `Without friction the sleeve follows every change of speed. The balls move in to ${to()} and the sleeve falls to ${lift()}.`;
  const says = {
    'held-by-friction': 'The sleeve stays put: friction holds it.', 'in-balance': 'The balls stay where they are: this is their speed.',
    rose: `The balls move out to ${to()} and the sleeve rises to ${lift()}.`, fell: `The balls move in to ${to()} and the sleeve falls to ${lift()}.`,
    'at-upper-stop': 'The balls are out as far as they can go: the sleeve is on its top stop.', 'at-lower-stop': 'The balls are in as far as they can go: the sleeve rests on its bottom stop.',
    'unstable-balance': 'The balls balance here, but any change in speed sends them to a stop.', 'neutral-balance': 'The balls can rest anywhere at this speed.',
  } as const;
  return says[r.state];
}
export const description = (radiusM: number, liftM: number, rpm: number, holding: boolean): string =>
  `Balls ${fig(mm(radiusM))} mm from the spindle, sleeve raised ${fig(mm(liftM))} mm, ${fig(rpm)} rev/min${holding ? ', friction holding the sleeve' : ''}.`;
export function bandFigures() {
  const q = pointOf(sticky(true), START_RADIUS_M), low = pointOf(sticky(true), PORTER.radiusLowM);
  return {
    band: `Dead band at ${fig(mm(START_RADIUS_M))} mm: ${fig(rpmOf(q.deadBand!.valueSI!), 1)} rev/min, ${fig(q.deadBandShare!.valueSI!, 3)} of the average speed. For this governor the share is the same wherever the balls are.`,
    stop: `On the bottom stop the rising speed is ${fig(rpmOf(low.riseSpeed!), 1)} rev/min and the falling speed ${fig(rpmOf(low.fallSpeed!.valueSI!), 1)} rev/min.`,
    stopSays: 'On the bottom stop the sleeve cannot fall anyway, so the lower speed is only seen once the sleeve has lifted.',
  };
}
/** The two curves of the band, drawn with the gap between them shaded. */
export const bandCurves = (): { readonly rise: readonly CurvePoint[]; readonly fall: readonly CurvePoint[] } => {
  const p = sticky(true), at = travelGrid(p);
  return { rise: at.map((r) => ({ radiusMm: mm(r), rpm: rpmOf(pointOf(p, r).riseSpeed!) })), fall: at.map((r) => ({ radiusMm: mm(r), rpm: rpmOf(pointOf(p, r).fallSpeed!.valueSI!) })) };
};

// ── Activity 3: set the spring ───────────────────────────────────────────────────────────────────────────────────────────
/** The middle setting is the model's own isochronous force, not a rounded copy of it. */
export const springSettings = (): readonly number[] => [1000, runOf(HARTNELL).isochronousSpringForceN!, 1500];
export const settingName = (forceN: number): string => (forceN === springSettings()[1] ? `${fig(forceN)} N (isochronous)` : `${fig(forceN)} N`);
export const spring = (forceN: number): HartnellInput => ({ ...HARTNELL, springForceLowN: forceN });
export function springSentence(forceN: number): string {
  const r = runOf(spring(forceN)), low = fig(rpmOf(r.speedLow)), high = fig(rpmOf(r.speedHigh));
  if (r.stabilityClass === 'stable') return `The faster it runs, the further out the balls go: stable. ${low} to ${high} rev/min.`;
  if (r.stabilityClass === 'isochronous') return `One speed, ${low} rev/min, holds the balls anywhere: isochronous.`;
  return `The balls go out as the speed falls: unstable. ${low} down to ${high} rev/min.`;
}
export type ClassGuess = StabilityClass;
export const springExplored = (run: readonly number[]): boolean => springSettings().every((s) => run.includes(s));
export const HUNTS = 'A small change of speed sends the balls to a stop, and the engine hunts.';
export const WEIGHT_NOTE = 'The balls’ own weight is left out here; it would change these speeds by less than half a percent.';
export function springFigures(forceN: number) {
  const r = runOf(spring(forceN));
  return {
    rule: `S₁* = ${fig(r.isochronousSpringForceN!, 1)} N: below it, the governor is stable.`,
    lift: `Sleeve lift over the travel: ${fig(mm(r.sleeveLiftM!), 1)} mm.`,
    controlling: travelGrid(spring(forceN)).map((x) => ({ radiusMm: mm(x), forceN: pointOf(spring(forceN), x).controllingForceN })),
  };
}
/** One place of the radius cursor of Activity 3: a point of the model's grid over the travel, read from the model itself. */
export function readAt(forceN: number, index: number) {
  const p = spring(forceN), radiusM = travelGrid(p)[index]!, q = pointOf(p, radiusM);
  return { radiusMm: mm(radiusM), rpm: rpmOf(q.equilibriumSpeed), liftMm: mm(q.liftM!), springN: q.springForceN!, controllingN: q.controllingForceN };
}
export const CURSOR_PLACES = travelGrid(HARTNELL).length;
export function readSentence(forceN: number, index: number): string {
  const s = readAt(forceN, index);
  return `With ${settingName(forceN)} at ${fig(s.radiusMm, 1)} mm: ${fig(s.rpm, 1)} rev/min holds the balls there, the sleeve is up ${fig(s.liftMm, 1)} mm, the spring pushes with ${fig(s.springN)} N and the controlling force is ${fig(s.controllingN, 1)} N.`;
}
/** What happens at 1 rev/min above and below the speed that balances the balls at the middle of the travel. */
export function tryASpeed(forceN: number): readonly { readonly rpm: number; readonly says: string }[] {
  const p = spring(forceN), middle = (p.radiusLowM + p.radiusHighM) / 2, balance = rpmOf(pointOf(p, middle).equilibriumSpeed);
  return [balance + 1, balance - 1].map((rpm) => {
    const r = dataOf(solveSleeveResponse({ ...p, currentRadiusM: middle, speedRadPerS: radPerS(rpm) }));
    const says = r.state === 'at-upper-stop' ? 'the balls go out to the top stop' : r.state === 'at-lower-stop' ? 'the balls go in to the bottom stop' : `the balls move ${r.state === 'rose' ? 'out' : 'in'} to ${fig(mm(r.newRadiusM), 1)} mm`;
    return { rpm, says: `At ${fig(rpm, 1)} rev/min ${says}.` };
  });
}

// ── The drawing: front view, millimetres, x out from the spindle and y up, for the right-hand ball. ──────────────────────
export type Point = readonly [x: number, y: number];
/** Porter (and Watt, without its sleeve): top pivot at the origin. */
export function porterShape(p: { readonly armLengthM: number }, radiusM: number) {
  const h = armHeight(p.armLengthM, radiusM);
  return { pivot: [0, 0] as Point, ball: [mm(radiusM), -mm(h)] as Point, sleeve: [0, -2 * mm(h)] as Point };
}
/** Hartnell: the fulcrum of the bell crank at height 0; the model's crank turn places both arms. */
export function hartnellShape(p: HartnellInput, radiusM: number) {
  const turn = pointOf(p, radiusM).crankTurnRad!, a = mm(p.ballArmM), b = mm(p.sleeveArmM), f = mm(p.fulcrumRadiusM);
  return { fulcrum: [f, 0] as Point, ball: [f + a * Math.sin(turn), a * Math.cos(turn)] as Point, sleeveEnd: [f - b * Math.cos(turn), b * Math.sin(turn)] as Point };
}

/** The controlling force of a Hartnell setting is a straight line against radius. It is carried on past the travel, down to the axis of the
 *  spindle, to show where it meets the radius axis: that is what the class of the setting looks like. */
export function controllingLine(forceN: number, toMm = 150): readonly (readonly [radiusMm: number, forceN: number])[] {
  const p = spring(forceN);
  return [0, toMm].map((x) => [x, hartnellControllingLineN(p, x / 1000)] as const);
}

// ── Values for the readouts, tables and More. ────────────────────────────────────────────────────────────────────────────
export const speedText = (rpm: number): string => `${fig(rpm)} rev/min (${fig(radPerS(rpm), 1)} rad/s)`;
/** The forces on one ball of the Porter governor at a radius, without friction, and their sum toward the spindle. */
export function ballForces(radiusM: number) {
  const q = pointOf(PORTER, radiusM);
  return [
    ['Weight of the ball, m g', `${fig(weightN(PORTER.ballMassKg), 1)} N`], ['Pull of the upper arm', `${fig(q.upperArmTensionN!, 1)} N`],
    ['Pull of the lower arm', `${fig(q.lowerArmTensionN!, 1)} N`], ['Sum, toward the spindle, m ω² r', `${fig(q.controllingForceN, 1)} N`],
  ] as const;
}
/** How far the squares of the rising and falling speeds stand from the square of the balance speed: the same each way. */
export function squares(radiusM: number) {
  const q = pointOf(sticky(true), radiusM), shift = squaredSpeedShifts(q.equilibriumSpeed, q.riseSpeed!, q.fallSpeed!.valueSI!);
  return `At ${fig(mm(radiusM), 1)} mm: ω² is ${fig(shift.above, 1)} rad²/s² above the balance value when rising, and ${fig(shift.below, 1)} rad²/s² below it when falling.`;
}
/** A committed speed of Activity 2 in a few words, for the table of steps. */
export const STATE_WORDS = {
  'held-by-friction': 'held by friction', 'in-balance': 'in balance', rose: 'rose', fell: 'fell', 'at-upper-stop': 'on the top stop',
  'at-lower-stop': 'on the bottom stop', 'unstable-balance': 'unstable balance', 'neutral-balance': 'can rest anywhere',
} as const;
/** The speeds of one spring setting at the two stops and half way between. */
export function springRow(forceN: number): readonly string[] {
  const p = spring(forceN);
  return [p.radiusLowM, (p.radiusLowM + p.radiusHighM) / 2, p.radiusHighM].map((r) => fig(rpmOf(pointOf(p, r).equilibriumSpeed), 1));
}
