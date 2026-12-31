// G01 view: what the Experiment prints and draws. Printed numbers are compared with the chapter fixtures; the rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import { drivenDrawAngleRad } from '../../../src/shared/gears/toothOutline';
import ref from './reference.json';
import content from './content-reference.json';
import * as view from '../view';
import type { Settings } from '../view';

const { START } = view;
const out = (id: string) => ref.cases.find((c) => c.id === id)!.expected.outputs as unknown as Record<string, number>;
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch });
const RING = at({ moduleMm: 3, z1: 24, z2: 84, mesh: 'internal', rpm: 700 }), SMALL_RING = at({ moduleMm: 3, z1: 12, z2: 30, mesh: 'internal', rpm: 700 });
const values = (rows: readonly (readonly [string, string])[]) => rows.map((r) => r[1]);

describe('printed figures equal the chapter fixtures, rounded', () => {
  it.each([['G01-F1', START], ['G01-F2', RING], ['G01-F7', at({ z1: 45, z2: 18, rpm: 300 })], ['G01-L1', SMALL_RING]] as const)('%s', (id, s) => {
    const o = out(id), f = (x: number, d: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
    expect(values(view.speedFigures(view.pairOf(s)))).toEqual([f(o.omega2OverOmega1!, 3), f(o.gearRatio!, 3), f((o.omega2_rad_s! * 30) / Math.PI, 1) + ' rev/min', f(o.centreDistance_m! * 1000, 2) + ' mm', f(o.pitchLineSpeed_m_s!, 2) + ' m/s']);
    expect(values(view.sizeFigures(s, view.pairOf(s)))).toEqual([o.pitchRadius1_m! * 2000, o.pitchRadius2_m! * 2000, o.circularPitch_m! * 1000, o.basePitch_m! * 1000, o.centreDistance_m! * 1000].map((x) => f(x, 2) + ' mm'));
  });
  it('the start pair prints −300.0 rev/min and 126.00 mm', () => { expect(values(view.speedFigures(view.pairOf(START)))).toEqual(['−0.400', '2.500', '−300.0 rev/min', '126.00 mm', '2.83 m/s']); });
  it('a value that rounds to zero has no minus sign', () => { expect(view.fig(-0.004, 2)).toBe('0.00'); expect(view.fig(-0.4, 1)).toBe('−0.4'); });
});

describe('typed values', () => {
  const read = (texts: Partial<view.Texts>, rest: Partial<Settings> = {}) => { const s = at(rest); return view.read({ ...view.textsOf(s), ...texts }, s); };
  it('accepts the start pair, a true minus sign and a speed between the slider steps', () => {
    expect(read({}).settings).toEqual(START);
    expect(read({ rpm: '−725' }).settings!.rpm).toBe(-725);
  });
  it.each([['20.5', 'A gear has a whole number of teeth.'], ['', 'Enter the number of teeth.'], ['abc', 'Enter the number of teeth.'], ['0', 'Use from 12 to 60 teeth.'], ['-18', 'Use from 12 to 60 teeth.'], ['61', 'Use from 12 to 60 teeth.']])('driver teeth "%s"', (text, says) => {
    expect(read({ z1: text })).toEqual({ settings: null, errors: { z1: says }, message: '' });
  });
  it('driven teeth and speed have their own ranges', () => {
    expect(read({ z2: '121' }).errors).toEqual({ z2: 'Use from 12 to 120 teeth.' });
    expect(read({ rpm: '1501' }).errors).toEqual({ rpm: 'Use from −1500 to 1500 rev/min.' });
    expect(read({ rpm: 'fast' }).errors).toEqual({ rpm: 'Enter the speed as a number.' });
  });
  it('a ring that is too small gives no settings and says why; a ring with few teeth is accepted with a note', () => {
    expect(read({ z1: '40', z2: '40' }, { mesh: 'internal' })).toEqual({ settings: null, errors: {}, message: 'The ring must have more teeth than the gear inside it.' });
    const few = read({}, SMALL_RING);
    expect(few.settings).toEqual(SMALL_RING);
    expect(few.message).toContain('at least 34 teeth');
  });
});

describe('the drawing', () => {
  it('gear 2 turns by the speed of the model, and its teeth stay in the spaces of gear 1', () => {
    for (const s of [START, RING, SMALL_RING]) {
      const turned1 = 1.234, turned2 = turned1 * (s.mesh === 'external' ? -1 : 1) * (s.z1 / s.z2);
      expect(turned1 * view.pairOf(s).omega2OverOmega1).toBeCloseTo(turned2, 12);
      const [a, b] = view.drawAngles(s, turned1, turned2);
      expect(b).toBeCloseTo(drivenDrawAngleRad(a, s.z1, s.z2, s.mesh), 12);
    }
  });
  it('places the pitch point at one pitch radius from each shaft', () => {
    for (const s of [START, RING]) { const l = view.layout(s, view.pairOf(s)), x = l.pitchPointMm[0]; expect(x).toBeCloseTo(l.gear1.pitchMm, 12); expect(Math.abs(x - l.gear2.centreMm[0])).toBeCloseTo(l.gear2.pitchMm, 9); }
  });
  it('draws every combination of the controls inside the stage', () => {
    for (const moduleMm of [1, 10]) for (const mesh of ['external', 'internal'] as const) for (const phiDeg of view.PRESSURE_ANGLES) for (const [z1, z2] of [[12, 12], [12, 120], [60, 120], [60, 61], [12, 13]] as const) {
      if (mesh === 'internal' && z2 <= z1) continue;
      const s = at({ moduleMm, mesh, phiDeg, z1, z2 }), l = view.layout(s, view.pairOf(s));
      expect(l.right - l.left).toBeLessThan(l.needMm);
      expect(2 * l.radius).toBeLessThan(l.needMm * view.RATIO);
      expect(l.gear2.outlineMm.flat().every(Number.isFinite)).toBe(true);
    }
  });
  it('keeps the scale while the picture fits, so a bigger module looks bigger, and rescales when it does not', () => {
    const need = (m: number) => { const s = at({ moduleMm: m }); return view.layout(s, view.pairOf(s)).needMm; }, start = view.nextFrame(0, need(4));
    expect(view.nextFrame(start, need(5))).toBe(start);
    expect(view.nextFrame(start, need(3))).toBe(start);
    expect(view.nextFrame(start, need(10))).toBeGreaterThan(need(10));
    expect(view.nextFrame(start, need(1))).toBeLessThan(start);
  });
  it('the scale bar is a round length that fits', () => { for (const w of [60, 418, 543, 2000]) { const b = view.scaleBarMm(w); expect([1, 2, 5]).toContain(b / 10 ** Math.floor(Math.log10(b))); expect(b).toBeLessThanOrEqual(w / 5); expect(b).toBeGreaterThan(w / 13); } });
});

describe('sentences', () => {
  it('name both directions and speeds', () => {
    expect(view.runSentence(START, view.pairOf(START))).toBe('The driver turns anticlockwise at 750.0 rev/min. The driven gear turns clockwise at 300.0 rev/min.');
    expect(view.runSentence(RING, view.pairOf(RING))).toBe('The driver turns anticlockwise at 700.0 rev/min. The driven gear turns anticlockwise at 200.0 rev/min.');
    const back = at({ rpm: -750 }), rest = at({ rpm: 0 });
    expect(view.runSentence(back, view.pairOf(back))).toBe('The driver turns clockwise at 750.0 rev/min. The driven gear turns anticlockwise at 300.0 rev/min.');
    expect(view.runSentence(rest, view.pairOf(rest))).toContain('at rest');
  });
  it('the guess is compared, never marked, and only when both parts are given', () => {
    const d = view.pairOf(START);
    expect(view.guessSentence(d, { faster: 'driven', way: null })).toBe('');
    expect(view.guessSentence(d, { faster: 'driven', way: 'same way' })).toBe('You guessed that the driven gear turns faster and the driven gear turns the same way. The run shows that the driver turns faster and the driven gear turns the opposite way.');
  });
  it('a run at rest is not said to show which gear turns faster', () => { expect(view.guessSentence(view.pairOf(at({ rpm: 0 })), { faster: 'driver', way: 'opposite way' })).toBe(''); });
  it('two changes at once do not get the sentence of only one of them', () => {
    for (const p of [{ z1: 20, z2: 43 }, { moduleMm: 5, z1: 20 }, { mesh: 'internal' as const, z2: 60 }]) expect(view.changeSentence(START, at(p))).toContain('More than one input');
    expect(view.changeSentence(START, at({ z1: 20, rpm: 100 }))).toContain('The driver changed size');
  });
  it('the same number of teeth pass the pitch point on both gears', () => {
    for (const t of [0.1, 1, 7.7]) expect(view.teethPassed(t, 18)).toBe(view.teethPassed((t * 18) / 45, 45));
    expect(view.teethPassed(2 * Math.PI, 18)).toBe(18);
    expect(view.turnsText(-3 * Math.PI)).toBe('1.50 turns');
  });
  it('each change has its own sentence, and a speed change has none', () => {
    const said = [{ moduleMm: 5 }, { phiDeg: 25 }, { mesh: 'internal' as const }, { z1: 20 }, { z2: 50 }].map((p) => view.changeSentence(START, at(p)));
    expect(new Set(said).size).toBe(5);
    expect(said.every(Boolean)).toBe(true);
    expect(view.changeSentence(START, at({ rpm: 100 }))).toBe('');
  });
  it('module 4 mm is 6.35 teeth an inch and 2.5 mm is 10.16 (plan 3.1)', () => { expect(view.diametralPitch(4)).toBeCloseTo(6.35, 10); expect(view.diametralPitch(2.5)).toBeCloseTo(10.16, 10); });
});

describe('design tasks against the independent search', () => {
  it('are the three tasks of the reference, and the last has no answer', () => {
    expect(view.TASKS.map((t) => { const r = view.answerOf(t); return { moduleMm: t.moduleMm, a: t.distanceMm, driver: t.driver, driven: t.driven, answer: r.status === 'valid' ? [r.data.z1, r.data.z2] : null }; }))
      .toEqual(content.tasks.map(({ moduleMm, a, driver, driven, answer }) => ({ moduleMm, a, driver, driven, answer })));
    expect(content.tasks[2]!.answer).toBeNull();
  });
  it('accept only the right pair and say what is wrong with another', () => {
    const [one, , none] = view.TASKS, pick = (z1: number, z2: number) => view.checkChoice(one, at({ moduleMm: 3, z1, z2 }));
    expect(pick(20, 60)).toEqual({ right: true, text: 'Right. 20 and 60 teeth give 120.00 mm, and ω2/ω1 = −20/60 = −0.333.' });
    expect(pick(30, 50).text).toBe('Not yet. The centre distance is right. The driven gear turns 0.600 of a revolution for one of the driver, not 0.333.');
    expect(pick(18, 54).text).toBe('Not yet. The shafts are 108.00 mm apart, not 120 mm. The ratio is right.');
    expect(pick(60, 20).right).toBe(false);
    expect(view.checkNone(one).right).toBe(false);
    expect(view.checkNone(none)).toEqual({ right: true, text: `Right. No pair of whole tooth counts fits 125 mm with this module. Try ${content.nearestToTask3} mm or another module.` });
    expect(view.checkChoice(none, at({ z1: 18, z2: 45 })).right).toBe(false);
  });
});
