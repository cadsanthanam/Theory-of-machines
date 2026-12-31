// G02 science: the involute curve, and the line of action of an external spur pair on any centre distance from the standard one up. SI in, SI out,
// anticlockwise positive. Equations and input rules: topic SSOT section 2. No React, no drawing. G03 and G04 import this file, so its exported names are frozen.
// Frame of a pair: gear 1 (the driver) at the origin turning anticlockwise, gear 2 at (centreDistance_m, 0). Positions along the line of action are
// measured from the pitch point, positive the way the contact point travels. G03 mirrors the line in the line of centres for a clockwise driver.
// One driving flank of each gear, rigid and exact. Backlash, clearance, pointed teeth and what happens beyond an interference point are not judged here.
import { ADDENDUM_MAX, PRESSURE_ANGLE_MAX_RAD, PRESSURE_ANGLE_MIN_RAD, Z_MAX, Z_MIN, basePitch, baseRadius, centreDistance, omega2OverOmega1, tipRadius } from '../G01-gear-terminology-ratio/model';
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';

export interface InvolutePointInput { readonly baseRadius_m: number; readonly rollAngle_rad: number }
export interface InvolutePointData {
  readonly x_m: number;
  readonly y_m: number;
  readonly radius_m: number;
  /** Angle between the tangent to the curve and the radius to the point. */
  readonly pressureAngleAtPoint_rad: number;
  readonly polarAngle_rad: number;
  /** Also the radius of curvature of the curve at the point. */
  readonly stringLength_m: number;
  readonly arcLengthFromBase_m: number;
  /** Only at roll angle 0, where the curve starts. */
  readonly classification?: 'cusp-on-base-circle';
}
export interface InvoluteAtRadiusInput { readonly baseRadius_m: number; readonly radius_m: number }
export interface InvoluteAtRadiusData { readonly rollAngle_rad: number; readonly x_m: number; readonly y_m: number; readonly pressureAngleAtPoint_rad: number; readonly stringLength_m: number }

export interface StandardMeshInput {
  readonly module_m: number;
  /** Gear 1 is the driver. */
  readonly z1: number;
  readonly z2: number;
  readonly cutterPressureAngle_rad: number;
  readonly addendumCoefficient1: number;
  readonly addendumCoefficient2: number;
}
export interface MeshInput extends StandardMeshInput { readonly centreDistance_m: number }
export type MeshClassification = 'engaged' | 'engagement-at-limit' | 'teeth-no-longer-engage';
export type ContactStartLimit = 'driven-tip-circle' | 'driver-base-circle';
export type ContactEndLimit = 'driver-tip-circle' | 'driven-base-circle';
export interface MeshData {
  readonly centres: 'standard' | 'spread';
  readonly operatingPressureAngle_rad: number;
  readonly pitchPointX_m: number;
  /** Signed: negative, because an external pair turns opposite ways. */
  readonly omega2OverOmega1: number;
  readonly operatingPitchRadius1_m: number;
  readonly operatingPitchRadius2_m: number;
  /** Unit vector along the line of action, the way the contact point travels. */
  readonly lineOfActionDirection: readonly [number, number];
  /** P N1 and P N2, both lengths (never negative). N1 is before P and N2 after it. */
  readonly interferencePoint1Distance_m: number;
  readonly interferencePoint2Distance_m: number;
  /** Signed positions from P. In a pair with contact the driven one is usually negative (before P). */
  readonly drivenTipCrossing_m: number;
  readonly driverTipCrossing_m: number;
  readonly basePitch_m: number;
  /** Signed positions from P of the first and the last contact of one pair of teeth. */
  readonly contactStart_m: number;
  readonly contactEnd_m: number;
  readonly contactStartLimitedBy: ContactStartLimit;
  readonly contactEndLimitedBy: ContactEndLimit;
  readonly engagedLength_m: number;
  /** Turn of the driver from pitch-point contact at first and last contact. Both ends belong to the interval. */
  readonly validTurnInterval_rad: readonly [number, number];
  readonly classification: MeshClassification;
  /** Given only with the refusal centres-inside-base-circles. */
  readonly sumOfBaseRadii_m?: number;
  /** Given only with the refusal centres-closer-than-standard. */
  readonly standardCentreDistance_m?: number;
}
export interface MeshQueryData {
  readonly positionAlongLine_m: number;
  readonly contactPoint_m: readonly [number, number];
  readonly commonNormalDirection: readonly [number, number];
  readonly driverAngle_rad: number;
  readonly drivenAngle_rad: number;
  readonly rollAngle1_rad: number;
  readonly rollAngle2_rad: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const positive = (x: number) => Number.isFinite(x) && x > 0;
/** Relative width of the band in which two lengths count as equal (chapter plan, section 4.5). */
const BAND = 1e-9;

/** inv α = tan α − α: the polar angle of the involute point whose pressure angle is α. */
export const involuteFunction = (angle_rad: number): number => Math.tan(angle_rad) - angle_rad;

function pointAt(rb: number, t: number): InvolutePointData {
  const alpha = Math.atan(t);
  return {
    x_m: rb * (Math.cos(t) + t * Math.sin(t)), y_m: rb * (Math.sin(t) - t * Math.cos(t)), radius_m: rb * Math.sqrt(1 + t * t),
    pressureAngleAtPoint_rad: alpha, polarAngle_rad: t - alpha, stringLength_m: rb * t, arcLengthFromBase_m: (rb * t * t) / 2,
    ...(t === 0 ? { classification: 'cusp-on-base-circle' as const } : {}),
  };
}
const checkBase = (rb: number): Diagnostic[] => (positive(rb) ? [] : [note('base-radius-not-positive', 'The base radius must be greater than 0.', 'baseRadius_m')]);

/** The end of a taut string unwrapped from the base circle. The curve starts at angle 0 on the circle and unwinds anticlockwise. */
export function involutePoint(input: InvolutePointInput): Outcome<InvolutePointData> {
  const { baseRadius_m: rb, rollAngle_rad: t } = input, bad = checkBase(rb);
  if (!Number.isFinite(t)) bad.push(note('roll-angle-not-finite', 'Enter the roll angle as a number.', 'rollAngle_rad'));
  else if (t < 0) bad.push(note('roll-angle-negative', 'The roll angle cannot be less than 0.', 'rollAngle_rad'));
  return bad.length ? { status: 'invalid-input', diagnostics: bad } : { status: 'valid', data: pointAt(rb, t), diagnostics: [] };
}

/** The point of the same curve at a given distance from the centre of the base circle. */
export function involuteAtRadius(input: InvoluteAtRadiusInput): Outcome<InvoluteAtRadiusData> {
  const { baseRadius_m: rb, radius_m: r } = input, bad = checkBase(rb);
  if (!positive(r)) bad.push(note('radius-not-positive', 'The radius must be greater than 0.', 'radius_m'));
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  if (r < rb) return { status: 'infeasible', diagnostics: [note('below-base-circle', 'There is no involute inside the base circle.', 'radius_m')] };
  // (r - rb)(r + rb) keeps its digits close to the base circle, where r² - rb² would lose them.
  const t = Math.sqrt((r - rb) * (r + rb)) / rb, p = pointAt(rb, t);
  return { status: 'valid', data: { rollAngle_rad: t, x_m: p.x_m, y_m: p.y_m, pressureAngleAtPoint_rad: p.pressureAngleAtPoint_rad, stringLength_m: p.stringLength_m }, diagnostics: [] };
}

/** The input rules shared by every topic that uses an external spur pair (chapter plan, section 10.3). */
function checkPair(input: StandardMeshInput): Diagnostic[] {
  const bad: Diagnostic[] = [], slack = 1e-12; // an angle converted from degrees may miss a limit by one rounding step
  if (!positive(input.module_m)) bad.push(note('module-not-positive', 'The module must be greater than 0.', 'module_m'));
  for (const key of ['z1', 'z2'] as const) {
    const z = input[key];
    if (!Number.isFinite(z)) bad.push(note(`${key}-not-finite`, 'Enter the number of teeth.', key));
    else if (!Number.isInteger(z)) bad.push(note(`${key}-not-integer`, 'A gear has a whole number of teeth.', key));
    else if (z < Z_MIN || z > Z_MAX) bad.push(note(`${key}-out-of-range`, `Use from ${Z_MIN} to ${Z_MAX} teeth.`, key));
  }
  const phi = input.cutterPressureAngle_rad;
  if (!(phi >= PRESSURE_ANGLE_MIN_RAD - slack && phi <= PRESSURE_ANGLE_MAX_RAD + slack)) bad.push(note('pressure-angle-out-of-range', 'Use a pressure angle from 10° to 30°.', 'cutterPressureAngle_rad'));
  const addenda = ['addendumCoefficient1', 'addendumCoefficient2'] as const, low = addenda.filter((k) => !positive(input[k])), high = addenda.filter((k) => positive(input[k]) && input[k] > ADDENDUM_MAX);
  if (low.length) bad.push(note('addendum-not-positive', 'The addendum must be greater than 0.', ...low));
  if (high.length) bad.push(note('addendum-out-of-range', `The addendum can be at most ${ADDENDUM_MAX} modules.`, ...high));
  return bad;
}

/** The line of action of an external pair and the part of it that real teeth use. */
export function solveMesh(input: MeshInput): Outcome<MeshData> {
  const { module_m: m, z1, z2, cutterPressureAngle_rad: phi, addendumCoefficient1: k1, addendumCoefficient2: k2, centreDistance_m: a } = input, bad = checkPair(input);
  if (!positive(a)) bad.push(note('centre-distance-not-positive', 'The centre distance must be greater than 0.', 'centreDistance_m'));
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const rb1 = baseRadius(m, z1, phi), rb2 = baseRadius(m, z2, phi), standard = centreDistance(m, z1, z2, 'external'), near = BAND * m;
  if (a <= rb1 + rb2 + near) return { status: 'infeasible', data: { sumOfBaseRadii_m: rb1 + rb2 }, diagnostics: [note('centres-inside-base-circles', 'The shafts are so close that the base circles touch or overlap. There is no line of action.', 'centreDistance_m')] };
  if (a < standard - near) return { status: 'unsupported', data: { standardCentreDistance_m: standard }, diagnostics: [note('centres-closer-than-standard', 'Teeth of standard thickness would jam. This page does not model that.', 'centreDistance_m')] };
  // The base circles do not change with the centre distance. Their common tangent is the line of action.
  const phiOp = Math.acos((rb1 + rb2) / a), pn1 = rb1 * Math.tan(phiOp), pn2 = rb2 * Math.tan(phiOp), xp = (a * z1) / (z1 + z2);
  const ra1 = tipRadius(m, z1, k1, false), ra2 = tipRadius(m, z2, k2, false);
  // A tip circle cuts the line at sqrt(ra² - rb²) from the tangent point of its own base circle.
  const drivenTip = pn2 - Math.sqrt(ra2 * ra2 - rb2 * rb2), driverTip = Math.sqrt(ra1 * ra1 - rb1 * rb1) - pn1, pb = basePitch(m, phi);
  const line = {
    centres: Math.abs(a - standard) <= near ? 'standard' as const : 'spread' as const,
    operatingPressureAngle_rad: phiOp, pitchPointX_m: xp, omega2OverOmega1: omega2OverOmega1(z1, z2, 'external'),
    operatingPitchRadius1_m: xp, operatingPitchRadius2_m: a - xp, lineOfActionDirection: [Math.sin(phiOp), Math.cos(phiOp)] as const,
    interferencePoint1Distance_m: pn1, interferencePoint2Distance_m: pn2, drivenTipCrossing_m: drivenTip, driverTipCrossing_m: driverTip, basePitch_m: pb,
  };
  const start = Math.max(drivenTip, -pn1), end = Math.min(driverTip, pn2), length = end - start;
  if (length <= near) return { status: 'infeasible', data: line, diagnostics: [note('no-involute-contact', 'The shafts are so far apart that the teeth do not reach each other.', 'centreDistance_m')] };
  const over = length / pb - 1, classification: MeshClassification = Math.abs(over) <= BAND ? 'engagement-at-limit' : over < 0 ? 'teeth-no-longer-engage' : 'engaged';
  return {
    status: 'valid',
    data: {
      ...line, contactStart_m: start, contactEnd_m: end,
      contactStartLimitedBy: drivenTip >= -pn1 ? 'driven-tip-circle' : 'driver-base-circle', contactEndLimitedBy: driverTip <= pn2 ? 'driver-tip-circle' : 'driven-base-circle',
      engagedLength_m: length, validTurnInterval_rad: [start / rb1, end / rb1], classification,
    },
    diagnostics: classification === 'engaged' ? [] : [classification === 'engagement-at-limit'
      ? note(classification, 'One pair lets go at the instant the next arrives.', 'centreDistance_m')
      : note(classification, 'The teeth no longer hand over: for part of each tooth spacing no pair is touching. This pair cannot drive steadily at this centre distance.', 'centreDistance_m')],
  };
}

/** solveMesh on the standard centre distance, which is G01's. */
export function standardMesh(input: StandardMeshInput): Outcome<MeshData> {
  const bad = checkPair(input);
  return bad.length ? { status: 'invalid-input', diagnostics: bad } : solveMesh({ ...input, centreDistance_m: centreDistance(input.module_m, input.z1, input.z2, 'external') });
}

/** One position of one pair of teeth, by the angle the driver has turned since they touched at the pitch point (negative before that). */
export function queryMesh(input: MeshInput, turnFromPitchPoint_rad: number): Outcome<MeshQueryData> {
  const solved = solveMesh(input), turn = turnFromPitchPoint_rad;
  if (solved.status !== 'valid') return { status: solved.status as Exclude<typeof solved.status, 'event-limited'>, diagnostics: solved.diagnostics };
  if (!Number.isFinite(turn)) return { status: 'invalid-input', diagnostics: [note('turn-not-finite', 'Enter the turn of the driver as a number.', 'turnFromPitchPoint_rad')] };
  const d = solved.data, [from, to] = d.validTurnInterval_rad, slack = 1e-12;
  if (turn < from - slack || turn > to + slack) return { status: 'infeasible', diagnostics: [note('pair-not-in-contact', 'These two teeth are not touching here.', 'turnFromPitchPoint_rad')] };
  const u = d.lineOfActionDirection, s = baseRadius(input.module_m, input.z1, input.cutterPressureAngle_rad) * turn, driven = d.omega2OverOmega1 * turn, atPitchPoint = Math.tan(d.operatingPressureAngle_rad);
  return {
    status: 'valid',
    data: { positionAlongLine_m: s, contactPoint_m: [d.pitchPointX_m + s * u[0], s * u[1]], commonNormalDirection: u, driverAngle_rad: turn, drivenAngle_rad: driven + 0, rollAngle1_rad: atPitchPoint + turn, rollAngle2_rad: atPitchPoint + driven },
    diagnostics: [],
  };
}
