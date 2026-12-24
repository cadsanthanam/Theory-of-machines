// D01 science: the forces in an in-line slider-crank and the torque they give the crank. SI in, SI out.
// Frame D-xy-ccw-v1 (topic SSOT 2.1): crank shaft at the origin, +x toward the piston, crank angle counter-clockwise from the extended stop.
// The piston position comes from M04, its travel per radian from K02 and the rate of that from K06; none of them is written again here.
// Equations, states and input rules: topic SSOT section 2. No React, no drawing. D02, D04, D05 and D09 consume the exported functions.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { queryAt } from '../M04-single-slider-crank-inversions/model';
import { rigInput, shortFormulaSpeed, velocitiesAt } from '../K02-slider-crank-velocity/model';
import { accelerationsAt, shortFormulaAccel, zeroAcceleration } from '../K06-slider-crank-acceleration/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd01-slider-crank-forces';
export const MODEL_VERSION = '0.1.0';
export const STANDARD_GRAVITY_M_S2 = 9.80665;
export const CRANK_RADIUS_MIN_M = 0.02;
export const CRANK_RADIUS_MAX_M = 0.12;
export const ROD_LENGTH_MIN_M = 0.04;
export const ROD_LENGTH_MAX_M = 0.3;
/** The rod must be longer than the crank by more than this; closer than that the pose cannot be told from a rod at right angles to the stroke. */
export const ROD_CLEARANCE_MIN_M = 1e-9;
export const MASS_MAX_KG = 50;
export const CRANK_SPEED_MAX_RAD_S = 1000;
export const GAS_LOAD_MAX_N = 1e6;
export const PRESSURE_MAX_PA = 5e7;
export const BORE_MIN_M = 0.01;
export const BORE_MAX_M = 0.5;
export const STROKE_ELEVATIONS_DEG = [0, 90, -90] as const;

export type StrokeElevationDeg = (typeof STROKE_ELEVATIONS_DEG)[number];
/** Positive toward the shaft. A half-turn list holds two values (one turn) or four (two turns); value k applies from (k - 1)·180° to k·180°. */
export type GasLoad =
  | { readonly kind: 'force'; readonly towardShaftN: number }
  | { readonly kind: 'single-acting'; readonly gaugePressurePa: number; readonly boreM: number }
  | { readonly kind: 'double-acting'; readonly coverPressurePa: number; readonly crankSidePressurePa: number; readonly boreM: number; readonly pistonRodM: number }
  | { readonly kind: 'per-half-turn'; readonly towardShaftN: readonly number[] };

export interface D01MechanismParams {
  readonly crankRadiusM: number;
  readonly rodLengthM: number;
  /** Mass that moves with the piston; the rod itself has none in this model. */
  readonly reciprocatingMassKg: number;
  /** Steady, counter-clockwise; 0 is the crank at rest. */
  readonly crankSpeedRadS: number;
}
export interface D01Params extends D01MechanismParams {
  /** 0 horizontal, +90 cylinder above the shaft, -90 cylinder below it. */
  readonly strokeElevationDeg: StrokeElevationDeg;
  readonly gasLoad: GasLoad;
}

export interface D01ShortForms {
  readonly pistonAccelerationMS2: number;
  readonly pistonEffortTowardShaftN: number;
  readonly crankTorqueNm: number;
}
export interface D01Forces {
  /** The asked angle reduced into one cycle. */
  readonly crankAngleRad: number;
  readonly cycleSpanRad: number;
  /** 1 for the first half turn of the cycle, up to 2 or 4. At a stop the half turn that begins there applies. */
  readonly halfTurn: number;
  readonly pistonPositionM: number;
  /** Positive away from the shaft, as is the acceleration. */
  readonly pistonVelocityMS: number;
  readonly pistonAccelerationMS2: number;
  readonly dxDthetaM: number;
  readonly d2xDtheta2M: number;
  /** Angle of the rod below the line of stroke. */
  readonly rodSlantRad: number;
  /** -dx/dθ: positive where the piston moves toward the shaft. */
  readonly torqueArmM: number;
  readonly gasLoadTowardShaftN: number;
  readonly weightTowardShaftN: number;
  readonly weightAcrossStrokeN: number;
  readonly inertiaForceAwayFromShaftN: number;
  readonly pistonEffortTowardShaftN: number;
  /** Positive in compression. */
  readonly rodForceCompressionN: number;
  /** Side thrust: the guide on the piston, along +y. */
  readonly wallForceOnPistonYN: number;
  /** The side thrust and, for a horizontal cylinder, the piston's weight that rests on the guide. */
  readonly guideForceOnPistonYN: number;
  readonly crankPinEffortN: number;
  readonly crankRadialForceTowardShaftN: number;
  /** Counter-clockwise positive. */
  readonly crankTorqueNm: number;
  /** The two-term forms: approximate. */
  readonly approxTwoHarmonic: D01ShortForms;
  /** The crank speed at which the piston effort is zero at this angle, or why there is none. */
  readonly reversalSpeedRadS: Numeric;
}
export interface D01TorqueCurve {
  readonly kind: 'engine';
  readonly cycleSpanRad: number;
  /** One sample a degree, both ends of the cycle included. */
  readonly angleRad: readonly number[];
  readonly torqueNm: readonly number[];
}
/** Run results over one cycle (0 to 2π, or 4π for a four-value half-turn list). "Largest" and "longest" are by size, with the sign kept. */
export interface D01RunData {
  readonly strokeM: number;
  readonly cycleSpanRad: number;
  readonly torqueCurve: D01TorqueCurve;
  readonly longestTorqueArmM: number;
  readonly longestTorqueArmAngleRad: number;
  readonly greatestTorqueNm: number;
  readonly greatestTorqueAngleRad: number;
  readonly mostNegativeTorqueNm: number;
  readonly mostNegativeTorqueAngleRad: number;
  readonly largestPistonEffortN: number;
  readonly largestPistonEffortAngleRad: number;
  readonly largestRodForceN: number;
  readonly largestRodForceAngleRad: number;
  readonly largestSideThrustN: number;
  readonly largestSideThrustAngleRad: number;
  readonly halfTurnWorkJ: readonly number[];
  readonly cycleWorkJ: number;
  /** Work over the cycle divided by the cycle span. */
  readonly meanTorqueNm: number;
  readonly lowestReversalSpeedRadS: Numeric;
  /** Null when no angle has a reversal speed. */
  readonly lowestReversalSpeedAngleRad: number | null;
  /** The angle intervals of the cycle in which no speed reverses the piston effort. */
  readonly noReversalIntervalsRad: readonly (readonly [number, number])[];
}

/** Why an angle has no reversal speed (the `reason` of the quantity). */
export const REVERSAL_REASONS = {
  noMass: 'no reciprocating mass',
  noLoad: 'no gas load or weight',
  noAcceleration: 'the piston is not accelerating at this angle',
  inertiaWithLoad: 'inertia acts with the load at this angle',
} as const;
/** The learner's sentence for each reason (topic SSOT 2.6). */
export const REVERSAL_SENTENCES: Readonly<Record<string, string>> = {
  [REVERSAL_REASONS.noMass]: 'Not defined: there is no piston mass to change the effort.',
  [REVERSAL_REASONS.noLoad]: 'Not defined: there is no gas load or weight to reverse.',
  [REVERSAL_REASONS.noAcceleration]: 'Not defined: the piston is not speeding up or slowing down here, so speed does not change the piston effort.',
  [REVERSAL_REASONS.inertiaWithLoad]: "Not defined: at this angle the piston's inertia pushes the same way as the gas load, so no speed makes the piston effort zero.",
};

const TWO_PI = 2 * Math.PI;
const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const STATIC_CASE = () => note('D01.static-case', 'The crank is at rest. Nothing is being speeded up, so the piston effort equals the gas load.', 'crankSpeedRadS');
const ABOVE_RANGE = () => note('D01.reversal-above-speed-range', 'This speed is higher than the model allows, so the Experiment cannot reach it.', 'crankSpeedRadS');

/** Collects faults: one diagnostic for each code, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) { const d = found.get(code); if (!d) found.set(code, note(code, message, field)); else if (!d.fields.includes(field)) d.fields.push(field); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
type Raw = Readonly<Record<string, unknown>>;
const isRecord = (v: unknown): v is Raw => v !== null && typeof v === 'object' && !Array.isArray(v);

function onlyKeys(bad: Faults, raw: Raw, allowed: readonly string[], prefix = ''): void {
  for (const key of Object.keys(raw)) if (!allowed.includes(key)) bad.add('D01.unknown-field', 'This input is not one the model takes.', prefix + key);
}
/** A finite number, or null after recording that the entry is missing or not a number. */
function numberAt(bad: Faults, value: unknown, field: string): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  bad.add('D01.value-missing', 'Enter a number.', field);
  return null;
}

const MECHANISM_KEYS = ['crankRadiusM', 'rodLengthM', 'reciprocatingMassKg', 'crankSpeedRadS'] as const;
function checkMechanism(bad: Faults, raw: Raw): void {
  const r = numberAt(bad, raw.crankRadiusM, 'crankRadiusM'), l = numberAt(bad, raw.rodLengthM, 'rodLengthM');
  const m = numberAt(bad, raw.reciprocatingMassKg, 'reciprocatingMassKg'), w = numberAt(bad, raw.crankSpeedRadS, 'crankSpeedRadS');
  if (r !== null && (r < CRANK_RADIUS_MIN_M || r > CRANK_RADIUS_MAX_M)) bad.add('D01.crank-out-of-range', 'Choose a crank from 20 to 120 mm.', 'crankRadiusM');
  if (l !== null && (l < ROD_LENGTH_MIN_M || l > ROD_LENGTH_MAX_M)) bad.add('D01.rod-out-of-range', 'Choose a rod from 40 to 300 mm, longer than the crank.', 'rodLengthM');
  if (r !== null && l !== null && l - r <= ROD_CLEARANCE_MIN_M) bad.add('D01.rod-not-longer-than-crank', 'The rod must be longer than the crank, or the crank cannot turn all the way round.', 'rodLengthM');
  if (m !== null && (m < 0 || m > MASS_MAX_KG)) bad.add('D01.mass-out-of-range', 'Choose a mass from 0 to 50 kg.', 'reciprocatingMassKg');
  if (w !== null && (w < 0 || w > CRANK_SPEED_MAX_RAD_S)) bad.add('D01.speed-out-of-range', 'Choose a speed from 0 to 1000 rad/s, turning counter-clockwise.', 'crankSpeedRadS');
}

function checkForce(bad: Faults, value: unknown, field: string): void {
  const f = numberAt(bad, value, field);
  if (f !== null && Math.abs(f) > GAS_LOAD_MAX_N) bad.add('D01.gas-load-out-of-range', 'Choose a gas load of at most 1 000 000 N either way.', field);
}
function checkPressure(bad: Faults, value: unknown, field: string): void {
  if (!(typeof value === 'number' && Math.abs(value) <= PRESSURE_MAX_PA)) bad.add('D01.pressure-out-of-range', 'Choose a pressure of at most 50 MPa.', field);
}
function checkBore(bad: Faults, value: unknown, field: string): number | null {
  const d = numberAt(bad, value, field);
  if (d !== null && (d < BORE_MIN_M || d > BORE_MAX_M)) bad.add('D01.bore-out-of-range', 'Choose a bore from 10 to 500 mm.', field);
  return d;
}

function checkGasLoad(bad: Faults, gas: unknown): void {
  if (!isRecord(gas)) { bad.add('D01.gas-load-kind-unknown', 'Choose how the gas load is given.', 'gasLoad'); return; }
  switch (gas.kind) {
    case 'force':
      onlyKeys(bad, gas, ['kind', 'towardShaftN'], 'gasLoad.');
      checkForce(bad, gas.towardShaftN, 'gasLoad.towardShaftN');
      return;
    case 'single-acting':
      onlyKeys(bad, gas, ['kind', 'gaugePressurePa', 'boreM'], 'gasLoad.');
      checkPressure(bad, gas.gaugePressurePa, 'gasLoad.gaugePressurePa');
      checkBore(bad, gas.boreM, 'gasLoad.boreM');
      return;
    case 'double-acting': {
      onlyKeys(bad, gas, ['kind', 'coverPressurePa', 'crankSidePressurePa', 'boreM', 'pistonRodM'], 'gasLoad.');
      checkPressure(bad, gas.coverPressurePa, 'gasLoad.coverPressurePa');
      checkPressure(bad, gas.crankSidePressurePa, 'gasLoad.crankSidePressurePa');
      const bore = checkBore(bad, gas.boreM, 'gasLoad.boreM'), rod = numberAt(bad, gas.pistonRodM, 'gasLoad.pistonRodM');
      if (rod !== null && rod < 0) bad.add('D01.piston-rod-out-of-range', 'The piston rod diameter cannot be negative.', 'gasLoad.pistonRodM');
      if (rod !== null && bore !== null && rod >= bore) bad.add('D01.piston-rod-not-smaller-than-bore', 'The piston rod must be thinner than the cylinder bore.', 'gasLoad.pistonRodM');
      return;
    }
    case 'per-half-turn': {
      onlyKeys(bad, gas, ['kind', 'towardShaftN'], 'gasLoad.');
      const list: unknown = gas.towardShaftN;
      if (!Array.isArray(list) || (list.length !== 2 && list.length !== 4)) bad.add('D01.half-turn-load-count', 'Give one load for each half turn: two for one turn, four for two turns.', 'gasLoad.towardShaftN');
      if (Array.isArray(list)) list.forEach((f: unknown, i) => checkForce(bad, f, `gasLoad.towardShaftN.${i}`));
      return;
    }
    default:
      bad.add('D01.gas-load-kind-unknown', 'Choose how the gas load is given.', 'gasLoad.kind');
  }
}

/** The input rules of the model: every fault at once, before anything is solved. */
export function validateD01Params(raw: unknown): { ok: true; value: D01Params } | { ok: false; diagnostics: Diagnostic[] } {
  const bad = faults();
  if (!isRecord(raw)) return { ok: false, diagnostics: [note('D01.value-missing', 'Enter a number.', 'parameters')] };
  onlyKeys(bad, raw, [...MECHANISM_KEYS, 'strokeElevationDeg', 'gasLoad']);
  checkMechanism(bad, raw);
  if (!(STROKE_ELEVATIONS_DEG as readonly unknown[]).includes(raw.strokeElevationDeg)) bad.add('D01.stroke-direction-unknown', 'Choose horizontal, cylinder above or cylinder below.', 'strokeElevationDeg');
  checkGasLoad(bad, raw.gasLoad);
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: raw as unknown as D01Params };
}

/** The piston areas a gauge pressure acts on: the piston rod takes area from the crank side only. */
export function d01PistonAreasM2(boreM: number, pistonRodM = 0): { readonly coverSideM2: number; readonly crankSideM2: number } {
  const coverSideM2 = (Math.PI * boreM * boreM) / 4;
  return { coverSideM2, crankSideM2: coverSideM2 - (Math.PI * pistonRodM * pistonRodM) / 4 };
}

/** The load on each half turn of one cycle. A load that stays the same is the same value twice. */
function halfTurnLoads(gas: GasLoad): readonly number[] {
  if (gas.kind === 'per-half-turn') return gas.towardShaftN;
  if (gas.kind === 'force') return [gas.towardShaftN, gas.towardShaftN];
  const areas = d01PistonAreasM2(gas.boreM, gas.kind === 'double-acting' ? gas.pistonRodM : 0);
  const force = gas.kind === 'single-acting' ? gas.gaugePressurePa * areas.coverSideM2 : gas.coverPressurePa * areas.coverSideM2 - gas.crankSidePressurePa * areas.crankSideM2;
  return [force, force];
}

const mod = (value: number, span: number) => { const rest = value % span; return rest < 0 ? rest + span : rest; };
/** Which half turn an angle is in, counted from 0; an angle within rounding of a stop belongs to the half turn that begins there. */
function halfTurnOf(angleRad: number): number {
  const halves = angleRad / Math.PI, nearest = Math.round(halves);
  return Math.abs(halves - nearest) < 1e-9 ? nearest : Math.floor(halves);
}

interface Kinematics { readonly x: number; readonly slant: number; readonly dx: number; readonly d2x: number }
/** Position (M04), dx/dθ (K02) and d²x/dθ² (K06), the last two read at 1 rad/s so that they hold at any speed, rest included. */
function kinematicsAt(p: D01MechanismParams, angleRad: number): Kinematics {
  const rMm = p.crankRadiusM * 1000, lMm = p.rodLengthM * 1000, q = mod(angleRad, TWO_PI);
  const pose = queryAt(rigInput(rMm, lMm), q), speed = velocitiesAt(rMm, lMm, q, 1), rate = accelerationsAt(rMm, lMm, q, 1);
  return { x: pose.x!, slant: -pose.theta3! + 0, dx: speed.vB![0], d2x: rate.aB![0] };
}

/** Weight of the reciprocating parts along the stroke (toward the shaft) and across it. The three directions are exact. */
function weightOf(p: D01Params): { readonly along: number; readonly across: number } {
  const w = p.reciprocatingMassKg * STANDARD_GRAVITY_M_S2;
  return p.strokeElevationDeg === 0 ? { along: 0, across: w } : { along: p.strokeElevationDeg > 0 ? w : -w, across: 0 };
}

/** Force balance of the piston and of the crank pin at one angle, under the gas load `loadN`. */
function forcesAt(p: D01Params, loadN: number, angleRad: number) {
  const kin = kinematicsAt(p, angleRad), weight = weightOf(p), w = p.crankSpeedRadS;
  const acceleration = w * w * kin.d2x + 0, inertia = -p.reciprocatingMassKg * acceleration + 0;
  const effort = loadN + weight.along - inertia;
  const rod = effort / Math.cos(kin.slant), side = effort * Math.tan(kin.slant);
  const pin = rod * Math.sin(angleRad + kin.slant), radial = rod * Math.cos(angleRad + kin.slant);
  return { kin, weight, acceleration, inertia, effort, rod, side, pin, radial, torque: pin * p.crankRadiusM };
}

function reversalAt(p: D01Params, loadN: number, d2x: number): Numeric {
  const none = (reason: string): Numeric => ({ valueSI: null, unitSI: 'rad/s', status: 'infeasible', reason });
  if (p.reciprocatingMassKg === 0) return none(REVERSAL_REASONS.noMass);
  const net = loadN + weightOf(p).along;
  if (Math.abs(net) <= 1e-12 * Math.max(1, Math.abs(loadN))) return none(REVERSAL_REASONS.noLoad);
  if (Math.abs(d2x) <= 1e-12 * p.crankRadiusM) return none(REVERSAL_REASONS.noAcceleration);
  if (net * d2x > 0) return none(REVERSAL_REASONS.inertiaWithLoad);
  return { valueSI: Math.sqrt(-net / (p.reciprocatingMassKg * d2x)), unitSI: 'rad/s', status: 'valid' };
}

function runDiagnostics(p: D01MechanismParams, reversal?: Numeric): Diagnostic[] {
  return [...(p.crankSpeedRadS === 0 ? [STATIC_CASE()] : []), ...(reversal?.status === 'valid' && reversal.valueSI > CRANK_SPEED_MAX_RAD_S ? [ABOVE_RANGE()] : [])];
}
const badAngle = (field: string): Diagnostic => note('D01.value-missing', 'Enter a number.', field);

/** The two-term torque under the gas load `loadN`, with the acceleration and the piston effort it rests on. */
function shortFormsAt(p: D01Params, loadN: number, angleRad: number): D01ShortForms {
  const rMm = p.crankRadiusM * 1000, lMm = p.rodLengthM * 1000, q = mod(angleRad, TWO_PI);
  const pistonAccelerationMS2 = shortFormulaAccel(rMm, lMm, q, p.crankSpeedRadS) + 0;
  const pistonEffortTowardShaftN = loadN + weightOf(p).along + p.reciprocatingMassKg * pistonAccelerationMS2;
  // shortFormulaSpeed at 1 rad/s is the two-term dx/dθ.
  return { pistonAccelerationMS2, pistonEffortTowardShaftN, crankTorqueNm: -pistonEffortTowardShaftN * shortFormulaSpeed(rMm, lMm, q, 1) + 0 };
}

/** Every force, the torque and the reversal speed at one crank angle (any finite value, reduced into the cycle). */
export function d01ForcesAt(params: D01Params, crankAngleRad: number): Outcome<D01Forces> {
  const checked = validateD01Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [badAngle('crankAngleRad')] };
  const p = checked.value, loads = halfTurnLoads(p.gasLoad), span = loads.length * Math.PI;
  const angle = mod(crankAngleRad, span), half = mod(halfTurnOf(angle), loads.length), load = loads[half]!;
  const f = forcesAt(p, load, angle);
  const reversal = reversalAt(p, load, f.kin.d2x);
  const data: D01Forces = {
    crankAngleRad: angle, cycleSpanRad: span, halfTurn: half + 1,
    pistonPositionM: f.kin.x, pistonVelocityMS: p.crankSpeedRadS * f.kin.dx + 0, pistonAccelerationMS2: f.acceleration,
    dxDthetaM: f.kin.dx, d2xDtheta2M: f.kin.d2x, rodSlantRad: f.kin.slant, torqueArmM: -f.kin.dx + 0,
    gasLoadTowardShaftN: load, weightTowardShaftN: f.weight.along, weightAcrossStrokeN: f.weight.across,
    inertiaForceAwayFromShaftN: f.inertia, pistonEffortTowardShaftN: f.effort,
    rodForceCompressionN: f.rod, wallForceOnPistonYN: f.side, guideForceOnPistonYN: f.side + f.weight.across,
    crankPinEffortN: f.pin, crankRadialForceTowardShaftN: f.radial, crankTorqueNm: f.torque,
    approxTwoHarmonic: shortFormsAt(p, load, angle),
    reversalSpeedRadS: reversal,
  };
  return { status: 'valid', data, diagnostics: runDiagnostics(p, reversal) };
}

/** ∫T dθ from one crank angle to another, in closed form: the gas load's and weight's work less the gain of the piston's kinetic energy. */
function workJ(p: D01Params, loads: readonly number[], fromRad: number, toRad: number): number {
  const r = p.crankRadiusM, l = p.rodLengthM, count = loads.length;
  const end = (angle: number) => {
    const kin = kinematicsAt(p, angle), v = p.crankSpeedRadS * kin.dx;
    const half = halfTurnOf(angle), cycles = Math.floor(half / count), rest = half - cycles * count;
    // The gas load's work from angle 0: whole cycles, whole half turns (each a full stroke, 2r), then the part of the present half turn.
    let cycle = 0, before = 0;
    loads.forEach((load, i) => { const work = load * (i % 2 === 0 ? 2 * r : -2 * r); cycle += work; if (i < rest) before += work; });
    const gas = cycles * cycle + before + loads[rest]! * ((rest % 2 === 0 ? l + r : l - r) - kin.x);
    return { gas, x: kin.x, kinetic: 0.5 * p.reciprocatingMassKg * v * v };
  };
  const a = end(fromRad), b = end(toRad);
  return b.gas - a.gas + weightOf(p).along * (a.x - b.x) - (b.kinetic - a.kinetic) + 0;
}

/** The work of the crank torque between two crank angles. Angles are not reduced; going backwards gives the negative. */
export function d01WorkBetween(params: D01Params, fromRad: number, toRad: number): Outcome<{ readonly workJ: number }> {
  const checked = validateD01Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const missing = [...(Number.isFinite(fromRad) ? [] : [badAngle('fromRad')]), ...(Number.isFinite(toRad) ? [] : [badAngle('toRad')])];
  if (missing.length) return { status: 'invalid-input', diagnostics: missing };
  const p = checked.value;
  return { status: 'valid', data: { workJ: workJ(p, halfTurnLoads(p.gasLoad), fromRad, toRad) }, diagnostics: runDiagnostics(p) };
}

/** The inertia force −m a of the reciprocating parts alone: no gas load and no stroke direction. */
export function d01InertiaForceAt(params: D01MechanismParams, crankAngleRad: number): Outcome<{ readonly inertiaForceAwayFromShaftN: number }> {
  const bad = faults();
  if (!isRecord(params)) return { status: 'invalid-input', diagnostics: [note('D01.value-missing', 'Enter a number.', 'parameters')] };
  onlyKeys(bad, params as unknown as Raw, MECHANISM_KEYS);
  checkMechanism(bad, params as unknown as Raw);
  if (!Number.isFinite(crankAngleRad)) bad.add('D01.value-missing', 'Enter a number.', 'crankAngleRad');
  const diagnostics = bad.list();
  if (diagnostics.length) return { status: 'invalid-input', diagnostics };
  const w = params.crankSpeedRadS, force = -params.reciprocatingMassKg * w * w * kinematicsAt(params, crankAngleRad).d2x + 0;
  return { status: 'valid', data: { inertiaForceAwayFromShaftN: force }, diagnostics: runDiagnostics(params) };
}

/** Intervals of the scan in each half turn: 0.1°. */
const GRID = 1800;
const GOLDEN = (Math.sqrt(5) - 1) / 2;
interface Best { readonly value: number; readonly angle: number }
/** The largest value of f on [from, to]: the grid's first best point, then golden-section refinement of its two cells (at most 200 steps). */
function largest(f: (angle: number) => number, from: number, to: number, grid: readonly number[]): Best {
  const step = (to - from) / GRID;
  let at = 0;
  for (let i = 1; i < grid.length; i++) if (grid[i]! > grid[at]!) at = i;
  const found = { value: grid[at]!, angle: from + at * step };
  let a = Math.max(from, found.angle - step), b = Math.min(to, found.angle + step);
  let c = b - GOLDEN * (b - a), d = a + GOLDEN * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 200 && b - a > 1e-12; i++) {
    if (fc > fd) { b = d; d = c; fd = fc; c = b - GOLDEN * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + GOLDEN * (b - a); fd = f(d); }
  }
  const angle = (a + b) / 2, value = f(angle);
  return value > found.value ? { value, angle } : found;
}
/** The first of equals in angle order: a later one must be larger beyond rounding. */
const better = (now: Best | null, next: Best): Best => (now === null || next.value > now.value + 1e-9 * Math.max(Math.abs(now.value), 1e-9) ? next : now);

/** The greatest of each quantity over the cycle, searched half turn by half turn so that a step of the load stays at a segment end. */
function extremesOf(p: D01Params, loads: readonly number[]) {
  const quantities = {
    torqueArm: (f: ReturnType<typeof forcesAt>) => Math.abs(f.kin.dx),
    greatestTorque: (f: ReturnType<typeof forcesAt>) => f.torque,
    mostNegativeTorque: (f: ReturnType<typeof forcesAt>) => -f.torque,
    pistonEffort: (f: ReturnType<typeof forcesAt>) => Math.abs(f.effort),
    rodForce: (f: ReturnType<typeof forcesAt>) => Math.abs(f.rod),
    sideThrust: (f: ReturnType<typeof forcesAt>) => Math.abs(f.side),
  };
  type Name = keyof typeof quantities;
  const names = Object.keys(quantities) as Name[];
  const best = {} as Record<Name, Best & { half: number }>;
  loads.forEach((load, half) => {
    const from = half * Math.PI, to = from + Math.PI;
    const samples = Array.from({ length: GRID + 1 }, (_, i) => forcesAt(p, load, from + (i * Math.PI) / GRID));
    for (const name of names) {
      const of = quantities[name];
      const next = largest((angle) => of(forcesAt(p, load, angle)), from, to, samples.map(of));
      if (better(best[name] ?? null, next) === next) best[name] = { ...next, half };
    }
  });
  const signed = (name: Name, pick: (f: ReturnType<typeof forcesAt>) => number) => ({ value: pick(forcesAt(p, loads[best[name].half]!, best[name].angle)), angle: best[name].angle });
  return {
    torqueArm: { value: best.torqueArm.value, angle: best.torqueArm.angle },
    greatestTorque: signed('greatestTorque', (f) => f.torque),
    mostNegativeTorque: signed('mostNegativeTorque', (f) => f.torque),
    pistonEffort: signed('pistonEffort', (f) => f.effort),
    rodForce: signed('rodForce', (f) => f.rod),
    sideThrust: signed('sideThrust', (f) => f.side),
  };
}

/** How far the two-term torque is from the exact one, at its worst over the cycle (the first of equals in angle order). */
export function d01ShortFormError(params: D01Params): Outcome<{ readonly largestTorqueErrorNm: number; readonly angleRad: number }> {
  const checked = validateD01Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, loads = halfTurnLoads(p.gasLoad);
  let best: Best | null = null;
  loads.forEach((load, half) => {
    const from = half * Math.PI, gap = (angle: number) => Math.abs(forcesAt(p, load, angle).torque - shortFormsAt(p, load, angle).crankTorqueNm);
    const next = largest(gap, from, from + Math.PI, Array.from({ length: GRID + 1 }, (_, i) => gap(from + (i * Math.PI) / GRID)));
    best = better(best, next);
  });
  const found = best as unknown as Best;
  return { status: 'valid', data: { largestTorqueErrorNm: found.value, angleRad: found.angle }, diagnostics: runDiagnostics(p) };
}

/** Short-form torque less exact torque at each whole degree of the cycle: the curve whose largest size `d01ShortFormError` gives. */
export function d01ShortFormErrorCurve(params: D01Params): Outcome<{ readonly angleRad: readonly number[]; readonly errorNm: readonly number[] }> {
  const checked = validateD01Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, loads = halfTurnLoads(p.gasLoad), degrees = loads.length * 180;
  const angleRad = Array.from({ length: degrees + 1 }, (_, i) => (i * Math.PI) / 180);
  const errorNm = angleRad.map((angle) => {
    const turned = mod(angle, loads.length * Math.PI), load = loads[mod(halfTurnOf(turned), loads.length)]!;
    return shortFormsAt(p, load, turned).crankTorqueNm - forcesAt(p, load, turned).torque + 0;
  });
  return { status: 'valid', data: { angleRad, errorNm }, diagnostics: runDiagnostics(p) };
}

/** Where no speed reverses the piston effort, and the lowest speed that does where one exists. */
function reversalOverCycle(p: D01Params, loads: readonly number[]) {
  const zero = zeroAcceleration(p.crankRadiusM * 1000, p.rodLengthM * 1000, 1)!, along = weightOf(p).along;
  const none: [number, number][] = [];
  const addNone = (from: number, to: number) => {
    const last = none[none.length - 1];
    if (last && from - last[1] < 1e-12) last[1] = to; else none.push([from, to]);
  };
  let lowest: { speed: number; angle: number } | null = null;
  loads.forEach((load, half) => {
    const from = half * Math.PI, to = from + Math.PI, net = load + along;
    if (p.reciprocatingMassKg === 0 || Math.abs(net) <= 1e-12 * Math.max(1, Math.abs(load))) return addNone(from, to);
    // d²x/dθ² changes sign once in each half turn: negative first in an outer half, positive first in the return half.
    const first = half % 2 === 0 ? -1 : 1, cut = from + (half % 2 === 0 ? zero : Math.PI - zero);
    const early = net * first < 0, start = early ? from : cut, end = early ? cut : to;
    if (early) addNone(cut, to); else addNone(from, cut);
    const sign = early ? first : -first, size = (angle: number) => sign * kinematicsAt(p, angle).d2x;
    const step = (end - start) / GRID;
    const peak = largest(size, start, end, Array.from({ length: GRID + 1 }, (_, i) => size(start + i * step)));
    const speed = Math.sqrt(Math.abs(net) / (p.reciprocatingMassKg * peak.value));
    if (lowest === null || speed < lowest.speed * (1 - 1e-9)) lowest = { speed, angle: peak.angle };
  });
  return { none, lowest: lowest as { speed: number; angle: number } | null };
}

/** The run results over one cycle. The query angle is not part of it. */
export function d01Run(params: D01Params): Outcome<D01RunData> {
  const checked = validateD01Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, loads = halfTurnLoads(p.gasLoad), span = loads.length * Math.PI;
  const degrees = loads.length * 180;
  const angleRad = Array.from({ length: degrees + 1 }, (_, i) => (i * span) / degrees);
  const torqueNm = angleRad.map((angle) => {
    const turned = mod(angle, span);
    // Adding zero turns a negative zero at a stop into zero, so that a saved run reads back bit for bit.
    return forcesAt(p, loads[mod(halfTurnOf(turned), loads.length)]!, turned).torque + 0;
  });
  const extremes = extremesOf(p, loads), reversal = reversalOverCycle(p, loads);
  const halfTurnWorkJ = loads.map((_, i) => workJ(p, loads, i * Math.PI, (i + 1) * Math.PI));
  const cycleWorkJ = workJ(p, loads, 0, span);
  const lowest: Numeric = reversal.lowest
    ? { valueSI: reversal.lowest.speed, unitSI: 'rad/s', status: 'valid' }
    : { valueSI: null, unitSI: 'rad/s', status: 'infeasible', reason: p.reciprocatingMassKg === 0 ? REVERSAL_REASONS.noMass : REVERSAL_REASONS.noLoad };
  const data: D01RunData = {
    strokeM: 2 * p.crankRadiusM, cycleSpanRad: span,
    torqueCurve: { kind: 'engine', cycleSpanRad: span, angleRad, torqueNm },
    longestTorqueArmM: extremes.torqueArm.value, longestTorqueArmAngleRad: extremes.torqueArm.angle,
    greatestTorqueNm: extremes.greatestTorque.value, greatestTorqueAngleRad: extremes.greatestTorque.angle,
    mostNegativeTorqueNm: extremes.mostNegativeTorque.value, mostNegativeTorqueAngleRad: extremes.mostNegativeTorque.angle,
    largestPistonEffortN: extremes.pistonEffort.value, largestPistonEffortAngleRad: extremes.pistonEffort.angle,
    largestRodForceN: extremes.rodForce.value, largestRodForceAngleRad: extremes.rodForce.angle,
    largestSideThrustN: extremes.sideThrust.value, largestSideThrustAngleRad: extremes.sideThrust.angle,
    halfTurnWorkJ, cycleWorkJ, meanTorqueNm: cycleWorkJ / span,
    lowestReversalSpeedRadS: lowest, lowestReversalSpeedAngleRad: reversal.lowest?.angle ?? null,
    noReversalIntervalsRad: reversal.none,
  };
  return { status: 'valid', data, diagnostics: runDiagnostics(p, lowest) };
}
