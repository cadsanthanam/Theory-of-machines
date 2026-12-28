// F04 science: the plate clutch and the cone clutch. The count of rubbing pairs, the capacity under the two named pressure laws, the
// clutch state against a demanded torque, the spring force for a torque, the power, the sizing by a pressure limit and the slip of two
// rotors. Equations, domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in radians.
// The friction radius, the pressures and the cone factor of one pair of faces are F03's, through `onePair` (SSOT 2.7); none of them is
// written here. The friction states are F01's in words only. Closed forms only: nothing is iterated or searched. No React, no drawing.
import type { Diagnostic, Failure, Model, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';
import { MODEL_VERSION as F03_MODEL_VERSION, onePair, type ByAssumption, type Quantity } from '../F03-pivot-collar-bearings/model';

export type { ByAssumption, Quantity };

export const TOPIC_ID = 'F04';
export const MODEL_ID = 'f04-friction-clutch';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-axial-v1';

/** Inclusive ranges of SSOT 2.2. Also r_i < r_o, the discs take turns, omega2 <= omega1, and the counts are whole numbers. */
export const F04_LIMITS = {
  discsDrivingSide: { min: 1, max: 8 },
  discsDrivenSide: { min: 1, max: 8 },
  springForceN: { min: 1, max: 1_000_000 },
  mu: { min: 0, max: 1 },
  innerRadiusM: { min: 0 },
  outerRadiusM: { min: 0.002, max: 0.5 },
  halfAngleRad: { min: Math.PI / 18, max: Math.PI / 2 },
  demandedTorqueNm: { min: 0, max: 1_000_000 },
  speedRevPerMin: { min: 0, max: 20_000 },
} as const;
/** `slipTorqueNm` is above `min`; the others include both ends. */
export const F04_SLIP_LIMITS = {
  inertiaDrivingKgM2: { min: 1e-4, max: 100 },
  speedDrivingRadPerS: { min: 0, max: 2000 },
  inertiaDrivenKgM2: { min: 1e-4, max: 100 },
  speedDrivenRadPerS: { min: 0, max: 2000 },
  slipTorqueNm: { min: 0, max: 1_000_000 },
} as const;
/** Of `size`. `mu` is above `min`; the others include both ends. */
export const F04_SIZE_LIMITS = {
  targetTorqueNm: { min: 1, max: 1_000_000 },
  pairs: { min: 1, max: 15 },
  mu: { min: 0, max: 1 },
  pressureLimitPa: { min: 1000, max: 1e8 },
  radiusRatio: { min: 1.05, max: 3 },
} as const;
/** A demand this little (as a fraction of the capacity) from the capacity is the point of slipping. */
export const STATE_BAND = 1e-12;
/** The query runs from 0 to this many slip times. */
export const QUERY_SPAN = 1.5;
/** The query takes a time this little (as a fraction of the end) after the end as the end: rounding only. */
export const EDGE_ROUNDING = 8 * Number.EPSILON;

export type Clutch = 'plate' | 'cone';
export type FaceCondition = 'run-in' | 'new';
export type Assumption = keyof ByAssumption;
export type Driving = 'free' | 'held';
export type ClutchState = 'disengaged' | 'engaged-no-slip' | 'on-the-point-of-slipping' | 'engaged-slipping';
export type SlipState = Extract<ClutchState, 'engaged-no-slip' | 'engaged-slipping'>;
/** A state, or why there is none. */
export type StateValue =
  | { readonly status: 'valid'; readonly value: ClutchState }
  | { readonly status: Failure; readonly reason: string; readonly code: string };

export interface F04SlipCase {
  readonly inertiaDrivingKgM2: number;
  readonly speedDrivingRadPerS: number;
  readonly inertiaDrivenKgM2: number;
  readonly speedDrivenRadPerS: number;
  /** `free`: no other torque on either rotor. `held`: the engine keeps the driving side at its speed. */
  readonly driving: Driving;
  /** `capacity`: the leading capacity of this clutch. `given`: `slipTorqueNm`, for a question with no clutch. */
  readonly slipTorque: 'capacity' | 'given';
  /** Present when `slipTorque` is `given` only. */
  readonly slipTorqueNm?: number;
}
export interface F04Input {
  readonly clutch: Clutch;
  /** n1: members on the driving shaft with a rubbing face (flywheel and pressure plate count). 1 for a cone. */
  readonly discsDrivingSide: number;
  /** n2: discs on the driven shaft. 1 for a cone. */
  readonly discsDrivenSide: number;
  readonly springForceN: number;
  readonly mu: number;
  /** 0 for a solid disc. */
  readonly innerRadiusM: number;
  readonly outerRadiusM: number;
  /** Between a cone face and the axis. Present when `clutch` is `cone` only. */
  readonly halfAngleRad?: number;
  readonly faceCondition: FaceCondition;
  readonly engaged: boolean;
  readonly demandedTorqueNm?: number;
  readonly speedRevPerMin?: number;
  readonly slip?: F04SlipCase;
}
/** The Experiment preset (A001). */
export const F04_DEFAULT_INPUT: F04Input = Object.freeze({
  clutch: 'plate', discsDrivingSide: 2, discsDrivenSide: 1, springForceN: 3200, mu: 0.3, innerRadiusM: 0.08, outerRadiusM: 0.12,
  faceCondition: 'run-in', engaged: true, demandedTorqueNm: 250,
});

/** Outputs of SSOT 2.5. A quantity that does not apply is absent, never zero. */
export interface F04Data {
  /** n_p, the number of pairs of rubbing faces. */
  readonly pairs: number;
  /** Along the axis, at every pair: the whole spring force. Also when disengaged, where it is the force the spring would give. */
  readonly forcePerPairN: number;
  /** W / sin(half-angle); W for a plate. */
  readonly normalForcePerPairN: number;
  /** 1 / sin(half-angle); 1 for a plate. */
  readonly coneGain: number;
  readonly frictionRadiusM: ByAssumption;
  /** 0 when disengaged. */
  readonly capacityNm: ByAssumption;
  /** The pressures on each pair with the faces pressed by W. Uniform wear is `singular` for a solid disc (F03's state). */
  readonly innerEdgePressurePa: { readonly uniformPressure: number; readonly uniformWear: Quantity };
  readonly outerEdgePressurePa: { readonly uniformWear: number };
  /** For the leading assumption, and for the other one. */
  readonly clutchState: StateValue;
  readonly clutchStateOtherAssumption: StateValue;
  /** Present with a demand. */
  readonly springForceForDemandN?: ByAssumption<Quantity>;
  /** Present with a shaft speed. */
  readonly powerAtCapacityW?: ByAssumption;
  /** Present with a demand and a speed while the leading state holds or is on the point of slipping. */
  readonly powerTransmittedW?: number;
  /** The next two are present for a cone. They are reported side by side; no claim is made from them. */
  readonly halfAngleRad?: number;
  readonly frictionAngleRad?: number;
  /** The rest are present with a slip case; all `unsupported` when the two sides would never meet. */
  readonly slipTorqueNm?: Quantity;
  readonly commonSpeedRadPerS?: Quantity;
  readonly slipTimeS?: Quantity;
  readonly kineticEnergyBeforeJ?: Quantity;
  readonly kineticEnergyAfterJ?: Quantity;
  readonly heatJ?: Quantity;
  /** Free rotors only: heat / kinetic energy before. */
  readonly heatFraction?: Quantity;
  /** Held only. */
  readonly workByEngineJ?: Quantity;
  readonly energyToDrivenJ?: Quantity;
}
export interface F04Sample {
  readonly timeS: number;
  readonly speedDrivingRadPerS: number;
  readonly speedDrivenRadPerS: number;
  readonly slipSpeedRadPerS: number;
  readonly heatSoFarJ: number;
  /** Free rotors only: the kinetic energy of the two rotors at this time. */
  readonly kineticEnergySoFarJ?: number;
  /** Held only: the kinetic energy the driven side has gained by this time. */
  readonly energyToDrivenSoFarJ?: number;
  /** Held only. */
  readonly workByEngineSoFarJ?: number;
  readonly state: SlipState;
}
export interface F04SizeInput {
  readonly targetTorqueNm: number;
  readonly pairs: number;
  readonly mu: number;
  /** The greatest pressure allowed; under uniform wear it is at the inner edge. */
  readonly pressureLimitPa: number;
  /** r_o / r_i. */
  readonly radiusRatio: number;
}
export interface F04SizeData {
  readonly innerRadiusM: number;
  readonly outerRadiusM: number;
  readonly springForceN: number;
  readonly capacityNm: number;
}
export interface F04ConeRadii { readonly innerRadiusM: number; readonly outerRadiusM: number }

const NEVER_LOCKS = { code: 'f04.never-locks', message: 'With no friction torque the two sides would never meet.' } as const;
const NO_FRICTION = { code: 'f04.no-friction', message: 'With no friction the clutch can carry no torque, however hard the spring.' } as const;
const NO_DEMAND = { code: 'f04.no-demand', message: 'No torque is asked for, so there is no state to give.' } as const;

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const refused = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
const ok = (value: number, unitSI: string): Quantity => ({ valueSI: value + 0, unitSI, status: 'valid' }); // + 0 turns -0 into 0
const no = (r: { code: string; message: string }, unitSI: string): Quantity => ({ valueSI: null, unitSI, status: 'unsupported', reason: r.message, code: r.code });

/** The pressure law that leads for these faces (SSOT 2.4, plan rule FF-6). */
export const leadingAssumption = (faceCondition: FaceCondition): Assumption => (faceCondition === 'new' ? 'uniformPressure' : 'uniformWear');

/** Words for the sentences: the quantity, and its range as a learner reads it (display units). */
const WORDS: Readonly<Record<string, readonly [quantity: string, range: string]>> = {
  discsDrivingSide: ['number of discs on the engine side', 'a number of discs on the engine side from 1 to 8'],
  discsDrivenSide: ['number of discs on the gearbox side', 'a number of discs on the gearbox side from 1 to 8'],
  springForceN: ['spring force', 'a spring force from 1 to 1000000 N'],
  mu: ['coefficient of friction', 'a coefficient of friction from 0 to 1'],
  innerRadiusM: ['inner radius', 'an inner radius from 0 mm to less than the outer radius'],
  outerRadiusM: ['outer radius', 'an outer radius from 2 to 500 mm'],
  halfAngleRad: ['half-angle', 'a half-angle from 10 to 90 degrees'],
  demandedTorqueNm: ['torque asked for', 'a torque asked for from 0 to 1000000 N·m'],
  speedRevPerMin: ['shaft speed', 'a shaft speed from 0 to 20000 rev/min'],
  'slip.inertiaDrivingKgM2': ['inertia of the engine side', 'an inertia of the engine side from 0.0001 to 100 kg·m²'],
  'slip.speedDrivingRadPerS': ['speed of the engine side', 'a speed of the engine side from 0 to 2000 rad/s'],
  'slip.inertiaDrivenKgM2': ['inertia of the gearbox side', 'an inertia of the gearbox side from 0.0001 to 100 kg·m²'],
  'slip.speedDrivenRadPerS': ['speed of the gearbox side', 'a speed of the gearbox side from 0 to 2000 rad/s'],
  'slip.slipTorqueNm': ['slip torque', 'a slip torque above 0, up to 1000000 N·m'],
  targetTorqueNm: ['torque to carry', 'a torque to carry from 1 to 1000000 N·m'],
  pairs: ['number of pairs', 'a number of pairs from 1 to 15'],
  pressureLimitPa: ['allowed pressure', 'an allowed pressure from 0.001 to 100 MPa'],
  radiusRatio: ['radius ratio', 'a radius ratio from 1.05 to 3'],
  meanRadiusM: ['mean radius', 'a mean radius that puts both ends of the face on the clutch'],
  faceWidthM: ['face width', 'a face width that puts both ends of the face on the clutch'],
};
const notValid = (fields: string[], fileValue: boolean): Diagnostic => {
  const first = fields[0]!, words = WORDS[first];
  return note('f04.not-valid', fileValue || !words ? `This file has a value the lab cannot use: ${first}.` : `Enter a number for ${words[0]}.`, ...fields);
};
const outOfRange = (field: string) => note('f04.out-of-range', `Choose ${WORDS[field]![1]}.`, field);
const muNegative = () => note('f04.mu-negative', 'A coefficient of friction cannot be negative.', 'mu');

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);
const FIELDS = [
  'clutch', 'discsDrivingSide', 'discsDrivenSide', 'springForceN', 'mu', 'innerRadiusM', 'outerRadiusM', 'halfAngleRad', 'faceCondition', 'engaged',
  'demandedTorqueNm', 'speedRevPerMin', 'slip',
] as const;
const SLIP_FIELDS = ['inertiaDrivingKgM2', 'speedDrivingRadPerS', 'inertiaDrivenKgM2', 'speedDrivenRadPerS', 'driving', 'slipTorque', 'slipTorqueNm'] as const;
const COUNTS: readonly string[] = ['discsDrivingSide', 'discsDrivenSide'];
const CHOICES: Readonly<Record<string, readonly unknown[]>> = { clutch: ['plate', 'cone'], faceCondition: ['run-in', 'new'], engaged: [true, false] };
const SLIP_CHOICES: Readonly<Record<string, readonly unknown[]>> = { driving: ['free', 'held'], slipTorque: ['capacity', 'given'] };

/** Keys of the slip case that are missing, of the wrong kind or not allowed, and whether the first one is a value of the file. */
function badSlip(slip: unknown): { field: string; fileValue: boolean }[] {
  if (!isRecord(slip)) return [{ field: 'slip', fileValue: true }];
  const bad: { field: string; fileValue: boolean }[] = [];
  for (const k of SLIP_FIELDS) {
    const has = Object.hasOwn(slip, k), field = `slip.${k}`, choices = SLIP_CHOICES[k];
    if (choices) { if (!choices.includes(slip[k])) bad.push({ field, fileValue: true }); }
    else if (k === 'slipTorqueNm' && slip.slipTorque !== 'given') { if (has) bad.push({ field, fileValue: true }); }
    else if (!has || !Number.isFinite(slip[k])) bad.push({ field, fileValue: false });
  }
  for (const k of Object.keys(slip)) if (!(SLIP_FIELDS as readonly string[]).includes(k)) bad.push({ field: `slip.${k}`, fileValue: true });
  return bad;
}

/**
 * One code is returned, in this order: not a usable value, spring force not positive, negative coefficient, outside its range, zero
 * width, radii reversed, discs not taking turns, gearbox side faster.
 */
export function validate(rawSI: unknown): { ok: true; value: F04Input } | { ok: false; diagnostics: Diagnostic[] } {
  if (!isRecord(rawSI)) return refused(notValid(['parametersSI'], true));
  const raw = rawSI, has = (k: string) => Object.hasOwn(raw, k), cone = raw.clutch === 'cone';
  const bad: { field: string; fileValue: boolean }[] = [];
  for (const k of FIELDS) {
    const choices = CHOICES[k];
    if (choices) { if (!choices.includes(raw[k])) bad.push({ field: k, fileValue: true }); }
    else if (k === 'slip') { if (has(k)) bad.push(...badSlip(raw[k])); }
    else if (k === 'halfAngleRad') {
      if (raw.clutch === 'plate') { if (has(k)) bad.push({ field: k, fileValue: true }); }
      else if ((cone && !has(k)) || (has(k) && !Number.isFinite(raw[k]))) bad.push({ field: k, fileValue: false });
    } else if (k === 'demandedTorqueNm' || k === 'speedRevPerMin') { if (has(k) && !Number.isFinite(raw[k])) bad.push({ field: k, fileValue: false }); }
    else if (COUNTS.includes(k)) {
      if (!has(k) || !Number.isInteger(raw[k])) bad.push({ field: k, fileValue: false });
      else if (cone && raw[k] !== 1) bad.push({ field: k, fileValue: true });
    } else if (!has(k) || !Number.isFinite(raw[k])) bad.push({ field: k, fileValue: false });
  }
  for (const k of Object.keys(raw)) if (!(FIELDS as readonly string[]).includes(k)) bad.push({ field: k, fileValue: true });
  if (bad.length > 0) return refused(notValid(bad.map((b) => b.field), bad[0]!.fileValue));

  const p = rawSI as unknown as F04Input, s = p.slip;
  if (p.springForceN <= 0) return refused(note('f04.force-not-positive', 'The spring force must be more than zero.', 'springForceN'));
  if (p.mu < 0) return refused(muNegative());
  for (const key of Object.keys(F04_LIMITS) as (keyof typeof F04_LIMITS)[]) {
    const x = p[key], limit: { min: number; max?: number } = F04_LIMITS[key];
    if (x !== undefined && !(x >= limit.min && x <= (limit.max ?? Infinity))) return refused(outOfRange(key));
  }
  if (s) for (const key of Object.keys(F04_SLIP_LIMITS) as (keyof typeof F04_SLIP_LIMITS)[]) {
    const x = s[key], { min, max } = F04_SLIP_LIMITS[key];
    if (x !== undefined && !((key === 'slipTorqueNm' ? x > min : x >= min) && x <= max)) return refused(outOfRange(`slip.${key}`));
  }
  if (p.innerRadiusM === p.outerRadiusM)
    return refused(note('f04.zero-width', 'The ring has no width. Make the inner radius smaller than the outer radius.', 'innerRadiusM', 'outerRadiusM'));
  if (p.innerRadiusM > p.outerRadiusM)
    return refused(note('f04.radii-reversed', 'The inner radius is larger than the outer radius.', 'innerRadiusM', 'outerRadiusM'));
  if (Math.abs(p.discsDrivingSide - p.discsDrivenSide) > 1)
    return refused(note('f04.pack-not-alternating', 'The discs of the two shafts must take turns along the pack.', 'discsDrivingSide', 'discsDrivenSide'));
  if (s && s.speedDrivenRadPerS > s.speedDrivingRadPerS)
    return refused(note('f04.driven-faster', 'Here the engine side must turn at least as fast as the gearbox side.', 'slip.speedDrivenRadPerS', 'slip.speedDrivingRadPerS'));
  // A copy in the order of SSOT 2.2, with no -0 and no absent key written as undefined.
  const value: F04Input = {
    clutch: p.clutch, discsDrivingSide: p.discsDrivingSide, discsDrivenSide: p.discsDrivenSide, springForceN: p.springForceN, mu: p.mu + 0,
    innerRadiusM: p.innerRadiusM + 0, outerRadiusM: p.outerRadiusM,
    ...(p.halfAngleRad === undefined ? {} : { halfAngleRad: p.halfAngleRad }),
    faceCondition: p.faceCondition, engaged: p.engaged,
    ...(p.demandedTorqueNm === undefined ? {} : { demandedTorqueNm: p.demandedTorqueNm + 0 }),
    ...(p.speedRevPerMin === undefined ? {} : { speedRevPerMin: p.speedRevPerMin + 0 }),
    ...(s === undefined ? {} : {
      slip: {
        inertiaDrivingKgM2: s.inertiaDrivingKgM2, speedDrivingRadPerS: s.speedDrivingRadPerS + 0, inertiaDrivenKgM2: s.inertiaDrivenKgM2,
        speedDrivenRadPerS: s.speedDrivenRadPerS + 0, driving: s.driving, slipTorque: s.slipTorque,
        ...(s.slipTorqueNm === undefined ? {} : { slipTorqueNm: s.slipTorqueNm }),
      },
    }),
  };
  return { ok: true, value };
}

/** SSOT 2.4 States. `capacityNm` is that of one assumption; `demandNm` may be absent. */
function stateOf(engaged: boolean, demandNm: number | undefined, capacityNm: number): StateValue {
  if (!engaged) return { status: 'valid', value: 'disengaged' };
  if (demandNm === undefined) return { status: 'unsupported', reason: NO_DEMAND.message, code: NO_DEMAND.code };
  const value = Math.abs(demandNm - capacityNm) <= STATE_BAND * capacityNm ? 'on-the-point-of-slipping'
    : demandNm < capacityNm ? 'engaged-no-slip' : 'engaged-slipping';
  return { status: 'valid', value };
}

type SlipData = Pick<F04Data, 'slipTorqueNm' | 'commonSpeedRadPerS' | 'slipTimeS' | 'kineticEnergyBeforeJ' | 'kineticEnergyAfterJ'
  | 'heatJ' | 'heatFraction' | 'workByEngineJ' | 'energyToDrivenJ'>;

/** SSOT 2.4 Slip. `torqueNm` is 0 when the faces pass nothing. */
function slipOf(s: F04SlipCase, torqueNm: number): SlipData {
  const { inertiaDrivingKgM2: i1, speedDrivingRadPerS: w1, inertiaDrivenKgM2: i2, speedDrivenRadPerS: w2 } = s;
  const held = s.driving === 'held', delta = w1 - w2;
  /** The inertia that is speeded up against the other: the driven rotor alone when the driving side is held. */
  const inertia = held ? i2 : (i1 * i2) / (i1 + i2);
  const slipTimeS = (inertia * delta) / torqueNm;
  // No torque, or one so small that the time is no finite number: the two sides never meet.
  if (!(torqueNm > 0) || !Number.isFinite(slipTimeS)) {
    const q = (unit: string) => no(NEVER_LOCKS, unit);
    return {
      slipTorqueNm: q('N.m'), commonSpeedRadPerS: q('rad/s'), slipTimeS: q('s'), kineticEnergyBeforeJ: q('J'), kineticEnergyAfterJ: q('J'), heatJ: q('J'),
      ...(held ? { workByEngineJ: q('J'), energyToDrivenJ: q('J') } : { heatFraction: q('1') }),
    };
  }
  // Written from w2 up, so that equal speeds stay equal to the last bit.
  const common = held ? w1 : w2 + (delta * i1) / (i1 + i2);
  const before = (i1 * w1 * w1 + i2 * w2 * w2) / 2;
  const heat = (inertia * delta * delta) / 2;
  return {
    slipTorqueNm: ok(torqueNm, 'N.m'),
    commonSpeedRadPerS: ok(common, 'rad/s'),
    slipTimeS: ok(slipTimeS, 's'),
    kineticEnergyBeforeJ: ok(before, 'J'),
    kineticEnergyAfterJ: ok(((i1 + i2) * common * common) / 2, 'J'),
    heatJ: ok(heat, 'J'),
    ...(held
      // M omega1 t_s with t_s written out, and (I2 / 2)(omega1^2 - omega2^2) as a product.
      ? { workByEngineJ: ok(i2 * delta * w1, 'J'), energyToDrivenJ: ok((i2 * delta * (w1 + w2)) / 2, 'J') }
      : { heatFraction: ok(heat === 0 ? 0 : heat / before, '1') }),
  };
}

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveClutch(input: F04Input): Outcome<F04Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, { springForceN: w, mu, demandedTorqueNm: demand, speedRevPerMin, engaged } = p, cone = p.clutch === 'cone';
  const pairs = cone ? 1 : p.discsDrivingSide + p.discsDrivenSide - 1;
  // One pair of faces under the whole spring force (SSOT 2.4); the domains above lie inside F03's.
  const pair = onePair(w, p.innerRadiusM, p.outerRadiusM, mu, cone ? 'conical' : 'flat', p.halfAngleRad);
  if (pair.status !== 'valid') return { status: 'unsupported', diagnostics: pair.diagnostics };
  const one = pair.data;

  const capacity = (a: Assumption) => (engaged ? pairs * one.frictionTorqueNm[a] : 0);
  const capacityNm: ByAssumption = { uniformPressure: capacity('uniformPressure'), uniformWear: capacity('uniformWear') };
  const leading = leadingAssumption(p.faceCondition), other: Assumption = leading === 'uniformWear' ? 'uniformPressure' : 'uniformWear';
  const clutchState = stateOf(engaged, demand, capacityNm[leading]);

  /** M_d sin(half-angle) / (n_p mu R_f): F03's effective radius is R_f / sin(half-angle). */
  const springFor = (torqueNm: number, a: Assumption): Quantity => {
    const force = torqueNm / (pairs * mu * one.effectiveRadiusM[a]);
    return mu > 0 && Number.isFinite(force) ? ok(force, 'N') : no(NO_FRICTION, 'N');
  };
  const angularSpeed = speedRevPerMin === undefined ? undefined : (2 * Math.PI * speedRevPerMin) / 60;
  const holds = clutchState.status === 'valid' && (clutchState.value === 'engaged-no-slip' || clutchState.value === 'on-the-point-of-slipping');
  const s = p.slip;
  // A disengaged clutch passes nothing, so it never locks, whatever torque the case states.
  const slipTorque = s === undefined || !engaged ? 0 : s.slipTorque === 'given' ? s.slipTorqueNm! : capacityNm[leading];

  const data: F04Data = {
    pairs,
    forcePerPairN: w,
    normalForcePerPairN: one.normalForceN,
    coneGain: one.normalForceN / w,
    frictionRadiusM: one.frictionRadiusM,
    capacityNm,
    innerEdgePressurePa: { uniformPressure: one.pressurePa.uniformPressure, uniformWear: one.innerEdgePressurePa.uniformWear },
    outerEdgePressurePa: one.outerEdgePressurePa,
    clutchState,
    clutchStateOtherAssumption: stateOf(engaged, demand, capacityNm[other]),
    ...(demand === undefined ? {} : { springForceForDemandN: { uniformPressure: springFor(demand, 'uniformPressure'), uniformWear: springFor(demand, 'uniformWear') } }),
    ...(angularSpeed === undefined ? {} : {
      powerAtCapacityW: { uniformPressure: capacityNm.uniformPressure * angularSpeed, uniformWear: capacityNm.uniformWear * angularSpeed },
    }),
    ...(angularSpeed !== undefined && demand !== undefined && holds ? { powerTransmittedW: demand * angularSpeed } : {}),
    ...(cone ? { halfAngleRad: p.halfAngleRad!, frictionAngleRad: Math.atan(mu) } : {}),
    ...(s === undefined ? {} : slipOf(s, slipTorque)),
  };
  return { status: 'valid', data, diagnostics: [] };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F04Input>): Outcome<F04Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).join() === 'modelF03'
    // the run records the version of the F03 model it was solved with
    && input.solverConfig.modelF03 === F03_MODEL_VERSION;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f04.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveClutch(input.parametersSI);
}

/** The two speeds, the slip speed, the heat and the work so far, tSI seconds after the clutch is let in. Closed forms. */
export function query(run: Run<F04Input, F04Data>, tSI: number): Outcome<F04Sample> {
  const { result } = run;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  const refuse = (status: Failure, code: string, message: string): Outcome<F04Sample> => ({ status, diagnostics: [note(code, message, 'tSI')] });
  if (!Number.isFinite(tSI)) return refuse('invalid-input', 'f04.not-valid', 'Enter a number for the time.');
  const s = run.input.parametersSI.slip, { slipTorqueNm, slipTimeS, commonSpeedRadPerS, heatJ } = result.data;
  if (s === undefined) return refuse('unsupported', 'f04.no-slip-case', 'That time is not in this run.');
  if (slipTorqueNm?.status !== 'valid' || slipTimeS?.status !== 'valid' || commonSpeedRadPerS?.status !== 'valid' || heatJ?.status !== 'valid')
    return refuse('unsupported', NEVER_LOCKS.code, NEVER_LOCKS.message);
  const torque = slipTorqueNm.valueSI, ts = slipTimeS.valueSI, common = commonSpeedRadPerS.valueSI;
  if (tSI < 0 || tSI > QUERY_SPAN * ts * (1 + EDGE_ROUNDING)) return refuse('unsupported', 'f04.time-out-of-range', 'That time is not in this run.');

  const t = tSI + 0, slipping = t < ts, held = s.driving === 'held';
  const { inertiaDrivingKgM2: i1, speedDrivingRadPerS: w1, inertiaDrivenKgM2: i2, speedDrivenRadPerS: w2 } = s;
  const delta = w1 - w2;
  // The load's gain while it slips, written without a difference of two nearly equal speeds.
  const gained = slipping ? torque * t * (w2 + (torque * t) / (2 * i2)) : (i2 * delta * (w1 + w2)) / 2;
  const now1 = held ? w1 : slipping ? w1 - (torque / i1) * t : common, now2 = slipping ? w2 + (torque / i2) * t : common;
  return {
    status: 'valid', diagnostics: [],
    data: {
      timeS: t,
      speedDrivingRadPerS: now1,
      speedDrivenRadPerS: now2,
      slipSpeedRadPerS: slipping ? delta * (1 - t / ts) : 0,
      // torque times the integral of the slip speed, which falls linearly from delta to 0
      heatSoFarJ: slipping ? torque * delta * t * (1 - t / (2 * ts)) : heatJ.valueSI,
      ...(held ? { energyToDrivenSoFarJ: gained, workByEngineSoFarJ: torque * w1 * Math.min(t, ts) } : { kineticEnergySoFarJ: (i1 * now1 * now1 + i2 * now2 * now2) / 2 }),
      state: slipping ? 'engaged-slipping' : 'engaged-no-slip',
    },
  };
}

/** Sizes a plate clutch so that it carries the target with the greatest pressure at the limit, uniform wear only (SSOT 2.4 (3)). */
export function size(rawSI: unknown): Outcome<F04SizeData> {
  const refuse = (d: Diagnostic): Outcome<F04SizeData> => ({ status: 'invalid-input', diagnostics: [d] });
  if (!isRecord(rawSI)) return refuse(notValid(['parametersSI'], true));
  const keys = Object.keys(F04_SIZE_LIMITS) as (keyof F04SizeInput)[];
  const bad: string[] = keys.filter((k) => !Object.hasOwn(rawSI, k) || !(k === 'pairs' ? Number.isInteger(rawSI[k]) : Number.isFinite(rawSI[k])));
  const unknown = Object.keys(rawSI).filter((k) => !(keys as string[]).includes(k));
  if (bad.length + unknown.length > 0) return refuse(notValid([...bad, ...unknown], bad.length === 0));
  const p = rawSI as unknown as F04SizeInput;
  if (p.mu < 0) return refuse(muNegative());
  for (const key of keys) {
    const x = p[key], { min, max } = F04_SIZE_LIMITS[key];
    if (key === 'mu' ? !(x > min && x <= max) : !(x >= min && x <= max))
      return refuse(key === 'mu' ? note('f04.out-of-range', 'Choose a coefficient of friction above 0, up to 1.', 'mu') : outOfRange(key));
  }
  const { targetTorqueNm, pairs, mu, pressureLimitPa: limit, radiusRatio: k } = p;
  const innerRadiusM = Math.cbrt(targetTorqueNm / (pairs * mu * Math.PI * limit * (k - 1) * (k + 1)));
  const outerRadiusM = k * innerRadiusM;
  return {
    status: 'valid', diagnostics: [],
    data: {
      innerRadiusM,
      outerRadiusM,
      springForceN: 2 * Math.PI * limit * innerRadiusM * (outerRadiusM - innerRadiusM),
      capacityNm: pairs * mu * Math.PI * limit * innerRadiusM * (outerRadiusM - innerRadiusM) * (outerRadiusM + innerRadiusM),
    },
  };
}

/** The end radii of a cone face of width `faceWidthM` along the cone about the mean radius (SSOT 2.4 "Cone"). */
export function coneRadii(meanRadiusM: number, faceWidthM: number, halfAngleRad: number): Outcome<F04ConeRadii> {
  const refuse = (d: Diagnostic): Outcome<F04ConeRadii> => ({ status: 'invalid-input', diagnostics: [d] });
  const given = { meanRadiusM, faceWidthM, halfAngleRad };
  const bad = Object.entries(given).filter(([, x]) => !Number.isFinite(x)).map(([k]) => k);
  if (bad.length > 0) return refuse(notValid(bad, false));
  const { min, max } = F04_LIMITS.halfAngleRad;
  if (!(halfAngleRad >= min && halfAngleRad <= max)) return refuse(outOfRange('halfAngleRad'));
  if (!(faceWidthM > 0)) return refuse(outOfRange('faceWidthM'));
  const half = (faceWidthM / 2) * Math.sin(halfAngleRad), innerRadiusM = meanRadiusM - half + 0, outerRadiusM = meanRadiusM + half;
  const outer = F04_LIMITS.outerRadiusM;
  if (!(innerRadiusM >= 0 && innerRadiusM < outerRadiusM && outerRadiusM >= outer.min && outerRadiusM <= outer.max)) return refuse(outOfRange('meanRadiusM'));
  return { status: 'valid', diagnostics: [], data: { innerRadiusM, outerRadiusM } };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F04Input, F04Data, F04Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
