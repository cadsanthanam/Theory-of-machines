// F01 view: the printed figures of the lab and of the drawings against ../draft/fixtures.json, the state sentences, the text of the
// stage and the drawing geometry.
import { describe, expect, it } from 'vitest';
import {
  ACTIVITIES, BADGES, DEG, LAB_LINK, NO_FRICTION_NEEDED, PLAY_HELD, END_OF_RUN, STAGE, TABLE_HEADERS, UNITS_PER_N, SCALE_BAR,
  angle, dataOf, explored, familyOf, fig, figureTexts, force, holdMark, metrics, moreLines, motionAt, motionLine, observation, scene, slideEndS, slideLine, stageText, stateSentence, tableRow,
  hiddenSettings,
} from '../view';
import { inputOfCase, lessonValue, out, pool, strangers, strings, word } from './reference';

const A = ACTIVITIES;
const newtons = (x: number) => Math.abs(x).toFixed(1);

describe('rounding', () => {
  it('forces to a tenth below 1000 N and to 1 N from 1000 N, with a true minus sign and no minus zero', () => {
    expect([force(101.56), force(999.94), force(999.96), force(1234.4), force(-21.56), force(-0.02)]).toEqual(['101.6', '999.9', '1000', '1234', '−21.6', '0.0']);
    expect([angle(out('F34', 'frictionAngleRad')), fig(-1.0506, 2)]).toEqual(['16.7°', '−1.05']);
  });
});

describe('the state sentence', () => {
  it('matches the fixtures on the tilted ramp', () => {
    expect(stateSentence(A.A001.at(0))).toBe(NO_FRICTION_NEEDED);
    for (const [variant, slope] of [[2, 10], [3, 15], [4, 16.5]] as const)
      expect(stateSentence(A.A001.at(slope))).toBe(`Held. Friction ${newtons(out('F11', 'frictionN', variant))} N up the slope, of a possible ${newtons(out('F11', 'frictionLimitN', variant))} N.`);
    for (const [variant, slope] of [[5, 17], [6, 20]] as const)
      expect(stateSentence(A.A001.at(slope))).toBe(`Sliding down the slope. Friction ${newtons(out('F11', 'frictionN', variant))} N up the slope.`);
  });
  it('matches the fixtures as the push grows, and says which way friction acts', () => {
    for (let variant = 0; variant <= 30; variant++) {
      const push = inputOfCase('F12', 'effortN', variant), state = word('F12', 'state', variant), friction = out('F12', 'frictionN', variant);
      const sentence = stateSentence(A.A002.at(push)), direction = friction > 0 ? 'up the slope' : 'down the slope';
      expect(sentence.startsWith(state === 'held' ? 'Held. ' : state === 'sliding-up' ? 'Sliding up the slope.' : 'Sliding down the slope.'), sentence).toBe(true);
      expect(sentence).toContain(`Friction ${newtons(friction)} N ${direction}`);
    }
  });
  it('names about to slip, a smooth ramp and lost contact', () => {
    expect(stateSentence({ slopeDeg: out('F34', 'frictionAngleRad') / DEG })).toMatch(/^About to slip down the slope\. Friction \d+\.\d N up the slope, at its limit\.$/);
    expect(stateSentence(A.A003.at(0))).toMatch(/^About to slip up the slope\. Friction 110\.6 N down the slope, at its limit\.$/);
    expect(stateSentence({ slopeDeg: 10, muStatic: 0, muKinetic: 0 })).toBe('Sliding down the slope. The ramp is smooth, so there is no friction.');
    expect(stateSentence({ slopeDeg: 20, pushN: 400, ropeDeg: 90 })).toBe('The pull lifts the crate off the ramp.');
    expect([PLAY_HELD, END_OF_RUN]).toEqual(['Nothing moves: the crate is held.', 'The crate has slid 2 m and reached the end of its run. Press Reset this to start again.']);
  });
});

describe('the numbers of the lab', () => {
  it('the text of the stage is the example of the specification, and gains the push or the rope', () => {
    expect(stageText(A.A001.at(15))).toBe('Ramp at 15.0°. The crate is held. Weight 392.4 N down; the ramp pushes 379.0 N at right angles; friction 101.6 N up the slope, of a possible 113.7 N.');
    expect(stageText(A.A002.at(200))).toContain('A push of 200.0 N up the slope along the ramp.');
    expect(stageText(A.A003.at(30))).toContain(`A rope pulls ${newtons(out('F13', 'appliedForceN', 6))} N at 30.0° above the ramp.`);
  });
  it('every number of the panel, the table and More is a fixture value or the setting itself', () => {
    // on a rope that starts the crate up, friction acts down the slope: the panel and the table print its limit with a minus sign
    const allowed = [...pool(['F6', 'F9', 'F11', 'F12', 'F13', 'F14', 'F2', 'F3'], ['a003']), -lessonValue('a003.frictionLimitRope0'), -lessonValue('a003.frictionLimitRope30'), 0, 15, 20, 30, 200, 0.3, 2];
    const cases = [A.A001.at(15), A.A001.at(20), A.A002.at(0), A.A002.at(200), A.A002.at(250), A.A003.at(0), A.A003.at(30)];
    for (const c of cases) expect(strangers([stageText(c), ...metrics(c).map(([, v]) => v), ...tableRow(c)], allowed), JSON.stringify(c)).toEqual([]);
    for (const id of ['A001', 'A002', 'A003'] as const) expect(strangers(moreLines(id), allowed)).toEqual([]);
    expect(tableRow(A.A001.at(20))).toHaveLength(TABLE_HEADERS.length);
  });
  it('lists under More the three states, the zero of friction, the normal force under a tilted rope and the settings not chosen', () => {
    expect(moreLines('A002').slice(1)).toEqual([
      'Three states: held, friction is what balance needs; about to slip, friction is μs N; sliding, friction is μk N against the sliding.',
      `It just holds at ${newtons(out('F14', 'effortLimitDownN'))} N; friction is zero at ${newtons(out('F14', 'frictionNeededN'))} N.`,
    ]);
    expect(moreLines('A003')[1]).toBe(`N falls as the rope tilts up: ${newtons(out('F13', 'normalAtStartUpN'))} N at 0°, ${newtons(out('F13', 'normalAtStartUpN', 6))} N at 30°.`);
    expect(hiddenSettings('A003')).toEqual([['Run length', '2 m'], ['Push or pull', 'set by the lab to just start the crate up']]);
  });
  it('gives the acceleration and the speed of a released crate', () => {
    expect(slideLine(A.A001.at(15))).toBe('');
    expect(slideLine(A.A001.at(20))).toBe('Acceleration 1.05 m/s² down the slope. After 2 m, reached in 1.95 s, the speed is 2.05 m/s.');
    expect(slideLine(A.A002.at(250))).toContain(`${out('F12', 'accelerationMPerS2', 25).toFixed(2)} m/s² up the slope`);
  });
});

describe('the activities', () => {
  it('start and step as the specification sets them', () => {
    expect([A.A001, A.A002, A.A003].map((a) => [a.handle.min, a.handle.max, a.handle.step, a.handle.start, a.play])).toEqual([[0, 30, 0.5, 15, true], [0, 300, 10, 0, true], [0, 50, 1, 0, false]]);
    for (const a of Object.values(A)) for (let v = a.handle.min; v <= a.handle.max; v += a.handle.step) expect(() => dataOf(a.at(v)), `${a.id} ${v}`).not.toThrow();
    expect(familyOf(dataOf(A.A001.at(15)).state)).toBe('held');
    expect(Object.values(BADGES)).toEqual(['Held', 'About to slip', 'Sliding']);
    expect([LAB_LINK.to, LAB_LINK.activity, LAB_LINK.value]).toEqual(['/lab/F01/experiment', 'A002', 0]);
  });
  it('shows what was found only after the runs that show it', () => {
    expect([explored('A001', [15]), explored('A001', [15, 20])]).toEqual([false, true]);
    expect([explored('A002', [50, 200]), explored('A002', [50, 200, 250])]).toEqual([false, true]);
    expect([explored('A003', [0, 10]), explored('A003', [0, 17])]).toEqual([false, true]);
    expect(observation('A001')).toBe('Up to 16.7° friction grows only as much as it must. Beyond that it has reached its limit and the crate slides.');
    expect(observation('A002')).toBe(`Friction first helps you hold the crate, then turns round and resists you. The crate starts up at ${newtons(out('F14', 'effortStartUpN'))} N.`);
    expect(observation('A003')).toBe(`The least pull is ${newtons(out('F3', 'leastEffortStartUpN'))} N, with the rope 16.7° above the ramp, between the 16° and 17° steps. That angle is the friction angle.`);
  });
  it('keeps the least pull found and its angle', () => {
    expect(holdMark([])).toBeNull();
    const mark = holdMark([0, 30, 17, 40])!;
    expect([mark.ropeDeg, mark.pullN.toFixed(3)]).toEqual([17, out('F13', 'appliedForceN', 3).toFixed(3)]);
    expect(mark.text).toBe('Least so far: 234.5 N at 17°');
  });
});

describe('the released slide', () => {
  it('ends where the model says, and only for a crate that slides', () => {
    expect(slideEndS(A.A001.at(15))).toBeNull();
    expect(slideEndS(A.A001.at(20))).toBeCloseTo(out('F14', 'timeToRunEndS'), 9);
    const end = slideEndS(A.A001.at(20))!, last = motionAt(A.A001.at(20), end);
    expect([last.displacementM, last.velocityMPerS].map((v) => Number(v.toFixed(9)))).toEqual([-2, Number(out('F14', 'speedAtRunEndMPerS').toFixed(9))]);
    expect(motionLine(A.A001.at(20), end)).toBe('After 1.95 s: slid 2.00 m down the slope, moving at 2.05 m/s.');
  });
});

describe('the drawing', () => {
  const length = (a: { from: readonly number[]; to: readonly number[] }) => Math.hypot(a.to[0]! - a.from[0]!, a.to[1]! - a.from[1]!);
  it('draws every force to one scale, 400 N being 40 percent of the ramp', () => {
    expect([400 * UNITS_PER_N, SCALE_BAR.length]).toEqual([0.4 * STAGE.rampLength, 100 * UNITS_PER_N]);
    const s = scene(A.A002.at(200)), d = dataOf(A.A002.at(200));
    expect(length(s.weight)).toBeCloseTo(d.weightN * UNITS_PER_N, 9);
    expect(length(s.normal)).toBeCloseTo(d.normalForceN! * UNITS_PER_N, 9);
    expect(length(s.friction!)).toBeCloseTo(Math.abs(d.frictionN!) * UNITS_PER_N, 9);
    expect(length(s.effort!)).toBeCloseTo(200 * UNITS_PER_N, 9);
    // a push ends at the lower face of the crate, half a side down the slope from its centre, so that a small one still shows
    const gap = [s.crate.centre[0] - s.effort!.to[0], s.crate.centre[1] - s.effort!.to[1]] as const;
    expect([Math.hypot(...gap), Math.atan2(-gap[1], gap[0]) / DEG].map((v) => Number(v.toFixed(9)))).toEqual([STAGE.crateSide / 2, 20]);
    expect(scene(A.A003.at(20)).effort!.from).toEqual(s.crate.centre); // a rope starts at it
  });
  it('closes the force polygon of a held crate, and leaves out what is zero', () => {
    for (const c of [A.A001.at(15), A.A002.at(200), A.A003.at(25)]) {
      const s = scene(c), parts = [s.weight, s.normal, s.friction, s.effort].filter((a) => a !== null);
      for (const k of [0, 1]) expect(parts.reduce((sum, a) => sum + a.to[k]! - a.from[k]!, 0)).toBeCloseTo(0, 9);
    }
    expect(scene(A.A001.at(0)).friction).toBeNull();
    expect(scene(A.A002.at(0)).effort).toBeNull();
  });
  it('keeps every arrow and the crate inside the view box at both ends of each activity and of a slide', () => {
    for (const a of Object.values(A)) for (const v of [a.handle.min, a.handle.start, a.handle.max]) {
      // a crate that slides ends 2 m along, the way it slides
      const state = dataOf(a.at(v)).state, end = state === 'sliding-up' ? 2 : state === 'sliding-down' ? -2 : 0;
      for (const slid of [0, end]) {
      const s = scene(a.at(v), slid);
      for (const arrow of [s.weight, s.normal, s.friction, s.effort, s.reaction]) if (arrow) for (const [x, y] of [arrow.from, arrow.to]) {
        expect(x >= 0 && x <= STAGE.width && y >= 0 && y <= STAGE.height, `${a.id} ${v} ${slid}: ${x}, ${y}`).toBe(true);
      }
      }
    }
  });
});

describe('the figures of the written sections', () => {
  const figures = figureTexts();
  it('print fixture values and their own settings only', () => {
    const settings: Readonly<Record<string, readonly number[]>> = {
      loadingRamp: [15, 40], fourForces: [20, 100, 25, lessonValue('figure2.normalRope100At25'), lessonValue('figure2.frictionRope100At25'), ...pool(['F6', 'F14']), 392.4],
      neededAndAvailable: [...pool(['F11']), 10, 15, 20, 100], frictionTurnsRound: [...pool(['F12']), 20, 50, 200, 100],
      stateBadges: [...pool(['F6', 'F8', 'F14', 'F34']), 15, 20, 400], frictionAngleWedge: [...pool(['F6', 'F34']), 15], threeWays: [...pool(['F2', 'F3', 'F14']), 20, 100],
    };
    expect(Object.keys(figures)).toEqual(Object.keys(settings));
    for (const [key, figure] of Object.entries(figures)) expect(strangers(strings(figure), settings[key]!), key).toEqual([]);
  });
});
