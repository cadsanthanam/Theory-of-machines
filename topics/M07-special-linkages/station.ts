// M07 Plant station, "Vehicle bay and fixture shop": the toggle (hold-down) clamp as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every position comes from model.ts (toggleAt, armPerHandle);
// this file only decides what the station asks, accepts and says. Kinematics only (chapter SSOT PV14): how far the jaw moves, never how hard it presses.
// DRAFT written without an approved source (chapter SSOT OI-04): the clamp's dimensions (OI-06), the three windows of the handle's swing, the setting (OI-08) and every sentence are proposals.
import { armPerHandle, toggleAt } from './model';
import type { ToggleDims } from './model';

export const MM = 1000, DEG = Math.PI / 180;
/** The generic teaching hold-down clamp (a PROPOSAL, OI-06), metres. Arm pivot D at the origin, handle pivot A 83 mm right and 20 mm up. The three pins A, B, C are in line when the handle is at 5 degrees. */
export const DIMS: ToggleDims = { A: [0.083, 0.02], a: 0.032, b: 0.081, c: [0.03, -0.02], jaw: 0.105 };
/** The handle angle H is counted from the stop: 0 is the handle down on its stop (locked), the links line up at OVER degrees, the clamp is fully open at OPEN degrees. */
export const OVER = 5, OPEN = 105;
/** The model's own coordinate: degrees of handle crank turned from the toggle position, positive opening. */
export const modelDeg = (H: number): number => H - OVER;

export type WindowId = 'opening' | 'middle' | 'last';
export interface Window { readonly id: WindowId; readonly label: string; readonly from: number; readonly to: number }
/** Three places where the handle is turned through the same 10 degrees (from the first number down to the second). The last ends exactly where the links line up. */
export const WINDOWS: readonly Window[] = [
  { id: 'opening', label: 'Opening end', from: 100, to: 90 },
  { id: 'middle', label: 'Middle', from: 60, to: 50 },
  { id: 'last', label: 'Last 10° before the links line up', from: 15, to: 5 },
];
export const START_WINDOW: WindowId = 'middle';
export const winOf = (id: WindowId): Window => WINDOWS.find(w => w.id === id)!;
export type Guess = WindowId;
export const guessLabel = (g: Guess): string => (g === 'last' ? 'Last 10° before the links line up' : winOf(g).label);

export const arrive = 'Lower the handle and watch the jaw.';
export const caveat = 'Ideal rigid parts, no friction, no flexing. The station shows how far the jaw moves, not how hard it presses. This is a teaching clamp, not a real product. Draft: its sizes are teaching values.';

// ---- numbers from the model ----
const pose = (H: number) => toggleAt(DIMS, modelDeg(H) * DEG);
/** How far the jaw point has travelled along its own circular path from its lowest position (the toggle position) at handle angle H, in mm. This is arc length, not height. */
export const riseMm = (H: number): number => (pose(H).rise ?? 0) * MM;
/** How far the jaw moves while the handle is turned from H1 to H2, in mm along its path (always positive). */
export const travelMm = (H1: number, H2: number): number => Math.abs(riseMm(H1) - riseMm(H2));
export const windowTravel = (id: WindowId): number => { const w = winOf(id); return travelMm(w.from, w.to); };
/** Jaw movement per degree of handle at H, in mm per degree. */
export function perDegree(H: number): number {
  const p = pose(H), r = armPerHandle(DIMS, p);
  return r === null ? 0 : DIMS.jaw * MM * Math.abs(r) * DEG;
}
/** The largest jaw movement per degree anywhere in the handle's swing, and the handle angle where it happens, from the model sampled every 0.1 degree. Worked out once. */
let peak: { readonly H: number; readonly mm: number } | null = null;
export function peakPerDegree(): { readonly H: number; readonly mm: number } {
  if (peak) return peak;
  let best = { H: 0, mm: 0 };
  for (let i = 0; i <= OPEN * 10; i++) { const H = i / 10, mm = perDegree(H); if (mm > best.mm) best = { H, mm }; }
  return (peak = best);
}
/** The rate at H as a share of the largest rate in the swing, 0 to 1: the length of the rate bar inside Show toggle position (plan item P2-3). */
export const rateShare = (H: number): number => Math.min(1, perDegree(H) / peakPerDegree().mm);
/** What the rate bar says, for readers and screen readers alike. Movement per degree of handle: a position ratio, not a speed (PV14). */
export function rateLine(H: number): string {
  const p = peakPerDegree();
  return `Jaw movement per degree of handle: ${perDegree(H).toFixed(2)} mm here; the most anywhere in the swing is ${p.mm.toFixed(2)} mm, with the handle at ${Math.round(p.H)}°.`;
}
/** The sentence for the faint clamp inside Show toggle position: where it stands. */
export const ghostLine = `The faint clamp stands in the toggle position, handle at ${OVER}°, with the three pins A, B and C in one line.`;
/** The angle at the handle pin B between the handle crank and the link, in degrees; 180 when the links are in line. */
export const angleAtB = (H: number): number => (pose(H).toggleAngle ?? 0) / DEG;
/** The pins in the plane of the clamp, mm, arm pivot D at the origin. */
export function pinsMm(H: number): { A: readonly [number, number]; B: readonly [number, number]; C: readonly [number, number]; J: readonly [number, number]; theta: number } {
  const p = pose(H);
  return { A: [DIMS.A[0] * MM, DIMS.A[1] * MM], B: [p.B![0] * MM, p.B![1] * MM], C: [p.C![0] * MM, p.C![1] * MM], J: [p.J![0] * MM, p.J![1] * MM], theta: p.theta! };
}
/** How far back along its arc the jaw has come when the handle sits on its stop, past the toggle position, in mm. */
export const overRiseMm = (): number => riseMm(0);
export const armRadiusMm = (): number => Math.hypot(DIMS.c[0], DIMS.c[1]) * MM;

// ---- state ----
export interface WindowRecord { readonly from: boolean; readonly to: boolean }
export interface StationSnapshot {
  /** Handle angle H in degrees from the stop, 0 to OPEN. */
  readonly handle: number;
  readonly window: WindowId;
  /** The optional guess: where in the handle's swing the jaw moves most; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  readonly records: Readonly<Record<WindowId, WindowRecord>>;
  /** Show toggle position: the straight line through the pins and the arithmetic below. Display only. */
  readonly line: boolean;
}
const none: WindowRecord = { from: false, to: false };
export const startSnapshot: StationSnapshot = { handle: OPEN, window: START_WINDOW, guess: null, records: { opening: none, middle: none, last: none }, line: false };

export const isTested = (rec: WindowRecord): boolean => rec.from && rec.to;
export const testedCount = (s: StationSnapshot): number => WINDOWS.filter(w => isTested(s.records[w.id])).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === WINDOWS.length;
export const endsReached = (rec: WindowRecord): number => Number(rec.from) + Number(rec.to);
const AT = 0.5; // the handle counts as at a window's end within half a degree

// ---- state changes: each returns a patch for the store ----
const clampH = (h: number) => Math.min(OPEN, Math.max(0, h));
/** Choose a window: the handle goes to its first end, ready to be lowered through it. */
export function chooseWindow(s: StationSnapshot, id: WindowId): Partial<StationSnapshot> {
  const w = winOf(id);
  return id === s.window && Math.abs(s.handle - w.from) < 1e-9 ? {} : turnToStart(s, w);
}
function turnToStart(s: StationSnapshot, w: Window): Partial<StationSnapshot> {
  const rec = s.records[w.id], next = { ...rec, from: true };
  return { window: w.id, handle: w.from, records: { ...s.records, [w.id]: next } };
}
/** An optional guess, allowed until a window has been tested. Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  if (testedCount(s) > 0) return {};
  return { guess: s.guess === guess ? null : guess };
}
/** Move the handle. A move of up to 20 degrees is one continuous motion (a window end on the way was passed); a bigger jump counts only where it lands. Only the window on show records. */
export function turnTo(s: StationSnapshot, target: number): Partial<StationSnapshot> {
  const h = clampH(target), w = winOf(s.window), rec = s.records[w.id];
  const lo = Math.min(s.handle, h), hi = Math.max(s.handle, h), continuous = hi - lo <= 20;
  const reaches = (end: number) => Math.abs(h - end) <= AT || (continuous && lo - AT <= end && end <= hi + AT);
  const next = { from: rec.from || reaches(w.from), to: rec.to || reaches(w.to) };
  if (h === s.handle && next.from === rec.from && next.to === rec.to) return {};
  return next.from === rec.from && next.to === rec.to ? { handle: h } : { handle: h, records: { ...s.records, [w.id]: next } };
}
export const toggleLine = (s: StationSnapshot): Partial<StationSnapshot> => ({ line: !s.line });

// ---- sentences, all from the model ----
export const question = 'The handle turns the same 10° at three places in its swing. Where does the jaw move the most?';
export const windowPrompt = (id: WindowId): string => { const w = winOf(id); return `Lower the handle from ${w.from}° to ${w.to}°.`; };
export const foundText = (rec: WindowRecord): string => `Ends reached: ${endsReached(rec)} of 2`;
/** Live readout: the handle angle and how far the jaw has travelled along its arc from its lowest point, from the model. */
export const readout = (H: number): string => `Handle ${Math.round(H)}° · Jaw ${riseMm(H).toFixed(1)} mm along its arc`;
export function windowLine(id: WindowId): string {
  const w = winOf(id);
  return `With the handle going from ${w.from}° to ${w.to}°, the jaw moved ${windowTravel(id).toFixed(1)} mm along its arc.`;
}
/** Which window moved the jaw most, and the least. */
export function ranking(): { most: WindowId; least: WindowId } {
  const by = [...WINDOWS].sort((a, b) => windowTravel(b.id) - windowTravel(a.id));
  return { most: by[0]!.id, least: by[by.length - 1]!.id };
}
/** Whether the guess matched, in plain words. Empty when no guess was made or the tests are not all done. Neutral in tone: a miss is information, not a failure. */
export function guessLine(s: StationSnapshot): string {
  if (s.guess === null || !allTested(s)) return '';
  const most = ranking().most;
  return s.guess === most ? `You guessed ${guessLabel(s.guess).toLowerCase()}: that matches.` : `You guessed ${guessLabel(s.guess).toLowerCase()}; the jaw moved most in the ${guessLabel(most).toLowerCase()}. Show toggle position explains why.`;
}
/** The outcome line for the window on show; empty before both its ends are reached. After all three, the comparison and the guess are added. */
export function outcome(s: StationSnapshot): string {
  if (!isTested(s.records[s.window])) return '';
  const parts = [windowLine(s.window)];
  if (allTested(s)) { const r = ranking(); parts.push(`It moved most in the ${guessLabel(r.most).toLowerCase()} and least in the ${guessLabel(r.least).toLowerCase()}.`, guessLine(s)); }
  return parts.filter(Boolean).join(' ');
}
/** The arithmetic behind the toggle position, for the equation on request. */
/** Angle between the link BC and the line from D to C, in degrees (0 to 180). */
export function zetaDeg(H: number): number {
  const p = pose(H), dc = p.theta! + Math.atan2(DIMS.c[1], DIMS.c[0]), d = Math.abs((((p.gamma! - dc) / DEG) % 360 + 540) % 360 - 180);
  return d;
}
export function equation(H: number): string {
  return `arm turn per handle turn = a sin β / (r sin ζ), with a = ${(DIMS.a * MM).toFixed(0)} mm (crank), r = ${armRadiusMm().toFixed(1)} mm (D to C), β = ${angleAtB(H).toFixed(1)}° at the handle pin B and ζ = ${zetaDeg(H).toFixed(1)}° between the link and the line from D to C. When the links line up, β = 180°, sin β = 0 and the arm does not turn.`;
}
/** What did you learn: shown when all three windows are tested. Draft wording of the chapter's M07 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const nums = WINDOWS.map(w => `${windowTravel(w.id).toFixed(1)} mm`).join(', '), r = ranking();
  // The ordering is read from ranking(), so the sentence cannot disagree with the three numbers beside it (audit A-01).
  return `The same 10° of handle moved the jaw ${nums} (opening end, middle, last 10°): most in the ${guessLabel(r.most).toLowerCase()}, least in the ${guessLabel(r.least).toLowerCase()}. Over the last part of the swing, as the links come into a straight line, the jaw moves less and less for the same turn of the handle, and it stops where they line up. The jaw is lowest there; on the stop, 5° further, it has come back ${overRiseMm().toFixed(1)} mm along its arc.`;
}
export const progressText = (s: StationSnapshot): string => `Windows tested: ${testedCount(s)} of ${WINDOWS.length}`;
