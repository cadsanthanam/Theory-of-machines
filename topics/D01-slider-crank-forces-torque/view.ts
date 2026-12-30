// D01 view: turns the model's SI results into display units, the engine drawing, the curves and the sentences of the Experiment.
// Every force, torque and speed comes from model.ts; this file scales, places, rounds, words and compares model results.
import { parseNumber } from '../../src/shared/learning/grade';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { CRANK_SPEED_MAX_RAD_S, REVERSAL_SENTENCES, d01ForcesAt, d01Run, d01ShortFormError } from './model';
import type { D01Forces, D01Params, D01RunData, StrokeElevationDeg } from './model';

export interface Settings {
  readonly crankMm: number; readonly rodMm: number; readonly massKg: number; readonly speedRadS: number; readonly gasN: number; readonly betaDeg: StrokeElevationDeg; readonly thetaDeg: number;
}
/** The test-bench engine of the lesson. */
export const RIG: Settings = { crankMm: 40, rodMm: 140, massKg: 0.8, speedRadS: 100, gasN: 1200, betaDeg: 0, thetaDeg: 0 };
export type Activity = 1 | 2 | 3;
/** Where each activity starts, and the range of its crank-angle cursor in degrees. */
export const PRESETS: Readonly<Record<Activity, Settings>> = { 1: { ...RIG, speedRadS: 0 }, 2: { ...RIG, speedRadS: 0 }, 3: RIG };
export const CURSOR: Readonly<Record<Activity, { readonly min: number; readonly max: number }>> = { 1: { min: 0, max: 180 }, 2: { min: 0, max: 360 }, 3: { min: 0, max: 360 } };
export const SPEED_STEPS = [0, 50, 100, 150, 200] as const;
/** Play turns the crank once in this many seconds on screen; the page says it is slowed. */
export const SECONDS_PER_TURN = 6;
export const ORIENTATIONS: readonly (readonly [StrokeElevationDeg, string])[] = [[0, 'Horizontal'], [90, 'Cylinder above the shaft'], [-90, 'Cylinder below the shaft']];

export const paramsOf = (s: Settings): D01Params => ({
  crankRadiusM: s.crankMm / 1000, rodLengthM: s.rodMm / 1000, reciprocatingMassKg: s.massKg, crankSpeedRadS: s.speedRadS, strokeElevationDeg: s.betaDeg, gasLoad: { kind: 'force', towardShaftN: s.gasN },
});
/** The model's data for settings that are known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function forcesOf(s: Settings, thetaRad: number = s.thetaDeg * DEG): D01Forces {
  const r = d01ForcesAt(paramsOf(s), thetaRad);
  if (r.status !== 'valid') throw new Error('D01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data!;
}
export function runOf(s: Settings): D01RunData {
  const r = d01Run(paramsOf(s));
  if (r.status !== 'valid') throw new Error('D01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data!;
}

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Decimals that show `digits` significant figures of x; none are taken off a large whole number. */
export function decimalsFor(x: number, digits = 4): number {
  if (Math.abs(x) < 1e-9) return 0;
  return Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(x)) + 1e-12));
}
/** Four significant figures, as the lesson prints its answers; a value that is zero up to rounding prints as 0. */
export const sig = (x: number, digits = 4): string => (Math.abs(x) < 1e-9 ? '0' : fig(x, decimalsFor(x, digits)));
export const rpmOf = (radS: number): number => radS / RPM;

export type Key = 'thetaDeg' | 'speedRadS' | 'gasN' | 'massKg' | 'crankMm' | 'rodMm';
export interface Control { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly explore: boolean }
/** Slider ranges. A speed may be typed up to the model's own limit; the gas load may be negative only in Explore. */
export const CONTROLS: Readonly<Record<Key, Control>> = {
  thetaDeg: { label: 'Crank angle from the extended stop', unit: 'degrees', min: 0, max: 360, step: 1, explore: false },
  speedRadS: { label: 'Crank speed', unit: 'rad/s', min: 0, max: 300, step: 5, explore: false },
  gasN: { label: 'Gas load toward the shaft', unit: 'N', min: 0, max: 3000, step: 50, explore: false },
  massKg: { label: 'Reciprocating mass', unit: 'kg', min: 0, max: 5, step: 0.1, explore: true },
  crankMm: { label: 'Crank radius', unit: 'mm', min: 20, max: 120, step: 1, explore: true },
  rodMm: { label: 'Rod length', unit: 'mm', min: 21, max: 300, step: 1, explore: true },
};
export const GAS_EXPLORE_MIN_N = -3000;
export const SPEED_TYPED_MAX_RAD_S = CRANK_SPEED_MAX_RAD_S;
export type Texts = Readonly<Record<Key, string>>;
export const textsOf = (s: Settings): Texts => ({ thetaDeg: String(s.thetaDeg), speedRadS: String(s.speedRadS), gasN: String(s.gasN), massKg: String(s.massKg), crankMm: String(s.crankMm), rodMm: String(s.rodMm) });
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<Key, string>>; readonly message: string }
const signed = (x: number) => (x < 0 ? '−' : '') + Math.abs(x);
/** Reads the typed values. Either there are settings the model accepts, or there are messages and the caller keeps the previous picture. */
export function read(texts: Texts, betaDeg: StrokeElevationDeg, explore: boolean): Entry {
  const errors: Partial<Record<Key, string>> = {}, value = {} as Record<Key, number>;
  for (const key of Object.keys(CONTROLS) as Key[]) {
    const x = parseNumber(texts[key]), c = CONTROLS[key];
    const min = key === 'gasN' && explore ? GAS_EXPLORE_MIN_N : c.min, max = key === 'speedRadS' ? SPEED_TYPED_MAX_RAD_S : c.max;
    if (x === null) errors[key] = 'Enter a number.';
    // Lengths are judged by the model, so that its own sentence names the fault.
    else if (key !== 'crankMm' && key !== 'rodMm' && (x < min || x > max)) errors[key] = `Enter a value from ${signed(min)} to ${signed(max)}.`;
    else value[key] = x;
  }
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  const settings: Settings = { ...value, betaDeg };
  const r = d01ForcesAt(paramsOf(settings), settings.thetaDeg * DEG);
  return r.status === 'valid' ? { settings, errors, message: '' } : { settings: null, errors, message: r.diagnostics.map((d) => d.message).join(' ') };
}

// ---- The drawing. Engine frame in millimetres: shaft O at the origin, +x toward the piston, +y at 90° counter-clockwise.
/** Turns an engine-frame point or vector into the drawing of an upright engine (cylinder above or below the shaft). */
export function turn([x, y]: Vec, betaDeg: number): Vec {
  const c = Math.round(Math.cos(betaDeg * DEG)), s = Math.round(Math.sin(betaDeg * DEG));
  return [x * c - y * s + 0, x * s + y * c + 0];
}
/** Shaft O, crank pin A, piston pin B, and M, where the line of the rod meets the line through O at right angles to the stroke. */
export function poseOf(s: Pick<Settings, 'crankMm' | 'rodMm'>, d: D01Forces): { O: Vec; A: Vec; B: Vec; M: Vec } {
  const a = d.crankAngleRad;
  return { O: [0, 0], A: [s.crankMm * Math.cos(a), s.crankMm * Math.sin(a)], B: [1000 * d.pistonPositionM, 0], M: [0, 1000 * d.torqueArmM] };
}
export const N_PER_SQUARE = 500, SQUARE_MM = 25, LONGEST_ARROW_SQUARES = 4;
export const SCALE_NOTE = `Force scale: ${N_PER_SQUARE} N for each grid square.`;
export type ArrowKey = 'gas' | 'weight' | 'inertia' | 'effort' | 'rod' | 'wall' | 'pin' | 'across' | 'along';
export interface ForceArrow {
  readonly key: ArrowKey;
  /** What it is and the body it acts on. */
  readonly name: string;
  readonly atMm: Vec;
  /** Drawn vector in engine-frame millimetres, to the force scale, shortened when it would leave the stage. */
  readonly vecMm: Vec;
  readonly valueN: number;
  readonly label: string;
  readonly dashed: boolean;
  readonly clipped: boolean;
  /** The symbol of the lesson for this force, and its subscript. */
  readonly symbol: readonly [string, string];
  /** Which way it pushes, in words. */
  readonly way: string;
}
const SYMBOLS: Readonly<Record<ArrowKey, readonly [string, string]>> = {
  gas: ['F', 'L'], weight: ['W', ''], inertia: ['F', 'I'], effort: ['F', 'P'], rod: ['F', 'Q'], wall: ['F', 'N'], pin: ['F', 'Q'], across: ['F', 'T'], along: ['F', 'R'],
};
function wayOf(key: ArrowKey, value: number, effort: number): string {
  if (key === 'gas' || key === 'weight' || key === 'effort') return value > 0 ? 'toward the shaft' : 'away from the shaft';
  if (key === 'inertia') return value > 0 ? 'away from the shaft' : 'toward the shaft';
  if (key === 'rod' || key === 'pin') return value > 0 ? 'the rod pushes' : 'the rod pulls';
  if (key === 'wall') return effort > 0 ? 'toward the crank pin’s side' : 'away from the crank pin’s side';
  if (key === 'across') return value > 0 ? 'counter-clockwise' : 'clockwise';
  return value > 0 ? 'toward the shaft' : 'away from the shaft';
}
/** The forces drawn as arrows, `perSquare` newtons to each grid square. A force that rounds to nothing is left out. */
export function arrowsOf(s: Pick<Settings, 'crankMm' | 'rodMm'>, d: D01Forces, perSquare: number = N_PER_SQUARE): readonly ForceArrow[] {
  const { A, B } = poseOf(s, d), a = d.crankAngleRad, rod = s.rodMm, along: Vec = [(B[0] - A[0]) / rod, (B[1] - A[1]) / rod];
  const times = (k: number, [x, y]: Vec): Vec => [k * x + 0, k * y + 0];
  const list: readonly (readonly [ArrowKey, string, Vec, Vec, number, boolean])[] = [
    ['gas', 'Gas load on piston', B, [-d.gasLoadTowardShaftN, 0], d.gasLoadTowardShaftN, false],
    ['weight', 'Weight of the piston', B, [-d.weightTowardShaftN, 0], d.weightTowardShaftN, false],
    ['inertia', 'Inertia force on piston', B, [d.inertiaForceAwayFromShaftN, 0], d.inertiaForceAwayFromShaftN, true],
    ['effort', 'Piston effort', B, [-d.pistonEffortTowardShaftN, 0], d.pistonEffortTowardShaftN, false],
    ['rod', 'Rod on piston', B, times(d.rodForceCompressionN, along), d.rodForceCompressionN, false],
    ['wall', 'Wall on piston', B, [0, d.wallForceOnPistonYN], d.wallForceOnPistonYN, false],
    ['pin', 'Rod on crank pin', A, times(-d.rodForceCompressionN, along), d.rodForceCompressionN, false],
    ['across', 'Across the crank, on crank pin', A, times(d.crankPinEffortN, [-Math.sin(a), Math.cos(a)]), d.crankPinEffortN, true],
    ['along', 'Along the crank, on crank pin', A, times(d.crankRadialForceTowardShaftN, [-Math.cos(a), -Math.sin(a)]), d.crankRadialForceTowardShaftN, true],
  ];
  const longest = LONGEST_ARROW_SQUARES * SQUARE_MM;
  return list.filter(([, , , , value]) => Math.abs(value) >= 0.05).map(([key, name, atMm, forceN, valueN, dashed]) => {
    const full = times(SQUARE_MM / perSquare, forceN), length = Math.hypot(...full), clipped = length > longest;
    return { key, name, atMm, vecMm: clipped ? times(longest / length, full) : full, valueN, label: `${name} ${sig(Math.abs(valueN))} N`, dashed, clipped, symbol: SYMBOLS[key], way: wayOf(key, valueN, d.pistonEffortTowardShaftN) };
  });
}
/** A stage that holds the engine at every crank angle and the longest arrow along the stroke, turned with the engine. */
export function stageOf(s: Settings): { x: number; y: number; width: number; height: number } {
  // Across the stroke the arrows are short (the side thrust and the slant of the rod), so less room is left there than along it.
  const reach = LONGEST_ARROW_SQUARES * SQUARE_MM, across = s.crankMm + 3 * SQUARE_MM, corners: Vec[] = [];
  for (const x of [-(s.crankMm + reach), s.crankMm + s.rodMm + reach]) for (const y of [-across, across]) corners.push(turn([x, y], s.betaDeg));
  const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]), x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

// ---- Numbers beside the drawing.
export type Rows = readonly (readonly [string, string])[];
/** A readout: a force or torque within half a hundredth of nothing is printed as 0, not as the last digits of a rounding. */
const shown = (x: number): string => (Math.abs(x) < 0.005 ? '0' : sig(x));
export const readouts = (d: D01Forces): Rows => [
  ['Piston effort, toward the shaft positive', shown(d.pistonEffortTowardShaftN) + ' N'],
  ['Rod force, compression positive', shown(d.rodForceCompressionN) + ' N'],
  ['Side thrust on the piston, positive toward the side the crank pin is on from 0° to 180°', shown(d.wallForceOnPistonYN) + ' N'],
  ['Crank torque, counter-clockwise positive', shown(d.crankTorqueNm) + ' N·m'],
];
export const twoWays = (s: Settings, d: D01Forces): Rows => [
  ['Crank-pin effort × crank radius', `${sig(d.crankPinEffortN)} N × ${fig(s.crankMm / 1000, 3)} m = ${sig(d.crankTorqueNm)} N·m`],
  ['Piston effort × torque arm', `${sig(d.pistonEffortTowardShaftN)} N × ${sig(d.torqueArmM)} m = ${sig(d.crankTorqueNm)} N·m`],
];
export function reversalText(s: Settings): string {
  const out = d01ForcesAt(paramsOf(s), s.thetaDeg * DEG);
  if (out.status !== 'valid') throw new Error('D01 view: ' + (out.diagnostics[0]?.message ?? out.status));
  const r = out.data!.reversalSpeedRadS;
  if (r.status !== 'valid') return REVERSAL_SENTENCES[r.reason ?? ''] ?? '';
  const above = out.diagnostics.find((x) => x.code === 'D01.reversal-above-speed-range');
  return `${sig(r.valueSI)} rad/s (${sig(rpmOf(r.valueSI))} rev/min)` + (above ? '. ' + above.message : '');
}
/** What is special about the state on screen, or nothing. */
export function stateSentence(s: Settings, d: D01Forces): string {
  const said: string[] = [];
  if (s.speedRadS === 0) said.push('The crank is at rest. Nothing is being speeded up, so the piston effort equals the gas load.');
  if (Math.abs(Math.sin(d.crankAngleRad)) < 1e-9) said.push('The rod lies along the crank. However large the force, it cannot turn the shaft here.');
  if (s.massKg === 0) said.push('With no mass to speed up, the piston effort equals the gas load at every speed.');
  // The words about the gas load and the shaft hold only while the load pushes toward the shaft.
  const load = d.gasLoadTowardShaftN + d.weightTowardShaftN;
  if (Math.abs(d.pistonEffortTowardShaftN) < 0.05) {
    if (load > 0) said.push('At this speed the gas load is just enough to speed up or slow down the piston. Nothing is left for the crank.');
  } else if (d.pistonEffortTowardShaftN < 0) said.push(load > 0 ? 'The rod is now being pulled: the shaft is dragging the piston along.' : 'The rod is being pulled.');
  return said.join(' ');
}

// ---- Curves over one turn, one sample a degree, read from the model.
export interface CurveRow {
  readonly deg: number; readonly torque: number; readonly effort: number; readonly rod: number; readonly side: number; readonly pin: number; readonly radial: number; readonly inertia: number; readonly arm: number; readonly short: number;
}
export const curveOf = (s: Settings): readonly CurveRow[] => Array.from({ length: 361 }, (_, deg) => {
  const d = forcesOf(s, deg * DEG);
  return {
    deg, torque: d.crankTorqueNm, effort: d.pistonEffortTowardShaftN, rod: d.rodForceCompressionN, side: d.wallForceOnPistonYN, pin: d.crankPinEffortN,
    radial: d.crankRadialForceTowardShaftN, inertia: d.inertiaForceAwayFromShaftN, arm: d.torqueArmM, short: d.approxTwoHarmonic.crankTorqueNm,
  };
});
/** Piston effort at one crank angle as the speed rises, for the plot of effort against speed. */
export const effortAgainstSpeed = (s: Settings, thetaRad: number, speedsRadS: readonly number[]): readonly (readonly [number, number])[] =>
  speedsRadS.map((speedRadS) => [speedRadS, forcesOf({ ...s, speedRadS }, thetaRad).pistonEffortTowardShaftN] as const);
export interface Series { readonly key: string; readonly name: string; readonly values: readonly number[]; /** Kept only to compare with: drawn thin and pale. */ readonly faint?: boolean }
export interface Band { readonly from: number; readonly to: number; readonly kind: 'driving' | 'resisting' }
/** The stretches of the turn in which the torque drives the crank or resists it. */
export function bandsOf(values: readonly number[]): readonly Band[] {
  const bands: { from: number; to: number; kind: Band['kind'] }[] = [];
  values.forEach((v, deg) => {
    if (Math.abs(v) < 1e-9) return;
    const kind = v > 0 ? 'driving' : 'resisting', last = bands[bands.length - 1];
    if (last && last.kind === kind) last.to = Math.min(deg + 1, values.length - 1);
    else bands.push({ from: Math.max(deg - 1, last?.to ?? 0), to: Math.min(deg + 1, values.length - 1), kind });
  });
  return bands;
}
/** A round axis limit at or above the largest size. */
export function niceLimit(values: readonly number[], least: number): number {
  const top = Math.max(least, ...values.map(Math.abs)), power = 10 ** Math.floor(Math.log10(top));
  return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * power).find((x) => x >= top * (1 - 1e-9))!;
}
/** Printed torque axis of each activity, in N·m; a curve that would leave it (Explore) gets a larger round one. */
export const TORQUE_AXIS: Readonly<Record<Activity, number>> = { 1: 60, 2: 120, 3: 120 };
export interface PlotData { readonly series: readonly Series[]; readonly limit: number; readonly bands: readonly Band[]; readonly unit: string; readonly title: string }
/** Crank torque over a turn: the present curve, the gas load alone (crank at rest) and, when asked, the short form. */
export function torquePlot(s: Settings, rows: readonly CurveRow[], activity: Activity, short: boolean): PlotData {
  const torque = rows.map((r) => r.torque);
  // At rest the torque is the gas load's own (with the weight), so a second line would only lie on the first.
  const series: Series[] = [
    { key: 'torque', name: 'Crank torque', values: torque },
    ...(short ? [{ key: 'short', name: 'Short form, approximate', values: rows.map((r) => r.short) }] : []),
    ...(s.speedRadS === 0 ? [] : [{ key: 'alone', name: 'Gas load alone (crank at rest)', values: runOf({ ...s, speedRadS: 0 }).torqueCurve.torqueNm, faint: true }]),
  ];
  return { series, limit: niceLimit(series.flatMap((x) => x.values), TORQUE_AXIS[activity]), bands: bandsOf(torque), unit: 'N·m', title: 'Crank torque against crank angle' };
}
export function forcePlot(rows: readonly CurveRow[]): PlotData {
  const series: Series[] = [
    { key: 'effort', name: 'Piston effort, on the rod', values: rows.map((r) => r.effort) },
    { key: 'inertia', name: 'Inertia force, on the piston', values: rows.map((r) => r.inertia) },
    { key: 'rod', name: 'Rod force, on the piston and the crank pin', values: rows.map((r) => r.rod) },
    { key: 'side', name: 'Side thrust, on the piston', values: rows.map((r) => r.side) },
  ];
  // Room above the curves for the names of the two stops.
  return { series, limit: niceLimit(series.flatMap((x) => x.values.map((v) => 1.2 * v)), 500), bands: [], unit: 'N', title: 'Forces against crank angle' };
}
export const TABLE_HEAD = ['Crank angle (degrees)', 'Torque (N·m)', 'Piston effort (N)', 'Rod force (N)', 'Side thrust (N)', 'Across the crank (N)', 'Along the crank (N)', 'Short-form torque, approximate (N·m)'] as const;
export const tableRows = (rows: readonly CurveRow[]): readonly (readonly string[])[] =>
  rows.map((r) => [String(r.deg), sig(r.torque), sig(r.effort), sig(r.rod), sig(r.side), sig(r.pin), sig(r.radial), sig(r.short)]);

// ---- What an activity shows after its first action. The numbers are read from the model for the engine on screen.
export function observation(activity: Activity, s: Settings): string {
  if (activity === 1) {
    const rest = { ...s, speedRadS: 0 }, run = runOf(rest), at90 = forcesOf(rest, Math.PI / 2), near = fig(run.greatestTorqueAngleRad / DEG, 0);
    return `The torque is zero at both ends. It is largest near ${near}°, ${sig(run.greatestTorqueNm)} N·m, not at 90°: near ${near}° the piston moves farthest for each bit the crank turns, ${sig(run.longestTorqueArmM)} m per radian, a little more than the crank. `
      + `At the two ends the crank-pin effort is zero, and the whole push of the rod goes along the crank. At 90° the crank-pin effort is ${sig(at90.crankPinEffortN)} N, and ${sig(Math.abs(at90.crankRadialForceTowardShaftN))} N of the rod’s push points outward along the crank.`;
  }
  if (activity === 2) {
    const [rest, ...faster] = SPEED_STEPS.map((speedRadS) => forcesOf({ ...s, speedRadS }, 0)), run = runOf(s), reversal = rest!.reversalSpeedRadS;
    const near = run.longestTorqueArmAngleRad, last = faster.pop()!;
    const reverses = reversal.status === 'valid' ? `It reverses at ${sig(reversal.valueSI)} rad/s (${sig(rpmOf(reversal.valueSI))} rev/min). ` : '';
    return `At the extended end the piston effort falls from ${sig(rest!.pistonEffortTowardShaftN)} N to ${faster.map((d) => sig(d.pistonEffortTowardShaftN) + ' N').join(', ')} and then ${sig(last.pistonEffortTowardShaftN)} N at ${SPEED_STEPS[4]} rad/s: the rod is pulled. `
      + reverses + `Near ${fig(near / DEG, 0)}° the torque stays ${sig(forcesOf(s, near).crankTorqueNm)} N·m at every speed, because the piston is not speeding up or slowing down there.`;
  }
  const speedAt = (betaDeg: StrokeElevationDeg): string => sig(forcesOf({ ...s, betaDeg }, 0).reversalSpeedRadS.valueSI ?? 0);
  const error = d01ShortFormError(paramsOf(s));
  if (error.status !== 'valid') throw new Error('D01 view: no short-form error');
  return `With the cylinder above the shaft the reversal speed rises to ${speedAt(90)} rad/s; below, it falls to ${speedAt(-90)} rad/s. The approximate torque is never more than ${fig(error.data!.largestTorqueErrorNm, 2)} N·m from the exact one here.`;
}

// ---- Words for a reader who cannot see the drawing or the plot.
export const forceLine = (a: ForceArrow): string => `${a.label}, ${a.way}${a.clipped ? ' (arrow cut short)' : ''}`;
export function engineText(s: Settings, d: D01Forces, arrows: readonly ForceArrow[]): string {
  const stands = s.betaDeg === 0 ? 'Horizontal engine' : s.betaDeg > 0 ? 'Upright engine, cylinder above the shaft,' : 'Upright engine, cylinder below the shaft,';
  return `${stands} with the crank at ${fig(d.crankAngleRad / DEG, 0)}° from the extended stop. ${arrows.length ? 'Forces: ' + arrows.map(forceLine).join('; ') + '.' : 'No force acts.'}`;
}
/** Where a torque curve drives and resists, and its value at the cursor. */
export function torqueSummary(values: readonly number[], deg: number): string {
  const spans = bandsOf(values).map((b) => `${b.kind} from ${b.from}° to ${b.to}°`).join(', ');
  return `Crank torque in newton metres against crank angle over one turn: ${spans || 'zero all the way round'}. At ${deg}° it is ${sig(values[deg] ?? 0)} N·m.`;
}
