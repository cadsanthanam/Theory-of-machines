// G02 view: turns the model's SI results into millimetres and degrees for the drawings, and into the sentences of the Experiment.
// Every gear quantity comes from model.ts and G01's model; this file scales, places, rounds and words. Lengths to 0.01 mm, angles to 0.01°.
import { gearOutline } from '../../src/shared/gears/toothOutline';
import { DEG } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT, baseRadius, centreDistance, pitchRadius, rootRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { involuteAtRadius, involuteFunction, involutePoint, queryMesh, solveMesh } from './model';
import type { InvolutePointData, MeshData, MeshInput, MeshQueryData } from './model';

/** extraMm is how far the shafts are moved apart from the standard centre distance. */
export interface Settings { readonly moduleMm: number; readonly z1: number; readonly z2: number; readonly phiDeg: number; readonly extraMm: number }
export const START: Settings = { moduleMm: 4, z1: 18, z2: 45, phiDeg: 20, extraMm: 0 };
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const PRESSURE_ANGLES = [14.5, 20, 25] as const;
export const RANGE = { z1: { min: 12, max: 60, step: 1 }, z2: { min: 12, max: 120, step: 1 } } as const;
/** The slider moves the shafts by up to half a module in steps of an eighth; a typed value may go up to one module. */
export const spreadRange = (moduleMm: number) => ({ min: 0, max: moduleMm / 2, step: moduleMm / 8, typedMax: moduleMm });
/** Degrees that the driver turns in one second while the picture runs. */
export const TURN_RATE = 6;

/** A rounded number with a true minus sign, and never "−0.00". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const mmText = (metres: number): string => fig(1000 * metres, 2) + ' mm';
export const degText = (rad: number): string => fig(rad / DEG, 2) + '°';

export function inputOf(s: Settings): MeshInput {
  const m = s.moduleMm / 1000;
  return { module_m: m, z1: s.z1, z2: s.z2, cutterPressureAngle_rad: s.phiDeg * DEG, addendumCoefficient1: ADDENDUM_DEFAULT, addendumCoefficient2: ADDENDUM_DEFAULT, centreDistance_m: centreDistance(m, s.z1, s.z2, 'external') + s.extraMm / 1000 };
}
/** Data that must exist. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
function sure<T>(r: { status: string; data?: unknown; diagnostics: { message: string }[] }): T {
  if (r.status !== 'valid') throw new Error('G02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
}
export const meshOf = (s: Settings): MeshData => sure<MeshData>(solveMesh(inputOf(s)));
export const contactOf = (s: Settings, turnRad: number): MeshQueryData => sure<MeshQueryData>(queryMesh(inputOf(s), turnRad));
export const pointOf = (baseMm: number, rollRad: number): InvolutePointData => sure<InvolutePointData>(involutePoint({ baseRadius_m: baseMm / 1000, rollAngle_rad: rollRad }));
export const rollAt = (baseMm: number, radiusMm: number): number => sure<{ rollAngle_rad: number }>(involuteAtRadius({ baseRadius_m: baseMm / 1000, radius_m: radiusMm / 1000 })).rollAngle_rad;

// ---- typed values -----------------------------------------------------------------------------------------------------
export type Texts = Readonly<{ z1: string; z2: string; extra: string }>;
export const textsOf = (s: Settings): Texts => ({ z1: String(s.z1), z2: String(s.z2), extra: String(s.extraMm) });
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
/** Reads the typed values. Either there are settings the model accepts, or there is a message and the caller keeps the previous pair. */
export function read(texts: Texts, rest: Pick<Settings, 'moduleMm' | 'phiDeg'>): Entry {
  const errors: Partial<Record<keyof Texts, string>> = {}, z1 = parseNumber(texts.z1), z2 = parseNumber(texts.z2), extra = parseNumber(texts.extra), most = spreadRange(rest.moduleMm).typedMax;
  const s: Settings = { ...rest, z1: z1 ?? NaN, z2: z2 ?? NaN, extraMm: extra ?? 0 }, r = solveMesh(inputOf(s));
  for (const key of ['z1', 'z2'] as const) {
    const said = r.diagnostics.find((d) => d.code === `${key}-not-finite` || d.code === `${key}-not-integer`), { min, max } = RANGE[key];
    if (said) errors[key] = said.message;
    else if (s[key] < min || s[key] > max) errors[key] = `Use from ${min} to ${max} teeth.`;
  }
  if (extra === null) errors.extra = 'Enter the distance as a number.';
  else if (extra < 0) errors.extra = 'Use 0 or more. Closer than the standard distance, the teeth would jam. This page does not model that.';
  else if (extra > most) errors.extra = `Use from 0 to ${most} mm. That is one module.`;
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  return r.status === 'valid' ? { settings: s, errors, message: '' } : { settings: null, errors, message: r.diagnostics[0]!.message };
}
/** A typed angle in degrees inside [from, to] in radians. A value that equals a printed limit is taken as the limit itself. */
export function readAngle(text: string, from: number, to: number): { readonly rad: number } | { readonly error: string } {
  const v = parseNumber(text), half = 0.005 + 1e-9;
  if (v === null) return { error: 'Enter the angle as a number.' };
  if (v < from / DEG - half || v > to / DEG + half) return { error: `Use from ${fig(from / DEG, 2)}° to ${fig(to / DEG, 2)}°.` };
  return { rad: Math.min(to, Math.max(from, v * DEG)) };
}
/** Whole half-degree steps inside an interval, so that the slider passes through 0. */
export const sliderDegrees = (from: number, to: number) => ({ min: Math.ceil((from / DEG) * 2 - 1e-9) / 2, max: Math.floor((to / DEG) * 2 + 1e-9) / 2, step: 0.5 });
export const clampTurn = (turn: number, d: MeshData): number => Math.min(d.validTurnInterval_rad[1], Math.max(d.validTurnInterval_rad[0], turn));

// ---- the string ---------------------------------------------------------------------------------------------------------
export interface StringView { readonly baseMm: number; readonly tangentMm: Vec; readonly endMm: Vec; readonly curveMm: readonly Vec[]; readonly rollRad: number }
/** The string when its tangent point has moved round by the roll angle, and the curve its end has drawn so far. */
export function stringView(baseMm: number, rollRad: number): StringView {
  const at = (t: number): Vec => { const p = pointOf(baseMm, t); return [1000 * p.x_m, 1000 * p.y_m]; };
  return { baseMm, rollRad, tangentMm: [baseMm * Math.cos(rollRad), baseMm * Math.sin(rollRad)], endMm: at(rollRad), curveMm: Array.from({ length: 41 }, (_, i) => at((rollRad * i) / 40)) };
}
/** Length of the straight string as it is drawn, from T to A: measured on the picture, so that it can be compared with the arc. */
export const measuredString = (v: StringView): number => Math.hypot(v.endMm[0] - v.tangentMm[0], v.endMm[1] - v.tangentMm[1]);
export function stringFigures(v: StringView): readonly (readonly [string, string])[] {
  const p = pointOf(v.baseMm, v.rollRad);
  return [
    ['Arc that the string has left', mmText(p.stringLength_m)], ['Straight string, from T to A', fig(measuredString(v), 2) + ' mm'],
    ['Distance of A from the centre O', mmText(p.radius_m)], ['Pressure angle at A, between the curve and the line OA', degText(p.pressureAngleAtPoint_rad)],
  ];
}
/** Turn that brings the lower side of tooth 0 of the driver onto the curve: half the angle of a tooth at the base circle, π/2z + inv φ. */
export const toothTurn = (s: Settings): number => Math.PI / (2 * s.z1) + involuteFunction(s.phiDeg * DEG);
export function stringSentence(v: StringView, tipMm: number): string {
  if (v.rollRad === 0) return 'The string is fully wound. The curve starts here, on the base circle, and the string has no length yet.';
  const atTip = Math.abs(pointOf(v.baseMm, v.rollRad).radius_m * 1000 - tipMm) < 1e-6;
  return `The straight string is as long as the arc it has left. It is always at right angles to the curve.${atTip ? ' The curve has now reached the tip circle: this is one side of a tooth.' : ''}`;
}

// ---- the pair -----------------------------------------------------------------------------------------------------------
export const RATIO = 0.6; // height of a mesh stage over its width
export function layout(s: Settings, d: MeshData) {
  const m = s.moduleMm / 1000, phi = s.phiDeg * DEG, mm = 1000;
  const gear = (z: number, operating: number) => {
    const c = { pitchMm: operating * mm, baseMm: baseRadius(m, z, phi) * mm, tipMm: tipRadius(m, z, ADDENDUM_DEFAULT, false) * mm, rootMm: rootRadius(m, z, DEDENDUM_DEFAULT, false) * mm };
    return { ...c, outlineMm: gearOutline({ teeth: z, baseRadiusMm: c.baseMm, pitchRadiusMm: pitchRadius(m, z) * mm, tipRadiusMm: c.tipMm, rootRadiusMm: c.rootMm, pointsPerFlank: 14 }) };
  };
  const p: Vec = [d.pitchPointX_m * mm, 0], along = (metres: number): Vec => [p[0] + metres * mm * d.lineOfActionDirection[0], metres * mm * d.lineOfActionDirection[1]];
  return {
    gear1: { ...gear(s.z1, d.operatingPitchRadius1_m), centreMm: [0, 0] as Vec }, gear2: { ...gear(s.z2, d.operatingPitchRadius2_m), centreMm: [(d.operatingPitchRadius1_m + d.operatingPitchRadius2_m) * mm, 0] as Vec },
    pitchPointMm: p, line: { n1Mm: along(-d.interferencePoint1Distance_m), n2Mm: along(d.interferencePoint2Distance_m), firstContactMm: along(d.contactStart_m), lastContactMm: along(d.contactEnd_m) },
  };
}
export type Layout = ReturnType<typeof layout>;
export interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export type Zoom = 'close' | 'whole';
/** The part of the plane that the stage shows. The close view stays on the standard pitch point, so a moved shaft can be seen to move. */
export function boxOf(s: Settings, at: Layout, zoom: Zoom): Box {
  if (zoom === 'close') { const width = 15 * s.moduleMm, height = width * RATIO; return { x: pitchRadius(s.moduleMm, s.z1) - width / 2, y: -height / 2, width, height }; }
  const left = -at.gear1.tipMm, right = at.gear2.centreMm[0] + at.gear2.tipMm, width = Math.max(1.06 * (right - left), (2.12 * Math.max(at.gear1.tipMm, at.gear2.tipMm)) / RATIO), height = width * RATIO;
  return { x: (left + right) / 2 - width / 2, y: -height / 2, width, height };
}
/**
 * Angles at which to draw the two gears so that tooth 0 of each is the tooth in contact. At the pitch point the side of a tooth is turned from
 * the middle of the tooth by half the tooth's angle there, which is π/2z + inv φ − inv φ′ on the circle through the pitch point in use.
 */
export function drawAngles(s: Settings, d: MeshData, q: MeshQueryData): readonly [number, number] {
  const shift = involuteFunction(s.phiDeg * DEG) - involuteFunction(d.operatingPressureAngle_rad), half = (z: number) => Math.PI / (2 * z) + shift;
  return [q.driverAngle_rad - half(s.z1), Math.PI - half(s.z2) + q.drivenAngle_rad];
}
/** Where the common normal at the contact point, carried on, meets the line of centres: measured from the driver's shaft, in mm. */
export const normalCrossingMm = (q: MeshQueryData): number => 1000 * (q.contactPoint_m[0] - (q.contactPoint_m[1] * q.commonNormalDirection[0]) / q.commonNormalDirection[1]);
/** Length of contact as a multiple of the base pitch. */
export const pitchesOf = (d: MeshData): number => d.engagedLength_m / d.basePitch_m;

export type Where = 'nearer the driver' | 'at the same point' | 'nearer the driven gear';
export const WHERE: readonly (readonly [Where, string])[] = [['nearer the driver', 'Nearer the driver'], ['at the same point', 'At the same point'], ['nearer the driven gear', 'Nearer the driven gear']];
const side = (x: number) => (Math.abs(x) < 5e-6 ? 'at the pitch point' : `${fig(Math.abs(1000 * x), 2)} mm ${x < 0 ? 'before' : 'after'} the pitch point`);
export const pushFigures = (d: MeshData, q: MeshQueryData): readonly (readonly [string, string])[] => [
  ['Contact point, along the line of action', side(q.positionAlongLine_m)],
  ['Line of push crosses the line of centres', fig(normalCrossingMm(q), 2) + ' mm from the driver’s shaft'],
  ['ω2/ω1 (driven over driver)', fig(d.omega2OverOmega1, 3)],
  ['Turn of the driven gear (anticlockwise positive)', degText(q.drivenAngle_rad)],
];
export function pushSentence(d: MeshData, q: MeshQueryData, guess: Where | null): string {
  if (q.driverAngle_rad === 0) return 'The two teeth touch at the pitch point P. Turn the driver and watch the contact point.';
  return `The contact point is now ${side(q.positionAlongLine_m)}. The line of push still crosses the line of centres ${fig(normalCrossingMm(q), 2)} mm from the driver’s shaft, so ω2/ω1 is still ${fig(d.omega2OverOmega1, 3)}.${guess ? ` You guessed that it would cross ${guess}.` : ''}`;
}
/** Contact that is cut short because a tip reaches past the end of the line of action. */
export function cutShort(d: MeshData): string {
  const ends = [...(d.contactStartLimitedBy === 'driver-base-circle' ? ['the driven gear reach past N1'] : []), ...(d.contactEndLimitedBy === 'driven-base-circle' ? ['the driver reach past N2'] : [])];
  return ends.length ? `The tips of ${ends.join(', and the tips of ')}. This page stops contact there, because beyond that point the other tooth has no involute. A later topic in this chapter looks at what real teeth do.` : '';
}

export type Change = 'rises' | 'stays the same' | 'falls';
export const CHANGES: readonly (readonly [Change, string])[] = [['rises', 'Rises'], ['stays the same', 'Stays the same'], ['falls', 'Falls']];
const changeOf = (from: number, to: number): Change => (Math.abs(to - from) <= 1e-9 * Math.abs(from) ? 'stays the same' : to > from ? 'rises' : 'falls');
export const SPREAD_ASKS = [
  { key: 'ratio', asks: 'The size of ω2/ω1', of: (d: MeshData) => Math.abs(d.omega2OverOmega1) },
  { key: 'angle', asks: 'The pressure angle', of: (d: MeshData) => d.operatingPressureAngle_rad },
  { key: 'length', asks: 'The length of contact', of: (d: MeshData) => d.engagedLength_m },
] as const;
export type AskKey = (typeof SPREAD_ASKS)[number]['key'];
export type SpreadGuess = Readonly<Record<AskKey, Change | null>>;
export const NO_GUESS: SpreadGuess = { ratio: null, angle: null, length: null };
/** What the change of centre distance did, each beside the guess. */
export const spreadAnswers = (from: MeshData, to: MeshData, guess: SpreadGuess): readonly string[] => SPREAD_ASKS.map(({ key, asks, of }) => `${asks} ${changeOf(of(from), of(to))}.${guess[key] ? ` You guessed: ${guess[key]}.` : ''}`);
/** Why the contact did not get shorter, where it did not. That needs a tip past N1 or N2 at the standard distance, which the picture no longer shows. */
export function lengthReason(from: MeshData, to: MeshData): string {
  const change = changeOf(from.engagedLength_m, to.engagedLength_m);
  if (from.centres === to.centres || change === 'falls') return '';
  return change === 'rises'
    ? 'In most pairs the length of contact falls. Here the tips reached past both N1 and N2 at the standard distance, so contact used the whole line from N1 to N2. That line grows when the shafts move apart.'
    : 'In most pairs the length of contact falls. Here a tip reaches past one end of the line of action, so contact uses one tooth from its base circle to its tip. That length does not depend on the distance between the shafts.';
}
export const spreadRows = (from: MeshData, to: MeshData): readonly (readonly [string, string, string])[] => {
  const row = (name: string, f: (d: MeshData) => string) => [name, f(from), f(to)] as const;
  return [row('ω2/ω1', (d) => fig(d.omega2OverOmega1, 3)), row('Pressure angle in use', (d) => degText(d.operatingPressureAngle_rad)), row('Pitch point, from the driver’s shaft', (d) => mmText(d.pitchPointX_m)), row('Length of contact', (d) => mmText(d.engagedLength_m)), row('Base pitch', (d) => mmText(d.basePitch_m)), row('Length of contact ÷ base pitch', (d) => fig(pitchesOf(d), 3))];
};
/** Whether one pair of teeth hands over to the next. The two warnings are the model's own sentences. */
export const handOver = (s: Settings): string => solveMesh(inputOf(s)).diagnostics[0]?.message ?? 'The contact is longer than one base pitch, so the next pair of teeth arrives before this pair lets go.';
