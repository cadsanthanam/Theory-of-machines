// G07 science, demonstration level: which kind of gear fits two shafts, and the ratio and one angle of a helical, a bevel and a worm pair.
// SI in, SI out. Equations and input rules: topic SSOT section 2. No React, no drawing.
// Bevel and worm results are sizes only: the direction of rotation depends on the side it is seen from and on the hand, and is not modelled.
// Not modelled either: forces, friction, efficiency, whether a wheel can drive its worm, tooth shape and tooth contact.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, Z_MAX, Z_MIN, centreDistance, omega2OverOmega1, pitchRadius } from '../G01-gear-terminology-ratio/model';

export { CONVENTION_ID, Z_MAX, Z_MIN };
/** A quantity that is not defined for these inputs, with the reason. It is never a zero. */
export type Withheld = Extract<Numeric, { valueSI: null }>;

export type Vec3 = readonly [number, number, number];
export interface Axis { readonly point_m: Vec3; readonly direction: Vec3 }
export interface AxesInput { readonly axis1: Axis; readonly axis2: Axis }
export interface AxesData {
  readonly classification: 'parallel' | 'intersecting' | 'skew';
  /** Shortest distance between the two lines. */
  readonly shaftDistance_m: number;
  /** Angle between the two lines, from 0 to 90 degrees. It does not depend on which way each direction points. */
  readonly angleBetweenLines_rad: number;
}
export interface HelicalInput {
  readonly normalModule_m: number;
  /** Gear 1 is the driver. */
  readonly z1: number;
  readonly z2: number;
  /** Give exactly one of the centre distance and the helix angle. */
  readonly centreDistance_m?: number;
  readonly helixAngle_rad?: number;
  readonly omega1_rad_s?: number;
}
export interface HelicalData {
  readonly classification: 'parallel' | 'spur-limit';
  readonly helixAngle_rad: number;
  readonly centreDistance_m: number;
  readonly transverseModule_m: number;
  readonly pitchDiameter1_m: number;
  readonly pitchDiameter2_m: number;
  /** Withheld for straight teeth, which never repeat along the shaft. */
  readonly axialPitch_m: number | Withheld;
  /** Signed: the gears of this pair turn opposite ways. */
  readonly omega2OverOmega1: number;
  readonly omega2_rad_s?: number;
  readonly smallestCentreDistance_m: number;
  readonly centreDistanceAt45Degrees_m: number;
}
export interface BevelInput { readonly shaftAngle_rad: number; readonly z1: number; readonly z2: number; readonly omega1_rad_s?: number }
export interface BevelData {
  readonly classification: 'intersecting';
  readonly omega2OverOmega1Magnitude: number;
  /** The shaft angle at which the larger gear would become a flat crown gear. */
  readonly largestShaftAngle_rad: number;
  readonly pitchConeAngle1_rad: number;
  readonly pitchConeAngle2_rad: number;
  readonly omega2Magnitude_rad_s?: number;
}
export interface WormInput {
  readonly wormStarts: number;
  readonly wheelTeeth: number;
  readonly omegaWorm_rad_s?: number;
  /** Give both sizes or neither. */
  readonly axialModule_m?: number;
  readonly wormPitchDiameter_m?: number;
  readonly driver?: 'worm' | 'wheel';
}
export interface WormData {
  readonly classification: 'skew';
  readonly omegaWheelOverOmegaWormMagnitude: number;
  readonly omegaWheelMagnitude_rad_s?: number;
  readonly axialPitch_m?: number;
  readonly lead_m?: number;
  readonly leadAngle_rad?: number;
  readonly wheelPitchDiameter_m?: number;
  readonly centreDistance_m?: number;
  /** Worm pitch diameter as a number of axial modules, q. */
  readonly diameterQuotient?: number;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const positive = (x: number) => Number.isFinite(x) && x > 0;
const refuse = (diagnostics: Diagnostic[]) => ({ status: 'invalid-input' as const, diagnostics });

function checkTeeth(z: number, field: string): Diagnostic[] {
  if (!Number.isFinite(z)) return [note('teeth-not-finite', 'Enter the number of teeth.', field)];
  if (!Number.isInteger(z)) return [note('teeth-not-integer', 'A gear has a whole number of teeth.', field)];
  return z < Z_MIN || z > Z_MAX ? [note('teeth-out-of-range', `Use from ${Z_MIN} to ${Z_MAX} teeth.`, field)] : [];
}
const checkSpeed = (w: number | undefined, field: string): Diagnostic[] => (w === undefined || Number.isFinite(w) ? [] : [note('speed-not-finite', 'Enter the input speed as a number.', field)]);
const checkModule = (m: number, field: string): Diagnostic[] => (positive(m) ? [] : [note('module-not-positive', 'The module must be greater than 0.', field)]);

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: Vec3) => Math.hypot(...a);
/** Sine of the angle below which two axes count as parallel, and the part of their spacing below which they count as meeting. */
const AXES_BAND = 1e-9;

/** How two shafts lie: parallel, meeting at a point, or crossing without meeting. This decides the kind of gear. */
export function classifyAxes({ axis1, axis2 }: AxesInput): Outcome<AxesData> {
  const bad: Diagnostic[] = [];
  for (const [field, axis] of [['axis1', axis1], ['axis2', axis2]] as const) {
    if (![...axis.point_m, ...axis.direction].every(Number.isFinite)) bad.push(note('axis-not-finite', 'Every coordinate of a shaft must be a number.', field));
    else if (size(axis.direction) === 0) bad.push(note('axis-direction-zero', 'The direction of a shaft cannot be zero.', field));
  }
  if (bad.length) return refuse(bad);
  const unit = (v: Vec3): Vec3 => { const n = size(v); return [v[0] / n, v[1] / n, v[2] / n]; };
  const u1 = unit(axis1.direction), u2 = unit(axis2.direction), normal = cross(u1, u2), sine = size(normal);
  const between: Vec3 = [axis2.point_m[0] - axis1.point_m[0], axis2.point_m[1] - axis1.point_m[1], axis2.point_m[2] - axis1.point_m[2]], spacing = size(between);
  const angleBetweenLines_rad = Math.atan2(sine, Math.abs(dot(u1, u2)));
  if (sine <= AXES_BAND) {
    const shaftDistance_m = size(cross(between, u1));
    if (shaftDistance_m <= AXES_BAND * spacing) return { status: 'unsupported', diagnostics: [note('axes-coincide', 'Both shafts lie on the same line, so no pair of gears can join them directly.', 'axis1', 'axis2')] };
    return { status: 'valid', data: { classification: 'parallel', shaftDistance_m, angleBetweenLines_rad }, diagnostics: [] };
  }
  const gap = Math.abs(dot(between, normal)) / sine, meet = gap <= AXES_BAND * spacing;
  return { status: 'valid', data: { classification: meet ? 'intersecting' : 'skew', shaftDistance_m: gap, angleBetweenLines_rad }, diagnostics: [] };
}

/** Helical pair on parallel shafts, from its centre distance or from its helix angle. */
export function solveHelical(input: HelicalInput): Outcome<HelicalData> {
  const { normalModule_m: mn, z1, z2, centreDistance_m: a, helixAngle_rad: given, omega1_rad_s: w1 } = input;
  const bad = [...checkModule(mn, 'normalModule_m'), ...checkTeeth(z1, 'z1'), ...checkTeeth(z2, 'z2'), ...checkSpeed(w1, 'omega1_rad_s')];
  if ((a === undefined) === (given === undefined)) bad.push(note('needs-distance-or-helix-angle', 'Give either the centre distance or the helix angle, and not both.', 'centreDistance_m', 'helixAngle_rad'));
  else if (a !== undefined && !positive(a)) bad.push(note('centre-distance-not-positive', 'The centre distance must be greater than 0.', 'centreDistance_m'));
  else if (given !== undefined && !(given >= 0 && given < Math.PI / 2)) bad.push(note('helix-angle-out-of-range', 'The helix angle must be at least 0° and less than 90°.', 'helixAngle_rad'));
  if (bad.length) return refuse(bad);
  // With straight teeth the pair is a spur pair of module mn. Tilting the teeth makes both pitch diameters larger by 1/cos(beta).
  const spur = centreDistance(mn, z1, z2, 'external'), limit = { smallestCentreDistance_m: spur, centreDistanceAt45Degrees_m: spur / Math.cos(Math.PI / 4) };
  if (a !== undefined && a < spur * (1 - 1e-12)) return { status: 'infeasible', data: limit, diagnostics: [note('centre-distance-too-small', `These gears cannot be brought closer than ${Number((spur * 1000).toFixed(2))} mm.`, 'centreDistance_m')] };
  const straight = a === undefined ? given === 0 : a <= spur * (1 + 1e-12); // one rounding step either side of the spur distance is the spur distance
  const beta = straight ? 0 : a === undefined ? given! : Math.acos(spur / a);
  const mt = mn / Math.cos(beta), ratio = omega2OverOmega1(z1, z2, 'external');
  return {
    status: 'valid', diagnostics: [],
    data: {
      classification: straight ? 'spur-limit' : 'parallel', helixAngle_rad: beta, centreDistance_m: a ?? centreDistance(mt, z1, z2, 'external'),
      transverseModule_m: mt, pitchDiameter1_m: 2 * pitchRadius(mt, z1), pitchDiameter2_m: 2 * pitchRadius(mt, z2),
      axialPitch_m: straight ? { valueSI: null, unitSI: 'm', status: 'singular', reason: 'Straight teeth run along the shaft, so they never repeat along it.' } : (Math.PI * mn) / Math.sin(beta),
      omega2OverOmega1: ratio, ...(w1 === undefined ? {} : { omega2_rad_s: ratio * w1 + 0 }), ...limit, // + 0 turns -0 into 0 for a driver at rest
    },
  };
}

/** Bevel pair on shafts that meet: two pitch cones with one common point and one common line. */
export function solveBevel(input: BevelInput): Outcome<BevelData> {
  const { shaftAngle_rad: sigma, z1, z2, omega1_rad_s: w1 } = input;
  const bad = [...checkTeeth(z1, 'z1'), ...checkTeeth(z2, 'z2'), ...checkSpeed(w1, 'omega1_rad_s')];
  if (!(sigma > 0 && sigma < Math.PI)) bad.push(note('shaft-angle-out-of-range', 'The shaft angle must be between 0° and 180°.', 'shaftAngle_rad'));
  if (bad.length) return refuse(bad);
  // Two arguments, because z2/z1 + cos(sigma) is negative when gear 1 would have a cone angle above 90 degrees.
  const cone = (own: number, other: number) => Math.atan2(Math.sin(sigma), other / own + Math.cos(sigma));
  const omega2OverOmega1Magnitude = z1 / z2, largestShaftAngle_rad = Math.acos(-Math.min(z1, z2) / Math.max(z1, z2)), g1 = cone(z1, z2), g2 = cone(z2, z1);
  if (Math.max(g1, g2) >= Math.PI / 2 - 1e-9) return { status: 'unsupported', data: { omega2OverOmega1Magnitude, largestShaftAngle_rad }, diagnostics: [note('crown-or-internal-bevel-not-modelled', 'At this angle the larger gear would have to be a flat gear or an internal bevel gear, which this page does not show.', 'shaftAngle_rad')] };
  return { status: 'valid', diagnostics: [], data: { classification: 'intersecting', omega2OverOmega1Magnitude, largestShaftAngle_rad, pitchConeAngle1_rad: g1, pitchConeAngle2_rad: g2, ...(w1 === undefined ? {} : { omega2Magnitude_rad_s: omega2OverOmega1Magnitude * Math.abs(w1) }) } };
}

/** Worm and wheel on crossed shafts at 90 degrees. The worm drives. */
export function solveWorm(input: WormInput): Outcome<WormData> {
  const { wormStarts: starts, wheelTeeth: z, omegaWorm_rad_s: w, axialModule_m: mx, wormPitchDiameter_m: d, driver = 'worm' } = input;
  const bad: Diagnostic[] = [];
  if (!Number.isFinite(starts)) bad.push(note('starts-not-finite', 'Enter the number of starts.', 'wormStarts'));
  else if (!Number.isInteger(starts)) bad.push(note('starts-not-integer', 'A worm has a whole number of starts.', 'wormStarts'));
  else if (starts < 1 || starts > Z_MAX) bad.push(note('starts-out-of-range', `Use from 1 to ${Z_MAX} starts.`, 'wormStarts'));
  bad.push(...checkTeeth(z, 'wheelTeeth'), ...checkSpeed(w, 'omegaWorm_rad_s'));
  if ((mx === undefined) !== (d === undefined)) bad.push(note('worm-size-incomplete', 'Give both the axial module and the pitch diameter of the worm, or neither.', mx === undefined ? 'wormPitchDiameter_m' : 'axialModule_m'));
  if (mx !== undefined) bad.push(...checkModule(mx, 'axialModule_m'));
  if (d !== undefined && !positive(d)) bad.push(note('worm-diameter-not-positive', 'The pitch diameter of the worm must be greater than 0.', 'wormPitchDiameter_m'));
  if (driver !== 'worm' && driver !== 'wheel') bad.push(note('driver-unknown', 'The driver must be the worm or the wheel.', 'driver'));
  if (bad.length) return refuse(bad);
  if (driver === 'wheel') return { status: 'unsupported', diagnostics: [note('wheel-driving-worm-not-modelled', 'Whether a worm can be driven from the wheel depends on friction, which this page does not model.', 'driver')] };
  const ratio = starts / z, base: WormData = { classification: 'skew', omegaWheelOverOmegaWormMagnitude: ratio, ...(w === undefined ? {} : { omegaWheelMagnitude_rad_s: ratio * Math.abs(w) }) };
  if (mx === undefined || d === undefined) return { status: 'valid', data: base, diagnostics: [] };
  const axialPitch_m = Math.PI * mx, lead_m = starts * axialPitch_m, wheelPitchDiameter_m = 2 * pitchRadius(mx, z);
  return { status: 'valid', diagnostics: [], data: { ...base, axialPitch_m, lead_m, leadAngle_rad: Math.atan(lead_m / (Math.PI * d)), wheelPitchDiameter_m, centreDistance_m: (d + wheelPitchDiameter_m) / 2, diameterQuotient: d / mx } };
}
