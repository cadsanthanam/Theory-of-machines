// D09 science: the shaking force of the reciprocating parts, once and twice a turn, what a rotating counterweight leaves of it, and the
// forces and couples of an in-line engine. SI in, SI out. Frame D-xy-ccw-v1 (topic SSOT 2.1): +x along the line of stroke from the shaft
// toward the piston, crank angle counter-clockwise, couples about +y through the middle plane z = 0. Equations, states and input rules:
// topic SSOT section 2. No React, no drawing.
// The force at a crank angle is D01's inertia force, the short acceleration is K06's, the arrow sum is D07's and the arm-weighted sum is
// D08's; none of them is written again here.
import { CONVENTION_ID as SLIDER_FRAME, CRANK_RADIUS_MAX_M, CRANK_RADIUS_MIN_M, CRANK_SPEED_MAX_RAD_S, MASS_MAX_KG, ROD_CLEARANCE_MIN_M, ROD_LENGTH_MAX_M, ROD_LENGTH_MIN_M, MODEL_VERSION as D01_MODEL_VERSION, d01InertiaForceAt } from '../D01-slider-crank-forces-torque/model';
import type { D01MechanismParams } from '../D01-slider-crank-forces-torque/model';
import { shortFormulaAccel } from '../K06-slider-crank-acceleration/model';
import { MODEL_VERSION as D07_MODEL_VERSION, ZERO_FACTOR, isZeroOnScale, sumArrows } from '../D07-rotating-mass-balance-one-plane/model';
import type { ArrowSum } from '../D07-rotating-mass-balance-one-plane/model';
import { MODEL_VERSION as D08_MODEL_VERSION, sumCouple } from '../D08-rotating-mass-balance-two-planes/model';
import type { Diagnostic, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export { CRANK_RADIUS_MAX_M, CRANK_RADIUS_MIN_M, CRANK_SPEED_MAX_RAD_S, MASS_MAX_KG, ROD_CLEARANCE_MIN_M, ROD_LENGTH_MAX_M, ROD_LENGTH_MIN_M };

export const TOPIC_ID = 'D09';
export const MODEL_ID = 'd09-reciprocating-balance';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = SLIDER_FRAME;
export const CYLINDER_COUNT_MIN = 1;
export const CYLINDER_COUNT_MAX = 8;
/** Every cylinder's plane lies within this of the engine's middle plane. */
export const AXIAL_LIMIT_M = 3;
export const COUNTERWEIGHT_RADIUS_MAX_M = 2;
/** The short form counts as poor when it misses by more than this share of P (SSOT 2.6). */
export const SHORT_FORM_POOR_SHARE = 0.05;
/** The harmonics of the force that are reported. There is no odd one beyond the first (SSOT 2.4). */
export const HARMONIC_ORDERS = [1, 2, 4, 6, 8] as const;
export const HARMONIC_POINTS_MIN = 360;
export const HARMONIC_POINTS_MAX = 2 ** 17;
/** The harmonics have converged when doubling the points changes none of H1 to H8 by more than this share of P. */
const HARMONIC_AGREEMENT = 1e-12;
/** Samples of one turn in the search for a largest value. */
const SEARCH_POINTS = 3600;
/** Values within this share of P count as equal, so that the smallest angle is the one reported (SSOT 2.5). */
const TIE_SHARE = 1e-9;
const TURN = 2 * Math.PI;

export interface Cylinder {
  /** The angle of this crank when crank 1 is at θ = 0. */
  readonly crankAngleRad: number;
  /** The cylinder's plane from the middle of the engine. Not an input with one cylinder. */
  readonly axialM?: number;
}
export interface Counterweight {
  /** The part of m r carried opposite the crank. */
  readonly share: number;
  /** Only to report the counterweight's mass. */
  readonly radiusM?: number;
}
export interface Params {
  readonly crankRadiusM: number;
  readonly rodLengthM: number;
  /** Of each cylinder. */
  readonly reciprocatingMassKg: number;
  readonly crankSpeedRadS: number;
  /** In order along +z. */
  readonly cylinders: readonly Cylinder[];
  /** Only with one cylinder. */
  readonly counterweight?: Counterweight;
}
/** The default case of SSOT 2.2. */
export const PRESET: Params = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, cylinders: [{ crankAngleRad: 0 }] };

/** A quantity that has no value for these inputs, with the reason. It is never a zero. */
export type Withheld = Extract<Numeric, { valueSI: null }>;
const underdetermined = (unitSI: string, reason: string): Withheld => ({ valueSI: null, unitSI, status: 'underdetermined', reason });
export const REASONS = {
  cancel: 'these parts cancel, so there is nothing to point anywhere',
  zeroAllRound: 'this is zero all the way round the turn, so no angle is its largest',
  noShare: 'there is no once-a-turn force to take a share of',
  noExact: 'the exact force is zero here, so there is nothing to take a share of',
} as const;

/** The angle brought into 0 up to, but not including, 2π. */
function inTurn(angle: number): number {
  const rest = angle % TURN, positive = rest < 0 ? rest + TURN : rest;
  return positive === TURN ? 0 : positive + 0; // + 0 turns -0 into 0
}
const total = (values: readonly number[]): number => values.reduce((sum, v) => sum + v, 0);

// ---------------------------------------------------------------------------------------------- input rules (SSOT 2.2, 2.6)

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Collects faults: one diagnostic for each code and sentence, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) {
      const key = `${code} ${message}`, known = found.get(key);
      if (known) known.fields.push(field); else found.set(key, note(code, message, field));
    },
    notValid(quantity: string, field: string) { this.add('d09.not-valid', `Enter a number for ${quantity}.`, field); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
type Bag = Readonly<Record<string, unknown>>;
const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v);
function refuseUnknownKeys(bad: Faults, bag: Bag, known: readonly string[], prefix: string): void {
  for (const key of Object.keys(bag)) if (!known.includes(key)) bad.notValid(key, prefix + key);
}
/** A finite number, or null with a fault. A missing value is not a number either. */
function readNumber(bad: Faults, value: unknown, quantity: string, field: string): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value + 0;
  bad.notValid(quantity, field);
  return null;
}

/** A range as the learner reads it: lengths in mm, the model itself stays in metres. */
interface Range { readonly quantity: string; readonly low: number; readonly high: number; readonly shown: string }
const RADIUS: Range = { quantity: 'crank radius', low: CRANK_RADIUS_MIN_M, high: CRANK_RADIUS_MAX_M, shown: 'from 20 to 120 mm' };
const ROD: Range = { quantity: 'rod length', low: ROD_LENGTH_MIN_M, high: ROD_LENGTH_MAX_M, shown: 'from 40 to 300 mm' };
const MASS: Range = { quantity: 'reciprocating mass', low: 0, high: MASS_MAX_KG, shown: 'from 0 to 50 kg' };
const SPEED: Range = { quantity: 'speed', low: 0, high: CRANK_SPEED_MAX_RAD_S, shown: 'from 0 to 1000 rad/s' };
const PLANE: Range = { quantity: 'cylinder position', low: -AXIAL_LIMIT_M, high: AXIAL_LIMIT_M, shown: 'from −3000 to 3000 mm' };
const SHARE: Range = { quantity: 'counterweight share', low: 0, high: 1, shown: 'from 0 to 1' };
const WEIGHT_RADIUS: Range = { quantity: 'counterweight radius', low: 0, high: COUNTERWEIGHT_RADIUS_MAX_M, shown: 'from above 0 to 2000 mm' };
const outOfRange = (bad: Faults, range: Range, field: string): void => bad.add('d09.out-of-range', `Choose a ${range.quantity} ${range.shown}.`, field);

/** A number inside its range, ends included, or null with a fault. */
function readInRange(bad: Faults, value: unknown, range: Range, field: string): number | null {
  const v = readNumber(bad, value, range.quantity, field);
  if (v === null || (v >= range.low && v <= range.high)) return v;
  outOfRange(bad, range, field);
  return null;
}

type Mechanism = Pick<Params, 'crankRadiusM' | 'rodLengthM' | 'reciprocatingMassKg' | 'crankSpeedRadS'>;
function readMechanism(bad: Faults, raw: Bag): Mechanism {
  const r = readNumber(bad, raw.crankRadiusM, RADIUS.quantity, 'crankRadiusM'), l = readNumber(bad, raw.rodLengthM, ROD.quantity, 'rodLengthM');
  if (r !== null && (r < RADIUS.low || r > RADIUS.high)) outOfRange(bad, RADIUS, 'crankRadiusM');
  if (l !== null && (l < ROD.low || l > ROD.high)) outOfRange(bad, ROD, 'rodLengthM');
  // D01's rule, with D01's clearance: a rod longer by less than this cannot be told from one as long as the crank.
  if (r !== null && l !== null && l - r <= ROD_CLEARANCE_MIN_M) bad.add('d09.rod-not-longer-than-crank', 'The rod must be longer than the crank, or the crank cannot turn all the way round.', 'rodLengthM');
  const mass = readInRange(bad, raw.reciprocatingMassKg, MASS, 'reciprocatingMassKg');
  const speed = readNumber(bad, raw.crankSpeedRadS, SPEED.quantity, 'crankSpeedRadS');
  if (speed !== null && speed < 0) bad.add('d09.speed-negative', 'Give the speed as a size. In this topic the crank turns counter-clockwise.', 'crankSpeedRadS');
  else if (speed !== null && speed > SPEED.high) outOfRange(bad, SPEED, 'crankSpeedRadS');
  return { crankRadiusM: r ?? 0, rodLengthM: l ?? 0, reciprocatingMassKg: mass ?? 0, crankSpeedRadS: speed ?? 0 };
}

function readCylinder(bad: Faults, raw: unknown, i: number, single: boolean): Cylinder {
  const field = `cylinders.${i}`;
  if (!isBag(raw)) { bad.notValid('cylinder', field); return { crankAngleRad: 0 }; }
  // With one cylinder its plane is the middle of the engine, so a position is not an input.
  refuseUnknownKeys(bad, raw, single ? ['crankAngleRad'] : ['crankAngleRad', 'axialM'], `${field}.`);
  const angle = readNumber(bad, raw.crankAngleRad, 'crank angle', `${field}.crankAngleRad`);
  if (angle !== null && (angle < 0 || angle >= TURN)) bad.add('d09.out-of-range', 'Give the angle from 0° up to, but not including, 360°.', `${field}.crankAngleRad`);
  if (single) return { crankAngleRad: angle ?? 0 };
  const axialM = readInRange(bad, raw.axialM, PLANE, `${field}.axialM`);
  return { crankAngleRad: angle ?? 0, axialM: axialM ?? Number.NaN }; // NaN is never solved: a fault is recorded, and it sets off no order fault
}
function readCylinders(bad: Faults, raw: unknown): Cylinder[] {
  if (!Array.isArray(raw)) { bad.notValid('cylinders', 'cylinders'); return []; }
  if (raw.length < CYLINDER_COUNT_MIN || raw.length > CYLINDER_COUNT_MAX) { bad.add('d09.cylinder-count', 'Give from one to eight cylinders.', 'cylinders'); return []; }
  // Array.from visits holes too, so that a sparse list is refused and not skipped.
  const cylinders = Array.from(raw as unknown[], (c, i) => readCylinder(bad, c, i, raw.length === 1));
  cylinders.forEach((c, i) => {
    const before = cylinders[i - 1]?.axialM;
    if (before !== undefined && c.axialM !== undefined && c.axialM <= before) {
      bad.add('d09.cylinder-order', 'List the cylinders in order along the shaft, from cylinder 1 at the left end, each at its own place.', `cylinders.${i}.axialM`);
    }
  });
  return cylinders;
}

function readCounterweight(bad: Faults, raw: unknown, cylinderCount: number): Counterweight {
  if (cylinderCount > 1) bad.add('d09.counterweight-one-cylinder-only', 'In this topic a counterweight is used on a single-cylinder engine only.', 'counterweight');
  if (!isBag(raw)) { bad.notValid('counterweight share', 'counterweight'); return { share: 0 }; }
  refuseUnknownKeys(bad, raw, ['share', 'radiusM'], 'counterweight.');
  const share = readInRange(bad, raw.share, SHARE, 'counterweight.share');
  if (!Object.hasOwn(raw, 'radiusM')) return { share: share ?? 0 };
  const radiusM = readNumber(bad, raw.radiusM, WEIGHT_RADIUS.quantity, 'counterweight.radiusM');
  if (radiusM !== null && (radiusM <= 0 || radiusM > WEIGHT_RADIUS.high)) outOfRange(bad, WEIGHT_RADIUS, 'counterweight.radiusM');
  return { share: share ?? 0, radiusM: radiusM ?? 0 };
}

export type Validation = { ok: true; value: Params } | { ok: false; diagnostics: Diagnostic[] };

/** Strict: nothing is filled in, clamped or ignored. The value returned is a fresh copy. */
export function validate(rawSI: unknown): Validation {
  const bad = faults();
  if (!isBag(rawSI)) { bad.notValid('the case', 'parametersSI'); return { ok: false, diagnostics: bad.list() }; }
  refuseUnknownKeys(bad, rawSI, ['crankRadiusM', 'rodLengthM', 'reciprocatingMassKg', 'crankSpeedRadS', 'cylinders', 'counterweight'], '');
  const mechanism = readMechanism(bad, rawSI), cylinders = readCylinders(bad, rawSI.cylinders);
  const counterweight = Object.hasOwn(rawSI, 'counterweight') ? readCounterweight(bad, rawSI.counterweight, cylinders.length) : undefined;
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: { ...mechanism, cylinders, ...(counterweight ? { counterweight } : {}) } };
}

// What a run records about how it was solved (SSOT 2.2): the settings the calculation uses and the versions of the four models whose
// equations it uses. The K06 model exports no version of its own.
const RECORD = {
  method: 'closed form at each crank angle; harmonics by the trapezoid rule; largest values by grid and golden section',
  zeroRule: ZERO_FACTOR, harmonicPointsMin: HARMONIC_POINTS_MIN, harmonicPointsMax: HARMONIC_POINTS_MAX,
  modelD01: D01_MODEL_VERSION, modelK06: '0.1.0', modelD07: D07_MODEL_VERSION, modelD08: D08_MODEL_VERSION,
} as const;

export function snapshotOf(parametersSI: Params): Snapshot<Params> {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: { ...RECORD } };
}

// ---------------------------------------------------------------------------------------------- one cylinder (SSOT 2.4)

interface OneCylinder {
  /** P = m r ω². */
  readonly P: number;
  /** n = l / r. */
  readonly n: number;
  /** D01's inertia force at a crank angle, positive away from the shaft. */
  exact(angleRad: number): number;
  /** The once-a-turn plus twice-a-turn form: K06's short acceleration times -m. Approximate. */
  short(angleRad: number): number;
}
function cylinderOf(p: Mechanism): OneCylinder {
  const { crankRadiusM: r, rodLengthM: l, reciprocatingMassKg: m, crankSpeedRadS: w } = p;
  const mechanism: D01MechanismParams = { crankRadiusM: r, rodLengthM: l, reciprocatingMassKg: m, crankSpeedRadS: w };
  return {
    P: m * r * w * w, n: l / r,
    exact(angleRad) {
      const found = d01InertiaForceAt(mechanism, angleRad);
      if (found.status !== 'valid') throw new Error('D01 refused a mechanism that D09 had accepted');
      return found.data.inertiaForceAwayFromShaftN;
    },
    short: (angleRad) => -m * shortFormulaAccel(r * 1000, l * 1000, inTurn(angleRad), w) + 0,
  };
}

/**
 * The two parts A and B of the exact force written as F = P [cos θ + A / B] (SSOT 2.4), with n = l / r: A = n² cos 2θ + sin⁴θ and
 * B = (n² − sin²θ)^1.5. For a worked solution to show; the force itself is D01's.
 */
export function exactFormulaParts(rodToCrankRatio: number, thetaRad: number): { readonly a: number; readonly b: number } {
  const n2 = rodToCrankRatio * rodToCrankRatio, s2 = Math.sin(thetaRad) ** 2;
  return { a: n2 * Math.cos(2 * thetaRad) + s2 * s2, b: (n2 - s2) ** 1.5 };
}

/** The signed cosine amplitudes of the exact force. */
export interface Harmonics { readonly h1: number; readonly h2: number; readonly h4: number; readonly h6: number; readonly h8: number }
const ALL_ORDERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
/** Adds F cos kθ, k = 1 to 8, at `count` angles, evenly spaced from `first`. */
function addSamples(sums: number[], force: (angle: number) => number, count: number, first: number): void {
  for (let j = 0; j < count; j++) {
    const angle = first + (j * TURN) / count, f = force(angle);
    for (const k of ALL_ORDERS) sums[k - 1]! += f * Math.cos(k * angle);
  }
}
/** The trapezoid rule: H_k = (2 / M) Σ F cos kθ. */
const coefficients = (sums: readonly number[], points: number): number[] => sums.map((s) => (2 * s) / points + 0);
const harmonicsFrom = (c: readonly number[]): Harmonics => ({ h1: c[0]!, h2: c[1]!, h4: c[3]!, h6: c[5]!, h8: c[7]! });

/** Doubles the points until H1 to H8 agree; null when they still do not at the cap (a rod barely longer than the crank). */
function convergedHarmonics(one: OneCylinder): Harmonics | null {
  const sums = ALL_ORDERS.map(() => 0);
  let points = HARMONIC_POINTS_MIN;
  addSamples(sums, one.exact, points, 0);
  let before = coefficients(sums, points);
  while (points * 2 <= HARMONIC_POINTS_MAX) {
    addSamples(sums, one.exact, points, Math.PI / points); // the points halfway between those already summed
    points *= 2;
    const now = coefficients(sums, points);
    if (now.every((h, i) => Math.abs(h - before[i]!) <= HARMONIC_AGREEMENT * one.P)) return harmonicsFrom(now);
    before = now;
  }
  return null;
}

/** The harmonics on a stated number of points, for the grid-convergence check. */
export function exactHarmonicsOnGrid(params: Params, points: number): Outcome<Harmonics> {
  const checked = validate(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  // More than sixteen points, so that the 8th harmonic is not folded onto a lower one.
  if (!Number.isInteger(points) || points <= 16 || points > HARMONIC_POINTS_MAX) return { status: 'invalid-input', diagnostics: [note('d09.not-valid', 'Enter a number for the grid points.', 'points')] };
  const sums = ALL_ORDERS.map(() => 0);
  addSamples(sums, cylinderOf(checked.value).exact, points, 0);
  return { status: 'valid', data: harmonicsFrom(coefficients(sums, points)), diagnostics: [] };
}

// ---------------------------------------------------------------------------------------------- the largest value over a turn (SSOT 2.5)

interface Peak { readonly value: number; readonly angle: number }
const GOLDEN = (Math.sqrt(5) - 1) / 2;
function goldenPeak(f: (angle: number) => number, from: number, to: number): Peak {
  let a = from, b = to, c = b - GOLDEN * (b - a), d = a + GOLDEN * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 200 && b - a > 1e-12; i++) {
    if (fc > fd) { b = d; d = c; fd = fc; c = b - GOLDEN * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + GOLDEN * (b - a); fd = f(d); }
  }
  const angle = (a + b) / 2;
  return { value: f(angle), angle };
}

/**
 * The largest value of a quantity of zero or more over one turn, and the smallest angle at which it is reached: a grid of 3600 angles,
 * then golden-section refinement about every high point of the grid. Values within `tie` of the largest count as equal to it.
 */
function largestOverTurn(f: (angle: number) => number, tie: number): Peak {
  const step = TURN / SEARCH_POINTS;
  const grid = Array.from({ length: SEARCH_POINTS }, (_, i) => f(i * step));
  let top = 0;
  for (let i = 1; i < grid.length; i++) if (grid[i]! > grid[top]!) top = i;
  const highest = grid[top]!;
  if (highest === 0) return { value: 0, angle: 0 };
  const peaks: Peak[] = [];
  grid.forEach((v, i) => {
    const high = v >= highest / 2 && v >= grid[(i + SEARCH_POINTS - 1) % SEARCH_POINTS]! && v > grid[(i + 1) % SEARCH_POINTS]!;
    if (!high && i !== top) return;
    const found = goldenPeak(f, (i - 1) * step, (i + 1) * step);
    // A gain within rounding is no gain: the grid angle is kept, so that a peak at 0° is not reported as just under 360°.
    peaks.push(found.value - v > 1e-13 * highest ? { value: found.value, angle: inTurn(found.angle) } : { value: v, angle: i * step });
  });
  const value = Math.max(...peaks.map((p) => p.value));
  const angle = Math.min(...peaks.filter((p) => p.value >= value - tie).map((p) => p.angle));
  return { value, angle };
}

/** A largest value over a turn. Its angle has no value when the quantity is zero all round. */
export interface Largest { readonly value: number; readonly angleRad: number | Withheld }
/** `scale` is the natural size of the quantity: below the zero rule's share of it the value is rounding, not a peak. */
function largest(f: (angle: number) => number, tie: number, scale: number): Largest {
  const peak = largestOverTurn(f, tie);
  return { value: peak.value, angleRad: isZeroOnScale(peak.value, scale) ? underdetermined('rad', REASONS.zeroAllRound) : peak.angle };
}

// ---------------------------------------------------------------------------------------------- the run (SSOT 2.5)

export interface Phasor {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly angleRad: number | Withheld;
}
const phasorOf = (s: ArrowSum): Phasor => ({ x: s.x, y: s.y, size: s.size, angleRad: s.angle_rad ?? underdetermined('rad', REASONS.cancel) });

export type Order = '1' | '2';
export type OrderState = 'fully-balanced' | 'force-balanced-only' | 'couple-balanced-only' | 'unbalanced';
export type BalanceState = 'primary-and-secondary-balanced' | 'primary-balanced-only' | 'secondary-balanced-only' | 'neither-balanced';
export type MotionState = 'running' | 'no-reciprocating-mass' | 'at-rest';

export interface CounterweightData {
  readonly counterweight: { readonly massRadiusKgM: number; readonly massKg?: number };
  /** The share at which the largest once-a-turn force left is least: along (1 - c) P and across c P are then equal. */
  readonly bestShare: number;
  /** The once-a-turn part left over a turn: sizes. */
  readonly primaryLeftLargest: { readonly along: number; readonly across: number; readonly any: number };
  /** Every part included. */
  readonly exactLeftLargest: { readonly along: Largest; readonly across: Largest; readonly any: Largest };
}
export interface RunData extends Partial<CounterweightData> {
  readonly rodToCrankRatio: number;
  readonly primaryAmplitude: number;
  readonly secondaryAmplitude: number;
  /** Omitted when they do not converge. */
  readonly exactHarmonics?: Harmonics;
  readonly stopForces: { readonly extendedN: number; readonly foldedN: number };
  readonly shortFormLargestError: { readonly forceN: number; readonly angleRad: number | Withheld; readonly percentOfP: number | Withheld };
  /** Σ e^{ikα}. */
  readonly forcePhasor: Readonly<Record<Order, Phasor>>;
  /** Σ z e^{ikα}, in metres, about the middle plane. */
  readonly couplePhasor: Readonly<Record<Order, Phasor>>;
  readonly primaryForce: number;
  readonly primaryCouple: number;
  readonly secondaryForce: number;
  readonly secondaryCouple: number;
  /** Sizes. Omitted with the harmonics. */
  readonly exactOrderAmplitudes?: readonly { readonly order: number; readonly forceN: number; readonly coupleNm: number }[];
  readonly exactLargestForce: Largest;
  readonly exactLargestCouple: Largest;
  readonly primaryForceBalanced: boolean;
  readonly primaryCoupleBalanced: boolean;
  readonly secondaryForceBalanced: boolean;
  readonly secondaryCoupleBalanced: boolean;
  readonly orderState: Readonly<Record<Order, OrderState>>;
  readonly balanceState: BalanceState;
  readonly motionState: MotionState;
}

/** The engine's two sums for the order k: unit arrows at k α (D07), and the same arrows times their arm from the middle plane (D08). */
function orderSums(cylinders: readonly Cylinder[], k: number): { readonly force: ArrowSum; readonly couple: ArrowSum } {
  const arrows = cylinders.map((c) => ({ weight: 1, angle_rad: k * c.crankAngleRad, axialM: c.axialM ?? 0 }));
  return { force: sumArrows(arrows), couple: sumCouple(arrows, 0) };
}
function orderState(forceBalanced: boolean, coupleBalanced: boolean): OrderState {
  if (forceBalanced) return coupleBalanced ? 'fully-balanced' : 'force-balanced-only';
  return coupleBalanced ? 'couple-balanced-only' : 'unbalanced';
}
function balanceState(first: OrderState, second: OrderState): BalanceState {
  if (first === 'fully-balanced') return second === 'fully-balanced' ? 'primary-and-secondary-balanced' : 'primary-balanced-only';
  return second === 'fully-balanced' ? 'secondary-balanced-only' : 'neither-balanced';
}
const motionState = (p: Params): MotionState => (p.reciprocatingMassKg === 0 ? 'no-reciprocating-mass' : p.crankSpeedRadS === 0 ? 'at-rest' : 'running');

/** The force left by a counterweight of share c: it pulls c P outward, opposite the crank. */
function leftBy(one: OneCylinder, share: number, angleRad: number) {
  const pull = share * one.P;
  const alongExact = one.exact(angleRad) - pull * Math.cos(angleRad) + 0;
  const alongPrimary = (1 - share) * one.P * Math.cos(angleRad) + 0;
  const across = -pull * Math.sin(angleRad) + 0;
  return { alongExact, alongPrimary, across };
}
function counterweightData(p: Params, one: OneCylinder, weight: Counterweight): CounterweightData {
  const c = weight.share, massRadiusKgM = c * p.reciprocatingMassKg * p.crankRadiusM, tie = TIE_SHARE * one.P;
  const over = (f: (left: ReturnType<typeof leftBy>) => number) => largest((angle) => f(leftBy(one, c, angle)), tie, one.P);
  return {
    counterweight: { massRadiusKgM, ...(weight.radiusM === undefined ? {} : { massKg: massRadiusKgM / weight.radiusM }) },
    bestShare: 0.5,
    primaryLeftLargest: { along: (1 - c) * one.P, across: c * one.P, any: Math.max(1 - c, c) * one.P },
    exactLeftLargest: {
      along: over((left) => Math.abs(left.alongExact)),
      across: over((left) => Math.abs(left.across)),
      any: over((left) => Math.hypot(left.alongExact, left.across)),
    },
  };
}

function shortFormError(one: OneCylinder): RunData['shortFormLargestError'] {
  const worst = largest((angle) => Math.abs(one.exact(angle) - one.short(angle)), TIE_SHARE * one.P, one.P);
  return { forceN: worst.value, angleRad: worst.angleRad, percentOfP: one.P === 0 ? underdetermined('%', REASONS.noShare) : (100 * worst.value) / one.P };
}

/** The exact total force along the stroke and the exact couple, each cylinder at its own crank angle. */
function engineExact(one: OneCylinder, cylinders: readonly Cylinder[], angleRad: number): { readonly force: number; readonly couple: number } {
  const forces = cylinders.map((c) => one.exact(angleRad + c.crankAngleRad));
  return { force: total(forces) + 0, couple: total(forces.map((f, i) => (cylinders[i]!.axialM ?? 0) * f)) + 0 };
}

function solveCase(p: Params): Outcome<RunData> {
  const one = cylinderOf(p), S = one.P / one.n, sums1 = orderSums(p.cylinders, 1), sums2 = orderSums(p.cylinders, 2);
  const harmonics = convergedHarmonics(one), worst = shortFormError(one);
  const arms = p.cylinders.map((c) => Math.abs(c.axialM ?? 0)), Z = total(arms);
  const force = largest((angle) => Math.abs(engineExact(one, p.cylinders, angle).force), TIE_SHARE * one.P, p.cylinders.length * one.P);
  // A couple's tie band is P times the longest arm; with no arm at all the couple is zero.
  const couple = largest((angle) => Math.abs(engineExact(one, p.cylinders, angle).couple), TIE_SHARE * one.P * Math.max(...arms), Z * one.P);
  const state1 = orderState(sums1.force.balanced, sums1.couple.balanced), state2 = orderState(sums2.force.balanced, sums2.couple.balanced);
  const exactOrders = harmonics && HARMONIC_ORDERS.map((order) => {
    const sums = orderSums(p.cylinders, order), h = Math.abs(harmonics[`h${order}`]);
    return { order, forceN: h * sums.force.size, coupleNm: h * sums.couple.size };
  });
  const data: RunData = {
    rodToCrankRatio: one.n,
    primaryAmplitude: one.P,
    secondaryAmplitude: S,
    ...(harmonics ? { exactHarmonics: harmonics } : {}),
    stopForces: { extendedN: one.exact(0), foldedN: one.exact(Math.PI) },
    shortFormLargestError: worst,
    ...(p.counterweight ? counterweightData(p, one, p.counterweight) : {}),
    forcePhasor: { '1': phasorOf(sums1.force), '2': phasorOf(sums2.force) },
    couplePhasor: { '1': phasorOf(sums1.couple), '2': phasorOf(sums2.couple) },
    primaryForce: one.P * sums1.force.size,
    primaryCouple: one.P * sums1.couple.size,
    secondaryForce: S * sums2.force.size,
    secondaryCouple: S * sums2.couple.size,
    ...(exactOrders ? { exactOrderAmplitudes: exactOrders } : {}),
    exactLargestForce: force,
    exactLargestCouple: couple,
    primaryForceBalanced: sums1.force.balanced,
    primaryCoupleBalanced: sums1.couple.balanced,
    secondaryForceBalanced: sums2.force.balanced,
    secondaryCoupleBalanced: sums2.couple.balanced,
    orderState: { '1': state1, '2': state2 },
    balanceState: balanceState(state1, state2),
    motionState: motionState(p),
  };
  const diagnostics: Diagnostic[] = [];
  if (worst.forceN > SHORT_FORM_POOR_SHARE * one.P) {
    diagnostics.push(note('d09.short-form-poor', `With a rod this short, the once-a-turn plus twice-a-turn form misses the true force by up to ${Number(((100 * worst.forceN) / one.P).toPrecision(3))} % of P.`, 'rodLengthM', 'crankRadiusM'));
  }
  if (!harmonics) {
    diagnostics.push(note('d09.harmonics-not-converged', 'With a rod this close to the crank\'s length, the separate once-, twice- and four-times-a-turn parts cannot be worked out accurately.', 'rodLengthM', 'crankRadiusM'));
  }
  return { status: 'valid', data, diagnostics };
}

export function solve(input: Snapshot<Params>): Outcome<RunData> {
  const { topicId, modelId, modelVersion, schemaVersion, conventionId, solverConfig } = input;
  const expected = snapshotOf(input.parametersSI);
  const same = topicId === expected.topicId && modelId === expected.modelId && modelVersion === expected.modelVersion && schemaVersion === expected.schemaVersion && conventionId === expected.conventionId;
  const sameRecord = isBag(solverConfig) && Object.keys(solverConfig).sort().join() === Object.keys(RECORD).sort().join()
    && Object.entries(RECORD).every(([key, value]) => solverConfig[key] === value);
  if (!same || !sameRecord) {
    return { status: 'unsupported', diagnostics: [note('d09.unsupported-snapshot', 'This saved case was made for a model, version or setting that this page does not have.', same ? 'solverConfig' : 'modelId')] };
  }
  const checked = validate(input.parametersSI);
  return checked.ok ? solveCase(checked.value) : { status: 'invalid-input', diagnostics: checked.diagnostics };
}

// ---------------------------------------------------------------------------------------------- the query at a crank angle (SSOT 2.5, 2.8)

export interface CylinderForces {
  /** This cylinder's own crank angle, θ + α. */
  readonly crankAngleRad: number;
  readonly exactForce: number;
  readonly primary: number;
  readonly secondary: number;
  /** primary + secondary: approximate. */
  readonly shortForm: number;
  /** What the short form misses here: exact less short, and its size as a share of P and of the exact force. */
  readonly shortFormMiss: { readonly forceN: number; readonly percentOfP: number | Withheld; readonly percentOfExact: number | Withheld };
}
export interface EngineForces {
  readonly exactForce: number;
  readonly primaryForce: number;
  readonly secondaryForce: number;
  readonly shortForce: number;
  readonly exactCouple: number;
  readonly primaryCouple: number;
  readonly secondaryCouple: number;
}
export interface LeftForces {
  readonly alongExact: number;
  readonly alongPrimary: number;
  /** The short form of the force left along the stroke: the once-a-turn part left and the secondary. Approximate. */
  readonly alongShort: number;
  readonly across: number;
  /** The once-a-turn part left: (alongPrimary, across). */
  readonly primarySize: number;
  readonly primaryDirectionRad: number | Withheld;
}
export interface QueryData {
  /** 2π is returned as 0. */
  readonly thetaRad: number;
  readonly cylinders: readonly CylinderForces[];
  readonly engine: EngineForces;
  /** Only with a counterweight. */
  readonly counterweightLeft?: LeftForces;
}

function shortFormMiss(one: OneCylinder, exact: number, short: number): CylinderForces['shortFormMiss'] {
  const forceN = exact - short + 0;
  return {
    forceN,
    percentOfP: one.P === 0 ? underdetermined('%', REASONS.noShare) : (100 * Math.abs(forceN)) / one.P,
    // Of the exact force, with its sign: positive where the short form is the smaller of the two.
    percentOfExact: one.P === 0 || isZeroOnScale(Math.abs(exact), one.P) ? underdetermined('%', REASONS.noExact) : (100 * forceN) / exact,
  };
}
function cylinderForces(one: OneCylinder, cylinder: Cylinder, theta: number): CylinderForces {
  const angle = inTurn(theta + cylinder.crankAngleRad), exactForce = one.exact(angle), shortForm = one.short(angle);
  return {
    crankAngleRad: angle,
    exactForce,
    primary: one.P * Math.cos(angle) + 0,
    secondary: (one.P / one.n) * Math.cos(2 * angle) + 0,
    shortForm,
    shortFormMiss: shortFormMiss(one, exactForce, shortForm),
  };
}
function engineForces(cylinders: readonly Cylinder[], each: readonly CylinderForces[]): EngineForces {
  const sum = (key: 'exactForce' | 'primary' | 'secondary' | 'shortForm') => total(each.map((c) => c[key])) + 0;
  const moment = (key: 'exactForce' | 'primary' | 'secondary') => total(each.map((c, i) => (cylinders[i]!.axialM ?? 0) * c[key])) + 0;
  return {
    exactForce: sum('exactForce'), primaryForce: sum('primary'), secondaryForce: sum('secondary'), shortForce: sum('shortForm'),
    exactCouple: moment('exactForce'), primaryCouple: moment('primary'), secondaryCouple: moment('secondary'),
  };
}
function leftAt(one: OneCylinder, share: number, theta: number): LeftForces {
  const left = leftBy(one, share, theta), primarySize = Math.hypot(left.alongPrimary, left.across);
  const primaryDirectionRad = isZeroOnScale(primarySize, one.P) ? underdetermined('rad', REASONS.cancel) : inTurn(Math.atan2(left.across, left.alongPrimary));
  return { ...left, alongShort: one.short(theta) - share * one.P * Math.cos(theta) + 0, primarySize, primaryDirectionRad };
}

/** The closed forms at crank angle θ of cylinder 1, from 0 to 2π. Every angle is evaluated directly; nothing is stepped or interpolated. */
export function query(run: Run<Params, RunData>, thetaRad: number): Outcome<QueryData> {
  const result = run.result;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(thetaRad)) return { status: 'invalid-input', diagnostics: [note('d09.not-valid', 'Enter a number for crank angle.', 'thetaRad')] };
  if (thetaRad < 0 || thetaRad > TURN) return { status: 'unsupported', diagnostics: [note('d09.crank-angle-out-of-range', 'The crank angle must be from 0° to 360°.', 'thetaRad')] };
  const p = run.input.parametersSI, one = cylinderOf(p), theta = inTurn(thetaRad);
  const cylinders = p.cylinders.map((c) => cylinderForces(one, c, theta));
  const data: QueryData = {
    thetaRad: theta, cylinders, engine: engineForces(p.cylinders, cylinders),
    ...(p.counterweight ? { counterweightLeft: leftAt(one, p.counterweight.share, theta) } : {}),
  };
  return { status: 'valid', data, diagnostics: [] };
}

export const model: Model<Params, RunData, QueryData> = { kind: 'swept', validate, solve, query };
