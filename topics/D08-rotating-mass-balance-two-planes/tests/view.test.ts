// D08 view: what the screens print and draw, against draft/fixtures.json (the independent reference) and the sentences of the manuscript.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { PRESET } from '../model';
import { CASES, paramsOf } from '../content';
import {
  COUPLE_POLYGON_SCALE_TEXT, DIAGRAM_TITLE, EXPERIMENT, FORCE_POLYGON_SCALE_TEXT, FORCE_SCALE_TEXT, STATE_SENTENCES, arrowHint, atRestOnlySentence, balanceMassesKg,
  balanceTarget, balancedInL, closedSettings, constructionOf, coupleDrawing, derivedRight, directionOf, endView, exactBalanceSentence, feelSentence, fig, forceDrawing,
  gapOf, lengthOf, markBound, markDrawing, massForRadius, massTable, nearBest, nudged, onePlaneSentence, onePlaneSentences, pairCase, pairSentences, playAngleRad, readingRoom,
  radians, releaseSentence, residualSentence, segmentAt, sideView, sig, slowedBadge, solved, spinSentence, stateSentences, textAlternative, withBalancesAt,
  withExactBalance,
} from '../view';
import type { Point, Segment, TargetArrow } from '../view';

type Fixture = { id: string; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const value = <T = number>(id: string, key: string): T => {
  const found = fixtures.find((f) => f.id === 'D08-' + id)?.expected[key];
  if (found === undefined) throw new Error(`${id} has no ${key}`);
  return found as T;
};

describe('numbers', () => {
  it('rounds to places and to figures, with a true minus sign and never minus zero', () => {
    expect([fig(-1.25, 1), fig(-0.01, 1), sig(444.132), sig(1073.24), sig(0.570710), sig(9.9999), sig(-15.588), sig(1e-12)]).toEqual(['−1.3', '0.0', '444', '1070', '0.571', '10.0', '−15.6', '0']);
  });
});

describe('the Experiment', () => {
  it('starts from the scales and rates of the specification', () => {
    expect([FORCE_SCALE_TEXT, FORCE_POLYGON_SCALE_TEXT, COUPLE_POLYGON_SCALE_TEXT, DIAGRAM_TITLE]).toEqual(['10 units = 200 N', '10 units = 20 kg·mm', '10 units = 10000 kg·mm²', 'On the shaft']);
    expect(slowedBadge(EXPERIMENT.speedRevPerMin)).toBe('Shown slowed: the real shaft turns at 900 rev/min.');
    expect(playAngleRad(1)).toBeCloseTo(Math.PI / 2, 12);
    expect(playAngleRad(EXPERIMENT.displayTurnSeconds)).toBe(0);
    expect([nudged(0, -1, false), nudged(355, 1, true), nudged(10, 1, false)]).toEqual([359, 5, 11]);
    expect(balanceMassesKg().l).toBeCloseTo(value('F1', 'correctionMassL'), 12);
    expect(balanceMassesKg().m).toBeCloseTo(value('F1', 'correctionMassM'), 12);
  });
  it('says what the manuscript says for the pair of masses', () => {
    expect(releaseSentence(pairCase())).toBe(STATE_SENTENCES.stays);
    expect(spinSentence(pairCase())).toBe('Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions.');
    expect(pairSentences()).toEqual([
      'The couple polygon about plane L: an arrow of 10000 kg·mm² at 0° and one of 50000 kg·mm² at 180°, so U_z = 40000 kg·mm²; the couple, 355 N·m at 900 rev/min.',
      'At rotor angle 0, bearing A is pushed toward 0° and bearing B toward 180°.',
      STATE_SENTENCES.pair,
    ]);
    expect(sig(value('F5', 'coupleMoment'))).toBe('355');
  });
  it('says what the manuscript says after one plane', () => {
    expect(feelSentence(PRESET)).toBe('The bearings feel 490 N and 398 N.');
    expect(onePlaneSentence()).toBe('The shaft no longer rolls on knife edges, but at 900 rev/min each bearing is still pushed 406 N, in opposite directions.');
    expect(sig(value('F6', 'residualBearingForceA'))).toBe('406');
    expect(onePlaneSentences()[0]).toMatch(/^The couple polygon is still open: U_z = 36590 kg·mm² at \d+\.\d°, which at 900 rev\/min is a couple of 325 N·m\.$/);
    const trial = fixtures.find((f) => f.id === 'D08-F6') as unknown as { inputs: { trial: { l: { massKg: number; angleRad: number } } } };
    expect(balancedInL().trial!.l!.massKg).toBeCloseTo(trial.inputs.trial.l.massKg, 12);
    expect(balancedInL().trial!.l!.angleRad).toBeCloseTo(trial.inputs.trial.l.angleRad, 12);
  });
  it('says what is left with both balance masses, and closes both polygons at the settings of the reference', () => {
    expect(residualSentence(withBalancesAt(0, 0))).toBe('The bearings feel 1080 N and 403 N.');
    expect(residualSentence(withBalancesAt(208, 44))).toBe('The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close.');
    expect([sig(value('F7', 'at208_44.residualBearingForceA')), sig(value('F7', 'at208_44.residualBearingForceB')), sig(value('F7', 'at0_0.residualBearingForceA')), sig(value('F7', 'at0_0.residualBearingForceB'))]).toEqual(['2.33', '3.40', '1080', '403']);
    expect(residualSentence(withExactBalance())).toBe(STATE_SENTENCES.closed);
    expect(closedSettings().map((s) => [s.mDeg, s.lDeg])).toEqual([[43, 207], [44, 208], [43, 208]].sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!));
    expect(exactBalanceSentence()).toBe('The exact balance is 0.571 kg at 207.7° in L and 0.488 kg at 43.5° in M.');
    expect(nearBest().find((r) => r.lDeg === 208)!.a).toBeCloseTo(value('F7', 'at208_44.residualBearingForceA'), 9);
    expect(gapOf(solved(withBalancesAt(208, 45))).coupleClosed).toBe(false);
  });
  it('has a sentence for each boundary state', () => {
    expect(stateSentences(PRESET)).toEqual([STATE_SENTENCES.unbalanced]);
    expect(stateSentences(pairCase())).toEqual([atRestOnlySentence(pairCase())]);
    expect(atRestOnlySentence(pairCase())).toBe('This shaft stays where it is put on knife edges, but it is not balanced when it runs. At 900 rev/min the bearings are pushed 444 N each, in opposite directions.');
    expect(stateSentences({ ...pairCase(), speedRadPerS: 0 })).toEqual([STATE_SENTENCES.stays, STATE_SENTENCES.atRest]);
    const inPlane = { ...PRESET, masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0, axialM: 0.4 }, { massKg: 1, radiusM: 0.1, angleRad: Math.PI, axialM: 0.4 }] };
    expect(stateSentences(inPlane)).toEqual([STATE_SENTENCES.fullyBalanced]);
    expect(stateSentences({ ...PRESET, masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0, axialM: 0.1 }] })).toEqual([STATE_SENTENCES.unbalanced, STATE_SENTENCES.allInL]);
    expect(stateSentences({ ...PRESET, masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0, axialM: 0.7 }] })).toEqual([STATE_SENTENCES.unbalanced, 'No balance mass is needed in plane L.']);
    expect(textAlternative(withExactBalance(), 0)).toBe('Shaft turned 0°. The bearings feel no force.');
    expect(coupleDrawing(withExactBalance()).total).not.toBeNull();
    expect(coupleDrawing(inPlane).total).toBeNull();
  });
});

describe('drawings', () => {
  it('describes the shaft in words', () => {
    expect(textAlternative(PRESET, radians(90))).toBe('Shaft turned 90°. Bearing A is pushed 490 N toward 116°, bearing B 398 N toward 317°.');
  });
  it('places the masses and planes, and draws the forces at their scale', () => {
    const side = sideView(PRESET, 0), end = endView(PRESET, 0);
    expect([side.zMinMm, side.zMaxMm]).toEqual([0, 800]);
    expect(side.planes.map((p) => [p.name, p.zMm])).toEqual([['L', 100], ['M', 700]]);
    expect(side.masses.map((m) => [m.label, Math.round(m.zMm), Math.round(m.xMm), Math.round(m.yMm)])).toEqual([['1.2 kg', 200, 100, 0], ['1.0 kg', 400, -60, 104], ['0.8 kg', 600, -51, -141]]);
    expect(end.masses.map((m) => m.label)).toEqual(['z = 200 mm', 'z = 400 mm', 'z = 600 mm']);
    expect(end.forces.map((f) => f.label)).toEqual(['A: 490 N', 'B: 398 N']);
    end.forces.forEach((f, i) => expect(Math.hypot(f.dx, f.dy)).toBeCloseTo(value('F1', i ? 'bearingForceB' : 'bearingForceA') / 20, 9));
    expect(side.forces.map((f) => f.label)).toEqual(['490 N', '398 N']);
    expect(side.balance).toEqual([]);
    const placed = endView(withExactBalance(), 0);
    expect(placed.balance.map((b) => b.label)).toEqual(['L balance', 'M balance']);
    expect(placed.forces).toEqual([]);
  });
  it('draws both polygons head to tail at the printed scales, and closes them with the balance masses', () => {
    const couple = coupleDrawing(PRESET), force = forceDrawing(PRESET);
    expect(couple.arrows.map((a) => a.label)).toEqual(['12000 kg·mm²', '36000 kg·mm²', '60000 kg·mm²']);
    expect(force.arrows.map((a) => a.label)).toEqual(['120 kg·mm', '120 kg·mm', '120 kg·mm']);
    expect(couple.arrows.map((a) => Math.round(lengthOf(a)))).toEqual([12, 36, 60]);
    expect(force.arrows.map((a) => Math.round(lengthOf(a)))).toEqual([60, 60, 60]);
    expect([couple.total!.label, force.total!.label]).toEqual(['U_z = 36590 kg·mm² at 223.5°', 'U = 20.9 kg·mm at 335.0°']);
    expect([couple.closedMarker, force.closedMarker]).toEqual([null, null]);
    const c = coupleDrawing(withExactBalance()), f = forceDrawing(withExactBalance());
    expect([c.closedMarker, f.closedMarker]).toEqual(['closed', 'closed']);
    expect(Math.hypot(...c.balance[0]!.to)).toBeLessThan(1e-9);
    expect(f.balance.map((a) => a.label)).toEqual(['M balance', 'L balance']);
    expect([sig(lengthOf(f.balance[0]!)), sig(lengthOf(f.balance[1]!))]).toEqual(['30.5', '35.7']);
    expect(Math.hypot(...f.balance[1]!.to)).toBeLessThan(1e-9);
    const oneL = coupleDrawing(balancedInL());
    expect(oneL.balance).toEqual([]);
    expect(forceDrawing(balancedInL()).closedMarker).toBe('closed');
    expect(oneL.closedMarker).toBeNull();
  });
  it('gives the mass table of the manuscript', () => {
    const table = massTable(PRESET);
    expect(table.rows).toEqual([['1.2', '100', '0', '200', '100', '120', '12000'], ['1.0', '120', '120', '400', '300', '120', '36000'], ['0.8', '150', '250', '600', '500', '120', '60000']]);
    expect(table.couple).toBe('36590 kg·mm² at 223.5°');
    expect(table.unbalance).toBe('20.92 kg·mm at 335.0°');
  });
});

describe('the learner-built polygons', () => {
  const of = (c: (typeof CASES)['P002' | 'P006' | 'P102']) => constructionOf(paramsOf(c.masses, { planes: c.planes }), c.unitKgmm, c.unitKgmm2);
  const c2 = of(CASES.P002), c6 = of(CASES.P006), c102 = of(CASES.P102);
  const exact = (targets: readonly TargetArrow[]): { arrows: Segment[]; end: Point } => {
    let head: Point = [0, 0];
    const arrows = targets.map((t) => { const s = segmentAt(head, t.lengthU, t.angleDeg); head = s.to; return s; });
    return { arrows, end: head };
  };
  const origin: Point = [0, 0];

  it('turns round the couple arrow of a mass on the far side of the reference plane', () => {
    // the masses of worked example P003: 1 kg at 100 mm, 0 degrees, 100 mm outside plane L, so m r x arm is -10 000 kg.mm2
    const couple = constructionOf(paramsOf(CASES.P003.masses, { planes: CASES.P003.planes }), 10, 1000).couple;
    expect(couple[0]).toMatchObject({ number: 1, angleDeg: 180 });
    expect(couple[0]!.lengthU).toBeCloseTo(10, 9);
  });

  it.each([['P002', 'F25', c2], ['P006', 'F29', c6]] as const)('%s: the exact values and the bounds are those of the reference', (_, id, c) => {
    expect(c.exact.balanceM.size).toBeCloseTo(1000 * value(id, 'correctionM'), 9);
    expect(c.exact.balanceL.size).toBeCloseTo(1000 * value(id, 'correctionL'), 9);
    expect(radians(c.exact.balanceM.deg)).toBeCloseTo(value(id, 'correctionAngleM'), 12);
    expect(radians(c.exact.balanceL.deg)).toBeCloseTo(value(id, 'correctionAngleL'), 12);
    expect(c.bounds.balanceM).toBeCloseTo(1000 * value(id, 'boundM'), 9);
    expect(c.bounds.balanceL).toBeCloseTo(1000 * value(id, 'boundL'), 9);
  });
  it('P102: the couple bound and the scales are those of the reference', () => {
    expect(c102.exact.couple.size).toBeCloseTo(1e6 * value('F33', 'couple'), 8);
    expect(c102.bounds.couple).toBeCloseTo(1e6 * value('F33', 'coupleReadingBound'), 8);
    expect([c102.forceScaleText, c102.coupleScaleText]).toEqual(['10 units = 15 kg·mm', '10 units = 5000 kg·mm²']);
    expect([c2.forceScaleText, c2.coupleScaleText]).toEqual(['10 units = 20 kg·mm', '10 units = 10000 kg·mm²']);
  });

  const couple = exact(c102.couple), force = exact(c102.force);
  const sideU: Segment = { from: origin, to: couple.end };
  it('accepts the exact drawings, in either order of the masses, for U_z and for a balance', () => {
    expect(markDrawing(c102, 'couple', c102.couple, couple.arrows, sideU, 'total')).toBeNull();
    expect(markDrawing(c102, 'force', c102.force, force.arrows, null, null)).toBeNull();
    const c = exact(c2.couple);
    expect(markDrawing(c2, 'couple', c2.couple, c.arrows, { from: c.end, to: origin }, 'closing')).toBeNull();
    const reversed = exact([...c102.couple].reverse());
    expect(markDrawing(c102, 'couple', c102.couple, reversed.arrows, { from: origin, to: reversed.end }, 'total')).toBeNull();
    // the M balance arrow in the force polygon, from the learner's own reading
    const reading = c2.exact.balanceM, withM = [...c2.force, balanceTarget(c2, reading.size, reading.deg)], f = exact(withM);
    expect(markDrawing(c2, 'force', withM, f.arrows, { from: f.end, to: origin }, 'closing')).toBeNull();
    expect(markDrawing(c2, 'force', withM, f.arrows.slice(0, 3), { from: f.end, to: origin }, 'closing')!.message).toBe('Add the M balance arrow to the force polygon before you close it.');
  });
  it('names the first arrow that is off', () => {
    const swap = (i: number, s: Segment) => couple.arrows.map((a, k) => (k === i ? s : a));
    const mark = (arrows: Segment[]) => markDrawing(c102, 'couple', c102.couple, arrows, sideU, 'total');
    const slip = CASES.P102.slipArrow - 1, t = c102.couple[slip]!;
    expect(mark(swap(slip, segmentAt(couple.arrows[slip]!.from, t.lengthU, t.angleDeg + 180)))).toEqual({ arrow: 3, message: 'Its arm is positive, so its arrow points along the mass, at 270°.' });
    const second = c102.couple[1]!;
    expect(mark(swap(1, segmentAt(couple.arrows[1]!.from, second.lengthU - 5, second.angleDeg)))!.message).toBe('Couple arrow 2 should be 45 units at 150°; yours is 40.0 units at 150.0°.');
    expect(mark(c102.couple.map((a) => segmentAt(origin, a.lengthU, a.angleDeg)))!.message).toBe('Put each arrow’s tail on the head of the one before.');
    expect(mark(couple.arrows.slice(0, 1))).toEqual({ arrow: 2, message: arrowHint(c102, 'couple', 2) });
    expect(arrowHint(c102, 'couple', 2)).toBe('Couple arrow 2 is the 0.6 kg mass: m r = 90 kg·mm, arm 250 mm, so m r × arm = 22500 kg·mm², 45 units at 150°.');
    expect(markDrawing(c102, 'couple', c102.couple, couple.arrows, null, 'total')!.message).toBe('Draw the side from the start to the last head.');
    expect(markDrawing(c102, 'couple', c102.couple, couple.arrows, sideU, 'closing')!.message).toBe('Draw the closing side from the last head back to the start.');
  });
  it('takes a reading of the learner’s own side, then holds it to the outer bound', () => {
    const size = lengthOf(sideU) * c102.unitKgmm2, deg = directionOf(sideU);
    // SSOT 3.7: within 1 % or half a drawing unit of the side drawn, whichever is larger.
    expect([readingRoom(40, 500), readingRoom(63, 500)]).toEqual([250, 315]);
    // 60 kg·mm at 120 mm is half a kilogram.
    expect(massForRadius(60, 0.12)).toBeCloseTo(0.5, 12);
    expect(markBound(size, deg, c102.exact.couple, c102.bounds.couple)).toBeNull();
    expect(markBound(size + 1.1 * c102.bounds.couple, deg, c102.exact.couple, c102.bounds.couple)).toContain('not close enough');
    expect(derivedRight(61, 60.98, 0.05)).toBe(true);
    expect(derivedRight(62, 60.98, 0.05)).toBe(false);
  });
  // With every arrow and the reading at a corner of what is allowed, each value still lies inside its bound (SSOT 3.7).
  it.each([['P002', c2], ['P006', c6]] as const)('%s: drawings that pass the geometry and the reading rule are inside the bounds', (_, c) => {
    const corners = (targets: readonly TargetArrow[]) => {
      let drawings: { arrows: Segment[]; head: Point }[] = [{ arrows: [], head: [0, 0] }];
      for (const t of targets) {
        const slack = Math.max(0.01 * t.lengthU, 0.5);
        drawings = drawings.flatMap((d) => [-1, 1].flatMap((l) => [-1, 1].map((a) => { const s = segmentAt(d.head, t.lengthU + l * slack, t.angleDeg + a); return { arrows: [...d.arrows, s], head: s.to }; })));
      }
      return drawings;
    };
    const readings = (side: Segment) => {
      const length = lengthOf(side), slack = Math.max(0.01 * length, 0.5);
      return [-1, 1].flatMap((l) => [-1, 1].map((a) => ({ length: length + l * slack, deg: directionOf(side) + a })));
    };
    let checked = 0;
    for (const d of corners(c.couple)) {
      const side: Segment = { from: d.head, to: [0, 0] };
      expect(markDrawing(c, 'couple', c.couple, d.arrows, side, 'closing')).toBeNull();
      for (const r of readings(side)) {
        const mr = (r.length * c.unitKgmm2) / c.gapMm;
        expect(markBound(mr, r.deg, c.exact.balanceM, c.bounds.balanceM)).toBeNull();
        const withM = [...c.force, balanceTarget(c, mr, r.deg)];
        for (const f of corners(withM)) {
          const back: Segment = { from: f.head, to: [0, 0] };
          for (const s of readings(back)) { expect(markBound(s.length * c.unitKgmm, s.deg, c.exact.balanceL, c.bounds.balanceL)).toBeNull(); checked++; }
        }
      }
    }
    expect(checked).toBeGreaterThan(1000);
  }, 60000);
});
