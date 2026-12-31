// C03 view: what the Experiment will show. Values are compared with draft/fixtures.json, which the reference scripts write without the
// model; the rest checks the words, the drawing geometry, the marking rule and the fields of "Change the cam".
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import { ACTIVITIES, angleSentence, camFromPoints, curves, faceThrough, fig, fromPolar, jumpEnds, pressurePoints, segments, sharpPoint, sideRows, displacementCurve, done, drawingText, dwellSentence, ground, inputOf, insideTurnBack, jumpSentence, lineText, markPoint, peaksOf, pitchSentence, pressureText, profileSentence, read, START, STATIONS, stations, stationTarget, stepTo, tableRows, textsOf, tiles, TIP_CHOICES, turnsBack, withTip } from '../view';
import type { Settings } from '../view';

const expected = <T,>(id: string): T => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
const flat: Settings = { ...START, tip: 'flat-face' }, knife: Settings = { ...START, tip: 'knife-edge', baseMm: 40 };
const deg = (rad: number) => (rad * 180) / Math.PI;

describe('the sentences of the activities', () => {
  it('says where the twelve points lie', () => { expect(pitchSentence(START)).toBe('The twelve dots are the pitch curve: 40 mm from the centre on the low dwell and 60 mm on the high one.'); });
  it('says what each tip does', () => {
    expect(profileSentence(knife)).toBe('For a knife edge the cam is the pitch curve itself.');
    expect(profileSentence(START)).toContain('At 30° it is 9.62 mm inside the roller’s centre measured from the cam centre, not 10 mm.');
    expect(profileSentence(flat)).toBe('The cam touches the face up to 15.00 mm to one side and 20.00 mm to the other, so the face must be 35.00 mm wide.');
    expect(profileSentence({ ...flat, baseMm: 20 })).toBe('The cam comes to a sharp point at 180°. The follower can still follow it, but only just.');
    expect(profileSentence({ ...flat, baseMm: 15 })).toBe('A flat face cannot follow this cam. Between 180° and 197° the curve it needs turns back on itself, because the base circle is too small for this motion. The base circle must be larger than 20.00 mm.');
  });
  it('compares the follower lines', () => {
    expect(angleSentence(START)).toBe('The angle reaches 17.0° on the rise and 22.2° on the quicker return.');
    expect(angleSentence({ ...START, offsetMm: 5 })).toBe('The rise drops to 11.5° and the return grows to 27.3°. Moving the line helps one stroke and hurts the other.');
    expect(angleSentence({ ...START, offsetMm: -5 })).toBe('The rise grows to 22.5° and the return drops to 17.0°. Moving the line helps one stroke and hurts the other.');
    expect(dwellSentence(START)).toBe('');
    expect(dwellSentence({ ...START, offsetMm: 5 })).toBe('Even at rest the push is off the follower’s line: 7.2° in the low wait and 4.8° in the high wait.');
  });
  it('gives both sides of a knife edge’s jump, and nothing elsewhere', () => {
    const sharp: Settings = { ...knife, riseLaw: 'uniform-velocity' };
    expect(jumpSentence(sharp, 0)).toMatch(/^The pressure angle jumps from 0\.0° to [\d.]+° here/);
    expect(jumpSentence(sharp, 30)).toBe('');
    expect(jumpSentence(START, 0)).toBe('');
  });
});

describe('values shown', () => {
  it('the largest angles are the reference’s', () => {
    const want = expected<{ peaks: { size: number; camAngle: number }[] }>('C03-F2').peaks, got = peaksOf(START);
    expect([got.rise, got.riseAt, got.fall, got.fallAt]).toEqual([want[0]!.size, want[0]!.camAngle, want[1]!.size, want[1]!.camAngle].map((x) => expect.closeTo(deg(x), 6)));
  });
  it('the table and the tiles carry the reference’s numbers', () => {
    const rows = tableRows(START);
    expect(rows.map((r) => r.thetaDeg)).toEqual(STATIONS);
    expect(rows[1]!.cells.slice(0, 2)).toEqual(['2.93', '42.93']);
    expect(rows[1]!.cells.at(-1)).toBe('33.31');
    expect(tiles(START, 30).map((t) => t[0])).toContain('Pressure angle');
    expect(tiles(START, 30).find((t) => t[0] === 'Pressure angle')![1]).toBe('13.9°, leaning left');
    expect(tiles(flat, 60).find((t) => t[0].startsWith('Touching point from the follower'))![1]).toBe('15.00 mm');
  });
});

describe('drawing', () => {
  it('cuts the cam where it turns back, and only there', () => {
    expect(curves(START).cam.map((p) => p.cannotBeFollowed)).toEqual([false]);
    const bad = curves({ ...flat, baseMm: 15 }).cam;
    expect(bad.map((p) => p.cannotBeFollowed)).toEqual([false, true, false]);
    // The pieces join up.
    bad.slice(1).forEach((p, i) => expect(p.points[0]).toEqual(bad[i]!.points.at(-1)));
  });
  it('places each station on the pitch curve, stepped clockwise', () => {
    const s = stations(START);
    expect(s).toHaveLength(12);
    for (const st of s) expect(Math.hypot(...st.trace)).toBeCloseTo(st.fromCentre, 9);
    expect(s[3]!.trace[0]).toBeGreaterThan(0);
    expect(Math.abs(s[3]!.trace[1])).toBeLessThan(1e-9);
    // Turning the held point back by the cam angle puts it on the follower's line.
    for (const st of stations({ ...START, offsetMm: 8 })) expect(ground(st.trace, st.thetaDeg)[0]).toBeCloseTo(8, 9);
  });
  it('draws the displacement over one turn', () => {
    const c = displacementCurve(START);
    expect(c[0]).toEqual([0, 0]); expect(c.at(-1)).toEqual([360, 0]);
    expect(Math.max(...c.map((p) => p[1]))).toBeCloseTo(20, 9);
  });
  it('steps stop on a join they would pass', () => {
    expect(stepTo(START, 118, 5)).toBe(120); expect(stepTo(START, 120, 5)).toBe(125); expect(stepTo(START, 2, -5)).toBe(0); expect(stepTo(START, 0, -30)).toBe(330);
  });
});

describe('construction marking', () => {
  it('accepts a point within three percent of the lift and two degrees', () => {
    const radius = expected<{ radius: Record<string, number> }>('C03-F21').radius;
    const cam: Settings = { ...START, liftMm: 24, baseMm: 25, riseDeg: 120, topDeg: 60, returnDeg: 120 };
    for (const [station, m] of Object.entries(radius)) {
      const t = stationTarget(cam, Number(station)), put = (distance: number, direction: number) => markPoint(cam, Number(station), [distance * Math.sin((direction * Math.PI) / 180), distance * Math.cos((direction * Math.PI) / 180)]);
      expect(t.distanceMm).toBeCloseTo(1000 * m, 9); expect(t.directionDeg).toBeCloseTo(Number(station), 9);
      expect(put(t.distanceMm + 0.7, t.directionDeg + 1.9)).toBe('right');
      expect(put(t.distanceMm + 0.8, t.directionDeg)).toBe('distance');
      expect(put(t.distanceMm, t.directionDeg - 2.1)).toBe('direction');
    }
  });
});

describe('change the cam', () => {
  it('reads back what it showed', () => { expect(read(textsOf(START), START)).toEqual({ settings: START, errors: {}, message: '' }); });
  it('gives the sentence of the field that is wrong, and no cam', () => {
    const bad = read({ ...textsOf(START), base: '9', roller: '2.5', offset: '16', lift: 'ten' }, START);
    expect(bad.settings).toBeNull();
    expect(bad.errors).toEqual({
      base: 'The base circle radius must be a whole number of millimetres from 10 to 60.', roller: 'The roller radius must be a whole number of millimetres from 2 to 20.',
      offset: 'The follower’s line can be at most 15 mm to either side of the cam centre.', lift: 'Enter a number.',
    });
  });
  it('ignores the roller box for another tip, and passes on the model’s own rules', () => {
    expect(read({ ...textsOf(START), roller: '' }, withTip(START, 'flat-face')).errors).toEqual({});
    expect(read({ ...textsOf(START), rise: '300' }, START).message).toContain('no room left');
    const law = read(textsOf(START), { ...START, riseLaw: 'uniform-velocity' });
    expect(law.settings).toBeNull(); expect(law.message).toContain('knife edge only');
    expect(read({ ...textsOf(START), base: '10', roller: '2', offset: '15' }, START).message).toContain('prime circle');
  });
});

describe('activities', () => {
  it('has three, and each is done by the action it asks for', () => {
    expect(ACTIVITIES.map((a) => a.key)).toEqual(['hold', 'profile', 'angle']);
    expect(done.hold(new Set(STATIONS.slice(0, 11)))).toBe(false); expect(done.hold(new Set(STATIONS))).toBe(true);
    expect(done.profile(new Set(['roller']))).toBe(false); expect(done.profile(new Set(['roller', 'flat-face']))).toBe(true);
    expect(done.angle(new Set([0]))).toBe(false); expect(done.angle(new Set([0, 5]))).toBe(true);
  });
  it('the three tips share the motion, and the first two one pitch curve', () => {
    expect(TIP_CHOICES.map((c) => c.baseMm)).toEqual([40, 30, 30]);
    const a = curves(knife).pitch, b = curves(START).pitch;
    a.forEach((p, i) => { expect(p[0]).toBeCloseTo(b[i]![0], 9); expect(p[1]).toBeCloseTo(b[i]![1], 9); });
    expect(lineText(0)).toBe('in line'); expect(lineText(-5)).toBe('5 mm to the left');
    expect(inputOf(START)).not.toHaveProperty('program.bottomDwell', 0);
  });
});

describe('a flat face chosen during the pressure angle activity', () => {
  it('has no pressure angle to report, and the sentences say nothing instead of failing', () => {
    const tip = withTip(START, 'flat-face');
    expect(angleSentence(tip)).toBe('');
    expect(dwellSentence({ ...tip, offsetMm: 5 })).toBe('');
  });
});

describe('a roller cam that turns back on itself', () => {
  const short: Settings = { ...START, returnDeg: 30 };
  it('says so instead of saying that the cam touches every roller circle', () => {
    expect(profileSentence(short)).toContain('turns back on itself');
    expect(profileSentence(short)).toContain('Between 180° and 183°');
  });
  it('knows which cam angles are on the turned-back part, and names it in the drawing text', () => {
    expect([turnsBack(short), turnsBack(START)]).toEqual([true, false]);
    expect([insideTurnBack(short, 181), insideTurnBack(short, 100), insideTurnBack(START, 181)]).toEqual([true, false, false]);
    expect(drawingText(short, 0)).toContain('cannot be followed');
    expect(drawingText(START, 0)).not.toContain('cannot be followed');
  });
  it('describes the pressure angle plot with its largest sizes', () => {
    expect(pressureText(START)).toContain('17.0° on the rise');
    expect(pressureText(START)).toContain('22.2° on the return');
    expect(pressureText(withTip(START, 'flat-face'))).toContain('zero all the way round');
  });
});

describe('the parts named under the displacement diagram', () => {
  it('covers the whole turn and leaves out a wait of no length', () => {
    expect(segments(START).map((x) => [x.name, x.from, x.to])).toEqual([['Rise', 0, 120], ['Wait at the top', 120, 180], ['Return', 180, 270], ['Wait at the bottom', 270, 360]]);
    expect(segments({ ...START, topDeg: 0 }).map((x) => x.name)).toEqual(['Rise', 'Return', 'Wait at the bottom']);
  });
});

describe('the pressure angles 10 mm each side', () => {
  const f9 = (ref.fixtures as unknown as { id: string; expected: Record<string, { peaks: { size: number }[]; lowDwellAngle: number; highDwellAngle: number }> }[]).find((f) => f.id === 'C03-F9')!.expected;
  const degrees = (rad: number) => fig((Math.abs(rad) * 180) / Math.PI, 1) + '°';
  it('agrees with the reference values', () => {
    expect(sideRows(START)).toEqual(['-10', '10'].map((e) => {
      const x = f9[e]!;
      const side = (rad: number) => `${degrees(rad)}, ${rad > 0 ? 'leaning left' : 'leaning right'}`;
      return [lineText(Number(e)), degrees(x.peaks[0]!.size), degrees(x.peaks[1]!.size), side(x.lowDwellAngle), side(x.highDwellAngle)];
    }));
  });
  it('gives no row for a line outside the prime circle', () => {
    expect(sideRows({ ...START, tip: 'knife-edge', baseMm: 10 })).toEqual([]);
  });
});

describe('rings on the drawing and the plot', () => {
  it('rings the sharp point of the flat face on a base of 20 mm, at 180°', () => {
    const s = { ...START, tip: 'flat-face' as const, baseMm: 20 };
    const p = sharpPoint(s, 0)!;
    expect(Math.hypot(p[0], p[1])).toBeGreaterThan(20);
    // Turned by the angle of the sharp point, it stands at the top, where the face is.
    expect(sharpPoint(s, 180)![1]).toBeGreaterThan(0);
    expect(sharpPoint(START, 0)).toBeNull();
    expect(sharpPoint({ ...s, baseMm: 30 }, 0)).toBeNull();
  });
  it('marks both ends of every jump of the pressure angle', () => {
    const jumps = jumpEnds(pressurePoints({ ...START, tip: 'knife-edge', riseLaw: 'uniform-velocity' }));
    expect(jumps.length).toBeGreaterThanOrEqual(2);
    expect(jumps.map((p) => Math.round(p[0]))).toContain(120);
    expect(jumpEnds(pressurePoints(START))).toEqual([]);
  });
});

describe('the learner’s own cam', () => {
  const marks = (s: Settings) => STATIONS.map((thetaDeg) => { const t = stationTarget(s, thetaDeg); return { thetaDeg, point: fromPolar(t.distanceMm, t.directionDeg) }; });
  const modelCam = (s: Settings) => curves(s, 1).cam.flatMap((piece) => piece.points);
  const worst = (s: Settings) => { const cam = modelCam(s); return Math.max(...camFromPoints(s, marks(s)).map(([x, y]) => Math.min(...cam.map(([a, b]) => Math.hypot(x - a, y - b))))); };
  // Twelve exact points: the curve carried between them stays close to the model’s cam.
  it('is close to the model’s cam from exact points, for each tip', () => {
    for (const s of [START, { ...START, tip: 'knife-edge' as const, baseMm: 40 }, { ...START, tip: 'flat-face' as const }, { ...START, offsetMm: 5 }]) expect(worst(s), s.tip).toBeLessThan(1.5);
  });
  it('sets a face through each point at right angles to its station line', () => {
    const [a, b] = faceThrough({ thetaDeg: 90, point: [30, 0] }, 10);
    expect([a[0], b[0]].map((x) => Math.round(x))).toEqual([30, 30]);
    expect([Math.round(a[1]), Math.round(b[1])]).toEqual([10, -10]);
  });
  it('draws nothing from fewer than three points', () => { expect(camFromPoints(START, marks(START).slice(0, 2))).toEqual([]); });
});
