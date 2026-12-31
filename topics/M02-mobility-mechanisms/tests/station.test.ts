import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { counted, mechanismById } from '../mechanisms';
import * as station from '../station';
import { GUESSES, RIGS, allTested, caveat, chooseRig, compareLine, countName, dragHand, equation, guessLine, handsNeeded, headline, isTested, learned, limitText, moveHand, outcome, planeNote, pushFrame, question, setGuess, sharedPinLetters, sharedPinNote, startSnapshot, startValues, testedCount, toggleCounting } from '../station';
import type { RigId, StationSnapshot } from '../station';

const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Do the test the way a learner does: move every hand, or push a rigid frame. */
function testRig(s: StationSnapshot, rig: RigId): StationSnapshot {
  let now = apply(s, chooseRig(s, rig));
  const hands = mechanismById(rig).handles.length;
  if (hands === 0) return apply(now, pushFrame(now));
  for (let i = 0; i < hands; i++) now = apply(now, moveHand(now, i, startValues(rig)[i]! + 10));
  return now;
}

describe('hands needed come from the counted model', () => {
  it('is 1 for the four-bar, 0 with a brace and 2 for the five-bar (chapter SSOT M02 what-ifs)', () => {
    expect(handsNeeded('fourbar')).toBe(1);
    expect(handsNeeded('braced')).toBe(0);
    expect(handsNeeded('fivebar')).toBe(2);
  });
  it('matches the counts the SSOT states: n = 4 j = 4, n = 5 j = 6, n = 5 j = 5', () => {
    const rows = RIGS.map(r => { const c = counted(mechanismById(r.id)); return [r.id, c.n, c.j1]; });
    expect(rows).toEqual([['fourbar', 4, 4], ['braced', 5, 6], ['fivebar', 5, 5]]);
  });
  it('names the count once, after the words "mobility count" (working decision on card C1-01), and shows it beside the equation', () => {
    expect(countName).toMatch(/mobility count\b.*\bKutzbach criterion\.$/);
    const others = [...Object.entries(station).filter(([k, v]) => typeof v === 'string' && k !== 'countName').map(([, v]) => v as string), ...RIGS.flatMap(r => [r.title, r.choice, headline(r.id), question(r.id), equation(r.id)])];
    expect(others).toContain(caveat);
    for (const s of others) expect(s).not.toMatch(/kutzbach|gr[uü]e?bler/i);
    const page = readFileSync('topics/M02-mobility-mechanisms/Plant.tsx', 'utf8');
    expect(page.match(/\{countName\}/g)).toHaveLength(1);
    expect(page).not.toMatch(/kutzbach/i);
  });
  it('writes the equation from the same counts', () => {
    expect(equation('fourbar')).toBe('3 × (4 − 1) − 2 × 4 = 9 − 8 = 1');
    expect(equation('braced')).toBe('3 × (5 − 1) − 2 × 6 = 12 − 12 = 0');
    expect(equation('fivebar')).toBe('3 × (5 − 1) − 2 × 5 = 12 − 10 = 2');
  });
});

describe('the test', () => {
  it('starts untested, on the four-bar, with no guess', () => {
    expect(RIGS.map(r => isTested(startSnapshot.records[r.id], r.id))).toEqual([false, false, false]);
    expect(startSnapshot.rig).toBe('fourbar');
    expect(startSnapshot.records.fourbar.guess).toBeNull();
    expect(outcome(startSnapshot)).toBe('');
  });
  it('is done for a hand-driven frame only when every hand has moved', () => {
    let s = apply(startSnapshot, chooseRig(startSnapshot, 'fivebar'));
    s = apply(s, moveHand(s, 0, 80));
    expect(isTested(s.records.fivebar, 'fivebar')).toBe(false);
    s = apply(s, moveHand(s, 1, 100));
    expect(isTested(s.records.fivebar, 'fivebar')).toBe(true);
  });
  it('does not count a hand set back to where it started as moved', () => {
    const s = apply(startSnapshot, moveHand(startSnapshot, 0, startValues('fourbar')[0]!));
    expect(isTested(s.records.fourbar, 'fourbar')).toBe(false);
  });
  it('is done for a rigid frame when it is pushed, and a push does nothing to a frame with a hand', () => {
    const rigid = apply(startSnapshot, chooseRig(startSnapshot, 'braced'));
    expect(isTested(rigid.records.braced, 'braced')).toBe(false);
    expect(isTested(apply(rigid, pushFrame(rigid)).records.braced, 'braced')).toBe(true);
    expect(pushFrame(startSnapshot)).toEqual({});
  });
  it('refuses a reach the bars cannot make, says so and keeps the last pose (X4)', () => {
    let s = apply(startSnapshot, chooseRig(startSnapshot, 'fivebar'));
    s = apply(s, moveHand(s, 1, 0));              // right hand pointing right ...
    s = apply(s, moveHand(s, 0, 180));            // ... and left hand pointing left: 7 units apart, the links reach 5.2
    expect(s.limit).toBe(true);
    expect(s.values.fivebar).toEqual([70, 0]);
    expect(limitText).toContain('cannot reach');
    s = apply(s, moveHand(s, 0, 60));
    expect(s.limit).toBe(false);
    expect(s.values.fivebar[0]).toBe(60);
  });
  it('keeps each frame as the learner left it when they switch', () => {
    let s = apply(startSnapshot, moveHand(startSnapshot, 0, 120));
    s = apply(s, chooseRig(s, 'braced'));
    s = apply(s, chooseRig(s, 'fourbar'));
    expect(s.values.fourbar[0]).toBe(120);
  });
});

describe('a hand on the machine (dragHand)', () => {
  it('moves the four-bar crank to the angle asked, in whole degrees, and counts as a move', () => {
    const s = apply(startSnapshot, dragHand(startSnapshot, 0, 90.4));
    expect(s.values.fourbar).toEqual([90]);
    expect(isTested(s.records.fourbar, 'fourbar')).toBe(true);
  });
  it('takes the short way round and wraps a crank that turns fully', () => {
    let s = apply(startSnapshot, moveHand(startSnapshot, 0, 350));
    s = apply(s, dragHand(s, 0, 10));
    expect(s.values.fourbar).toEqual([10]);
    s = apply(s, dragHand(s, 0, 359.6)); // rounds to 360, which is 0 on the slider
    expect(s.values.fourbar).toEqual([0]);
    s = apply(s, dragHand(s, 0, 350));
    expect(s.values.fourbar).toEqual([350]);
  });
  it('keeps a five-bar hand inside its own range', () => {
    let s = apply(startSnapshot, chooseRig(startSnapshot, 'fivebar'));
    s = apply(s, dragHand(s, 1, 200)); // the right hand goes from 110 towards 200 and stops at its end, 180
    expect(s.values.fivebar).toEqual([70, 180]);
    s = apply(s, dragHand(s, 0, 340)); // the left hand goes from 70 the short way towards 340 (through 0) and stops at 0
    expect(s.values.fivebar).toEqual([0, 180]);
  });
  it('refuses a reach the bars cannot make, in the same words as the slider', () => {
    let s = apply(startSnapshot, chooseRig(startSnapshot, 'fivebar'));
    s = apply(s, moveHand(s, 1, 30));
    const refused = dragHand(s, 0, 150);
    expect(refused).toEqual(moveHand(s, 0, 150));
    expect(refused).toEqual({ limit: true });
  });
  it('changes nothing for the same angle, a hand that does not exist or a rigid frame', () => {
    expect(dragHand(startSnapshot, 0, 60.2)).toEqual({});
    expect(dragHand(startSnapshot, 1, 90)).toEqual({});
    const braced = apply(startSnapshot, chooseRig(startSnapshot, 'braced'));
    expect(dragHand(braced, 0, 90)).toEqual({});
    expect(dragHand(startSnapshot, 0, Number.NaN)).toEqual({});
  });
});

describe('the optional guess', () => {
  it('can be set, changed and cleared before the test, and is never required', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 2));
    expect(s.records.fourbar.guess).toBe(2);
    s = apply(s, setGuess(s, 1));
    expect(s.records.fourbar.guess).toBe(1);
    s = apply(s, setGuess(s, 1));
    expect(s.records.fourbar.guess).toBeNull();
    expect(GUESSES).toEqual([0, 1, 2]);
  });
  it('is locked once the test is done, so it cannot be made after seeing the answer', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 2));
    s = testRig(s, 'fourbar');
    expect(setGuess(s, 1)).toEqual({});
    expect(s.records.fourbar.guess).toBe(2);
  });
  it('says plainly whether it matched, with no mark either way', () => {
    expect(guessLine({ guess: 1, moved: [true], pushed: false }, 'fourbar')).toBe('You guessed 1: that matches.');
    expect(guessLine({ guess: 2, moved: [true], pushed: false }, 'fourbar')).toBe('You guessed 2; it needs 1. The count shows why.');
    expect(guessLine({ guess: null, moved: [true], pushed: false }, 'fourbar')).toBe('');
  });
});

describe('feedback tied to the model', () => {
  it('states what was seen for each hand count', () => {
    expect(headline('fourbar')).toContain('1 hand');
    expect(headline('braced')).toContain('0 hands');
    expect(headline('fivebar')).toContain('2 hands');
  });
  it('explains the brace: one more bar adds 3, two more joints take away 4', () => {
    expect(compareLine('braced')).toBe('Compared with the four-bar: one more bar adds 3, two more joints take away 4, so 1 + 3 − 4 = 0.');
  });
  it('explains the fifth bar: one more bar adds 3, one more joint takes away 2', () => {
    expect(compareLine('fivebar')).toBe('Compared with the four-bar: one more bar adds 3, one more joint takes away 2, so 1 + 3 − 2 = 2.');
  });
  it('has no comparison for the start frame', () => expect(compareLine('fourbar')).toBe(''));
  it('names the shared pins of the brace from the incidence, and none for the others', () => {
    expect(sharedPinLetters('braced')).toEqual(['B', 'D']);
    expect(sharedPinNote('braced')).toBe('The pins at B and D join three links (at D the frame is one of them), so each counts as two joints.');
    expect(sharedPinLetters('fourbar')).toEqual([]);
    expect(sharedPinLetters('fivebar')).toEqual([]);
  });
  it('gives the outcome only after the test is done, and puts the guess line in it', () => {
    let s = apply(startSnapshot, setGuess(chooseRigState('braced'), 1));
    expect(outcome(s)).toBe('');
    s = testRig(s, 'braced');
    expect(outcome(s)).toBe('Nothing moved: this frame needs 0 hands, because it is rigid. You guessed 1; it needs 0. The count shows why. Compared with the four-bar: one more bar adds 3, two more joints take away 4, so 1 + 3 − 4 = 0. The pins at B and D join three links (at D the frame is one of them), so each counts as two joints.');
  });
  it('asks a question that says what changed', () => {
    expect(question('fourbar')).toBe('How many hands hold every bar still?');
    expect(question('braced')).toContain('brace');
    expect(question('fivebar')).toContain('One more bar');
  });
});
function chooseRigState(rig: RigId): StationSnapshot { return apply(startSnapshot, chooseRig(startSnapshot, rig)); }

describe('what did you learn', () => {
  it('appears only when all three frames are tested', () => {
    let s = testRig(startSnapshot, 'fourbar');
    expect(learned(s)).toBe('');
    s = testRig(s, 'braced');
    expect(allTested(s)).toBe(false);
    s = testRig(s, 'fivebar');
    expect(testedCount(s)).toBe(3);
    expect(learned(s)).toBe('You found: four-bar 1, four-bar with a brace 0, five-bar 2. Mobility is the number of independent inputs, or hands, needed to fix every bar. In the plane each new bar adds 3 freedoms and each new pin joint takes away 2.');
    // The bridge to Station 1's count in space names both counts and the freedom they agree on (audit A-10).
    expect(planeNote).toContain('3 freedoms and a pin joint takes away 2, leaving 1'); expect(planeNote).toContain('6 freedoms, 5 taken away, 1 left');
  });
  it('toggles Count it as display only, leaving every record alone', () => {
    const s = testRig(startSnapshot, 'fourbar');
    const on = apply(s, toggleCounting(s));
    expect(on.counting).toBe(true);
    expect(on.records).toBe(s.records);
    expect(apply(on, chooseRig(on, 'braced')).counting).toBe(false);
  });
});
