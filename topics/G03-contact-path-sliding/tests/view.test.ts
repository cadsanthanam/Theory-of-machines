// G03 view: printed numbers against the chapter fixtures; the drawing against geometry; typed values; the sentences of the Experiment.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../src/shared/kinematics/arrows';
import ref from './reference.json';
import { solveContact } from '../model';
import type { ContactData, FullContact } from '../model';
import * as view from '../view';
import type { Settings } from '../view';

const { START, contactOf, inputOf, instantOf, layout } = view, DEG = Math.PI / 180;
const fixture = (id: string) => ref.cases.find((c) => c.id === id)!, out = (id: string) => fixture(id).expected.outputs as unknown as Record<string, number>;
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch }), values = (rows: view.Rows) => rows.map((r) => r[1]);
const full = (s: Settings): FullContact => { const d = view.fullOf(contactOf(s)); if (!d) throw new Error('interference'); return d; };
const SHORT = at({ addendum: 0.5 }), LIMIT = at({ addendum: (fixture('G03-L1').inputs as { addendumCoefficient1: number }).addendumCoefficient1 }), CUT = at({ z1: 12, z2: 30 }), BOTH = at({ z1: 12, z2: 12 });
const EVERY: Settings[] = [START, at({ rpm: -750 }), at({ rpm: 0 }), SHORT, LIMIT, CUT, BOTH, at({ z1: 60, z2: 12, rpm: -300 }), at({ z1: 40, z2: 80, phiDeg: 14.5, moduleMm: 2 }), at({ z1: 60, z2: 120, phiDeg: 25, moduleMm: 10, addendum: 1.2 }), at({ z1: 45, z2: 18, moduleMm: 1 })];
const mm = (x: number) => (1000 * x).toFixed(2) + ' mm', deg = (x: number) => (x / DEG).toFixed(2) + '°', ms = (x: number) => x.toFixed(3) + ' m/s';

describe('printed figures equal the chapter fixtures, rounded', () => {
  it('the path, the arc and the turns (F1)', () => { const o = out('G03-F1'); expect(values(view.pathRows(contactOf(START)))).toEqual([mm(o.pathOfApproach_m!), mm(o.pathOfRecess_m!), mm(o.pathOfContact_m!), mm(o.arcOfContact_m!), deg(o.angleOfAction1_rad!), deg(o.angleOfAction2_rad!)]); });
  it('the contact ratio and the share of the time (F1, F5, L1, L2)', () => {
    const o = out('G03-F1'), pct = (x: number) => (100 * x).toFixed(1) + ' %', share = o.shareOfCycleAtMaximum!;
    expect(values(view.countRows(contactOf(START)))).toEqual([mm(o.pathOfContact_m!), mm(o.basePitch_m!), o.contactRatio!.toFixed(3)]);
    expect(view.countSentence(contactOf(START))).toBe(`2 pairs touch for ${pct(share)} of the time, and 1 pair for the other ${pct(1 - share)}.`);
    const five = out('G03-F5'), s5 = at({ moduleMm: 2, z1: 40, z2: 80, phiDeg: 14.5, rpm: 900 }); expect(view.countSentence(contactOf(s5))).toBe(`3 pairs touch for ${pct(five.shareOfCycleAtMaximum!)} of the time, and 2 pairs for the other ${pct(1 - five.shareOfCycleAtMaximum!)}.`);
    expect(view.countSentence(contactOf(LIMIT))).toBe('One pair leaves at the instant the next arrives. There is no overlap.');
    expect(view.countSentence(contactOf(SHORT))).toBe(`1 pair touches for ${pct(out('G03-L2').contactRatio!)} of the time, and no pair for the other ${pct(1 - out('G03-L2').contactRatio!)}. This pair cannot drive steadily.`);
  });
  it('the sliding speeds, for both directions and at rest (F1, F6, F7, Q1)', () => {
    const o = out('G03-F1'), q = out('G03-Q1'), turn = (fixture('G03-Q1').inputs as unknown as { query: { turnFromPitchPoint_rad: number } }).query.turnFromPitchPoint_rad;
    const rows = (s: Settings) => values(view.slideRows(s, contactOf(s), instantOf(inputOf(s), turn))), speeds = [ms(q.slidingSpeed_m_s!), ms(o.slidingSpeedAtFirstContact_m_s!), '0.000 m/s', ms(o.slidingSpeedAtLastContact_m_s!)];
    expect(rows(START)).toEqual(['78.54 rad/s', '−31.42 rad/s', ...speeds]); expect(rows(at({ rpm: -750 }))).toEqual(['−78.54 rad/s', '31.42 rad/s', ...speeds]); expect(rows(at({ rpm: 0 }))).toEqual(['0.00 rad/s', '0.00 rad/s', ...Array<string>(4).fill('0.000 m/s')]);
  });
  it('with interference nothing that needs the missing part shows a number', () => {
    expect(values(view.pathRows(contactOf(CUT)))).toEqual(['Not defined', mm(out('G03-L3').pathOfRecess_m!), ...Array<string>(4).fill('Not defined')]); expect(values(view.countRows(contactOf(BOTH)))).toEqual(['Not defined', mm(out('G03-L5').basePitch_m!), 'Not defined']);
    expect(view.countSentence(contactOf(CUT))).not.toMatch(/\d/); expect(view.nowSentence(contactOf(CUT), instantOf(inputOf(CUT), 0))).toBe('');
    expect(view.interferenceNote(CUT)).toContain('Not defined: the driven gear’s tooth tip reaches past the end of the line of action.'); expect(view.interferenceNote(at({ z1: 60, z2: 12 }))).toContain('Not defined: the driver’s tooth tip'); expect(view.interferenceNote(START)).toBe('');
  });
  it('a contact ratio next to 1 is never printed as 1.000 unless it is the limit', () => { expect(view.ratioText(full(LIMIT))).toBe('1.000'); expect(view.ratioText(full(at({ addendum: 0.5737 })))).toMatch(/^1\.000[1-9]/); });
  it('a share of the time never prints as 0.0 % or 100.0 %, and a contact ratio next to 2 never as 2.000', () => {
    const near = (z1: number, z2: number, phiDeg: number, whole: number) => { let lo = 0.5, hi = 1.2; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (full(at({ z1, z2, phiDeg, addendum: mid })).contactRatio < whole) lo = mid; else hi = mid; } return lo; };
    const two = near(60, 120, 14.5, 2), one = near(18, 45, 20, 1);
    for (const s of [at({ z1: 60, z2: 120, phiDeg: 14.5, addendum: two + 1e-5 }), at({ z1: 60, z2: 120, phiDeg: 14.5, addendum: two - 1e-5 }), at({ addendum: one + 1e-5 }), at({ addendum: one - 1e-5 })]) { expect(view.countSentence(contactOf(s))).not.toMatch(/ (0|100)\.0+ %/); expect(view.ratioText(full(s))).not.toMatch(/^[12]\.0+$/); }
  });
  it('with interference the drawing is not called a path of contact, and the plot says where it is cut', () => {
    expect(view.stageNote(contactOf(START), true)).toMatch(/The thick line is the path of contact\. It ends where/); expect(view.plotNote(contactOf(START))).not.toContain('cut');
    expect(view.stageNote(contactOf(CUT), true)).toContain('cut at N1, so it is not a full path'); expect(view.stageNote(contactOf(BOTH), true)).toContain('cut at N1 and N2'); expect(view.plotNote(contactOf(at({ z1: 60, z2: 12 })))).toContain('cut at N2');
  });
  it('the text alternative names the pitch point', () => { const w = (t: number) => view.whereText(instantOf(inputOf(START), t)); expect(w(0)).toBe('touches at the pitch point P'); expect(w(-6 * DEG)).toBe('touches 3.54 mm before the pitch point P, on the line of action'); });
  it('no minus sign on zero', () => { expect(view.fig(-0.004, 2)).toBe('0.00'); expect(view.fig(-0.4, 1)).toBe('−0.4'); });
});

describe('typed values', () => {
  const read = (texts: Partial<view.Texts>) => view.read({ ...view.textsOf(START), ...texts }, START);
  it('accepts the start pair, a typed addendum that is not on the slider and a clockwise driver', () => { expect(read({}).settings).toEqual(START); expect(read({ addendum: '0.5736', rpm: '−750' }).settings).toMatchObject({ addendum: 0.5736, rpm: -750 }); });
  it.each([[{ z1: '20.5' }, { z1: 'A gear has a whole number of teeth.' }], [{ z1: '' }, { z1: 'Enter the number of teeth.' }], [{ z1: '11' }, { z1: 'Use from 12 to 60 teeth.' }], [{ z2: '121' }, { z2: 'Use from 12 to 120 teeth.' }], [{ addendum: 'x' }, { addendum: 'Enter the addendum as a number.' }], [{ addendum: '0' }, { addendum: 'Use from 0.5 to 1.2 modules.' }], [{ addendum: '1.3' }, { addendum: 'Use from 0.5 to 1.2 modules.' }], [{ rpm: '' }, { rpm: 'Enter the speed as a number.' }], [{ rpm: '2000' }, { rpm: 'Use from −1500 to 1500 rev/min.' }]])('%o', (texts, errors) => { expect(read(texts)).toEqual({ settings: null, errors }); });
  it('angles: a printed limit is the limit itself, and outside is refused', () => {
    const [from, to] = contactOf(START).validTurnInterval_rad; expect(view.readAngle('−17.36', from, to)).toEqual({ rad: from }); expect(view.readAngle('15.3', from, to)).toEqual({ rad: to }); expect(view.readAngle('6', from, to)).toEqual({ rad: 6 * DEG });
    expect(view.readAngle('15.4', from, to)).toEqual({ error: 'These two teeth touch only from −17.36° to 15.30°.' }); expect(view.readAngle('x', from, to)).toEqual({ error: 'Enter the angle as a number.' });
  });
  it('slider steps are quarter degrees inside the interval and include 0', () => { for (const s of EVERY) { const [from, to] = contactOf(s).validTurnInterval_rad, r = view.sliderDegrees(from, to); expect(r.min * DEG).toBeGreaterThanOrEqual(from - 1e-9); expect(r.max * DEG).toBeLessThanOrEqual(to + 1e-9); expect(Number.isInteger(r.min * 4)).toBe(true); expect(r.min).toBeLessThanOrEqual(0); expect(r.max).toBeGreaterThanOrEqual(0); } });
  it('every setting that the controls allow gives a picture, a strip or a note, and a curve', () => {
    let cut = 0;
    for (const phiDeg of view.PRESSURE_ANGLES) for (const z1 of [12, 17, 35, 60]) for (const z2 of [12, 30, 120]) for (const addendum of [0.5, 0.8, 1, 1.2]) for (const rpm of [-1500, 0, 1500]) { const s = at({ phiDeg, z1, z2, addendum, rpm }), d = contactOf(s), f = view.fullOf(d); expect(view.read(view.textsOf(s), s).settings).toEqual(s); expect(layout(inputOf(s), d).gear1.outlineMm.length).toBeGreaterThan(50); expect(view.slideCurve(inputOf(s)).points).toHaveLength(3); if (f) expect(view.stripOf(f).parts.length).toBeGreaterThan(0); else { cut++; expect(view.interferenceNote(s)).not.toBe(''); } }
    expect(cut).toBeGreaterThan(20);
  });
});

/** Smallest distance from a point to a closed outline that is turned and moved. */
function gap(p: Vec, outline: readonly Vec[], angle: number, centre: Vec): number {
  const c = Math.cos(angle), s = Math.sin(angle), pts = outline.map(([x, y]): Vec => [centre[0] + x * c - y * s, centre[1] + x * s + y * c]);
  return Math.min(...pts.map((a, i) => { const b = pts[(i + 1) % pts.length]!, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }));
}
describe('the drawing', () => {
  it('both drawn gears touch at every contact point, for both directions of the driver', () => {
    for (const s of EVERY) {
      const i = inputOf(s), d = contactOf(s), l = layout(i, d), [from, to] = d.validTurnInterval_rad;
      for (const k of [0.001, 0.3, 0.5, 0.8, 0.999]) { const q = instantOf(i, from + k * (to - from)), [a, b] = view.drawAngles(s.z1, s.z2, d.drivingSense, q); for (const p of view.pointsMm(q)) { expect(gap(p, l.gear1.outlineMm, a, l.gear1.centreMm), `driver ${JSON.stringify(s)} ${k}`).toBeLessThan(0.006 * s.moduleMm); expect(gap(p, l.gear2.outlineMm, b, l.gear2.centreMm), `driven ${JSON.stringify(s)} ${k}`).toBeLessThan(0.006 * s.moduleMm); } }
    }
  });
  it('the thick line ends on the tip circles, or at N1 and N2 when a tip reaches past them', () => {
    const ends = (s: Settings) => { const l = layout(inputOf(s), contactOf(s)); return { l, first: Math.hypot(l.line.firstContactMm[0] - l.gear2.centreMm[0], l.line.firstContactMm[1]), last: Math.hypot(...l.line.lastContactMm) }; };
    for (const s of [START, at({ rpm: -750 }), SHORT]) { const e = ends(s); expect(e.first).toBeCloseTo(e.l.gear2.tipMm, 8); expect(e.last).toBeCloseTo(e.l.gear1.tipMm, 8); }
    const e = ends(CUT); expect(e.l.line.firstContactMm).toEqual(e.l.line.n1Mm); expect(Math.hypot(...e.l.line.n1Mm)).toBeCloseTo(e.l.gear1.baseMm, 8); expect(e.last).toBeCloseTo(e.l.gear1.tipMm, 8);
    expect(ends(START).l.line.firstContactMm[1]).toBeLessThan(0); expect(ends(at({ rpm: -750 })).l.line.firstContactMm[1]).toBeGreaterThan(0);
  });
  it('the close view holds the whole contact and the whole view holds both gears', () => {
    for (const s of EVERY) { const l = layout(inputOf(s), contactOf(s)), c = view.boxOf(l, 'close'), w = view.boxOf(l, 'whole'); for (const [x, y] of [l.line.firstContactMm, l.line.lastContactMm]) { expect(x).toBeGreaterThan(c.x); expect(x).toBeLessThan(c.x + c.width); expect(Math.abs(y)).toBeLessThan(c.height / 2); } expect(-l.gear1.tipMm).toBeGreaterThan(w.x); expect(l.gear2.centreMm[0] + l.gear2.tipMm).toBeLessThan(w.x + w.width); expect(Math.max(l.gear1.tipMm, l.gear2.tipMm)).toBeLessThan(w.height / 2); }
  });
  it('the strip covers the contact without gaps; below 1 it adds the time with no pair up to the arrival of the next', () => {
    for (const s of EVERY) { const d: ContactData = contactOf(s), f = view.fullOf(d); if (!f) continue; const t = view.stripOf(f); expect(t.parts[0]!.from).toBe(t.from); expect(t.parts.at(-1)!.to).toBeCloseTo(t.to, 12); t.parts.forEach((p, k) => { if (k) expect(p.from).toBe(t.parts[k - 1]!.to); }); }
    expect(view.stripOf(full(START)).parts.map((p) => p.pairs)).toEqual([2, 1, 2]);
    const low = view.stripOf(full(SHORT)); expect(low.parts.map((p) => p.pairs)).toEqual([1, 0]); expect(low.to - low.from).toBeCloseTo(360 / 18, 9); expect((low.parts[1]!.to - low.parts[1]!.from) / 20).toBeCloseTo(1 - out('G03-L2').contactRatio!, 9);
    expect(view.stripText(low)).toContain('no pair');
  });
  it('the curve is zero at P and has the fixture’s speeds at both ends; between them the model is on the straight line', () => {
    const c = view.slideCurve(inputOf(START)), o = out('G03-F1'); expect(c.points.map((p) => p[1])).toEqual([expect.closeTo(o.slidingSpeedAtFirstContact_m_s!, 12), 0, expect.closeTo(o.slidingSpeedAtLastContact_m_s!, 12)]); expect(c.top).toBeCloseTo(o.slidingSpeedAtFirstContact_m_s!, 12);
    const q = instantOf(inputOf(START), 0.1); expect(q.slidingSpeed_m_s).toBeCloseTo((c.points[2]![1] * 1000 * q.positionAlongLine_m) / c.endMm, 10);
  });
});

describe('sentences', () => {
  const path = (s: Settings, turn: number, guess: view.FirstTouch | null = null) => { const d = contactOf(s), t = view.clampTurn(turn, d); return view.pathSentence(d, instantOf(inputOf(s), t), t, guess); };
  it('follow one pair', () => {
    expect(path(START, -9, 'the tip of the driver’s tooth')).toBe('First contact. The tip of the driven tooth touches the side of the driver’s tooth. You guessed: the tip of the driver’s tooth.');
    expect(path(START, -6 * DEG)).toBe('Approach: the contact point is 3.54 mm before the pitch point and moves towards it.'); expect(path(START, 0)).toContain('Approach ends here'); expect(path(START, 6 * DEG)).toContain('Recess: the contact point is 3.54 mm after'); expect(path(START, 9)).toContain('Last contact.');
    expect(path(CUT, -9, 'the tip of the driven tooth')).toBe('This is N1. The page starts the contact here, because beyond N1 the driver’s tooth has no involute.'); expect(path(at({ z1: 60, z2: 12 }), 9)).toContain('This is N2.');
  });
  it('what a change did, with the guess only for shorter teeth', () => {
    const says = (a: Settings, b: Settings, g: view.Change | null = null) => view.changeSentence(a, b, g), ratio = out('G03-F1').contactRatio!.toFixed(3);
    expect(says(START, SHORT, 'rises')).toBe(`The contact ratio falls from ${ratio} to ${out('G03-L2').contactRatio!.toFixed(3)}. You guessed: it rises.`); expect(says(SHORT, START, 'rises')).not.toContain('guessed'); expect(says(START, at({ phiDeg: 25, addendum: 0.8 }), 'falls')).not.toContain('guessed');
    expect(says(START, at({ moduleMm: 8 }))).toBe(`The contact ratio stays the same: ${ratio}.`); expect(says(START, at({ rpm: 100 }))).toBe(''); expect(says(START, START)).toBe('');
    expect(says(START, CUT)).toBe(`The contact ratio was ${ratio}. For the new pair it is not defined.`); expect(says(CUT, BOTH)).toBe('The contact ratio is still not defined.'); expect(says(CUT, START)).toBe(`The contact ratio is defined again: ${ratio}.`);
  });
  it('sliding', () => {
    const says = (s: Settings, turn: number, g: view.NoSlide | null = null) => view.slideSentence(s, instantOf(inputOf(s), turn), g);
    expect(says(START, 0, 'nowhere')).toBe('At the pitch point the teeth do not slide. For this one instant they roll on each other. You guessed: nowhere.'); expect(says(START, 6 * DEG, 'nowhere')).toMatch(/^The teeth slide on each other at 0\.390 m\/s\. The contact point is 3\.54 mm after the pitch point\.$/); expect(says(at({ rpm: 0 }), 0)).toBe('The gears are at rest, so nothing slides.');
  });
  it('the sentence about pairs now', () => { const now = (s: Settings, t: number) => view.nowSentence(contactOf(s), instantOf(inputOf(s), t)); expect(now(START, 0)).toBe('Now: 1 pair in contact.'); expect(now(START, contactOf(START).validTurnInterval_rad[0])).toBe('Now: 2 pairs in contact.'); });
  it('a refused input never reaches the drawing', () => { expect(solveContact(inputOf(at({ z1: 20.5 }))).status).toBe('invalid-input'); expect(() => contactOf(at({ z1: 20.5 }))).toThrow('whole number'); });
});
