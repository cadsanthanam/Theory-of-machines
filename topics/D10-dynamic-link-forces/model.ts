// D10 science: inverse dynamics of the four-bar for given masses, inertias, weight and a couple on the rocker, at a steady crank speed: the
// inertia force and couple of each link, the pin forces, the driving torque, the power balance and the force of the links on the frame.
// Equations, states and input rules: topic SSOT section 2. The pose is M03's, the speeds K01's and the accelerations K05's; none is solved
// again here. Frame K-xy-ccw-v1; F_ij is the force of link i on link j. SI in, SI out. No React, no drawing.
import type { Diagnostic, Failure, Numeric, Outcome } from '../../src/shared/scientific-run';
import { rigInput, rockerStopAngles, velocitiesAt } from '../K01-relative-velocity-four-bar/model';
import { accelerationsAt } from '../K05-four-bar-acceleration/model';
import { queryAt, validateInput } from '../M03-four-bar/model';

export const CONVENTION_ID = 'D10-forces-v1';
export const MODEL_ID = 'd10-four-bar-inverse-dynamics';
export const MODEL_VERSION = '0.1.0';
export const STANDARD_GRAVITY_M_S2 = 9.80665;
export const CRANK_SPEED_MAX_RAD_S = 1000;
export const MASS_MAX_KG = 10;
export const LOAD_COUPLE_MAX_NM = 20;
/** Samples of the drawn curve over a turn, and the finer grid of the extremes and the mean. */
export const CURVE_INTERVALS = 360;
export const EXTREME_INTERVALS = 3600;

export type Vec = readonly [number, number];
export interface D10Params {
  readonly crankM: number; readonly couplerM: number; readonly rockerM: number; readonly frameM: number;
  readonly branch: 1;
  /** Zero is the slow-turning limit. */
  readonly crankSpeedRadPerS: number;
  readonly crankMassKg: number;
  readonly couplerMassKg: number; readonly couplerInertiaKgM2: number;
  readonly rockerMassKg: number; readonly rockerInertiaKgM2: number;
  readonly plane: 'horizontal' | 'vertical';
  readonly rockerLoadCoupleNm: number;
}

export interface Force {
  readonly vectorN: Vec;
  readonly sizeN: number;
  /** From +x, counter-clockwise; a zero force has no direction. */
  readonly directionRad: Numeric;
}
export interface D10Query {
  readonly crankAngleRad: number;
  readonly A: Vec; readonly B: Vec; readonly G3: Vec; readonly G4: Vec;
  readonly omega3: number; readonly omega4: number;
  /** K01's speed ratios, also in the slow-turning limit. */
  readonly omega3OverOmega2: number; readonly omega4OverOmega2: number;
  readonly alpha3: number; readonly alpha4: number;
  readonly vB: Vec; readonly vG3: Vec; readonly vG4: Vec;
  readonly aB: Vec; readonly aG3: Vec; readonly aG4: Vec;
  /** Pin A, from which a_G3 = (a_A + a_B) / 2. */
  readonly aA: Vec;
  /** The weight of each moving link, m g; zero when the linkage lies flat. */
  readonly weights: { readonly crank: Vec; readonly coupler: Vec; readonly rocker: Vec };
  /** The four parts of the rate of kinetic energy: m a_G · v_G and I α ω of the coupler and of the rocker. */
  readonly powerTermsW: { readonly couplerMoving: number; readonly couplerTurning: number; readonly rockerMoving: number; readonly rockerTurning: number };
  readonly inertiaForce3: Force; readonly inertiaForce4: Force;
  readonly inertiaCouple3Nm: number; readonly inertiaCouple4Nm: number;
  readonly F12: Force; readonly F32: Force; readonly F23: Force; readonly F43: Force; readonly F34: Force; readonly F14: Force;
  readonly torqueNm: number;
  readonly kineticEnergyRateW: number; readonly weightPowerW: number; readonly loadPowerW: number; readonly torquePowerW: number;
  /** T from the power balance, or from virtual work in the slow-turning limit: a check of `torqueNm`. */
  readonly torqueByPowerNm: number;
  /** The weights and the inertia forces, as the links press on the frame. */
  readonly frameForce: Force;
  /** u × w of the two moment equations, u = B − O4, w = B − A; zero with coupler and rocker in one line. */
  readonly determinantM2: number;
}

export interface Extreme { readonly angleRad: number; readonly torqueNm: number }
export type PinName = 'F12' | 'F32' | 'F43' | 'F14';
const PINS: readonly PinName[] = ['F12', 'F32', 'F43', 'F14'];
export interface D10Turn {
  readonly curve: readonly Extreme[];
  readonly greatest: Extreme | null;
  readonly least: Extreme | null;
  readonly meanTorqueNm: Numeric;
  readonly rockerStopsRad: readonly number[];
  /** The angle the rocker swings through between its two stops; null without two stops. */
  readonly rockerSwingRad: number | null;
  /** The work the load couple takes while the rocker swings once from stop to stop, |M4| times the swing; null without two stops. */
  readonly loadWorkPerSwingJ: number | null;
  /** The greatest size of each pin force over the angles of the 0.1° grid that were solved, and where; null if none was. */
  readonly peakPins: Readonly<Record<PinName, { readonly angleRad: number; readonly sizeN: number } | null>>;
  /** 2π for a whole turn; less where the turn meets an angle without forces. */
  readonly lastGoodAngleRad: number | null;
}
export interface D10Run { readonly params: D10Params; readonly turn: D10Turn }

export const SENTENCES = {
  cannotAssemble: 'There are no link forces here, because the linkage cannot be put together at this crank angle.',
  inLine: 'Here the coupler and the rocker are in one line. The pin forces at B and at the rocker\'s fixed pivot have no single value, so they are not drawn.',
  negativeMass: 'A mass cannot be less than zero. Enter zero for a link you want to treat as weightless.',
  inertiaWithoutMass: 'A link with no mass has no inertia. Set its inertia to zero, or give it a mass.',
  negativeInertia: 'An inertia cannot be less than zero.',
  inertiaTooLarge: 'This inertia is larger than a link of this mass and length can have. Check the units: kg·m².',
  plane: 'Choose horizontal or vertical.',
  angle: 'The crank angle must be from 0° to 360°.',
  nothing: 'With no mass and no load, the links carry no force and the crank needs no torque.',
  slowNothing: 'Turning very slowly in a horizontal plane with no load, the links carry no force and the crank needs no torque.',
  stop: 'The rocker stops here and turns back.',
  slowStop: 'Here the crank and the coupler are in one line. The load is carried by the pins, and the crank needs no torque.',
  zeroForce: 'Not defined: a force of zero has no direction.',
} as const;
export const slowSentence = (load: boolean, weights: boolean): string =>
  `Turning very slowly, the links need no force to speed them up. Only the ${[load ? 'load' : '', weights ? 'weights' : ''].filter(Boolean).join(' and the ')} act${load && weights ? '' : 's'}.`;

const valid = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
const failed = (status: Failure, unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status, reason });
const note = (code: string, message: string, fields: string[] = []): Diagnostic => ({ code, message, fields });

// ------------------------------------------------------------------------------------------------------------------------ Single body (2.4.9)
/** I = m L²/12 of a slender uniform bar about its middle. */
export const slenderBarInertiaKgM2 = (massKg: number, lengthM: number): number => (massKg * lengthM * lengthM) / 12;
/** ΣF = m a_G and ΣM_G = I_G α for one body, and the inertia force and couple that balance them. */
export function singleBody(massKg: number, accelerationMS2: Vec, inertiaKgM2: number, angularAccelerationRadS2: number) {
  const netForceN: Vec = [massKg * accelerationMS2[0], massKg * accelerationMS2[1]];
  const netMomentNm = inertiaKgM2 * angularAccelerationRadS2;
  const inertiaForceN: Vec = [-netForceN[0] + 0, -netForceN[1] + 0];
  return { netForceN, netMomentNm, inertiaForceN, inertiaCoupleNm: -netMomentNm + 0 };
}

// ---------------------------------------------------------------------------------------------------------------------------------- Input rules
const LENGTH_KEYS = ['crankM', 'couplerM', 'rockerM', 'frameM'] as const;
const KEYS = [...LENGTH_KEYS, 'branch', 'crankSpeedRadPerS', 'crankMassKg', 'couplerMassKg', 'couplerInertiaKgM2', 'rockerMassKg', 'rockerInertiaKgM2', 'plane', 'rockerLoadCoupleNm'];

/** K01's lengths are in millimetres; a length within rounding of a whole one is that whole one. */
const millimetres = (lengthM: number) => { const mm = lengthM * 1000, whole = Math.round(mm); return Math.abs(mm - whole) < 1e-9 ? whole : mm; };
const lengthsMm = (p: D10Params): [number, number, number, number] => [millimetres(p.crankM), millimetres(p.couplerM), millimetres(p.rockerM), millimetres(p.frameM)];

/** The inputs as a sentence names them. */
const INPUT_NAMES: Readonly<Record<string, string>> = {
  crankM: 'the crank length', couplerM: 'the coupler length', rockerM: 'the rocker length', frameM: 'the frame length', branch: 'the assembly of the linkage',
  crankSpeedRadPerS: 'the crank speed', crankMassKg: 'the crank mass', couplerMassKg: 'the coupler mass', couplerInertiaKgM2: 'the inertia of the coupler',
  rockerMassKg: 'the rocker mass', rockerInertiaKgM2: 'the inertia of the rocker', rockerLoadCoupleNm: 'the load couple on the rocker',
};
export function validateD10Params(raw: unknown): { ok: true; value: D10Params } | { ok: false; diagnostics: Diagnostic[] } {
  const bad: Diagnostic[] = [];
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, diagnostics: [note('d10.not-valid', 'Enter a number for each input.', ['parameters'])] };
  const p = raw as Record<string, unknown>;
  for (const key of Object.keys(p)) if (!KEYS.includes(key)) bad.push(note('d10.not-valid', 'This input is not one the model takes.', [key]));
  for (const key of KEYS) {
    if (key === 'plane') { if (p.plane !== 'horizontal' && p.plane !== 'vertical') bad.push(note('d10.not-valid', SENTENCES.plane, [key])); }
    else if (typeof p[key] !== 'number' || !Number.isFinite(p[key])) bad.push(note('d10.not-valid', `Enter a number for ${INPUT_NAMES[key]}.`, [key]));
  }
  if (bad.length) return { ok: false, diagnostics: bad };
  const v = p as unknown as D10Params;
  const range = (key: keyof D10Params, value: number, low: number, high: number, unit: string) => {
    if (value < low || value > high) bad.push(note('d10.out-of-range', `Choose a ${key} from ${low} to ${high}${unit && ` ${unit}`}.`, [key]));
  };
  range('branch', v.branch, 1, 1, '');
  range('crankSpeedRadPerS', v.crankSpeedRadPerS, -CRANK_SPEED_MAX_RAD_S, CRANK_SPEED_MAX_RAD_S, 'rad/s');
  range('rockerLoadCoupleNm', v.rockerLoadCoupleNm, -LOAD_COUPLE_MAX_NM, LOAD_COUPLE_MAX_NM, 'N·m');
  for (const key of ['crankMassKg', 'couplerMassKg', 'rockerMassKg'] as const) {
    if (v[key] < 0) bad.push(note('d10.mass-negative', SENTENCES.negativeMass, [key]));
    else range(key, v[key], 0, MASS_MAX_KG, 'kg');
  }
  for (const [key, massKg, lengthM] of [['couplerInertiaKgM2', v.couplerMassKg, v.couplerM], ['rockerInertiaKgM2', v.rockerMassKg, v.rockerM]] as const) {
    const inertia = v[key];
    if (inertia < 0) bad.push(note('d10.inertia-negative', SENTENCES.negativeInertia, [key]));
    else if (massKg === 0 && inertia > 0) bad.push(note('d10.inertia-without-mass', SENTENCES.inertiaWithoutMass, [key]));
    else if (massKg > 0 && inertia > ((massKg * lengthM * lengthM) / 4) * (1 + 1e-12)) bad.push(note('d10.inertia-too-large', SENTENCES.inertiaTooLarge, [key]));
  }
  // The four lengths are K01's and M03's to judge. K01 gives a message and no code.
  const message = validateInput(rigInput(lengthsMm(v)));
  if (message) bad.push(note('K01.invalid-input', message, [...LENGTH_KEYS]));
  return bad.length ? { ok: false, diagnostics: bad } : { ok: true, value: v };
}

// ---------------------------------------------------------------------------------------------------------------------------------------- Query
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]];
const scale = (s: number, v: Vec): Vec => [s * v[0] + 0, s * v[1] + 0];
const cross = (p: Vec, q: Vec): number => p[0] * q[1] - p[1] * q[0];
const dot = (p: Vec, q: Vec): number => p[0] * q[0] + p[1] * q[1];
/** A force this small is rounding, and has no direction. */
const NO_FORCE_N = 1e-12;
function force(vectorN: Vec): Force {
  const sizeN = Math.hypot(vectorN[0], vectorN[1]);
  return { vectorN, sizeN, directionRad: sizeN <= NO_FORCE_N ? failed('unsupported', 'rad', SENTENCES.zeroForce) : valid(Math.atan2(vectorN[1], vectorN[0]), 'rad') };
}

/** The moment equations of the rocker about O4 and the coupler about A, u × F43 = k1 and w × F43 = k2, with every term of them. */
export interface RockerFirstTerms {
  /** Weight plus inertia force on the coupler and on the rocker. */
  readonly P3: Vec; readonly P4: Vec;
  /** All couples on the coupler, and on the rocker (with the load). */
  readonly C3: number; readonly C4: number;
  /** O4, and the arrows from O4 to B, from A to B, from A to G3 and from O4 to G4, in metres. */
  readonly O4: Vec; readonly u: Vec; readonly w: Vec; readonly G3: Vec; readonly G4: Vec;
  readonly crossG3: number; readonly crossG4: number; readonly k1: number; readonly k2: number;
  /** D = u × w, and the two numerators: F43 = (nx, ny) / D. */
  readonly D: number; readonly nx: number; readonly ny: number;
}
function momentTerms(frameM: number, A: Vec, B: Vec, atG3: Vec, atG4: Vec, P3: Vec, P4: Vec, couple3: number, couple4: number, loadNm: number): RockerFirstTerms {
  const O4: Vec = [frameM, 0], u = sub(B, O4), w = sub(B, A), G3 = sub(atG3, A), G4 = sub(atG4, O4);
  const crossG3 = cross(G3, P3), crossG4 = cross(G4, P4), k1 = crossG4 + couple4 + loadNm, k2 = -(crossG3 + couple3);
  return { P3, P4, C3: couple3, C4: couple4 + loadNm, O4, u, w, G3, G4, crossG3, crossG4, k1, k2, D: cross(u, w), nx: k1 * w[0] - u[0] * k2, ny: k1 * w[1] - u[1] * k2 };
}
/** The same terms for one solved crank angle, for the worked solutions that write them out. */
export function rockerFirstTerms(params: D10Params, q: D10Query): RockerFirstTerms {
  const P3 = add(q.weights.coupler, q.inertiaForce3.vectorN), P4 = add(q.weights.rocker, q.inertiaForce4.vectorN);
  return momentTerms(params.frameM, q.A, q.B, q.G3, q.G4, P3, P4, q.inertiaCouple3Nm, q.inertiaCouple4Nm, params.rockerLoadCoupleNm);
}

/** Everything at one crank angle, for inputs already checked. */
function solveAt(p: D10Params, angle: number): Outcome<D10Query> {
  const lengths = lengthsMm(p), omega2 = p.crankSpeedRadPerS, reference = omega2 || 1;
  const speeds = velocitiesAt(lengths, angle, reference), rates = accelerationsAt(lengths, angle, reference);
  const status = speeds.status !== 'valid' ? speeds.status : rates.status;
  if (status === 'infeasible') return { status: 'infeasible', diagnostics: [note('K01.infeasible', SENTENCES.cannotAssemble)] };
  if (status === 'singular') return { status: 'singular', diagnostics: [note('K01.singular', SENTENCES.inLine)] };
  if (status !== 'valid') return { status: 'invalid-input', diagnostics: [note('K01.invalid-input', speeds.message ?? rates.message ?? '')] };
  const pose = queryAt(rigInput(lengths), angle);
  const A: Vec = [pose.A![0] / 1000, pose.A![1] / 1000], B: Vec = [pose.B![0] / 1000, pose.B![1] / 1000], O4: Vec = [lengths[3] / 1000, 0];
  const G3 = scale(0.5, add(A, B)), G4 = scale(0.5, add(O4, B));
  // Speeds scale with ω2 and, at a steady crank speed, accelerations with ω2²; in the slow-turning limit both are nothing.
  const speed = omega2 / reference, rate = speed * speed;
  const omega3 = speeds.omega3! * speed + 0, omega4 = speeds.omega4! * speed + 0;
  const alpha3 = rates.alpha3! * rate + 0, alpha4 = rates.alpha4! * rate + 0;
  const vB = scale(speed, speeds.vB!), vG3 = scale(speed, speeds.vP!), vG4 = scale(0.5, vB);
  const aA = scale(rate, rates.aA!), aB = scale(rate, rates.aB!), aG3 = scale(rate / 2, add(rates.aA!, rates.aB!)), aG4 = scale(0.5, aB);

  const { couplerMassKg: m3, rockerMassKg: m4, crankMassKg: m2, couplerInertiaKgM2: I3, rockerInertiaKgM2: I4, rockerLoadCoupleNm: M4 } = p;
  const g: Vec = [0, p.plane === 'vertical' ? -STANDARD_GRAVITY_M_S2 : 0];
  const inertiaForce3 = scale(-m3, aG3), inertiaForce4 = scale(-m4, aG4);
  const couple3 = -I3 * alpha3 + 0, couple4 = -I4 * alpha4 + 0;
  const P3 = add(scale(m3, g), inertiaForce3), P4 = add(scale(m4, g), inertiaForce4);
  // Rocker about O4, then coupler about A: u × F43 = k1 and w × F43 = k2.
  const { D, nx, ny } = momentTerms(p.frameM, A, B, G3, G4, P3, P4, couple3, couple4, M4);
  const F43: Vec = [nx / D + 0, ny / D + 0];
  const F14 = sub(F43, P4), F32 = add(F43, P3), F12 = sub(scale(-1, F32), scale(m2, g));
  const torque = -cross(A, F32) + 0;

  const kinetic = m3 * dot(aG3, vG3) + I3 * alpha3 * omega3 + m4 * dot(aG4, vG4) + I4 * alpha4 * omega4 + 0;
  const weight = m3 * dot(g, vG3) + m4 * dot(g, vG4) + 0;
  const load = M4 * omega4 + 0;
  // Virtual work with the speed ratios in the slow-turning limit.
  const byPower = omega2 !== 0
    ? (kinetic - load - weight) / omega2
    : -(M4 * speeds.omega4!) - (m3 * dot(g, speeds.vP!) + m4 * dot(g, scale(0.5, speeds.vB!))) + 0;

  const diagnostics: Diagnostic[] = [];
  const masses = m2 + m3 + m4 > 0;
  if (!masses && M4 === 0) diagnostics.push(note('d10.nothing-to-carry', SENTENCES.nothing));
  else if (omega2 === 0) {
    const weights = p.plane === 'vertical' && masses;
    diagnostics.push(M4 === 0 && !weights ? note('d10.nothing-to-carry', SENTENCES.slowNothing) : note('d10.slow-turning', slowSentence(M4 !== 0, weights)));
  }
  if (Math.abs(speeds.omega4! / reference) <= 1e-9) {
    diagnostics.push(note('d10.rocker-stop', SENTENCES.stop));
    if (omega2 === 0 && p.plane === 'horizontal' && M4 !== 0) diagnostics.push(note('d10.rocker-stop-load', SENTENCES.slowStop));
  }

  const data: D10Query = {
    crankAngleRad: angle, A, B, G3, G4, omega3, omega4,
    omega3OverOmega2: speeds.omega3! / reference, omega4OverOmega2: speeds.omega4! / reference,
    alpha3, alpha4, vB, vG3, vG4, aB, aG3, aG4, aA,
    weights: { crank: scale(m2, g), coupler: scale(m3, g), rocker: scale(m4, g) },
    powerTermsW: { couplerMoving: m3 * dot(aG3, vG3) + 0, couplerTurning: I3 * alpha3 * omega3 + 0, rockerMoving: m4 * dot(aG4, vG4) + 0, rockerTurning: I4 * alpha4 * omega4 + 0 },
    inertiaForce3: force(inertiaForce3), inertiaForce4: force(inertiaForce4), inertiaCouple3Nm: couple3, inertiaCouple4Nm: couple4,
    F12: force(F12), F32: force(F32), F23: force(scale(-1, F32)), F43: force(F43), F34: force(scale(-1, F43)), F14: force(F14),
    torqueNm: torque, kineticEnergyRateW: kinetic, weightPowerW: weight, loadPowerW: load, torquePowerW: torque * omega2 + 0, torqueByPowerNm: byPower,
    frameForce: force(scale(-1, add(F12, F14))),
    determinantM2: D,
  };
  return { status: 'valid', data, diagnostics };
}

/** The forces at one crank angle of a run, 0 to 2π. */
export function d10Query(run: Pick<D10Run, 'params'>, crankAngleRad: number): Outcome<D10Query> {
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [note('d10.not-valid', 'Enter a number for the crank angle.', ['crankAngleRad'])] };
  if (crankAngleRad < 0 || crankAngleRad > 2 * Math.PI) return { status: 'unsupported', diagnostics: [note('d10.angle-out-of-range', SENTENCES.angle, ['crankAngleRad'])] };
  const checked = validateD10Params(run.params);
  return checked.ok ? solveAt(checked.value, crankAngleRad) : { status: 'invalid-input', diagnostics: checked.diagnostics };
}

/**
 * The crank speed at which, at one crank angle, the torque of the inertia alone is as large as the torque of the weights alone: the weights of the
 * upright linkage turned very slowly, the inertia of the flat one, which grows with the square of the speed (2.4.6). The load is left out of both.
 */
export function equalTorqueSpeed(params: D10Params, crankAngleRad: number): Numeric {
  const only = (change: Partial<D10Params>) => d10Query({ params: { ...params, rockerLoadCoupleNm: 0, ...change } }, crankAngleRad);
  const weights = only({ plane: 'vertical', crankSpeedRadPerS: 0 }), unit = only({ plane: 'horizontal', crankSpeedRadPerS: 1 });
  if (weights.status !== 'valid' || unit.status !== 'valid') return failed((weights.status === 'valid' ? unit.status : weights.status) as Failure, 'rad/s', weights.diagnostics[0]?.message ?? unit.diagnostics[0]?.message ?? '');
  const atRest = Math.abs((weights.data as D10Query).torqueNm), atOne = Math.abs((unit.data as D10Query).torqueNm);
  if (atRest <= NO_FORCE_N || atOne <= NO_FORCE_N) return failed('unsupported', 'rad/s', 'Not defined: at this angle the weights or the inertia ask for no torque.');
  return valid(Math.sqrt(atRest / atOne), 'rad/s');
}

// ------------------------------------------------------------------------------------------------------------------------------------------ Run
/** The angle between the rocker's two stopped positions, from K01's stop angles and M03's poses. */
function swingBetween(lengths: ReturnType<typeof lengthsMm>, stops: readonly number[]): number | null {
  if (stops.length !== 2) return null;
  const [a, b] = stops.map((angle) => {
    const B = queryAt(rigInput(lengths), angle).B!;
    return Math.atan2(B[1], B[0] - lengths[3]);
  });
  return Math.abs(Math.atan2(Math.sin(b! - a!), Math.cos(b! - a!)));
}
/** One turn of the crank: the torque curve on 1° steps, its extremes and mean on 0.1° steps, and the rocker stops. */
export function d10Run(params: D10Params): Outcome<D10Run> {
  const checked = validateD10Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, curve: Extreme[] = [];
  let greatest: Extreme | null = null, least: Extreme | null = null, sum = 0, last: number | null = null;
  let stopped: { status: Failure; diagnostics: Diagnostic[] } | null = null;
  const peakPins: Record<PinName, { angleRad: number; sizeN: number } | null> = { F12: null, F32: null, F43: null, F14: null };
  const perSample = EXTREME_INTERVALS / CURVE_INTERVALS;
  for (let i = 0; i <= EXTREME_INTERVALS; i++) {
    const angleRad = i === EXTREME_INTERVALS ? 2 * Math.PI : (i * 2 * Math.PI) / EXTREME_INTERVALS;
    const outcome = solveAt(p, angleRad);
    if (outcome.status !== 'valid') { stopped = { status: outcome.status as Failure, diagnostics: outcome.diagnostics }; break; }
    const sample: Extreme = { angleRad, torqueNm: (outcome.data as D10Query).torqueNm };
    last = angleRad;
    if (i % perSample === 0) curve.push(sample);
    if (i === EXTREME_INTERVALS) continue;
    for (const pin of PINS) {
      const sizeN = (outcome.data as D10Query)[pin].sizeN, held = peakPins[pin];
      if (!held || sizeN > held.sizeN) peakPins[pin] = { angleRad, sizeN };
    }
    sum += sample.torqueNm;
    if (!greatest || sample.torqueNm > greatest.torqueNm) greatest = sample;
    if (!least || sample.torqueNm < least.torqueNm) least = sample;
  }
  const lengths = lengthsMm(p), stops = rockerStopAngles(lengths), swing = swingBetween(lengths, stops);
  const turn: D10Turn = {
    curve, greatest, least, lastGoodAngleRad: last,
    meanTorqueNm: stopped ? failed('event-limited' as Failure, 'N m', 'Not defined: the turn does not go all the way round.') : valid(sum / EXTREME_INTERVALS, 'N m'),
    rockerStopsRad: stops, rockerSwingRad: swing, loadWorkPerSwingJ: swing === null ? null : Math.abs(p.rockerLoadCoupleNm) * swing, peakPins,
  };
  const data: D10Run = { params: p, turn };
  if (!stopped) return { status: 'valid', data, diagnostics: [] };
  const where = last === null ? 0 : (last * 180) / Math.PI;
  const diagnostics = stopped.diagnostics.map((d) => ({ ...d, message: `The turn stops at ${where.toFixed(1)}°: ${d.message}` }));
  return last === null ? { status: stopped.status, data, diagnostics } : { status: 'event-limited', data, diagnostics };
}
