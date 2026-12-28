// D12 view: the cases of the three activities, their sentences, and the drawing geometry in two plane views. Every couple, direction,
// force and rate comes from model.ts; this file places, rounds and words. Axes: x forward, y to port, z up.
import { RAD_S_PER_REV_MIN, queryWheel, solveVehicle, solveWheel } from './model';
import type { PrecessionAxis, SpinSense, Tendency, Vec3, VehicleInput, VehicleRun, WheelInput, WheelRun } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

export const radPerS = (rpm: number): number => rpm * RAD_S_PER_REV_MIN;
/** Three significant figures, with a true minus sign and a space before the last three digits of a number of five or more digits. */
export function sig3(x: number): string {
  if (Math.abs(x) < 1e-12) return '0'; // nothing, or the rounding left over from a cosine of a right angle
  const r = Number(Math.abs(x).toPrecision(3)), digits = Math.max(0, 2 - Math.floor(Math.log10(r)));
  let s = r.toFixed(digits);
  if (r >= 10000) s = s.replace(/(\d)(?=\d{3}(?!\d))/, '$1 ');
  return (x < 0 ? '−' : '') + s;
}
export const axisName = (a: string): string => a.replace('-', '−');
export function dataOf<T>(r: Outcome<T>): T {
  if (r.status !== 'valid') throw new Error('D12 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

// ── Activity 1: the wheel on its stand ───────────────────────────────────────────────────────────────────────────────────
export const SPINS_RPM = [1500, 3000, 6000] as const;
export type SpinRpm = (typeof SPINS_RPM)[number];
export const wheel = (rpm: number, spinSense: SpinSense = 1): WheelInput => ({ wheelMassKg: 1.2, radiusOfGyrationM: 0.0424264068711928, pivotDistanceM: 0.1, spinRateRadPerS: radPerS(rpm), spinSense });
export const wheelRunOf = (rpm: number, spinSense: SpinSense = 1): WheelRun => dataOf(solveWheel(wheel(rpm, spinSense)));
const senseWords = (s: WheelRun['precessionSense']) => (s === 'anticlockwise-from-above' ? 'anticlockwise' : 'clockwise');
export function releaseSentence(rpm: number, spinSense: SpinSense = 1): string {
  const r = wheelRunOf(rpm, spinSense);
  return `It does not fall. It goes round the stand once every ${sig3(r.turnPeriodS)} s, ${senseWords(r.precessionSense)} seen from above: ${sig3(Math.abs(r.precessionRevPerMin))} rev/min.`;
}
export function twoReleasesSentence(first: number, second: number): string {
  const [a, b] = [first, second].map((rpm) => sig3(Math.abs(wheelRunOf(rpm).precessionRevPerMin)));
  return `At ${first} rev/min it went round at ${a} rev/min, at ${second} rev/min at ${b} rev/min. More spin, slower turning: twice the spin, half the turning.`;
}
export const released = (spins: readonly number[]): boolean => new Set(spins).size >= 2;
export const REVERSED_WHEEL = `Now it goes round ${senseWords(wheelRunOf(3000, -1).precessionSense)} seen from above.`;
export const NO_SPIN = 'Without spin, nothing holds the wheel up: it falls off the stand.';
export const NOD_NOTE = 'A real wheel let go like this dips a little and nods as it goes round: about 15° at 1500 rev/min, 4° at 3000 and 1° at 6000. The drawing shows the steady turning only.';
export function formulaNumbers(rpm: number): string {
  const r = wheelRunOf(rpm);
  return `Ω = m g d / (I ω), with m g d = ${sig3(r.weightCoupleNm)} N·m and I = ${r.inertiaKgM2.toPrecision(3)} kg·m².`;
}
/** Where the wheel is at a time after release. */
export const wheelAt = (rpm: number, timeS: number, spinSense: SpinSense = 1) => dataOf(queryWheel(wheel(rpm, spinSense), timeS));

// ── Activities 2 and 3: the ship ─────────────────────────────────────────────────────────────────────────────────────────
export const MANOEUVRES = ['straight', 'port', 'starboard', 'bow-rising', 'bow-falling', 'rolling'] as const;
export type Manoeuvre = (typeof MANOEUVRES)[number];
export const MANOEUVRE_NAMES: Record<Manoeuvre, string> = { straight: 'Straight ahead', port: 'Turn to port', starboard: 'Turn to starboard', 'bow-rising': 'Bow rising', 'bow-falling': 'Bow falling', rolling: 'Rolling' };
/** A steady turn of 12 m/s on 240 m, and the fastest moment of a pitch. */
const TURN: Record<Manoeuvre, readonly [rate: number, axis: PrecessionAxis]> = { straight: [0, '+z'], port: [0.05, '+z'], starboard: [0.05, '-z'], 'bow-rising': [0.03, '-y'], 'bow-falling': [0.03, '+y'], rolling: [0.03, '+x'] };
export const ship = (manoeuvre: Manoeuvre, spinSense: SpinSense = 1): VehicleInput => {
  const [precessionRateRadPerS, precessionAxis] = TURN[manoeuvre];
  return { rotorMassKg: 1800, radiusOfGyrationM: 0.35, spinRateRadPerS: radPerS(3600), spinSense, precessionRateRadPerS, precessionAxis, bearingSpanM: 1.5 };
};
export const shipRun = (manoeuvre: Manoeuvre, spinSense: SpinSense = 1): VehicleRun => dataOf(solveVehicle(ship(manoeuvre, spinSense)));
const BOW: Record<Exclude<Tendency, 'none'>, string> = { 'pitch-up': 'pushes the bow up', 'pitch-down': 'pushes the bow down', 'yaw-port': 'swings the bow to port', 'yaw-starboard': 'swings the bow to starboard' };
const WHEN: Partial<Record<Manoeuvre, string>> = { port: 'Turning to port', starboard: 'Turning to starboard', 'bow-rising': 'As the bow rises', 'bow-falling': 'As the bow falls' };
/** What the rotor does to the ship, from the model's tendency. */
export function shipSentence(manoeuvre: Manoeuvre, spinSense: SpinSense = 1): string {
  const r = shipRun(manoeuvre, spinSense);
  if (manoeuvre === 'straight') return 'Going straight, the rotor’s axis is not turned, so there is no gyroscopic couple.';
  if (r.tendency === 'none') return 'Rolling turns the rotor about its own axis. Its axis keeps its direction, so there is no gyroscopic couple.';
  return `${WHEN[manoeuvre]}, the rotor ${BOW[r.tendency]}.`;
}
export const shipExplored = (chosen: readonly Manoeuvre[]): boolean => chosen.includes('port') && chosen.includes('starboard');
export type BowGuess = 'bow up' | 'bow down' | 'bow to port' | 'bow to starboard' | 'nothing';

/** The case of Activity 3: what is said about a spin and a turn, given what has been tried before. */
export function reversalSentence(manoeuvre: 'port' | 'starboard', spinSense: SpinSense): string {
  const down = shipRun(manoeuvre, spinSense).tendency === 'pitch-down';
  if (spinSense === -1 && manoeuvre === 'port') return `Now the bow goes ${down ? 'down' : 'up'}. Reversing the spin reverses the couple.`;
  if (spinSense === -1) return `Reverse both, and the bow ${down ? 'falls' : 'rises'} again.`;
  return shipSentence(manoeuvre, spinSense);
}
export const EITHER_REVERSES = 'Reversing either the spin or the turn reverses the effect.';
export const reversalExplored = (tried: readonly (readonly [string, SpinSense])[]): boolean => tried.some(([m, s]) => m === 'port' && s === -1);
export const eitherSeen = (tried: readonly (readonly [string, SpinSense])[]): boolean => tried.some(([m, s]) => m === 'port' && s === -1) && tried.some(([m, s]) => m === 'starboard' && s === 1);

/** The couple and the bearing loads, as said under More. */
export function coupleSentence(manoeuvre: Manoeuvre, spinSense: SpinSense = 1): string {
  const r = shipRun(manoeuvre, spinSense), a = r.activeCoupleAxis.value, b = r.reactiveCoupleAxis.value;
  if (!a || !b) return 'No couple: its direction is not defined.';
  return `${sig3(r.activeCouple.size)} N·m on the rotor about ${axisName(a)} and ${sig3(r.reactiveCouple.size)} N·m on the ship about ${axisName(b)}.`;
}
export function bearingSentence(manoeuvre: Manoeuvre, spinSense: SpinSense = 1): string {
  const r = shipRun(manoeuvre, spinSense);
  if (r.tendency === 'none') return `Each bearing carries ${sig3(r.weightSharePerBearingN!)} N.`;
  if (manoeuvre === 'port' || manoeuvre === 'starboard') return `${manoeuvre === 'port' ? 'Turning to port' : 'Turning to starboard'}, the front bearing carries ${sig3(r.downwardLoadFrontN!)} N and the back one ${sig3(r.downwardLoadBackN!)} N.`;
  const side = (y: number) => (y > 0 ? 'port' : 'starboard');
  return `${sig3(r.bearingCouplePairN!)} N on each bearing, sideways: the rotor pushes the front bearing to ${side(r.rotorOnFrontBearingN![1])} and the back one to ${side(r.rotorOnBackBearingN![1])}.`;
}
export interface TableRow { readonly name: string; readonly unit: string; readonly x: string; readonly y: string; readonly z: string; readonly size: string; readonly about: string }
/** The axis a model vector lies along, or why it has no direction. The model's vectors here lie along one axis each. */
function aboutWords(v: Vec3, none: string): string {
  const i = v.findIndex((c) => c !== 0);
  return i < 0 ? none : `${v[i]! > 0 ? '+' : '−'}${'xyz'[i]}`;
}
export function componentRows(run: VehicleRun): readonly TableRow[] {
  const none = run.precession.size === 0 ? 'Not defined: the axis is not being turned.' : 'Not defined: the axis does not change direction.';
  const row = (name: string, unit: string, v: Vec3, missing = none): TableRow => ({ name, unit, x: sig3(v[0]), y: sig3(v[1]), z: sig3(v[2]), size: sig3(Math.hypot(...v)), about: aboutWords(v, missing) });
  const force = (name: string, v: Vec3): TableRow => ({ name, unit: 'N', x: sig3(v[0]), y: sig3(v[1]), z: sig3(v[2]), size: sig3(Math.hypot(...v)), about: 'a force' });
  return [row('Angular momentum H', 'N·m·s', run.angularMomentum.vector), row('Turn Ω', 'rad/s', run.precession.vector), row('Couple on the rotor', 'N·m', run.activeCouple.vector), row('Couple on the ship', 'N·m', run.reactiveCouple.vector),
    ...(run.rotorOnFrontBearingN && run.rotorOnBackBearingN ? [force('Push on the front bearing', run.rotorOnFrontBearingN), force('Push on the back bearing', run.rotorOnBackBearingN)] : [])];
}

// ── The drawings. Seen from above: x to the right, y up. Seen from starboard: x to the right, z up. ─────────────────────
export type Point = readonly [x: number, y: number];
export const fromAbove = (v: Vec3): Point => [v[0], v[1]];
export const fromStarboard = (v: Vec3): Point => [v[0], v[2]];
/** A unit arrow of a vector in a view, or null when it has no part in that plane: then it is drawn as a dot or a cross. */
export function arrowIn(view: (v: Vec3) => Point, v: Vec3): Point | null {
  const [x, y] = view(v), size = Math.hypot(x, y);
  return size > 1e-9 * Math.hypot(...v) ? [x / size, y / size] : null;
}
/** Bearings of the ship's rotor along x, midway about the rotor, in metres. */
export const bearingPoints = (spanM: number) => ({ front: [spanM / 2, 0, 0] as Vec3, back: [-spanM / 2, 0, 0] as Vec3 });
export const description = (manoeuvre: Manoeuvre, spinSense: SpinSense): string =>
  `A ship seen from above and from starboard. Its rotor lies along the ship, spin arrow ${spinSense === 1 ? 'forward' : 'backward'}. ${shipSentence(manoeuvre, spinSense)}`;
