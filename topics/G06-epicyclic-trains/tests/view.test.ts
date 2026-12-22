// G06 view: what the Experiment prints and draws. Printed numbers are compared with the chapter fixtures; the rest checks the rules of the view.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import content from './content-reference.json';
import type { SimpleTrainInput, TorqueInput, TwoSunTrainInput } from '../model';
import { Rig } from '../Rig';
import * as view from '../view';
import type { Cond, Train } from '../view';

const { START, DOUBLE, dataOf, solveTrain, solveDouble } = view;
const cases = ref.cases as unknown as { id: string; inputs: Record<string, unknown>; expected: { status: string; diagnostics: string[]; outputs: Record<string, number> } }[];
const RPM = Math.PI / 30, rpm = (w: number) => w / RPM, at = <M extends string>(member: M, n: number): Cond<M> => ({ kind: 'speed', member, rpm: n });
const minus = (x: number, d: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
const condsOf = (cs: readonly { kind: string; member: string; omega_rad_s?: number; with?: string }[]) => cs.map((c) => (c.kind === 'speed' ? { kind: 'speed', member: c.member, rpm: rpm(c.omega_rad_s!) } : c)) as Cond[];
const held = (h: 'sun' | 'ring' | 'arm', d: 'sun' | 'ring' | 'arm', n: number, t: Train = START) => dataOf(solveTrain(t, [at(h, 0), at(d, n)]));

describe('printed figures equal the chapter fixtures, rounded', () => {
  const trains = cases.filter((c) => c.expected.status === 'valid' && 'constraints' in c.inputs && !('torque' in c.inputs));
  it('there are enough fixtures to compare', () => expect(trains.length).toBeGreaterThanOrEqual(12));
  it.each(trains.map((c) => [c.id, c] as const))('%s', (_, c) => {
    const o = c.expected.outputs, simple = c.inputs.layout === 'sun-planet-ring';
    if (simple) {
      const i = c.inputs as unknown as SimpleTrainInput, t: Train = { sun: i.zSun, planet: i.zPlanet, ring: i.zRing, moduleMm: i.module_m * 1000, planets: i.planetCount ?? 3 }, d = dataOf(solveTrain(t, condsOf(i.constraints)));
      const three = view.tableRows(d.rowOne, { x: rpm(d.tableX_rad_s), y: rpm(d.tableY_rad_s) })[2]!.slice(1);
      const want = [o.omegaArm_rad_s, o.omegaSun_rad_s, o.omegaPlanet_rad_s, o.omegaRing_rad_s]; // the starter fixture F0 gives the arm only
      want.forEach((w, k) => { if (w !== undefined) expect(three[k]!.replace('+', '')).toBe(minus(rpm(w), 1)); }); expect(want[0]).toBeDefined(); if (c.id !== 'G06-F0') expect(want).not.toContain(undefined);
    } else {
      const i = c.inputs as unknown as TwoSunTrainInput, d = dataOf(solveDouble({ a: i.zA, b: i.zB, c: i.zC, d: i.zD, moduleMm: i.module_m * 1000 }, condsOf(i.constraints) as Cond<'A' | 'D' | 'arm'>[]));
      const three = view.tableRows(d.rowOne, { x: rpm(d.tableX_rad_s), y: rpm(d.tableY_rad_s) })[2]!.slice(1);
      expect(three.map((s) => s.replace('+', ''))).toEqual([o.omegaArm_rad_s, o.omegaA_rad_s, o.omegaPlanets_rad_s, o.omegaD_rad_s].map((w) => minus(rpm(w!), 1)));
    }
  });
  it.each(cases.filter((c) => c.expected.status === 'valid' && 'torque' in c.inputs).map((c) => [c.id, c] as const))('torques of %s', (_, c) => {
    const i = c.inputs as unknown as TorqueInput, o = c.expected.outputs, t: Train = { sun: i.zSun, planet: i.zPlanet, ring: i.zRing, moduleMm: i.module_m * 1000, planets: 3 }, cs = condsOf(i.constraints) as Extract<Cond, { kind: 'speed' }>[], h = cs.find((x) => x.rpm === 0)!, d = cs.find((x) => x.rpm !== 0)!;
    const rows = view.torqueRows(dataOf(view.torquesOf(t, h.member as 'sun', d.member as 'sun', d.rpm, i.torque.torque_N_m)));
    expect(rows.map((r) => r[1]!.replace('+', ''))).toEqual([o.torqueSun_N_m, o.torqueRing_N_m, o.torqueArm_N_m].map((x) => minus(x!, 2)));
  });
  it('signs: a plus for anticlockwise, a true minus, and no signed zero', () => { expect([1, -2, 0, -1e-12, 1e-12].map((x) => view.signed(x))).toEqual(['+1.0', '−2.0', '0.0', '0.0', '0.0']); expect([1, -1, 0].map(view.way)).toEqual(['anticlockwise', 'clockwise', 'at rest']); });
});

describe('small values', () => {
  it('a slow member that turns, or a small torque, is never printed as zero', () => {
    expect([-0.01, 0.0286, 0.5, 0.96, 0.999, 1.04].map((x) => view.signed(x))).toEqual(['−0.010', '+0.029', '+0.50', '+0.96', '+1.00', '+1.0']);
    const slow = held('ring', 'sun', 0.1); // arm 0.1 x 24 / 84
    expect(view.holdSentence(slow, 'ring', 'sun', null)).toContain('at 0.029 rev/min'); expect(view.recordRow(slow, 'ring', 'sun')[2]).toBe('Arm +0.029');
    const t = dataOf(view.torquesOf(START, 'sun', 'ring', 350, 0.01)); // sun 0.01 x 24 / 60
    expect(view.torqueSentence(t, 'ring', null)).toContain('held with 0.0040 N m'); expect(view.torqueRows(t)[0]![1]).toBe('+0.0040');
    expect(view.turnsText(0.001)).toBe('0.00'); // the turn counter keeps two decimals, so that it does not jump while it runs
  });
});

describe('typed values', () => {
  const d = view.draftOf(START);
  it('accepts the start train, with a ring that follows', () => { expect(view.readTrain(d)).toEqual({ train: START, errors: {}, message: '' }); expect(view.readTrain({ ...d, sun: '30', planet: '21' }).train!.ring).toBe(72); });
  it.each([['20.5', 'A gear has a whole number of teeth.'], ['', 'Enter the number of teeth.'], ['abc', 'Enter the number of teeth.'], ['11', 'Use from 12 to 60 teeth.'], ['61', 'Use from 12 to 60 teeth.']])('sun "%s"', (sun, says) => expect(view.readTrain({ ...d, sun })).toEqual({ train: null, errors: { sun: says }, message: '' }));
  it('a ring that does not fit gives no train and says which ring is needed', () => expect(view.readTrain({ ...d, ring: '62' })).toMatchObject({ train: null, errors: {}, message: 'These three cannot share one centre: the ring needs 60 teeth.' }));
  it('two suns: D follows, and a D that is too small is refused', () => { expect(view.readDouble(view.doubleDraftOf(DOUBLE)).train).toEqual(DOUBLE); expect(view.readDouble({ a: '12', b: '12', c: '20' })).toMatchObject({ train: null, message: 'Sun D would need 4 teeth. That is too few. Use a smaller planet C.' }); expect(view.readDouble({ a: 'x', b: '12', c: '20' }).errors).toEqual({ a: 'Enter the number of teeth.' }); });
  it('speed and torque', () => { expect(view.readNumber('−70', view.SPEED, 'speed')).toEqual({ value: -70 }); expect(view.readNumber('2001', view.SPEED, 'speed').error).toBe('Use from −2000 to 2000 rev/min.'); expect(view.readNumber('x', view.TORQUE, 'torque').error).toBe('Enter the torque as a number.'); expect(view.readNumber('201', view.TORQUE, 'torque').error).toBe('Use from −200 to 200 N m.'); });
});

describe('the drawing', () => {
  const hyp = (p: readonly [number, number]) => Math.hypot(p[0], p[1]), TRAINS: Train[] = [START, { ...START, planets: 4 }, { ...START, planets: 5 }, { sun: 30, planet: 21, ring: 72, moduleMm: 3, planets: 3 }, { sun: 20, planet: 13, ring: 46, moduleMm: 2, planets: 6 }];
  it.each(TRAINS.map((t) => [`${t.sun}/${t.planet}/${t.ring} with ${t.planets}`, t] as const))('%s: pitch circles touch, and teeth meet spaces at every mesh, also while turning', (_, t) => {
    const l = view.layoutOf(t), d = held('ring', 'sun', 350, t);
    expect(l.armMm + l.planets[0]![0]!.pitchMm).toBeCloseTo(l.last.pitchMm, 9); expect(l.armMm - l.planets[0]![0]!.pitchMm).toBeCloseTo(l.first.pitchMm, 9); expect(l.places).toHaveLength(t.planets);
    for (const seconds of [0, 0.0137, 0.4]) {
      const turned = view.advance(view.STILL, view.speedsOf(d), seconds), gears = view.gearsAt(l, turned), sun = gears.find((g) => g.id === 'first')!, ring = gears.find((g) => g.id === 'last')!;
      // Phase of a gear along direction q, in pitches: 0 is the middle of a tooth.
      const phase = (g: typeof sun, z: number, q: number) => { const x = ((q - g.angleRad) * z) / (2 * Math.PI); return x - Math.floor(x); }, apart = (a: number) => Math.abs(a - Math.round(a));
      view.pins(l, turned).forEach((c, k) => {
        const g = gears.find((x) => x.id === 'planet-' + (k + 1))!, q = Math.atan2(c[1], c[0]); expect(hyp(c)).toBeCloseTo(l.armMm, 9); expect(g.centreMm).toEqual(c);
        // A tooth of one gear meets a space of the other. Outside mesh: the phases add up to one half. Inside mesh: they differ by one half.
        expect(apart(phase(sun, t.sun, q) + phase(g, t.planet, q + Math.PI) - 0.5), `sun ${k}`).toBeLessThan(1e-6);
        expect(apart(phase(ring, t.ring, q) - phase(g, t.planet, q) - 0.5), `ring ${k}`).toBeLessThan(1e-6);
      });
    }
  });
  it('planets stand at equal steps when they fit, and close to that when they do not', () => {
    const gaps = (n: number) => { const p = view.layoutOf({ ...START, planets: n }).places; return p.map((a, i) => (i ? a - p[i - 1]! : a - Math.PI / 2)); };
    for (const g of gaps(4).slice(1)) expect(g).toBeCloseTo(Math.PI / 2, 9);
    const five = gaps(5).slice(1); expect(Math.max(...five) - Math.min(...five)).toBeGreaterThan(0.05); for (const g of five) expect(Math.abs(g - (2 * Math.PI) / 5)).toBeLessThanOrEqual((2 * Math.PI) / 84);
  });
  const SETS = [[at('ring', 0), at('sun', 350)], [at('sun', 0), at('ring', 255)], [at('sun', 0), at('arm', -100)], [at('arm', 0), at('sun', 350)], [at('arm', 0), at('ring', -90)], [at('sun', 350), at('ring', -70)], [at('sun', 120), at('ring', 120)]];
  it('teeth stay in mesh for every fixed member after hundreds of turns made in small steps', () => {
    for (const t of TRAINS) for (const cs of SETS) {
      const l = view.layoutOf(t), w = view.speedsOf(dataOf(solveTrain(t, cs))); let turned = view.STILL; for (let k = 0; k < 2000; k++) turned = view.advance(turned, w, 0.0371);
      const gears = view.gearsAt(l, turned), off = (x: number) => Math.abs(x - Math.floor(x) - 0.5), teeth = (id: string, z: number, q: number) => ((q - gears.find((g) => g.id === id)!.angleRad) * z) / (2 * Math.PI);
      l.places.forEach((p, i) => { const q = p + turned.arm, id = 'planet-' + (i + 1); expect(off(teeth('first', t.sun, q) + teeth(id, t.planet, q + Math.PI))).toBeLessThan(1e-6); expect(off(teeth('last', t.ring, q) - teeth(id, t.planet, q))).toBeLessThan(1e-6); });
    }
  });
  it('the arrows turn the way of the printed signs, in both layouts', () => {
    const seen = (l: view.Layout, w: view.Speeds) => { const s = Math.sign, html = renderToStaticMarkup(createElement(Rig, { at: l, width: l.needMm, u: 0.5, senses: { first: s(w.first), planet: s(w.planet), last: s(w.last), arm: s(w.arm) } })); const by = Object.fromEntries([...html.matchAll(/data-turn="(\w+)"[^>]*><path[^>]*stroke="var\(--(\w+)\)"/g)].map((m) => [m[2]!, m[1]!])); return ['coupler', 'moving', 'marker', 'output'].map((k) => by[k] ?? 'at rest'); };
    const said = (row: readonly string[]) => row.slice(1).map((x) => (x.startsWith('+') ? 'anticlockwise' : x.startsWith('−') ? 'clockwise' : 'at rest'));
    for (const cs of SETS) { const d = dataOf(solveTrain(START, cs)); expect(seen(view.layoutOf(START), view.speedsOf(d))).toEqual(said(view.tableRows(d.rowOne, { x: rpm(d.tableX_rad_s), y: rpm(d.tableY_rad_s) })[2]!)); }
    for (const cs of [[at('A', 0), at('arm', 270)], [at('D', 0), at('arm', -120)], [at('A', 350), at('D', -70)]] as const) { const d = dataOf(solveDouble(DOUBLE, cs)); expect(seen(view.layoutDouble(DOUBLE), view.speedsOf(d))).toEqual(said(view.tableRows(d.rowOne, { x: rpm(d.tableX_rad_s), y: rpm(d.tableY_rad_s) })[2]!)); }
  });
  it('the letter P never covers the turn arrow of the first planet', () => {
    for (const t of [START, { ...START, planets: 2 }, { sun: 60, planet: 12, ring: 84, moduleMm: 2.5, planets: 6 }]) {
      const l = view.layoutOf(t), u = l.needMm / 280, html = renderToStaticMarkup(createElement(Rig, { at: l, width: l.needMm, u, senses: { planet: 1 } })), [, x, y] = html.match(/data-badge="P"[^>]*><rect[^>]*><\/rect><text x="([^"]+)" y="([^"]+)"/)!, pin = view.pins(l, view.STILL)[0]!;
      const radius = Math.max(l.planets[0]![0]!.rootMm * 0.72, 16 * u); expect(Math.hypot(Number(x) - pin[0], -Number(y) + 4.6 * u - pin[1])).toBeGreaterThan(radius + 12 * u);
    }
  });
  it('says so when planets at the nearest places overlap in the picture, although equal steps would clear', () => {
    // Sun 12, planets 12: 48 steps for 5 planets, so the smallest gap is 9 steps of 7.5 degrees: 24 sin(33.75) = 13.33, less than 14. Equal steps give 24 sin(36) = 14.11.
    const tight = { sun: 12, planet: 12, ring: 36, moduleMm: 2.5, planets: 5 }; expect(solveTrain(tight, [at('ring', 0), at('sun', 1)]).diagnostics.map((d) => d.code)).toEqual(['planets-not-equally-spaced']);
    expect(view.placesNote(view.layoutOf(tight))).toContain('Some of them overlap there.'); expect(view.placesNote(view.layoutOf({ ...START, planets: 5 }))).toBe('The picture puts them at the nearest places where the teeth fit.');
  });
  it('everything stays inside the stage, and the smaller of two suns is in front', () => {
    for (const t of TRAINS) { const l = view.layoutOf(t); expect(l.needMm / 2).toBeGreaterThan(l.last.rimMm!); }
    const l = view.layoutDouble(DOUBLE), ids = view.gearsAt(l, view.STILL).map((g) => g.id); expect(ids).toEqual(['last', 'planet-C', 'first', 'planet-B']); expect(l.armMm).toBeCloseTo(70, 9); expect(l.needMm / 2).toBeGreaterThan(l.armMm + l.planets[0]![0]!.tipMm);
    expect(view.gearsAt(view.layoutDouble({ a: 45, b: 25, c: 30, d: 40, moduleMm: 2 }), view.STILL).map((g) => g.id)).toEqual(['first', 'planet-B', 'last', 'planet-C']);
  });
});

describe('sentences', () => {
  it('says what holding one member does, and repeats the guess', () => {
    expect(view.holdSentence(held('ring', 'sun', 350), 'ring', 'sun', 'reversed')).toBe('The arm turns anticlockwise at 100.0 rev/min. Compared with the sun, it turns slower, the same way. You guessed: the opposite way.');
    expect(view.holdSentence(held('arm', 'sun', 350), 'arm', 'sun', null)).toBe('The ring turns clockwise at 140.0 rev/min. Compared with the sun, it turns the opposite way and slower.');
    expect(view.holdSentence(held('ring', 'arm', -100), 'ring', 'arm', null)).toContain('The sun turns clockwise at 350.0 rev/min. Compared with the arm, it turns faster, the same way.');
    expect(view.holdSentence(held('ring', 'sun', 0), 'ring', 'sun', null)).toBe('Nothing turns, because the sun is at rest and the ring is held.');
    expect(view.recordRow(held('sun', 'ring', 140), 'sun', 'ring')).toEqual(['Sun', 'Ring +140.0', 'Arm +100.0', '0.7143']);
  });
  it('the speed line names the point at rest', () => { expect([held('arm', 'sun', 350), held('ring', 'sun', 350), held('sun', 'arm', 100), held('ring', 'sun', 0), dataOf(solveTrain(START, [at('sun', 350), at('ring', -70)]))].map((d) => view.speedLineSentence(d).split(',')[0])).toEqual(['The arm is held', 'The ring is at rest', 'The sun is at rest', 'Every point is at rest.', 'The planet is one rigid body']); });
  it('x and y: right values, a wrong arm speed, a broken lock, and no answer in the reply', () => {
    const row = view.rowOneOf(START), two = [at('sun', 350), at('ring', -70)], w = content.simple.W2;
    expect(view.checkXY(row, two, w.x, w.y).right).toBe(true); const bad = view.checkXY(row, two, 350, 0); expect(bad).toEqual({ right: false, text: 'Not yet. With your x and y, row 3 gives the ring −140.0 rev/min. The condition says −70.0.' });
    const locked = [at('sun', 120), { kind: 'lock', member: 'sun', with: 'arm' } as const]; expect(view.checkXY(row, locked, 0, 120).right).toBe(true); expect(view.checkXY(row, locked, 120, 0).text).toContain('locked together');
    const pair = view.rowOneOf(DOUBLE), d = content.double.W4; expect(view.checkXY(pair, [at('A', 0), at('arm', 270)], d.x, d.y).right).toBe(true); expect(view.checkXY(pair, [at('A', 0), at('arm', 270)], 270, 270).right).toBe(false);
  });
  it('x and y: rounding to one decimal is accepted, a wrong method is not, however small the change it makes', () => {
    const row = view.rowOneOf(START);
    for (const cs of [[at('sun', 0), at('ring', 255)], [at('ring', 0), at('sun', 100)], [at('sun', 733), at('ring', -91)]]) { const d = dataOf(solveTrain(START, cs)), one = (w: number) => Number(rpm(w).toFixed(1)); expect(view.checkXY(row, cs, one(d.tableX_rad_s), one(d.tableY_rad_s)).right).toBe(true); }
    expect(view.checkXY(row, [at('sun', 2000), at('arm', 3)], 2000, 3).right).toBe(false); // x taken as the sun's own speed, not as seen from the arm
    expect(view.checkXY(row, [at('sun', 2000), { kind: 'lock', member: 'sun', with: 'ring' }], 2, 1998).right).toBe(false); // a lock needs x = 0
    expect(view.checkXY(row, [at('sun', 2000), { kind: 'lock', member: 'sun', with: 'ring' }], 0, 2000).right).toBe(true);
  });
  it('row 1 sums and the one-line check', () => { expect(view.rowOneSums(START)).toEqual(['Planet: −24 / 18', 'Ring: −24 / 60']); expect(view.rowOneSums(DOUBLE)[1]).toBe('Sun D: +40 / 30 × 25 / 45'); expect(view.oneLine(START, dataOf(solveTrain(START, [at('sun', 350), at('ring', -70)])))).toBe('24 × (+350.0) + 60 × (−70.0) = 84 × (+50.0)'); });
  it('torques: slower output, faster output, a torque against the motion, and no torque', () => {
    const say = (h: 'sun' | 'ring' | 'arm', d: 'sun' | 'ring' | 'arm', n: number, T: number, g: 'larger' | null = null) => view.torqueSentence(dataOf(view.torquesOf(START, h, d, n, T)), d, g);
    expect(say('ring', 'sun', 350, 30, 'larger')).toBe('The arm delivers 105.00 N m. This is 3.50 times the input torque, because the arm turns 3.50 times slower. The ring must be held with 75.00 N m, anticlockwise. You guessed: larger than the input torque.');
    expect(say('sun', 'arm', 100, 40)).toBe('The ring delivers 28.57 N m. This is only 0.7143 of the input torque, because the ring turns 1.40 times faster. The sun must be held with 11.43 N m, clockwise.');
    expect(say('ring', 'sun', 350, -30)).toContain('This torque acts against the turning of the sun'); expect(say('ring', 'sun', 350, 0)).toBe('Without an input torque, every torque is zero.');
    expect(view.torqueRows(dataOf(view.torquesOf(START, 'ring', 'sun', 350, 30))).map((r) => r[0])).toEqual(['Sun (input)', 'Ring (held)', 'Arm (output)']);
    expect(view.torqueRows(dataOf(view.torquesOf(START, 'ring', 'sun', 350, -30))).map((r) => r[0])).toEqual(['Sun (output)', 'Ring (held)', 'Arm (input)']); // the sun takes power out
  });
});
