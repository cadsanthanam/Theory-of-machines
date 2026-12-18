// M04 Plant station, "Engine and pump house": the teaching loop as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every number comes from model.ts
// (the frame-fixed slider-crank, guide line through the crank pivot); this file only decides what the station asks, accepts and says.
// Kinematics only (chapter SSOT PV14). Wording is draft plain language (chapter SSOT section 6, M04, take-away marked [New]), not faculty-approved.
// Not built: "Fix a different link" (hand pump, oscillating cylinder, rotary engine): its link-to-machine mapping is open (chapter SSOT OI-02).
import { queryAt, runOf } from './model';
import type { Run, SliderCrankInput } from './model';

export const MM = 1000, DEG = Math.PI / 180;
export const ROD_MM = 140, START_CRANK = 40, START_DEG = 60;
/** Chapter SSOT M04: r = 40 mm (source, checked), r = 30 mm (source), r = 50 mm (new, OI-06, shown as draft). Rod 140 mm. */
export const CRANKS = [30, 40, 50] as const;
export type CrankMm = (typeof CRANKS)[number];
export const isCrank = (n: number): n is CrankMm => (CRANKS as readonly number[]).includes(n);
export const inputOf = (crankMm: number): SliderCrankInput => ({ r: crankMm / MM, l: ROD_MM / MM, e: 0, branch: 1 });
export const runFor = (crankMm: number): Run => runOf(inputOf(crankMm));
/** The guess is a whole number of crank lengths: 1 is the common slip (stroke = crank), 2 is the model's answer, 3 is the other side of it. */
export const GUESSES = [1, 2, 3] as const;
export type Guess = (typeof GUESSES)[number];

export const arrive = 'Turn the crank and watch the piston.';
export const caveat = 'Ideal rigid parts and frictionless pins. The cylinder line passes through the crank pivot, as in an in-line engine; with the line moved off the pivot the stroke is no longer twice the crank, and that is not shown here.';

/** Dead centres: the crank at 0 degrees puts the piston furthest out, at 180 degrees furthest in (crank and rod in line). */
export const DEAD_CENTRES = { out: 0, in: 180 } as const;
export interface CrankRecord {
  /** The learner's optional guess, in crank lengths; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  /** The piston has been seen at its outer / inner end. */
  readonly out: boolean;
  readonly in: boolean;
}
export interface StationSnapshot {
  readonly crank: CrankMm;
  /** The crank angle in degrees, 0 to 360. Shared with the 2D Experiment. */
  readonly deg: number;
  readonly records: Readonly<Record<CrankMm, CrankRecord>>;
  /** Show the stroke: markers at both dead centres in the scene and the arithmetic below. Display only. */
  readonly stroke: boolean;
}
const blank: CrankRecord = { guess: null, out: false, in: false };
export const startSnapshot: StationSnapshot = { crank: START_CRANK, deg: START_DEG, records: { 30: blank, 40: blank, 50: blank }, stroke: false };

export const isTested = (rec: CrankRecord): boolean => rec.out && rec.in;
export const testedCount = (s: StationSnapshot): number => CRANKS.filter(c => isTested(s.records[c])).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === CRANKS.length;
export const foundCount = (rec: CrankRecord): number => Number(rec.out) + Number(rec.in);

/** Slider position in mm from the crank pivot, from the model. */
export const sliderMm = (crankMm: number, deg: number): number => queryAt(inputOf(crankMm), deg * DEG).x! * MM;
export const strokeMm = (crankMm: number): number => Math.round(runFor(crankMm).stroke! * MM);
export const outerMm = (crankMm: number): number => Math.round(runFor(crankMm).xMax! * MM);
export const innerMm = (crankMm: number): number => Math.round(runFor(crankMm).xMin! * MM);

// ---- state changes: each returns a patch for the store ----
export const chooseCrank = (s: StationSnapshot, crank: CrankMm): Partial<StationSnapshot> => (crank === s.crank ? {} : { crank });
/** An optional guess, allowed until the test is done (a guess made after seeing the answer would teach nothing). Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  const rec = s.records[s.crank];
  if (isTested(rec)) return {};
  return { records: { ...s.records, [s.crank]: { ...rec, guess: rec.guess === guess ? null : guess } } };
}
const wrap = (d: number) => ((d % 360) + 360) % 360;
/** Does turning from `from` to `to` (the short way) pass through `target`? A jump of more than a quarter turn counts only where it lands. */
function reaches(from: number, to: number, target: number): boolean {
  const delta = ((to - from + 540) % 360) - 180; // signed short-way turn, -180 to 180
  const landed = Math.abs(((to - target + 540) % 360) - 180) <= 1.5;
  if (Math.abs(delta) > 90) return landed;
  const offset = ((target - from + 540) % 360) - 180; // where the target lies relative to the start, short way
  return landed || (delta >= 0 ? offset >= 0 && offset <= delta : offset <= 0 && offset >= delta);
}
/** Turn the crank to an angle. Passing a dead centre records that it was seen, so dragging, keys and Play all count the same. */
export function turnTo(s: StationSnapshot, degrees: number): Partial<StationSnapshot> {
  const deg = wrap(degrees), rec = s.records[s.crank];
  const out = rec.out || reaches(s.deg, deg, DEAD_CENTRES.out), inn = rec.in || reaches(s.deg, deg, DEAD_CENTRES.in);
  if (deg === s.deg && out === rec.out && inn === rec.in) return {};
  return { deg, records: out === rec.out && inn === rec.in ? s.records : { ...s.records, [s.crank]: { ...rec, out, in: inn } } };
}
export const toggleStroke = (s: StationSnapshot): Partial<StationSnapshot> => ({ stroke: !s.stroke });

// ---- sentences, all from the model ----
export const guessLabel = (crank: number, g: Guess): string => `${g * crank} mm`;
/** The question the station asks for each crank. The two what-ifs say what changed, so the guess is about that change. */
export function question(crank: CrankMm): string {
  return crank === START_CRANK ? 'With a 40 mm crank, how far does the piston travel between its two ends?' : `A ${crank} mm crank now. How far does the piston travel between its two ends?`;
}
export const foundText = (rec: CrankRecord): string => `Ends seen: ${foundCount(rec)} of 2`;
export function headline(crank: CrankMm): string {
  return `The piston travelled ${strokeMm(crank)} mm between its two ends: twice the ${crank} mm crank.`;
}
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(rec: CrankRecord, crank: CrankMm): string {
  if (rec.guess === null) return '';
  const said = guessLabel(crank, rec.guess);
  return rec.guess === 2 ? `You guessed ${said}: that matches.` : `You guessed ${said}; the stroke is ${strokeMm(crank)} mm. Show the stroke explains why.`;
}
/** How this crank differs from the start crank, as stroke: twice the crank change. Empty for the start crank itself. */
export function compareLine(crank: CrankMm): string {
  if (crank === START_CRANK) return '';
  const d = Math.abs(crank - START_CRANK), more = crank > START_CRANK;
  return `Compared with the ${START_CRANK} mm crank: ${d} mm ${more ? 'more' : 'less'} crank gives ${2 * d} mm ${more ? 'more' : 'less'} stroke.`;
}
/** Where the piston pin stands at each end, measured from the crank pivot. */
export const endsLine = (crank: CrankMm): string =>
  `At the ends the crank and rod line up: the piston pin is ${outerMm(crank)} mm from the crank pivot with the crank pointing out (rod + crank), and ${innerMm(crank)} mm with it folded back (rod − crank).`;
/** The outcome line after the test: what was seen, whether the guess matched, and the reason. Empty before the test is done. */
export function outcome(s: StationSnapshot): string {
  const rec = s.records[s.crank];
  if (!isTested(rec)) return '';
  return [headline(s.crank), guessLine(rec, s.crank), compareLine(s.crank), endsLine(s.crank)].filter(Boolean).join(' ');
}
/** The one line of arithmetic behind the stroke, for the equation on request. */
export function equation(crank: CrankMm): string {
  const out = outerMm(crank), inn = innerMm(crank);
  return `stroke = (rod + crank) − (rod − crank) = (${ROD_MM} + ${crank}) − (${ROD_MM} − ${crank}) = ${out} − ${inn} = ${out - inn} mm = 2 × ${crank} mm`;
}
/** Step of crank angle between the small ticks on the stroke bar, in degrees. */
export const STEP_DEG = 30;
/** How far the piston pin moves in each equal step of crank angle over the half turn from the outer end (0) to the inner end (180), in mm, from the model. */
export function stepTravel(crank: CrankMm): readonly { readonly from: number; readonly to: number; readonly mm: number }[] {
  const out: { from: number; to: number; mm: number }[] = [];
  for (let d = 0; d < 180; d += STEP_DEG) out.push({ from: d, to: d + STEP_DEG, mm: Math.abs(sliderMm(crank, d + STEP_DEG) - sliderMm(crank, d)) });
  return out;
}
/** The sentence for the ticks: equal steps of the crank, unequal steps of the piston, with the smallest and the largest step read from the model. Positions only, no speed (PV14). */
export function stepsLine(crank: CrankMm): string {
  const steps = stepTravel(crank), small = steps.reduce((a, b) => (b.mm < a.mm ? b : a)), large = steps.reduce((a, b) => (b.mm > a.mm ? b : a));
  return `The small ticks on the bar show the piston pin at every ${STEP_DEG} degrees of crank. Equal steps of the crank do not move the piston by equal amounts: ${small.mm.toFixed(1)} mm between ${small.from} and ${small.to} degrees, ${large.mm.toFixed(1)} mm between ${large.from} and ${large.to} degrees.`;
}
/** What did you learn: shown when all three cranks are tested. Draft wording of the chapter's M04 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const found = CRANKS.map(c => `${strokeMm(c)} mm for a ${c} mm crank`).join(', ');
  return `You found strokes of ${found}. In this in-line engine the piston always travels twice the crank length between its two ends: furthest out when crank and rod line up one way, furthest in when they fold back.`;
}
/** Status pill: how far the learner is. */
export const progressText = (s: StationSnapshot): string => `Cranks tested: ${testedCount(s)} of ${CRANKS.length}`;
export const titleFor = (crank: CrankMm): string => `${crank} mm crank`;
