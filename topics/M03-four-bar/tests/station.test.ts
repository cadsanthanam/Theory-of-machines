import { describe, expect, it } from 'vitest';
import { BEAM_MM, BORDERLINE_MM, CRANKS, DEG, FRAME_MM, ROD_MM, allTested, arcOf, chainName, beamDeg, beamRange, chooseCrank, classificationOf, compareLine, crankSwingDeg, domainDeg, endPoses, endsLine, equation, foundText, guessLine, headline, inputOf, isTested, learned, limitAt, limitBeamDeg, outcome, progressText, question, reachableDeg, ruleName, setGuess, startSnapshot, swingDeg, testedCount, toggleRule, turnTo, turnsAll } from '../station';
import type { CrankMm, StationSnapshot } from '../station';
import { queryAt } from '../model';
import { BEAM, PARTS, ghostPoses, poseMm, swingArc } from '../beamView';

const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** Turn the handle the way a learner does: steps of 10 degrees (or toward a limit) many times. */
function sweep(s: StationSnapshot, from: number, to: number, step = 10): StationSnapshot {
  let now = s;
  const n = Math.ceil(Math.abs(to - from) / step), d = (to - from) / n;
  for (let i = 1; i <= n; i++) now = apply(now, turnTo(now, from + d * i));
  return now;
}
/** Test a crank: a turning one by one full circle, a rocking one by pushing against both limits. */
function testCrank(s: StationSnapshot, crank: CrankMm): StationSnapshot {
  let now = apply(s, chooseCrank(s, crank));
  if (turnsAll(crank)) return sweep(now, now.deg, now.deg + 370);
  for (let i = 0; i < 40; i++) now = apply(now, turnTo(now, now.deg + 10)); // pushes up against one limit
  for (let i = 0; i < 40; i++) now = apply(now, turnTo(now, now.deg - 10)); // and back to the other
  return now;
}
/** Independent closed form for the beam swing of a crank-rocker: with crank a, rod b, beam c, frame g, the beam is furthest when |OB| = b + a and b - a (law of cosines in triangle O D B). */
function beamExtremes(a: number): [number, number] {
  const phi = (d: number) => Math.acos((FRAME_MM ** 2 + BEAM_MM ** 2 - d ** 2) / (2 * FRAME_MM * BEAM_MM)) / DEG;
  return [180 - phi(ROD_MM - a), 180 - phi(ROD_MM + a)];
}

describe('the numbers come from the topic model', () => {
  it('classifies the three cranks: 30 and 40 mm crank-rockers, 60 mm non-Grashof (chapter SSOT M03: 30 + 80 < 60 + 70)', () => {
    expect(CRANKS.map(classificationOf)).toEqual(['crank-rocker', 'crank-rocker', 'non-Grashof']);
    expect(CRANKS.map(turnsAll)).toEqual([true, true, false]);
    expect(BORDERLINE_MM).toBe(50);
    expect(CRANKS.map(c => chainName(classificationOf(c)))).toEqual(['crank-rocker', 'crank-rocker', 'all links rock (triple-rocker)']);
  });
  it('says the engineering name of the rule once, after the everyday words, and gives each part the name the lesson uses for that link', () => {
    expect(ruleName).toBe('The check of the lengths is the shortest-plus-longest rule. Its engineering name is Grashof’s rule.');
    for (const c of CRANKS) for (const s of [question(c), headline(c), endsLine(c), equation(c), chainName(classificationOf(c))]) expect(s).not.toMatch(/Grashof/);
    const role = (id: string) => PARTS.find(p => p.id === id)!.role;
    expect(role('crank')).toContain('the input'); expect(role('rod')).toContain('The rod is the coupler'); expect(role('beam')).toContain('the output'); expect(role('frame')).toContain('the fixed link');
  });
  it('the beam swing of a turning crank equals the law-of-cosines closed form, not a copy of the model', () => {
    for (const a of [30, 40]) {
      const [near, far] = beamExtremes(a), r = beamRange(a);
      // The model's beam direction is measured the other way round (below the frame line), so compare sizes.
      expect(Math.abs(r.swing)).toBeCloseTo(Math.abs(near - far), 1);
      expect(Math.min(Math.abs(r.min), Math.abs(r.max))).toBeCloseTo(Math.min(near, far), 1);
      expect(Math.max(Math.abs(r.min), Math.abs(r.max))).toBeCloseTo(Math.max(near, far), 1);
    }
    expect(CRANKS.slice(0, 2).map(swingDeg)).toEqual([52, 70]);
  });
  it('the beam swing of the 60 mm crank is its real swing, not a wrapped near-circle (review finding)', () => {
    const r = beamRange(60);
    expect(r.swing).toBeGreaterThan(60); expect(r.swing).toBeLessThan(180);
    // Independent check: at each limit the rod and beam are in line, so B lies on the line through D and A at distance beam from D; sample the swing from poses of the model across the arc.
    const arc = arcOf(60);
    if (arc.full) throw new Error('expected an arc');
    const unwrapped: number[] = []; let prev: number | null = null, acc = 0;
    for (let a = arc.from; a <= arc.to + 1e-9; a += 0.05) { const b = beamDeg(60, a); if (b === null) continue; if (prev !== null) acc += ((b - prev + 540) % 360) - 180; else acc = 0; prev = b; unwrapped.push(acc); }
    // The samples stop just short of each limit, where the beam moves fastest, so they fall a little under the exact swing (the closed-form test below pins the exact value).
    const sampled = Math.max(...unwrapped) - Math.min(...unwrapped);
    expect(r.swing).toBeGreaterThanOrEqual(sampled); expect(r.swing - sampled).toBeLessThan(1);
  });
  it('the 60 mm crank: the beam swing is the closed-form value 124.79°, shown as 125° (audit A-05)', () => {
    // Independent of the model and of limitBeamDeg: two triangles by the law of cosines.
    // (1) Crank and rod in one line (O to B = crank + rod): the angle at the beam pivot D between the frame and the beam.
    const a = 60, across = Math.acos((BEAM_MM ** 2 + FRAME_MM ** 2 - (a + ROD_MM) ** 2) / (2 * BEAM_MM * FRAME_MM)) / DEG;
    // (2) Crank at the end of its arc (rod and beam in one line, A to D = rod + beam): the angle at D between the frame and the line to A, on the other side of the frame line.
    const atLimit = Math.acos((FRAME_MM ** 2 + (ROD_MM + BEAM_MM) ** 2 - a ** 2) / (2 * FRAME_MM * (ROD_MM + BEAM_MM))) / DEG;
    expect(across).toBeCloseTo(106.07, 2); expect(atLimit).toBeCloseTo(18.72, 2);
    expect(Math.abs(beamRange(60).swing - (across + atLimit))).toBeLessThan(0.01);
    expect(swingDeg(60)).toBe(125);
    // The exact limit pose continues the model's own poses: just inside the limit the model's beam is within half a degree of the closed-form end value.
    const arc = arcOf(60); if (arc.full) throw new Error('expected an arc');
    for (const [inside, limit] of [[arc.from, arc.from - 0.01], [arc.to, arc.to + 0.01]] as const) {
      const d = Math.abs(((beamDeg(60, inside)! - limitBeamDeg(60, limit) + 540) % 360) - 180);
      expect(d).toBeGreaterThan(0.3); expect(d).toBeLessThan(0.6);
    }
  });
  it('the learned line states the general rule, and what it says about this engine is true for every crank on offer (audit A-04)', () => {
    for (const c of CRANKS) {
      const others = [ROD_MM, BEAM_MM, FRAME_MM];
      expect(Math.max(c, ...others)).toBe(FRAME_MM); // the frame is the longest link
      expect(c).toBeLessThanOrEqual(Math.min(...others)); // no link is shorter than the crank
      const sorted = [c, ...others].sort((x, y) => x - y), sl = sorted[0]! + sorted[3]!, pq = sorted[1]! + sorted[2]!;
      expect(sl).toBe(c + FRAME_MM); expect(pq).toBe(ROD_MM + BEAM_MM); // so the general check reads crank + frame against rod + beam
      expect(turnsAll(c)).toBe(sl < pq);
    }
  });
  it('works the crank-dependent sweeps out once per crank length, so Play does not resample the model every frame (review finding)', () => {
    for (const c of CRANKS) { expect(beamRange(c)).toBe(beamRange(c)); expect(arcOf(c)).toBe(arcOf(c)); }
    let s = startSnapshot;
    for (const c of CRANKS) s = testCrank(s, c);
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) { outcome(s); learned(s); beamRange(s.crank); }
    expect(performance.now() - t0).toBeLessThan(200); // 600 calls; about 5 ms of work once cached, seconds if each call resampled the model
  });
  it('knows where a limit is from the crank angle alone, whatever has been recorded', () => {
    const arc = arcOf(60);
    if (arc.full) throw new Error('expected an arc');
    expect(limitAt(60, arc.to % 360)).toBe('high'); expect(limitAt(60, arc.from % 360)).toBe('low'); expect(limitAt(60, 60)).toBeNull(); expect(limitAt(30, 100)).toBeNull();
  });
  it('gives a pose at every angle a turning crank can reach and none across the dead zone of the 60 mm crank', () => {
    for (let d = 0; d < 360; d += 7) expect(beamDeg(30, d)).not.toBeNull();
    expect(beamDeg(60, 180)).toBeNull();
    const arc = arcOf(60);
    expect(arc.full).toBe(false);
    if (!arc.full) { expect(arc.to - arc.from).toBeGreaterThan(270); expect(arc.to - arc.from).toBeLessThan(273); }
    expect(crankSwingDeg(60)).toBe(272);
    expect(domainDeg(60).length).toBe(2);
  });
  it('has a pose just inside both limits of the 60 mm crank (the stop is where the model ends, not a guess)', () => {
    const arc = arcOf(60);
    if (arc.full) throw new Error('expected an arc');
    for (const a of [arc.from, arc.to]) expect(['valid', 'event-limited']).toContain(queryAt(inputOf(60), (a % 360) * DEG).status);
    expect(queryAt(inputOf(60), ((arc.to + 0.5) % 360) * DEG).status).toBe('infeasible');
  });
  it('keeps the crank where it is when it can stand there and otherwise moves to the nearest angle', () => {
    expect(reachableDeg(30, 180)).toBe(180);
    expect(reachableDeg(60, 100)).toBe(100);
    const d = reachableDeg(60, 180);
    expect([136, 224].some(x => Math.abs(d - x) < 0.1)).toBe(true);
  });
});

describe('the test: positions for a turning crank, both limits for a rocking one', () => {
  it('starts untested at the start crank and angle with nothing shown', () => {
    expect(startSnapshot.crank).toBe(30); expect(startSnapshot.deg).toBe(60);
    expect(testedCount(startSnapshot)).toBe(0); expect(outcome(startSnapshot)).toBe(''); expect(learned(startSnapshot)).toBe(''); expect(startSnapshot.rule).toBe(false);
  });
  it('a quarter turn is not enough; a full circle is', () => {
    const quarter = sweep(startSnapshot, 60, 150);
    expect(isTested(quarter.records[30], 30)).toBe(false);
    const full = sweep(startSnapshot, 60, 440);
    expect(isTested(full.records[30], 30)).toBe(true);
    expect(outcome(full)).toContain('turned all the way round');
  });
  it('a jump across the circle counts only where it lands', () => {
    const jumped = apply(startSnapshot, turnTo(startSnapshot, 240)); // 180 degrees away: lands at 240 only
    expect(jumped.records[30].seen & (1 << 5)).toBe(0); // 150-180 not passed
    expect(jumped.records[30].seen & (1 << 8)).not.toBe(0); // 240 landed
  });
  it('a rocking crank stops at its limit and records it; the model gives no pose beyond', () => {
    let s = apply(startSnapshot, chooseCrank(startSnapshot, 60));
    s = apply(s, turnTo(s, 120)); s = apply(s, turnTo(s, 140));
    const arc = arcOf(60);
    expect(s.deg).toBeCloseTo((arc.full ? 0 : arc.to) % 360, 6); // held at the limit although 140 was asked
    expect(s.records[60].stops).toBe(2);
    expect(isTested(s.records[60], 60)).toBe(false); // the other limit is still to be found
  });
  it('after the stop the crank does not jump across the dead zone: asking for 200 from 130 stays on the near side', () => {
    let s = apply(startSnapshot, chooseCrank(startSnapshot, 60));
    s = apply(s, turnTo(s, 130)); s = apply(s, turnTo(s, 200));
    expect(Math.abs(s.deg - 136)).toBeLessThan(0.1);
  });
  it('a rocking crank is tested when both limits and every position between them have been seen', () => {
    const s = testCrank(startSnapshot, 60);
    expect(s.records[60].stops).toBe(3);
    expect(isTested(s.records[60], 60)).toBe(true);
    expect(outcome(s)).toBe(outcome(s)); // pure
    expect(outcome(s)).toContain('could only swing 272°');
  });
  it('an untried rocking crank is never reported as tested by a plain full turn request', () => {
    let s = apply(startSnapshot, chooseCrank(startSnapshot, 60));
    s = sweep(s, s.deg, s.deg + 400);
    expect(isTested(s.records[60], 60)).toBe(false);
    expect(s.records[60].stops).toBeGreaterThan(0);
  });
  it('each crank keeps its own record when the crank is changed', () => {
    let s = testCrank(startSnapshot, 30);
    s = apply(s, chooseCrank(s, 40));
    expect(isTested(s.records[30], 30)).toBe(true);
    expect(isTested(s.records[40], 40)).toBe(false);
    expect(testedCount(s)).toBe(1);
  });
  it('all three cranks tested reveals what did you learn, and not before', () => {
    let s = testCrank(startSnapshot, 30); s = testCrank(s, 40);
    expect(learned(s)).toBe('');
    s = testCrank(s, 60);
    expect(allTested(s)).toBe(true);
    expect(progressText(s)).toBe('Cranks tested: 3 of 3');
    const text = learned(s);
    expect(text).toContain('30 mm turned all the way round (beam 52°)');
    expect(text).toContain('40 mm turned all the way round (beam 70°)');
    expect(text).toContain('60 mm swung only 272° and stopped');
    expect(text).toContain('50 mm crank (50 + 80 = 60 + 70)');
    expect(text).toContain('when shortest + longest is less than the other two together, the shortest link can turn all the way round relative to the two links joined to it; when it is more, no link can');
    expect(text).toContain('the check is crank + 80 against 60 + 70');
    expect(text).not.toMatch(/only while crank \+ frame/);
  });
});

describe('guess and sentences', () => {
  it('a guess is optional, can be cleared, and is locked after the test', () => {
    let s = apply(startSnapshot, setGuess(startSnapshot, 'round'));
    expect(s.records[30].guess).toBe('round');
    s = apply(s, setGuess(s, 'round')); expect(s.records[30].guess).toBeNull();
    s = apply(s, setGuess(s, 'part')); s = testCrank(s, 30);
    expect(setGuess(s, 'round')).toEqual({});
    expect(guessLine(s.records[30], 30)).toContain('You guessed only part of the way; it turned all the way round. Show the rule explains why.');
  });
  it('a matching guess is said plainly and nothing is said without one', () => {
    expect(guessLine({ guess: 'round', seen: 0, stops: 0 }, 30)).toBe('You guessed all the way round: that matches.');
    expect(guessLine({ guess: 'part', seen: 0, stops: 0 }, 60)).toBe('You guessed only part of the way: that matches.');
    expect(guessLine({ guess: null, seen: 0, stops: 0 }, 30)).toBe('');
  });
  it('asks one question per crank and compares the beam swing with the start crank', () => {
    expect(question(30)).toBe('With a 30 mm crank, will it turn all the way round?');
    expect(question(40)).toBe('A 40 mm crank now. Will it turn all the way round?');
    expect(compareLine(30)).toBe(''); expect(compareLine(60)).toBe('');
    expect(compareLine(40)).toBe('Compared with the 30 mm crank: the beam swings 18° more.');
    expect(headline(30)).toBe('The 30 mm crank turned all the way round, and the beam rocked through 52°.');
  });
  it('writes the rule from the same lengths and gets the sign right', () => {
    expect(equation(30)).toBe('shortest + longest = 30 + 80 = 110 mm; other two = 60 + 70 = 130 mm; 110 < 130, so the shortest link, the crank next to the frame, can turn all the way round');
    expect(equation(60)).toBe('shortest + longest = 60 + 80 = 140 mm; other two = 60 + 70 = 130 mm; 140 > 130, so no link can turn all the way round');
  });
  it('reports travel without giving the answer away', () => {
    expect(foundText(startSnapshot.records[30])).toBe('Positions seen: 1');
    expect(foundText({ guess: null, seen: 7, stops: 2 })).toBe('Positions seen: 3, stops reached: 1');
  });
  it('toggles the rule display', () => {
    expect(apply(startSnapshot, toggleRule(startSnapshot)).rule).toBe(true);
  });
});

describe('the end poses kept on show inside Show the rule (plan item P2-3)', () => {
  const cross = (u: readonly [number, number], v: readonly [number, number]) => u[0] * v[1] - u[1] * v[0];
  // Reference values worked outside the code (Python, double precision) from the triangle O, B, D with OB = rod + crank and |rod - crank|.
  const reference: Record<number, { stretched: number; folded: number }> = { 30: { stretched: 360 - 48.1897, folded: 180 - 60 }, 40: { stretched: 360 - 44.0486, folded: 180 - 53.5764 } };
  it('for a crank that turns fully: the two poses with crank and rod in one line, which are the two ends of the beam\u2019s swing', () => {
    for (const c of [30, 40] as const) {
      const ends = endPoses(c), range = beamRange(c);
      expect(ends.map(e => e.kind)).toEqual(['stretched', 'folded']);
      expect(ends[0]!.deg).toBeCloseTo(reference[c]!.stretched, 3); expect(ends[1]!.deg).toBeCloseTo(reference[c]!.folded, 3);
      for (const e of ends) {
        const q = queryAt(inputOf(c), e.deg * DEG), A = q.A!, B = q.B!;
        expect(q.status).toBe('valid');
        expect(Math.abs(cross(A, [B[0] - A[0], B[1] - A[1]])) / (c * ROD_MM)).toBeLessThan(1e-9); // O, A and B in one line
        expect(Math.hypot(B[0], B[1])).toBeCloseTo(e.kind === 'stretched' ? ROD_MM + c : ROD_MM - c, 9);
      }
      // the beam is at the two ends of its sampled range there, and nowhere beyond them
      const at = ends.map(e => beamDeg(c, e.deg)!);
      expect(Math.max(...at)).toBeCloseTo(range.max, 3); expect(Math.min(...at)).toBeCloseTo(range.min, 3);
      expect(Math.max(...at) - Math.min(...at)).toBeGreaterThanOrEqual(range.swing - 1e-9);
    }
  });
  it('for the crank that cannot: the model\u2019s two exact limits, where rod and beam are in one line', () => {
    const ends = endPoses(60), arc = arcOf(60);
    expect(ends.map(e => e.kind)).toEqual(['stop', 'stop']);
    if (arc.full) throw new Error('the 60 mm crank must not turn fully');
    expect(ends[0]!.deg).toBeCloseTo(arc.from - 0.01, 9); expect(ends[1]!.deg).toBeCloseTo(arc.to - 360 + 0.01, 9);
    expect(ends[1]!.deg).toBeCloseTo(135.951374, 5); expect(ends[0]!.deg).toBeCloseTo(360 - 135.951374, 5); // acos((60^2 + 80^2 - 130^2) / (2 x 60 x 80))
    for (const e of ends) {
      const q = queryAt(inputOf(60), e.deg * DEG), A = q.A!, B = q.B!;
      expect(q.status).toBe('event-limited');
      expect(Math.abs(cross([B[0] - A[0], B[1] - A[1]], [FRAME_MM - B[0], -B[1]])) / (ROD_MM * BEAM_MM)).toBeLessThan(1e-9); // A, B and D in one line
      expect(Math.hypot(FRAME_MM - A[0], A[1])).toBeCloseTo(ROD_MM + BEAM_MM, 9);
      expect(beamDeg(60, e.deg)!).toBeCloseTo(limitBeamDeg(60, e.deg), 6);
    }
  });
  it('draws each ghost from the same pose as the live parts, and the amber arc over exactly the beam\u2019s range', () => {
    for (const c of CRANKS) {
      const ghosts = ghostPoses(c);
      expect(ghosts).toHaveLength(2);
      for (const g of ghosts) { const live = poseMm(c, g.deg)!; expect(g.a).toEqual(live.a); expect(g.b).toEqual(live.b); expect(g.beam).toBe(live.beam); }
      const arc = swingArc(c), range = beamRange(c);
      expect((arc.to - arc.from) / DEG).toBeCloseTo(range.swing, 9); expect(arc.from).toBeCloseTo(range.min * DEG + BEAM.rho, 12);
    }
  });
  it('says what is in line, and gives the swing the outcome gives', () => {
    expect(endsLine(30)).toBe('The faint engine stands at the two ends of the beam\u2019s swing. At both, the crank and the rod are in one line: stretched out at one end, folded over each other at the other. The amber arc at the beam\u2019s end is the path of the rod pin B: 52° of swing.');
    expect(endsLine(40)).toContain('70° of swing');
    expect(endsLine(60)).toBe('The faint engine stands at the two stops. At both, the rod and the beam are in one line, so the crank can go no further. The amber arc at the beam\u2019s end is the path of the rod pin B: 125° of swing.');
    for (const c of CRANKS) expect(endsLine(c)).not.toMatch(/speed|fast|slow|force|time/i);
  });
});
