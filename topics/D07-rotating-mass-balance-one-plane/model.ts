// D07 science: rotating masses in one plane. The unbalance is the arrow sum of m r; from it follow the force on the bearings, the one-plane
// correction, a trial mass and the knife-edge test. SI in, SI out, angles counter-clockwise. Equations and input rules: topic SSOT section 2.
// No React, no drawing. sumArrows, correctionFor, the zero rule and the convention are what D07 2.7 offers D08 and D09 (candidate, not frozen).
// Idealised: a rigid disc with point masses in one plane. No couples, no split between two bearings, no swing on the knife edges.
import type { Diagnostic, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'D07';
export const MODEL_ID = 'd07-one-plane-balance';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'rotor-ccw-v1';
export const STANDARD_GRAVITY_M_S2 = 9.80665;
/** A sum of arrows no longer than this part of the sum of their lengths counts as zero (SSOT 2.3). */
export const ZERO_FACTOR = 1e-12;
export const MASS_COUNT_MIN = 1;
export const MASS_COUNT_MAX = 6;
/** Upper limit of a mass, a trial mass and a given balance mass. All three must also be above zero. */
export const MASS_MAX_KG = 100;
export const RADIUS_MAX_M = 2;
export const SPEED_MAX_RAD_S = 1000;
/** A release this close to the rest position, or to straight above the axis, counts as being there. It only absorbs rounding. */
const RELEASE_BAND_RAD = 1e-9;
const TURN = 2 * Math.PI;

export interface PointMass { readonly massKg: number; readonly radiusM: number; readonly angleRad: number }
export type CorrectionKind = 'add' | 'remove';
export type Correction =
  | { readonly kind: CorrectionKind; readonly given: 'radius'; readonly radiusM: number }
  | { readonly kind: CorrectionKind; readonly given: 'mass'; readonly massKg: number };
export interface Params {
  readonly masses: readonly PointMass[];
  readonly speedRadPerS: number;
  readonly correction: Correction;
  /** A mass the learner places. It does not count toward the six. */
  readonly trialMass?: PointMass;
}
/** The default case of SSOT 2.2. */
export const PRESET: Params = {
  masses: [
    { massKg: 0.2, radiusM: 0.15, angleRad: 0 },
    { massKg: 0.15, radiusM: 0.12, angleRad: Math.PI / 2 },
    { massKg: 0.1, radiusM: 0.18, angleRad: (210 * Math.PI) / 180 },
  ],
  speedRadPerS: (1200 * Math.PI) / 30,
  correction: { kind: 'add', given: 'radius', radiusM: 0.16 },
};

/** A quantity that has no value for these inputs, with the reason. It is never a zero. */
export type Withheld = Extract<Numeric, { valueSI: null }>;
const withheld = (status: Withheld['status'], unitSI: string, reason: string): Withheld => ({ valueSI: null, unitSI, status, reason });

/** One directed quantity: a weight of zero or more at an angle. */
export interface Arrow { readonly weight: number; readonly angle_rad: number }
export interface ArrowSum {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** The sum of the weights: the scale against which the size is judged. */
  readonly totalWeight: number;
  readonly balanced: boolean;
  /** From 0 up to, but not including, 2π. Null when balanced: a zero sum points nowhere. */
  readonly angle_rad: number | null;
}

/** The angle brought into 0 up to, but not including, 2π. */
function inTurn(angle: number): number {
  const rest = angle % TURN, positive = rest < 0 ? rest + TURN : rest;
  return positive === TURN ? 0 : positive + 0; // + 0 turns -0 into 0
}
/** Neumaier's sum: the rounding lost at each addition is kept and added at the end, so that arrows which cancel do cancel. */
function compensatedSum(values: readonly number[]): number {
  let sum = 0, lost = 0;
  for (const value of values) {
    const next = sum + value;
    lost += Math.abs(sum) >= Math.abs(value) ? sum - next + value : value - next + sum;
    sum = next;
  }
  return sum + lost;
}
/** The zero rule: also true when the scale itself is zero and so is the size. */
export const isZeroOnScale = (size: number, scale: number): boolean => size <= ZERO_FACTOR * scale;

/** Σ w (cos θ, sin θ) by components, for any number of arrows. The caller checks its own inputs: finite angles, weights of zero or more. */
export function sumArrows(arrows: readonly Arrow[]): ArrowSum {
  const x = compensatedSum(arrows.map((a) => a.weight * Math.cos(a.angle_rad)));
  const y = compensatedSum(arrows.map((a) => a.weight * Math.sin(a.angle_rad)));
  const size = Math.hypot(x, y), totalWeight = compensatedSum(arrows.map((a) => a.weight)), balanced = isZeroOnScale(size, totalWeight);
  return { x, y, size, totalWeight, balanced, angle_rad: balanced ? null : inTurn(Math.atan2(y, x)) };
}
const massArrow = (m: PointMass): Arrow => ({ weight: m.massKg * m.radiusM, angle_rad: m.angleRad });

export interface CorrectionData {
  /** Given a radius: the mass to add or to take away. 0 when already balanced. */
  readonly correctionMass?: number | Withheld;
  /** Given a mass: the radius it has to sit at. */
  readonly correctionRadius?: number | Withheld;
  /** Only when that radius is beyond the model's limit, so that the refusal can say how far out it would be. */
  readonly radiusNeeded?: number;
  readonly correctionAngle: number | Withheld;
}

/** The one-plane rule: m r of the correction equals the size of U, opposite U when a mass is added and along U when material is removed. */
export function correctionFor(unbalance: ArrowSum, correction: Correction): { readonly data: CorrectionData; readonly diagnostics: Diagnostic[] } {
  const { size, angle_rad } = unbalance;
  const correctionAngle = angle_rad === null ? withheld('underdetermined', 'rad', 'already balanced: nothing to correct')
    : inTurn(correction.kind === 'add' ? angle_rad + Math.PI : angle_rad);
  if (correction.given === 'radius') {
    const mass = angle_rad === null ? 0 : size / correction.radiusM;
    // A radius a hair above zero asks for more mass than a number can hold.
    const correctionMass = Number.isFinite(mass) ? mass : withheld('infeasible', 'kg', 'the balance mass would be too large to state: choose a larger balance radius');
    return { data: { correctionMass, correctionAngle }, diagnostics: [] };
  }
  if (angle_rad === null) return { data: { correctionRadius: withheld('underdetermined', 'm', 'already balanced: any mass off the axis would unbalance it'), correctionAngle }, diagnostics: [] };
  const radius = size / correction.massKg;
  if (radius <= RADIUS_MAX_M) return { data: { correctionRadius: radius, correctionAngle }, diagnostics: [] };
  const far = Number.isFinite(radius), shown = radius < 1000 ? radius.toPrecision(3) : String(Number(radius.toPrecision(3)));
  const message = `This balance mass is too light: it would have to sit ${far ? `${shown} m` : 'immeasurably far'} from the axis, beyond the ${RADIUS_MAX_M} m limit of this model. Choose a heavier balance mass.`;
  return {
    data: { correctionRadius: withheld('infeasible', 'm', message), ...(far ? { radiusNeeded: radius } : {}), correctionAngle },
    diagnostics: [note('d07.correction-out-of-reach', message, 'correction.massKg')],
  };
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Collects faults: one diagnostic for each code and sentence, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) {
      const key = `${code} ${message}`, known = found.get(key);
      if (known) known.fields.push(field); else found.set(key, note(code, message, field));
    },
    notValid(quantity: string, field: string) { this.add('d07.not-valid', `Enter a number for ${quantity}.`, field); },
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
const outOfRange = (bad: Faults, quantity: string, high: number, unit: string, field: string): void => bad.add('d07.out-of-range', `Choose a ${quantity} from 0 to ${high} ${unit}.`, field);

function readMassKg(bad: Faults, value: unknown, field: string): number {
  const m = readNumber(bad, value, 'mass', field);
  if (m !== null && m <= 0) bad.add('d07.mass-not-positive', 'A mass must be more than zero. To show material drilled out, choose Remove for the balance.', field);
  else if (m !== null && m > MASS_MAX_KG) outOfRange(bad, 'mass', MASS_MAX_KG, 'kg', field);
  return m ?? 0;
}
/** A mass on the axis is valid; a trial mass must be off it. */
function readPointMass(bad: Faults, raw: unknown, field: string, axisAllowed: boolean): PointMass {
  if (!isBag(raw)) { bad.notValid('mass', field); return { massKg: 0, radiusM: 0, angleRad: 0 }; }
  refuseUnknownKeys(bad, raw, ['massKg', 'radiusM', 'angleRad'], `${field}.`);
  const massKg = readMassKg(bad, raw.massKg, `${field}.massKg`);
  const radiusM = readNumber(bad, raw.radiusM, 'radius', `${field}.radiusM`);
  if (radiusM !== null && (radiusM < 0 || radiusM > RADIUS_MAX_M || (radiusM === 0 && !axisAllowed))) outOfRange(bad, 'radius', RADIUS_MAX_M, 'm', `${field}.radiusM`);
  const angleRad = readNumber(bad, raw.angleRad, 'angle', `${field}.angleRad`);
  if (angleRad !== null && (angleRad < 0 || angleRad >= TURN)) bad.add('d07.out-of-range', 'Give the angle from 0° up to, but not including, 360°.', `${field}.angleRad`);
  return { massKg, radiusM: radiusM ?? 0, angleRad: angleRad ?? 0 };
}
function readMasses(bad: Faults, raw: unknown): PointMass[] {
  if (!Array.isArray(raw)) { bad.notValid('masses', 'masses'); return []; }
  if (raw.length < MASS_COUNT_MIN || raw.length > MASS_COUNT_MAX) { bad.add('d07.mass-count', 'Give from one to six masses.', 'masses'); return []; }
  // Array.from visits holes too, so that a sparse list is refused and not skipped.
  return Array.from(raw as unknown[], (m, i) => readPointMass(bad, m, `masses.${i}`, true));
}
function readSpeed(bad: Faults, raw: unknown): number {
  const speed = readNumber(bad, raw, 'speed', 'speedRadPerS');
  if (speed !== null && speed < 0) bad.add('d07.speed-negative', 'Give the speed as a size. In this topic the disc turns counter-clockwise.', 'speedRadPerS');
  else if (speed !== null && speed > SPEED_MAX_RAD_S) outOfRange(bad, 'speed', SPEED_MAX_RAD_S, 'rad/s', 'speedRadPerS');
  return speed ?? 0;
}
function readCorrection(bad: Faults, raw: unknown): Correction {
  const fallback: Correction = { kind: 'add', given: 'radius', radiusM: 0 }; // never solved: a fault is recorded whenever it is returned
  if (!isBag(raw)) { bad.notValid('correction', 'correction'); return fallback; }
  refuseUnknownKeys(bad, raw, ['kind', 'given', 'radiusM', 'massKg'], 'correction.');
  const { kind, given } = raw;
  if (kind !== 'add' && kind !== 'remove') bad.notValid('correction kind', 'correction.kind');
  if (given !== 'radius' && given !== 'mass') bad.notValid('correction given', 'correction.given');
  const hasRadius = Object.hasOwn(raw, 'radiusM'), hasMass = Object.hasOwn(raw, 'massKg');
  if (hasRadius === hasMass || (given === 'radius' && !hasRadius) || (given === 'mass' && !hasMass)) {
    bad.add('d07.correction-spec', 'Give either the balance radius or the balance mass, not both.', 'correction');
    return fallback;
  }
  const side: CorrectionKind = kind === 'remove' ? 'remove' : 'add';
  if (hasRadius) {
    const radiusM = readNumber(bad, raw.radiusM, 'balance radius', 'correction.radiusM');
    if (radiusM === 0) bad.add('d07.correction-radius-zero', 'A balance mass on the axis adds no unbalance, so it cannot balance anything. Choose a radius greater than zero.', 'correction.radiusM');
    else if (radiusM !== null && (radiusM < 0 || radiusM > RADIUS_MAX_M)) outOfRange(bad, 'balance radius', RADIUS_MAX_M, 'm', 'correction.radiusM');
    return { kind: side, given: 'radius', radiusM: radiusM ?? 0 };
  }
  const massKg = readNumber(bad, raw.massKg, 'balance mass', 'correction.massKg');
  if (massKg === 0) bad.add('d07.correction-mass-zero', 'A balance mass of zero balances nothing. Choose a mass greater than zero.', 'correction.massKg');
  else if (massKg !== null && (massKg < 0 || massKg > MASS_MAX_KG)) outOfRange(bad, 'balance mass', MASS_MAX_KG, 'kg', 'correction.massKg');
  return { kind: side, given: 'mass', massKg: massKg ?? 0 };
}

export type Validation = { ok: true; value: Params } | { ok: false; diagnostics: Diagnostic[] };

/** Strict: nothing is filled in, clamped or ignored. The value returned is a fresh copy. */
export function validate(rawSI: unknown): Validation {
  const bad = faults();
  if (!isBag(rawSI)) { bad.notValid('the case', 'parametersSI'); return { ok: false, diagnostics: bad.list() }; }
  refuseUnknownKeys(bad, rawSI, ['masses', 'speedRadPerS', 'correction', 'trialMass'], '');
  const masses = readMasses(bad, rawSI.masses), speedRadPerS = readSpeed(bad, rawSI.speedRadPerS), correction = readCorrection(bad, rawSI.correction);
  const trialMass = Object.hasOwn(rawSI, 'trialMass') ? readPointMass(bad, rawSI.trialMass, 'trialMass', false) : undefined;
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: { masses, speedRadPerS, correction, ...(trialMass ? { trialMass } : {}) } };
}

export function snapshotOf(parametersSI: Params): Snapshot<Params> {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: {} };
}

export interface RunData extends CorrectionData {
  /** m r of each mass, in the order listed, and its two parts. */
  readonly massRadius: readonly number[];
  readonly massRadiusX: readonly number[];
  readonly massRadiusY: readonly number[];
  readonly sumMassRadius: number;
  readonly unbalanceX: number;
  readonly unbalanceY: number;
  readonly unbalance: number;
  readonly balanced: boolean;
  readonly unbalanceAngle: number | Withheld;
  /** Force of the disc on its two bearings together. The steady weight of the rotor is not part of it. */
  readonly rotatingForce: number;
  readonly correctionMassRadius: number;
  /** The seven residual quantities are there only with a trial mass. */
  readonly residual?: number;
  readonly residualX?: number;
  readonly residualY?: number;
  /** The angle of U′ on the disc: the heavy side with the trial mass fitted. */
  readonly residualAngle?: number | Withheld;
  readonly residualClosed?: boolean;
  readonly residualShare?: number | Withheld;
  readonly residualForce?: number;
  /** With a trial mass, this and the rest angle are those of the disc with that mass fitted. */
  readonly greatestWeightMoment: number;
  readonly restRotorAngle: number | Withheld;
}

/** The unbalance of the disc as it stands: with the trial mass, when there is one. */
const fitted = (p: Params): ArrowSum => sumArrows((p.trialMass ? [...p.masses, p.trialMass] : p.masses).map(massArrow));
/** The rotor angle at which the heavy side, at angle θ on the disc, points straight down. */
const restAngle = (angle_rad: number): number => inTurn(-Math.PI / 2 - angle_rad);

function solveCase(p: Params): Outcome<RunData> {
  const arrows = p.masses.map(massArrow), u = sumArrows(arrows), stands = fitted(p), w2 = p.speedRadPerS ** 2;
  const correction = correctionFor(u, p.correction);
  const trial = p.trialMass && {
    residual: stands.size, residualX: stands.x, residualY: stands.y, residualClosed: stands.balanced,
    residualAngle: stands.angle_rad ?? withheld('underdetermined', 'rad', 'balanced: there is no unbalance left to point anywhere'),
    residualShare: u.balanced ? withheld('underdetermined', '1', 'the masses alone are already balanced, so there is no shake to compare with') : stands.size / u.size,
    residualForce: w2 * stands.size,
  };
  const data: RunData = {
    massRadius: arrows.map((a) => a.weight),
    massRadiusX: arrows.map((a) => a.weight * Math.cos(a.angle_rad)),
    massRadiusY: arrows.map((a) => a.weight * Math.sin(a.angle_rad)),
    sumMassRadius: u.totalWeight,
    unbalanceX: u.x, unbalanceY: u.y, unbalance: u.size, balanced: u.balanced,
    unbalanceAngle: u.angle_rad ?? withheld('underdetermined', 'rad', 'there is no unbalance to point anywhere'),
    rotatingForce: w2 * u.size,
    correctionMassRadius: u.size,
    ...correction.data,
    ...trial,
    greatestWeightMoment: STANDARD_GRAVITY_M_S2 * stands.size,
    restRotorAngle: stands.angle_rad === null ? withheld('underdetermined', 'rad', 'balanced: the disc stays where it is put') : restAngle(stands.angle_rad),
  };
  return { status: 'valid', data, diagnostics: correction.diagnostics };
}

export function solve(input: Snapshot<Params>): Outcome<RunData> {
  const { topicId, modelId, modelVersion, schemaVersion, conventionId, solverConfig } = input;
  const expected = snapshotOf(input.parametersSI);
  const same = topicId === expected.topicId && modelId === expected.modelId && modelVersion === expected.modelVersion && schemaVersion === expected.schemaVersion && conventionId === expected.conventionId;
  if (!same || !isBag(solverConfig) || Object.keys(solverConfig).length) {
    return { status: 'unsupported', diagnostics: [note('d07.unsupported-snapshot', 'This saved case was made for a model, version or setting that this page does not have.', same ? 'solverConfig' : 'modelId')] };
  }
  const checked = validate(input.parametersSI);
  return checked.ok ? solveCase(checked.value) : { status: 'invalid-input', diagnostics: checked.diagnostics };
}

// ---- The force and speed relation on its own (SSOT 2.4 (2); 2.5 from revision 0.6). The written problems ask it backwards: the unbalance
// from a known force, and the speed at which a force is reached. Like sumArrows they take SI values that the caller has checked.

/** F = ω² |U|: the force on the two bearings together at a speed. */
export const forceAtSpeed = (unbalanceKgM: number, speedRadPerS: number): number => speedRadPerS ** 2 * unbalanceKgM;
/** |U| = F / ω², for a force known at a speed. At rest the force says nothing about U. */
export function unbalanceFromForce(forceN: number, speedRadPerS: number): number | Withheld {
  const u = forceN / speedRadPerS ** 2;
  return speedRadPerS > 0 && forceN >= 0 && Number.isFinite(u) ? u : withheld('underdetermined', 'kg m', 'a force at rest does not show how large the unbalance is');
}
/** ω = √(F / |U|): the speed at which the force reaches F. A balanced disc reaches no force at any speed. */
export function speedForForce(unbalanceKgM: number, forceN: number): number | Withheld {
  const w = Math.sqrt(forceN / unbalanceKgM);
  return unbalanceKgM > 0 && forceN >= 0 && Number.isFinite(w) ? w : withheld('underdetermined', 'rad/s', 'a balanced disc puts no turning force on its bearings at any speed');
}

export interface Position { readonly xM: number; readonly yM: number }
/** 'either-way': the heavy side is straight above the axis, an unstable balance. */
export type ReleaseSense = 'clockwise' | 'counter-clockwise' | 'stays' | 'either-way';
export interface QueryData {
  /** 2π is returned as 0. */
  readonly phiRad: number;
  readonly massPositions: readonly Position[];
  readonly trialMassPosition?: Position;
  readonly forceOnBearingsX: number;
  readonly forceOnBearingsY: number;
  readonly forceOnBearings: number;
  /** Where the force points, in the fixed frame. */
  readonly forceOnBearingsAngle: number | Withheld;
  readonly residualForceOnBearingsX?: number;
  readonly residualForceOnBearingsY?: number;
  readonly residualForceOnBearings?: number;
  /** Where the force left with the trial mass points, in the fixed frame. */
  readonly residualForceOnBearingsAngle?: number | Withheld;
  /** Turning moment of gravity about the axis, counter-clockwise positive, with the trial mass when there is one. */
  readonly weightMoment: number;
  /** What the disc does if let go on level knife edges at this angle. */
  readonly senseAtRelease: ReleaseSense;
  /** Signed turn to the rest position, counter-clockwise positive. The time it takes is not modelled. */
  readonly turnToRest: number | Withheld;
}

/** A vector fixed to the disc, seen in the fixed frame when the disc has turned through φ. */
const turned = (x: number, y: number, phi: number): { x: number; y: number } => ({ x: x * Math.cos(phi) - y * Math.sin(phi), y: x * Math.sin(phi) + y * Math.cos(phi) });
const noForce = (): Withheld => withheld('underdetermined', 'rad', 'there is no force to point anywhere');
const position = (m: PointMass, phi: number): Position => ({ xM: m.radiusM * Math.cos(m.angleRad + phi), yM: m.radiusM * Math.sin(m.angleRad + phi) });

function release(stands: ArrowSum, phi: number): Pick<QueryData, 'senseAtRelease' | 'turnToRest'> {
  if (stands.angle_rad === null) return { senseAtRelease: 'stays', turnToRest: 0 };
  const forward = inTurn(restAngle(stands.angle_rad) - phi), turn = forward > Math.PI ? forward - TURN : forward; // the short way, at most half a turn
  if (Math.abs(turn) <= RELEASE_BAND_RAD) return { senseAtRelease: 'stays', turnToRest: 0 };
  if (Math.PI - Math.abs(turn) <= RELEASE_BAND_RAD) return { senseAtRelease: 'either-way', turnToRest: withheld('underdetermined', 'rad', 'the heavy side is straight above the axis, so the disc could fall either way') };
  return { senseAtRelease: turn < 0 ? 'clockwise' : 'counter-clockwise', turnToRest: turn };
}

/** The closed forms at rotor angle φ, from 0 to 2π. Every angle is evaluated directly; nothing is stepped or interpolated. */
export function query(run: Run<Params, RunData>, phiRad: number): Outcome<QueryData> {
  const result = run.result;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(phiRad)) return { status: 'invalid-input', diagnostics: [note('d07.not-valid', 'Enter a number for rotor angle.', 'phiRad')] };
  if (phiRad < 0 || phiRad > TURN) return { status: 'unsupported', diagnostics: [note('d07.rotor-angle-out-of-range', 'The rotor angle must be from 0° to 360°.', 'phiRad')] };
  const phi = phiRad === TURN ? 0 : phiRad + 0, p = run.input.parametersSI, u = result.data, stands = fitted(p), w2 = p.speedRadPerS ** 2;
  const force = turned(w2 * u.unbalanceX, w2 * u.unbalanceY, phi), left = turned(w2 * stands.x, w2 * stands.y, phi);
  const data: QueryData = {
    phiRad: phi,
    massPositions: p.masses.map((m) => position(m, phi)),
    ...(p.trialMass ? { trialMassPosition: position(p.trialMass, phi) } : {}),
    forceOnBearingsX: force.x, forceOnBearingsY: force.y, forceOnBearings: u.rotatingForce,
    forceOnBearingsAngle: u.balanced || w2 === 0 ? noForce() : inTurn(Math.atan2(force.y, force.x)),
    ...(p.trialMass ? { residualForceOnBearingsX: left.x, residualForceOnBearingsY: left.y, residualForceOnBearings: w2 * stands.size, residualForceOnBearingsAngle: stands.balanced || w2 === 0 ? noForce() : inTurn(Math.atan2(left.y, left.x)) } : {}),
    weightMoment: -STANDARD_GRAVITY_M_S2 * turned(stands.x, stands.y, phi).x,
    ...release(stands, phi),
  };
  return { status: 'valid', data, diagnostics: [] };
}

export const model: Model<Params, RunData, QueryData> = { kind: 'swept', validate, solve, query };
