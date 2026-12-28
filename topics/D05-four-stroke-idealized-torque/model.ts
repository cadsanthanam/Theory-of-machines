// D05 science: the idealised torque of a four-stroke cylinder over 720° of crank angle, its work, mean torque, power and stored energy,
// and the flywheel it calls for. SI in, SI out; torque counter-clockwise positive; a stroke's work is the work done on the crank.
// The integrals are D02's, the steady gas load through the crank is D01's torque, and the flywheel size is D03's; none of them is written
// again here. Equations, states and input rules: topic SSOT section 2. The stroke works are given numbers, not a combustion result.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { d01ForcesAt, d01Run, validateD01Params } from '../D01-slider-crank-forces-torque/model';
import type { D01Forces, D01Params, D01RunData } from '../D01-slider-crank-forces-torque/model';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Query, EngineCurve, PolylineCurve } from '../D02-turning-moment-energy/model';
import { inertiaFor } from '../D03-flywheel-sizing-speed/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd05-four-stroke-torque';
export const MODEL_VERSION = '0.1.0';
export const CYCLE_SPAN_RAD = 4 * Math.PI;
export const STROKE_WORK_MAX_J = 1e6;
export const CRANK_SPEED_MAX_RAD_S = 1000;
/** A net work within this share of the largest stroke work (or of 1 J) is no net work. */
export const NO_WORK_BAND = 1e-9;
/** In cycle order, each half a turn, suction first. */
export const STROKE_NAMES = ['suction', 'compression', 'expansion', 'exhaust'] as const;
/** +1 where the piston moves toward the shaft. */
const TOWARD_SHAFT = [1, -1, 1, -1] as const;

export type StrokeName = (typeof STROKE_NAMES)[number];
export type StrokeShape =
  | { readonly kind: 'triangle' }
  | { readonly kind: 'steady-load-through-crank'; readonly crankRadiusM: number; readonly rodLengthM: number };
export interface D05Params {
  /** Work done on the crank in suction, compression, expansion and exhaust, in that order. */
  readonly strokeWorksJ: readonly number[];
  readonly shape: StrokeShape;
  readonly crankSpeedRadS: number;
  /** May be left out. A four-stroke cycle is 4π; any other value is refused. */
  readonly cycleSpanRad?: number;
}
export interface D05Stroke { readonly name: StrokeName; readonly fromRad: number; readonly toRad: number; readonly workJ: number }
export type CycleState = 'driving' | 'no-net-work' | 'motored';
export interface D05Run {
  readonly params: D05Params;
  readonly cycleSpanRad: number;
  readonly strokes: readonly D05Stroke[];
  /** The torque of largest size in each stroke, with its sign and where it is. */
  readonly strokePeakTorquesNm: readonly number[];
  readonly strokePeakAnglesRad: readonly number[];
  /** Steady-load shape only: the gas load of each stroke, positive toward the shaft, and the longest torque arm of the crank. */
  readonly strokeGasLoadsTowardShaftN?: readonly number[];
  readonly longestTorqueArmM?: number;
  readonly netWorkPerCycleJ: number;
  readonly meanTorqueNm: number;
  readonly powerW: number;
  readonly cyclesPerSecond: number;
  readonly cycleState: CycleState;
  /** Starts with suction at 0; the working stroke starts at 2π. */
  readonly torqueCurve: PolylineCurve | EngineCurve;
  /** D02's run against a steady load equal to the mean torque: crossings, stored energy and fluctuation. */
  readonly energy: D02CurveRun;
  readonly coefficientOfFluctuationOfEnergy: Numeric;
}
export interface D05Query { readonly torqueNm: number; readonly storedEnergyJ: number; readonly strokeName: StrokeName }
export interface D05Flywheel { readonly inertiaKgM2: number; readonly speedMinRadS: number; readonly speedMaxRadS: number }

// ── The four-stroke relations D05 owns ──────────────────────────────────────────────────────────────────────────────

/** One cycle takes two turns. */
export const cyclesPerSecond = (crankSpeedRadS: number): number => crankSpeedRadS / CYCLE_SPAN_RAD;
export const meanTorqueFromWork = (netWorkJ: number): number => netWorkJ / CYCLE_SPAN_RAD;
/** Keeps the sign of the work: a negative power has to be supplied from outside. */
export const powerFromWork = (netWorkJ: number, crankSpeedRadS: number): number => netWorkJ * cyclesPerSecond(crankSpeedRadS);
export const workFromPower = (powerW: number, crankSpeedRadS: number): number => powerW / cyclesPerSecond(crankSpeedRadS);
/** The lowest and highest speed of a total band `coefficient` about `speed`, in whatever unit the speed is given. */
export const speedBand = (speed: number, coefficient: number): { min: number; max: number } => ({ min: speed * (1 - coefficient / 2), max: speed * (1 + coefficient / 2) });
/** The steady gas load on each stroke that does its work over a travel of twice the crank radius. */
export const steadyLoadsFromWorks = (strokeWorksJ: readonly number[], crankRadiusM: number): number[] =>
  strokeWorksJ.map((work, k) => (TOWARD_SHAFT[k]! * work) / (2 * crankRadiusM) + 0);
/** The work of each stroke from a steady gas load toward the shaft and the piston's stroke. */
export const strokeWorksFromLoads = (loadsTowardShaftN: readonly number[], strokeM: number): number[] =>
  loadsTowardShaftN.map((load, k) => TOWARD_SHAFT[k]! * load * strokeM + 0);

const triangles = (works: readonly number[]): PolylineCurve => ({
  kind: 'polyline', cycleSpanRad: CYCLE_SPAN_RAD,
  vertices: [[0, 0], ...works.flatMap((work, k): [number, number][] => [[(k + 0.5) * Math.PI, (2 * work) / Math.PI + 0], [(k + 1) * Math.PI, 0]])],
});
const engineFor = (works: readonly number[], crankRadiusM: number, rodLengthM: number, crankSpeedRadS: number): D01Params => ({
  crankRadiusM, rodLengthM, reciprocatingMassKg: 0, crankSpeedRadS, strokeElevationDeg: 0,
  gasLoad: { kind: 'per-half-turn', towardShaftN: steadyLoadsFromWorks(works, crankRadiusM) },
});

// ── Input rules ───────────────────────────────────────────────────────────────────────────────────────────────────

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const OUTSIDE = 'This value is outside what the model accepts here';
const unknownField = (field: string) => note('D05.unknown-field', 'This input is not one the model takes.', field);

export type D05Validation = { ok: true; value: D05Params } | { ok: false; status: 'invalid-input' | 'unsupported'; diagnostics: Diagnostic[] };

export function validateD05Params(raw: unknown): D05Validation {
  const refuse = (diagnostics: Diagnostic[], status: 'invalid-input' | 'unsupported' = 'invalid-input'): D05Validation => ({ ok: false, status, diagnostics });
  if (!isRecord(raw)) return refuse([note('D05.not-finite', `${OUTSIDE}: enter the four stroke works and the speed.`, 'parameters')]);
  const found: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!['strokeWorksJ', 'shape', 'crankSpeedRadS', 'cycleSpanRad'].includes(key)) found.push(unknownField(key));

  const works = raw.strokeWorksJ;
  if (!Array.isArray(works) || works.length !== 4) found.push(note('D05.stroke-count', 'Give one work for each of the four strokes.', 'strokeWorksJ'));
  else works.forEach((work: unknown, k) => {
    if (typeof work !== 'number' || !Number.isFinite(work)) found.push(note('D05.not-finite', `${OUTSIDE}: enter a number.`, `strokeWorksJ.${k}`));
    else if (Math.abs(work) > STROKE_WORK_MAX_J) found.push(note('D05.out-of-range', `${OUTSIDE}: a stroke work of at most 1 000 000 J either way.`, `strokeWorksJ.${k}`));
  });

  const speed = raw.crankSpeedRadS;
  if (typeof speed !== 'number' || !Number.isFinite(speed)) found.push(note('D05.not-finite', `${OUTSIDE}: enter a number.`, 'crankSpeedRadS'));
  else if (speed <= 0) found.push(note('D05.speed-not-positive', 'Choose a speed above zero.', 'crankSpeedRadS'));
  else if (speed > CRANK_SPEED_MAX_RAD_S) found.push(note('D05.speed-out-of-range', 'Choose a speed up to 1000 rad/s (about 9500 rev/min).', 'crankSpeedRadS'));

  const shape = raw.shape;
  if (!isRecord(shape) || (shape.kind !== 'triangle' && shape.kind !== 'steady-load-through-crank')) {
    found.push(note('D05.shape-unknown', 'Choose the shape of the strokes.', 'shape'));
  } else {
    const keys = shape.kind === 'triangle' ? ['kind'] : ['kind', 'crankRadiusM', 'rodLengthM'];
    for (const key of Object.keys(shape)) if (!keys.includes(key)) found.push(unknownField(`shape.${key}`));
    // The crank and the rod are D01's inputs: its own rules and sentences.
    if (shape.kind === 'steady-load-through-crank' && !found.some((d) => d.fields.some((f) => f.startsWith('strokeWorksJ')))) {
      const checked = validateD01Params(engineFor(works as number[], shape.crankRadiusM as number, shape.rodLengthM as number, 1));
      if (!checked.ok) found.push(...checked.diagnostics);
    }
  }

  const span = raw.cycleSpanRad;
  if (span !== undefined && (typeof span !== 'number' || !Number.isFinite(span))) found.push(note('D05.not-finite', `${OUTSIDE}: enter a number.`, 'cycleSpanRad'));
  if (found.length) return refuse(found);
  if (span !== undefined && Math.abs((span as number) - CYCLE_SPAN_RAD) > 1e-9) {
    return refuse([note('D05.not-four-stroke', 'This topic covers the four-stroke cycle.', 'cycleSpanRad')], 'unsupported');
  }
  return { ok: true, value: raw as unknown as D05Params };
}

// ── Run and query ─────────────────────────────────────────────────────────────────────────────────────────────────

const NO_WORK_REASON = 'Not defined: the work per cycle is zero.';
const NEGATIVE_WORK_REASON = 'Not defined: this cycle gives no work to compare with.';
/** Whole watts, as the readout prints them; a very small power keeps three figures. */
const figure = (value: number) => (value >= 10 ? String(Math.round(value)) : String(Number(value.toPrecision(3))));

/** Where each stroke's torque is largest in size, and what it is there. */
function strokePeaks(works: readonly number[], shape: StrokeShape, engine: D01Params | undefined) {
  if (!engine) {
    return { strokePeakTorquesNm: works.map((w) => (2 * w) / Math.PI + 0), strokePeakAnglesRad: works.map((_, k) => (k + 0.5) * Math.PI) };
  }
  const run = (d01Run(engine) as { data: D01RunData }).data;
  // The torque arm is longest at the same distance from the extended stop on each side of it.
  const rest = ((run.longestTorqueArmAngleRad % Math.PI) + Math.PI) % Math.PI, into = Math.min(rest, Math.PI - rest);
  const strokePeakAnglesRad = works.map((_, k) => k * Math.PI + (k % 2 === 0 ? into : Math.PI - into));
  return {
    strokePeakAnglesRad,
    strokePeakTorquesNm: strokePeakAnglesRad.map((angle) => (d01ForcesAt(engine, angle) as { data: D01Forces }).data.crankTorqueNm + 0),
    strokeGasLoadsTowardShaftN: steadyLoadsFromWorks(works, (shape as { crankRadiusM: number }).crankRadiusM),
    longestTorqueArmM: Math.abs(run.longestTorqueArmM),
  };
}

export function d05Run(params: D05Params): Outcome<D05Run> {
  const checked = validateD05Params(params);
  if (!checked.ok) return { status: checked.status, diagnostics: checked.diagnostics };
  const p = checked.value, works = p.strokeWorksJ, shape = p.shape;

  const engine = shape.kind === 'triangle' ? undefined : engineFor(works, shape.crankRadiusM, shape.rodLengthM, p.crankSpeedRadS);
  const torqueCurve: PolylineCurve | EngineCurve = engine ? { kind: 'engine', engine } : triangles(works);
  const energyOutcome = d02Run({ curve: torqueCurve });
  if (energyOutcome.status !== 'valid') return { status: energyOutcome.status as 'invalid-input', diagnostics: energyOutcome.diagnostics };
  const energy = energyOutcome.data as D02CurveRun;

  const largest = Math.max(...works.map(Math.abs), 1);
  const none = Math.abs(energy.workPerCycleJ) <= NO_WORK_BAND * largest;
  const netWorkPerCycleJ = none ? 0 : energy.workPerCycleJ;
  const cycleState: CycleState = none ? 'no-net-work' : netWorkPerCycleJ > 0 ? 'driving' : 'motored';
  const powerW = powerFromWork(netWorkPerCycleJ, p.crankSpeedRadS);

  const diagnostics: Diagnostic[] = [];
  if (cycleState !== 'driving') {
    const message = cycleState === 'motored'
      ? `This cycle takes in more work than it gives out. It cannot run by itself: something must drive it, here with ${figure(-powerW)} W.`
      : works.every((w) => w === 0) ? 'Nothing happens in this cycle.'
        : 'This cycle gives back exactly the work it takes. It can keep turning only if nothing is connected to it.';
    diagnostics.push(note('D05.net-work-not-positive', message, 'strokeWorksJ'));
  }
  diagnostics.push(...energyOutcome.diagnostics);
  const share = energy.coefficientOfFluctuationOfEnergy;
  const coefficientOfFluctuationOfEnergy: Numeric = cycleState === 'driving' ? share
    : { valueSI: null, unitSI: '1', status: cycleState === 'motored' ? 'unsupported' : 'singular', reason: cycleState === 'motored' ? NEGATIVE_WORK_REASON : NO_WORK_REASON };

  return {
    status: 'valid', diagnostics,
    data: {
      params: p, cycleSpanRad: CYCLE_SPAN_RAD,
      strokes: STROKE_NAMES.map((name, k) => ({ name, fromRad: k * Math.PI, toRad: (k + 1) * Math.PI, workJ: works[k]! })),
      ...strokePeaks(works, shape, engine),
      netWorkPerCycleJ, meanTorqueNm: meanTorqueFromWork(netWorkPerCycleJ), powerW, cyclesPerSecond: cyclesPerSecond(p.crankSpeedRadS), cycleState,
      torqueCurve, energy, coefficientOfFluctuationOfEnergy,
    },
  };
}

/** Torque, stored energy and stroke at one angle. A stroke end belongs to the stroke it starts; other angles are reduced into the cycle. */
export function d05Query(run: D05Run, crankAngleRad: number): Outcome<D05Query> {
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [note('D05.not-finite', `${OUTSIDE}: enter a number.`, 'crankAngleRad')] };
  const rest = crankAngleRad % CYCLE_SPAN_RAD, angle = rest < 0 ? rest + CYCLE_SPAN_RAD : rest;
  const at = d02Query(run.energy, angle);
  if (at.status !== 'valid') return { status: at.status as 'invalid-input', diagnostics: at.diagnostics };
  const { torqueNm, storedEnergyJ } = at.data as D02Query;
  return {
    status: 'valid', diagnostics: [],
    data: { torqueNm: torqueNm.valueSI!, storedEnergyJ: storedEnergyJ.valueSI!, strokeName: STROKE_NAMES[Math.min(3, Math.floor((angle + 1e-9) / Math.PI))]! },
  };
}

/** The flywheel that keeps the speed inside a total band `coefficient` about the run's speed, by D03's relation. */
export function d05Flywheel(run: D05Run, coefficient: number): Outcome<D05Flywheel> {
  const speed = run.params.crankSpeedRadS, swing = run.energy.fluctuationOfEnergyJ;
  const found = inertiaFor(swing.valueSI!, speed, coefficient);
  if (found.status !== 'valid') return { status: found.status as 'invalid-input', diagnostics: found.diagnostics };
  return {
    status: 'valid', diagnostics: [],
    data: { inertiaKgM2: (found.data as { inertiaKgM2: number }).inertiaKgM2, speedMinRadS: speedBand(speed, coefficient).min, speedMaxRadS: speedBand(speed, coefficient).max },
  };
}
