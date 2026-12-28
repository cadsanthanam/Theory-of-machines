// F02 view: the printed figures of the lab and of the drawings against ../draft/fixtures.json, the state sentences, the text of the
// stage and the drawing geometry.
import { describe, expect, it } from 'vitest';
import {
  ACTIVITIES, BADGES, CLOSE_TO_EDGE, COLLAR_EDGE, COLLAR_RUNS, CURVE, DEG, JACK_STAGE, LAB_LINKS, LOWER_IS_LESS, NO_TORQUE, ON_THE_EDGE, RAMP_STAGE, RIG, SCALE_BAR, STARTS_HEADERS, UNITS_PER_N,
  collarLine, curveMarks, curveRows, curveSampleLine, edgeRemark, efficiencyCurve, explored, fig, figureTexts, force, handleLine, inputOf, jackScene, joules, letGoSentence, metrics, mm,
  moreLines, observation, percent, rampScene, rigLines, stageText, startsRows, stateSentence, torque, unwrapSentence, workLine,
} from '../view';
import type { Arrow, Case } from '../view';
import { lessonValue, out, pool, property, strangers, strings, sweep } from './reference';

const TURN = 2 * Math.PI;
const signed = (x: number, decimals: number) => Math.abs(x).toFixed(decimals);
const PHI = out('F1', 'frictionAngleRad') * (180 / Math.PI);
const one: Case = { starts: 1 }, two: Case = { starts: 2 }, three: Case = { starts: 3 };

describe('rounding', () => {
  it('forces to a tenth below 1000 N and to 1 N from there, torques to 0.01 N·m below 100 N·m, with a true minus sign and no minus zero', () => {
    expect([force(101.56), force(999.94), force(999.96), force(1784.82), force(-16.28), force(-0.02)]).toEqual(['101.6', '999.9', '1000', '1785', '−16.3', '0.0']);
    expect([torque(99.994), torque(99.996), torque(134.45), torque(-6.511)]).toEqual(['99.99', '100.0', '134.4', '−6.51']);
    expect([percent(0.317053), mm(0.006), mm(0.0848230016), joules(48), joules(151.396), fig(-0.001, 2)]).toEqual(['31.7', '6', '84.8', '48', '151.4', '0.00']);
  });
});

describe('the state sentences', () => {
  it('say that one and two starts hold and three starts run down, with the fixtures angles', () => {
    const lam = (id: string) => (out(id, 'leadAngleRad') * (180 / Math.PI)).toFixed(1);
    expect(letGoSentence(one)).toBe(`It holds. The thread's slope (${lam('F1')}°) is gentler than the friction angle (${PHI.toFixed(1)}°), so friction stops the load running down.`);
    expect(letGoSentence(two)).toContain(`(${lam('F3')}°) is gentler`);
    expect(letGoSentence(three)).toBe(`The load runs down by itself. The thread's slope (12.0°) is steeper than the friction angle (${PHI.toFixed(1)}°).`);
  });
  it('say what the collar does', () => {
    expect(letGoSentence({ starts: 1, collar: true })).toContain('The collar adds more friction.');
    expect(letGoSentence({ starts: 3, collar: true })).toBe(`The thread alone would not hold the load, but the collar's friction does. Lowering needs ${signed(out('F6', 'totalTorqueLowerNm'), 2)} N·m.`);
    expect([ON_THE_EDGE.startsWith('On the edge.'), COLLAR_EDGE.startsWith('On the edge.'), COLLAR_RUNS.includes('even with')]).toEqual([true, true, true]);
  });
  it('give the torques of raising and lowering', () => {
    expect(stateSentence({ starts: 1, operation: 'raise' })).toBe(`Raising needs ${signed(out('F1', 'threadTorqueRaiseNm'), 2)} N·m at the thread.`);
    expect(stateSentence({ starts: 1, collar: true, operation: 'raise' })).toBe(`Raising needs ${signed(out('F2', 'totalTorqueRaiseNm'), 2)} N·m at the screw: ${signed(out('F2', 'handleForceRaiseN'), 1)} N on the end of the 400 mm handle.`);
    expect(stateSentence({ starts: 1, operation: 'lower' })).toBe(`Lowering still needs ${signed(out('F1', 'threadTorqueLowerNm'), 2)} N·m, because friction holds the load. Turn the handle the lowering way.`);
    expect(stateSentence({ starts: 3, operation: 'lower' })).toBe(`The load drives the screw down. Hold the handle back with ${signed(out('F5', 'threadTorqueLowerNm'), 2)} N·m (${signed(out('F5', 'handleForceLowerN'), 1)} N) to lower it slowly.`);
    expect(stateSentence(three)).toBe(letGoSentence(three));
    expect(NO_TORQUE).toContain('on the edge');
  });
});

/** The pool of the preset jack with one, two and three starts, with and without the collar. */
const JACK = pool(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F9', 'F10']);
const RIG_GIVEN = [8000, 30, 6, 0.15, 400, 0.12, 20];

describe('the numbers of the lab', () => {
  it('every number of the text of the stage, the panel and the tables is a fixture value or a setting', () => {
    const allowed = [...JACK, ...RIG_GIVEN];
    for (const starts of [1, 2, 3]) for (const collar of [false, true]) for (const operation of ['let-go', 'raise', 'lower'] as const) {
      const c: Case = { starts, collar, operation };
      expect(strangers([stageText(c), stateSentence(c), ...metrics(c).map(([, v]) => v)], allowed), JSON.stringify(c)).toEqual([]);
    }
    for (const collar of [false, true]) {
      const rows = startsRows(collar);
      expect(rows.map((r) => r.length)).toEqual([4, 4, 4].map(() => STARTS_HEADERS.length));
      expect(strangers(rows.flat(), [...allowed, 1, 2, 3])).toEqual([]);
      expect(strangers([...rigLines(collar)], allowed)).toEqual([]);
    }
    expect(startsRows().map((r) => r[2])).toEqual([BADGES.holds, BADGES.holds, BADGES['runs-back']]);
    expect(startsRows(true).map((r) => r[2])).toEqual([BADGES.holds, BADGES.holds, BADGES.holds]);
  });
  it('gives the panel of the jack as the specification shows it', () => {
    expect(metrics(one)).toEqual([['Lead angle', '4.05°'], ['Friction angle', '8.53°'], ['Torque to raise', '24.10 N·m'], ['Torque to lower', '8.47 N·m, turn it down']]);
    expect(metrics(three)[3]).toEqual(['Torque to lower', '6.51 N·m, hold it back']);
    expect(stageText(one)).toBe('Screw jack, one start. One turn of the thread is a ramp of 4.0°, gentler than the friction angle of 8.5°. Let go: it holds its load.');
  });
  it('gives the work of one turn, the handle push and the collar in More', () => {
    expect(workLine('raise')).toBe(`Raising: ${joules(out('F9', 'workInJ', 0, TURN))} J in, ${joules(out('F9', 'workOnLoadJ', 0, TURN))} J to the load, ${joules(out('F9', 'frictionWorkJ', 0, TURN))} J to friction.`);
    expect(workLine('lower')).toBe(`Lowering: ${joules(out('F10', 'workInJ', 0, TURN))} J in, ${joules(-out('F10', 'workOnLoadJ', 0, TURN))} J given by the load, ${joules(out('F10', 'frictionWorkJ', 0, TURN))} J to friction.`);
    expect(handleLine()).toBe(`The push on the 400 mm handle: ${signed(out('F1', 'handleForceRaiseN'), 1)} N raising, ${signed(out('F1', 'handleForceLowerN'), 1)} N lowering.`);
    expect(collarLine()).toContain(`raising ${signed(out('F2', 'totalTorqueRaiseNm'), 2)} N·m`);
    expect(collarLine()).toContain(`overall efficiency ${(100 * out('F2', 'overallEfficiency')).toFixed(1)} %`);
    const allowed = [...JACK, ...pool([], ['p001']), ...RIG_GIVEN, ...sweep('F29').flatMap((p) => [p.leadAngleRad * (180 / Math.PI), 100 * p.value]), 1, 2];
    // the sloping side of the ramp for two and three starts: Pythagoras on the fixtures run and rise, in millimetres
    allowed.push(...['F3', 'F5'].map((id) => 1000 * Math.hypot(out('F1', 'unwrappedBaseM'), out(id, 'leadM'))));
    for (const id of ['A001', 'A002', 'A003'] as const) for (const starts of [1, 2, 3]) expect(strangers([...moreLines(id, { starts })], allowed), `${id} ${starts}`).toEqual([]);
  });
});

describe('the efficiency graph', () => {
  const points = sweep('F29');
  it('passes through the points of the reference sweep', () => {
    const curve = efficiencyCurve();
    expect(curve).toHaveLength(CURVE.maxDeg / CURVE.stepDeg + 1);
    for (const p of points.filter((q) => q.leadAngleRad / DEG <= CURVE.maxDeg)) {
      const at = curve.find((c) => Math.abs(c.leadDeg - p.leadAngleRad / DEG) < 1e-9)!;
      expect(at.share).toBeCloseTo(p.value, 9);
    }
    expect(curveRows()).toHaveLength(curve.length);
  });
  it('lists the sample points of the text', () => {
    expect(curveSampleLine()).toBe(points.filter((p) => p.leadAngleRad / DEG < 60).map((p) => `${Math.round(p.leadAngleRad / DEG)}°: ${(100 * p.value).toFixed(1)} %`).join('; ') + '.');
  });
  it('marks the best point, the edge of holding and the run', () => {
    const marks = curveMarks(one);
    expect(marks.holdingUpToDeg).toBeCloseTo(PHI, 9);
    expect([marks.best.leadDeg.toFixed(2), percent(marks.best.share), percent(marks.edgeShare)]).toEqual([
      (out('F7', 'bestLeadAngleRad') / DEG).toFixed(2), (100 * out('F7', 'bestEfficiency')).toFixed(1), (100 * out('F7', 'efficiencyAtHoldingEdge')).toFixed(1),
    ]);
    expect(marks.run.share).toBeCloseTo(out('F1', 'threadEfficiency'), 9);
  });
});

describe('the activities', () => {
  it('start with one start and no collar, and set the handle over one turn', () => {
    expect(Object.values(ACTIVITIES).map((a) => [a.id, a.start.starts, a.start.collar ?? false, a.action])).toEqual([['A001', 1, false, 'Unwrap'], ['A002', 1, false, null], ['A003', 1, false, 'Let go']]);
    expect([ACTIVITIES.A002.handle!.min, ACTIVITIES.A002.handle!.max, ACTIVITIES.A002.handle!.step]).toEqual([-360, 360, 10]);
    expect(LAB_LINKS.map((l) => [l.problemId, l.activity, l.starts, l.collar])).toEqual([['F02-P001', 'A002', 1, false], ['F02-P002', 'A003', 3, true], ['F02-P003', 'A003', 1, false]]);
  });
  it('remarks on the edge only for a holding thread within a degree of it, without the collar', () => {
    // One start holds with margin, two starts are 0.48 deg inside, three run back; the collar changes the margin of the jack.
    expect([one, two, three, { starts: 2, collar: true }].map(edgeRemark)).toEqual(['', CLOSE_TO_EDGE, '', '']);
  });
  it('shows what was found only after the runs that show it', () => {
    expect([explored('A001', [one]), explored('A001', [one, three])]).toEqual([false, true]);
    expect([explored('A002', [{ starts: 1, operation: 'raise' }]), explored('A002', [{ starts: 1, operation: 'raise' }, { starts: 1, operation: 'lower' }])]).toEqual([false, true]);
    expect([explored('A003', [one, two]), explored('A003', [one, three])]).toEqual([false, true]);
    expect([observation('A001', []), observation('A002', [{ starts: 1, operation: 'raise' }]), observation('A003', [one])]).toEqual(['', '', '']);
    expect(observation('A002', [{ starts: 1, operation: 'raise' }, { starts: 1, operation: 'lower' }])).toBe(LOWER_IS_LESS);
    expect(observation('A001', [one])).toBe(unwrapSentence(1, true));
    expect(observation('A003', [one, three])).toBe('With three starts the slope (12.0°) is steeper than the friction angle (8.5°). The thread no longer holds the load by itself.');
  });
  it('words the unwrapping with the lead, the run and the slope', () => {
    expect(unwrapSentence(1, true)).toBe('One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°.');
    expect(unwrapSentence(3, false)).toBe('With 3 starts the thread climbs 18 mm in one turn: 3 times the pitch. The slope is 12.0°.');
  });
});

describe('the drawing', () => {
  const length = (a: Arrow) => Math.hypot(a.to[0] - a.from[0], a.to[1] - a.from[1]);
  it('draws every force to one scale, 8 kN being 40 percent of the ramp', () => {
    expect([8000 * UNITS_PER_N, SCALE_BAR.length]).toEqual([0.4 * RAMP_STAGE.baseLength, 2000 * UNITS_PER_N]);
    const up = rampScene({ starts: 1, operation: 'raise' }), down = rampScene({ starts: 1, operation: 'lower' });
    expect(length(up.weight)).toBeCloseTo(RIG.loadN * UNITS_PER_N, 9);
    expect(length(up.push!)).toBeCloseTo(out('F1', 'threadForceRaiseN') * UNITS_PER_N, 9);
    expect(length(up.normal!)).toBeCloseTo(property('F1', 'normal force on the thread, raising') * UNITS_PER_N, 9);
    expect(length(up.friction!)).toBeCloseTo(property('F1', 'friction force on the thread, raising') * UNITS_PER_N, 9);
    expect(length(down.push!)).toBeCloseTo(property('F1', 'level push on the thread when lowering, in the lowering sense') * UNITS_PER_N, 9);
    expect(length(down.normal!)).toBeCloseTo(property('F1', 'normal force on the thread, lowering') * UNITS_PER_N, 9);
    expect(length(down.friction!)).toBeCloseTo(property('F1', 'friction force on the thread, lowering') * UNITS_PER_N, 9);
  });
  it('closes the force polygon when raising and lowering, and draws only the weight after letting go', () => {
    for (const starts of [1, 2, 3]) for (const operation of ['raise', 'lower'] as const) {
      const s = rampScene({ starts, operation }), parts = [s.weight, s.push, s.normal, s.friction].filter((a): a is Arrow => a !== null);
      expect(parts.length).toBe(4);
      for (const k of [0, 1] as const) expect(parts.reduce((sum, a) => sum + a.to[k] - a.from[k], 0), `${starts} ${operation}`).toBeCloseTo(0, 6);
    }
    const still = rampScene(one);
    expect([still.push, still.normal, still.friction]).toEqual([null, null, null]);
  });
  it('draws one turn to true scale', () => {
    const s = rampScene(one);
    expect((s.foot[1] - s.top[1]) / (s.end[0] - s.foot[0])).toBeCloseTo(Math.tan(out('F1', 'leadAngleRad')), 12);
    expect(s.labels).toEqual({ base: 'π × 27 mm = 84.8 mm', rise: 'lead 6 mm', angle: 'λ = 4.0°', slope: '85.0 mm' });
  });
  it('keeps every arrow of the ramp inside the view box', () => {
    for (const starts of [1, 2, 3]) for (const operation of ['raise', 'lower', 'let-go'] as const) {
      const s = rampScene({ starts, operation });
      for (const a of [s.weight, s.push, s.normal, s.friction]) if (a) for (const [x, y] of [a.from, a.to]) {
        expect(x >= 0 && x <= RAMP_STAGE.width && y >= 0 && y <= RAMP_STAGE.height, `${starts} ${operation}: ${x}, ${y}`).toBe(true);
      }
    }
  });
  it('moves the screw head by the travel of the run and marks a load that runs down', () => {
    const at = jackScene({ starts: 1, operation: 'raise' }, 360), rest = jackScene(one);
    expect(at.travelM).toBeCloseTo(out('F9', 'loadTravelM', 0, TURN), 12);
    expect(rest.head.y - at.head.y).toBeCloseTo(1000 * out('F9', 'loadTravelM', 0, TURN) * JACK_STAGE.unitsPerMm, 9);
    expect([rest.runsDown, jackScene(three).runsDown, jackScene({ starts: 3, collar: true }).runsDown, at.runsDown]).toEqual([false, true, false, false]);
    expect([rest.collar.shown, jackScene({ starts: 1, collar: true }).collar.shown]).toEqual([false, true]);
    expect([...new Set(jackScene(three).bands.map((b) => b.start))].sort()).toEqual([0, 1, 2]);
  });
  it('keeps the jack inside its view box over a turn', () => {
    for (const psi of [0, 180, 360]) for (const operation of ['raise', 'lower'] as const) {
      const s = jackScene({ starts: 3, collar: true, operation }, psi);
      for (const box of [s.core, s.nut, s.head, s.collar, s.cup, s.load]) {
        expect(box.x >= 0 && box.x + box.width <= JACK_STAGE.width && box.y >= 0 && box.y + box.height <= JACK_STAGE.height, `${operation} ${psi}`).toBe(true);
      }
      for (const [x, y] of [s.handle.from, s.handle.to]) expect(x >= 0 && x <= JACK_STAGE.width && y >= 0 && y <= JACK_STAGE.height).toBe(true);
    }
  });
});

describe('the cases of the lab', () => {
  it('are the preset jack of the fixtures', () => {
    expect([RIG.loadN, RIG.outsideDiameterM, RIG.pitchM, RIG.muThread, RIG.handleLengthM, RIG.collarMu, RIG.collarFrictionRadiusM]).toEqual([8000, 0.03, 0.006, 0.15, 0.4, 0.12, 0.02]);
    expect(inputOf(one)).toMatchObject({ collar: 'none', operation: 'let-go' });
  });
});

describe('the figures of the written sections', () => {
  const figures = figureTexts();
  it('print fixture values and their own settings only', () => {
    const allowed: Readonly<Record<string, readonly number[]>> = {
      screwJack: [8], threeStarts: [...pool(['F1', 'F3', 'F5']), 6, 1, 2, 3], oneTurnFlat: pool(['F1']),
      forcesRaising: [...pool(['F1']), property('F1', 'normal force on the thread, raising'), property('F1', 'friction force on the thread, raising'), property('F1', 'level push on the thread when lowering, in the lowering sense'), property('F1', 'normal force on the thread, lowering'), property('F1', 'friction force on the thread, lowering'), 8000, 2],
      forcesLowering: [property('F1', 'level push on the thread when lowering, in the lowering sense'), property('F1', 'normal force on the thread, lowering'), property('F1', 'friction force on the thread, lowering'), 8000, 2],
      threeRamps: pool(['F1', 'F3', 'F5']), collar: pool(['F2']), efficiencyGraph: [...pool(['F1', 'F3', 'F5', 'F7']), lessonValue('p003.halfPhi') * 2],
    };
    expect(Object.keys(figures)).toEqual(Object.keys(allowed));
    for (const [key, figure] of Object.entries(figures)) expect(strangers(strings(figure), allowed[key]!), key).toEqual([]);
  });
});
