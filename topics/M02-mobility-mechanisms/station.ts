// M02 Plant station, "Fixture bay": the teaching loop as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every count comes from model.ts and
// every pose from mechanisms.ts; this file only decides what the station asks, accepts and says. Kinematics only (chapter SSOT PV14).
// Wording is draft plain language (chapter SSOT section 6, M02, take-away marked [New]); it is not Concepts text and not faculty-approved.
import { counted, mechanismById, poseOf } from './mechanisms';
import type { Mechanism, MechanismId } from './mechanisms';

/** The three frames on the fixture table: the start frame and the two what-ifs of the chapter SSOT (add a brace, add a fifth bar). */
export type RigId = Extract<MechanismId, 'fourbar' | 'braced' | 'fivebar'>;
export interface RigInfo { readonly id: RigId; readonly choice: string; readonly title: string }
export const RIGS: readonly RigInfo[] = [
  { id: 'fourbar', choice: 'Four-bar (start)', title: 'Four-bar' },
  { id: 'braced', choice: 'Add a brace', title: 'Four-bar with a brace' },
  { id: 'fivebar', choice: 'Swap for a five-bar', title: 'Five-bar' },
];
export const rigById = (id: RigId): RigInfo => RIGS.find(r => r.id === id)!;
export const GUESSES = [0, 1, 2] as const;

export const arrive = 'How many hands does it take to hold every bar still?';
/** The name of the count, shown once beside the equation. Working decision of 22 December 2026 (card C1-01), provisional until faculty ratify the name. */
export const countName = 'This sum is the mobility count. Its engineering name is the Kutzbach criterion.';
export const caveat = 'The count is a first check. It assumes ordinary shapes, and joints that each take away something new. Special shapes, such as bars lined up straight, can move or lock differently.';

export interface RigRecord {
  /** The learner's optional guess of the hands needed; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: number | null;
  /** One flag per hand: that hand has been moved at least once. */
  readonly moved: readonly boolean[];
  /** A rigid frame has no hand to move, so the test is pushing on it. */
  readonly pushed: boolean;
}
export interface StationSnapshot {
  readonly rig: RigId;
  /** Hand angles (degrees) of each rig, kept so a rig comes back as the learner left it. */
  readonly values: Readonly<Record<RigId, readonly number[]>>;
  readonly records: Readonly<Record<RigId, RigRecord>>;
  /** Count it is open: the counts and the equation are shown, and the pins that join three bars are ringed. Display only. */
  readonly counting: boolean;
  /** The last hand movement was refused because the bars cannot reach that far (X4). */
  readonly limit: boolean;
}

export const mechanismOf = (rig: RigId): Mechanism => mechanismById(rig);
export const startValues = (rig: RigId): readonly number[] => mechanismOf(rig).handles.map(h => h.start);
export const handsNeeded = (rig: RigId): number => counted(mechanismOf(rig)).mobility;
const blank = (rig: RigId): RigRecord => ({ guess: null, moved: mechanismOf(rig).handles.map(() => false), pushed: false });
export const startSnapshot: StationSnapshot = {
  rig: 'fourbar',
  values: { fourbar: startValues('fourbar'), braced: startValues('braced'), fivebar: startValues('fivebar') },
  records: { fourbar: blank('fourbar'), braced: blank('braced'), fivebar: blank('fivebar') },
  counting: false,
  limit: false,
};

/** The test is done when every hand has been moved, or, for a frame with no hand to move, when it has been pushed. */
export function isTested(rec: RigRecord, rig: RigId): boolean {
  return mechanismOf(rig).handles.length === 0 ? rec.pushed : rec.moved.every(Boolean);
}
export const testedCount = (s: StationSnapshot): number => RIGS.filter(r => isTested(s.records[r.id], r.id)).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === RIGS.length;

// ---- state changes: each returns a patch for the store ----
export function chooseRig(s: StationSnapshot, rig: RigId): Partial<StationSnapshot> {
  return rig === s.rig ? {} : { rig, counting: false, limit: false };
}
/** An optional guess, allowed until the test is done (a guess made after seeing the answer would teach nothing). Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: number): Partial<StationSnapshot> {
  const rec = s.records[s.rig];
  if (isTested(rec, s.rig)) return {};
  return { records: { ...s.records, [s.rig]: { ...rec, guess: rec.guess === guess ? null : guess } } };
}
/** Move a hand. A reach the bars cannot make is refused and said so, and no pose is invented (X4). */
export function moveHand(s: StationSnapshot, index: number, degrees: number): Partial<StationSnapshot> {
  const now = s.values[s.rig], next = now.map((v, i) => (i === index ? degrees : v));
  if (!poseOf(s.rig, next)) return { limit: true };
  const rec = s.records[s.rig], moved = rec.moved.map((m, i) => m || (i === index && degrees !== startValues(s.rig)[index]));
  return { values: { ...s.values, [s.rig]: next }, records: { ...s.records, [s.rig]: { ...rec, moved } }, limit: false };
}
/**
 * A hand on the machine itself (plan item P2-2): move hand `index` towards an angle by the short way, in whole degrees as the slider gives them.
 * A crank that turns all the way round wraps; any other hand stays inside its own range. The move itself is moveHand, so an impossible reach is refused in the same words.
 */
export function dragHand(s: StationSnapshot, index: number, degrees: number): Partial<StationSnapshot> {
  const h = mechanismOf(s.rig).handles[index];
  if (!h || !Number.isFinite(degrees)) return {};
  const now = s.values[s.rig][index] ?? h.start, delta = ((((degrees - now) % 360) + 540) % 360) - 180, want = Math.round(now + delta);
  const to = h.max - h.min >= 359 ? ((((want - h.min) % 360) + 360) % 360) + h.min : Math.min(h.max, Math.max(h.min, want));
  return to === now ? {} : moveHand(s, index, to);
}
/** The test for a rigid frame: push on it. Nothing moves, and that is the observation. */
export function pushFrame(s: StationSnapshot): Partial<StationSnapshot> {
  const rec = s.records[s.rig];
  return mechanismOf(s.rig).handles.length === 0 ? { records: { ...s.records, [s.rig]: { ...rec, pushed: true } } } : {};
}
export const toggleCounting = (s: StationSnapshot): Partial<StationSnapshot> => ({ counting: !s.counting });

// ---- sentences, all from the counted model ----
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five'];
const word = (n: number): string => WORDS[n] ?? String(n);
const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);

export function headline(rig: RigId): string {
  const m = handsNeeded(rig);
  if (m === 0) return 'Nothing moved: this frame needs 0 hands, because it is rigid.';
  if (m === 1) return 'One hand moved every bar: this frame needs 1 hand.';
  return `Each hand moves the bars on its own: this frame needs ${m} hands.`;
}
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(rec: RigRecord, rig: RigId): string {
  if (rec.guess === null) return '';
  const m = handsNeeded(rig);
  return rec.guess === m ? `You guessed ${rec.guess}: that matches.` : `You guessed ${rec.guess}; it needs ${m}. The count shows why.`;
}
/** How the frame differs from the start frame, as the arithmetic of the count. Empty for the start frame itself. */
export function compareLine(rig: RigId): string {
  if (rig === 'fourbar') return '';
  const base = counted(mechanismOf('fourbar')), c = counted(mechanismOf(rig));
  const dn = c.n - base.n, dj = c.j1 - base.j1;
  const adds = 3 * dn, takes = 2 * dj;
  return `Compared with the four-bar: ${word(dn)} more ${plural(dn, 'bar adds', 'bars add')} ${adds}, ${word(dj)} more ${plural(dj, 'joint takes', 'joints take')} away ${takes}, so ${base.mobility} + ${adds} − ${takes} = ${c.mobility}.`;
}
/** The model names the table cases' joints J1, J2, ... and the braced case A, B, ...; the drawing always uses letters. */
export const pinLetter = (id: string): string => (/^J\d+$/.test(id) ? String.fromCharCode(64 + Number(id.slice(1))) : id);
/** Letters of the pins that join three or more links (the frame is a link too), from the counted incidence. */
export const sharedPinLetters = (rig: RigId): readonly string[] => mechanismOf(rig).caseRecord.joints.filter(j => j.type === 'R' && j.members.length > 2).map(j => pinLetter(j.id));
/** Each such pin counts as one fewer joint than the bars it joins. */
export function sharedPinNote(rig: RigId): string {
  const shared = sharedPinLetters(rig);
  if (shared.length === 0) return '';
  const grounded = mechanismOf(rig).caseRecord.joints.filter(j => j.members.includes(0)).map(j => pinLetter(j.id)).filter(l => shared.includes(l));
  const frame = grounded.length ? ` (at ${grounded.join(' and ')} the frame is one of them)` : '';
  return `The pin${plural(shared.length, '', 's')} at ${shared.join(' and ')} join${plural(shared.length, 's', '')} three links${frame}, so each counts as two joints.`;
}
/** The outcome line after the test: what was seen, whether the guess matched, and the reason. Empty before the test is done. */
export function outcome(s: StationSnapshot): string {
  const rec = s.records[s.rig];
  if (!isTested(rec, s.rig)) return '';
  return [headline(s.rig), guessLine(rec, s.rig), compareLine(s.rig), sharedPinNote(s.rig)].filter(Boolean).join(' ');
}
/** The one line of arithmetic behind the count, for the equation on request. */
export function equation(rig: RigId): string {
  const c = counted(mechanismOf(rig));
  return `3 × (${c.n} − 1) − 2 × ${c.j1} = ${c.freeCoordinates} − ${c.constraints} = ${c.mobility}`;
}
/** Bridges this station's count in the plane to Station 1's count in space, shown with the equation (audit A-10). Draft wording, a proposal for faculty review. */
export const planeNote = 'This count is in the plane: a free bar has 3 freedoms and a pin joint takes away 2, leaving 1. Station 1 counted the same kind of joint in space: 6 freedoms, 5 taken away, 1 left.';
/** What the test asks the learner to do for this frame. */
export function testPrompt(rig: RigId): string {
  const n = mechanismOf(rig).handles.length;
  return n === 0 ? 'Push the bars and see whether anything moves.' : n === 1 ? 'Turn the hand and watch which bars move.' : 'Turn each hand in turn. Hold one still and turn the other.';
}
/** What did you learn: shown when all three frames are tested. Draft wording of the chapter's take-away `[New]`. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const hands = RIGS.map(r => `${r.title.toLowerCase()} ${handsNeeded(r.id)}`).join(', ');
  return `You found: ${hands}. Mobility is the number of independent inputs, or hands, needed to fix every bar. In the plane each new bar adds 3 freedoms and each new pin joint takes away 2.`;
}
/** Chips on the rig row: how far the learner is. */
export const progressText = (s: StationSnapshot): string => `Frames tested: ${testedCount(s)} of ${RIGS.length}`;

/** The question the station asks for each frame. The two what-ifs say what changed, so the guess is about that change. */
export function question(rig: RigId): string {
  if (rig === 'braced') return 'A brace now joins B to D. How many hands hold every bar still?';
  if (rig === 'fivebar') return 'One more bar, and the frame pins are now A and E. How many hands?';
  return 'How many hands hold every bar still?';
}
export const limitText = 'The bars cannot reach any further: this is the end of the hand’s travel.';
