// D07 view: what the screens print and draw, against draft/fixtures.json (the independent reference) and the sentences of the manuscript.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { CASES, paramsOf } from '../content';
import {
  ARROW_SCALE_TEXT, EXPERIMENT, FORCE_SCALE_TEXT, STATE_SENTENCES, arrowHint, balanceMassKg, constructionOf, discAt, discDrawing, drawingSummary,
  fig, forceText, gapOf, labelRoom, markDrawing, placeBeside, readingOf, surfaceRooms, massTable, momentSentences, nudged, phasorDrawing, playAngleRad, radians, releaseSentence,
  residualSentence, secondSpeedSentence, segmentAt, sig, slowedBadge, solved, speedSentence, stateSentences, surfaceHalf, textAlternative, withBalanceAt, withExactBalance,
} from '../view';
import type { Construction, LabelBox, Point, Segment } from '../view';

type Fixture = { id: string; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const value = <T = number>(id: string, key: string): T => fixtures.find((f) => f.id === 'D07-' + id)!.expected[key] as T;

describe('numbers', () => {
  it('rounds to places and to figures, with a true minus sign and never minus zero', () => {
    expect([fig(-1.25, 1), fig(-0.01, 1), sig(67.0776), sig(1073.24), sig(268.31), sig(0.071397), sig(9.9999), sig(-15.588), sig(0)]).toEqual(['−1.3', '0.0', '67.1', '1070', '268', '0.0714', '10.0', '−15.6', '0']);
  });
});

describe('the Experiment', () => {
  it('starts from the disc and scales of the specification', () => {
    expect(EXPERIMENT.speedsRevPerMin).toEqual([600, 1200, 2400]);
    expect([FORCE_SCALE_TEXT, ARROW_SCALE_TEXT, slowedBadge(1200)]).toEqual(['10 units = 200 N', '10 units = 5 kg·mm', 'Shown slowed: the real disc turns at 1200 rev/min.']);
    expect(balanceMassKg()).toBeCloseTo(value('F1', 'correctionMass'), 12);
    expect(playAngleRad(1)).toBeCloseTo(Math.PI / 2, 12);
    expect(playAngleRad(EXPERIMENT.displayTurnSeconds)).toBe(0);
    expect([nudged(0, -1, false), nudged(355, 1, true), nudged(10, 1, false)]).toEqual([359, 5, 11]);
  });
  it('says the forces of activity 1 as the manuscript does', () => {
    expect(forceText(value('F2', 'rotatingForce600'))).toBe('67.1 N');
    expect(forceText(value('F1', 'rotatingForce'))).toBe('268 N');
    expect(forceText(value('F2', 'rotatingForce2400'))).toBe('1070 N');
    expect(speedSentence(1200)).toBe('At 1200 rev/min the two bearings together feel 268 N, turning with the disc.');
    expect(secondSpeedSentence(1200, 2400)).toBe('At 2400 rev/min the two bearings together feel 1070 N: twice the speed gives four times the force.');
    expect(secondSpeedSentence(1200, 600)).toBe('At 600 rev/min the two bearings together feel 67.1 N: half the speed gives a quarter of the force.');
    expect(secondSpeedSentence(600, 2400)).toContain('four times the speed gives sixteen times the force.');
    expect(secondSpeedSentence(2400, 600)).toContain('a quarter of the speed gives a sixteenth of the force.');
    expect(secondSpeedSentence(1200, 1200)).toBe(speedSentence(1200));
  });
  it('says what is left at each balance angle, with the forces and shares of the reference', () => {
    expect(residualSentence(withBalanceAt(180))).toBe('The two bearings together still feel 148 N: 55.1 % of the shake is left.');
    expect(residualSentence(withBalanceAt(212))).toBe('The two bearings together still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close.');
    for (const [i, angle] of [0, 90, 180, 210, 211, 212, 213, 215].entries()) {
      const said = residualSentence(withBalanceAt(angle));
      expect(said, `${angle}`).toContain(`${forceText(value('F3', `trial${i}.residualForce`))}: ${sig(100 * value('F3', `trial${i}.residualShare`))} %`);
    }
    expect(residualSentence(withExactBalance())).toBe(STATE_SENTENCES.closed);
  });
  it('shows the closed marker at 212 degrees and at no other whole degree', () => {
    expect(Array.from({ length: 360 }, (_, a) => a).filter((a) => gapOf(solved(withBalanceAt(a))).closed)).toEqual([212]);
    expect(phasorDrawing(withBalanceAt(212)).closedMarker).toBe('closed');
    expect(phasorDrawing(withBalanceAt(211)).closedMarker).toBeNull();
  });
  it('says where the disc goes on the knife edges', () => {
    expect(releaseSentence(discAt())).toBe('The disc turns clockwise by 122° until its heavy side, the 32° line, is at the bottom.');
    expect(releaseSentence(withExactBalance())).toBe('The disc stays where it is put.');
    expect(momentSentences(discAt())).toEqual(['Turning moment at release: 0.141 N·m clockwise.', 'Largest turning moment: 0.167 N·m.']);
    expect(sig(value('F4', 'greatestWeightMoment'))).toBe('0.167');
    expect(sig(-value('F4', 'weightMoment'))).toBe('0.141');
    const heavyUp = { ...discAt(), masses: [{ massKg: 1, radiusM: 0.01, angleRad: Math.PI / 2 }] };
    expect(releaseSentence(heavyUp)).toBe(STATE_SENTENCES.eitherWay);
    expect(releaseSentence({ ...heavyUp, masses: [{ massKg: 1, radiusM: 0.01, angleRad: radians(100) }] })).toContain('turns counter-clockwise by 170°');
  });
  it('has a sentence for each boundary state', () => {
    const balanced = { ...discAt(), masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0 }, { massKg: 1, radiusM: 0.1, angleRad: Math.PI }] };
    expect(stateSentences(balanced)).toEqual([STATE_SENTENCES.balanced]);
    expect(stateSentences(discAt(0))).toEqual([STATE_SENTENCES.atRest]);
    expect(stateSentences({ ...discAt(), masses: [...discAt().masses, { massKg: 1, radiusM: 0, angleRad: 0 }] })).toEqual([STATE_SENTENCES.onAxis]);
    expect(stateSentences(discAt())).toEqual([]);
    expect(phasorDrawing(balanced).total).toBeNull();
    expect(discDrawing(balanced, 0).force).toBeNull();
    expect(textAlternative(balanced, 0)).toContain('The bearings feel no force.');
  });
});

describe('drawings', () => {
  it('describes the disc in words', () => {
    expect(textAlternative(discAt(), radians(90))).toBe('Disc turned 90°. The 0.20 kg mass is at the top. The two bearings together are pushed 268 N toward 122°.');
  });
  it('places the masses, and draws the force at its scale', () => {
    const still = discDrawing(discAt(), 0);
    expect(still.masses.map((m) => [m.label, Math.round(m.xMm), Math.round(m.yMm)])).toEqual([['0.20 kg', 150, 0], ['0.15 kg', 0, 120], ['0.10 kg', -156, -90]]);
    // the area of a dot grows with its mass
    expect((still.masses[0]!.dotMm / still.masses[2]!.dotMm) ** 2).toBeCloseTo(2, 12);
    expect(Math.hypot(still.force!.dx, still.force!.dy)).toBeCloseTo(value('F1', 'rotatingForce') / 20, 9);
    expect(still.force!.label).toBe('268 N, on the two bearings');
    expect(still.rimMm).toBeGreaterThan(180);
    const placed = discDrawing(withBalanceAt(0), 0);
    expect(placed.balance).toMatchObject({ label: '0.106 kg' });
    expect(placed.force!.label).toBe('516 N, on the two bearings');
  });
  it('draws the arrows of the disc head to tail at the printed scale', () => {
    const d = phasorDrawing(discAt()), heads = value<number[][]>('F7', 'headsUnits');
    expect(d.scale).toBe(ARROW_SCALE_TEXT);
    d.arrows.forEach((a, i) => { expect(a.to[0]).toBeCloseTo(heads[i]![0]!, 9); expect(a.to[1]).toBeCloseTo(heads[i]![1]!, 9); });
    expect(d.arrows.map((a) => a.label)).toEqual(['30.0 kg·mm', '18.0 kg·mm', '18.0 kg·mm']);
    expect(d.total!.label).toBe('total: 17.0 kg·mm at 32.0°');
    expect(d.balance).toBeNull();
    const closed = phasorDrawing(withExactBalance()).balance!;
    expect(Math.hypot(...closed.to)).toBeLessThan(1e-9);
    expect(massTable(discAt()).total).toBe('17.0 kg·mm at 32.0°');
    expect(massTable(discAt()).rows[2]).toEqual(['0.10', '180', '210', '18.0', '−15.6', '−9.00']);
  });
});

describe('the learner-built polygon', () => {
  const cases = [['P002', 'F25', CASES.P002], ['P006', 'F29', CASES.P006], ['P102', 'F33', CASES.P102]] as const;
  const exact = (c: Construction): { arrows: Segment[]; end: Point } => {
    let head: Point = [0, 0];
    const arrows = c.targets.map((t) => { const s = segmentAt(head, t.lengthU, t.angleDeg); head = s.to; return s; });
    return { arrows, end: head };
  };
  it.each(cases)('%s: the targets and the exact value are those of the reference', (_, fixture, data) => {
    const c = constructionOf(paramsOf(data.masses), data.unitKgmm);
    expect(c.exactKgmm).toBeCloseTo(1000 * value(fixture, 'unbalance'), 9);
    expect(radians(c.exactDeg)).toBeCloseTo(value(fixture, 'unbalanceAngle'), 12);
    expect(c.scaleText).toBe(`10 units = ${10 * data.unitKgmm} kg·mm`);
  });
  const c = constructionOf(paramsOf(CASES.P102.masses), CASES.P102.unitKgmm), good = exact(c), origin: Point = [0, 0];
  const closeU: Segment = { from: origin, to: good.end }, closeBalance: Segment = { from: good.end, to: origin };
  it('accepts the exact drawing, in either order of the masses, for U and for the balance', () => {
    expect(markDrawing(c, good.arrows, closeU, 'unbalance')).toBeNull();
    expect(markDrawing(c, good.arrows, closeBalance, 'balance')).toBeNull();
    let head: Point = origin;
    const reversed = [...c.targets].reverse().map((t) => { const s = segmentAt(head, t.lengthU, t.angleDeg); head = s.to; return s; });
    expect(markDrawing(c, reversed, { from: origin, to: head }, 'unbalance')).toBeNull();
  });
  it('names the first arrow that is off', () => {
    const at = (i: number, s: Segment) => good.arrows.map((a, k) => (k === i ? s : a));
    const mirrored = markDrawing(c, at(2, segmentAt(good.arrows[2]!.from, 70, 145)), closeU, 'unbalance')!;
    expect(mirrored).toEqual({ arrow: 3, message: '215° is measured counter-clockwise from the 0° line; 145° is measured the other way.' });
    const short = markDrawing(c, at(1, segmentAt(good.arrows[1]!.from, 60, 130)), closeU, 'unbalance')!;
    expect(short.message).toBe('Arrow 2 should be 72 units at 130°; yours is 60.0 units at 130.0°.');
    expect(markDrawing(c, c.targets.map((t) => segmentAt(origin, t.lengthU, t.angleDeg)), closeU, 'unbalance')!.message).toBe('Put each arrow’s tail on the head of the one before.');
    expect(markDrawing(c, good.arrows.slice(0, 1), closeU, 'unbalance')).toEqual({ arrow: 2, message: arrowHint(c, 2) });
    expect(arrowHint(c, 2)).toBe('Arrow 2 is the 1.2 kg mass: 72 kg·mm, so 72 units at 130°.');
    expect(markDrawing(c, good.arrows, null, 'unbalance')!.message).toBe('Draw the closing side from the start to the last head.');
    expect(markDrawing(c, good.arrows, closeU, 'balance')!.message).toBe('Draw the closing side from the last head back to the start.');
  });
  it('takes a reading of the learner’s own side, with the room of SSOT 3.7', () => {
    const read = readingOf(c, good.arrows, closeU);
    if ('fault' in read) throw new Error(read.fault.message);
    expect(read.sizeKgmm).toBeCloseTo(1000 * value('F33', 'unbalance'), 9);
    expect(radians(read.angleDeg)).toBeCloseTo(value('F33', 'unbalanceAngle'), 12);
    // 1 % of 78.8 units is more than 0.5 units, and one unit is 1 kg·mm in this case; the angle may be 1° off.
    expect(read.sizeRoomKgmm).toBeCloseTo(10 * value('F33', 'unbalance'), 9);
    expect(read.angleRoomDeg).toBe(1);
    expect(read.balance).toBeUndefined();
    expect(readingOf(c, [], null)).toEqual({ fault: { arrow: 1, message: 'Draw the polygon in the drawing kit first.' } });
    expect(readingOf(c, good.arrows, null)).toEqual({ fault: { arrow: 0, message: 'Draw the closing side from the start to the last head.' } });
    expect('fault' in readingOf(c, good.arrows.slice(0, 2), closeU)).toBe(true);
    expect(drawingSummary(c, closeU)).toBe('Your polygon gives 78.8 kg·mm at 122.5°. The exact unbalance is 78.8 kg·mm at 122.5°.');
  });
  it('gives the balance mass and angle of a reading at the radius of practice problem 2', () => {
    const k = constructionOf(paramsOf(CASES.P006.masses), CASES.P006.unitKgmm), drawn = exact(k);
    const read = readingOf(k, drawn.arrows, { from: origin, to: drawn.end }, 0.1);
    if ('fault' in read) throw new Error(read.fault.message);
    expect(read.balance!.massKg).toBeCloseTo(value('F29', 'correctionMass'), 12);
    expect(radians(read.balance!.angleDeg)).toBeCloseTo(value('F29', 'correctionAngle'), 12);
    // The room of the mass is the room of U divided by the radius of 100 mm.
    expect(read.balance!.massRoomKg).toBeCloseTo(read.sizeRoomKgmm / 100, 12);
  });
  // With every arrow and the reading at a corner of what is allowed, the reading still lies inside the outer bound of the reference, so
  // the reading rule needs no second test (SSOT 3.7).
  it.each(cases)('%s: a reading that passes lies inside the outer bound', (_, fixture, data) => {
    const k = constructionOf(paramsOf(data.masses), data.unitKgmm), bound = 1000 * value(fixture, 'graphicalTolerance');
    const at = (size: number, deg: number): Point => [size * Math.cos(radians(deg)), size * Math.sin(radians(deg))];
    const exactU = at(k.exactKgmm, k.exactDeg);
    let drawings: { arrows: Segment[]; head: Point }[] = [{ arrows: [], head: [0, 0] }];
    for (const t of k.targets) {
      const slack = Math.max(0.01 * t.lengthU, 0.5);
      drawings = drawings.flatMap((d) => [-1, 1].flatMap((l) => [-1, 1].map((a) => { const s = segmentAt(d.head, t.lengthU + l * slack, t.angleDeg + a); return { arrows: [...d.arrows, s], head: s.to }; })));
    }
    let worst = 0;
    for (const d of drawings) {
      const read = readingOf(k, d.arrows, { from: [0, 0], to: d.head });
      if ('fault' in read) throw new Error(read.fault.message);
      for (const l of [-1, 1]) for (const a of [-1, 1]) {
        const got = at(read.sizeKgmm + l * read.sizeRoomKgmm, read.angleDeg + a * read.angleRoomDeg);
        worst = Math.max(worst, Math.hypot(got[0] - exactU[0], got[1] - exactU[1]));
      }
    }
    expect(worst).toBeGreaterThan(0.5 * bound);
    expect(worst).toBeLessThanOrEqual(bound);
  });
});

describe('the labels of a drawing', () => {
  const meet = (a: LabelBox, b: LabelBox) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  /** The labels a drawing of these arrows gets, with its closing side from the start to the last head, on a surface `px` wide. */
  const rooms = (drawn: readonly (readonly [number, number])[], px: number, back = false) => {
    const flip = (p: Point): Point => [p[0], -p[1]];
    let head: Point = [0, 0];
    const arrows = drawn.map(([length, deg]) => { const s = segmentAt(head, length, deg); head = s.to; return s; });
    const half = surfaceHalf(arrows.map((a) => a.to)), u = (2 * half) / px;
    const closing: Segment = back ? { from: head, to: [0, 0] } : { from: [0, 0], to: head };
    const texts = [...arrows.map((_, i) => String(i + 1)), 'closing side'], fixed = surfaceRooms(half, u, '10 units = 15 kg·mm');
    const at = placeBeside([...arrows, closing].map((s) => ({ from: flip(s.from), to: flip(s.to) })), texts, fixed, u, half);
    return { fixed, labels: texts.map((text, i) => labelRoom(at[i]![0], at[i]![1], text, u)) };
  };
  const covering = ({ fixed, labels }: ReturnType<typeof rooms>) => labels.flatMap((a, i) => [...labels.slice(i + 1), ...fixed].filter((b) => meet(a, b)).map(() => i));
  it('keeps the closing side off the numbers in the drawing whose closing side ran beside arrow 2', () => {
    // Practice 2 with its third arrow drawn at 280 degrees: the closing side passes the middle of arrow 2.
    for (const px of [248, 318, 388]) for (const back of [false, true]) expect(covering(rooms([[56, 300], [60, 10], [60, 280]], px, back))).toEqual([]);
  });
  it('finds a place for every label of many drawings', () => {
    let seed = 7;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 400; n++) {
      const drawn = [0, 1, 2].map(() => [30 + 40 * next(), 360 * next()] as const);
      const found = covering(rooms(drawn, [248, 318, 388][n % 3]!, n % 2 === 0));
      expect(found, `drawing ${n}: ${drawn.map(([l, a]) => `${l.toFixed(0)} at ${a.toFixed(0)}`).join(', ')}`).toEqual([]);
    }
  });
});
