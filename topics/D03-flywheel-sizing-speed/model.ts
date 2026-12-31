// D03 science: the speed of a shaft that carries a flywheel, the inertia that keeps it inside a band, the angle at which it stalls, the time
// of the cycle, and a rim-type flywheel. SI in, SI out; speeds counter-clockwise positive.
// Equations, states and input rules: topic SSOT section 2. The stored energy, its extremes and its breakpoints are D02's; no torque, work or
// engine force is computed here. No React, no drawing. D05 and D06 consume the exported functions.
import type { Diagnostic, Failure, Numeric, Outcome } from '../../src/shared/scientific-run';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Params, D02Query, D02Run } from '../D02-turning-moment-energy/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd03-flywheel-speed';
export const MODEL_VERSION = '0.1.0';
export const INERTIA_MIN_KGM2 = 1e-4;
export const INERTIA_MAX_KGM2 = 1e5;
export const SPEED_MIN_RAD_S = 0.1;
export const SPEED_MAX_RAD_S = 2000;
export const RIM_RADIUS_MIN_M = 0.05;
export const RIM_RADIUS_MAX_M = 5;
export const DENSITY_MIN_KG_M3 = 1000;
export const DENSITY_MAX_KG_M3 = 20000;
export const RIM_RATIO_MIN = 0.2;
export const RIM_RATIO_MAX = 5;
/** An inertia within this share of the smallest one counts as the smallest one. */
export const LIMIT_REL_TOL = 1e-12;
/** Times are cut towards both ends of a piece this many times. */
export const TIME_HALVINGS = 20;

export type SpeedStatement =
  | { readonly kind: 'midpoint'; readonly speedRadS: number }
  | { readonly kind: 'at-angle'; readonly angleRad: number; readonly speedRadS: number };
export interface D03Params { readonly energy: D02Params; readonly inertiaKgM2: number; readonly speed: SpeedStatement }

export interface D03Run {
  readonly params: D03Params;
  readonly energyRun: D02Run;
  readonly fluctuationOfEnergyJ: number;
  readonly speedMidRadS: Numeric;
  readonly speedMaxRadS: Numeric;
  readonly speedMaxAngleRad: Numeric;
  readonly speedMinRadS: Numeric;
  readonly speedMinAngleRad: Numeric;
  readonly coefficientOfFluctuationOfSpeed: Numeric;
  readonly flywheelEnergyAtMidJ: Numeric;
  readonly cycleTimeS: Numeric;
  readonly timeMeanSpeedRadS: Numeric;
  /** First angle forward of the reference angle at which the speed reaches zero; not reduced into the cycle. */
  readonly stallAngleRad?: number;
  /** The angles the speed curve is valid over, or null where there is no curve. */
  readonly validIntervalRad: readonly [number, number] | null;
  /** The flywheel must have more inertia than this. */
  readonly smallestInertiaKgM2: number;
}
export interface D03Query { readonly speedRadS: Numeric; readonly speedLinearisedRadS: Numeric; readonly flywheelEnergyJ: Numeric; readonly timeFromRefS: Numeric }
export interface RimParams { readonly inertiaKgM2: number; readonly meanRadiusM: number; readonly densityKgM3: number; readonly widthToThicknessRatio: number; readonly speedRadS: number }
export interface D03Rim { readonly massKg: number; readonly sectionM2: number; readonly thicknessM: number; readonly widthM: number; readonly rimSpeedMS: number; readonly hoopStressPa: number }
/** A Numeric that also names the diagnostic code of a value it does not have. */
export type CodedNumeric = Numeric & { readonly code?: string };

export const SENTENCES = {
  steady: 'The speed does not change.',
  noRunningSpeed: 'Not defined: no flywheel this light can run at this middle speed with this torque curve.',
  unbalanced: 'The engine and the load do not balance over a cycle, so the speed never settles.',
  noCurve: 'A table of areas gives the swing of energy, not the energy at each angle. The speed curve needs the torque curve itself.',
  noEnergyLeft: 'The flywheel does not hold this much energy. The machine stops.',
  inertia: 'The flywheel\'s inertia must be a positive number.',
  speed: 'The speed must be a positive number of revolutions per minute.',
  fluctuation: 'Give the allowed change of speed as a share of the middle speed, more than 0 and less than 200 %.',
  angle: 'Give an angle inside the cycle.',
  notFinite: 'This value is not a number the model can use.',
  timeCreeps: 'Not defined: at exactly this inertia the speed only creeps towards zero, so the time has no finite value.',
  noCycle: 'Not defined: the machine stops before the cycle ends.',
} as const;
export const stallSentence = (angleRad: number): string => `The flywheel's energy runs out at ${Math.round((angleRad * 180) / Math.PI)}°. The machine stops.`;

const valid = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
const failed = (status: Failure, unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status, reason });
const event = (unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status: 'event-limited' as Failure, reason });
const note = (code: string, message: string, fields: string[] = []): Diagnostic => ({ code, message, fields });
const mod = (value: number, span: number) => { const rest = value % span; return rest < 0 ? rest + span : rest; };

// ---------------------------------------------------------------------------------------------------------------------------------- Input rules
const isRecord = (v: unknown): v is Readonly<Record<string, unknown>> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Adds a diagnostic when the value is not a finite number inside its range. */
function inRange(found: Diagnostic[], value: unknown, field: string, allowed: (v: number) => boolean, code: string, message: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) found.push(note('D03.not-finite', SENTENCES.notFinite, [field]));
  else if (!allowed(value)) found.push(note(code, message, [field]));
}
const inertiaRule = (found: Diagnostic[], value: unknown, field = 'inertiaKgM2') => inRange(found, value, field, (v) => v >= INERTIA_MIN_KGM2 && v <= INERTIA_MAX_KGM2, 'D03.inertia-out-of-range', SENTENCES.inertia);
const speedRule = (found: Diagnostic[], value: unknown, field = 'speed.speedRadS') => inRange(found, value, field, (v) => v >= SPEED_MIN_RAD_S && v <= SPEED_MAX_RAD_S, 'D03.speed-out-of-range', SENTENCES.speed);
function onlyKeys(found: Diagnostic[], raw: Readonly<Record<string, unknown>>, allowed: readonly string[], at: string): void {
  for (const key of Object.keys(raw)) if (!allowed.includes(key)) found.push(note('D03.unknown-field', 'This input is not one the model takes.', [at + key]));
}

/** The rules of D03's own entries. The torque curve is checked by D02, and the reference angle against its cycle. */
function checkParams(raw: unknown): Diagnostic[] {
  if (!isRecord(raw)) return [note('D03.not-finite', SENTENCES.notFinite, ['parameters'])];
  const found: Diagnostic[] = [];
  onlyKeys(found, raw, ['energy', 'inertiaKgM2', 'speed'], '');
  inertiaRule(found, raw.inertiaKgM2);
  const speed = raw.speed;
  if (!isRecord(speed) || (speed.kind !== 'midpoint' && speed.kind !== 'at-angle')) found.push(note('D03.speed-kind-unknown', 'Say which speed is given: the middle speed, or the speed at an angle.', ['speed.kind']));
  else {
    onlyKeys(found, speed, speed.kind === 'midpoint' ? ['kind', 'speedRadS'] : ['kind', 'angleRad', 'speedRadS'], 'speed.');
    speedRule(found, speed.speedRadS);
    if (speed.kind === 'at-angle') inRange(found, speed.angleRad, 'speed.angleRad', (v) => v >= 0, 'D03.angle-out-of-range', SENTENCES.angle);
  }
  return found;
}

// ------------------------------------------------------------------------------------------------------------------------------- The speed curve
const storedEnergy = (run: D02Run, angle: number): number => ((d02Query(run, angle).data as D02Query).storedEnergyJ as { valueSI: number }).valueSI;
const netTorque = (run: D02Run, angle: number): { net: number; size: number } => {
  const q = d02Query(run, angle).data as D02Query;
  const torque = (q.torqueNm as { valueSI: number }).valueSI, load = (q.loadTorqueNm as { valueSI: number }).valueSI;
  return { net: torque - load, size: Math.max(Math.abs(torque), Math.abs(load), 1) };
};

interface Curve {
  readonly run: D02CurveRun;
  readonly span: number;
  /** ω² = base² + 2 (E − baseEnergy) / I. */
  readonly base: number;
  readonly baseEnergy: number;
  readonly inertia: number;
  /** The reference angle: where time is counted from. */
  readonly from: number;
  readonly stall: number | null;
  /** Whole pieces already integrated, by their ends within one cycle. */
  readonly pieces: Map<string, number>;
}
const speedSquared = (c: Curve, angle: number) => c.base * c.base + (2 * (storedEnergy(c.run, angle) - c.baseEnergy)) / c.inertia;

/** Breakpoints of the stored energy strictly between two angles, repeated cycle after cycle. */
function breaksBetween(run: D02CurveRun, from: number, to: number): number[] {
  const span = run.cycleSpanRad, list: number[] = [];
  for (let turn = Math.floor(from / span); turn * span < to; turn++) {
    for (const b of run.breakpointsRad) {
      const angle = turn * span + b;
      if (angle > from + 1e-9 && angle < to - 1e-9 && !(list.length && angle - list[list.length - 1]! <= 1e-9)) list.push(angle);
    }
  }
  return list;
}

// Ten-point Gauss rule on (-1, 1).
const NODES = [0.1488743389816312, 0.4333953941292472, 0.6794095682990244, 0.8650633666889845, 0.9739065285171717];
const WEIGHTS = [0.2955242247147529, 0.2692667193099963, 0.219086362515982, 0.1494513491505806, 0.0666713443086881];
/** ∫f from a to b on parts that halve towards both ends. */
function clustered(f: (x: number) => number, a: number, b: number, halvings: number): number {
  const length = b - a, cuts = [a];
  for (let k = halvings; k >= 1; k--) cuts.push(a + length * 0.5 ** k);
  for (let k = 2; k <= halvings; k++) cuts.push(b - length * 0.5 ** k);
  cuts.push(b);
  let sum = 0;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const mid = (cuts[i]! + cuts[i + 1]!) / 2, half = (cuts[i + 1]! - cuts[i]!) / 2;
    for (let j = 0; j < NODES.length; j++) sum += WEIGHTS[j]! * half * (f(mid - half * NODES[j]!) + f(mid + half * NODES[j]!));
  }
  return sum;
}

/**
 * dθ/ω for θ = θs − u², that is 2u/ω du. Near a stall ω² is the difference of two nearly equal energies, so it is taken instead from the
 * mean net torque over [θs − u², θs]: ω² = 2u² (−mean)/I, and u cancels. The torque is read just before the stall where it steps there.
 */
function slownessBeforeStall(c: Curve, u: number): number {
  const half = (u * u) / 2, mid = c.stall! - half;
  const net = (angle: number) => netTorque(c.run, Math.min(angle, c.stall! - 2e-9)).net;
  let mean = 0;
  for (let j = 0; j < NODES.length; j++) mean += (WEIGHTS[j]! * (net(mid - half * NODES[j]!) + net(mid + half * NODES[j]!))) / 2;
  return 2 / Math.sqrt(Math.max((-2 * mean) / c.inertia, Number.MIN_VALUE));
}

/** ∫dθ/ω from the reference angle forward to `to` (at most the stall angle). */
function timeTo(c: Curve, to: number): number {
  if (to <= c.from) return 0;
  const cuts = [c.from, ...breaksBetween(c.run, c.from, to), to];
  const slowness = (angle: number) => 1 / Math.sqrt(Math.max(speedSquared(c, angle), Number.MIN_VALUE));
  const lastBeforeStall = c.stall === null ? [] : breaksBetween(c.run, c.from, c.stall);
  const stallPieceStart = c.stall === null ? Infinity : (lastBeforeStall[lastBeforeStall.length - 1] ?? c.from);
  let time = 0;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i]!, b = cuts[i + 1]!;
    if (c.stall !== null && a >= stallPieceStart - 1e-9) {
      // θ = θs − u² takes the square-root singularity out of the piece that ends at the stall.
      time += clustered((u) => slownessBeforeStall(c, u), Math.sqrt(Math.max(c.stall - b, 0)), Math.sqrt(c.stall - a), 10);
      continue;
    }
    const whole = b < to - 1e-9;
    const key = `${mod(a, c.span).toFixed(9)}:${(b - a).toFixed(9)}`;
    let piece = whole ? c.pieces.get(key) : undefined;
    if (piece === undefined) {
      piece = clustered(slowness, a, b, TIME_HALVINGS);
      if (whole) c.pieces.set(key, piece);
    }
    time += piece;
  }
  return time;
}

/** Whether the time up to the stall has no finite value: the net torque just before it is nothing. */
const creeps = (c: Curve): boolean => {
  const { net, size } = netTorque(c.run, c.stall! - 1e-8);
  return Math.abs(net) <= 1e-6 * size;
};

/** The first angle ahead of the reference angle at which ω² reaches zero. E is monotonic between two breakpoints. */
function stallAngle(c: Omit<Curve, 'stall' | 'pieces'>): number {
  const speed2 = (angle: number) => c.base * c.base + (2 * (storedEnergy(c.run, angle) - c.baseEnergy)) / c.inertia;
  const nothing = 1e-11 * c.base * c.base, end = c.from + c.span;
  let before = c.from;
  for (const after of [...breaksBetween(c.run, c.from, end), end]) {
    const value = speed2(after);
    if (value <= nothing) {
      if (value >= -nothing) return after;
      let a = before, b = after;
      for (let i = 0; i < 100 && b - a > 1e-13; i++) {
        const mid = (a + b) / 2;
        if (speed2(mid) > 0) a = mid; else b = mid;
      }
      return (a + b) / 2;
    }
    before = after;
  }
  return end;
}

const curves = new WeakMap<D03Run, Curve>();
/** The speed curve of a run, or null where the run has none. */
function curveOf(run: D03Run): Curve | null {
  const kept = curves.get(run);
  if (kept) return kept;
  const energy = run.energyRun;
  if (energy.kind !== 'curve' || energy.energyMin.status !== 'valid') return null;
  const { speed, inertiaKgM2: inertia } = run.params;
  const atAngle = speed.kind === 'at-angle';
  const made: Curve = {
    run: energy, span: energy.cycleSpanRad, inertia, pieces: new Map(),
    base: atAngle ? speed.speedRadS : speed.speedRadS - run.fluctuationOfEnergyJ / (2 * inertia * speed.speedRadS),
    baseEnergy: atAngle ? storedEnergy(energy, speed.angleRad) : energy.energyMin.valueJ,
    from: atAngle ? speed.angleRad : 0,
    stall: run.stallAngleRad ?? null,
  };
  curves.set(run, made);
  return made;
}

// ------------------------------------------------------------------------------------------------------------------------------------------ Run
/** The speeds of one flywheel on one torque curve. */
export function d03Run(params: D03Params): Outcome<D03Run> {
  const faults = checkParams(params);
  const energyOutcome = d02Run(isRecord(params) ? params.energy : (params as never));
  if (energyOutcome.status === 'invalid-input') faults.push(...energyOutcome.diagnostics);
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  const energy = energyOutcome.data as D02Run;
  const { speed, inertiaKgM2: inertia } = params;
  if (speed.kind === 'at-angle' && energy.kind === 'curve' && !(speed.angleRad < energy.cycleSpanRad)) return { status: 'invalid-input', diagnostics: [note('D03.angle-out-of-range', SENTENCES.angle, ['speed.angleRad'])] };

  const swing = energy.fluctuationOfEnergyJ;
  if (swing.status !== 'valid') return { status: 'infeasible', diagnostics: [note('D02.cycle-does-not-balance', SENTENCES.unbalanced)] };
  const fluctuation = swing.valueSI;
  const diagnostics: Diagnostic[] = fluctuation === 0 ? [note('D03.no-fluctuation', SENTENCES.steady)] : [];

  if (energy.kind === 'areas' && speed.kind === 'at-angle') return { status: 'unsupported', diagnostics: [note('D03.no-speed-curve', SENTENCES.noCurve, ['speed.kind'])] };
  const extremes = energy.kind === 'curve' && energy.energyMax.status === 'valid' && energy.energyMin.status === 'valid' ? { max: energy.energyMax, min: energy.energyMin } : null;
  const referenceEnergy = speed.kind === 'at-angle' ? storedEnergy(energy, speed.angleRad) : 0;
  const smallest = speed.kind === 'midpoint'
    ? fluctuation / (2 * speed.speedRadS * speed.speedRadS)
    : (2 * (referenceEnergy - extremes!.min.valueJ)) / (speed.speedRadS * speed.speedRadS);
  const tooLight = smallest > 0 && inertia <= smallest * (1 + LIMIT_REL_TOL);

  if (speed.kind === 'midpoint' && tooLight) {
    return { status: 'infeasible', data: { params, energyRun: energy, fluctuationOfEnergyJ: fluctuation, speedMidRadS: valid(speed.speedRadS, 'rad/s'), smallestInertiaKgM2: smallest }, diagnostics: [note('D03.no-running-speed', SENTENCES.noRunningSpeed, ['inertiaKgM2'])] };
  }

  const noCurve = () => failed('unsupported', 'rad', SENTENCES.noCurve);
  let speedMid: Numeric, speedMax: Numeric, speedMin: Numeric, ratio: Numeric, atMid: Numeric;
  let stall: number | null = null;
  if (tooLight) {
    const atZero: Curve = { run: energy as D02CurveRun, span: (energy as D02CurveRun).cycleSpanRad, inertia, pieces: new Map(), base: speed.speedRadS, baseEnergy: referenceEnergy, from: (speed as { angleRad: number }).angleRad, stall: null };
    stall = stallAngle(atZero);
    const reason = stallSentence(stall);
    diagnostics.push(note('D03.stall', reason, ['inertiaKgM2']));
    speedMid = speedMax = speedMin = event('rad/s', reason);
    ratio = event('1', reason);
    atMid = event('J', reason);
  } else {
    let high: number, low: number, mid: number;
    if (speed.kind === 'midpoint') {
      mid = speed.speedRadS;
      const half = fluctuation / (2 * inertia * mid);
      high = mid + half;
      low = mid - half;
    } else {
      const at = (valueJ: number) => Math.sqrt(speed.speedRadS * speed.speedRadS + (2 * (valueJ - referenceEnergy)) / inertia);
      high = at(extremes!.max.valueJ);
      low = at(extremes!.min.valueJ);
      mid = (high + low) / 2;
    }
    speedMid = valid(mid, 'rad/s');
    speedMax = valid(high, 'rad/s');
    speedMin = valid(low, 'rad/s');
    ratio = valid(speed.kind === 'midpoint' ? fluctuation / (inertia * mid * mid) : (high - low) / mid, '1');
    atMid = valid((inertia * mid * mid) / 2, 'J');
  }

  const data: D03Run = {
    params, energyRun: energy, fluctuationOfEnergyJ: fluctuation,
    speedMidRadS: speedMid, speedMaxRadS: speedMax, speedMinRadS: speedMin,
    speedMaxAngleRad: extremes ? valid(extremes.max.angleRad, 'rad') : noCurve(),
    speedMinAngleRad: extremes ? valid(extremes.min.angleRad, 'rad') : noCurve(),
    coefficientOfFluctuationOfSpeed: ratio, flywheelEnergyAtMidJ: atMid,
    cycleTimeS: failed('unsupported', 's', SENTENCES.noCurve), timeMeanSpeedRadS: failed('unsupported', 'rad/s', SENTENCES.noCurve),
    ...(stall === null ? {} : { stallAngleRad: stall }),
    validIntervalRad: energy.kind !== 'curve' ? null : stall === null ? [0, energy.cycleSpanRad] : [(speed as { angleRad: number }).angleRad, stall],
    smallestInertiaKgM2: smallest,
  };
  const curve = curveOf(data);
  if (curve) {
    let cycle: Numeric, mean: Numeric;
    if (stall === null) {
      const time = timeTo(curve, curve.from + curve.span);
      cycle = valid(time, 's');
      mean = valid(curve.span / time, 'rad/s');
    } else {
      cycle = event('s', SENTENCES.noCycle);
      mean = event('rad/s', SENTENCES.noCycle);
    }
    const finished: D03Run = { ...data, cycleTimeS: cycle, timeMeanSpeedRadS: mean };
    curves.set(finished, curve);
    return { status: stall === null ? 'valid' : 'event-limited', data: finished, diagnostics };
  }
  return { status: 'valid', data, diagnostics };
}

/** Speed, flywheel energy and time at one crank angle. Angles from 0 to the cycle angle are taken as given, others are reduced into it. */
export function d03Query(run: D03Run, crankAngleRad: number): Outcome<D03Query> {
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [note('D03.not-finite', SENTENCES.notFinite, ['crankAngleRad'])] };
  const c = curveOf(run);
  if (!c) return { status: 'unsupported', diagnostics: [note('D03.no-speed-curve', SENTENCES.noCurve)] };
  const angle = crankAngleRad >= 0 && crankAngleRad <= c.span ? crankAngleRad : mod(crankAngleRad, c.span);
  // Time runs forward from the reference angle, into the next cycle for the angles before it.
  const ahead = angle < c.from - 1e-12 ? angle + c.span : angle;
  if (c.stall !== null && ahead > c.stall + 1e-9) {
    const reason = stallSentence(c.stall);
    return { status: 'event-limited', data: { speedRadS: event('rad/s', reason), speedLinearisedRadS: event('rad/s', reason), flywheelEnergyJ: event('J', reason), timeFromRefS: event('s', reason) }, diagnostics: [note('D03.stall', reason, ['crankAngleRad'])] };
  }
  const stored = storedEnergy(c.run, angle);
  const squared = Math.max(c.base * c.base + (2 * (stored - c.baseEnergy)) / c.inertia, 0);
  // The straight-line estimate: about the mean speed for a midpoint statement (it meets the exact curve at both extremes), else about the given speed.
  const about = run.params.speed.speedRadS;
  const linear = c.base + (stored - c.baseEnergy) / (c.inertia * about);
  const atStall = c.stall !== null && ahead >= c.stall - 1e-9;
  const time = atStall && creeps(c) ? failed('singular', 's', SENTENCES.timeCreeps) : valid(timeTo(c, atStall ? c.stall! : ahead), 's');
  const data: D03Query = {
    speedRadS: valid(atStall ? 0 : Math.sqrt(squared), 'rad/s'),
    speedLinearisedRadS: valid(linear, 'rad/s'),
    flywheelEnergyJ: valid(atStall ? 0 : (c.inertia * squared) / 2, 'J'),
    timeFromRefS: time,
  };
  return { status: 'valid', data, diagnostics: [] };
}

// -------------------------------------------------------------------------------------------------------------------------------------- Helpers
/** The inertia that holds the speed inside a total band C_s about the mean speed: I = ΔE / (ω² C_s). */
export function inertiaFor(fluctuationOfEnergyJ: number, speedMidRadS: number, coefficient: number): Outcome<{ inertiaKgM2: number }> {
  const faults: Diagnostic[] = [];
  inRange(faults, fluctuationOfEnergyJ, 'fluctuationOfEnergyJ', (v) => v >= 0, 'D03.energy-out-of-range', 'The swing of energy cannot be negative.');
  speedRule(faults, speedMidRadS, 'speedMidRadS');
  inRange(faults, coefficient, 'coefficient', (v) => v > 0 && v < 2, 'D03.fluctuation-out-of-range', SENTENCES.fluctuation);
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  return { status: 'valid', data: { inertiaKgM2: fluctuationOfEnergyJ / (speedMidRadS * speedMidRadS * coefficient) }, diagnostics: [] };
}

/**
 * The time-average speed of a cycle that sweeps `cycleSpanRad` in `cycleTimeS`, ω = span / t_c, and how far it lies below a middle speed, as
 * a share of the middle speed (negative where it lies above). For a stated cycle time, such as one a question prints.
 */
export function timeMeanFromCycle(cycleSpanRad: number, cycleTimeS: number, speedMidRadS: number): Outcome<{ timeMeanSpeedRadS: number; shortfallShare: number }> {
  const faults: Diagnostic[] = [];
  inRange(faults, cycleSpanRad, 'cycleSpanRad', (v) => v > 0, 'D03.not-finite', SENTENCES.notFinite);
  inRange(faults, cycleTimeS, 'cycleTimeS', (v) => v > 0, 'D03.not-finite', SENTENCES.notFinite);
  speedRule(faults, speedMidRadS, 'speedMidRadS');
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  const timeMeanSpeedRadS = cycleSpanRad / cycleTimeS;
  return { status: 'valid', data: { timeMeanSpeedRadS, shortfallShare: (speedMidRadS - timeMeanSpeedRadS) / speedMidRadS }, diagnostics: [] };
}

/** The speed after the flywheel gives out `energyGivenJ` (negative where it takes energy in): ω₂ = √(ω₁² − 2E/I). */
export function speedAfter(speedBeforeRadS: number, energyGivenJ: number, inertiaKgM2: number): CodedNumeric {
  const faults: Diagnostic[] = [];
  speedRule(faults, speedBeforeRadS, 'speedBeforeRadS');
  inRange(faults, energyGivenJ, 'energyGivenJ', () => true, '', '');
  inertiaRule(faults, inertiaKgM2);
  const first = faults[0];
  if (first) return { ...failed('invalid-input', 'rad/s', first.message), code: first.code };
  const held = (inertiaKgM2 * speedBeforeRadS * speedBeforeRadS) / 2;
  if (energyGivenJ >= held * (1 - LIMIT_REL_TOL)) return { ...event('rad/s', SENTENCES.noEnergyLeft), code: 'D03.stall' };
  return valid(Math.sqrt(speedBeforeRadS * speedBeforeRadS - (2 * energyGivenJ) / inertiaKgM2), 'rad/s');
}

/** A flywheel with all its inertia in a thin rim of rectangular section. */
export function d03Rim(params: RimParams): Outcome<D03Rim> {
  if (!isRecord(params)) return { status: 'invalid-input', diagnostics: [note('D03.not-finite', SENTENCES.notFinite, ['parameters'])] };
  const faults: Diagnostic[] = [];
  onlyKeys(faults, params as unknown as Record<string, unknown>, ['inertiaKgM2', 'meanRadiusM', 'densityKgM3', 'widthToThicknessRatio', 'speedRadS'], '');
  inertiaRule(faults, params.inertiaKgM2);
  speedRule(faults, params.speedRadS, 'speedRadS');
  const rim = (value: unknown, field: string, min: number, max: number) => inRange(faults, value, field, (v) => v >= min && v <= max, 'D03.rim-out-of-range', `This value is outside what the model accepts for a rim: from ${min} to ${max}.`);
  rim(params.meanRadiusM, 'meanRadiusM', RIM_RADIUS_MIN_M, RIM_RADIUS_MAX_M);
  rim(params.densityKgM3, 'densityKgM3', DENSITY_MIN_KG_M3, DENSITY_MAX_KG_M3);
  rim(params.widthToThicknessRatio, 'widthToThicknessRatio', RIM_RATIO_MIN, RIM_RATIO_MAX);
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  const massKg = params.inertiaKgM2 / (params.meanRadiusM * params.meanRadiusM);
  const sectionM2 = massKg / (params.densityKgM3 * 2 * Math.PI * params.meanRadiusM);
  const thicknessM = Math.sqrt(sectionM2 / params.widthToThicknessRatio);
  const rimSpeedMS = params.meanRadiusM * params.speedRadS;
  return { status: 'valid', data: { massKg, sectionM2, thicknessM, widthM: params.widthToThicknessRatio * thicknessM, rimSpeedMS, hoopStressPa: params.densityKgM3 * rimSpeedMS * rimSpeedMS }, diagnostics: [] };
}

// ------------------------------------------------------------------------------------------------------------------- Further readings of a run
/**
 * The largest net torque T − T_L of a cycle and its first angle: where the stored energy is rising fastest, which is not where it is highest.
 * Read from D02's curve: 3600 samples and its breakpoints, then golden section about the best of them.
 */
export function largestNetTorque(run: D02Run): Outcome<{ angleRad: number; netTorqueNm: number }> {
  if (run.kind !== 'curve') return { status: 'unsupported', diagnostics: [note('D03.no-speed-curve', SENTENCES.noCurve)] };
  const span = run.cycleSpanRad, step = span / 3600, at = (angle: number) => netTorque(run, mod(angle, span)).net;
  const angles = [...Array.from({ length: 3600 }, (_, i) => i * step), ...run.breakpointsRad].sort((a, b) => a - b);
  let best = 0, value = at(0);
  for (const angle of angles) { const here = at(angle); if (here > value + 1e-9 * Math.max(Math.abs(value), 1)) { best = angle; value = here; } }
  let low = Math.max(best - step, 0), high = Math.min(best + step, span);
  const ratio = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 80 && high - low > 1e-10; i++) {
    const a = high - ratio * (high - low), b = low + ratio * (high - low);
    if (at(a) < at(b)) low = a; else high = b;
  }
  let refined = (low + high) / 2;
  // The values are too flat at a smooth peak to place it closely: the vertex of the parabola through three nearby points does.
  const h = 1e-5, before = at(refined - h), here = at(refined), after = at(refined + h), bend = before - 2 * here + after;
  if (bend < 0 && Math.abs((h * (before - after)) / (2 * bend)) < h) refined += (h * (before - after)) / (2 * bend);
  // A corner or a step keeps the sampled angle: the search must not move off a higher value.
  const angleRad = at(refined) > value ? refined : best;
  return { status: 'valid', data: { angleRad, netTorqueNm: at(angleRad) }, diagnostics: [] };
}

/**
 * The largest gap between the exact speed and the straight-line estimate built about the middle speed, ω_mid C_s² / 8. It occurs where the
 * exact speed equals the middle speed. Only for a run whose middle speed is stated and whose turn completes.
 */
export function largestEstimateGapRadS(run: D03Run): Numeric {
  const mid = run.speedMidRadS, ratio = run.coefficientOfFluctuationOfSpeed;
  if (run.params.speed.kind !== 'midpoint' || mid.status !== 'valid' || ratio.status !== 'valid') return failed('unsupported', 'rad/s', SENTENCES.noCurve);
  return valid((mid.valueSI * ratio.valueSI * ratio.valueSI) / 8, 'rad/s');
}

/** The rim speed at which the hoop stress σ = ρ v² reaches a limit. */
export function rimSpeedAtStress(hoopStressPa: number, densityKgM3: number): Numeric {
  const stressFine = Number.isFinite(hoopStressPa) && hoopStressPa > 0, densityFine = Number.isFinite(densityKgM3) && densityKgM3 >= DENSITY_MIN_KG_M3 && densityKgM3 <= DENSITY_MAX_KG_M3;
  if (!stressFine || !densityFine) return failed('invalid-input', 'm/s', SENTENCES.notFinite);
  return valid(Math.sqrt(hoopStressPa / densityKgM3), 'm/s');
}
