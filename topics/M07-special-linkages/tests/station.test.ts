import { describe, expect, it } from 'vitest';
import reference from './reference.json';
import {
  OPEN, OVER, WINDOWS, allTested, angleAtB, caveat, chooseWindow, equation, foundText, ghostLine, guessLabel, guessLine, isTested, learned, outcome, overRiseMm, peakPerDegree, perDegree, pinsMm, ranking, rateLine, rateShare, readout, riseMm, setGuess,
  startSnapshot, testedCount, toggleLine, travelMm, turnTo, windowLine, windowTravel, zetaDeg,
} from '../station';
import type { StationSnapshot } from '../station';
import { PARTS, ghostPose, poseScene } from '../clampView';
import { parts } from '../lesson';

// Independent rises (mm along the jaw's path) from the 50-digit reference, keyed by the handle's turn from the toggle position.
const ref: Record<number, number> = Object.fromEntries((reference.poses as { hDeg: number; rise: number }[]).map(r => [r.hDeg, r.rise * 1000]));
const near = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(tol);
const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Lower the handle through a window in 2 degree steps, as a drag would. */
function lower(s: StationSnapshot, id: 'opening' | 'middle' | 'last'): StationSnapshot {
  const w = WINDOWS.find(x => x.id === id)!;
  let t = apply(s, chooseWindow(s, id));
  for (let h = w.from - 2; h > w.to; h -= 2) t = apply(t, turnTo(t, h));
  return apply(t, turnTo(t, w.to));
}
const doAll = (s: StationSnapshot) => lower(lower(lower(s, 'opening'), 'middle'), 'last');

describe('M07 station numbers come from the model (checked against the independent reference)', () => {
  it('the jaw rise at the stop and in the toggle position: the toggle position is the lowest, the stop is 0.84 mm higher', () => {
    near(riseMm(OVER), 0, 1e-9); near(riseMm(0), ref[-5]!, 1e-6); near(overRiseMm(), ref[-5]!, 1e-6);
    expect(overRiseMm()).toBeGreaterThan(0);
  });
  it('the three windows move the jaw 13.7, 21.6 and 3.9 mm (opening end, middle, last 10 degrees)', () => {
    near(windowTravel('opening'), ref[95]! - ref[85]!, 1e-6); near(windowTravel('middle'), ref[55]! - ref[45]!, 1e-6); near(windowTravel('last'), ref[10]! - ref[0]!, 1e-6);
    expect(windowTravel('middle')).toBeGreaterThan(windowTravel('opening')); expect(windowTravel('opening')).toBeGreaterThan(windowTravel('last'));
    expect(ranking()).toEqual({ most: 'middle', least: 'last' });
    near(travelMm(60, 50), windowTravel('middle'), 1e-12); near(travelMm(50, 60), windowTravel('middle'), 1e-12);
  });
  it('the last window ends exactly where the links line up (angle at B 180 degrees, no movement per degree)', () => {
    const last = WINDOWS.find(w => w.id === 'last')!;
    expect(last.to).toBe(OVER); near(angleAtB(OVER), 180, 1e-9); near(perDegree(OVER), 0, 1e-9);
    expect(angleAtB(60)).toBeLessThan(179);
  });
  it('jaw movement per degree is smallest near the toggle position and matches the rise it implies', () => {
    expect(perDegree(10)).toBeLessThan(perDegree(30)); expect(perDegree(30)).toBeLessThan(perDegree(60) + 1);
    // The derivative agrees with a one-degree difference of the model's rise to the accuracy of that difference.
    for (const H of [20, 45, 70, 95]) near(perDegree(H), (riseMm(H + 0.5) - riseMm(H - 0.5)), 0.02);
  });
  it('the jaw only ever moves further up as the handle opens, from the toggle position to fully open', () => {
    let last = -1; for (let H = OVER; H <= OPEN; H += 1) { const r = riseMm(H); expect(r).toBeGreaterThan(last - 1e-12); last = r; }
  });
  it('zeta and the equation text use the numbers on show', () => {
    expect(zetaDeg(60)).toBeGreaterThan(0); expect(zetaDeg(60)).toBeLessThan(180);
    expect(equation(OVER)).toContain('β = 180.0°'); expect(equation(60)).toContain('a = 32 mm');
  });
});

describe('M07 station state and sentences', () => {
  it('starts with the handle open, the middle window chosen, no guess, nothing tested', () => {
    expect(startSnapshot.handle).toBe(OPEN); expect(startSnapshot.window).toBe('middle'); expect(startSnapshot.guess).toBeNull();
    expect(testedCount(startSnapshot)).toBe(0); expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe('');
  });
  it('choosing a window puts the handle at its first end and counts that end as reached', () => {
    const s = apply(startSnapshot, chooseWindow(startSnapshot, 'last'));
    expect(s.window).toBe('last'); expect(s.handle).toBe(15); expect(s.records.last).toEqual({ from: true, to: false }); expect(foundText(s.records.last)).toBe('Ends reached: 1 of 2');
    expect(chooseWindow(s, 'last')).toEqual({}); // choosing it again changes nothing
  });
  it('a window is tested only when the handle has stood at both ends; a drag through the window counts, a long jump counts only where it lands', () => {
    let s = apply(startSnapshot, chooseWindow(startSnapshot, 'middle')); // handle at 60
    expect(isTested(s.records.middle)).toBe(false);
    s = apply(s, turnTo(s, 55)); expect(isTested(s.records.middle)).toBe(false);
    s = apply(s, turnTo(s, 50)); expect(isTested(s.records.middle)).toBe(true);
    // a jump from the far end straight onto the other end of a different window does not pass anything on the way
    let t = apply(startSnapshot, chooseWindow(startSnapshot, 'last')); t = apply(t, turnTo(t, 100));
    expect(t.records.last).toEqual({ from: true, to: false });
    t = apply(t, turnTo(t, 5)); expect(isTested(t.records.last)).toBe(true); // landing on the end counts
    // a long jump over the window's end without landing does not count
    let u = apply(startSnapshot, chooseWindow(startSnapshot, 'last')); u = apply(u, turnTo(u, 70)); u = apply(u, turnTo(u, 0));
    expect(u.records.last.to).toBe(false);
  });
  it('the handle never leaves 0 to 105 degrees; turning to the same place changes nothing', () => {
    expect(turnTo(startSnapshot, 500)).toEqual({});
    expect(turnTo({ ...startSnapshot, handle: 0 }, -20)).toEqual({});
    expect(turnTo(startSnapshot, 105)).toEqual({});
    expect(apply(startSnapshot, turnTo({ ...startSnapshot, handle: 100 }, 500)).handle).toBe(105);
  });
  it('the optional guess can be made and cleared until a window is tested, never after', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'last')); expect(s.guess).toBe('last');
    s = apply(s, setGuess(s, 'last')); expect(s.guess).toBeNull();
    s = apply(s, setGuess(s, 'opening')); s = lower(s, 'middle');
    expect(setGuess(s, 'last')).toEqual({}); expect(s.guess).toBe('opening');
  });
  it('the outcome line for a window states the model number; the comparison and the guess wait for all three windows', () => {
    let s = lower(startSnapshot, 'middle');
    expect(outcome(s)).toBe('With the handle going from 60° to 50°, the jaw moved 21.6 mm along its arc.');
    s = lower(s, 'opening'); expect(outcome(s)).toBe('With the handle going from 100° to 90°, the jaw moved 13.7 mm along its arc.');
    s = lower(s, 'last');
    expect(allTested(s)).toBe(true); expect(outcome(s)).toBe('With the handle going from 15° to 5°, the jaw moved 3.9 mm along its arc. It moved most in the middle and least in the last 10° before the links line up.');
  });
  it('the guess line is neutral, empty without a guess, and says which window moved the jaw most', () => {
    expect(guessLine(doAll(startSnapshot))).toBe('');
    const right = doAll(apply(startSnapshot, setGuess(startSnapshot, 'middle'))); expect(guessLine(right)).toBe('You guessed middle: that matches.');
    const wrong = doAll(apply(startSnapshot, setGuess(startSnapshot, 'last')));
    expect(guessLine(wrong)).toBe('You guessed last 10° before the links line up; the jaw moved most in the middle. Show toggle position explains why.');
    expect(guessLine(lower(apply(startSnapshot, setGuess(startSnapshot, 'last')), 'middle'))).toBe(''); // nothing about the guess before all three are done
    expect(guessLabel('opening')).toBe('Opening end');
  });
  it('what did you learn appears only when all three windows are tested, with the three numbers and the stop', () => {
    expect(learned(lower(startSnapshot, 'middle'))).toBe('');
    const text = learned(doAll(startSnapshot));
    expect(text).toContain('13.7 mm, 21.6 mm, 3.9 mm'); expect(text).toContain('0.8 mm');
    expect(text).not.toMatch(/force|press hard|grip/i); // kinematics only (PV14)
  });
  it('the learned line orders the windows as the numbers do, and claims "less and less" only where the model shows it (audit A-01)', () => {
    const text = learned(doAll(startSnapshot)), r = ranking();
    // The sentence names the window that really moved most and the one that really moved least.
    expect(text).toContain(`most in the ${guessLabel(r.most).toLowerCase()}, least in the ${guessLabel(r.least).toLowerCase()}`);
    const travels = WINDOWS.map(w => windowTravel(w.id));
    expect(windowTravel(r.most)).toBe(Math.max(...travels)); expect(windowTravel(r.least)).toBe(Math.min(...travels));
    // The old wording ("the nearer the links come to a straight line, the less the jaw moves") is false over the first half of the swing: the opening end moves less than the middle.
    expect(text).not.toMatch(/the nearer the links/i); expect(windowTravel('opening')).toBeLessThan(windowTravel('middle'));
    // "Less and less over the last part of the swing": the movement per degree peaks near 45° (2.25 mm per degree) and falls steadily from there to the line.
    expect(perDegree(45)).toBeGreaterThan(perDegree(55)); expect(perDegree(45)).toBeGreaterThan(perDegree(35));
    for (let H = 45; H > OVER; H -= 1) expect(perDegree(H - 1)).toBeLessThan(perDegree(H));
    near(perDegree(OVER), 0, 1e-9);
  });
  it('the live readout and Show toggle position are display only', () => {
    expect(readout(60)).toMatch(/^Handle 60° · Jaw \d+\.\d mm along its arc$/);
    expect(toggleLine(startSnapshot)).toEqual({ line: true }); expect(toggleLine({ ...startSnapshot, line: true })).toEqual({ line: false });
  });
  it('no sentence of the station claims a force or an infinite effect (PV14)', () => {
    const all = [outcome(doAll(startSnapshot)), learned(doAll(startSnapshot)), windowLine('last'), equation(60)].join(' ');
    expect(all).not.toMatch(/\bforce|infinite|clamping pressure|torque/i);
  });
});

describe('the faint clamp and the rate bar inside Show toggle position (plan item P2-3)', () => {
  it('stands the ghost in the toggle position: the same pose as the live parts at 5 degrees, pins A, B and C in one line, the jaw at its lowest', () => {
    const g = ghostPose(), live = poseScene(OVER);
    expect(g).toEqual(live);
    const p = pinsMm(OVER), ab = [p.B[0] - p.A[0], p.B[1] - p.A[1]] as const, bc = [p.C[0] - p.B[0], p.C[1] - p.B[1]] as const;
    expect(Math.abs(ab[0] * bc[1] - ab[1] * bc[0]) / (Math.hypot(...ab) * Math.hypot(...bc))).toBeLessThan(1e-9);
    near(angleAtB(OVER), 180, 1e-9); near(riseMm(OVER), 0, 1e-9);
    for (let H = 0; H <= OPEN; H += 1) expect(riseMm(H)).toBeGreaterThanOrEqual(riseMm(OVER) - 1e-12); // nowhere lower than the ghost
    expect(ghostLine).toBe('The faint clamp stands in the toggle position, handle at 5°, with the three pins A, B and C in one line.');
  });
  it('scales the bar by the largest rate in the swing: 2.25 mm per degree at 45.3 degrees (independent central difference in Python)', () => {
    const peak = peakPerDegree();
    near(peak.mm, 2.2532089691, 1e-6); near(peak.H, 45.3, 1e-9);
    for (let H = 0; H <= OPEN; H += 0.5) { expect(perDegree(H)).toBeLessThanOrEqual(peak.mm + 1e-12); expect(rateShare(H)).toBeGreaterThanOrEqual(0); expect(rateShare(H)).toBeLessThanOrEqual(1); }
    near(rateShare(OVER), 0, 1e-9); near(rateShare(45.3), 1, 1e-12); near(rateShare(60), 2.0763360206 / 2.2532089691, 1e-6); near(rateShare(OPEN), 1.2237158522 / 2.2532089691, 1e-6);
  });
  it('says the same in words, with no speed or force', () => {
    expect(rateLine(OVER)).toBe('Jaw movement per degree of handle: 0.00 mm here; the most anywhere in the swing is 2.25 mm, with the handle at 45°.');
    expect(rateLine(60)).toContain('2.08 mm here');
    expect(rateLine(60) + ghostLine).not.toMatch(/speed|fast|slow|force|press/i);
  });
});

describe('names and labels (working decisions C1-13 and C1-21)', () => {
  it('the station says that the clamp is not a real product', () => { expect(caveat).toContain('not a real product'); });
  it('a part has the same name and the same sentence at the station as in Concepts', () => {
    const at = Object.fromEntries(PARTS.map((p) => [p.name.replace(' (fixed)', ''), p.role]));
    for (const [name, what] of parts.list) expect(at[name], name).toBe(what.replace(/^It /, `The ${name.toLowerCase()} `));
    expect(parts.list).toHaveLength(4);
  });
});
