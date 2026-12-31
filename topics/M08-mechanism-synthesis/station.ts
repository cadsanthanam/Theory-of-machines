// M08 Plant station, "Design office": finding the one pivot that turns a rigid wiper blade from its first set position to its second, as pure state and sentences
// (guess, test, explain, what did you learn). No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code.
// Every position comes from model.ts; this file only decides what the station asks, accepts and says. Kinematics only (chapter SSOT PV14).
// DRAFT written without an approved source (chapter SSOT OI-04): the first case is the chapter's checked case [Source] [Checked]; the second case, the peg range, the
// tolerance, the setting (OI-08) and every sentence are proposals.
import { centreLine, landing, miss, offLine, pivotOf, turnAngle } from './model';
import type { Blade, Pt } from './model';

export const MM = 1000, DEG = Math.PI / 180;
const mm = (a: readonly [number, number]): Pt => [a[0] / MM, a[1] / MM];
export type CaseId = 'source' | 'tilt';
export interface Case { readonly id: CaseId; readonly label: string; readonly blade: Blade; readonly note: string }
/** Case 1 is the chapter's checked case: A1(20, 0), B1(20, 30), A2(0, 20), B2(-30, 20) mm, pivot (0, 0), a quarter turn. Case 2 (a PROPOSAL, OI-06): the same blade turned through 53.13 degrees about (5, -10). */
export const CASES: readonly Case[] = [
  { id: 'source', label: 'Case 1', note: '90° turn', blade: { A1: mm([20, 0]), B1: mm([20, 30]), A2: mm([0, 20]), B2: mm([-30, 20]) } },
  { id: 'tilt', label: 'Case 2', note: '53° turn', blade: { A1: mm([25, -10]), B1: mm([25, 20]), A2: mm([17, 6]), B2: mm([-7, 24]) } },
];
export const caseOf = (id: CaseId): Case => CASES.find(c => c.id === id)!;
/** The peg moves in whole millimetres over this part of the board. */
export const PEG_X: readonly [number, number] = [-60, 60], PEG_Y: readonly [number, number] = [-45, 55];
export const START_PEG: readonly [number, number] = [-20, 15];
/** A peg counts as the pivot when the blade lands within this many mm of both marks. */
export const HIT_MM = 0.5;

export type Guess = 'one' | 'line' | 'anywhere';
export const GUESSES: readonly { id: Guess; label: string }[] = [
  { id: 'one', label: 'Only one place' }, { id: 'line', label: 'A whole line of places' }, { id: 'anywhere', label: 'Anywhere' },
];
export const guessLabel = (g: Guess): string => GUESSES.find(x => x.id === g)!.label;

export const arrive = 'Move the peg, then swing the wiper.';
export const question = 'The wiper must turn from the first position to the second. How many peg positions can do it?';
export const caveat = 'Ideal rigid blade and arm. Only the two end positions are set; the sweep between them is not designed here and nothing is said about collisions or manufacture. This is a teaching wiper, not a real product. Draft: Case 2 and the numbers beyond Case 1 are teaching values.';

// ---- numbers from the model ----
const bladeOf = (id: CaseId): Blade => caseOf(id).blade;
/** The required turn of the blade, degrees (anticlockwise). */
export const turnDeg = (id: CaseId): number => turnAngle(bladeOf(id)) / DEG;
/** The one pivot, mm. */
export function pivotMm(id: CaseId): readonly [number, number] {
  const p = pivotOf(bladeOf(id));
  return [p![0] * MM, p![1] * MM];
}
/** Where the blade's marks are when the peg is at `peg` (mm) and the turn is `t` of the full turn (0 to 1), mm. */
export function marksMm(id: CaseId, peg: readonly [number, number], t: number): { A: readonly [number, number]; B: readonly [number, number] } {
  const L = landing(bladeOf(id), mm(peg), turnAngle(bladeOf(id)) * t);
  return { A: [L.A[0] * MM, L.A[1] * MM], B: [L.B[0] * MM, L.B[1] * MM] };
}
/** The box (mm) that holds the whole blade, both marks and the peg through the full turn for this peg, with margin. Marks move affinely with the peg for a fixed turn, so the extremes over all pegs are at the corners of the peg range: this box fits every allowed trial (Codex P2 on PR 60). */
export function motionBox(id: CaseId, peg: readonly [number, number], margin = 8): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = peg[0], x1 = peg[0], y0 = peg[1], y1 = peg[1];
  for (let i = 0; i <= 24; i++) {
    const m = marksMm(id, peg, i / 24);
    for (const p of [m.A, m.B]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  }
  return { x0: x0 - margin, y0: y0 - margin, x1: x1 + margin, y1: y1 + margin };
}
/** How far each mark lands from its target after the full turn, mm. */
export function missMm(id: CaseId, peg: readonly [number, number]): { A: number; B: number } {
  const m = miss(bladeOf(id), mm(peg));
  return { A: m.A * MM, B: m.B * MM };
}
/** How far the peg is from the centre line of mark A's move and of mark B's move, mm (always positive). */
export function lineDistMm(id: CaseId, peg: readonly [number, number]): { A: number; B: number } {
  const b = bladeOf(id), P = mm(peg);
  return { A: Math.abs(offLine(centreLine(b.A1, b.A2), P)) * MM, B: Math.abs(offLine(centreLine(b.B1, b.B2), P)) * MM };
}
/** Distance from the peg to the true pivot, mm. */
export const pegToPivotMm = (id: CaseId, peg: readonly [number, number]): number => { const c = pivotMm(id); return Math.hypot(peg[0] - c[0], peg[1] - c[1]); };
/** Miss per millimetre the peg is off: 2 sin(turn / 2). */
export const missPerMm = (id: CaseId): number => 2 * Math.abs(Math.sin(turnAngle(bladeOf(id)) / 2));
export const isHit = (id: CaseId, peg: readonly [number, number]): boolean => { const m = missMm(id, peg); return m.A < HIT_MM && m.B < HIT_MM; };

// ---- state ----
export interface StationSnapshot {
  readonly case: CaseId;
  /** The peg (the pivot you choose), mm. */
  readonly peg: readonly [number, number];
  /** How far the wiper has turned, 0 (first position) to 1 (the full turn). */
  readonly turn: number;
  /** The optional guess: how many peg positions can do it. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  /** Pegs (as "x,y") from which the wiper has been swung the full turn, per case. */
  readonly tried: Readonly<Record<CaseId, readonly string[]>>;
  /** Whether a peg that put the blade on both marks has been found, per case. */
  readonly found: Readonly<Record<CaseId, boolean>>;
  /** Show the centre lines: the two lines and where they cross. Display only. */
  readonly lines: boolean;
}
export const startSnapshot: StationSnapshot = { case: 'source', peg: START_PEG, turn: 0, guess: null, tried: { source: [], tilt: [] }, found: { source: false, tilt: false }, lines: false };
const key = (p: readonly [number, number]) => `${p[0]},${p[1]}`;
export const triedCount = (s: StationSnapshot): number => s.tried[s.case].length;
export const swungAny = (s: StationSnapshot): boolean => s.tried.source.length + s.tried.tilt.length > 0;

// ---- state changes: each returns a patch for the store ----
const clamp = (v: number, r: readonly [number, number]) => Math.min(r[1], Math.max(r[0], Math.round(v)));
/** Move the peg (whole mm). The wiper goes back to its first position: a new peg is a new try. */
export function setPeg(s: StationSnapshot, x: number, y: number): Partial<StationSnapshot> {
  const peg: readonly [number, number] = [clamp(x, PEG_X), clamp(y, PEG_Y)];
  return peg[0] === s.peg[0] && peg[1] === s.peg[1] ? {} : { peg, turn: 0 };
}
/** Turn the wiper. Reaching the full turn records the peg as tried, and as the pivot if both marks land on their targets. */
export function setTurn(s: StationSnapshot, t: number): Partial<StationSnapshot> {
  const turn = Math.min(1, Math.max(0, t));
  if (turn < 0.999) return turn === s.turn ? {} : { turn };
  const k = key(s.peg), list = s.tried[s.case], hit = isHit(s.case, s.peg);
  const tried = list.includes(k) ? s.tried : { ...s.tried, [s.case]: [...list, k] };
  const found = hit && !s.found[s.case] ? { ...s.found, [s.case]: true } : s.found;
  return { turn: 1, tried, found };
}
/**
 * A hand on the blade itself (plan item P2-2): turn the wiper towards an angle by the short way. The angle is counted like the wiper's own turn, in degrees from its
 * first position, signed as the case turns. The move itself is setTurn, so the wiper stays between its first position and the full turn and a full turn by hand counts as a try.
 */
export function dragTurn(s: StationSnapshot, degrees: number): Partial<StationSnapshot> {
  const full = turnDeg(s.case);
  if (!Number.isFinite(degrees) || Math.abs(full) < 1e-9) return {};
  const now = full * s.turn, delta = ((((degrees - now) % 360) + 540) % 360) - 180;
  return setTurn(s, (now + delta) / full);
}
export function chooseCase(s: StationSnapshot, id: CaseId): Partial<StationSnapshot> { return id === s.case ? {} : { case: id, peg: START_PEG, turn: 0, lines: s.lines }; }
/** An optional guess, allowed until the wiper has been swung once. Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  if (swungAny(s)) return {};
  return { guess: s.guess === guess ? null : guess };
}
export const toggleLines = (s: StationSnapshot): Partial<StationSnapshot> => ({ lines: !s.lines });

// ---- sentences, all from the model ----
export const readout = (s: StationSnapshot): string => `Peg (${s.peg[0]}, ${s.peg[1]}) mm · Turn ${Math.round(s.turn * Math.abs(turnDeg(s.case)))}° of ${Math.round(Math.abs(turnDeg(s.case)))}°`;
export const foundText = (s: StationSnapshot): string => `Pegs tried: ${triedCount(s)} · Pivot found: ${s.found[s.case] ? 'yes' : 'not yet'}`;
const f1 = (v: number) => v.toFixed(1);
/** The outcome line: empty until the wiper has been swung the full turn. */
export function outcome(s: StationSnapshot): string {
  if (s.turn < 0.999) return '';
  const m = missMm(s.case, s.peg), turn = Math.round(Math.abs(turnDeg(s.case)));
  if (isHit(s.case, s.peg)) return `The wiper turned ${turn}° about the peg at (${s.peg[0]}, ${s.peg[1]}) mm and the blade landed on both marks. ${triedCount(s) < 2 ? 'Now move the peg a little and swing again: does any other peg work?' : ''}`.trim();
  return `The wiper turned ${turn}° about the peg at (${s.peg[0]}, ${s.peg[1]}) mm. Mark A landed ${f1(m.A)} mm from its target and mark B ${f1(m.B)} mm: the blade points the right way but is in the wrong place.`;
}
/** Whether the guess matched, in plain words. Empty before a pivot is found and another peg tried. Neutral in tone: a miss is information. */
export function guessLine(s: StationSnapshot): string {
  if (s.guess === null || !learnedReady(s)) return '';
  return s.guess === 'one' ? `You guessed ${guessLabel(s.guess).toLowerCase()}: that matches.` : `You guessed ${guessLabel(s.guess).toLowerCase()}; only one peg position worked. Show the centre lines explains why.`;
}
const learnedReady = (s: StationSnapshot): boolean => s.found[s.case] && triedCount(s) >= 2;
/** The numbers behind the centre lines, for the Show the centre lines panel. */
export function linesText(s: StationSnapshot): string {
  const d = lineDistMm(s.case, s.peg), c = pivotMm(s.case);
  return `Mark A has to go from A1 to A2, so the peg must be equally far from both: on the centre line of A1 and A2. The peg is ${f1(d.A)} mm from that line. Mark B moves from B1 to B2: the peg is ${f1(d.B)} mm from the centre line of B1 and B2. The lines cross at (${c[0].toFixed(0)}, ${c[1].toFixed(0)}) mm, the only place on both.`;
}
export function equation(s: StationSnapshot): string {
  const th = Math.abs(turnDeg(s.case)), d = pegToPivotMm(s.case, s.peg), m = missPerMm(s.case) * d;
  return `miss = 2 sin(θ/2) × d = 2 sin(${(th / 2).toFixed(1)}°) × ${f1(d)} mm = ${f1(m)} mm, with θ = ${th.toFixed(1)}° the turn the two blade positions need and d the peg's distance from the pivot.`;
}
/** What did you learn: shown when a pivot is found and another peg tried. Draft wording of the chapter's M08 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!learnedReady(s)) return '';
  const c = pivotMm(s.case);
  return `Two set positions of a rigid blade allow exactly one pivot, (${c[0].toFixed(0)}, ${c[1].toFixed(0)}) mm, where the centre line of A1 and A2 crosses the centre line of B1 and B2. Every other peg misses by ${missPerMm(s.case).toFixed(2)} mm for each millimetre it is off. Design starts from the motion you need.`;
}
