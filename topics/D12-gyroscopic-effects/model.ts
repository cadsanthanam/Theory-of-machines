// D12 science: the gyroscopic couple on a rotor in a turning or pitching vehicle, with its bearing forces; the steady precession of a
// spinning wheel with its axle level on a pivot; and the turn rate of a vehicle on a circle. SI in, SI out; speeds and rates are
// sizes, their directions are separate inputs. Equations and input rules: topic SSOT section 2. Closed forms only. No React, no drawing.
// Vehicle frame: x forward, y to port, z up. Stand frame: x along the axle at t = 0, z up, origin at the pivot.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';

export const VEHICLE_CONVENTION_ID = 'D12-vehicle-xyz-v1';
export const STAND_CONVENTION_ID = 'D12-stand-xyz-v1';
export const MODEL_VERSION = '0.1.0';
export const STANDARD_GRAVITY = 9.80665;
export const RAD_S_PER_REV_MIN = Math.PI / 30;
/** A wheel whose precession is faster than this share of its spin is outside the supported steady motion. */
export const MAX_PRECESSION_RATIO = 0.05;
export const MAX_TIME_S = 60;
/** Equal intervals of one turn round the stand in the export. */
export const TURN_INTERVALS = 72;

type Range = readonly [min: number, max: number];
export const VEHICLE_LIMITS = { rotorMassKg: [0.001, 50000], radiusOfGyrationM: [0.001, 5], spinRateRadPerS: [0, 2500], precessionRateRadPerS: [0, 10], bearingSpanM: [0.01, 20] } as const satisfies Record<string, Range>;
export const WHEEL_LIMITS = { wheelMassKg: [0.01, 100], radiusOfGyrationM: [0.001, 1], pivotDistanceM: [0.005, 2], spinRateRadPerS: [0, 2500] } as const satisfies Record<string, Range>;
export const TURN_LIMITS = { speedMPerS: [0, 400], radiusM: [1, 100000] } as const satisfies Record<string, Range>;
export const PRECESSION_AXES = ['+x', '-x', '+y', '-y', '+z', '-z'] as const;

export type Vec3 = readonly [x: number, y: number, z: number];
export type SpinSense = 1 | -1;
export type PrecessionAxis = (typeof PRECESSION_AXES)[number];
export type CoupleAxis = '+y' | '-y' | '+z' | '-z';
export type Tendency = 'pitch-up' | 'pitch-down' | 'yaw-port' | 'yaw-starboard' | 'none';

export interface VehicleInput {
  readonly rotorMassKg: number;
  readonly radiusOfGyrationM: number;
  readonly spinRateRadPerS: number;
  /** +1: spin vector along +x; −1: along −x. */
  readonly spinSense: SpinSense;
  readonly precessionRateRadPerS: number;
  readonly precessionAxis: PrecessionAxis;
  /** Distance between the two bearings, the rotor's centre midway. Without it there are no bearing outputs. */
  readonly bearingSpanM?: number;
}
export interface WheelInput {
  readonly wheelMassKg: number;
  readonly radiusOfGyrationM: number;
  readonly pivotDistanceM: number;
  readonly spinRateRadPerS: number;
  /** +1: spin vector from the pivot to the wheel; −1: toward the pivot. */
  readonly spinSense: SpinSense;
}
export interface SpinFromRateInput {
  readonly wheelMassKg: number;
  readonly radiusOfGyrationM: number;
  readonly pivotDistanceM: number;
  /** The size of the rate the wheel is seen to go round the stand. */
  readonly precessionRateRadPerS: number;
  readonly precessionSense: WheelRun['precessionSense'];
}
export interface TurnInput {
  readonly speedMPerS: number;
  readonly radiusM: number;
}

export interface Vector {
  readonly vector: Vec3;
  readonly size: number;
}
export type Direction = { readonly value: CoupleAxis; readonly status: 'valid' } | { readonly value: null; readonly status: 'underdetermined'; readonly reason: string };
export interface Bearings {
  readonly bearingCouplePairN: number;
  readonly weightSharePerBearingN: number;
  /** The front bearing is the one the +x axis points to. */
  readonly frontBearingOnRotorN: Vec3;
  readonly backBearingOnRotorN: Vec3;
  readonly rotorOnFrontBearingN: Vec3;
  readonly rotorOnBackBearingN: Vec3;
  /** Downward part of the rotor's push; negative: the rotor pulls that bearing up. */
  readonly downwardLoadFrontN: number;
  readonly downwardLoadBackN: number;
}
export interface VehicleRun extends Partial<Bearings> {
  readonly inertiaKgM2: number;
  readonly angularMomentum: Vector;
  readonly precession: Vector;
  readonly angleBetweenDeg: Numeric;
  /** The couple that must act on the rotor, Ω × H. */
  readonly activeCouple: Vector;
  readonly activeCoupleAxis: Direction;
  /** The equal and opposite couple the rotor puts on the bearings and the vehicle. */
  readonly reactiveCouple: Vector;
  readonly reactiveCoupleAxis: Direction;
  readonly tendency: Tendency;
  /** Why the couple is zero, when it is. */
  readonly zeroCoupleReason?: string;
}
export interface WheelRun {
  readonly inertiaKgM2: number;
  readonly angularMomentumSize: number;
  /** m g d, about +y at t = 0. */
  readonly weightCoupleNm: number;
  /** Signed about +z. */
  readonly precessionRateRadPerS: number;
  readonly precessionRevPerMin: number;
  readonly precessionSense: 'anticlockwise-from-above' | 'clockwise-from-above';
  readonly turnPeriodS: number;
  readonly ratioPrecessionToSpin: number;
}
export interface WheelPoint {
  readonly timeS: number;
  /** Ω t, not wrapped. */
  readonly azimuthRad: number;
  readonly axle: Vec3;
  readonly wheelCentreM: Vec3;
  readonly angularMomentum: Vec3;
  readonly weightCouple: Vec3;
}
export interface SpinFromRate {
  readonly inertiaKgM2: number;
  readonly weightCoupleNm: number;
  readonly spinRateRadPerS: number;
  /** +1: spin vector from the pivot to the wheel; −1: toward the pivot. */
  readonly spinSense: SpinSense;
}
export interface TurnRun {
  readonly turnRateRadPerS: number;
  /** Absent when the vehicle stands still. */
  readonly circleTimeS?: number;
}

// ── Input rules ───────────────────────────────────────────────────────────────────────────────────────────────────────

export type Validation<T> = { ok: true; value: T } | { ok: false; diagnostics: Diagnostic[] };

interface Entry {
  readonly name: string;
  readonly limit: Range;
  readonly kind: 'mass' | 'length' | 'rate';
  readonly unit: string;
  readonly optional?: boolean;
}
const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const record = (raw: unknown): Record<string, unknown> =>
  raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
const notValid = (key: string, name: string) => note('d12.not-valid', `Enter a number for the ${name}.`, key);

function checkNumber(key: string, value: unknown, e: Entry): Diagnostic | null {
  if (value === undefined && e.optional) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) return notValid(key, e.name);
  if (e.kind === 'rate') {
    if (value < 0) return note('d12.rate-negative', `Give the ${e.name} as a size. Choose its direction with the direction switch.`, key);
  } else if (value <= 0) {
    return note(e.kind === 'mass' ? 'd12.mass-not-positive' : 'd12.length-not-positive', `The ${e.name} must be more than zero.`, key);
  }
  const [min, max] = e.limit;
  return value < min || value > max ? note('d12.out-of-range', `Choose a ${e.name} from ${min} to ${max} ${e.unit}.`, key) : null;
}
/** `choices` are the entries that take one of a list of values instead of a number. */
function check<T>(raw: unknown, numbers: Record<string, Entry>, choices: Record<string, readonly unknown[]> = {}): Validation<T> {
  const input = record(raw), diagnostics: Diagnostic[] = [];
  for (const key of Object.keys(input)) {
    if (!(key in numbers) && !(key in choices)) diagnostics.push(note('d12.not-valid', 'This set of inputs has no such entry.', key));
  }
  for (const [key, entry] of Object.entries(numbers)) {
    const found = checkNumber(key, input[key], entry);
    if (found) diagnostics.push(found);
  }
  for (const [key, list] of Object.entries(choices)) {
    const value = input[key];
    if (value === undefined || value === null) diagnostics.push(note('d12.not-valid', `Choose the ${key === 'spinSense' ? 'direction of spin' : 'turn'}.`, key));
    else if (!list.includes(value)) diagnostics.push(note('d12.axis-not-supported', key === 'precessionSense' ? 'Choose anticlockwise or clockwise seen from above.' : 'Choose the turn from the list: to port, to starboard, bow rising, bow falling or rolling.', key));
  }
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: input as unknown as T };
}

const SENSES = [1, -1] as const;
export const validateVehicle = (raw: unknown): Validation<VehicleInput> => check(raw, {
  rotorMassKg: { name: "rotor's mass", limit: VEHICLE_LIMITS.rotorMassKg, kind: 'mass', unit: 'kg' },
  radiusOfGyrationM: { name: 'radius of gyration', limit: VEHICLE_LIMITS.radiusOfGyrationM, kind: 'length', unit: 'm' },
  spinRateRadPerS: { name: 'spin speed', limit: VEHICLE_LIMITS.spinRateRadPerS, kind: 'rate', unit: 'rad/s' },
  precessionRateRadPerS: { name: 'rate of turn', limit: VEHICLE_LIMITS.precessionRateRadPerS, kind: 'rate', unit: 'rad/s' },
  bearingSpanM: { name: 'distance between the bearings', limit: VEHICLE_LIMITS.bearingSpanM, kind: 'length', unit: 'm', optional: true },
}, { spinSense: SENSES, precessionAxis: PRECESSION_AXES });
export const validateWheel = (raw: unknown): Validation<WheelInput> => check(raw, {
  wheelMassKg: { name: "wheel's mass", limit: WHEEL_LIMITS.wheelMassKg, kind: 'mass', unit: 'kg' },
  radiusOfGyrationM: { name: 'radius of gyration', limit: WHEEL_LIMITS.radiusOfGyrationM, kind: 'length', unit: 'm' },
  pivotDistanceM: { name: 'distance from the pivot to the wheel', limit: WHEEL_LIMITS.pivotDistanceM, kind: 'length', unit: 'm' },
  spinRateRadPerS: { name: 'spin speed', limit: WHEEL_LIMITS.spinRateRadPerS, kind: 'rate', unit: 'rad/s' },
}, { spinSense: SENSES });
const ROUND_SENSES = ['anticlockwise-from-above', 'clockwise-from-above'] as const;
export const validateSpinFromRate = (raw: unknown): Validation<SpinFromRateInput> => check(raw, {
  wheelMassKg: { name: "wheel's mass", limit: WHEEL_LIMITS.wheelMassKg, kind: 'mass', unit: 'kg' },
  radiusOfGyrationM: { name: 'radius of gyration', limit: WHEEL_LIMITS.radiusOfGyrationM, kind: 'length', unit: 'm' },
  pivotDistanceM: { name: 'distance from the pivot to the wheel', limit: WHEEL_LIMITS.pivotDistanceM, kind: 'length', unit: 'm' },
  precessionRateRadPerS: { name: 'rate of going round', limit: VEHICLE_LIMITS.precessionRateRadPerS, kind: 'rate', unit: 'rad/s' },
}, { precessionSense: ROUND_SENSES });
export const validateTurn = (raw: unknown): Validation<TurnInput> => check(raw, {
  speedMPerS: { name: 'speed of the vehicle', limit: TURN_LIMITS.speedMPerS, kind: 'rate', unit: 'm/s' },
  radiusM: { name: 'radius of the path', limit: TURN_LIMITS.radiusM, kind: 'length', unit: 'm' },
});

// ── Vehicle ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** A vector along one signed axis or zero, without negative zeros. */
const vec = (x: number, y: number, z: number): Vec3 => [x + 0, y + 0, z + 0];
const withSize = (vector: Vec3): Vector => ({ vector, size: Math.hypot(...vector) });
const negate = ([x, y, z]: Vec3): Vec3 => vec(-x, -y, -z);
/** The signed axis of a couple, which lies along y or z, or nowhere. */
function direction([, y, z]: Vec3, reason: string | undefined): Direction {
  if (reason !== undefined) return { value: null, status: 'underdetermined', reason };
  return { value: y !== 0 ? (y > 0 ? '+y' : '-y') : z > 0 ? '+z' : '-z', status: 'valid' };
}
const TENDENCY: Record<CoupleAxis, Tendency> = { '-y': 'pitch-up', '+y': 'pitch-down', '+z': 'yaw-port', '-z': 'yaw-starboard' };

export function solveVehicle(input: VehicleInput): Outcome<VehicleRun> {
  const checked = validateVehicle(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, sense = p.spinSense;

  const inertiaKgM2 = p.rotorMassKg * p.radiusOfGyrationM * p.radiusOfGyrationM, momentum = inertiaKgM2 * p.spinRateRadPerS;
  const axis = p.precessionAxis[1] as 'x' | 'y' | 'z', turn = (p.precessionAxis[0] === '+' ? 1 : -1) * p.precessionRateRadPerS;
  const [ox, oy, oz] = vec(axis === 'x' ? turn : 0, axis === 'y' ? turn : 0, axis === 'z' ? turn : 0);
  // Ω × H with H along x, SSOT (4).
  const active = vec(0, sense * momentum * oz, -sense * momentum * oy), reactive = negate(active);
  const reason = p.spinRateRadPerS === 0 ? 'the rotor is not spinning' : p.precessionRateRadPerS === 0 ? 'the spin axis is not being turned'
    : axis === 'x' ? 'the spin axis is turning about itself' : undefined;
  const angleBetweenDeg: Numeric = p.spinRateRadPerS === 0 || p.precessionRateRadPerS === 0
    ? { valueSI: null, unitSI: 'deg', status: 'underdetermined', reason: reason! }
    : { valueSI: axis !== 'x' ? 90 : sense * Math.sign(ox) > 0 ? 0 : 180, unitSI: 'deg', status: 'valid' };
  const activeCoupleAxis = direction(active, reason), reactiveCoupleAxis = direction(reactive, reason);

  let bearings: Bearings | undefined;
  if (p.bearingSpanM !== undefined) {
    const share = (p.rotorMassKg * STANDARD_GRAVITY) / 2, sideways = active[2] / p.bearingSpanM, down = active[1] / p.bearingSpanM;
    // F_c = (M × x̂)/s, SSOT (7): the front bearing gets +F_c on top of half the weight, the back one −F_c.
    const front = vec(0, sideways, share - down), back = vec(0, -sideways, share + down);
    bearings = {
      bearingCouplePairN: Math.hypot(...active) / p.bearingSpanM, weightSharePerBearingN: share,
      frontBearingOnRotorN: front, backBearingOnRotorN: back, rotorOnFrontBearingN: negate(front), rotorOnBackBearingN: negate(back),
      downwardLoadFrontN: front[2], downwardLoadBackN: back[2],
    };
  }
  return {
    status: 'valid', diagnostics: [],
    data: {
      inertiaKgM2, angularMomentum: withSize(vec(sense * momentum, 0, 0)), precession: withSize([ox, oy, oz]), angleBetweenDeg,
      activeCouple: withSize(active), activeCoupleAxis, reactiveCouple: withSize(reactive), reactiveCoupleAxis,
      tendency: reactiveCoupleAxis.value === null ? 'none' : TENDENCY[reactiveCoupleAxis.value],
      ...(reason === undefined ? {} : { zeroCoupleReason: reason }),
      ...bearings,
    },
  };
}

// ── Wheel on a stand ────────────────────────────────────────────────────────────────────────────────────────────────

export function solveWheel(input: WheelInput): Outcome<WheelRun> {
  const checked = validateWheel(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value;

  const inertiaKgM2 = p.wheelMassKg * p.radiusOfGyrationM * p.radiusOfGyrationM, angularMomentumSize = inertiaKgM2 * p.spinRateRadPerS;
  const weightCoupleNm = p.wheelMassKg * STANDARD_GRAVITY * p.pivotDistanceM;
  if (p.spinRateRadPerS === 0) {
    return {
      status: 'infeasible', data: { inertiaKgM2, angularMomentumSize, weightCoupleNm },
      diagnostics: [note('d12.wheel-no-spin', 'Without spin, nothing holds the wheel up: it falls off the stand.', 'spinRateRadPerS')],
    };
  }
  const size = weightCoupleNm / angularMomentumSize, precessionRateRadPerS = p.spinSense * size;
  const data: WheelRun = {
    inertiaKgM2, angularMomentumSize, weightCoupleNm, precessionRateRadPerS, precessionRevPerMin: size / RAD_S_PER_REV_MIN,
    precessionSense: p.spinSense > 0 ? 'anticlockwise-from-above' : 'clockwise-from-above',
    turnPeriodS: (2 * Math.PI) / size, ratioPrecessionToSpin: size / p.spinRateRadPerS,
  };
  if (data.ratioPrecessionToSpin > MAX_PRECESSION_RATIO) {
    return {
      status: 'unsupported', data,
      diagnostics: [note('d12.wheel-spin-too-slow', 'This spin is too slow for a steady turn round the stand: the wheel would dip and wobble. Spin it faster.', 'spinRateRadPerS')],
    };
  }
  return { status: 'valid', data, diagnostics: [] };
}

export function queryWheel(input: WheelInput, timeS: number): Outcome<WheelPoint> {
  const run = solveWheel(input);
  if (run.status !== 'valid') return { status: run.status as Exclude<typeof run.status, 'event-limited'>, diagnostics: run.diagnostics };
  if (!Number.isFinite(timeS)) return { status: 'invalid-input', diagnostics: [notValid('timeS', 'time')] };
  if (timeS < 0 || timeS > MAX_TIME_S) return { status: 'unsupported', diagnostics: [note('d12.time-out-of-range', `Time must be from 0 s to ${MAX_TIME_S} s.`, 'timeS')] };

  const azimuthRad = run.data.precessionRateRadPerS * timeS, c = Math.cos(azimuthRad), s = Math.sin(azimuthRad);
  const momentum = input.spinSense * run.data.angularMomentumSize, couple = run.data.weightCoupleNm, d = input.pivotDistanceM;
  return {
    status: 'valid', diagnostics: [],
    data: {
      timeS, azimuthRad, axle: vec(c, s, 0), wheelCentreM: vec(d * c, d * s, 0),
      angularMomentum: vec(momentum * c, momentum * s, 0), weightCouple: vec(-couple * s, couple * c, 0),
    },
  };
}

/** The radius of gyration of a uniform disc of radius a about its axis: a/√2. */
export const discRadiusOfGyrationM = (radiusM: number): number => radiusM / Math.SQRT2;

/** The spin that gives the rate seen: Ω = m g d / (I ω) turned round. Going round anticlockwise needs the spin vector away from the pivot. */
export function solveWheelSpin(input: SpinFromRateInput): Outcome<SpinFromRate> {
  const checked = validateSpinFromRate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value;

  const inertiaKgM2 = p.wheelMassKg * p.radiusOfGyrationM * p.radiusOfGyrationM, weightCoupleNm = p.wheelMassKg * STANDARD_GRAVITY * p.pivotDistanceM;
  if (p.precessionRateRadPerS === 0) {
    return { status: 'infeasible', diagnostics: [note('d12.wheel-not-going-round', 'With its weight on it, a spinning wheel held at one end must go round the stand.', 'precessionRateRadPerS')] };
  }
  const spinRateRadPerS = weightCoupleNm / (inertiaKgM2 * p.precessionRateRadPerS);
  const data: SpinFromRate = { inertiaKgM2, weightCoupleNm, spinRateRadPerS, spinSense: p.precessionSense === 'anticlockwise-from-above' ? 1 : -1 };
  if (p.precessionRateRadPerS / spinRateRadPerS > MAX_PRECESSION_RATIO || spinRateRadPerS > WHEEL_LIMITS.spinRateRadPerS[1]) {
    return { status: 'unsupported', data, diagnostics: [note('d12.wheel-rate-not-supported', 'This rate needs a spin outside the range of the steady motion.', 'precessionRateRadPerS')] };
  }
  return { status: 'valid', data, diagnostics: [] };
}

/** The export's times: one turn round the stand in equal intervals, or the whole time axis when a turn takes longer than it. */
export function turnTimes(turnPeriodS: number): number[] {
  const end = Math.min(turnPeriodS, MAX_TIME_S);
  return Array.from({ length: TURN_INTERVALS + 1 }, (_, i) => (i === TURN_INTERVALS ? end : (end * i) / TURN_INTERVALS));
}

// ── Turn rate ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Ω = v/R for a vehicle on a circle. */
export function solveTurnRate(input: TurnInput): Outcome<TurnRun> {
  const checked = validateTurn(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const { speedMPerS: v, radiusM: r } = checked.value;
  return { status: 'valid', diagnostics: [], data: { turnRateRadPerS: v / r, ...(v > 0 ? { circleTimeS: (2 * Math.PI * r) / v } : {}) } };
}
