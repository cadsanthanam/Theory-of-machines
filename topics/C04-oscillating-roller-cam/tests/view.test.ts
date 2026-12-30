// C04 view: what the Experiment will show. Values are compared with draft/fixtures.json, which the reference scripts write without the
// model; the rest checks the words, the drawing geometry, the marking rule and the fields of "Change the follower".
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import { ACTIVITIES, armAt, camFromPoints, curves, fig, fromStart, rateRows, segments, sharpPoint, slowedText, snapped, valueRows, directionSentence, done, dwellSentence, ground, markPoint, peaksOf, pitchSentence, placingSays, ratesSentence, read, reversed, START, STATIONS, stations, stationTarget, stepTo, swingCurve, swingSentence, tableRows, textsOf, tiles, verdictSentence } from '../view';
import type { Settings } from '../view';

const expected = <T,>(id: string): T => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const q: Settings = { ...START, pivotMm: 90, armMm: 70, baseMm: 28, swingDeg: 16, topDeg: 30, returnDeg: 120 };

describe('the sentences of the activities', () => {
  it('says how the arm starts and how far it moves', () => {
    expect(swingSentence(START)).toBe('The arm starts 28.1° above the line of centres and swings 15° more, taking the roller’s centre 19.6 mm along its arc and 19.5 mm further from the cam centre.');
    expect(ratesSentence(START)).toBe('At 200 rev/min the arm’s largest angular velocity is 4.11 rad/s on the rise and 5.48 rad/s on the return.');
  });
  it('says what the dots and the cam are', () => { expect(pitchSentence(START)).toContain('so it is 10 mm inside the pitch curve'); });
  it('compares the two directions, whichever is chosen', () => {
    const want = 'Anticlockwise the largest pressure angle is 12.6° on the rise and 27.4° on the return; clockwise it is 22.9° and 17.7°.';
    expect(directionSentence(START)).toBe(want);
    expect(directionSentence(reversed(START))).toBe(want);
    expect(reversed(reversed(START))).toEqual(START);
    expect(dwellSentence(START, 150)).toBe('The direction makes no difference here: 12.5° either way.');
    expect(dwellSentence(reversed(START), 150)).toBe('The direction makes no difference here: 12.5° either way.');
    expect(dwellSentence(START, 60)).toBe('');
  });
  it('says when a roller cannot follow', () => {
    expect(verdictSentence(START)).toBe('');
    expect(verdictSentence({ ...START, returnDeg: 30 })).toBe('A roller of 10 mm cannot follow this cam. Between 180° and 181.7° the pitch curve bends round more tightly than the roller (8.74 mm against 10 mm), so the cam it needs turns back on itself.');
    expect(verdictSentence({ ...START, returnDeg: 30, baseMm: 32, rollerMm: 8 })).toBe('');
  });
});

describe('values shown', () => {
  it('the largest angles are the reference’s', () => {
    const want = expected<{ peaks: { pressureAngle_rad: number; camAngle_rad: number }[] }>('C04-F2').peaks, got = peaksOf(START);
    expect([got.rise, got.riseAt, got.fall, got.fallAt]).toEqual([Math.abs(want[0]!.pressureAngle_rad), want[0]!.camAngle_rad, Math.abs(want[1]!.pressureAngle_rad), want[1]!.camAngle_rad].map((x) => expect.closeTo(deg(x), 6)));
  });
  it('the table and the tiles carry the reference’s numbers', () => {
    const rows = tableRows(START);
    expect(rows.map((r) => r.thetaDeg)).toEqual(STATIONS);
    expect(rows[1]!.cells[2]).toBe('42.87');
    expect(rows[1]!.cells.at(-1)).toBe('33.25');
    expect(tiles(START, 60).find((t) => t[0] === 'Pressure angle')![1]).toBe('10.2°, leaning toward the pivot');
    expect(tiles(START, 150).find((t) => t[0] === 'Pressure angle')![1]).toBe('12.5°, leaning away from the pivot');
  });
});

describe('drawing', () => {
  it('keeps the arm’s end on the prime circle at the start, its length the arm', () => {
    const a = armAt(START, 0);
    expect(a.pivot).toEqual([-85, 0]);
    expect(Math.hypot(...a.centre)).toBeCloseTo(40, 9);
    expect(Math.hypot(a.centre[0] - a.pivot[0], a.centre[1] - a.pivot[1])).toBeCloseTo(75, 9);
  });
  it('cuts the cam where it turns back, and only there', () => {
    expect(curves(START).cam.map((p) => p.cannotBeFollowed)).toEqual([false]);
    const bad = curves({ ...START, returnDeg: 30 }).cam;
    expect(bad.map((p) => p.cannotBeFollowed)).toEqual([false, true, false]);
    bad.slice(1).forEach((p, i) => expect(p.points[0]).toEqual(bad[i]!.points.at(-1)));
  });
  it('turning a held point back by the cam angle puts it where the arm is, in either direction', () => {
    for (const s of [START, reversed(START)]) for (const st of stations(s)) {
      const a = armAt(s, st.thetaDeg), end = ground(st.end, st.thetaDeg, s), pivot = ground(st.pivot, st.thetaDeg, s);
      expect(end[0]).toBeCloseTo(a.centre[0], 9); expect(end[1]).toBeCloseTo(a.centre[1], 9);
      expect(pivot[0]).toBeCloseTo(-85, 9); expect(pivot[1]).toBeCloseTo(0, 9);
    }
  });
  it('draws the swing over one turn, and steps stop on a join they would pass', () => {
    const c = swingCurve(START);
    expect(c[0]).toEqual([0, 0]); expect(Math.max(...c.map((p) => p[1]))).toBeCloseTo(15, 9);
    expect(stepTo(START, 118, 5)).toBe(120); expect(stepTo(START, 120, 5)).toBe(125); expect(stepTo(START, 2, -5)).toBe(0);
  });
});

describe('construction marking', () => {
  const f24 = expected<{ points: { station_rad: number; pitchPoint_m: [number, number]; distanceFromO_m: number }[]; distanceBand_m: number }>('C04-F24');
  it('accepts the reference’s points and no point outside the band', () => {
    for (const want of f24.points) {
      const theta = deg(want.station_rad), [x, y] = [1000 * want.pitchPoint_m[0], 1000 * want.pitchPoint_m[1]], t = stationTarget(q, theta);
      expect(t.distanceMm).toBeCloseTo(1000 * want.distanceFromO_m, 9); expect(t.bandMm).toBeCloseTo(1000 * f24.distanceBand_m, 9);
      expect(markPoint(q, theta, [x, y])).toBe('right');
      const scaled = (k: number): [number, number] => [x * k, y * k], r = Math.hypot(x, y);
      expect(markPoint(q, theta, scaled((r + 0.57) / r))).toBe('right');
      expect(markPoint(q, theta, scaled((r + 0.7) / r))).toBe('distance');
    }
  });
  it('names the three slips of the construction', () => {
    const [x, y] = [1000 * f24.points[0]!.pitchPoint_m[0], 1000 * f24.points[0]!.pitchPoint_m[1]], r = Math.hypot(x, y), at = (d: number): [number, number] => [(x * d) / r, (y * d) / r];
    expect(markPoint(q, 60, at(38))).toBe('prime-circle');
    expect(markPoint(q, 60, at(30))).toBe('inside');
    // The pivot carried the wrong way: the right radius at 60° turned by twice the station angle.
    const c = Math.cos((120 * Math.PI) / 180), s = Math.sin((120 * Math.PI) / 180);
    expect(markPoint(q, 60, [x * c - y * s, x * s + y * c])).toBe('mirrored');
    expect(markPoint(q, 60, [-x, -y])).toBe('direction');
    expect(placingSays('mirrored', q)).toBe('The cam turns anticlockwise, so carry the pivot clockwise.');
    expect(placingSays('inside', q)).toBe('Turn the arm away from the cam centre, not toward it.');
  });
});

describe('change the follower', () => {
  it('reads back what it showed', () => { expect(read(textsOf(START), START)).toEqual({ settings: START, errors: {}, message: '' }); });
  it('gives the sentence of the field that is wrong, and no follower', () => {
    const bad = read({ ...textsOf(START), swing: '31', pivot: '59', arm: '2.5', roller: 'x' }, START);
    expect(bad.settings).toBeNull();
    expect(bad.errors).toEqual({
      swing: 'The swing must be a whole number of degrees from 5 to 30.', pivot: 'The distance of the pivot must be a whole number of millimetres from 60 to 150.',
      arm: 'The arm length must be a whole number of millimetres from 40 to 120.', roller: 'Enter a number.',
    });
  });
  it('passes on the model’s own rules', () => {
    expect(read({ ...textsOf(START), rise: '300' }, START).message).toContain('no room left');
    expect(read({ ...textsOf(START), pivot: '150', arm: '40' }, START).message).toContain('cannot put the roller on the prime circle');
    expect(read(textsOf(START), { ...START, riseLaw: 'uniform-velocity' }).message).toContain('Choose another law.');
  });
});

describe('activities', () => {
  it('has three, and each is done by the action it asks for', () => {
    expect(ACTIVITIES.map((a) => a.key)).toEqual(['watch', 'carry', 'reverse']);
    expect(done.watch(359)).toBe(false); expect(done.watch(360)).toBe(true);
    expect(done.watch(360 - 1e-12)).toBe(true); // a turn made of many small steps
    expect(done.carry(new Set(STATIONS.slice(0, 11)))).toBe(false); expect(done.carry(new Set(STATIONS))).toBe(true);
    expect(done.reverse(new Set(['clockwise']))).toBe(false); expect(done.reverse(new Set(['clockwise', 'counter-clockwise']))).toBe(true);
  });
});

describe('the parts named under the swing diagram, the badge and the snap', () => {
  it('names the four parts and leaves out a wait of no length', () => {
    expect(segments(START).map((x) => [x.name, x.from, x.to])).toEqual([['Rise', 0, 120], ['Wait at the top', 120, 180], ['Return', 180, 270], ['Wait at the bottom', 270, 360]]);
    expect(segments({ ...START, topDeg: 0 })).toHaveLength(3);
  });
  it('says how much slower than the cam the screen turns it', () => {
    expect(slowedText(START)).toBe('Slowed down 20 times');
    expect(slowedText({ ...START, rpm: 300 })).toBe('Slowed down 30 times');
  });
  it('ends a drag on a join only when it is within half a degree of one', () => {
    expect([snapped(START, 119.6), snapped(START, 120.4), snapped(START, 359.7), snapped(START, 119), snapped(START, 45)]).toEqual([120, 120, 0, 119, 45]);
  });
});

describe('the rates and the values under More', () => {
  const f6 = (ref.fixtures as unknown as { id: string; expected: { rates: { angularVelocity_rad_per_s: number; angularAcceleration_rad_per_s2: number; centreSpeed_m_per_s: number }[] } }[]).find((f) => f.id === 'C04-F6')!.expected.rates;
  it('agrees with the reference rates at 200 rev/min', () => {
    const [rise, fall] = f6;
    expect(rateRows(START).map((r) => r.slice(1))).toEqual([
      [fig(rise!.angularVelocity_rad_per_s, 2), fig(fall!.angularVelocity_rad_per_s, 2)], [fig(rise!.angularAcceleration_rad_per_s2, 1), fig(fall!.angularAcceleration_rad_per_s2, 1)],
      [fig(rise!.centreSpeed_m_per_s, 3), fig(fall!.centreSpeed_m_per_s, 3)],
    ]);
  });
  it('lists every value in use, the lift that only reads the shape included', () => {
    const rows = new Map(valueRows(START));
    expect(rows.get('Cam speed')).toBe('200 rev/min');
    expect(rows.get('The cam turns')).toBe('anticlockwise');
    expect(rows.get('Rise')).toBe('120°, simple harmonic');
    // The law's name as the screen writes it, not its key.
    expect(new Map(valueRows({ ...START, riseLaw: 'polynomial-345' })).get('Rise')).toBe('120°, 3-4-5 polynomial');
    expect(rows.get('Lift used to read the shape of the motion')).toBe('50 mm; its size has no effect on the swing');
  });
});

describe('the ring at a sharp point', () => {
  // The roller of the reference’s sharp-point case (C04-F18): the prime circle stays at 40 mm with a 30° return.
  const sharp = { ...START, returnDeg: 30, rollerMm: 8.742953386842652, baseMm: 40 - 8.742953386842652 };
  it('is there only when the cam comes to a point', () => {
    expect(sharpPoint(sharp, 0)).not.toBeNull();
    expect(sharpPoint(START, 0)).toBeNull();
    expect(sharpPoint({ ...START, returnDeg: 30, rollerMm: 8, baseMm: 32 }, 0)).toBeNull();
  });
});

describe('the learner’s own cam', () => {
  const marks = (s: Settings) => STATIONS.map((thetaDeg) => { const t = stationTarget(s, thetaDeg); return fromStart(t.distanceMm, t.directionDeg); });
  it('is close to the model’s cam from exact points', () => {
    for (const s of [START, { ...START, direction: 'clockwise' as const }]) {
      const cam = curves(s, 1).cam.flatMap((piece) => piece.points);
      const worst = Math.max(...camFromPoints(s, marks(s)).map(([x, y]) => Math.min(...cam.map(([a, b]) => Math.hypot(x - a, y - b)))));
      expect(worst, s.direction).toBeLessThan(1.5);
    }
  });
  it('is the roller’s radius inside the curve through the points', () => {
    const ring = marks(START), cam = camFromPoints(START, ring);
    for (const [x, y] of ring) expect(Math.min(...cam.map(([a, b]) => Math.hypot(x - a, y - b)))).toBeCloseTo(START.rollerMm, 1);
    expect(camFromPoints(START, ring.slice(0, 2))).toEqual([]);
  });
});
