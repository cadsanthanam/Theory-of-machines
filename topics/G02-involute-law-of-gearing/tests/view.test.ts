// G02 view and construction: printed numbers against the chapter fixtures and the content reference; the drawing against geometry; the rules of the view.
import { describe, expect, it } from 'vitest';
import { drivenDrawAngleRad } from '../../../src/shared/gears/toothOutline';
import { redo, undo } from '../../../src/shared/construction/construction';
import type { Vec } from '../../../src/shared/kinematics/arrows';
import ref from './reference.json';
import content from './content-reference.json';
import * as view from '../view';
import type { Settings } from '../view';
import * as build from '../build';

const { START, meshOf } = view, DEG = Math.PI / 180;
const out = (id: string) => ref.cases.find((c) => c.id === id)!.expected.outputs as unknown as Record<string, number> & { contactPoint_m: [number, number]; validTurnInterval_rad: [number, number] };
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch }), SPREAD = at({ extraMm: 1.5 });
const values = (rows: readonly (readonly [string, string])[]) => rows.map((r) => r[1]);
const EVERY: Settings[] = [START, SPREAD, at({ extraMm: 4 }), at({ z1: 12, z2: 12 }), at({ z1: 60, z2: 120, phiDeg: 25 }), at({ z1: 12, z2: 120, phiDeg: 14.5, moduleMm: 1 }), at({ z1: 45, z2: 18, moduleMm: 10, extraMm: 5 })];

describe('printed figures equal the chapter fixtures, rounded', () => {
  it('the comparison table: standard (F4) beside 1.5 mm further apart (F5)', () => {
    const cells = (id: string) => { const o = out(id); return ['−' + Math.abs(o.omega2OverOmega1!).toFixed(3), (o.operatingPressureAngle_rad! / DEG).toFixed(2) + '°', (o.pitchPointX_m! * 1000).toFixed(2) + ' mm', (o.engagedLength_m! * 1000).toFixed(2) + ' mm', (o.basePitch_m! * 1000).toFixed(2) + ' mm', (o.engagedLength_m! / o.basePitch_m!).toFixed(3)]; };
    const rows = view.spreadRows(meshOf(START), meshOf(SPREAD));
    expect(rows.map((r) => r[1])).toEqual(cells('G02-F4')); expect(rows.map((r) => r[2])).toEqual(cells('G02-F5'));
  });
  it('the contact point 6° after the pitch point (Q1)', () => {
    const o = out('G02-Q1'), q = view.contactOf(START, 6 * DEG);
    expect(values(view.pushFigures(meshOf(START), q))).toEqual([(o.positionAlongLine_m! * 1000).toFixed(2) + ' mm after the pitch point', '36.00 mm from the driver’s shaft', '−0.400', '−' + Math.abs(o.drivenAngle_rad! / DEG).toFixed(2) + '°']);
  });
  it('the string: the length measured on the drawing equals the arc', () => {
    for (const r of content.build) { const v = view.stringView(40, r.deg * DEG); expect(view.measuredString(v)).toBeCloseTo(r.string, 9); expect(values(view.stringFigures(v))).toEqual([r.string, r.string, r.radius].map((x) => x.toFixed(2) + ' mm').concat(r.alphaDeg.toFixed(2) + '°')); }
  });
  it('a value that rounds to zero has no minus sign', () => { expect(view.fig(-0.004, 2)).toBe('0.00'); expect(view.fig(-0.4, 1)).toBe('−0.4'); });
});

describe('typed values', () => {
  const read = (texts: Partial<view.Texts>, rest: Partial<Settings> = {}) => { const s = at(rest); return view.read({ ...view.textsOf(s), ...texts }, s); };
  it('accepts the start pair and a spread of exactly one module', () => { expect(read({}).settings).toEqual(START); expect(read({ extra: '4' }).settings!.extraMm).toBe(4); });
  it.each([['20.5', 'A gear has a whole number of teeth.'], ['', 'Enter the number of teeth.'], ['11', 'Use from 12 to 60 teeth.'], ['61', 'Use from 12 to 60 teeth.']])('driver teeth "%s"', (text, says) => { expect(read({ z1: text })).toEqual({ settings: null, errors: { z1: says }, message: '' }); });
  it('the other ranges', () => {
    expect(read({ z2: '121' }).errors).toEqual({ z2: 'Use from 12 to 120 teeth.' });
    expect(read({ extra: 'far' }).errors).toEqual({ extra: 'Enter the distance as a number.' });
    expect(read({ extra: '4.1' }).errors).toEqual({ extra: 'Use from 0 to 4 mm. That is one module.' });
    expect(read({ extra: '-0.5' }).errors.extra).toContain('the teeth would jam');
  });
  it('angles: a printed limit is the limit itself, and outside is refused', () => {
    const [from, to] = meshOf(START).validTurnInterval_rad;
    expect(view.readAngle('−17.36', from, to)).toEqual({ rad: from }); expect(view.readAngle('15.3', from, to)).toEqual({ rad: to }); expect(view.readAngle('6', from, to)).toEqual({ rad: 6 * DEG });
    expect(view.readAngle('15.4', from, to)).toEqual({ error: 'Use from −17.36° to 15.30°.' }); expect(view.readAngle('x', from, to)).toEqual({ error: 'Enter the angle as a number.' });
  });
  it('slider steps are half degrees inside the interval and include 0', () => { for (const s of EVERY) { const [from, to] = meshOf(s).validTurnInterval_rad, r = view.sliderDegrees(from, to); expect(r.min * DEG).toBeGreaterThanOrEqual(from - 1e-9); expect(r.max * DEG).toBeLessThanOrEqual(to + 1e-9); expect(Number.isInteger(r.min * 2)).toBe(true); expect(r.min).toBeLessThanOrEqual(0); expect(r.max).toBeGreaterThanOrEqual(0); } });
  it('every setting that the controls allow gives a pair in contact', () => {
    for (const moduleMm of [1, 10]) for (const phiDeg of view.PRESSURE_ANGLES) for (const z1 of [12, 17, 60]) for (const z2 of [12, 30, 120]) for (const k of [0, 0.5, 1]) { const s = at({ moduleMm, phiDeg, z1, z2, extraMm: k * moduleMm }), r = view.read(view.textsOf(s), s); expect(r.settings, JSON.stringify(s)).toEqual(s); expect(meshOf(s).engagedLength_m).toBeGreaterThan(0); }
  });
});

/** Smallest distance from a point to a closed outline that is turned and moved. */
function gap(p: Vec, outline: readonly Vec[], angle: number, centre: Vec): number {
  const c = Math.cos(angle), s = Math.sin(angle), pts = outline.map(([x, y]): Vec => [centre[0] + x * c - y * s, centre[1] + x * s + y * c]);
  return Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length]!, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }));
}
describe('the drawing', () => {
  it('both drawn teeth touch at the contact point of the model, from the first contact to the last', () => {
    for (const s of EVERY) {
      const d = meshOf(s), l = view.layout(s, d), [from, to] = d.validTurnInterval_rad;
      for (const k of [0.001, 0.25, 0.5, 0.75, 0.999]) {
        const q = view.contactOf(s, from + k * (to - from)), p: Vec = [1000 * q.contactPoint_m[0], 1000 * q.contactPoint_m[1]], [a, b] = view.drawAngles(s, d, q);
        expect(gap(p, l.gear1.outlineMm, a, l.gear1.centreMm), `driver ${JSON.stringify(s)} ${k}`).toBeLessThan(0.004 * s.moduleMm);
        expect(gap(p, l.gear2.outlineMm, b, l.gear2.centreMm), `driven ${JSON.stringify(s)} ${k}`).toBeLessThan(0.004 * s.moduleMm);
      }
    }
  });
  it('at the standard distance it agrees with the shared drawing rule', () => {
    const d = meshOf(START), [a, b] = view.drawAngles(START, d, view.contactOf(START, 0.1)), turn = (2 * Math.PI) / START.z2, off = (b - drivenDrawAngleRad(a, START.z1, START.z2, 'external')) / turn;
    expect(Math.abs(off - Math.round(off))).toBeLessThan(1e-9);
  });
  it('the line of push crosses the line of centres at the pitch point in every position', () => { for (const s of EVERY) { const d = meshOf(s), [from, to] = d.validTurnInterval_rad; for (const k of [0, 0.3, 0.7, 1]) expect(view.normalCrossingMm(view.contactOf(s, from + k * (to - from)))).toBeCloseTo(1000 * d.pitchPointX_m, 8); } });
  it('the tooth turned onto the string has its lower side on the curve', () => {
    const l = view.layout(START, meshOf(START)).gear1, v = view.stringView(l.baseMm, view.rollAt(l.baseMm, l.tipMm));
    for (const p of v.curveMm) expect(gap(p, l.outlineMm, view.toothTurn(START), [0, 0])).toBeLessThan(0.02);
  });
  it('the close view keeps the whole contact inside the stage, and the whole view keeps both gears inside', () => {
    for (const s of EVERY) {
      const l = view.layout(s, meshOf(s)), c = view.boxOf(s, l, 'close'), w = view.boxOf(s, l, 'whole');
      for (const [x, y] of [l.line.firstContactMm, l.line.lastContactMm]) { expect(x).toBeGreaterThan(c.x); expect(x).toBeLessThan(c.x + c.width); expect(Math.abs(y)).toBeLessThan(c.height / 2); }
      expect(-l.gear1.tipMm).toBeGreaterThan(w.x); expect(l.gear2.centreMm[0] + l.gear2.tipMm).toBeLessThan(w.x + w.width); expect(Math.max(l.gear1.tipMm, l.gear2.tipMm)).toBeLessThan(w.height / 2);
    }
    expect(view.boxOf(SPREAD, view.layout(SPREAD, meshOf(SPREAD)), 'close')).toEqual(view.boxOf(START, view.layout(START, meshOf(START)), 'close'));
  });
});

describe('sentences', () => {
  it('follow the push', () => {
    const d = meshOf(START);
    expect(view.pushSentence(d, view.contactOf(START, 0), 'nearer the driver')).toBe('The two teeth touch at the pitch point P. Turn the driver and watch the contact point.');
    expect(view.pushSentence(d, view.contactOf(START, 6 * DEG), 'nearer the driver')).toBe('The contact point is now 3.54 mm after the pitch point. The line of push still crosses the line of centres 36.00 mm from the driver’s shaft, so ω2/ω1 is still −0.400. You guessed that it would cross nearer the driver.');
    expect(view.pushSentence(d, view.contactOf(START, -6 * DEG), null)).toContain('3.54 mm before the pitch point');
  });
  it('spread the shafts: each change beside its guess', () => {
    expect(view.spreadAnswers(meshOf(START), meshOf(SPREAD), { ratio: 'falls', angle: 'rises', length: null })).toEqual(['The size of ω2/ω1 stays the same. You guessed: falls.', 'The pressure angle rises. You guessed: rises.', 'The length of contact falls.']);
  });
  it('contact cut at both ends grows with the distance, and the page says so instead of a rule', () => {
    const s = at({ z1: 12, z2: 12, phiDeg: 14.5 }), far = { ...s, extraMm: 1 };
    expect(view.spreadAnswers(meshOf(s), meshOf(far), view.NO_GUESS)[2]).toBe('The length of contact rises.');
    expect(view.cutShort(meshOf(s))).toContain('the driven gear reach past N1, and the tips of the driver reach past N2'); expect(view.cutShort(meshOf(START))).toBe('');
  });
  it('where the length of contact does not fall, the page says why; the reason is in the geometry of the two shaft positions', () => {
    let rises = 0, stays = 0, silent = 0;
    for (const phiDeg of view.PRESSURE_ANGLES) for (const z1 of [12, 13, 14, 17, 25, 45, 60]) for (const z2 of [12, 13, 17, 32, 45, 120]) for (const extraMm of [0, 0.5, 1, 1.5, 2, 4]) {
      const s = at({ z1, z2, phiDeg, extraMm }), a = meshOf({ ...s, extraMm: 0 }), b = meshOf(s), why = view.lengthReason(a, b), rb = (z: number) => 2 * z * Math.cos(phiDeg * DEG), ra = (z: number) => 2 * z + 4;
      // The length again from the two triangles, without the model's own limits.
      const length = (c: number) => { const t = Math.sqrt((c / (rb(z1) + rb(z2))) ** 2 - 1), l1 = Math.sqrt(ra(z1) ** 2 - rb(z1) ** 2), l2 = Math.sqrt(ra(z2) ** 2 - rb(z2) ** 2), all = (rb(z1) + rb(z2)) * t; return { n: Math.min(l1, all) + Math.min(l2, all) - all, past1: l2 > all, past2: l1 > all }; };
      const p = length(2 * (z1 + z2)), q = length(2 * (z1 + z2) + extraMm), change = extraMm === 0 ? 0 : q.n - p.n;
      expect(1000 * b.engagedLength_m).toBeCloseTo(q.n, 8);
      if (extraMm === 0 || change < -1e-7) { expect(why).toBe(''); silent++; }
      else if (change > 1e-7) { expect(p.past1 && p.past2).toBe(true); expect(why).toContain('past both N1 and N2 at the standard distance'); rises++; }
      else { expect(q.past1 !== q.past2).toBe(true); expect(why).toContain('past one end of the line of action'); stays++; }
      if (!p.past1 && !p.past2 && extraMm > 0) expect(change).toBeLessThan(0); // the rule of the lesson, with its condition
    }
    expect(Math.min(rises, stays, silent)).toBeGreaterThan(20);
    // 12 and 12 teeth, 2 mm apart: the tips no longer reach N1 or N2, so the other note is gone and only this one explains the rise.
    const few = at({ z1: 12, z2: 12, phiDeg: 14.5 }), far = { ...few, extraMm: 2 };
    expect(view.cutShort(meshOf(far))).toBe(''); expect(view.lengthReason(meshOf(few), meshOf(far))).not.toBe('');
  });
  it('hand-over: long enough, exactly at the limit and too short', () => {
    expect(view.handOver(START)).toContain('longer than one base pitch');
    const limit = ref.cases.find((c) => c.id === 'G02-L1')!.inputs as unknown as { centreDistance_m: number };
    expect(view.handOver(at({ extraMm: limit.centreDistance_m * 1000 - 126 }))).toBe('One pair lets go at the instant the next arrives.');
    expect(view.handOver(at({ extraMm: 3 }))).toContain('no longer hand over');
  });
  it('the string at its start, on the way and at the tip', () => { expect(view.stringSentence(view.stringView(40, 0), 50)).toContain('fully wound'); expect(view.stringSentence(view.stringView(40, 0.3), 50)).not.toContain('tip circle'); expect(view.stringSentence(view.stringView(40, view.rollAt(40, 50)), 50)).toContain('reached the tip circle'); });
});

describe('build a flank', () => {
  const lay = (sizes: readonly (number | string)[], way: build.WayId = 'back') => sizes.reduce((h, x) => { const r = build.drawString(h, way, String(x)); if ('error' in r) throw new Error(r.error); return r.history; }, build.begin());
  const arcs = content.build.map((r) => r.string);
  it('six right strings land on the independent points', () => {
    const c = lay(arcs.map((x) => x.toFixed(2))).present;
    content.build.forEach((r, i) => { const p = build.drawnPoint(c, i)!; expect(Math.hypot(p[0] - r.x, p[1] - r.y)).toBeLessThan(0.006); const q = build.truePoint(r.deg); expect(Math.hypot(q[0] - r.x, q[1] - r.y)).toBeLessThan(1e-9); });
    expect(build.check(c)).toEqual({ right: true, text: 'Right. All six points are on the involute.' });
    expect(build.comparison(c)[3]).toEqual(['60°', '41.89 mm', '57.92 mm', '57.92 mm']);
    expect(build.drawString(lay(arcs), 'back', '5')).toEqual({ error: 'All six strings are drawn.' });
  });
  it('a wrong string is drawn as asked and explained', () => {
    const said = (sizes: (number | string)[], way: build.WayId = 'back') => { const v = build.check(lay(sizes, way).present); expect(v.right).toBe(false); return v.text; };
    expect(said([10.47], 'out')).toContain('at right angles to the radius'); expect(said([10.47], 'on')).toContain('points back towards S');
    expect(said([15])).toContain('used in degrees'); expect(said([arcs[0]!, arcs[1]!, 80 * Math.sin(22.5 * DEG), 80 * Math.sin(30 * DEG)])).toMatch(/at 45°.*straight line from S to T/); expect(said([20])).toContain('as long as the arc');
    const p = build.drawnPoint(lay([30], 'out').present, 0)!; expect(Math.hypot(...p)).toBeCloseTo(70, 9);
  });
  it('refuses the value of every named slip at every radius, and names it', () => {
    content.build.forEach((r, i) => {
      const before = arcs.slice(0, i).map((x) => x.toFixed(2)), verdict = (x: string, way: build.WayId = 'back') => { const h = before.length ? lay(before) : build.begin(), d = build.drawString(h, way, x); return 'error' in d ? d.error : build.check(d.history.present).text; };
      expect(verdict((80 * Math.sin((r.deg * DEG) / 2)).toFixed(2)), `chord at ${r.deg}`).toContain('straight line from S to T');
      expect(verdict(String(40 * r.deg)), `degrees at ${r.deg}`).toContain('used in degrees'); expect(verdict(String(r.deg)), `angle at ${r.deg}`).toContain('used in degrees');
      expect(verdict(r.string.toFixed(2), 'out')).toContain('at right angles to the radius'); expect(verdict(r.string.toFixed(2), 'on')).toContain('points back towards S');
      for (const x of [r.string.toFixed(1), r.string.toFixed(2), ((40 * r.deg * 3.14) / 180).toFixed(1), ((40 * r.deg * 22) / 7 / 180).toFixed(2)]) expect(verdict(x), `right at ${r.deg}: ${x}`).toMatch(/^Right/);
      expect(verdict((r.string + 0.6).toFixed(2))).toContain('one decimal place');
    });
  });
  it('asks for a direction and a length, and can undo and redo', () => {
    expect(build.drawString(build.begin(), null, '10')).toEqual({ error: 'Choose a direction for the string.' });
    for (const x of ['', 'ten', '0', '-4', '101']) expect(build.drawString(build.begin(), 'back', x)).toEqual({ error: 'Type the length in millimetres: more than 0, and at most 100.' });
    const h = lay([10.47, 5]), back = undo(h); expect(back.present.items).toHaveLength(1); expect(build.check(back.present)).toEqual({ right: true, text: 'Right so far: 1 of 6 points.' }); expect(redo(back).present.items).toHaveLength(2);
    expect(build.describe(build.begin().present)).toBe('No string is drawn yet.'); expect(build.describe(back.present)).toContain('at 15° ending at x 41.3');
  });
});
