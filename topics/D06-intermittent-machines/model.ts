// D06 science: the energy of one operation of a press or a riveter, the motor that supplies it, the load schedule on the flywheel shaft and
// the checks a motor can fail. SI in, SI out; on the flywheel shaft the motor's torque is positive and the operation's torque resists.
// Equations, states and input rules: topic SSOT section 2. The stored energy of the built curve is D02's; the flywheel's speeds, stall angle
// and times are D03's. No React, no drawing.
import type { Diagnostic, Failure, Numeric, Outcome } from '../../src/shared/scientific-run';
import { d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Params, PolylineCurve } from '../D02-turning-moment-energy/model';
import { d03Query, d03Run, INERTIA_MAX_KGM2, INERTIA_MIN_KGM2, speedAfter } from '../D03-flywheel-sizing-speed/model';
import type { D03Query, D03Run, SpeedStatement } from '../D03-flywheel-sizing-speed/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd06-intermittent-machine';
export const MODEL_VERSION = '0.1.0';
export const D06_LIMITS = {
  holeDiameterM: [0.001, 0.1], plateThicknessM: [0.0005, 0.05], shearStrengthPa: [1e7, 2e9], strokeM: [0.01, 0.5],
  energyPerOperationJ: [1, 1e7], cycleTimeS: [0.1, 3600], flywheelTurnsPerCycle: [1, 50], powerW: [1, 1e6],
} as const;
/** A motor within this share of the energy of one operation per cycle is just enough. */
export const SPARE_REL_TOL = 1e-9;

export type PunchOperation = { readonly kind: 'punch'; readonly holeDiameterM: number; readonly plateThicknessM: number; readonly shearStrengthPa: number; readonly strokeM: number };
export type Operation =
  | PunchOperation
  | { readonly kind: 'energy'; readonly energyPerOperationJ: number; readonly share: number }
  | { readonly kind: 'timed'; readonly energyPerOperationJ: number; readonly operationTimeS: number };
export type Motor = { readonly kind: 'balanced' } | { readonly kind: 'steady-torque'; readonly powerW: number } | { readonly kind: 'steady-power'; readonly powerW: number };
export type D06Speed = { readonly kind: 'from-rate' } | { readonly kind: 'before-operation'; readonly speedRadS: number };
export interface D06Params {
  readonly operation: Operation;
  /** Angle schedule only; `rectangle` when left out. */
  readonly pulseShape?: 'rectangle' | 'triangle';
  /** Needed, except for a timed operation run as fast as a steady-power motor allows. */
  readonly cycleTimeS?: number;
  /** Angle schedule only. */
  readonly flywheelTurnsPerCycle?: number;
  /** `balanced` when left out. */
  readonly motor?: Motor;
  /** Without it the run is the bookkeeping only, with no speeds. */
  readonly inertiaKgM2?: number;
  /** `from-rate` when left out on the angle schedule. */
  readonly speed?: D06Speed;
}
/** The plan's preset press. */
export const D06_PRESET: D06Params = {
  operation: { kind: 'punch', holeDiameterM: 0.02, plateThicknessM: 0.012, shearStrengthPa: 3e8, strokeM: 0.1 },
  pulseShape: 'rectangle', cycleTimeS: 2, flywheelTurnsPerCycle: 9, motor: { kind: 'balanced' }, inertiaKgM2: 16, speed: { kind: 'from-rate' },
};

export interface D06Run {
  readonly params: D06Params;
  readonly schedule: 'angle' | 'time';
  readonly largestForceN: Numeric;
  readonly energyPerOperationJ: number;
  readonly dutyFraction: number;
  readonly cycleTimeS: Numeric;
  readonly operationsPerMinute: Numeric;
  readonly operationTimeS: Numeric;
  readonly motorPowerW: number;
  readonly motorEnergyDuringOperationJ: number;
  readonly flywheelEnergyJ: number;
  /** The motor's energy in one asked cycle less the operation's; negative where the motor is too small. */
  readonly netEnergyPerCycleJ: number;
  readonly rechargeTimeS: Numeric;
  readonly idleTimeS: Numeric;
  readonly fastestSteadyRatePerS: Numeric;
  readonly motorTorqueNm: Numeric;
  /** The height of the pulse: the flat torque, or the peak of the triangle. */
  readonly pulseTorqueNm: Numeric;
  readonly cycleAngleRad: Numeric;
  readonly operationAngleRad: Numeric;
  /** The angle at which a motor with power to spare has given the operation's energy and idles. */
  readonly motorStopsAtAngleRad: Numeric;
  /** The motor's torque and the pulse as D02 takes them; null on the time schedule. */
  readonly torqueCurve: D02Params | null;
  /** D03's run on the angle schedule; null without a flywheel or on the time schedule. */
  readonly flywheel: D03Run | null;
  readonly speedBeforeRadS: Numeric;
  readonly speedAfterRadS: Numeric;
  readonly energyHeldJ: Numeric;
  readonly smallestInertiaKgM2: Numeric;
  readonly stallAngleRad: Numeric;
  readonly stallTimeS: Numeric;
}

export const SENTENCES = {
  motorTooSmall: 'The motor gives less energy per cycle than one hole takes. The flywheel slows down at every hole.',
  stallPunch: 'The flywheel stops before the hole is through.',
  stallTimed: 'The flywheel stops before the operation is finished.',
  share: 'The operation must take part of the cycle, not none of it and not all of it.',
  plateAgainstHole: 'This model punches a hole at least as wide as the plate is thick. Use a thinner plate or a larger hole.',
  plateAgainstStroke: 'The plate is thicker than the ram\'s stroke, so the punch cannot go through it.',
  mixedMotor: 'This model pairs a steady-torque motor with a press stroke, and a steady-power motor with a timed operation.',
  mixedSpeed: 'A timed operation has no flywheel turns: give the speed before the operation.',
  outrunsPulse: 'With a triangular pulse, a motor this strong is not covered by this model.',
  notFinite: 'This value is not a number the model can use.',
  noFlywheel: 'Give the flywheel to see its speeds.',
  noAngle: 'A timed operation has no flywheel angle.',
  noForce: 'This operation is given by its energy, not by a punch.',
  noRecharge: 'Not defined: the machine stops before the flywheel is refilled.',
  noStall: 'The flywheel does not stop.',
} as const;

const valid = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
const failed = (status: Failure, unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status, reason });
const none = (unitSI: string, reason: string) => failed('unsupported', unitSI, reason);
const event = (unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status: 'event-limited' as Failure, reason });
const note = (code: string, message: string, fields: string[] = []): Diagnostic => ({ code, message, fields });
const numberOf = (n: Numeric): number => (n as { valueSI: number }).valueSI;

// ---------------------------------------------------------------------------------------------------------------------------------- Input rules
type Raw = Readonly<Record<string, unknown>>;
const isRecord = (v: unknown): v is Raw => v !== null && typeof v === 'object' && !Array.isArray(v);
const unknownKind = (field: string) => note('D06.kind-unknown', 'Choose a kind the model knows.', [field]);

function number(found: Diagnostic[], value: unknown, field: string): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  found.push(note('D06.not-finite', SENTENCES.notFinite, [field]));
  return null;
}
function ranged(found: Diagnostic[], value: unknown, field: string, name: string, [low, high]: readonly [number, number]): number | null {
  const v = number(found, value, field);
  if (v !== null && (v < low || v > high)) found.push(note(`D06.${name}-out-of-range`, `This value is outside the range the model accepts: ${low} to ${high} in SI units.`, [field]));
  return v;
}
function onlyKeys(found: Diagnostic[], raw: Raw, allowed: readonly string[], at: string): void {
  for (const key of Object.keys(raw)) if (!allowed.includes(key)) found.push(note('D06.unknown-field', 'This input is not one the model takes.', [at + key]));
}

function checkOperation(found: Diagnostic[], raw: unknown, at: string): void {
  if (!isRecord(raw) || (raw.kind !== 'punch' && raw.kind !== 'energy' && raw.kind !== 'timed')) { found.push(unknownKind(`${at}kind`)); return; }
  if (raw.kind === 'punch') {
    onlyKeys(found, raw, ['kind', 'holeDiameterM', 'plateThicknessM', 'shearStrengthPa', 'strokeM'], at);
    const d = ranged(found, raw.holeDiameterM, `${at}holeDiameterM`, 'hole-diameter', D06_LIMITS.holeDiameterM);
    const t = ranged(found, raw.plateThicknessM, `${at}plateThicknessM`, 'plate-thickness', D06_LIMITS.plateThicknessM);
    ranged(found, raw.shearStrengthPa, `${at}shearStrengthPa`, 'shear-strength', D06_LIMITS.shearStrengthPa);
    const s = ranged(found, raw.strokeM, `${at}strokeM`, 'stroke', D06_LIMITS.strokeM);
    if (t !== null && d !== null && t > d) found.push(note('D06.plate-too-thick', SENTENCES.plateAgainstHole, [`${at}plateThicknessM`]));
    else if (t !== null && s !== null && t > s) found.push(note('D06.plate-too-thick', SENTENCES.plateAgainstStroke, [`${at}plateThicknessM`]));
    return;
  }
  onlyKeys(found, raw, raw.kind === 'energy' ? ['kind', 'energyPerOperationJ', 'share'] : ['kind', 'energyPerOperationJ', 'operationTimeS'], at);
  ranged(found, raw.energyPerOperationJ, `${at}energyPerOperationJ`, 'energy', D06_LIMITS.energyPerOperationJ);
  if (raw.kind === 'energy') {
    const share = number(found, raw.share, `${at}share`);
    if (share !== null && !(share > 0 && share < 1)) found.push(note('D06.duty-fraction-out-of-range', SENTENCES.share, [`${at}share`]));
  } else {
    const time = number(found, raw.operationTimeS, `${at}operationTimeS`);
    if (time !== null && !(time > 0)) found.push(note('D06.operation-time-out-of-range', 'This value is outside the range the model accepts: a time above zero.', [`${at}operationTimeS`]));
  }
}

function checkParams(raw: unknown): Diagnostic[] {
  if (!isRecord(raw)) return [note('D06.not-finite', SENTENCES.notFinite, ['parameters'])];
  const found: Diagnostic[] = [];
  onlyKeys(found, raw, ['operation', 'pulseShape', 'cycleTimeS', 'flywheelTurnsPerCycle', 'motor', 'inertiaKgM2', 'speed'], '');
  checkOperation(found, raw.operation, 'operation.');
  const timed = isRecord(raw.operation) && raw.operation.kind === 'timed';
  if (raw.pulseShape !== undefined && raw.pulseShape !== 'rectangle' && raw.pulseShape !== 'triangle') found.push(unknownKind('pulseShape'));
  const motor = raw.motor;
  let power = false;
  if (motor !== undefined) {
    if (!isRecord(motor) || (motor.kind !== 'balanced' && motor.kind !== 'steady-torque' && motor.kind !== 'steady-power')) found.push(unknownKind('motor.kind'));
    else {
      power = motor.kind === 'steady-power';
      onlyKeys(found, motor, motor.kind === 'balanced' ? ['kind'] : ['kind', 'powerW'], 'motor.');
      if (motor.kind !== 'balanced') ranged(found, motor.powerW, 'motor.powerW', 'motor-power', D06_LIMITS.powerW);
    }
  }
  if (raw.cycleTimeS !== undefined || !(timed && power)) ranged(found, raw.cycleTimeS, 'cycleTimeS', 'cycle-time', D06_LIMITS.cycleTimeS);
  if (raw.flywheelTurnsPerCycle !== undefined || !timed) ranged(found, raw.flywheelTurnsPerCycle, 'flywheelTurnsPerCycle', 'turns', D06_LIMITS.flywheelTurnsPerCycle);
  if (raw.inertiaKgM2 !== undefined) ranged(found, raw.inertiaKgM2, 'inertiaKgM2', 'inertia', [INERTIA_MIN_KGM2, INERTIA_MAX_KGM2]);
  const speed = raw.speed;
  if (speed !== undefined) {
    if (!isRecord(speed) || (speed.kind !== 'from-rate' && speed.kind !== 'before-operation')) found.push(unknownKind('speed.kind'));
    else {
      onlyKeys(found, speed, speed.kind === 'from-rate' ? ['kind'] : ['kind', 'speedRadS'], 'speed.');
      if (speed.kind === 'before-operation') number(found, speed.speedRadS, 'speed.speedRadS');
    }
  }
  return found;
}

const punchForce = (op: PunchOperation) => op.shearStrengthPa * Math.PI * op.holeDiameterM * op.plateThicknessM;
/** The sheared area of a punch, its largest force and the energy of one hole, the force falling in a straight line through the plate. */
export function d06Punch(operation: PunchOperation): Outcome<{ shearedAreaM2: number; largestForceN: number; energyPerOperationJ: number }> {
  const faults: Diagnostic[] = [];
  checkOperation(faults, operation, '');
  if (!faults.length && operation.kind !== 'punch') faults.push(unknownKind('kind'));
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  const largestForceN = punchForce(operation);
  const shearedAreaM2 = Math.PI * operation.holeDiameterM * operation.plateThicknessM;
  return { status: 'valid', data: { shearedAreaM2, largestForceN, energyPerOperationJ: (largestForceN * operation.plateThicknessM) / 2 }, diagnostics: [] };
}

// ------------------------------------------------------------------------------------------------------------------------------------------ Run
const straight = (cycleSpanRad: number, vertices: [number, number][]): PolylineCurve => ({ kind: 'polyline', cycleSpanRad, vertices });

/** The pulse on the flywheel shaft. */
function pulse(shape: 'rectangle' | 'triangle', span: number, angle: number, height: number): PolylineCurve {
  return shape === 'rectangle'
    ? straight(span, [[0, 0], [0, height], [angle, height], [angle, 0], [span, 0]])
    : straight(span, [[0, 0], [angle / 2, height], [angle, 0], [span, 0]]);
}

/** `followed`: the motor gives the whole operation while it lasts, so the flywheel has nothing to give and nothing to get back. */
const idleNote = (rechargeS: number, punch: boolean, followed: boolean): Diagnostic => {
  const next = punch ? 'hole' : 'operation';
  return note('D06.motor-idles', followed
    ? `The motor has power to spare. The flywheel gives nothing, and the motor idles until the next ${next}.`
    : `The motor has power to spare. It refills the flywheel in ${rechargeS.toFixed(2)} s and then idles until the next ${next}.`);
};

/** The bookkeeping of one operation and, with a flywheel, its speeds. */
export function d06Run(params: D06Params): Outcome<D06Run> {
  const faults = checkParams(params);
  if (faults.length) return { status: 'invalid-input', diagnostics: faults };
  const op = params.operation, motor = params.motor ?? { kind: 'balanced' };
  const timed = op.kind === 'timed';
  const energy = op.kind === 'punch' ? (punchForce(op) * op.plateThicknessM) / 2 : op.energyPerOperationJ;
  const askedCycle = params.cycleTimeS ?? energy / (motor as { powerW: number }).powerW;
  const share = op.kind === 'punch' ? op.plateThicknessM / (2 * op.strokeM) : op.kind === 'energy' ? op.share : op.operationTimeS / askedCycle;
  if (!(share < 1)) return { status: 'invalid-input', diagnostics: [note('D06.duty-fraction-out-of-range', SENTENCES.share, ['operation.operationTimeS', 'cycleTimeS'])] };

  if (timed ? motor.kind === 'steady-torque' : motor.kind === 'steady-power') return { status: 'unsupported', diagnostics: [note('D06.mixed-schedule', SENTENCES.mixedMotor, ['motor.kind'])] };
  // A timed operation turns the flywheel at a stated speed only: the speed from the rate, or none beside a flywheel, is the angle schedule's.
  if (timed && (params.speed?.kind === 'from-rate' || (params.speed === undefined && params.inertiaKgM2 !== undefined))) return { status: 'unsupported', diagnostics: [note('D06.mixed-schedule', SENTENCES.mixedSpeed, ['speed.kind'])] };

  const power = motor.kind === 'balanced' ? energy / askedCycle : motor.powerW;
  const net = motor.kind === 'balanced' ? 0 : power * askedCycle - energy;
  const spare = net > SPARE_REL_TOL * energy;
  const rate = timed ? Math.min(power / energy, 1 / op.operationTimeS) : power / energy;
  const force = op.kind === 'punch' ? valid(punchForce(op), 'N') : none('N', SENTENCES.noForce);
  const base = {
    params, schedule: timed ? ('time' as const) : ('angle' as const), largestForceN: force, energyPerOperationJ: energy, dutyFraction: share,
    motorPowerW: power, netEnergyPerCycleJ: net, fastestSteadyRatePerS: valid(rate, '1/s'),
  };
  if (net < -SPARE_REL_TOL * energy) {
    return { status: 'infeasible', data: { ...base, cycleTimeS: valid(askedCycle, 's') }, diagnostics: [note('D06.motor-too-small', SENTENCES.motorTooSmall, ['motor.powerW'])] };
  }
  return timed ? timeSchedule(base, op, askedCycle, spare) : angleSchedule(base, askedCycle, spare);
}

type Base = Pick<D06Run, 'params' | 'schedule' | 'largestForceN' | 'energyPerOperationJ' | 'dutyFraction' | 'motorPowerW' | 'netEnergyPerCycleJ' | 'fastestSteadyRatePerS'>;

function angleSchedule(base: Base, cycle: number, spare: boolean): Outcome<D06Run> {
  const { params, energyPerOperationJ: energy, dutyFraction: share, motorPowerW: power } = base;
  const shape = params.pulseShape ?? 'rectangle';
  const span = 2 * Math.PI * params.flywheelTurnsPerCycle!, angle = share * span;
  const flat = energy / angle, height = shape === 'rectangle' ? flat : 2 * flat;
  const load = pulse(shape, span, angle, height);
  let torque = spare ? (power * cycle) / span : energy / span;
  let stop = span, motorCurve: PolylineCurve;
  if (spare && torque >= flat) {
    // The motor can give the whole operation while it lasts: it follows the load and the flywheel keeps its speed.
    if (torque < height) return { status: 'unsupported', diagnostics: [note('D06.motor-outruns-pulse', SENTENCES.outrunsPulse, ['motor.powerW', 'pulseShape'])] };
    torque = height;
    stop = angle;
    motorCurve = load;
  } else if (spare) {
    stop = energy / torque;
    motorCurve = straight(span, [[0, torque], [stop, torque], [stop, 0], [span, 0], [span, torque]]);
  } else motorCurve = straight(span, [[0, torque], [span, torque]]);

  const torqueCurve: D02Params = { curve: motorCurve, load: { kind: 'curve', curve: load } };
  const energyOutcome = d02Run(torqueCurve);
  if (energyOutcome.status === 'invalid-input') return { status: 'invalid-input', diagnostics: energyOutcome.diagnostics };
  const stored = energyOutcome.data as D02CurveRun;
  const swing = numberOf(stored.fluctuationOfEnergyJ);
  const duringOperation = Math.min(motorCurve === load ? energy : torque * angle, energy);
  const noFlywheel = (unit: string) => none(unit, SENTENCES.noFlywheel);
  // Without a flywheel the times are those of the asked rate.
  const offShare = stop / span;
  const bookkeeping: D06Run = {
    ...base, cycleTimeS: valid(cycle, 's'), operationsPerMinute: valid(60 / cycle, '1/min'), operationTimeS: valid(share * cycle, 's'),
    motorEnergyDuringOperationJ: duringOperation, flywheelEnergyJ: swing,
    rechargeTimeS: valid((offShare - share) * cycle, 's'), idleTimeS: valid((1 - offShare) * cycle, 's'),
    motorTorqueNm: valid(torque, 'N m'), pulseTorqueNm: valid(height, 'N m'), cycleAngleRad: valid(span, 'rad'), operationAngleRad: valid(angle, 'rad'),
    motorStopsAtAngleRad: spare ? valid(stop, 'rad') : none('rad', 'The motor works through the whole cycle.'),
    torqueCurve, flywheel: null, speedBeforeRadS: noFlywheel('rad/s'), speedAfterRadS: noFlywheel('rad/s'), energyHeldJ: noFlywheel('J'),
    smallestInertiaKgM2: noFlywheel('kg m2'), stallAngleRad: noFlywheel('rad'), stallTimeS: noFlywheel('s'),
  };
  const done = (data: D06Run): Outcome<D06Run> => ({ status: 'valid', data, diagnostics: spare ? [idleNote(numberOf(data.rechargeTimeS), params.operation.kind === 'punch', motorCurve === load)] : [] });
  if (params.inertiaKgM2 === undefined) return done(bookkeeping);

  const asked = params.speed ?? { kind: 'from-rate' };
  const speed: SpeedStatement = asked.kind === 'from-rate' ? { kind: 'midpoint', speedRadS: span / cycle } : { kind: 'at-angle', angleRad: 0, speedRadS: asked.speedRadS };
  const turned = d03Run({ energy: torqueCurve, inertiaKgM2: params.inertiaKgM2, speed });
  if (turned.status !== 'valid' && turned.status !== 'event-limited') {
    return { status: turned.status, data: { ...bookkeeping, smallestInertiaKgM2: turned.data?.smallestInertiaKgM2 === undefined ? noFlywheel('kg m2') : valid(turned.data.smallestInertiaKgM2, 'kg m2') }, diagnostics: turned.diagnostics };
  }
  const flywheel = turned.data as D03Run;
  const at = (theta: number) => d03Query(flywheel, theta).data as D03Query;
  const smallest = valid(flywheel.smallestInertiaKgM2, 'kg m2');
  const held = speed.kind === 'at-angle' ? valid((params.inertiaKgM2 * speed.speedRadS ** 2) / 2, 'J') : valid(numberOf(at(0).flywheelEnergyJ), 'J');
  if (turned.status === 'event-limited') {
    const stall = flywheel.stallAngleRad!, reason = SENTENCES.stallPunch, gone = (unit: string) => event(unit, reason);
    const opEnd = at(angle);
    const data: D06Run = {
      ...bookkeeping, flywheel, cycleTimeS: gone('s'), operationsPerMinute: gone('1/min'), rechargeTimeS: event('s', SENTENCES.noRecharge), idleTimeS: event('s', SENTENCES.noRecharge),
      operationTimeS: opEnd.timeFromRefS, speedBeforeRadS: at(0).speedRadS, speedAfterRadS: opEnd.speedRadS, energyHeldJ: held,
      smallestInertiaKgM2: smallest, stallAngleRad: valid(stall, 'rad'), stallTimeS: at(stall).timeFromRefS,
    };
    return { status: 'event-limited', data, diagnostics: [note('D06.stall', reason, ['inertiaKgM2']), ...turned.diagnostics] };
  }
  const total = numberOf(flywheel.cycleTimeS), afterOperation = at(angle), offTime = stop === angle ? numberOf(afterOperation.timeFromRefS) : numberOf(at(stop).timeFromRefS);
  return done({
    ...bookkeeping, flywheel, cycleTimeS: valid(total, 's'), operationsPerMinute: valid(60 / total, '1/min'), operationTimeS: afterOperation.timeFromRefS,
    rechargeTimeS: valid(offTime - numberOf(afterOperation.timeFromRefS), 's'), idleTimeS: valid(total - offTime, 's'),
    speedBeforeRadS: at(0).speedRadS, speedAfterRadS: afterOperation.speedRadS, energyHeldJ: held,
    smallestInertiaKgM2: smallest, stallAngleRad: none('rad', SENTENCES.noStall), stallTimeS: none('s', SENTENCES.noStall),
  });
}

function timeSchedule(base: Base, op: Extract<Operation, { kind: 'timed' }>, cycle: number, spare: boolean): Outcome<D06Run> {
  const { params, energyPerOperationJ: energy, motorPowerW: power } = base;
  const share = Math.max(0, energy - power * op.operationTimeS), recharge = share / power;
  const noAngle = (unit: string) => none(unit, SENTENCES.noAngle), noFlywheel = (unit: string) => none(unit, SENTENCES.noFlywheel);
  const bookkeeping: D06Run = {
    ...base, cycleTimeS: valid(cycle, 's'), operationsPerMinute: valid(60 / cycle, '1/min'), operationTimeS: valid(op.operationTimeS, 's'),
    motorEnergyDuringOperationJ: Math.min(power * op.operationTimeS, energy), flywheelEnergyJ: share,
    rechargeTimeS: valid(recharge, 's'), idleTimeS: valid(Math.max(0, cycle - op.operationTimeS - recharge), 's'),
    motorTorqueNm: noAngle('N m'), pulseTorqueNm: noAngle('N m'), cycleAngleRad: noAngle('rad'), operationAngleRad: noAngle('rad'), motorStopsAtAngleRad: noAngle('rad'),
    torqueCurve: null, flywheel: null, speedBeforeRadS: noFlywheel('rad/s'), speedAfterRadS: noFlywheel('rad/s'), energyHeldJ: noFlywheel('J'),
    smallestInertiaKgM2: noFlywheel('kg m2'), stallAngleRad: noAngle('rad'), stallTimeS: noFlywheel('s'),
  };
  const diagnostics = spare ? [idleNote(recharge, false, share === 0)] : [];
  if (params.inertiaKgM2 === undefined) return { status: 'valid', data: bookkeeping, diagnostics };

  const speed = (params.speed as { speedRadS: number }).speedRadS, inertia = params.inertiaKgM2;
  const after = speedAfter(speed, share, inertia);
  if (after.status === 'invalid-input') return { status: 'invalid-input', diagnostics: [note(after.code!, after.reason, ['speed.speedRadS'])] };
  const held = (inertia * speed * speed) / 2;
  const turning = {
    ...bookkeeping, speedBeforeRadS: valid(speed, 'rad/s'), energyHeldJ: valid(held, 'J'), smallestInertiaKgM2: valid((2 * share) / (speed * speed), 'kg m2'),
  };
  if (after.status === 'valid') return { status: 'valid', data: { ...turning, speedAfterRadS: after, stallTimeS: none('s', SENTENCES.noStall) }, diagnostics };
  const reason = SENTENCES.stallTimed, gone = (unit: string) => event(unit, reason);
  const data: D06Run = {
    ...turning, cycleTimeS: gone('s'), operationsPerMinute: gone('1/min'), rechargeTimeS: event('s', SENTENCES.noRecharge), idleTimeS: event('s', SENTENCES.noRecharge),
    speedAfterRadS: gone('rad/s'), stallTimeS: valid(held / (energy / op.operationTimeS - power), 's'),
  };
  return { status: 'event-limited', data, diagnostics: [note('D06.stall', reason, ['inertiaKgM2']), note('D03.stall', after.reason, ['inertiaKgM2'])] };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- Query
/** The flywheel at one point of the cycle: at a flywheel angle on the angle schedule, at a time on the time schedule. */
export function d06Query(run: D06Run, coordinate: number): Outcome<D03Query> {
  if (!Number.isFinite(coordinate)) return { status: 'invalid-input', diagnostics: [note('D06.not-finite', SENTENCES.notFinite, ['coordinate'])] };
  const without: Outcome<D03Query> = { status: 'unsupported', diagnostics: [note('D06.no-flywheel', SENTENCES.noFlywheel)] };
  if (run.schedule === 'angle') return run.flywheel ? d03Query(run.flywheel, coordinate) : without;
  const op = run.params.operation as Extract<Operation, { kind: 'timed' }>, inertia = run.params.inertiaKgM2;
  if (inertia === undefined) return without;
  const before = numberOf(run.speedBeforeRadS), power = run.motorPowerW;
  const cycle = run.cycleTimeS.status === 'valid' ? run.cycleTimeS.valueSI : null;
  const time = cycle === null || (coordinate >= 0 && coordinate <= cycle) ? coordinate : ((coordinate % cycle) + cycle) % cycle;
  if (run.stallTimeS.status === 'valid' && time > run.stallTimeS.valueSI + 1e-12) {
    const reason = SENTENCES.stallTimed;
    return { status: 'event-limited', data: { speedRadS: event('rad/s', reason), speedLinearisedRadS: event('rad/s', reason), flywheelEnergyJ: event('J', reason), timeFromRefS: event('s', reason) }, diagnostics: [note('D06.stall', reason, ['coordinate'])] };
  }
  // The energy the flywheel has given out by this time: it falls behind during the operation and is put back at the motor's power.
  const given = time <= op.operationTimeS
    ? Math.max(0, run.energyPerOperationJ / op.operationTimeS - power) * Math.max(time, 0)
    : Math.max(0, run.flywheelEnergyJ - power * (time - op.operationTimeS));
  const squared = Math.max(before * before - (2 * given) / inertia, 0);
  const data: D03Query = {
    speedRadS: valid(Math.sqrt(squared), 'rad/s'), speedLinearisedRadS: none('rad/s', SENTENCES.noAngle),
    flywheelEnergyJ: valid((inertia * squared) / 2, 'J'), timeFromRefS: valid(time, 's'),
  };
  return { status: 'valid', data, diagnostics: [] };
}

// ---------------------------------------------------------------------------------------------------------------------- For the screen
/** The flywheel at one time of the cycle on the angle schedule: the angle reached by then, and D03's answer at that angle. */
export function d06AtTime(run: D06Run, timeS: number): Outcome<D03Query & { readonly angleRad: number }> {
  if (!Number.isFinite(timeS) || timeS < 0) return { status: 'invalid-input', diagnostics: [note('D06.not-finite', SENTENCES.notFinite, ['timeS'])] };
  if (run.schedule !== 'angle') return { status: 'unsupported', diagnostics: [note('D06.mixed-schedule', SENTENCES.noAngle, ['timeS'])] };
  if (!run.flywheel) return { status: 'unsupported', diagnostics: [note('D06.no-flywheel', SENTENCES.noFlywheel)] };
  const stopped = run.stallTimeS.status === 'valid';
  const lastTime = stopped ? numberOf(run.stallTimeS) : numberOf(run.cycleTimeS);
  const lastAngle = stopped ? numberOf(run.stallAngleRad) : numberOf(run.cycleAngleRad);
  const at = (angleRad: number) => d06Query(run, angleRad).data as D03Query;
  if (timeS > lastTime * (1 + 1e-12)) {
    // After a stop the answer is the point where the flywheel stopped.
    return stopped ? { status: 'event-limited', data: { ...at(lastAngle), angleRad: lastAngle }, diagnostics: [note('D06.stall', SENTENCES.stallPunch, ['timeS'])] }
      : { status: 'invalid-input', diagnostics: [note('D06.not-finite', 'The time must be inside one cycle.', ['timeS'])] };
  }
  // The time grows with the angle, so halving the interval finds the angle.
  let low = 0, high = lastAngle;
  if (timeS >= lastTime) low = lastAngle;
  else for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (numberOf(at(middle).timeFromRefS) <= timeS) low = middle; else high = middle;
  }
  return { status: 'valid', data: { ...at(low), angleRad: low }, diagnostics: [] };
}

/** What a page states about one run, each worked out from the run's own values. */
export interface D06During {
  /** The mean power the operation takes while it lasts: its energy over its time. */
  readonly operationPowerW: Numeric;
  /** What brakes the shaft during a flat pulse: the pulse less the motor. For a falling force this is the value at the peak. */
  readonly netTorqueNm: Numeric;
  /** How much of the operation is done when a flywheel too light stops. */
  readonly stallShare: Numeric;
  /** The motor's energy in one asked cycle: the operation's, with what is left over or short. */
  readonly motorEnergyPerCycleJ: number;
}
export function d06During(run: D06Run): D06During {
  // A run of a motor too small carries only the bookkeeping, so an entry may be missing altogether.
  const why = (n: Numeric | undefined) => (n && n.status !== 'valid' ? n.reason : undefined);
  const from = (a: Numeric | undefined, b: Numeric | undefined, unit: string, of: (x: number, y: number) => number): Numeric =>
    a?.status === 'valid' && b?.status === 'valid' ? valid(of(a.valueSI!, b.valueSI!), unit) : none(unit, why(a) ?? why(b) ?? SENTENCES.notFinite);
  const energy = valid(run.energyPerOperationJ, 'J');
  return {
    operationPowerW: from(energy, run.operationTimeS, 'W', (e, seconds) => e / seconds),
    netTorqueNm: from(run.pulseTorqueNm, run.motorTorqueNm, 'N m', (pulse, motor) => pulse - motor),
    stallShare: from(run.stallAngleRad, run.operationAngleRad, '1', (stop, whole) => stop / whole),
    motorEnergyPerCycleJ: run.energyPerOperationJ + run.netEnergyPerCycleJ,
  };
}

/**
 * How much more energy the flywheel must give with a triangular pulse than with the flat pulse of the same energy and angle, as a share of the flat
 * one. A force that only falls in a straight line gives the same share: the area above the motor's torque does not depend on where the peak is.
 */
export function d06FallingForceExtraShare(params: D06Params): Outcome<{ extraShare: number }> {
  const flat = d06Run({ ...params, pulseShape: 'rectangle' }), falling = d06Run({ ...params, pulseShape: 'triangle' });
  for (const r of [flat, falling]) if (r.status !== 'valid' && r.status !== 'event-limited') return { status: r.status, diagnostics: r.diagnostics };
  const base = (flat.data as D06Run).flywheelEnergyJ;
  return { status: 'valid', data: { extraShare: ((falling.data as D06Run).flywheelEnergyJ - base) / base }, diagnostics: [] };
}

/** A list of speeds longer than this is cut; the count of operations is not. */
const SLOWDOWN_LIST = 100;
/**
 * A motor too small: each operation leaves the flywheel short, so it is slower at the start of the next. Counts the operations finished from the
 * speed before the first one (the stated speed, or the speed of the just-enough motor), and lists the speed at the start of each, ending with
 * the operation in which it stops. `holes` is null where the motor is big enough.
 */
export function d06Slowdown(params: D06Params): Outcome<{ holes: number | null; startSpeedsRadS: readonly number[] }> {
  const asked = d06Run(params);
  if (asked.status === 'valid' || asked.status === 'event-limited') return { status: 'valid', data: { holes: null, startSpeedsRadS: [] }, diagnostics: [] };
  if (asked.status !== 'infeasible' || asked.diagnostics[0]?.code !== 'D06.motor-too-small') return { status: asked.status, diagnostics: asked.diagnostics };
  const data = asked.data as Pick<D06Run, 'energyPerOperationJ' | 'dutyFraction' | 'motorPowerW' | 'netEnergyPerCycleJ'>;
  const { inertiaKgM2: inertia, operation: op } = params;
  if (inertia === undefined) return { status: 'unsupported', diagnostics: [note('D06.no-flywheel', SENTENCES.noFlywheel)] };

  let start: number;
  if (params.speed?.kind === 'before-operation') start = params.speed.speedRadS;
  else {
    const enough = d06Run({ ...params, motor: { kind: 'balanced' } });
    const before = enough.data?.speedBeforeRadS;
    if (before?.status !== 'valid') return { status: enough.status === 'valid' || enough.status === 'event-limited' ? 'unsupported' : enough.status, diagnostics: enough.diagnostics };
    start = before.valueSI;
  }
  // What the flywheel gives during the operation with this motor, and what it is short by in each cycle.
  const energy = data.energyPerOperationJ, power = data.motorPowerW, short = -data.netEnergyPerCycleJ;
  let draw: number;
  if (op.kind === 'timed') draw = Math.max(0, energy - power * op.operationTimeS);
  else {
    const cycle = params.cycleTimeS!, fromMotor = power * cycle * data.dutyFraction;
    draw = energy - fromMotor;
    // A triangular pulse stays below the motor's torque at both ends of the operation.
    if (params.pulseShape === 'triangle') draw += (fromMotor * fromMotor) / (8 * energy);
  }
  const held = (inertia * start * start) / 2;
  const holes = held > draw ? Math.ceil((held - draw) / short - 1e-9) : 0;
  const startSpeedsRadS = Array.from({ length: Math.min(holes + 1, SLOWDOWN_LIST) }, (_, i) => Math.sqrt(Math.max(start * start - (2 * i * short) / inertia, 0)));
  return { status: 'valid', data: { holes, startSpeedsRadS }, diagnostics: [] };
}
