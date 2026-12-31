// D09 view: what the screens print and draw, against draft/fixtures.json (the independent reference) and the sentences of the manuscript.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { PRESET } from '../model';
import { CASES, paramsOf } from '../content';
import {
  alongPartsSentence, forceText,
  ARM_SCALE_TEXT, EXPERIMENT, FORCE_SCALE_TEXT, PHASOR_SCALE_TEXT, SHARE_LABELS, STATE_SENTENCES, amplitudes, armDiagram, axisLimitN, counterweightCurves,
  counterweightTable, cursorSentence, engineCase, engineSentence, engineTable, fig, forceCurves, forceTable, gapCurve, halfShareNote, harmonicsSentence, nudged,
  phasorDiagram, playAngleRad, radians, residualTable, shareCase, shareSentence, sideView, sig, slowedBadge, solved, stateSentences, textAlternative, topView,
  trimmed, twoWavesSentence,
} from '../view';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const fixture = (id: string) => fixtures.find((f) => f.id === 'D09-' + id)!;

describe('numbers', () => {
  it('rounds to places and to figures, with a true minus sign and never minus zero', () => {
    expect([fig(-1.25, 1), fig(-0.01, 1), sig(114.357), sig(-95.4056), sig(5995.8, 4), sig(32 + 4e-12), sig(1e-12), sig(0.0476, 1), trimmed(-0.5), trimmed(1e-16), trimmed(-129.9038, 1)])
      .toEqual(['−1.3', '0.0', '114', '−95.4', '5996', '32', '0', '0.05', '−0.5', '0', '−129.9']);
  });
});

describe('the Experiment', () => {
  it('says which force along the stroke the P001 case draws and which the worked example works out, from the reference', () => {
    const e = fixture('F27').expected as Record<string, number>, params = paramsOf(CASES.P001), at30 = Math.PI / 6;
    // the reference has the exact force with no counterweight and the once-a-turn part left: the whole force left is the
    // exact force less what the counterweight takes from the once-a-turn part
    const whole = e.exactForce! - (e.primaryAmplitude! * Math.cos(at30) - e.primaryLeftAlong!);
    expect(alongPartsSentence(params, at30, true)).toBe(`The arrow along the stroke is the whole force, ${whole.toFixed(0)} N away from the shaft. Its once-a-turn part alone, which worked example 1 works out, is ${e.primaryLeftAlong!.toFixed(0)} N away from the shaft.`);
    expect(alongPartsSentence(params, at30, false)).not.toContain('worked example');
  });
  it('prints a force from 1000 N to the newton, as practice problem 3 prints its own', () => {
    const left = (fixture('F33').expected.cases as Record<string, number>[])[0]!.secondaryForce!, printed = `${left.toFixed(0)} N`;
    const params = paramsOf(CASES.P007);
    expect(printed).toBe('5996 N');
    expect(amplitudes(params).secondaryForce).toBe(printed);
    expect(engineSentence(params)).toContain(`${printed} twice a turn is left.`);
    expect([forceText(999.4), forceText(568.49)]).toEqual(['999 N', '568 N']);
  });
  it('starts from the scales and rates of the specification', () => {
    expect([FORCE_SCALE_TEXT, PHASOR_SCALE_TEXT, ARM_SCALE_TEXT, SHARE_LABELS.join(' ')]).toEqual(['10 units = 50 N', '10 units = 1 cylinder', '10 units = 100 mm', '0 ½ ⅔ 1']);
    expect(slowedBadge(PRESET.crankSpeedRadS)).toBe('Shown slowed: the real engine turns at 955 rev/min.');
    expect(playAngleRad(1.5)).toBeCloseTo(Math.PI / 2, 12);
    expect(playAngleRad(EXPERIMENT.displayTurnSeconds)).toBe(0);
    expect([nudged(0, -1, false), nudged(355, 1, true), nudged(10, 1, false)]).toEqual([0, 360, 11]);
  });
  it('says what the manuscript says in the first activity', () => {
    expect(twoWavesSentence()).toBe('Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N.');
    expect(cursorSentence(PRESET, 60)).toBe('At 60° the true force is 114 N away from the shaft; the primary is 160 N away from the shaft and the secondary 45.7 N toward it.');
    expect(harmonicsSentence()).toBe('The parts of the exact force: once a turn 320 N, twice a turn 93.4 N, four times a turn 1.99 N, six times a turn about 0.05 N. The short form uses P = 320 N and S = 91.4 N.');
  });
  it('prints the table of the first activity as the manuscript does, from the reference forces', () => {
    const table = forceTable();
    expect(table.rows.map((r) => r.join(' '))).toEqual([
      '0° 411 320 91.4 411', '30° 325 277 45.7 323', '60° 114 160 −45.7 114', '90° −95.4 0 −91.4 −91.4',
      '120° −206 −160 −45.7 −206', '150° −229 −277 45.7 −231', '180° −229 −320 91.4 −229',
    ]);
  });
  it('says what the manuscript says for each share', () => {
    expect(EXPERIMENT.shares.map((c) => shareSentence(shareCase(c)))).toEqual([
      'The shake is all along the stroke, up to 411 N.',
      'The once-a-turn shake is now 160 N in every direction: half of it has moved across the stroke. The twice-a-turn part, 91.4 N, is untouched, so along the stroke the force still reaches 251 N.',
      'Once a turn: 107 N along the stroke and 213 N across it.',
      'No once-a-turn shake along the stroke, but 320 N across it. Along the stroke 95.4 N, mostly twice a turn, is left.',
    ]);
    expect(halfShareNote()).toBe('At share ½ the once-a-turn force left is a pull of 160 N at every angle that turns the opposite way to the crank.');
    expect(residualTable().rows.map((r) => r.join(' '))).toEqual(['0 320 0 93.4 1.99 0.05', '½ 160 160 93.4 1.99 0.05', '⅔ 107 213 93.4 1.99 0.05', '1 0 320 93.4 1.99 0.05']);
  });
  it('says what the manuscript says for each engine, and prints its amplitudes', () => {
    expect(([2, 3, 4, 6] as const).map((n) => engineSentence(engineCase(n)))).toEqual([
      'The once-a-turn forces cancel but rock the engine with 32 N·m. Twice a turn, 183 N is left.',
      'Both forces cancel. The couples do not: 55.4 N·m once a turn and 15.8 N·m twice a turn.',
      'The once-a-turn forces and couples cancel. 366 N twice a turn is left.',
      'The once-a-turn and twice-a-turn forces and couples all cancel. What is left, 0.29 N, comes from a small part that repeats six times a turn.',
    ]);
    const rows = ([2, 3, 4, 6] as const).map((n) => {
      const a = amplitudes(engineCase(n));
      return [a.primaryForce, a.primaryCouple, a.secondaryForce, a.secondaryCouple, a.exactLargestForce].map((s) => s.replace(/ (N·m|N)( \(balanced\))?$/, ''));
    });
    expect(rows).toEqual([['0', '32', '183', '0', '191'], ['0', '55.4', '0', '15.8', '0.14'], ['0', '0', '366', '0', '382'], ['0', '0', '0', '0', '0.29']]);
    expect([amplitudes(engineCase(2)).primaryForce, amplitudes(engineCase(3)).coupleNote, amplitudes(engineCase(2)).coupleNote]).toEqual(['0 N (balanced)', '', 'Couples are about the middle of the engine.']);
  });
  it('says the balance and motion states of the specification', () => {
    expect(stateSentences({ ...PRESET, reciprocatingMassKg: 0 })).toEqual([STATE_SENTENCES.noMass]);
    expect(stateSentences({ ...PRESET, crankSpeedRadS: 0 })).toEqual([STATE_SENTENCES.atRest]);
    expect(stateSentences(PRESET)).toEqual([]);
    expect(stateSentences(engineCase(2))).toEqual([
      'The once-a-turn forces cancel, but they are at different places along the shaft, so they rock the engine end to end with a couple of 32 N·m.',
      'The twice-a-turn parts add to a force of 183 N, but they leave no couple about the middle of the engine.',
    ]);
    expect(stateSentences(engineCase(4))).toEqual([STATE_SENTENCES.orderBalanced['1'], 'The twice-a-turn parts add to a force of 366 N, but they leave no couple about the middle of the engine.']);
    expect(stateSentences(engineCase(6))).toEqual(['The once-a-turn and twice-a-turn forces and couples all cancel. The exact force left is 0.29 N, from the much smaller higher parts.']);
    expect(engineSentence({ ...engineCase(4), crankSpeedRadS: 0 })).toBe(STATE_SENTENCES.atRest);
  });
});

describe('curves as data', () => {
  it('samples the first activity every degree, with the forces of the reference', () => {
    const plot = forceCurves(), f2 = fixture('F2'), thetas = (f2.inputs.query as { thetaRad: number[] }).thetaRad;
    expect([plot.angleDeg.length, plot.angleDeg[0], plot.angleDeg[360], plot.limitN]).toEqual([361, 0, 360, 450]);
    expect(plot.curves.map((c) => c.label)).toEqual(['exact', 'once a turn', 'twice a turn, approximate', 'sum, approximate']);
    expect(new Set(plot.curves.map((c) => c.style)).size).toBe(4);
    thetas.forEach((t, i) => {
      const at = Math.round((t * 180) / Math.PI);
      for (const [k, key] of [[0, 'exactForce'], [1, 'primary'], [2, 'secondary']] as const) expect(plot.curves[k]!.values[at], `${key} at ${at}`).toBeCloseTo((f2.expected[key] as number[])[i]!, 8);
    });
    expect(plot.textAlternative).toBe('A wave that repeats once a turn, 320 N high, and a smaller wave that repeats twice a turn, 91.4 N high. Their sum lies almost on top of the exact force. At a quarter turn the exact force is −95.4 N and the sum is −91.4 N.');
    expect(Math.max(...gapCurve().curves[0]!.values.map(Math.abs))).toBeCloseTo(fixture('F1').expected.shortFormLargestError as number, 8);
    expect(gapCurve().limitN).toBe(4);
  });
  it('gives the force left along and across, with the curve of no counterweight kept behind', () => {
    const cases = fixture('F3').expected.cases as Record<string, number>[];
    EXPERIMENT.shares.forEach((share, i) => {
      const plot = counterweightCurves(shareCase(share)), top = (id: string) => Math.max(...plot.curves.find((c) => c.id === id)!.values.map(Math.abs));
      expect(plot.limitN).toBe(450);
      expect(top('along')).toBeCloseTo(cases[i]!.exactLeftLargestAlong!, 1);
      expect(top('across')).toBeCloseTo(cases[i]!.exactLeftLargestAcross!, 8);
      expect(plot.curves.map((c) => c.id)).toEqual(share === 0 ? ['along', 'across'] : ['along', 'across', 'along-without']);
    });
    expect(counterweightCurves(shareCase(0.5)).textAlternative).toBe('Along the stroke the force left reaches 251 N; across it, 160 N. With no counterweight, shown faint, it reached 411 N along the stroke and nothing across it.');
    // a full counterweight at the ends of a quarter turn: the twice-a-turn force along, and the whole of P across
    const rows = counterweightTable(shareCase(1)).rows.map((r) => r.join(' '));
    expect([rows.length, rows[0], rows[3], rows[9]]).toEqual([13, '0° 91.4 0', '90° −95.4 −320', '270° −95.4 320']);
  });
  it('takes a longer axis for a case that needs one', () => {
    // the axis holds the force with no counterweight too, because that curve stays on the plot
    expect([axisLimitN(paramsOf(CASES.P001)), axisLimitN(paramsOf(CASES.P002))]).toEqual([750, 2500]);
  });
});

describe('arrow diagrams and tables', () => {
  it('closes the three-cylinder diagrams and leaves the twice-a-turn arrows of two cylinders open', () => {
    for (const order of ['1', '2'] as const) {
      const d = phasorDiagram(engineCase(3), order);
      expect([d.arrows.length, d.sum, d.closedMarker]).toEqual([3, null, 'closed']);
      expect(d.gapUnits).toBeLessThan(EXPERIMENT.closedBelowUnits);
    }
    const open = phasorDiagram(engineCase(2), '2');
    expect([open.title, open.scale, open.closedMarker, open.sum!.label]).toEqual(['Twice a turn', '10 units = 1 cylinder', null, 'sum: 2 of one arrow']);
    expect(open.gapUnits).toBeCloseTo(20, 9);
    const rocking = armDiagram(engineCase(2), '1');
    expect([rocking.arrows.map((a) => a.label), rocking.sum!.label, rocking.scale]).toEqual([['1', '2'], 'sum: 100 mm', '10 units = 100 mm']);
    expect(rocking.gapUnits).toBeCloseTo(10, 9);
    expect(armDiagram(engineCase(4), '1').closedMarker).toBe('closed');
  });
  it('prints the table of cosines and sines of worked problem 3', () => {
    const table = engineTable(paramsOf(CASES.P003), '1');
    expect(table.rows).toEqual([['1', '0°', '−60', '1', '0', '−60', '0'], ['2', '90°', '60', '0', '1', '0', '60']]);
    expect(table.sums).toEqual(['Sum', '', '', '1', '1', '−60', '60']);
    expect(engineTable(paramsOf(CASES.P003), '2').head).toContain('z cos 2α (mm)');
  });
});

describe('drawings', () => {
  it('draws the engine in side view with the push on the frame', () => {
    const outer = sideView(PRESET, 0), inner = sideView(PRESET, Math.PI);
    expect([outer.crankRadiusMm, outer.pistonPin, outer.stopsMm, outer.counterweight]).toEqual([40, [expect.closeTo(180, 9), 0], [expect.closeTo(180, 9), expect.closeTo(100, 9)], null]);
    expect(outer.arrows).toEqual([{ id: 'along', dx: expect.closeTo(411.4285714 / 5, 6), dy: 0, label: '411 N' }]);
    expect([inner.pistonPin[0], inner.arrows[0]!.label]).toEqual([expect.closeTo(100, 9), '229 N']);
    expect(inner.arrows[0]!.dx).toBeLessThan(0);
    const weighted = sideView(shareCase(1), Math.PI / 2);
    expect(weighted.counterweight!.at).toEqual([expect.closeTo(0, 9), expect.closeTo(-40, 9)]);
    expect(weighted.arrows.map((a) => [a.id, a.label])).toEqual([['along', '95.4 N'], ['across', '320 N']]);
    expect(weighted.arrows[1]!.dy).toBeCloseTo(-64, 6);
    expect(() => sideView(engineCase(2), 0)).toThrow();
    // at rest and with no piston mass there is a pose and no push
    for (const still of [{ ...PRESET, crankSpeedRadS: 0 }, { ...PRESET, reciprocatingMassKg: 0 }]) expect(sideView(still, 1).arrows).toEqual([]);
  });
  it('places an engine seen from above, cylinders in order along the shaft', () => {
    const view = topView(engineCase(4), radians(90));
    expect(view.cylinders.map((c) => [c.number, c.zMm, c.angleDeg].map((v) => Math.round(v)))).toEqual([[1, -150, 90], [2, -50, 270], [3, 50, 270], [4, 150, 90]]);
    expect(view.cylinders[0]!.label).toBe('1: z = −150 mm');
  });
  it('puts the drawing into words', () => {
    expect(textAlternative(PRESET, Math.PI / 2)).toBe('Crank at 90°. The engine is pushed 95.4 N toward the shaft.');
    expect(textAlternative(shareCase(1), Math.PI / 2)).toBe('Crank at 90°. The engine is pushed 95.4 N toward the shaft and 320 N downward.');
    expect(textAlternative({ ...PRESET, crankSpeedRadS: 0 }, 0)).toBe('Crank at 0°. Nothing pushes the engine.');
    expect(textAlternative(engineCase(2), 0)).toBe('Crank 1 at 0°. Seen from above, the cranks of cylinders 1 to 2 are at 0° and 180°. The engine is pushed 183 N away from the shaft. A couple of 32 N·m rocks it end to end.');
    expect(solved(engineCase(2)).primaryForceBalanced).toBe(true);
  });
});
