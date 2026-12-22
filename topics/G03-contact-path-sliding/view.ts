// G03 view: turns the model's SI results into millimetres and degrees for the drawings, and into the sentences of the Experiment.
// Every gear quantity comes from model.ts and G01's model; this file scales, places, rounds and words. Lengths to 0.01 mm, angles to 0.01°, sliding speeds to 0.001 m/s.
import { gearOutline } from '../../src/shared/gears/toothOutline';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT, baseRadius, pitchRadius, rootRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { queryContact, solveContact } from './model';
import type { ContactData, ContactInput, ContactQueryData, FullContact, Quantity } from './model';

/** addendum: tooth height above the pitch circle of both gears, in modules. rpm: speed of the driver, anticlockwise positive. */
export interface Settings { readonly moduleMm: number; readonly z1: number; readonly z2: number; readonly phiDeg: number; readonly addendum: number; readonly rpm: number }
export const START: Settings = { moduleMm: 4, z1: 18, z2: 45, phiDeg: 20, addendum: ADDENDUM_DEFAULT, rpm: 750 };
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const PRESSURE_ANGLES = [14.5, 20, 25] as const;
export const RANGE = { z1: { min: 12, max: 60, step: 1 }, z2: { min: 12, max: 120, step: 1 }, addendum: { min: 0.5, max: 1.2, step: 0.05 }, rpm: { min: -1500, max: 1500, step: 50 } } as const;
/** Degrees that the driver turns in one second while the picture runs. */
export const TURN_RATE = 6;

/** A rounded number with a true minus sign, and never "−0.00". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const NOT_DEFINED = 'Not defined';
const said = (q: Quantity, text: (x: number) => string): string => (typeof q === 'number' ? text(q) : NOT_DEFINED);
const mm = (metres: number) => fig(1000 * metres, 2) + ' mm', deg = (rad: number) => fig(rad / DEG, 2) + '°', speed = (x: number) => fig(x, 3) + ' m/s';
/** Three decimals, or more when the value is so close to a whole number that three would print 1.000 or 2.000 for a ratio that is not whole. */
export function ratioText(d: FullContact): string {
  const whole = d.pairsInContactMinimum === d.pairsInContactMaximum;
  for (let n = 3; n < 9; n++) { const t = fig(d.contactRatio, n); if (whole || !Number.isInteger(Number(t))) return t; }
  return fig(d.contactRatio, 9);
}

export const inputOf = (s: Settings): ContactInput => ({ module_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, pressureAngle_rad: s.phiDeg * DEG, addendumCoefficient1: s.addendum, addendumCoefficient2: s.addendum, omega1_rad_s: s.rpm * RPM });
/** Data that must exist. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function dataOf(i: ContactInput): ContactData {
  const r = solveContact(i);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('G03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export function instantOf(i: ContactInput, turnRad: number): ContactQueryData {
  const r = queryContact(i, turnRad);
  if (r.status !== 'valid') throw new Error('G03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
export const contactOf = (s: Settings): ContactData => dataOf(inputOf(s));
/** The contact data of a pair that has no interference, or null. */
export const fullOf = (d: ContactData): FullContact | null => (d.classification === 'interference' ? null : d);

// ---- typed values -----------------------------------------------------------------------------------------------------
export type Texts = Readonly<{ z1: string; z2: string; addendum: string; rpm: string }>;
export const textsOf = (s: Settings): Texts => ({ z1: String(s.z1), z2: String(s.z2), addendum: String(s.addendum), rpm: String(s.rpm) });
export interface Entry { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>> }
/** Reads the typed values. Either there are settings that the model accepts, or there is a message and the caller keeps the previous pair. */
export function read(texts: Texts, rest: Pick<Settings, 'moduleMm' | 'phiDeg'>): Entry {
  const errors: Partial<Record<keyof Texts, string>> = {}, n = { z1: parseNumber(texts.z1), z2: parseNumber(texts.z2), addendum: parseNumber(texts.addendum), rpm: parseNumber(texts.rpm) };
  const s: Settings = { ...rest, z1: n.z1 ?? NaN, z2: n.z2 ?? NaN, addendum: n.addendum ?? NaN, rpm: n.rpm ?? NaN }, r = solveContact(inputOf(s));
  const outside = (k: keyof Texts) => s[k] < RANGE[k].min || s[k] > RANGE[k].max;
  for (const key of ['z1', 'z2'] as const) {
    const told = r.diagnostics.find((d) => d.code === `${key}-not-finite` || d.code === `${key}-not-integer`);
    if (told) errors[key] = told.message;
    else if (outside(key)) errors[key] = `Use from ${RANGE[key].min} to ${RANGE[key].max} teeth.`;
  }
  if (n.addendum === null) errors.addendum = 'Enter the addendum as a number.';
  else if (outside('addendum')) errors.addendum = 'Use from 0.5 to 1.2 modules.';
  if (n.rpm === null) errors.rpm = 'Enter the speed as a number.';
  else if (outside('rpm')) errors.rpm = 'Use from −1500 to 1500 rev/min.';
  return { settings: Object.keys(errors).length ? null : s, errors };
}
/** A typed angle in degrees inside [from, to] in radians. A value that equals a printed limit is taken as the limit itself. */
export function readAngle(text: string, from: number, to: number): { readonly rad: number } | { readonly error: string } {
  const v = parseNumber(text), half = 0.005 + 1e-9;
  if (v === null) return { error: 'Enter the angle as a number.' };
  if (v < from / DEG - half || v > to / DEG + half) return { error: `These two teeth touch only from ${fig(from / DEG, 2)}° to ${fig(to / DEG, 2)}°.` };
  return { rad: Math.min(to, Math.max(from, v * DEG)) };
}
/** Whole quarter-degree steps inside an interval, so that the slider passes through 0. */
export const sliderDegrees = (from: number, to: number) => ({ min: Math.ceil((from / DEG) * 4 - 1e-9) / 4, max: Math.floor((to / DEG) * 4 + 1e-9) / 4, step: 0.25 });
export const clampTurn = (turn: number, d: ContactData): number => Math.min(d.validTurnInterval_rad[1], Math.max(d.validTurnInterval_rad[0], turn));

// ---- the drawing --------------------------------------------------------------------------------------------------------
/** Width of the close view in modules. */
export const CLOSE = 15;
export const RATIO = 0.6; // height of a mesh stage over its width
/** Positions of first and last involute contact on the line of action, from P, in metres. */
export const endsOf = (d: ContactData): readonly [number, number] => [typeof d.pathOfApproach_m === 'number' ? -d.pathOfApproach_m : -d.approachLimit_m, typeof d.pathOfRecess_m === 'number' ? d.pathOfRecess_m : d.recessLimit_m];
export function layout(i: ContactInput, d: ContactData) {
  const { module_m: m, pressureAngle_rad: phi } = i;
  const gear = (z: number, k: number) => {
    const c = { pitchMm: 1000 * pitchRadius(m, z), baseMm: 1000 * baseRadius(m, z, phi), tipMm: 1000 * tipRadius(m, z, k, false), rootMm: 1000 * rootRadius(m, z, DEDENDUM_DEFAULT, false) };
    return { ...c, outlineMm: gearOutline({ teeth: z, baseRadiusMm: c.baseMm, pitchRadiusMm: c.pitchMm, tipRadiusMm: c.tipMm, rootRadiusMm: c.rootMm, pointsPerFlank: 14 }) };
  };
  const gear1 = { ...gear(i.z1, i.addendumCoefficient1), centreMm: [0, 0] as Vec }, two = gear(i.z2, i.addendumCoefficient2), p: Vec = [gear1.pitchMm, 0];
  const along = (metres: number): Vec => [p[0] + 1000 * metres * d.lineOfActionDirection[0], 1000 * metres * d.lineOfActionDirection[1]], [start, end] = endsOf(d);
  return { moduleMm: 1000 * m, sense: d.drivingSense, gear1, gear2: { ...two, centreMm: [gear1.pitchMm + two.pitchMm, 0] as Vec }, pitchPointMm: p, line: { n1Mm: along(-d.approachLimit_m), n2Mm: along(d.recessLimit_m), firstContactMm: along(start), lastContactMm: along(end) } };
}
export type Layout = ReturnType<typeof layout>;
export interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export type Zoom = 'close' | 'whole';
export function boxOf(at: Layout, zoom: Zoom): Box {
  if (zoom === 'close') { const width = CLOSE * at.moduleMm, height = width * RATIO; return { x: at.pitchPointMm[0] - width / 2, y: -height / 2, width, height }; }
  const left = -at.gear1.tipMm, right = at.gear2.centreMm[0] + at.gear2.tipMm, width = Math.max(1.06 * (right - left), (2.12 * Math.max(at.gear1.tipMm, at.gear2.tipMm)) / RATIO), height = width * RATIO;
  return { x: (left + right) / 2 - width / 2, y: -height / 2, width, height };
}
/**
 * Angles at which to draw the two gears so that tooth 0 of each is the followed tooth. At the pitch point the side of a tooth is a quarter of a
 * tooth spacing from the middle of the tooth. The pushing side is the leading one, so it changes with the direction of the driver.
 */
export function drawAngles(z1: number, z2: number, sense: 1 | -1, q: Pick<ContactQueryData, 'driverAngle_rad' | 'drivenAngle_rad'>): readonly [number, number] {
  return [q.driverAngle_rad - (sense * Math.PI) / (2 * z1), Math.PI - (sense * Math.PI) / (2 * z2) + q.drivenAngle_rad];
}
export const pointsMm = (q: ContactQueryData): Vec[] => q.contactPoints_m.map(([x, y]): Vec => [1000 * x, 1000 * y]);

// ---- activity 1: one pair of teeth ----------------------------------------------------------------------------------------
export type FirstTouch = 'the tip of the driver’s tooth' | 'the tip of the driven tooth' | 'neither tip: the teeth meet at the pitch point';
export const FIRST_TOUCH: readonly (readonly [FirstTouch, string])[] = [['the tip of the driver’s tooth', 'The tip of the driver’s tooth'], ['the tip of the driven tooth', 'The tip of the driven tooth'], ['neither tip: the teeth meet at the pitch point', 'Neither tip: the teeth meet at the pitch point']];
export type Phase = 'first' | 'approach' | 'pitch' | 'recess' | 'last';
/** Where the followed pair is on its path. */
export function phaseOf(d: ContactData, turn: number): Phase {
  const [from, to] = d.validTurnInterval_rad, near = 1e-9;
  return turn <= from + near ? 'first' : turn >= to - near ? 'last' : Math.abs(turn) < near ? 'pitch' : turn < 0 ? 'approach' : 'recess';
}
export function pathSentence(d: ContactData, q: ContactQueryData, turn: number, guess: FirstTouch | null): string {
  const where = fig(1000 * Math.abs(q.positionAlongLine_m), 2) + ' mm', cutA = typeof d.pathOfApproach_m !== 'number', cutR = typeof d.pathOfRecess_m !== 'number';
  switch (phaseOf(d, turn)) {
    case 'first': return (cutA ? 'This is N1. The page starts the contact here, because beyond N1 the driver’s tooth has no involute.' : 'First contact. The tip of the driven tooth touches the side of the driver’s tooth.') + (guess && !cutA ? ` You guessed: ${guess}.` : '');
    case 'approach': return `Approach: the contact point is ${where} before the pitch point and moves towards it.`;
    case 'pitch': return 'The teeth touch at the pitch point P. Approach ends here and recess begins.';
    case 'recess': return `Recess: the contact point is ${where} after the pitch point and moves away from it.`;
    case 'last': return cutR ? 'This is N2. The page stops the contact here, because beyond N2 the driven tooth has no involute.' : 'Last contact. The tip of the driver’s tooth leaves the side of the driven tooth.';
  }
}
export type Rows = readonly (readonly [string, string])[];
export const pathRows = (d: ContactData): Rows => [
  ['Path of approach', said(d.pathOfApproach_m, mm)], ['Path of recess', said(d.pathOfRecess_m, mm)], ['Path of contact', said(d.pathOfContact_m, mm)], ['Arc of contact, on the pitch circles', said(d.arcOfContact_m, mm)],
  ['Turn of the driver while one pair touches', said(d.angleOfAction1_rad, deg)], ['Turn of the driven gear in that time', said(d.angleOfAction2_rad, deg)],
];
/** Why some values are not defined: the model's own sentences. Empty for a pair without interference. */
export function interferenceNote(s: Settings): string {
  const r = solveContact(inputOf(s));
  return r.status === 'event-limited' ? `${r.diagnostics.map((d) => d.message).join(' ')} Beyond that end the other tooth has no involute. The next topic, on interference and the smallest number of teeth, looks at this.` : '';
}

/** Where the drawn contact is cut because a tooth tip reaches past an end of the line of action. Empty for a pair without interference. */
export const cutAt = (d: ContactData): string => [...(typeof d.pathOfApproach_m === 'number' ? [] : ['N1']), ...(typeof d.pathOfRecess_m === 'number' ? [] : ['N2'])].join(' and ');
/** What the dots and the thick line of the drawing are. */
export function stageNote(d: ContactData, tipCircles: boolean): string {
  const cut = cutAt(d);
  if (cut) return `The dot is the pair of teeth you follow. Other pairs are not drawn. The thick line is cut at ${cut}, so it is not a full path of contact.`;
  return 'Each dot is a pair of teeth in contact. The thick line is the path of contact.' + (tipCircles ? ' It ends where the two tip circles cut the line of action.' : '');
}
export function plotNote(d: ContactData): string {
  const cut = cutAt(d);
  return 'Minus means before P. Plus means after P.' + (cut ? ` The line is cut at ${cut}.` : '');
}
/** Where the followed contact point is, for the text alternative of the stage. */
export function whereText(q: ContactQueryData): string {
  const mmText = fig(1000 * Math.abs(q.positionAlongLine_m), 2);
  return Number(mmText) === 0 ? 'touches at the pitch point P' : `touches ${mmText} mm ${q.positionAlongLine_m < 0 ? 'before' : 'after'} the pitch point P, on the line of action`;
}

// ---- activity 2: how many pairs --------------------------------------------------------------------------------------------
export type Change = 'rises' | 'stays the same' | 'falls';
export const CHANGES: readonly (readonly [Change, string])[] = [['rises', 'It rises'], ['stays the same', 'It stays the same'], ['falls', 'It falls']];
const pairsText = (n: number) => (n === 0 ? 'no pair' : n === 1 ? '1 pair' : `${n} pairs`), touch = (n: number) => (n > 1 ? 'touch' : 'touches');
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const countRows = (d: ContactData): Rows => [['Path of contact', said(d.pathOfContact_m, mm)], ['Base pitch', mm(d.basePitch_m)], ['Contact ratio', d.classification === 'interference' ? NOT_DEFINED : ratioText(d)]];
/** Two shares of the time in percent, with enough decimals that neither prints as 0.0 or 100.0. */
function shares(share: number): readonly [string, string] {
  let n = 1; while (n < 9 && [0, 100].includes(Number(fig(100 * share, n)))) n++;
  return [fig(100 * share, n) + ' %', fig(100 * (1 - share), n) + ' %'];
}
/** What the contact ratio means for this pair of gears. */
export function countSentence(d: ContactData): string {
  if (d.classification === 'interference') return 'The contact ratio is not defined for this pair, so the pairs in contact cannot be counted.';
  const { pairsInContactMinimum: n, pairsInContactMaximum: most, shareOfCycleAtMaximum: share } = d;
  if (d.classification === 'limit') return 'One pair leaves at the instant the next arrives. There is no overlap.';
  if (n === most) return `${capital(pairsText(n))} ${touch(n)} all the time.`;
  const [more, fewer] = shares(share), split = `${capital(pairsText(most))} ${touch(most)} for ${more} of the time, and ${pairsText(n)} for the other ${fewer}.`;
  return d.classification === 'discontinuous' ? `${split} This pair cannot drive steadily.` : split;
}
export function nowSentence(d: ContactData, q: ContactQueryData): string {
  return typeof q.pairsInContact === 'number' && d.classification !== 'interference' ? `Now: ${pairsText(q.pairsInContact)} in contact.` : '';
}
const SIZES = ['addendum', 'phiDeg', 'z1', 'z2', 'moduleMm'] as const;
/** What a change of the gears did to the contact ratio. The guess was about shorter teeth, so it is repeated only after that change. */
export function changeSentence(before: Settings, after: Settings, guess: Change | null): string {
  if (SIZES.every((k) => before[k] === after[k])) return '';
  const a = fullOf(contactOf(before)), b = fullOf(contactOf(after));
  if (!b) return a ? `The contact ratio was ${ratioText(a)}. For the new pair it is not defined.` : 'The contact ratio is still not defined.';
  if (!a) return `The contact ratio is defined again: ${ratioText(b)}.`;
  const step = b.contactRatio - a.contactRatio, change: Change = Math.abs(step) <= 1e-9 ? 'stays the same' : step > 0 ? 'rises' : 'falls';
  const shorter = after.addendum < before.addendum && SIZES.every((k) => k === 'addendum' || before[k] === after[k]);
  return (change === 'stays the same' ? `The contact ratio stays the same: ${ratioText(b)}.` : `The contact ratio ${change} from ${ratioText(a)} to ${ratioText(b)}.`) + (guess && shorter ? ` You guessed: it ${guess}.` : '');
}
export interface Strip { readonly from: number; readonly to: number; readonly parts: readonly { readonly from: number; readonly to: number; readonly pairs: number }[] }
/** The pairs in contact from the first to the last contact of the followed pair, in degrees. If the next pair comes late, the gap before it is added. */
export function stripOf(d: FullContact): Strip {
  const parts = d.pairIntervals.map((x) => ({ from: x.fromTurn_rad / DEG, to: x.toTurn_rad / DEG, pairs: x.pairs })), from = parts[0]!.from, end = parts.at(-1)!.to;
  if (d.classification !== 'discontinuous') return { from, to: end, parts };
  const next = from + d.angleOfAction1_rad / d.contactRatio / DEG;
  return { from, to: next, parts: [...parts, { from: end, to: next, pairs: 0 }] };
}
export const stripText = (s: Strip): string => 'Pairs of teeth in contact against the turn of the driver. ' + s.parts.map((p) => `From ${fig(p.from, 1)}° to ${fig(p.to, 1)}°: ${pairsText(p.pairs)}.`).join(' ');

// ---- activity 3: sliding ------------------------------------------------------------------------------------------------------
export type NoSlide = 'at the first contact' | 'at the pitch point' | 'at the last contact' | 'nowhere';
export const NO_SLIDE: readonly (readonly [NoSlide, string])[] = [['at the first contact', 'At the first contact'], ['at the pitch point', 'At the pitch point'], ['at the last contact', 'At the last contact'], ['nowhere', 'Nowhere: they always slide']];
export function slideSentence(s: Settings, q: ContactQueryData, guess: NoSlide | null): string {
  if (s.rpm === 0) return 'The gears are at rest, so nothing slides.';
  const here = Math.abs(q.positionAlongLine_m) < 5e-9, tell = guess ? ` You guessed: ${guess}.` : '';
  return here ? `At the pitch point the teeth do not slide. For this one instant they roll on each other.${tell}` : `The teeth slide on each other at ${speed(q.slidingSpeed_m_s)}. The contact point is ${fig(1000 * Math.abs(q.positionAlongLine_m), 2)} mm ${q.positionAlongLine_m < 0 ? 'before' : 'after'} the pitch point.`;
}
export const slideRows = (s: Settings, d: ContactData, q: ContactQueryData): Rows => [
  ['ω1, anticlockwise positive', fig(s.rpm * RPM, 2) + ' rad/s'], ['ω2, anticlockwise positive', fig(d.omega2_rad_s, 2) + ' rad/s'],
  ['Sliding speed here', speed(q.slidingSpeed_m_s)], ['Sliding speed at the first contact', said(d.slidingSpeedAtFirstContact_m_s, speed)], ['Sliding speed at the pitch point', speed(d.slidingSpeedAtPitchPoint_m_s)], ['Sliding speed at the last contact', said(d.slidingSpeedAtLastContact_m_s, speed)],
];
export interface Curve { readonly startMm: number; readonly endMm: number; readonly points: readonly Vec[]; readonly top: number }
/** Sliding speed (m/s) against position (mm from P). It is a straight line on each side of P, so three exact points are enough. */
export function slideCurve(i: ContactInput): Curve {
  const [from, to] = dataOf(i).validTurnInterval_rad, points = [from, 0, to].map((t): Vec => { const q = instantOf(i, t); return [1000 * q.positionAlongLine_m, q.slidingSpeed_m_s]; });
  return { startMm: points[0]![0], endMm: points[2]![0], points, top: Math.max(...points.map((p) => p[1])) };
}
