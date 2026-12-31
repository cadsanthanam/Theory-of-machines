// F05 view: rounding, the sentences and the drawing geometry, compared with ../draft/fixtures.json (the independent reference).
import { describe, expect, it } from 'vitest';
import { F05_DEFAULT_INPUT } from '../model';
import type { F05Input } from '../model';
import {
  ACTIVITIES, AT_REST_SENTENCE, CENTRE_STEPS_MM, DEG, DRIVE_STAGE, EXPORT_INTERVALS, LAB_LINKS, PLAY_SCREEN_S, PRESET, SPEED_SCALE,
  beltPath, diff, driveScene, gammaCorner, jointMarks, positionError, explored, fig, figureTexts, fitInput, fitSentence, foundSentence, inputFor, joints, markAt, metrics, moreLines,
  observation, observeLines, playDistance, rigLines, rpm, shortFormulaSentence, speedSentence, stageText, stateSentences, stepInput, stepRows, toStage, unrolled,
} from '../view';
import { CASES, solved } from '../content';
import { expected, inputOfCase, lessonValue as L, out, pool, strangers } from './reference';

const deg = (rad: number) => (rad / DEG).toFixed(1);
const rev = (radPerS: number) => Math.abs((radPerS * 30) / Math.PI).toFixed(1);
const mm2 = (m: number) => (1000 * m).toFixed(2);
const open = F05_DEFAULT_INPUT, crossed = stepInput(PRESET.cMm, 'crossed');

describe('rounding', () => {
  it('writes a true minus sign and never a negative zero', () => {
    expect(fig(-0.4, 3)).toBe('−0.400');
    expect(fig(-0.00001, 2)).toBe('0.00');
    expect(rpm(-Math.PI)).toBe('30.0');
  });
  it('gives a difference of two lengths two decimals below 10 mm and one from there', () => {
    expect(diff(0.0000245)).toBe('0.02');
    expect(diff(0.00999)).toBe('9.99');
    expect(diff(0.009996)).toBe('10.0');
    expect(diff(out('F2', 'shortFormulaShortfallM'))).toBe('0.74');
    expect(diff(L('preset.extraLength'))).toBe('84.1');
  });
});

describe('the cases', () => {
  it('the preset is the model’s entry drive and the lab’s', () => {
    const p = inputFor(PRESET) as F05Input & { centreDistanceM: number };
    expect(p).toMatchObject({ drive: 'open', given: 'centre-distance' });
    for (const key of ['driverDiameterM', 'drivenDiameterM', 'beltThicknessM', 'slip', 'driverSpeedRadPerS'] as const)
      expect(p[key]).toBeCloseTo(inputOfCase('F1', key) as number, 12);
    expect(p.centreDistanceM).toBe(inputOfCase('F1', 'centreDistanceM'));
  });
  it('a belt length takes the place of the centre distance', () => {
    const p = fitInput();
    expect(p).toMatchObject({ given: 'belt-length', beltLengthM: inputOfCase('F6', 'beltLengthM') });
    expect(p).not.toHaveProperty('centreDistanceM');
  });
});

describe('the state sentences', () => {
  it('open and crossed', () => {
    expect(stateSentences(open)).toEqual([
      `Open belt: both pulleys turn the same way. The small pulley is wrapped ${deg(out('F1', 'wrapDriverRad'))}°, the large one ${deg(out('F1', 'wrapDrivenRad'))}°. The belt is ${out('F1', 'beltLengthM').toFixed(3)} m long.`,
      `The driven pulley turns at ${rev(out('F1', 'drivenSpeedRadPerS'))} rev/min anticlockwise, the same way as the driver.`,
    ]);
    expect(stateSentences(crossed)).toEqual([
      `Crossed belt: the pulleys turn opposite ways. Both are wrapped ${deg(out('F2', 'wrapDriverRad'))}°. The belt is ${out('F2', 'beltLengthM').toFixed(3)} m long.`,
      `The driven pulley turns at ${rev(out('F2', 'drivenSpeedRadPerS'))} rev/min clockwise, the opposite way to the driver.`,
    ]);
    expect(speedSentence(open)).toBe(stateSentences(open)[1]);
  });
  it('a belt of a given length', () => {
    const cs = out('F6', 'shortFormulaCentreDistanceM'), c = out('F6', 'centreDistanceM');
    expect(fitSentence(fitInput())).toBe(`A 3.000 m belt fits with the shafts ${mm2(c)} mm apart. The short formula says ${mm2(cs)} mm, ${mm2(cs - c)} mm too far.`);
    expect(stateSentences(fitInput())).toContain(fitSentence(fitInput()));
  });
  it('the short formula', () => {
    expect(shortFormulaSentence(open)).toBe(`The short formula gives ${out('F1', 'shortFormulaLengthM').toFixed(3)} m, 0.02 mm short of the exact length.`);
  });
  it('pulleys that would touch and a belt that is too short give the model’s own sentence alone', () => {
    const touching = stateSentences(stepInput(340));
    expect(touching).toEqual(['The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart.']);
    const short = stateSentences(inputFor({ drive: 'crossed', d1Mm: 200, d2Mm: 500, lengthM: 1.9 }));
    expect(short).toHaveLength(1);
    expect(short[0]).toContain(`${out('F27', 'shortestBeltM').toFixed(3)} m`);
  });
  it('a driver at rest and equal pulleys', () => {
    expect(stateSentences({ ...open, driverSpeedRadPerS: 0 })).toEqual([AT_REST_SENTENCE]);
    const equal = stateSentences(inputFor({ drive: 'open', d1Mm: 300, d2Mm: 300, cMm: 1200 }));
    expect(equal[0]).toMatch(/^Equal pulleys/);
  });
});

describe('the text alternative and the strip', () => {
  it('describes the preset drive', () => {
    expect(stageText()).toBe(`Open belt on pulleys of 200 and 500 mm, shafts 1200 mm apart. The small pulley is wrapped ${deg(out('F1', 'wrapDriverRad'))}°, the large one ${deg(out('F1', 'wrapDrivenRad'))}°. The belt is ${out('F1', 'beltLengthM').toFixed(3)} m long. The driven pulley turns at ${rev(out('F1', 'drivenSpeedRadPerS'))} rev/min the same way as the motor.`);
    expect(stageText(crossed)).toMatch(/^Crossed belt/);
    expect(stageText(crossed)).toContain('the opposite way to the motor.');
    expect(stageText(stepInput(340))).toBe('Pulleys of 200 and 500 mm, shafts 340 mm apart, with no belt. The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart.');
  });
  it('gives the wraps, the length and the driven speed, and nothing without a belt', () => {
    expect(metrics().map(([, v]) => v)).toEqual([`${deg(out('F1', 'wrapDriverRad'))}°`, `${deg(out('F1', 'wrapDrivenRad'))}°`, `${out('F1', 'beltLengthM').toFixed(3)} m`, `${rev(out('F1', 'drivenSpeedRadPerS'))} rev/min anticlockwise`]);
    expect(metrics(stepInput(340))).toEqual([]);
  });
});

describe('the activities', () => {
  it('complete as SSOT 3.3 says', () => {
    expect(explored('A001', [{ played: 'open' }])).toBe(false);
    expect(explored('A001', [{ played: 'open' }, { played: 'crossed' }])).toBe(true);
    expect(explored('A002', [{ played: 'open' }])).toBe(false);
    expect(explored('A002', [{ unrolled: true }])).toBe(true);
    expect(explored('A003', [{ centreMm: 1200 }, { centreMm: 900 }, { centreMm: 600 }])).toBe(false);
    expect(explored('A003', [{ centreMm: 1200 }, { centreMm: 900 }, { centreMm: 400 }])).toBe(true);
    expect(explored('A003', [{ centreMm: 400 }, { centreMm: 400 }, { centreMm: 400 }])).toBe(false);
    expect(observation('A001', [])).toBe('');
    expect(observation('A002', [{ unrolled: true }])).toBe(foundSentence('A002'));
  });
  it('say what was found, from the reference’s numbers', () => {
    expect(foundSentence('A001')).toBe(`Open: both pulleys turn the same way, and the small one is wrapped ${deg(out('F1', 'wrapDriverRad'))}°. Crossed: they turn opposite ways, and both are wrapped ${deg(out('F2', 'wrapDriverRad'))}°.`);
    expect(foundSentence('A002')).toBe(`Two straight parts of ${out('F1', 'spanLengthM').toFixed(3)} m and two curved parts make ${out('F1', 'beltLengthM').toFixed(3)} m of belt.`);
    // 400 mm, the closest step where a belt still fits, is the second variant of F3.
    expect(inputOfCase('F3', 'centreDistanceM', 2)).toBe(0.4);
    expect(foundSentence('A003')).toBe(`The closer the shafts, the less the open belt wraps the small pulley. At 400 mm it wraps only ${deg(out('F3', 'wrapSmallerRad', 2))}°.`);
  });
  it('offer a guess, steps and lines', () => {
    for (const id of ['A001', 'A002', 'A003'] as const) {
      expect(ACTIVITIES[id].guess.options.length).toBeGreaterThan(1);
      expect(ACTIVITIES[id].steps.length).toBeGreaterThan(2);
      expect(observeLines(id).length).toBeGreaterThan(1);
      expect(moreLines(id).length).toBeGreaterThan(1);
      expect(rigLines(id).join(' ')).toContain('Belt 5 mm thick');
    }
    expect(rigLines('A003').join(' ')).not.toContain('apart');
  });
  it('table of the steps: one row for each distance where a belt fits', () => {
    const rows = stepRows();
    expect(rows.map((r) => r[0])).toEqual(CENTRE_STEPS_MM.filter((c) => c > 350).map((c) => `${c} mm`));
    // 900, 600, 400 and 360 mm are the variants of F3.
    [1, 2, 3, 4].forEach((row, v) => {
      expect(rows[row]![0]).toBe(`${1000 * (inputOfCase('F3', 'centreDistanceM', v) as number)} mm`);
      expect(rows[row]![2]).toBe(`${(out('F3', 'wrapSmallerRad', v) / DEG).toFixed(2)}°`);
      expect(rows[row]![4]).toBe(`${out('F3', 'beltLengthM', v).toFixed(3)} m`);
    });
  });
  it('every number in a line is one of the reference’s', () => {
    const allowed = [...pool(['F1', 'F2', 'F3', 'F5', 'F6'], ['preset', 'p001']), ...[1200, 900, 600, 400, 360, 340, 200, 500, 5, 3, 180, 2, 1, 350]];
    const texts = (['A001', 'A002', 'A003'] as const).flatMap((id) => [...observeLines(id), ...moreLines(id), ...rigLines(id), foundSentence(id), ...ACTIVITIES[id].steps, ACTIVITIES[id].goal]);
    expect(strangers([...texts, ...stepRows().flat()], allowed)).toEqual([]);
  });
});

describe('the stage', () => {
  const tangents = expected('F1', 'tangentPoints') as [number, number][];
  const at = ([x, y]: [number, number]) => [DRIVE_STAGE.originX + 1000 * DRIVE_STAGE.unitsPerMm * x, DRIVE_STAGE.originY - 1000 * DRIVE_STAGE.unitsPerMm * y];

  it('draws the straight parts between the reference’s touching points', () => {
    const scene = driveScene()!;
    const spans = scene.belt!.spans;
    const points = [spans[0]!.from, spans[0]!.to, spans[1]!.from, spans[1]!.to];
    points.forEach((p, i) => at(tangents[i]!).forEach((v, k) => expect(p[k]).toBeCloseTo(v, 9)));
    expect(scene.belt!.over).toBeNull();
    expect(driveScene(crossed)!.belt!.over).toBe(2);
    expect(scene.pulleys.map((p) => p.radius)).toEqual([500 * DRIVE_STAGE.unitsPerMm * 0.2, 500 * DRIVE_STAGE.unitsPerMm * 0.5]);
    expect(scene.belt!.wraps.map((w) => w.label)).toEqual([`${deg(out('F1', 'wrapDriverRad'))}°`, `${deg(out('F1', 'wrapDrivenRad'))}°`]);
    expect(scene.senses.map((s) => s.words)).toEqual(['anticlockwise', 'anticlockwise']);
    expect(driveScene(crossed)!.senses.map((s) => s.words)).toEqual(['anticlockwise', 'clockwise']);
    expect(scene.arrows.map((a) => Math.abs(a.to[1] - a.from[1]))).toEqual(scene.arrows.map(() => (out('F1', 'beltSpeedMPerS') * SPEED_SCALE.length) / SPEED_SCALE.speedMPerS));
  });
  it('each wrap arc ends where the next straight part begins', () => {
    for (const p of [open, crossed]) {
      const scene = driveScene(p)!, belt = scene.belt!;
      const end = (arc: (typeof belt.arcs)[number]) => {
        const a = arc.startRad + arc.sweepRad;
        return [arc.centre[0] + arc.radius * Math.cos(a), arc.centre[1] - arc.radius * Math.sin(a)];
      };
      end(belt.arcs[0]!).forEach((v, k) => expect(v).toBeCloseTo(belt.spans[1]!.from[k]!, 6));
      end(belt.arcs[1]!).forEach((v, k) => expect(v).toBeCloseTo(belt.spans[0]!.from[k]!, 6));
    }
  });
  it('keeps the pulleys and drops the belt when they would touch, and draws nothing for a belt that is too short', () => {
    const scene = driveScene(stepInput(340))!;
    expect(scene.belt).toBeNull();
    expect(scene.pulleys).toHaveLength(2);
    expect(scene.arrows).toEqual([]);
    expect(driveScene(inputFor({ drive: 'open', d1Mm: 200, d2Mm: 300, lengthM: 1.2 }))).toBeNull();
    expect(driveScene({ ...open, driverSpeedRadPerS: 0 })!.senses).toEqual([]);
  });
  it('turns a point of the belt into a stage point', () => {
    expect(toStage([0, 0])).toEqual([DRIVE_STAGE.originX, DRIVE_STAGE.originY]);
    const start = markAt(open, 0);
    at(expected('F29', 'pointM') as [number, number]).forEach((v, k) => expect(start.at[k]).toBeCloseTo(v, 9));
    expect(start.driverTurnRad).toBe(0);
  });
});

describe('the belt laid out, Play and the export grid', () => {
  it('lays the four parts end to end', () => {
    const u = unrolled();
    expect(u.pieces.map((p) => p.lengthM)).toEqual([u.pieces[0]!.lengthM, u.pieces[1]!.lengthM, u.pieces[0]!.lengthM, u.pieces[3]!.lengthM]);
    expect(u.pieces.map((p) => p.label)).toEqual(['spanLengthM', 'arcDriverM', 'spanLengthM', 'arcDrivenM'].map((k) => `${mm2(out('F1', k))} mm`));
    expect(u.totalLabel).toBe(`${mm2(out('F1', 'beltLengthM'))} mm`);
    expect(u.pieces[3]!.startM + u.pieces[3]!.lengthM).toBeCloseTo(u.totalM, 9);
  });
  it('goes once round the belt in six seconds, steps through the four joints and samples 100 intervals', () => {
    const length = out('F1', 'beltLengthM');
    expect(playDistance(open, PLAY_SCREEN_S / 2)).toBeCloseTo(length / 2, 9);
    expect(playDistance(open, PLAY_SCREEN_S)).toBeCloseTo(0, 9);
    expect(joints()).toHaveLength(4);
    expect(joints()[3]).toBeCloseTo(length, 9);
    const path = beltPath();
    expect(path).toHaveLength(EXPORT_INTERVALS + 1);
    expect(path[0]!.lSI).toBe(0);
    expect(path[EXPORT_INTERVALS]!.lSI).toBeCloseTo(length, 9);
  });
});

describe('the figures and the lab links', () => {
  it('every worked problem’s figure exists, and every figure has a title and a text alternative', () => {
    const texts = figureTexts();
    for (const p of solved) if (p.figure) expect(texts[p.figure], p.id).toBeDefined();
    for (const [key, f] of Object.entries(texts)) {
      expect(f.title.length, key).toBeGreaterThan(0);
      expect(f.alt.length, key).toBeGreaterThan(0);
    }
  });
  it('the links open the preset drive as the two worked problems have it', () => {
    expect(LAB_LINKS.map((l) => [l.problemId, l.activity, l.drive])).toEqual([['F05-P001', 'A001', CASES.P001.drive], ['F05-P002', 'A001', CASES.P002.drive]]);
    for (const l of LAB_LINKS) expect(l.to).toBe('/lab/F05/experiment');
  });
});

describe('marks on the belt', () => {
  const near = (a: readonly number[], b: readonly number[]) => { expect(a[0]).toBeCloseTo(b[0]!, 6); expect(a[1]).toBeCloseTo(b[1]!, 6); };
  it('puts the four joints where the query’s path passes from one part of the belt to the next', () => {
    for (const p of [open, crossed]) {
      const parts = unrolled(p).pieces, marks = jointMarks(p);
      expect(marks).toHaveLength(4);
      // Along the belt the joints are reached in the order: the driver end of span 1, the two ends of span 2, then the start again.
      const at = [0, parts[1]!.startM, parts[2]!.startM, parts[3]!.startM].map((l) => markAt(p, l).at);
      at.forEach((point, i) => near(marks[i]!.at, point));
      for (const m of marks) expect(Math.hypot(...m.out)).toBeCloseTo(1, 12);
    }
    expect(jointMarks(stepInput(340))).toEqual([]);
  });
  it('turns straight part 1 from the line of centres by the belt-line angle', () => {
    for (const [p, id] of [[open, 'F1'], [crossed, 'F2']] as const) {
      const corner = gammaCorner(p)!;
      expect(Math.abs(corner.rad)).toBeCloseTo(out(id, 'beltLineAngleRad'), 6);
      near(corner.at, jointMarks(p)[1]!.at);
    }
    expect(gammaCorner({ ...open, drivenDiameterM: open.driverDiameterM })).toBeNull();
    expect(gammaCorner(stepInput(340))).toBeNull();
  });
  it('refuses a typed distance in the model’s own words', () => {
    expect(positionError(open, 1.2)).toBe('');
    expect(positionError(open, 3.52)).toBe('That point is not on this belt.');
    expect(positionError(open, -0.01)).toBe('That point is not on this belt.');
    expect(positionError(open, Number.NaN)).toBe('Enter a number for the distance along the belt.');
  });
});
