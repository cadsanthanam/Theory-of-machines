// D08 science: rotating masses spread along a shaft. The arrow sum of m r (from D07) and the sum of m r x arm (owned here) classify the shaft;
// from them follow the balance masses in two planes and the force on each of two bearings. SI in, SI out, angles counter-clockwise seen from
// the +z end. Equations, states and input rules: topic SSOT section 2. No React, no drawing.
// sumCouple is what SSOT 2.7 item 1 offers D09 (candidate, not frozen).
// Idealised: a rigid shaft, point masses, two simple bearings that carry no moment. The steady weight of the rotor is in no force here.
import { CONVENTION_ID as ROTOR_FRAME, MODEL_VERSION as D07_MODEL_VERSION, correctionFor, isZeroOnScale, sumArrows } from '../D07-rotating-mass-balance-one-plane/model';
import type { Arrow, ArrowSum } from '../D07-rotating-mass-balance-one-plane/model';
import type { Diagnostic, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'D08';
export const MODEL_ID = 'd08-two-plane-balance';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = ROTOR_FRAME;
export const MASS_COUNT_MIN = 1;
export const MASS_COUNT_MAX = 6;
/** Upper limit of a mass or a trial mass (both also above zero), and of a balance mass the model will state. */
export const MASS_MAX_KG = 100;
export const RADIUS_MAX_M = 2;
/** Every position along the shaft, of a mass, a plane, a bearing or the reference plane, lies within this of the datum. */
export const AXIAL_LIMIT_M = 3;
export const SPEED_MAX_RAD_S = 1000;
/** A balance mass of exactly the limit may come out a hair above it. This only absorbs that rounding. */
const MASS_ROUNDING = 1e-12;
const TURN = 2 * Math.PI;

export interface ShaftMass { readonly massKg: number; readonly radiusM: number; readonly angleRad: number; readonly axialM: number }
/** A balance mass the learner places: its radius and plane are those of the correction plane. */
export interface TrialMass { readonly massKg: number; readonly angleRad: number }
export interface PlanePair { readonly lM: number; readonly mM: number }
export interface Params {
  readonly masses: readonly ShaftMass[];
  /** Positions of the correction planes L and M. L is the one with the smaller position. */
  readonly planes: PlanePair;
  readonly correctionRadii: PlanePair;
  readonly bearings: { readonly aM: number; readonly bM: number };
  readonly speedRadPerS: number;
  /** The plane about which the couple is shown. Plane L when absent. */
  readonly referenceM?: number;
  /** Trial masses do not count toward the six. */
  readonly trial?: { readonly l?: TrialMass; readonly m?: TrialMass };
}
/** The default case of SSOT 2.2. */
export const PRESET: Params = {
  masses: [
    { massKg: 1.2, radiusM: 0.1, angleRad: 0, axialM: 0.2 },
    { massKg: 1, radiusM: 0.12, angleRad: (2 * Math.PI) / 3, axialM: 0.4 },
    { massKg: 0.8, radiusM: 0.15, angleRad: (25 * Math.PI) / 18, axialM: 0.6 },
  ],
  planes: { lM: 0.1, mM: 0.7 },
  correctionRadii: { lM: 0.125, mM: 0.125 },
  bearings: { aM: 0, bM: 0.8 },
  speedRadPerS: (900 * Math.PI) / 30,
};

/** A quantity that has no value for these inputs, with the reason. It is never a zero. */
export type Withheld = Extract<Numeric, { valueSI: null }>;
const withheld = (status: Withheld['status'], unitSI: string, reason: string): Withheld => ({ valueSI: null, unitSI, status, reason });

/** The angle brought into 0 up to, but not including, 2π. */
function inTurn(angle: number): number {
  const rest = angle % TURN, positive = rest < 0 ? rest + TURN : rest;
  return positive === TURN ? 0 : positive + 0; // + 0 turns -0 into 0
}
const directionOf = (x: number, y: number): number => inTurn(Math.atan2(y, x));

// ---------------------------------------------------------------------------------------------- the couple sum (SSOT 2.7 item 1)

/** An arrow with a place along the shaft: a weight of zero or more at an angle. */
export interface AxialArrow extends Arrow { readonly axialM: number }

/**
 * Σ w (z − z_ref)(cos α, sin α), by components, for any number of arrows. The arm is signed, so a mass on the −z side of the reference
 * plane draws its arrow the other way: that is the arrow turned by π with the length w |arm|. totalWeight is Σ w |arm| plus scaleExtra, a
 * term the caller adds so that its scale stays positive when every arm is zero; balanced and angle_rad are judged against it. A caller
 * with another scale applies its own zero rule to size. The caller checks its own inputs: finite numbers, weights of zero or more.
 */
export function sumCouple(arrows: readonly AxialArrow[], referenceM: number, scaleExtra = 0): ArrowSum {
  const armed = arrows.map((a) => {
    const arm = a.axialM - referenceM;
    return { weight: a.weight * Math.abs(arm), angle_rad: arm < 0 ? a.angle_rad + Math.PI : a.angle_rad };
  });
  const sum = sumArrows(armed), totalWeight = sum.totalWeight + scaleExtra, balanced = isZeroOnScale(sum.size, totalWeight);
  return { x: sum.x, y: sum.y, size: sum.size, totalWeight, balanced, angle_rad: balanced ? null : directionOf(sum.x, sum.y) };
}

const massArrow = (m: ShaftMass): AxialArrow => ({ weight: m.massKg * m.radiusM, angle_rad: m.angleRad, axialM: m.axialM });
/** The trial masses as arrows in their planes. Empty without one. */
function trialArrows(p: Params): AxialArrow[] {
  const at = (t: TrialMass | undefined, radiusM: number, axialM: number): AxialArrow[] => (t ? [{ weight: t.massKg * radiusM, angle_rad: t.angleRad, axialM }] : []);
  return [...at(p.trial?.l, p.correctionRadii.lM, p.planes.lM), ...at(p.trial?.m, p.correctionRadii.mM, p.planes.mM)];
}

// ---------------------------------------------------------------------------------------------- input rules (SSOT 2.2, 2.6)

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Collects faults: one diagnostic for each code and sentence, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, ...fields: string[]) {
      const key = `${code} ${message}`, known = found.get(key);
      if (known) known.fields.push(...fields); else found.set(key, note(code, message, ...fields));
    },
    notValid(quantity: string, field: string) { this.add('d08.not-valid', `Enter a number for ${quantity}.`, field); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
type Bag = Readonly<Record<string, unknown>>;
const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v);

/** An object with no key but the known ones, or null with a fault. */
function readBag(bad: Faults, raw: unknown, quantity: string, field: string, known: readonly string[]): Bag | null {
  if (!isBag(raw)) { bad.notValid(quantity, field); return null; }
  for (const key of Object.keys(raw)) if (!known.includes(key)) bad.notValid(key, field ? `${field}.${key}` : key);
  return raw;
}
interface Range { readonly quantity: string; readonly low: number; readonly high: number; readonly unit: string }
const signed = (v: number): string => String(v).replace('-', '−');
const outOfRange = (bad: Faults, r: Range, field: string): void => bad.add('d08.out-of-range', `Choose a ${r.quantity} from ${signed(r.low)} to ${signed(r.high)} ${r.unit}.`, field);
const POSITION: Range = { quantity: 'position along the shaft', low: -AXIAL_LIMIT_M, high: AXIAL_LIMIT_M, unit: 'm' };
const MASS: Range = { quantity: 'mass', low: 0, high: MASS_MAX_KG, unit: 'kg' };
const RADIUS: Range = { quantity: 'radius', low: 0, high: RADIUS_MAX_M, unit: 'm' };
const BALANCE_RADIUS: Range = { ...RADIUS, quantity: 'balance radius' };
const SPEED: Range = { quantity: 'speed', low: 0, high: SPEED_MAX_RAD_S, unit: 'rad/s' };

/** A finite number, or null with a fault. A missing value is not a number either. */
function readNumber(bad: Faults, value: unknown, quantity: string, field: string): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value + 0;
  bad.notValid(quantity, field);
  return null;
}
/** A number inside its range, ends included, or null with a fault. */
function readInRange(bad: Faults, value: unknown, range: Range, field: string): number | null {
  const v = readNumber(bad, value, range.quantity, field);
  if (v === null || (v >= range.low && v <= range.high)) return v;
  outOfRange(bad, range, field);
  return null;
}
function readMassKg(bad: Faults, value: unknown, field: string): number {
  const m = readNumber(bad, value, MASS.quantity, field);
  if (m !== null && m <= 0) bad.add('d08.mass-not-positive', 'A mass must be more than zero.', field);
  else if (m !== null && m > MASS_MAX_KG) outOfRange(bad, MASS, field);
  return m ?? 0;
}
function readAngle(bad: Faults, value: unknown, field: string): number {
  const angle = readNumber(bad, value, 'angle', field);
  if (angle !== null && (angle < 0 || angle >= TURN)) bad.add('d08.out-of-range', 'Give the angle from 0° up to, but not including, 360°.', field);
  return angle ?? 0;
}
function readMass(bad: Faults, raw: unknown, field: string): ShaftMass {
  const bag = readBag(bad, raw, 'mass', field, ['massKg', 'radiusM', 'angleRad', 'axialM']);
  if (!bag) return { massKg: 0, radiusM: 0, angleRad: 0, axialM: 0 }; // never solved: a fault is recorded
  return {
    massKg: readMassKg(bad, bag.massKg, `${field}.massKg`),
    radiusM: readInRange(bad, bag.radiusM, RADIUS, `${field}.radiusM`) ?? 0,
    angleRad: readAngle(bad, bag.angleRad, `${field}.angleRad`),
    axialM: readInRange(bad, bag.axialM, POSITION, `${field}.axialM`) ?? 0,
  };
}
function readMasses(bad: Faults, raw: unknown): ShaftMass[] {
  if (!Array.isArray(raw)) { bad.notValid('masses', 'masses'); return []; }
  if (raw.length < MASS_COUNT_MIN || raw.length > MASS_COUNT_MAX) { bad.add('d08.mass-count', 'Give from one to six masses.', 'masses'); return []; }
  // Array.from visits holes too, so that a sparse list is refused and not skipped.
  return Array.from(raw as unknown[], (m, i) => readMass(bad, m, `masses.${i}`));
}
function readPlanes(bad: Faults, raw: unknown): PlanePair {
  const bag = readBag(bad, raw, 'correction planes', 'planes', ['lM', 'mM']);
  const l = bag ? readInRange(bad, bag.lM, POSITION, 'planes.lM') : null, m = bag ? readInRange(bad, bag.mM, POSITION, 'planes.mM') : null;
  // Equal positions are a valid input with no unique correction (SSOT 2.6); only the reversed order is refused.
  if (l !== null && m !== null && l > m) bad.add('d08.plane-order', 'Plane L is the one nearer the left end: give it the smaller position along the shaft.', 'planes.lM', 'planes.mM');
  return { lM: l ?? 0, mM: m ?? 0 };
}
function readBearings(bad: Faults, raw: unknown): Params['bearings'] {
  const bag = readBag(bad, raw, 'bearings', 'bearings', ['aM', 'bM']);
  const a = bag ? readInRange(bad, bag.aM, POSITION, 'bearings.aM') : null, b = bag ? readInRange(bad, bag.bM, POSITION, 'bearings.bM') : null;
  if (a !== null && b !== null && a > b) bad.add('d08.bearing-order', 'Bearing A is the one nearer the left end: give it the smaller position along the shaft.', 'bearings.aM', 'bearings.bM');
  return { aM: a ?? 0, bM: b ?? 0 };
}
function readRadii(bad: Faults, raw: unknown): PlanePair {
  const bag = readBag(bad, raw, 'balance radii', 'correctionRadii', ['lM', 'mM']);
  const read = (key: 'lM' | 'mM'): number => {
    const field = `correctionRadii.${key}`, r = readNumber(bad, bag![key], BALANCE_RADIUS.quantity, field);
    if (r === 0) bad.add('d08.correction-radius-zero', 'A balance mass on the axis adds nothing, so it cannot balance anything. Choose a radius greater than zero in each plane.', field);
    else if (r !== null && (r < 0 || r > RADIUS_MAX_M)) outOfRange(bad, BALANCE_RADIUS, field);
    return r ?? 0;
  };
  return bag ? { lM: read('lM'), mM: read('mM') } : { lM: 0, mM: 0 };
}
function readSpeed(bad: Faults, raw: unknown): number {
  const speed = readNumber(bad, raw, SPEED.quantity, 'speedRadPerS');
  if (speed !== null && speed < 0) bad.add('d08.speed-negative', 'Give the speed as a size. In this topic the shaft turns counter-clockwise, seen from the right-hand end.', 'speedRadPerS');
  else if (speed !== null && speed > SPEED_MAX_RAD_S) outOfRange(bad, SPEED, 'speedRadPerS');
  return speed ?? 0;
}
function readTrial(bad: Faults, raw: unknown): NonNullable<Params['trial']> {
  const bag = readBag(bad, raw, 'trial masses', 'trial', ['l', 'm']);
  const read = (key: 'l' | 'm'): TrialMass | undefined => {
    if (!bag || !Object.hasOwn(bag, key)) return undefined;
    const field = `trial.${key}`, one = readBag(bad, bag[key], 'mass', field, ['massKg', 'angleRad']);
    return one ? { massKg: readMassKg(bad, one.massKg, `${field}.massKg`), angleRad: readAngle(bad, one.angleRad, `${field}.angleRad`) } : undefined;
  };
  const l = read('l'), m = read('m');
  return { ...(l ? { l } : {}), ...(m ? { m } : {}) };
}

export type Validation = { ok: true; value: Params } | { ok: false; diagnostics: Diagnostic[] };

/** Strict: nothing is filled in, clamped or ignored. The value returned is a fresh copy. */
export function validate(rawSI: unknown): Validation {
  const bad = faults();
  const bag = readBag(bad, rawSI, 'the case', '', ['masses', 'planes', 'correctionRadii', 'bearings', 'speedRadPerS', 'referenceM', 'trial']);
  if (!bag) return { ok: false, diagnostics: bad.list() };
  const value: Params = {
    masses: readMasses(bad, bag.masses),
    planes: readPlanes(bad, bag.planes),
    correctionRadii: readRadii(bad, bag.correctionRadii),
    bearings: readBearings(bad, bag.bearings),
    speedRadPerS: readSpeed(bad, bag.speedRadPerS),
    ...(Object.hasOwn(bag, 'referenceM') ? { referenceM: readInRange(bad, bag.referenceM, { ...POSITION, quantity: 'reference plane position' }, 'referenceM') ?? 0 } : {}),
    ...(Object.hasOwn(bag, 'trial') ? { trial: readTrial(bad, bag.trial) } : {}),
  };
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value };
}

export function snapshotOf(parametersSI: Params): Snapshot<Params> {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: { modelD07: D07_MODEL_VERSION } };
}

// ---------------------------------------------------------------------------------------------- outputs (SSOT 2.5)

export type Quantity = number | Withheld;
export interface Correction {
  /** C as a vector in kg·m, and its size. */
  readonly x: Quantity;
  readonly y: Quantity;
  readonly size: Quantity;
  readonly massKg: Quantity;
  readonly angle_rad: Quantity;
}
export interface Force { readonly x: Quantity; readonly y: Quantity; readonly size: Quantity; readonly angle_rad: Quantity }
export type BalanceState = 'fully-balanced' | 'balanced-at-rest-only' | 'unbalanced';

export interface RunData {
  /** Of the masses in the order listed: m r, its parts, the signed arm from the reference plane, and m r × arm with its parts. */
  readonly massRadius: readonly number[];
  readonly massRadiusX: readonly number[];
  readonly massRadiusY: readonly number[];
  readonly arm: readonly number[];
  readonly massRadiusArm: readonly number[];
  readonly massRadiusArmX: readonly number[];
  readonly massRadiusArmY: readonly number[];
  /** The scales S, S_z and S_c of SSOT 2.3, of the masses without trial masses. */
  readonly sumMassRadius: number;
  readonly coupleScale: number;
  readonly correctionScale: Quantity;
  readonly unbalanceX: number;
  readonly unbalanceY: number;
  readonly unbalance: number;
  readonly unbalanceAngle: Quantity;
  readonly forceBalanced: boolean;
  readonly referenceZ: number;
  /** U_z about the reference plane. */
  readonly coupleX: number;
  readonly coupleY: number;
  readonly couple: number;
  readonly coupleAngle: Quantity;
  readonly coupleBalanced: boolean;
  readonly balanceState: BalanceState;
  readonly correctionLX: Quantity;
  readonly correctionLY: Quantity;
  readonly correctionL: Quantity;
  readonly correctionMassL: Quantity;
  readonly correctionAngleL: Quantity;
  readonly correctionMX: Quantity;
  readonly correctionMY: Quantity;
  readonly correctionM: Quantity;
  readonly correctionMassM: Quantity;
  readonly correctionAngleM: Quantity;
  /** Force of the shaft on each bearing when the reference mark is on the +x axis (φ = 0), in N, with its angle on the rotor. */
  readonly bearingForceAX: Quantity;
  readonly bearingForceAY: Quantity;
  readonly bearingForceA: Quantity;
  readonly bearingForceAAngle: Quantity;
  readonly bearingForceBX: Quantity;
  readonly bearingForceBY: Quantity;
  readonly bearingForceB: Quantity;
  readonly bearingForceBAngle: Quantity;
  /** ω² |U_z| about the reference plane, in N·m. */
  readonly coupleMoment: number;
  /** The residual quantities are there only with a trial mass: the shaft with the trial masses on it. */
  readonly residualUnbalanceX?: number;
  readonly residualUnbalanceY?: number;
  readonly residualUnbalance?: number;
  readonly residualUnbalanceAngle?: Quantity;
  readonly residualForceBalanced?: boolean;
  readonly residualCoupleX?: number;
  readonly residualCoupleY?: number;
  readonly residualCouple?: number;
  readonly residualCoupleAngle?: Quantity;
  readonly residualCoupleBalanced?: boolean;
  readonly residualBearingForceAX?: Quantity;
  readonly residualBearingForceAY?: Quantity;
  readonly residualBearingForceA?: Quantity;
  readonly residualBearingForceAAngle?: Quantity;
  readonly residualBearingForceBX?: Quantity;
  readonly residualBearingForceBY?: Quantity;
  readonly residualBearingForceB?: Quantity;
  readonly residualBearingForceBAngle?: Quantity;
}

// ---------------------------------------------------------------------------------------------- the solution (SSOT 2.4)

const PLANES_COINCIDE = 'Two balance masses in the same plane can only add a force there; they cannot make a couple. Move the planes apart.';
const BEARINGS_COINCIDE = 'A shaft on one bearing cannot carry a couple. Put the bearings at different places.';
/** Three figures, or as many more as it takes to show that the mass is above the limit. */
function massText(mass: number): string {
  for (let figures = 3; figures < 12; figures++) {
    const shown = mass.toPrecision(figures);
    if (Number(shown) > MASS_MAX_KG) return shown.includes('e') ? String(Number(shown)) : shown;
  }
  return String(mass);
}

/** Two places can share a load only if they are apart: by zero, or by so little that the shares are not finite numbers, they cannot. */
const sharesExist = (gap: number, scale: number): boolean => gap !== 0 && Number.isFinite(scale * SPEED_MAX_RAD_S ** 2);

interface Solved { readonly correction: Correction; readonly diagnostics: Diagnostic[] }
function correctionIn(plane: 'L' | 'M', x: number, y: number, radiusM: number, scale: number): Solved {
  const size = Math.hypot(x, y), field = `correctionRadii.${plane === 'L' ? 'lM' : 'mM'}`;
  if (isZeroOnScale(size, scale)) {
    return { correction: { x, y, size, massKg: 0, angle_rad: withheld('underdetermined', 'rad', 'no balance mass is needed in this plane') }, diagnostics: [] };
  }
  const mass = size / radiusM, angle_rad = directionOf(x, y);
  if (mass <= MASS_MAX_KG * (1 + MASS_ROUNDING)) return { correction: { x, y, size, massKg: mass, angle_rad }, diagnostics: [] };
  const needed = Number.isFinite(mass) ? `${massText(mass)} kg` : 'immeasurably large';
  const message = `The balance mass in plane ${plane} would have to be ${needed}, beyond the ${MASS_MAX_KG} kg limit of this model. Move the planes apart or use a larger radius.`;
  return { correction: { x, y, size, massKg: withheld('infeasible', 'kg', message), angle_rad }, diagnostics: [note('d08.correction-too-heavy', message, 'planes', field)] };
}

/** Couple polygon first, about L, then the force polygon (SSOT 2.4 (6)). The choice of reference plane for display changes nothing here. */
function corrections(p: Params, arrows: readonly AxialArrow[], u: ArrowSum): { readonly l: Correction; readonly m: Correction; readonly scale: Quantity; readonly diagnostics: Diagnostic[] } {
  const { lM, mM } = p.planes, gap = mM - lM, aboutL = sumCouple(arrows, lM), aboutM = sumCouple(arrows, mM);
  const scale = (aboutL.totalWeight + aboutM.totalWeight) / gap; // S_c, the sum of the lever shares
  if (!sharesExist(gap, scale)) {
    const none = (unit: string): Withheld => withheld('singular', unit, PLANES_COINCIDE);
    const correction: Correction = { x: none('kg m'), y: none('kg m'), size: none('kg m'), massKg: none('kg'), angle_rad: none('rad') };
    return { l: correction, m: correction, scale: none('kg m'), diagnostics: [note('d08.planes-coincide', PLANES_COINCIDE, 'planes.lM', 'planes.mM')] };
  }
  const mx = -aboutL.x / gap, my = -aboutL.y / gap;
  const m = correctionIn('M', mx, my, p.correctionRadii.mM, scale), l = correctionIn('L', -u.x - mx, -u.y - my, p.correctionRadii.lM, scale);
  return { l: l.correction, m: m.correction, scale, diagnostics: [...l.diagnostics, ...m.diagnostics] };
}

/**
 * The rotating pulls shared between the two bearings like loads on a beam (SSOT 2.4 (9)). Each force is a couple sum about the other
 * bearing divided by the span, so A has its own lever shares and F_A + F_B = ω² U is a result, not an assumption.
 */
function bearingForces(arrows: readonly AxialArrow[], bearings: Params['bearings'], speedRadPerS: number): { readonly a: Force; readonly b: Force } {
  const span = bearings.bM - bearings.aM, aboutA = sumCouple(arrows, bearings.aM), aboutB = sumCouple(arrows, bearings.bM);
  const scale = (aboutA.totalWeight + aboutB.totalWeight) / span, w2 = speedRadPerS ** 2;
  if (!sharesExist(span, scale)) {
    const none = (unit: string): Withheld => withheld('singular', unit, BEARINGS_COINCIDE);
    const force: Force = { x: none('N'), y: none('N'), size: none('N'), angle_rad: none('rad') };
    return { a: force, b: force };
  }
  const share = (sum: ArrowSum, sign: 1 | -1): Force => {
    const x = (sign * sum.x) / span, y = (sign * sum.y) / span, size = Math.hypot(x, y);
    const nothing = w2 === 0 || isZeroOnScale(size, scale);
    return { x: w2 * x + 0, y: w2 * y + 0, size: w2 * size, angle_rad: nothing ? withheld('underdetermined', 'rad', 'there is no force to point anywhere') : directionOf(x, y) };
  };
  return { a: share(aboutB, -1), b: share(aboutA, 1) };
}

const angleOr = (sum: ArrowSum, reason: string): Quantity => sum.angle_rad ?? withheld('underdetermined', 'rad', reason);
const NO_UNBALANCE = 'there is no unbalance to point anywhere', NO_COUPLE = 'there is no couple to point anywhere';

/** U, U_z about the reference plane and the zero rules for the shaft carrying these arrows. */
function phasors(p: Params, arrows: readonly AxialArrow[], referenceM: number): { readonly u: ArrowSum; readonly uz: ArrowSum } {
  const u = sumArrows(arrows);
  return { u, uz: sumCouple(arrows, referenceM, u.totalWeight * (p.planes.mM - p.planes.lM)) };
}
const referenceOf = (p: Params): number => p.referenceM ?? p.planes.lM;

function residualOf(p: Params, arrows: readonly AxialArrow[]): Partial<RunData> {
  const trial = trialArrows(p);
  if (!trial.length) return {};
  const all = [...arrows, ...trial], { u, uz } = phasors(p, all, referenceOf(p)), { a, b } = bearingForces(all, p.bearings, p.speedRadPerS);
  return {
    residualUnbalanceX: u.x, residualUnbalanceY: u.y, residualUnbalance: u.size, residualUnbalanceAngle: angleOr(u, NO_UNBALANCE), residualForceBalanced: u.balanced,
    residualCoupleX: uz.x, residualCoupleY: uz.y, residualCouple: uz.size, residualCoupleAngle: angleOr(uz, NO_COUPLE), residualCoupleBalanced: uz.balanced,
    residualBearingForceAX: a.x, residualBearingForceAY: a.y, residualBearingForceA: a.size, residualBearingForceAAngle: a.angle_rad,
    residualBearingForceBX: b.x, residualBearingForceBY: b.y, residualBearingForceB: b.size, residualBearingForceBAngle: b.angle_rad,
  };
}

function solveCase(p: Params): Outcome<RunData> {
  const referenceZ = referenceOf(p), arrows = p.masses.map(massArrow), { u, uz } = phasors(p, arrows, referenceZ);
  const c = corrections(p, arrows, u), { a, b } = bearingForces(arrows, p.bearings, p.speedRadPerS);
  const arm = arrows.map((m) => m.axialM - referenceZ), massRadiusArm = arrows.map((m, i) => m.weight * arm[i]! + 0);
  const data: RunData = {
    massRadius: arrows.map((m) => m.weight),
    massRadiusX: arrows.map((m) => m.weight * Math.cos(m.angle_rad)),
    massRadiusY: arrows.map((m) => m.weight * Math.sin(m.angle_rad)),
    arm,
    massRadiusArm,
    massRadiusArmX: arrows.map((m, i) => massRadiusArm[i]! * Math.cos(m.angle_rad) + 0),
    massRadiusArmY: arrows.map((m, i) => massRadiusArm[i]! * Math.sin(m.angle_rad) + 0),
    sumMassRadius: u.totalWeight, coupleScale: uz.totalWeight, correctionScale: c.scale,
    unbalanceX: u.x, unbalanceY: u.y, unbalance: u.size, unbalanceAngle: angleOr(u, NO_UNBALANCE), forceBalanced: u.balanced,
    referenceZ,
    coupleX: uz.x, coupleY: uz.y, couple: uz.size, coupleAngle: angleOr(uz, NO_COUPLE), coupleBalanced: uz.balanced,
    // U first: an unbalanced shaft may well have no couple about one particular plane.
    balanceState: !u.balanced ? 'unbalanced' : uz.balanced ? 'fully-balanced' : 'balanced-at-rest-only',
    correctionLX: c.l.x, correctionLY: c.l.y, correctionL: c.l.size, correctionMassL: c.l.massKg, correctionAngleL: c.l.angle_rad,
    correctionMX: c.m.x, correctionMY: c.m.y, correctionM: c.m.size, correctionMassM: c.m.massKg, correctionAngleM: c.m.angle_rad,
    bearingForceAX: a.x, bearingForceAY: a.y, bearingForceA: a.size, bearingForceAAngle: a.angle_rad,
    bearingForceBX: b.x, bearingForceBY: b.y, bearingForceB: b.size, bearingForceBAngle: b.angle_rad,
    coupleMoment: p.speedRadPerS ** 2 * uz.size,
    ...residualOf(p, arrows),
  };
  const bearings = typeof a.size !== 'number' ? [note('d08.bearings-coincide', BEARINGS_COINCIDE, 'bearings.aM', 'bearings.bM')] : [];
  return { status: 'valid', data, diagnostics: [...c.diagnostics, ...bearings] };
}

export function solve(input: Snapshot<Params>): Outcome<RunData> {
  const { topicId, modelId, modelVersion, schemaVersion, conventionId, solverConfig } = input;
  const expected = snapshotOf(input.parametersSI);
  const same = topicId === expected.topicId && modelId === expected.modelId && modelVersion === expected.modelVersion && schemaVersion === expected.schemaVersion && conventionId === expected.conventionId;
  if (!same || !isBag(solverConfig) || Object.keys(solverConfig).join() !== 'modelD07' || solverConfig.modelD07 !== D07_MODEL_VERSION) {
    return { status: 'unsupported', diagnostics: [note('d08.unsupported-snapshot', 'This saved case was made for a model, version or setting that this page does not have.', same ? 'solverConfig' : 'modelId')] };
  }
  const checked = validate(input.parametersSI);
  return checked.ok ? solveCase(checked.value) : { status: 'invalid-input', diagnostics: checked.diagnostics };
}

/**
 * The balance mass in plane L by D07's one-plane rule, as if the whole shaft were one disc: activity D08-A002 and item D08-P107 (SSOT 2.7).
 * It closes the force polygon and leaves the couple. Null when the masses are already force balanced or the mass would exceed the limit.
 */
export function onePlaneBalance(p: Params): TrialMass | null {
  const { data } = correctionFor(sumArrows(p.masses.map(massArrow)), { kind: 'add', given: 'radius', radiusM: p.correctionRadii.lM });
  const { correctionMass, correctionAngle } = data;
  return typeof correctionMass === 'number' && typeof correctionAngle === 'number' && correctionMass <= MASS_MAX_KG ? { massKg: correctionMass, angleRad: correctionAngle } : null;
}

// ---------------------------------------------------------------------------------------------- query at a rotor angle (SSOT 2.8)

export interface Position { readonly xM: number; readonly yM: number; readonly zM: number }
export interface QueryData {
  /** 2π is returned as 0. */
  readonly phiRad: number;
  readonly massPositions: readonly Position[];
  readonly trialMassPositions?: { readonly l?: Position; readonly m?: Position };
  /** Forces in the fixed frame, in N. An angle is where the force points, from the fixed +x axis. */
  readonly bearingForceAX: Quantity;
  readonly bearingForceAY: Quantity;
  readonly bearingForceA: Quantity;
  readonly bearingForceAAngle: Quantity;
  readonly bearingForceBX: Quantity;
  readonly bearingForceBY: Quantity;
  readonly bearingForceB: Quantity;
  readonly bearingForceBAngle: Quantity;
  readonly totalForceX: number;
  readonly totalForceY: number;
  readonly totalForce: number;
  readonly totalForceAngle: Quantity;
  /** The moment of the pulls about the axis point in the reference plane, in N·m: a quarter turn ahead of U_z. */
  readonly coupleVectorX: number;
  readonly coupleVectorY: number;
  readonly coupleVector: number;
  readonly coupleVectorAngle: Quantity;
  /** Only with a trial mass. */
  readonly residualBearingForceAX?: Quantity;
  readonly residualBearingForceAY?: Quantity;
  readonly residualBearingForceA?: Quantity;
  readonly residualBearingForceAAngle?: Quantity;
  readonly residualBearingForceBX?: Quantity;
  readonly residualBearingForceBY?: Quantity;
  readonly residualBearingForceB?: Quantity;
  readonly residualBearingForceBAngle?: Quantity;
  readonly residualTotalForceX?: number;
  readonly residualTotalForceY?: number;
  readonly residualTotalForce?: number;
  readonly residualTotalForceAngle?: Quantity;
  readonly residualCoupleVectorX?: number;
  readonly residualCoupleVectorY?: number;
  readonly residualCoupleVector?: number;
  readonly residualCoupleVectorAngle?: Quantity;
}

/** A vector fixed to the rotor, seen in the fixed frame when the rotor has turned through φ. */
const turned = (x: number, y: number, phi: number): { x: number; y: number } => ({ x: x * Math.cos(phi) - y * Math.sin(phi), y: x * Math.sin(phi) + y * Math.cos(phi) });
function turnedForce(f: Force, phi: number): Force {
  if (typeof f.x !== 'number' || typeof f.y !== 'number') return f; // singular: nothing to turn
  const to = turned(f.x, f.y, phi);
  return { x: to.x, y: to.y, size: f.size, angle_rad: typeof f.angle_rad === 'number' ? inTurn(f.angle_rad + phi) : f.angle_rad };
}
interface Vector { readonly x: number; readonly y: number; readonly size: number; readonly angle_rad: Quantity }
/** The total pull and the moment about the reference plane, at rotor angle φ. */
function resultants(p: Params, arrows: readonly AxialArrow[], phi: number): { readonly total: Vector; readonly moment: Vector } {
  const { u, uz } = phasors(p, arrows, referenceOf(p)), w2 = p.speedRadPerS ** 2;
  const vector = (x: number, y: number, size: number, zero: boolean, reason: string): Vector => {
    const to = turned(w2 * x, w2 * y, phi);
    return { x: to.x, y: to.y, size: w2 * size, angle_rad: zero || w2 === 0 ? withheld('underdetermined', 'rad', reason) : directionOf(to.x, to.y) };
  };
  // e_z × U_z: the moment's direction is a quarter turn ahead of the couple phasor.
  return { total: vector(u.x, u.y, u.size, u.balanced, 'there is no force to point anywhere'), moment: vector(-uz.y, uz.x, uz.size, uz.balanced, NO_COUPLE) };
}

/** The closed forms at rotor angle φ, from 0 to 2π. Every angle is evaluated directly; nothing is stepped or interpolated. */
export function query(run: Run<Params, RunData>, phiRad: number): Outcome<QueryData> {
  const result = run.result;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(phiRad)) return { status: 'invalid-input', diagnostics: [note('d08.not-valid', 'Enter a number for rotor angle.', 'phiRad')] };
  if (phiRad < 0 || phiRad > TURN) return { status: 'unsupported', diagnostics: [note('d08.rotor-angle-out-of-range', 'The rotor angle must be from 0° to 360°.', 'phiRad')] };
  const phi = phiRad === TURN ? 0 : phiRad + 0, p = run.input.parametersSI, arrows = p.masses.map(massArrow), trial = trialArrows(p);
  const position = (radiusM: number, angleRad: number, zM: number): Position => ({ xM: radiusM * Math.cos(angleRad + phi), yM: radiusM * Math.sin(angleRad + phi), zM });
  const forces = (of: readonly AxialArrow[]) => {
    const { a, b } = bearingForces(of, p.bearings, p.speedRadPerS);
    return { a: turnedForce(a, phi), b: turnedForce(b, phi), ...resultants(p, of, phi) };
  };
  const shaft = forces(arrows);
  let left: Partial<QueryData> = {};
  if (trial.length) {
    const { a, b, total, moment } = forces([...arrows, ...trial]), l = p.trial?.l, m = p.trial?.m;
    left = {
      trialMassPositions: {
        ...(l ? { l: position(p.correctionRadii.lM, l.angleRad, p.planes.lM) } : {}),
        ...(m ? { m: position(p.correctionRadii.mM, m.angleRad, p.planes.mM) } : {}),
      },
      residualBearingForceAX: a.x, residualBearingForceAY: a.y, residualBearingForceA: a.size, residualBearingForceAAngle: a.angle_rad,
      residualBearingForceBX: b.x, residualBearingForceBY: b.y, residualBearingForceB: b.size, residualBearingForceBAngle: b.angle_rad,
      residualTotalForceX: total.x, residualTotalForceY: total.y, residualTotalForce: total.size, residualTotalForceAngle: total.angle_rad,
      residualCoupleVectorX: moment.x, residualCoupleVectorY: moment.y, residualCoupleVector: moment.size, residualCoupleVectorAngle: moment.angle_rad,
    };
  }
  const { a, b, total, moment } = shaft;
  const data: QueryData = {
    phiRad: phi,
    massPositions: p.masses.map((m) => position(m.radiusM, m.angleRad, m.axialM)),
    bearingForceAX: a.x, bearingForceAY: a.y, bearingForceA: a.size, bearingForceAAngle: a.angle_rad,
    bearingForceBX: b.x, bearingForceBY: b.y, bearingForceB: b.size, bearingForceBAngle: b.angle_rad,
    totalForceX: total.x, totalForceY: total.y, totalForce: total.size, totalForceAngle: total.angle_rad,
    coupleVectorX: moment.x, coupleVectorY: moment.y, coupleVector: moment.size, coupleVectorAngle: moment.angle_rad,
    ...left,
  };
  return { status: 'valid', data, diagnostics: [] };
}

export const model: Model<Params, RunData, QueryData> = { kind: 'swept', validate, solve, query };
