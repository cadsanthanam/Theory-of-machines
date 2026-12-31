// M05 Plant station, "Machine shop": the teaching loop as pure state and sentences (question, optional guess, outcome, reason, what did you learn; chapter SSOT PV15).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. Every number comes from model.ts through content.ts (solve);
// this file only decides what the station asks, accepts and says. Kinematics only (chapter SSOT PV14). Draft wording, not faculty-approved.
import { alphaText, n, solve } from './content';
import type { Answers } from './content';
import { partById } from './parts';
import { START_CASE } from './plantStore';
import type { CaseKey, CaseRecord, CaseValues, Guess, PlantSnapshot } from './plantStore';

export const RPM_SHOWN = 30; // the station's steady crank speed, rev/min
const answers = (c: CaseValues): Answers => solve({ d: c.d, r: c.r, L: c.L, rod: c.rod, rpm: RPM_SHOWN });
const CRANKS: readonly number[] = partById('crank').choices.map(c => c.value);

export const arrive = 'Press Play and compare the time the ram takes to cut with the time it takes to return.';
export const GUESSES: readonly Guess[] = ['less', 'same', 'more'];

// ---- state: one record per case, kept for the page session ----
const KEYS: readonly CaseKey[] = ['r', 'L', 'd', 'rod'];
export const caseKey = (c: CaseValues): string => KEYS.map(k => c[k]).join('|');
export const isStart = (c: CaseValues): boolean => KEYS.every(k => c[k] === START_CASE[k]);
const blank: CaseRecord = { guess: null, tested: false };
export const recordOf = (s: PlantSnapshot): CaseRecord => s.records[caseKey(s)] ?? blank;
const withRecord = (s: PlantSnapshot, patch: Partial<CaseRecord>): Partial<PlantSnapshot> => ({ records: { ...s.records, [caseKey(s)]: { ...recordOf(s), ...patch } } });
/** An optional guess, allowed until a full turn has been played. Choosing it again clears it. */
export function setGuess(s: PlantSnapshot, guess: Guess): Partial<PlantSnapshot> {
  const rec = recordOf(s);
  return rec.tested ? {} : withRecord(s, { guess: rec.guess === guess ? null : guess });
}
/** A full turn at constant speed has been played with the present case. */
export const finishTurn = (s: PlantSnapshot): Partial<PlantSnapshot> => (recordOf(s).tested ? {} : withRecord(s, { tested: true }));
/** The crank radii tested with the pivots as far apart as they are now. The lever and the rod do not matter here: they do not change the two times. */
export const cranksTested = (s: PlantSnapshot): readonly number[] =>
  CRANKS.filter(r => Object.entries(s.records).some(([key, rec]) => { const v = key.split('|').map(Number); return rec.tested && v[KEYS.indexOf('r')] === r && v[KEYS.indexOf('d')] === s.d; }));
export const progressText = (s: PlantSnapshot): string => `Cranks tested: ${cranksTested(s).length} of ${CRANKS.length}`;

// ---- sentences, all from the model ----
/** The one question of the station. A changed machine is compared with the start machine, so the answer can go any of three ways. */
export const question = (c: CaseValues): string => (isStart(c)
  ? 'The ram goes equally far both ways. How does the time for the cut compare with the time for the return?'
  : 'Compared with the start machine, how big a share of each turn does the cut take now?');
export const guessLabel = (c: CaseValues, g: Guess): string =>
  isStart(c) ? { less: 'Less time', same: 'The same time', more: 'More time' }[g] : { less: 'A smaller share', same: 'The same share', more: 'A bigger share' }[g];
/** The model's answer to the question. */
export function actual(c: CaseValues): Guess {
  const now = answers(c), [a, b] = isStart(c) ? [now.cutTime, now.backTime] : [now.cut, answers(START_CASE).cut];
  return Math.abs(a - b) <= 1e-9 * b ? 'same' : a < b ? 'less' : 'more';
}
export const headline = (c: CaseValues): string => `With the ${c.r} mm crank, cutting takes about ${answers(c).ratio.toFixed(1)} times as long as the return.`;
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(c: CaseValues, guess: Guess | null): string {
  if (guess === null) return '';
  const said = `You guessed ${guessLabel(c, guess).toLowerCase()}`, right = actual(c);
  if (guess === right) return `${said}: that matches.`;
  if (isStart(c)) return `${said}; the cut takes more time.`;
  return `${said}; it is ${guessLabel(c, right).toLowerCase()} ${right === 'same' ? 'as' : 'than'} on the start machine.`;
}
/** The reason that goes with the outcome, for the part the learner changed last. Every sentence is a property of the model (tests/what-if.test.ts). */
export function reasonFor(last: CaseKey | null, c: CaseValues): string {
  const a = answers(c);
  if (last === null || isStart(c)) return `The distance is the same both ways, but the crank turns ${n(a.cut, 1)}° during the cut and only ${n(a.back, 1)}° during the return.`;
  return {
    r: 'The crank radius sets how unequal the two times are: a longer crank, a quicker return.',
    L: `The lever length sets the ram stroke (now ${n(a.stroke, 1)} mm). The two times do not depend on it.`,
    d: 'The pivot distance sets how unequal the two times are: further apart, more nearly equal.',
    rod: 'The rod length only shifts the ram along its guide. The stroke and the two times do not depend on it.',
  }[last];
}
/** The outcome after a full turn: what happened, whether the guess matched, and why. Empty before the test is done. */
export function outcome(s: PlantSnapshot): string {
  const rec = recordOf(s);
  return rec.tested ? [headline(s), guessLine(s, rec.guess), reasonFor(s.last, s)].filter(Boolean).join(' ') : '';
}
/** The arithmetic behind the outcome, for the equation on request. */
export function equation(c: CaseValues): readonly string[] {
  const a = answers(c), alpha = alphaText(a), cut = n(a.cut, 1), back = n(a.back, 1);
  return [
    `The angle α is half of the lever's swing. sin α = crank radius / pivot distance = ${c.r} / ${c.d} = ${n(a.k, 3)}, so α = ${alpha}°.`,
    `The crank turns 180° + 2 × ${alpha}° = ${cut}° during the cut and 180° − 2 × ${alpha}° = ${back}° during the return.`,
    `The crank is steady, so cutting time / return time = ${cut} / ${back} = ${n(a.ratio, 2)}.`,
  ];
}
/**
 * What did you learn: shown when all three cranks are tested with the pivots as they are now. Draft wording of the chapter's M05 take-away `[New]` (equal distance, unequal time).
 * Its second half, that the turning direction matters, is left out: this station does not reverse the crank.
 */
export function learned(s: PlantSnapshot): string {
  if (cranksTested(s).length < CRANKS.length) return '';
  const list = (parts: readonly string[]) => `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]!}`;
  const ratios = list(CRANKS.map(r => answers({ ...s, r }).ratio.toFixed(1)));
  return `With the pivots ${s.d} mm apart, cutting took about ${ratios} times as long as the return for cranks of ${list(CRANKS.map(String))} mm. The ram goes equally far both ways, but the crank turns further during the cut. A longer crank makes the two times more unequal. This holds for a steady crank that is shorter than the distance between the pivots.`;
}
