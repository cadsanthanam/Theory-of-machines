// G01 science: the pitch geometry and the signed speed ratio of one spur pair. SI in, SI out, anticlockwise positive.
// Equations and input rules: topic SSOT section 2. No React, no drawing. The other Gears topics import this file, so its exported names are frozen.
// This is a pitch-circle model: it does not check tooth interference, tooth clearance of an internal pair, or continuous contact.
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';

export const CONVENTION_ID = 'G-xy-ccw-v1';
export const Z_MIN = 3;
export const Z_MAX = 500;
export const PRESSURE_ANGLE_MIN_RAD = (10 * Math.PI) / 180;
export const PRESSURE_ANGLE_MAX_RAD = (30 * Math.PI) / 180;
export const ADDENDUM_MAX = 1.5;
export const ADDENDUM_DEFAULT = 1;
export const DEDENDUM_DEFAULT = 1.25;

export type Mesh = 'external' | 'internal';

export interface PairInput {
  readonly module_m: number;
  /** Gear 1 is the driver. */
  readonly z1: number;
  /** Gear 2 is driven. In an internal pair it is the ring. */
  readonly z2: number;
  readonly mesh: Mesh;
  readonly pressureAngle_rad: number;
  readonly omega1_rad_s: number;
  readonly addendumCoefficient?: number;
  readonly dedendumCoefficient?: number;
}
export interface PairData {
  readonly pitchRadius1_m: number;
  readonly pitchRadius2_m: number;
  readonly baseRadius1_m: number;
  readonly baseRadius2_m: number;
  readonly tipRadius1_m: number;
  readonly tipRadius2_m: number;
  readonly rootRadius1_m: number;
  readonly rootRadius2_m: number;
  readonly centreDistance_m: number;
  readonly circularPitch_m: number;
  readonly basePitch_m: number;
  /** Signed: negative when the gears turn opposite ways. */
  readonly omega2OverOmega1: number;
  /** Teeth of the larger gear over teeth of the smaller: 1 or more, never signed. */
  readonly gearRatio: number;
  readonly omega2_rad_s: number;
  readonly pitchLineSpeed_m_s: number;
  /** Internal pairs only. */
  readonly ringTipClearOfBaseCircle?: boolean;
  /** Internal pairs only. */
  readonly smallestRingTeethWithTipsOutsideBaseCircle?: number;
}
export interface CanMeshInput { readonly moduleA_m: number; readonly moduleB_m: number; readonly pressureAngleA_rad: number; readonly pressureAngleB_rad: number }
export interface CanMeshData { readonly basePitchA_m: number; readonly basePitchB_m: number }
export interface SelectPairInput { readonly module_m: number; readonly centreDistance_m: number; readonly targetOmega2OverOmega1Magnitude: number; readonly mesh: Mesh }
export interface SelectPairData { readonly z1: number; readonly z2: number }

// Equations. Each takes checked numbers; the solvers below do the checking.
export const pitchRadius = (module_m: number, z: number): number => (module_m * z) / 2;
export const baseRadius = (module_m: number, z: number, pressureAngle_rad: number): number => pitchRadius(module_m, z) * Math.cos(pressureAngle_rad);
/** The tip circle lies outside the pitch circle, except on a ring, whose teeth point inward. */
export const tipRadius = (module_m: number, z: number, addendumCoefficient: number, ring: boolean): number => pitchRadius(module_m, z) + (ring ? -1 : 1) * addendumCoefficient * module_m;
export const rootRadius = (module_m: number, z: number, dedendumCoefficient: number, ring: boolean): number => pitchRadius(module_m, z) + (ring ? 1 : -1) * dedendumCoefficient * module_m;
export const basePitch = (module_m: number, pressureAngle_rad: number): number => Math.PI * module_m * Math.cos(pressureAngle_rad);
export const centreDistance = (module_m: number, z1: number, z2: number, mesh: Mesh): number => (module_m * (mesh === 'external' ? z1 + z2 : z2 - z1)) / 2;
export const omega2OverOmega1 = (z1: number, z2: number, mesh: Mesh): number => (mesh === 'external' ? -z1 : z1) / z2;
export const pitchLineSpeed = (omega_rad_s: number, radius_m: number): number => Math.abs(omega_rad_s) * radius_m;

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const positive = (x: number) => Number.isFinite(x) && x > 0;

function checkModule(value: number, field: string): Diagnostic[] {
  return positive(value) ? [] : [note('module-not-positive', 'The module must be greater than 0.', field)];
}
function checkTeeth(z: number, field: 'z1' | 'z2'): Diagnostic[] {
  if (!Number.isFinite(z)) return [note(`${field}-not-finite`, 'Enter the number of teeth.', field)];
  if (!Number.isInteger(z)) return [note(`${field}-not-integer`, 'A gear has a whole number of teeth.', field)];
  return z < Z_MIN || z > Z_MAX ? [note(`${field}-out-of-range`, `Use from ${Z_MIN} to ${Z_MAX} teeth.`, field)] : [];
}
function checkMesh(mesh: unknown): Diagnostic[] {
  return mesh === 'external' || mesh === 'internal' ? [] : [note('mesh-unknown', 'The mesh must be external or internal.', 'mesh')];
}
function checkPressureAngle(value: number, field: string): Diagnostic[] {
  const slack = 1e-12; // an angle converted from degrees may miss a limit by one rounding step
  return value >= PRESSURE_ANGLE_MIN_RAD - slack && value <= PRESSURE_ANGLE_MAX_RAD + slack ? [] : [note('pressure-angle-out-of-range', 'Use a pressure angle from 10° to 30°.', field)];
}

export function solvePair(input: PairInput): Outcome<PairData> {
  const { module_m: m, z1, z2, mesh, pressureAngle_rad: phi, omega1_rad_s: w1, addendumCoefficient: ka = ADDENDUM_DEFAULT, dedendumCoefficient: kf = DEDENDUM_DEFAULT } = input;
  const bad = [...checkModule(m, 'module_m'), ...checkTeeth(z1, 'z1'), ...checkTeeth(z2, 'z2'), ...checkMesh(mesh), ...checkPressureAngle(phi, 'pressureAngle_rad')];
  if (!Number.isFinite(w1)) bad.push(note('speed-not-finite', 'Enter the driver speed as a number.', 'omega1_rad_s'));
  if (!positive(ka)) bad.push(note('addendum-not-positive', 'The addendum must be greater than 0.', 'addendumCoefficient'));
  else if (ka > ADDENDUM_MAX) bad.push(note('addendum-out-of-range', `The addendum can be at most ${ADDENDUM_MAX} modules.`, 'addendumCoefficient'));
  // Below half of Z_MIN, so that the root circle of the smallest gear still has a radius above 0.
  if (!positive(kf) || kf >= Z_MIN / 2) bad.push(note('dedendum-out-of-range', `The dedendum must be greater than 0 and less than ${Z_MIN / 2} modules.`, 'dedendumCoefficient'));
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const ring = mesh === 'internal';
  if (ring && z2 <= z1) return { status: 'infeasible', diagnostics: [note('ring-not-larger-than-pinion', 'The ring must have more teeth than the gear inside it.', 'z1', 'z2')] };
  const r1 = pitchRadius(m, z1), ratio = omega2OverOmega1(z1, z2, mesh);
  const data: PairData = {
    pitchRadius1_m: r1, pitchRadius2_m: pitchRadius(m, z2),
    baseRadius1_m: baseRadius(m, z1, phi), baseRadius2_m: baseRadius(m, z2, phi),
    tipRadius1_m: tipRadius(m, z1, ka, false), tipRadius2_m: tipRadius(m, z2, ka, ring),
    rootRadius1_m: rootRadius(m, z1, kf, false), rootRadius2_m: rootRadius(m, z2, kf, ring),
    centreDistance_m: centreDistance(m, z1, z2, mesh),
    circularPitch_m: Math.PI * m, basePitch_m: basePitch(m, phi),
    omega2OverOmega1: ratio, gearRatio: Math.max(z1, z2) / Math.min(z1, z2),
    omega2_rad_s: ratio * w1 + 0, // + 0 turns -0 into 0 for a driver at rest
    pitchLineSpeed_m_s: pitchLineSpeed(w1, r1),
  };
  if (!ring) return { status: 'valid', data, diagnostics: [] };
  // A ring's tip is at r - ka m and its base circle at r cos(phi): the tip is outside when z (1 - cos(phi)) >= 2 ka.
  const smallest = Math.ceil((2 * ka) / (1 - Math.cos(phi)) - 1e-9), clear = z2 >= smallest; // compared as whole teeth, so the flag and the count always agree, also when the two circles coincide
  return {
    status: 'valid', data: { ...data, ringTipClearOfBaseCircle: clear, smallestRingTeethWithTipsOutsideBaseCircle: smallest },
    diagnostics: clear ? [] : [note('ring-tip-inside-base-circle', `This ring has so few teeth that the tips of its teeth are not involute. Sizes and speeds are right; the tooth shape drawn is only a sketch. At this pressure angle a ring needs at least ${smallest} teeth.`, 'z2')],
  };
}

const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));

/** Two standard gears can mesh when their teeth are spaced alike along the line of push: the same module and the same pressure angle. */
export function canMesh(input: CanMeshInput): Outcome<CanMeshData> {
  const { moduleA_m, moduleB_m, pressureAngleA_rad, pressureAngleB_rad } = input;
  const bad = [...checkModule(moduleA_m, 'moduleA_m'), ...checkModule(moduleB_m, 'moduleB_m'), ...checkPressureAngle(pressureAngleA_rad, 'pressureAngleA_rad'), ...checkPressureAngle(pressureAngleB_rad, 'pressureAngleB_rad')];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const data: CanMeshData = { basePitchA_m: basePitch(moduleA_m, pressureAngleA_rad), basePitchB_m: basePitch(moduleB_m, pressureAngleB_rad) }, why: Diagnostic[] = [];
  if (!same(moduleA_m, moduleB_m)) why.push(note('module-mismatch', 'These two cannot mesh: their modules differ.', 'moduleA_m', 'moduleB_m'));
  if (!same(pressureAngleA_rad, pressureAngleB_rad)) why.push(note('pressure-angle-mismatch', 'These two cannot mesh: their pressure angles differ.', 'pressureAngleA_rad', 'pressureAngleB_rad'));
  return why.length ? { status: 'infeasible', data, diagnostics: why } : { status: 'valid', data, diagnostics: [] };
}

/** The whole tooth counts that give a ratio at a centre distance. The two conditions fix both counts, so there is one answer or none. */
export function selectPair(input: SelectPairInput): Outcome<SelectPairData> {
  const { module_m: m, centreDistance_m: a, targetOmega2OverOmega1Magnitude: e, mesh } = input;
  const bad = [...checkModule(m, 'module_m'), ...checkMesh(mesh)];
  if (!positive(a)) bad.push(note('centre-distance-not-positive', 'The centre distance must be greater than 0.', 'centreDistance_m'));
  if (!positive(e)) bad.push(note('ratio-not-positive', 'Give the size of ω2/ω1, greater than 0.', 'targetOmega2OverOmega1Magnitude'));
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  // Bounded search: at most Z_MAX - Z_MIN + 1 driver tooth counts, each with the one driven count that fits the centre distance.
  for (let z1 = Z_MIN; z1 <= Z_MAX; z1++) {
    const z2 = Math.round(mesh === 'external' ? (2 * a) / m - z1 : (2 * a) / m + z1);
    if (z2 < Z_MIN || z2 > Z_MAX || !same(centreDistance(m, z1, z2, mesh), a) || !same(Math.abs(omega2OverOmega1(z1, z2, mesh)), e)) continue;
    return { status: 'valid', data: { z1, z2 }, diagnostics: [] };
  }
  return { status: 'infeasible', diagnostics: [note('no-integer-tooth-pair', 'No pair of whole tooth counts fits this centre distance and ratio with this module.', 'module_m', 'centreDistance_m', 'targetOmega2OverOmega1Magnitude')] };
}
