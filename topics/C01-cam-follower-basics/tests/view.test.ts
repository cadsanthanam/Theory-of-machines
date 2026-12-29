// C01 view: what the Experiment prints and draws. Printed numbers are compared with draft/fixtures.json, written without the model;
// the rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as view from '../view';
import type { Settings } from '../view';

const { START } = view;
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch });
const knife = at({ tip: 'knife' }), flat = at({ tip: 'flat' }), right = at({ tip: 'knife', lineMm: 10 });
/** The expected values of one fixture, in the fixture's SI units. */
const expected = <T,>(id: string): T => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
const mm = (metres: number, digits = 2) => (1000 * metres).toFixed(digits);
const deg = (rad: number) => (rad * 180) / Math.PI;
type Run = Record<'knife' | 'roller' | 'flat', Record<string, number>>;
const F2 = expected<{ displacement: Record<'knife' | 'roller' | 'flat', Record<string, number>> }>('C01-F2').displacement;
const F8 = expected<Run>('C01-F8');

describe('printed figures equal the fixtures, rounded', () => {
  it('the circles of the preset', () => {
    const want = expected<{ baseRadius: number; primeRadius: number; lift: number; pitchCurve: { radius: number } }>('C01-F1');
    expect(view.circleFigures(START).map((r) => r[1])).toEqual([want.baseRadius, want.primeRadius, want.pitchCurve.radius, want.lift].map((x) => mm(x) + ' mm'));
    expect(view.circleFigures(flat).map((r) => r[0])).toEqual(['Base circle radius', 'Lift']);
  });
  it('the gap between the pitch circle and the disc', () => {
    const want = expected<{ smallestAlongRay: number; largestAlongRay: number; squareToCircles: number }>('C01-F11');
    expect(view.gapSentence(START)).toBe(`Measured square to the circles, the gap is always ${1000 * want.squareToCircles} mm. Along a line from the turning centre it is between ${mm(want.smallestAlongRay)} and ${mm(want.largestAlongRay)} mm.`);
    expect(view.gapSentence(knife)).toBe('');
  });
  it('the table every 30 degrees', () => {
    const rows = view.tableRows(START);
    expect(rows.map((r) => r.thetaDeg)).toEqual([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360]);
    for (const r of rows.filter((x) => x.thetaDeg <= 180)) r.values.forEach((v, i) => expect(v!, `${view.TIPS[i]} at ${r.thetaDeg}`).toBeCloseTo(1000 * F2[view.TIPS[i]!][String(r.thetaDeg)]!, 9));
    expect(rows.map((r) => r.note).filter(Boolean)).toEqual(['lowest', 'highest', 'lowest']);
  });
  it('the table gains rows for the lowest and highest positions of an offset line, and leaves a follower that would lose the cam empty', () => {
    const rows = view.tableRows(right), want = F8.knife;
    for (const [kind, angle] of [['lowest', want.lowestAngle!], ['highest', want.highestAngle!]] as const) expect(rows.find((r) => r.note === kind)!.thetaDeg).toBeCloseTo(deg(angle), 9);
    expect(rows).toHaveLength(15);
    const tight = view.tableRows(at({ tip: 'flat', discMm: 28, lineMm: 18 }));
    expect(tight[0]!.values[0]).toBeNull();
    expect(tight[0]!.values[1]).not.toBeNull();
  });
});

describe('the sentences after the activities', () => {
  it('circles', () => {
    const want = expected<{ pitchCurve: { radius: number } }>('C01-F1');
    expect(view.circlesSentence(START)).toBe(`The roller’s centre stays on a circle 10 mm larger in radius than the disc, with the same centre: ${1000 * want.pitchCurve.radius} mm.`);
    expect(view.circlesSentence(knife)).toBe('');
  });
  it('swap, at a quarter turn and elsewhere', () => {
    expect(view.swapSentence(knife, 90)).toBe(`Same cam, same 20 mm lift, but at a quarter turn the flat face is up ${mm(F2.flat['90']!)} mm and the knife edge only ${mm(F2.knife['90']!)} mm.`);
    expect(view.swapSentence(knife, 60)).toBe(`At 60° the flat face is up ${mm(F2.flat['60']!)} mm and the knife edge ${mm(F2.knife['60']!)} mm.`);
    expect(view.swapSentence(at({ offCentreMm: 0 }), 90)).toBe(view.NO_LIFT);
    expect(view.swapSentence(right, 90)).toContain('the knife edge is up');
  });
  it('the line off centre', () => {
    expect(view.lineSentence(right)).toBe(`The knife edge now lifts ${mm(F8.knife.lift!)} mm and takes ${deg(F8.knife.riseAngle!).toFixed(0)}° to rise.`);
    expect(view.lineSentence(at({ lineMm: 10, tip: 'flat' }))).toBe(`The flat face still lifts ${mm(F8.flat.lift!)} mm in 180°: moving its line does not change its motion.`);
    expect(view.lineSentence(knife)).toBe('');
  });
  it('where the disc touches a flat face', () => {
    expect(view.touchSentence(at({ lineMm: 10 }))).toBe('With the line 10 mm to the right, the flat face’s touching point runs from 20 mm left of its line to the line itself.');
    expect(view.touchSentence(START)).toBe('With the line through the turning centre, the flat face’s touching point runs from 10 mm left of its line to 10 mm right of its line.');
  });
});

describe('typed sizes', () => {
  const read = (patch: Partial<view.Texts>, tip: Settings['tip'] = 'roller') => view.read({ ...view.textsOf(START), ...patch }, tip);
  it('accepts the preset and a true minus sign', () => {
    expect(read({}).settings).toEqual(START);
    expect(read({ line: '−5' }).settings!.lineMm).toBe(-5);
    expect(read({ roller: 'x' }, 'knife').settings).toEqual(knife);
  });
  it('puts a model sentence under the field it belongs to', () => {
    expect(read({ disc: '85' }).errors).toEqual({ disc: 'Disc radius must be a whole number of millimetres from 20 to 80.' });
    expect(read({ offCentre: '2.5' }).errors.offCentre).toContain('whole number of millimetres from 0 to 30');
    expect(read({ roller: '' }).errors).toEqual({ roller: 'Enter a number.' });
    expect(read({ roller: '' }).settings).toBeNull();
  });
  it('says the rules that join two sizes once for the case', () => {
    expect(read({ offCentre: '30', disc: '25' }).message).toContain('turning point must be inside the disc');
    expect(read({ disc: '28', line: '18' }, 'knife').message).toContain('would lose the cam');
  });
});

describe('the cam angle', () => {
  const d = view.discOf(right), F = F8.knife;
  it('a step stops on the lowest or highest position that it would pass', () => {
    const low = deg(F.lowestAngle!), high = deg(F.highestAngle!);
    expect(view.stepTo(d, 165, 5)).toBeCloseTo(high, 9);
    expect(view.stepTo(d, high, 5)).toBeCloseTo(high + 5, 9);
    expect(view.stepTo(d, 355, -30)).toBeCloseTo(low, 9);
    expect(view.stepTo(view.discOf(START), 355, 30)).toBe(0); // the lowest position of the preset is at 0 degrees
    expect(view.stepTo(view.discOf(at({ offCentreMm: 0 })), 355, 30)).toBeCloseTo(25, 9);
  });
  it('a released drag snaps to an event within half a degree', () => {
    const high = deg(F.highestAngle!);
    expect(view.snap(d, high + 0.4)).toBeCloseTo(high, 9);
    expect(view.snap(d, high + 0.7)).toBeCloseTo(high + 0.7, 9);
    expect(view.snap(d, -90)).toBeCloseTo(270, 9);
  });
  it('each activity is done only after its action', () => {
    expect([view.done.circles(359, true), view.done.circles(360, false), view.done.circles(360, true)]).toEqual([false, false, true]);
    expect([view.done.swap(new Set(['knife'])), view.done.swap(new Set(['knife', 'flat']))]).toEqual([false, true]);
    expect([view.done.line(0, 720), view.done.line(10, 300), view.done.line(-10, 360)]).toEqual([false, false, true]);
    expect([view.reachedQuarter(89), view.reachedQuarter(90)]).toEqual([false, true]);
    expect(view.ACTIVITIES.map((a) => [a.key, a.start.tip, a.start.lineMm])).toEqual([['circles', 'roller', 0], ['swap', 'knife', 0], ['line', 'knife', 0]]);
  });
});

describe('the diagram and the drawing', () => {
  it('the curve holds the model’s heights, and the bands cover one turn', () => {
    const points = view.curve(START, 30);
    expect(points).toHaveLength(13);
    expect(points[3]![1]).toBeCloseTo(1000 * F2.roller['90']!, 9);
    expect(view.bands(view.discOf(START))).toEqual([{ kind: 'rise', fromDeg: 0, toDeg: 180 }, { kind: 'return', fromDeg: 180, toDeg: 360 }]);
    const split = view.bands(view.discOf(right));
    expect(split.map((b) => b.kind)).toEqual(['rise', 'rise', 'return']);
    expect(split.reduce((n, b) => n + b.toDeg - b.fromDeg, 0)).toBeCloseTo(360, 9);
    expect(view.bands(view.discOf(at({ offCentreMm: 0 })))).toEqual([]);
  });
  it('the diagram top is fixed for the activities and follows typed sizes', () => {
    expect(view.diagramTop(START, false)).toBe(25);
    expect(view.diagramTop(START, true)).toBe(20);
    expect(view.diagramTop(at({ offCentreMm: 12 }), true)).toBe(25);
    expect(view.diagramTop(at({ offCentreMm: 0 }), true)).toBe(5);
  });
  it('the frame holds every part at every angle', () => {
    for (const s of [START, knife, flat, right, at({ lineMm: -20, discMm: 80, offCentreMm: 30, rollerMm: 20 }), at({ tip: 'flat', lineMm: 20 })]) {
      const f = view.frame(s);
      for (let theta = 0; theta < 360; theta += 15) {
        const d = view.drawing(s, theta);
        const circles = [d.profile, d.base, d.prime, d.pitch, d.rollerMm === undefined ? undefined : { centreMm: d.traceMm, radiusMm: d.rollerMm }];
        for (const c of circles) if (c && c !== d.pitch) {
          expect(c.centreMm[0] - c.radiusMm).toBeGreaterThanOrEqual(f.left); expect(c.centreMm[0] + c.radiusMm).toBeLessThanOrEqual(f.right);
          expect(c.centreMm[1] - c.radiusMm).toBeGreaterThanOrEqual(f.bottom); expect(c.centreMm[1] + c.radiusMm).toBeLessThanOrEqual(f.top);
        }
        for (const point of [d.traceMm, d.contactMm, ...(d.faceMm ?? [])]) { expect(point[0]).toBeGreaterThanOrEqual(f.left); expect(point[0]).toBeLessThanOrEqual(f.right); expect(point[1]).toBeLessThan(d.guideMm[0]); }
        expect(d.guideMm[1]).toBeLessThanOrEqual(f.top);
      }
    }
  });
  it('the scale bar is a round length of at most a quarter of the stage', () => {
    for (const w of [90, 140, 260, 500]) { const bar = view.scaleBarMm(w); expect(bar).toBeLessThanOrEqual(w / 4); expect(String(bar)).toMatch(/^[125]0*$/); }
  });
  it('the label of the line', () => {
    expect([view.lineLabelText(START), view.lineLabelText(right), view.lineLabelText(at({ lineMm: -10 }))]).toEqual(['in line', '10 mm to the right', '10 mm to the left']);
  });
});

describe('the state and extreme sentences', () => {
  it('say the lift at the highest point, and where the drawn follower is lowest and highest', () => {
    const right: Settings = { ...START, tip: 'knife', lineMm: 10 };
    expect(view.stateSentence('lowest', view.discOf(START))).toBe('The follower is at its lowest point.');
    expect(view.stateSentence('highest', view.discOf(START))).toBe('The follower is at its highest point, 20.00 mm above its lowest.');
    expect(view.extremeSentence(START)).toBe('The roller is lowest, 40.00 mm above the turning centre, at 0.0°, and highest, 60.00 mm, at 180.0°.');
    expect(view.extremeSentence(right)).toContain(`lowest, ${view.mmText(view.discOf(right).lowestHeight)} above the turning centre`);
    expect(view.extremeSentence({ ...START, offCentreMm: 0 })).toBe(view.NO_LIFT);
  });
});

describe('the lines added for the lab views', () => {
  const right: Settings = { ...START, tip: 'knife', lineMm: 10 };
  it('gives the largest gap only in line', () => {
    expect(view.tipGapSentence(START)).toBe('The largest gap between the flat face and the knife edge is 1.27 mm, at 90° and again at 270°.');
    expect(view.tipGapSentence(right)).toBe('');
  });
  it('gives the rise, the return and the lift of the follower shown', () => {
    expect(view.riseSentence(right)).toBe('The knife edge lifts 20.71 mm: it takes 187.9° to rise and 172.1° to return.');
    expect(view.riseSentence({ ...START, offCentreMm: 0 })).toBe(view.NO_LIFT);
  });
  it('tables each follower with its line to either side, from the model', () => {
    const rows = view.sideRows(START);
    expect(rows.map((r) => r[0])).toEqual(['Knife edge, 10 mm right', 'Knife edge, 10 mm left', 'Roller, 10 mm right', 'Roller, 10 mm left', 'Flat face, 10 mm right', 'Flat face, 10 mm left']);
    expect(rows[0]).toEqual(['Knife edge, 10 mm right', '20.71', '340.5°', '168.5°', '187.9°']);
    expect(rows[1]).toEqual(['Knife edge, 10 mm left', '20.71', '19.5°', '191.5°', '172.1°']);
    expect(rows[4]).toEqual(['Flat face, 10 mm right', '20.00', '0.0°', '180.0°', '180.0°']);
    expect(view.sideRows({ ...START, discMm: 20, offCentreMm: 15, rollerMm: 5 }, ['knife'])[0]).toEqual(['Knife edge, 10 mm right', '—', '—', '—', '—']);
  });
  it('shades the rise up and the return down, each named once, split at the seam', () => {
    const areas = view.bandAreas(view.discOf(right), 25);
    expect(areas.map((a) => [a.level, a.above ?? '', a.below ?? ''])).toEqual([[0, 'rise', ''], [0, '', ''], [25, '', 'return']]);
    expect(areas[0]!.points[0]![0]).toBeCloseTo(340.53, 1);
    expect(areas[0]!.points[1]![0]).toBe(360);
    expect(areas[1]!.points[1]![0]).toBeCloseTo(168.46, 1);
  });
});
