import { describe, expect, it } from 'vitest';
import reference from './reference.json';
import {
  CASES, HIT_MM, PEG_X, PEG_Y, START_PEG, caseOf, caveat, chooseCase, dragTurn, equation, foundText, guessLine, isHit, learned, lineDistMm, linesText, marksMm, missMm, motionBox, missPerMm, outcome, pegToPivotMm, pivotMm, readout, setGuess,
  setPeg, setTurn, startSnapshot, toggleLines, triedCount, turnDeg,
} from '../station';
import type { StationSnapshot } from '../station';
import { PARTS } from '../pivotView';

const near = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol);
const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
const swing = (s: StationSnapshot): StationSnapshot => apply(s, setTurn(s, 1));
const goTo = (s: StationSnapshot, x: number, y: number) => apply(s, setPeg(s, x, y));

describe('M08 station numbers come from the model (checked against the exact reference)', () => {
  it('Case 1 is the chapter case: pivot (0, 0), 90 degrees, marks as given', () => {
    near(pivotMm('source')[0], 0); near(pivotMm('source')[1], 0); near(turnDeg('source'), 90, 1e-9);
    const c = caseOf('source').blade; expect([c.A1[0] * 1000, c.A1[1] * 1000, c.B2[0] * 1000, c.B2[1] * 1000].map(Math.round)).toEqual([20, 0, -30, 20]);
  });
  it('Case 2 is a proposal: pivot (5, -10), 53.13 degrees', () => {
    near(pivotMm('tilt')[0], 5, 1e-9); near(pivotMm('tilt')[1], -10, 1e-9); near(turnDeg('tilt'), 53.13010235415598, 1e-9);
  });
  it('misses at the full turn equal the exact reference for every listed peg, and are equal at A and B', () => {
    for (const [name, r] of Object.entries(reference)) for (const p of r.pegs) {
      const mi = missMm(name as 'source' | 'tilt', [p.peg[0]!, p.peg[1]!]);
      near(mi.A, p.missA, 1e-9); near(mi.B, p.missB, 1e-9);
    }
  });
  it('the miss is 2 sin(theta/2) times the distance from the pivot (1.414 for a quarter turn, 0.893 for 53 degrees)', () => {
    near(missPerMm('source'), Math.SQRT2, 1e-12); near(missPerMm('tilt'), 2 * Math.sin((53.13010235415598 / 2) * Math.PI / 180), 1e-12);
    near(missMm('source', [-20, 15]).A, Math.SQRT2 * 25, 1e-9); near(pegToPivotMm('source', [-20, 15]), 25, 1e-12);
  });
  it('the marks start on position 1, end on position 2 for the right peg, and move on circles about the peg in between', () => {
    const a0 = marksMm('source', [0, 0], 0); near(a0.A[0], 20, 1e-9); near(a0.A[1], 0, 1e-9); near(a0.B[1], 30, 1e-9);
    const a1 = marksMm('source', [0, 0], 1); near(a1.A[0], 0, 1e-9); near(a1.A[1], 20, 1e-9); near(a1.B[0], -30, 1e-9); near(a1.B[1], 20, 1e-9);
    const h = marksMm('source', [0, 0], 0.5); near(Math.hypot(h.A[0], h.A[1]), 20, 1e-9); near(Math.hypot(h.B[0], h.B[1]), Math.hypot(20, 30), 1e-9);
  });
  it('distances to the centre lines are zero at the pivot, and the lines separate the pegs by the stated amounts', () => {
    const d = lineDistMm('source', [0, 0]); near(d.A, 0, 1e-9); near(d.B, 0, 1e-9);
    // the centre line of A1 (20,0) and A2 (0,20) is y = x: the peg (10, 0) is 10/sqrt2 mm from it
    near(lineDistMm('source', [10, 0]).A, 10 / Math.SQRT2, 1e-9);
  });
  it('a peg counts as the pivot only within half a millimetre of landing on both marks: whole-mm pegs only hit at the pivot', () => {
    expect(isHit('source', [0, 0])).toBe(true); expect(isHit('source', [1, 0])).toBe(false); expect(isHit('tilt', [5, -10])).toBe(true); expect(isHit('tilt', [5, -9])).toBe(false);
    expect(HIT_MM).toBe(0.5);
  });
});

describe('M08 station state and sentences', () => {
  it('starts on Case 1 with the peg at its start, nothing swung, no guess, lines hidden', () => {
    expect(startSnapshot.case).toBe('source'); expect(startSnapshot.peg).toEqual(START_PEG); expect(startSnapshot.turn).toBe(0);
    expect(startSnapshot.guess).toBeNull(); expect(startSnapshot.lines).toBe(false); expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe('');
    expect(foundText(startSnapshot)).toBe('Pegs tried: 0 · Pivot found: not yet'); expect(readout(startSnapshot)).toBe('Peg (-20, 15) mm · Turn 0° of 90°');
  });
  it('the peg moves in whole millimetres, stays on the board, and a new peg puts the wiper back at the first position', () => {
    let s = apply(startSnapshot, setTurn(startSnapshot, 0.5)); expect(s.turn).toBe(0.5);
    s = goTo(s, 3.6, 4.4); expect(s.peg).toEqual([4, 4]); expect(s.turn).toBe(0);
    s = goTo(s, 999, -999); expect(s.peg).toEqual([PEG_X[1], PEG_Y[0]]);
    expect(setPeg(s, s.peg[0], s.peg[1])).toEqual({});
  });
  it('a partial turn gives no outcome and records nothing; the full turn records the peg once', () => {
    let s = apply(startSnapshot, setTurn(startSnapshot, 0.98)); expect(outcome(s)).toBe(''); expect(triedCount(s)).toBe(0);
    s = swing(s); expect(triedCount(s)).toBe(1); s = swing(s); expect(triedCount(s)).toBe(1);
    expect(outcome(s)).toContain('Mark A landed 35.4 mm from its target and mark B 35.4 mm');
  });
  it('a miss says which way the blade points and where it is; nothing is marked as failure', () => {
    const s = swing(startSnapshot); expect(outcome(s)).toContain('points the right way but is in the wrong place'); expect(learned(s)).toBe('');
  });
  it('the right peg lands on both marks, the outcome asks for one more try, and only then does the learned line appear', () => {
    let s = swing(goTo(startSnapshot, 0, 0));
    expect(s.found.source).toBe(true); expect(outcome(s)).toContain('landed on both marks'); expect(outcome(s)).toContain('does any other peg work'); expect(learned(s)).toBe('');
    s = swing(goTo(s, 1, 0)); expect(triedCount(s)).toBe(2); expect(learned(s)).toContain('exactly one pivot, (0, 0) mm'); expect(learned(s)).toContain('1.41 mm for each millimetre');
    expect(outcome(s)).not.toContain('does any other peg work');
  });
  it('the guess is optional, can be cleared, locks after the first swing, and is compared when the line appears', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'one')); expect(s.guess).toBe('one');
    s = apply(s, setGuess(s, 'one')); expect(s.guess).toBeNull(); s = apply(s, setGuess(s, 'one'));
    expect(guessLine(s)).toBe(''); s = swing(s); expect(setGuess(s, 'anywhere')).toEqual({});
    s = swing(goTo(goTo(s, 0, 0), 0, 0)); s = swing(goTo(s, 2, 2)); expect(guessLine(s)).toBe('You guessed only one place: that matches.');
    let t = apply(startSnapshot, setGuess(startSnapshot, 'line')); t = swing(goTo(t, 0, 0)); t = swing(goTo(t, 2, 2));
    expect(guessLine(t)).toContain('only one peg position worked');
  });
  it('Case 2 has its own record: choosing it moves the peg back to its start and keeps Case 1 findings', () => {
    let s = swing(goTo(startSnapshot, 0, 0)); s = apply(s, chooseCase(s, 'tilt'));
    expect(s.case).toBe('tilt'); expect(s.peg).toEqual(START_PEG); expect(s.turn).toBe(0); expect(s.found.source).toBe(true); expect(s.found.tilt).toBe(false); expect(triedCount(s)).toBe(0);
    expect(chooseCase(s, 'tilt')).toEqual({});
    s = swing(goTo(s, 5, -10)); s = swing(goTo(s, 6, -10)); expect(learned(s)).toContain('(5, -10) mm'); expect(learned(s)).toContain('0.89 mm');
    expect(CASES.map(c => c.id)).toEqual(['source', 'tilt']);
  });
  it('the centre lines text and the equation use the numbers on show', () => {
    const s = goTo(apply(startSnapshot, toggleLines(startSnapshot)), 10, 0);
    expect(s.lines).toBe(true); expect(linesText(s)).toContain('7.1 mm from that line'); expect(linesText(s)).toContain('cross at (0, 0) mm');
    expect(equation(s)).toContain('2 sin(45.0°) × 10.0 mm = 14.1 mm');
  });
});

describe('M08 a hand on the blade (dragTurn)', () => {
  it('turns the wiper to the share of the full turn the angle asks for', () => {
    const s = apply(startSnapshot, dragTurn(startSnapshot, turnDeg('source') / 2));
    near(s.turn, 0.5);
    expect(triedCount(s)).toBe(0);
  });
  it('cannot go back past the first position or on past the full turn, and the full turn by hand counts as a try', () => {
    expect(dragTurn(startSnapshot, 350)).toEqual({}); // 10 degrees the wrong way from the first position: nothing moves
    let s = apply(startSnapshot, dragTurn(startSnapshot, 45));
    s = apply(s, dragTurn(s, 120)); // 30 degrees beyond the 90 degree turn
    expect(s.turn).toBe(1);
    expect(triedCount(s)).toBe(1);
    expect(s).toEqual(swing(apply(startSnapshot, setTurn(startSnapshot, 0.5)))); // the same record as with the slider
  });
  it('follows the sign of the case and ignores a value that is not a number', () => {
    for (const c of CASES) {
      const s0 = apply(startSnapshot, chooseCase(startSnapshot, c.id)), full = turnDeg(c.id);
      const s = apply(s0, dragTurn(s0, (((full * 0.25) % 360) + 360) % 360));
      near(s.turn, 0.25);
    }
    expect(dragTurn(startSnapshot, Number.NaN)).toEqual({});
  });
});

describe('M08 the drawing fits every allowed trial (Codex P2 on PR 60)', () => {
  it('the motion box holds both marks at every turn for every corner peg of both cases, including the far corner that lands below the paper', () => {
    for (const k of CASES) for (const x of PEG_X) for (const y of PEG_Y) {
      const box = motionBox(k.id, [x, y]);
      for (let i = 0; i <= 100; i++) for (const p of [marksMm(k.id, [x, y], i / 100).A, marksMm(k.id, [x, y], i / 100).B]) {
        expect(p[0]).toBeGreaterThanOrEqual(box.x0); expect(p[0]).toBeLessThanOrEqual(box.x1); expect(p[1]).toBeGreaterThanOrEqual(box.y0); expect(p[1]).toBeLessThanOrEqual(box.y1);
      }
    }
    const far = motionBox('source', [60, -45]); expect(far.y0).toBeLessThan(-85); // A lands at (15, -85) mm: the old fixed view stopped at -56
  });
  it('the starting peg keeps the home frame: its swing stays inside x -70..70, y -56..68', () => {
    for (const k of CASES) { const b = motionBox(k.id, START_PEG); expect(b.x0).toBeGreaterThanOrEqual(-70); expect(b.x1).toBeLessThanOrEqual(70); expect(b.y0).toBeGreaterThanOrEqual(-56); expect(b.y1).toBeLessThanOrEqual(68); }
  });
});

describe('names and labels (working decisions C1-13 and C1-21)', () => {
  it('the station says that the wiper is not a real product', () => { expect(caveat).toContain('not a real product'); });
  it('the peg is a pin tried as the pivot, as in the lesson, and is not called the pivot itself', () => {
    const peg = PARTS.find((p) => p.id === 'peg')!;
    expect(peg.name).toBe('Peg'); expect(peg.role).toContain('tried as the pivot');
    expect(PARTS.find((p) => p.id === 'blade')!.role).toContain('marks A and B');
  });
});
