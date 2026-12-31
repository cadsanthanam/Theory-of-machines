// M06 Plant station, "Drive line and drawing office": the Oldham drive line as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every position comes from model.ts (oldhamAt, oldhamOrbit);
// this file only decides what the station asks, accepts and says. Kinematics only (chapter SSOT PV14). DRAFT: the offsets (OI-06), the setting (OI-08) and the
// disc-centre circle diameter source (chapter SSOT M06 Open) are proposals, not sourced data. The trammel and the Scotch yoke are not built here.
import { oldhamAt, oldhamOrbit } from './model';

export const MM = 1000, DEG = Math.PI / 180;
/** Offsets between the two shaft axes. 10 (start) and 30 mm are the 2D Experiment's proposals (OI-06); 0 is the chapter's "offset zero" what-if. */
export const OFFSETS = [0, 10, 30] as const;
export type OffsetMm = (typeof OFFSETS)[number];
export const START_OFFSET: OffsetMm = 10, START_DEG = 60;
export const isOffset = (n: number): n is OffsetMm => (OFFSETS as readonly number[]).includes(n);

export type Guess = 'same' | 'different';
export const GUESSES: readonly Guess[] = ['same', 'different'];
export const guessLabel = (g: Guess): string => (g === 'same' ? 'Same speed' : 'A different speed');

export const arrive = 'Turn the input shaft and watch the output shaft.';
export const caveat = 'Ideal rigid parts and frictionless sliding faces. Torque, backlash, wear and lubrication are not modelled. A draft: the offsets and the setting are proposals.';

// ---- numbers from the model ----
/** Angle of the output shaft's hub, in degrees. The model puts the output slot line at the input slot line turned a quarter turn, both through the disc centre, and the hub that rides in it turns with it: the angle is the input's. */
export const outputDeg = (deg: number): number => deg;
/** How far the disc centre is from each shaft, along the slot lines (mm, signed): s along the input slot from the input shaft, t along the output slot from the output shaft. */
export function slide(offset: number, deg: number): { s: number; t: number } {
  const p = oldhamAt({ e: offset / MM }, deg * DEG);
  return { s: (p.s ?? 0) * MM, t: (p.t ?? 0) * MM };
}
/** The disc centre in the plane of the shafts (mm), input shaft at the origin. */
export function centreMm(offset: number, deg: number): readonly [number, number] {
  const p = oldhamAt({ e: offset / MM }, deg * DEG);
  return [(p.C?.[0] ?? 0) * MM, (p.C?.[1] ?? 0) * MM];
}
export const circleMm = (offset: number): number => Math.round(oldhamOrbit({ e: offset / MM }).diameter * MM);
export const slideMaxMm = (offset: number): number => offset;
export const turnsPerTurn = (offset: number): number | null => oldhamOrbit({ e: offset / MM }).turnsPerShaftTurn;

// ---- state ----
const BINS = 12; // the circle in 30 degree positions: the test is a full turn of the input shaft
export interface OffsetRecord {
  /** The learner's optional guess; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  /** Bit mask of the 30 degree positions the input shaft has stood in. */
  readonly seen: number;
}
export interface StationSnapshot {
  readonly offset: OffsetMm;
  /** The input shaft angle in degrees, 0 to 360. */
  readonly deg: number;
  readonly records: Readonly<Record<OffsetMm, OffsetRecord>>;
  /** Show the circle: the path of the disc centre in the scene and the arithmetic below. Display only. */
  readonly circle: boolean;
  /** Draw the parts apart along the shafts, so the tongues and slots show (chapter SSOT V7, PV7). Display only: no angle, position, reading or record depends on it. */
  readonly apart: boolean;
}
const wrap = (d: number) => ((d % 360) + 360) % 360;
const bit = (deg: number) => 1 << (Math.floor(wrap(deg) / 30) % BINS);
const blank: OffsetRecord = { guess: null, seen: bit(START_DEG) };
export const startSnapshot: StationSnapshot = { offset: START_OFFSET, deg: START_DEG, records: { 0: blank, 10: blank, 30: blank }, circle: false, apart: false };

const FULL = (1 << BINS) - 1;
export const isTested = (rec: OffsetRecord): boolean => (rec.seen & FULL) === FULL;
export const testedCount = (s: StationSnapshot): number => OFFSETS.filter(o => isTested(s.records[o])).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === OFFSETS.length;
export const positionsSeen = (rec: OffsetRecord): number => { let c = 0; for (let x = rec.seen; x; x >>= 1) c += x & 1; return c; };

// ---- state changes: each returns a patch for the store ----
// The parts are drawn apart only while the machine stands still. Whatever moves or changes it (a turn of the shaft by the slider, a knob or Play, another offset)
// puts them back together in the same step, so the learner never sees an apart coupling turn.
const together = (s: StationSnapshot): Partial<StationSnapshot> => (s.apart ? { apart: false } : {});
export function chooseOffset(s: StationSnapshot, offset: OffsetMm): Partial<StationSnapshot> {
  return offset === s.offset ? {} : { offset, ...together(s) };
}
/** An optional guess, allowed until the test is done. Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  const rec = s.records[s.offset];
  if (isTested(rec)) return {};
  return { records: { ...s.records, [s.offset]: { ...rec, guess: rec.guess === guess ? null : guess } } };
}
/** Turn the input shaft to an angle, the short way. A turn of up to a quarter circle is one continuous motion (every position on the way was passed); a bigger jump counts only where it lands. */
export function turnTo(s: StationSnapshot, degrees: number): Partial<StationSnapshot> {
  const rec = s.records[s.offset], delta = ((wrap(degrees) - s.deg + 540) % 360) - 180, deg = wrap(s.deg + delta);
  let seen = rec.seen | bit(deg);
  if (Math.abs(delta) <= 90) { const n = Math.ceil(Math.abs(delta) / 5); for (let i = 1; i < n; i++) seen |= bit(s.deg + (delta * i) / n); }
  if (Math.abs(deg - s.deg) < 1e-9 && seen === rec.seen) return {};
  return { ...together(s), deg, records: seen === rec.seen ? s.records : { ...s.records, [s.offset]: { ...rec, seen } } };
}
export const toggleCircle = (s: StationSnapshot): Partial<StationSnapshot> => ({ circle: !s.circle });
/** Draw the parts apart, or together again. It touches nothing else, so the pose, the readings and the records are the same before, during and after. */
export const toggleApart = (s: StationSnapshot): Partial<StationSnapshot> => ({ apart: !s.apart });

// ---- sentences, all from the model ----
export const handHint = 'Drag a yellow knob to turn the input shaft';
/** Said while the parts are drawn apart (on the stage, and under it for everyone). Draft wording `[New]`. */
export const apartTag = 'Drawn apart, not moved';
export const apartNote = 'The parts are drawn apart so you can see the tongues and slots. The machine has not moved. Press Play or move the slider to put the parts back together and go on.';
export function question(offset: OffsetMm): string {
  return offset === START_OFFSET ? 'With the shafts 10 mm apart, will the output shaft turn at the same speed as the input?' : offset === 0 ? 'Now in line, 0 mm apart. Will the output shaft turn at the same speed as the input?' : `${offset} mm apart now. Will the output shaft turn at the same speed as the input?`;
}
export const foundText = (rec: OffsetRecord): string => `Positions seen: ${positionsSeen(rec)} of ${BINS}`;
/** Live readout: both shafts' angles from the model. */
export const readout = (deg: number): string => `Input ${Math.round(wrap(deg))}° · Output ${Math.round(wrap(outputDeg(deg)))}°`;
export function headline(offset: OffsetMm): string {
  return offset === 0
    ? 'With the shafts in line the output shaft turned exactly with the input, and the middle disc did not slide at all: the circle of its centre shrinks to a point.'
    : `The output shaft turned exactly as far as the input, all the way round, with the shafts ${offset} mm apart. The middle disc slid up to ${slideMaxMm(offset)} mm either way along each slot (${2 * slideMaxMm(offset)} mm end to end), and its centre went twice round a circle ${circleMm(offset)} mm across for each turn.`;
}
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(rec: OffsetRecord): string {
  if (rec.guess === null) return '';
  return rec.guess === 'same' ? 'You guessed the same speed: that matches.' : 'You guessed a different speed; the output turned exactly with the input at every angle. Show the circle explains how.';
}
/** How the circle differs from the start offset. Empty for the start offset itself. */
export function compareLine(offset: OffsetMm): string {
  if (offset === START_OFFSET) return '';
  const d = circleMm(offset) - circleMm(START_OFFSET);
  return offset === 0 ? `Compared with the ${START_OFFSET} mm offset: the circle is gone, and the speed is the same.` : `Compared with the ${START_OFFSET} mm offset: the circle is ${Math.abs(d)} mm ${d >= 0 ? 'wider' : 'narrower'}, and the speed is the same.`;
}
/** The outcome line after the test. Empty before the test is done. */
export function outcome(s: StationSnapshot): string {
  const rec = s.records[s.offset];
  if (!isTested(rec)) return '';
  return [headline(s.offset), guessLine(rec), compareLine(s.offset)].filter(Boolean).join(' ');
}
/** The arithmetic behind the circle, for the equation on request. */
export function equation(offset: OffsetMm): string {
  return offset === 0
    ? 'disc centre = (e cos² q, e cos q sin q) with e = 0 mm: always at the shafts, so nothing slides'
    : `disc centre = (e cos² q, e cos q sin q) = (e/2 + (e/2) cos 2q, (e/2) sin 2q): a circle of diameter e = ${offset} mm about the midpoint of the shafts, twice per turn`;
}
/** What did you learn: shown when all three offsets are tested. Draft wording of the chapter's M06 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const circles = OFFSETS.map(o => (o === 0 ? '0 mm: no slide' : `${o} mm: a circle ${circleMm(o)} mm across`)).join('; ');
  return `You found: ${circles}. In every case the output shaft turned exactly with the input. The offset only decides how far the middle disc slides along its two slots and how wide the circle of its centre is.`;
}
export const progressText = (s: StationSnapshot): string => `Offsets tested: ${testedCount(s)} of ${OFFSETS.length}`;
