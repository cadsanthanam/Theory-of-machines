// C02 view: what the Experiment prints and draws. Printed numbers are compared with draft/fixtures.json, written without the model;
// the rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import ref from '../draft/fixtures.json';
import * as view from '../view';
import type { Settings } from '../view';

const { START } = view;
const at = (patch: Partial<Settings>): Settings => ({ ...START, ...patch });
const uv = at({ riseLaw: 'uniform-velocity' }), ua = at({ riseLaw: 'uniform-acceleration' }), cyc = at({ riseLaw: 'cycloidal' });
/** The expected values of one fixture, in the fixture's SI units. */
const expected = <T,>(id: string): T => ref.fixtures.find((f) => f.id === id)!.expected as unknown as T;
type Values = { s: number; v: number; a: number; j: number };
type Peak = { velocity: number; acceleration: number; duration: number };
const F7 = expected<Record<string, Values>>('C02-F7');
const F12 = expected<Record<string, { peaks: Peak[]; joins: { angle: number; class: string; dv: number; da: number; dj: number }[] }>>('C02-F12');
const F6 = expected<{ turnTime: number; riseTime: number; topDwellTime: number; returnTime: number; bottomDwellTime: number }>('C02-F6');

describe('printed figures equal the fixtures, rounded', () => {
  it('three significant figures, with a true minus sign', () => {
    expect([0.2, 9.8696, 12.566, 789.57, 5755.95, -0.29579, 0, 1e-12].map(view.sig3)).toEqual(['0.200', '9.87', '12.6', '790', '5760', '−0.296', '0', '0']);
    expect([view.fig(-0.001, 2), view.fig(-1.5, 1), view.plain(12.5), view.plain(20)]).toEqual(['0.00', '−1.5', '12.5', '20']);
  });
  it('the observation after one turn, and its times', () => {
    expect(view.readSentence(START)).toBe('The follower rises 20 mm in the first 120°, waits for 60°, comes back in 90° and waits again for 90°.');
    const s = view.sig3;
    expect(view.timesSentence(START)).toBe(`At 200 rev/min the rise takes ${s(F6.riseTime)} s, the wait ${s(F6.topDwellTime)} s, the return ${s(F6.returnTime)} s and the last wait ${s(F6.bottomDwellTime)} s; one turn takes ${s(F6.turnTime)} s.`);
  });
  it('a program without a wait says so by leaving it out', () => {
    expect(view.readSentence(at({ topDeg: 0 }))).toBe('The follower rises 20 mm in the first 120°, comes back in 90° and waits again for 150°.');
    expect(view.readSentence(at({ returnDeg: 180 }))).toBe('The follower rises 20 mm in the first 120°, waits for 60°, comes back in 180°.');
    expect(view.timesSentence(at({ topDeg: 0 }))).not.toContain('the wait ');
  });
  it('the sentence of each law on the rise', () => {
    const rise = (law: string) => F12[law]!.peaks[0]!, s = view.sig3;
    expect(view.lawSentence(uv)).toContain(`${s(rise('uniform-velocity').velocity)} m/s`);
    expect(view.lawSentence(START)).toContain(`${s(rise('simple-harmonic').velocity)} m/s`);
    expect(view.lawSentence(START)).toContain(`${s(F7['0']!.a)} m/s²`);
    expect(view.lawSentence(ua)).toContain(`${s(rise('uniform-acceleration').acceleration)} m/s²`);
    expect(view.lawSentence(cyc)).toContain(`${s(rise('cycloidal').acceleration)} m/s²`);
  });
  it('the sentence where the cursor stops on the start of the rise', () => {
    expect(view.jumpSentence(START)).toBe(`The acceleration goes from 0 to ${view.sig3(F7['0']!.a)} m/s² in no time at all, so the jerk here is not a finite number.`);
    expect(view.jumpSentence(uv)).toBe('The velocity goes from 0 to 0.200 m/s in no time at all, so the acceleration here is not a finite number.');
    expect(view.jumpSentence(ua)).toBe('The acceleration goes from 0 to 8.00 m/s² in no time at all, so the jerk here is not a finite number.');
    expect(view.jumpSentence(cyc)).toBe(`Velocity and acceleration both carry on smoothly, so neither jumps. Only the jerk jumps, by ${view.sig3(F12.cycloidal!.joins[0]!.dj)} m/s³, and it is still a number.`);
  });
  it('the metric tiles, and the words where a value is not finite', () => {
    for (const deg of ['30', '60', '90']) {
      const want = F7[deg]!, d = Number(deg);
      expect(view.tile(START, d, 's')).toMatchObject({ text: `${view.fig(1000 * want.s, 2)} mm` });
      expect(view.tile(START, d, 'v').value).toBeCloseTo(want.v, 9);
      expect(view.tile(START, d, 'a').value).toBeCloseTo(want.a, 9);
      expect(view.tile(START, d, 'j').value).toBeCloseTo(want.j, 6);
    }
    expect(view.tile(START, 0, 'j')).toEqual({ text: 'Not defined here: the acceleration jumps', value: null });
    expect(view.tile(uv, 0, 'a')).toEqual({ text: 'Not defined here: the velocity jumps', value: null });
    expect(view.tile(START, 0, 'a').text).toBe('9.87 m/s²');
  });
});

describe('the cursor and the sentences of its state', () => {
  it('a step or a key stops on a join it would pass, in either direction, and across the start', () => {
    expect(view.stepTo(START, 118, 5)).toBeCloseTo(120, 9);
    expect(view.stepTo(START, 120, 5)).toBeCloseTo(125, 9);
    expect(view.stepTo(START, 123, -5)).toBeCloseTo(120, 9);
    expect(view.stepTo(START, 358, 5)).toBeCloseTo(0, 9);
    expect(view.stepTo(START, 359.5, 1)).toBeCloseTo(0, 9);
    expect(view.stepTo(START, 2, -30)).toBeCloseTo(0, 9);
    expect(view.stepTo(ua, 45, 30)).toBeCloseTo(60, 9);
  });
  it('a drag released within half a degree of a join snaps to it', () => {
    expect(view.snap(START, 120.4)).toBeCloseTo(120, 9);
    expect(view.snap(START, 120.6)).toBeCloseTo(120.6, 9);
    expect(view.snap(START, 359.8)).toBeCloseTo(0, 9);
  });
  it('says what a jump is, or where a waiting follower rests, and nothing on a stroke', () => {
    expect(view.stateSentence(START, 0)).toBe(`The acceleration jumps from 0 to ${view.sig3(F7['0']!.a)} m/s² here. The jerk is not a finite number at this instant.`);
    expect(view.stateSentence(uv, 120)).toContain('The acceleration is not a finite number at this instant.');
    expect(view.stateSentence(cyc, 0)).toContain('it is still a finite number');
    expect(view.stateSentence(START, 150)).toBe('The follower is at rest, 20.00 mm above its lowest position.');
    expect(view.stateSentence(START, 45)).toBe('');
  });
  it('the slowing of the screen is worked from the time of one turn', () => {
    expect(view.slowedText(START)).toBe('Slowed down 20 times');
    expect(view.slowedText(at({ rpm: 400 }))).toBe('Slowed down 40 times');
  });
});

describe('the motion diagram', () => {
  it('draws one piece between each pair of joins, from the value after one join to the value before the next', () => {
    for (const s of [START, uv, ua, cyc]) for (const q of ['s', 'v', 'a', 'j'] as const) {
      const pieces = view.curve(s, q, 5), joins = view.motionOf(s).joins;
      expect(pieces).toHaveLength(joins.length);
      pieces.forEach((piece) => { piece.forEach(([x, y]) => { expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true); }); piece.slice(1).forEach((p, i) => expect(p[0]).toBeGreaterThan(piece[i]![0])); });
      expect(pieces[0]![0]![0]).toBe(0);
      expect(pieces.at(-1)!.at(-1)![0]).toBe(360);
    }
    expect(view.curve(START, 'a', 1)[0]![0]![1]).toBeCloseTo(F7['0']!.a, 9);
    expect(view.curve(START, 'a', 1).at(-1)!.at(-1)![1]).toBe(0);
  });
  it('the jumps of each quantity, finite or not', () => {
    expect(view.jumps(START, 's')).toEqual([]);
    expect(view.jumps(START, 'v')).toEqual([]);
    expect(view.jumps(START, 'a').map((j) => Math.round(j.deg))).toEqual([0, 120, 180, 270]);
    view.jumps(START, 'a').forEach((j, i) => expect(j.to - j.from).toBeCloseTo(F12['simple-harmonic']!.joins[i]!.da, 9));
    expect(view.jumps(START, 'j').every((j) => j.notFinite)).toBe(true);
    expect(view.jumps(uv, 'a').map((j) => j.notFinite)).toEqual([true, true, false, false]);
    expect(view.jumps(cyc, 'j').map((j) => Math.round(j.deg))).toEqual([0, 120, 180, 270]);
    expect(view.jumps(ua, 'a').map((j) => Math.round(j.deg))).toContain(60);
  });
  it('peaks are marked at the closed-form angles, and not where a value is held all along', () => {
    expect(view.peaks(START, 'v').map((p) => Math.round(p.deg))).toEqual([60, 225]);
    expect(view.peaks(uv, 'v').map((p) => Math.round(p.deg))).toEqual([225]);
    view.peaks(START, 'v').forEach((p, i) => expect(p.size).toBeCloseTo(F12['simple-harmonic']!.peaks[i]!.velocity, 9));
  });
  it('the figure of the jumps draws the two jumps of the preset rise, from the value before to the value after', () => {
    const drawn = view.onRise(START, view.jumpLines(START, 'a')).filter((p) => p !== null);
    const want = F12['simple-harmonic']!.joins.slice(0, 2);
    expect(drawn.map((p) => Math.round(p[0]))).toEqual([0, 0, 120, 120]);
    want.forEach((j, i) => expect(drawn[2 * i + 1]![1] - drawn[2 * i]![1]).toBeCloseTo(j.da, 9));
    expect(view.onRise(START, view.marks(START, 'a')).every(([d]) => d <= START.riseDeg)).toBe(true);
  });
  it('keeps fixed ranges for the experiment, and every value of its four laws fits inside them', () => {
    for (const s of [START, uv, ua, cyc]) for (const q of ['s', 'v', 'a', 'j'] as const) {
      const [low, high] = view.range(s, q, false);
      expect([low, high]).toEqual(view.FIXED_RANGE[q]);
      for (const piece of view.curve(s, q)) for (const [, y] of piece) { expect(y).toBeGreaterThanOrEqual(low); expect(y).toBeLessThanOrEqual(high); }
    }
  });
  it('for a typed motion the range is 1, 2 or 5 times a power of ten that holds it', () => {
    expect([0.034, 1, 1.01, 3, 7, 4200].map(view.roundUp)).toEqual([0.05, 1, 2, 5, 10, 5000]);
    const big = at({ liftMm: 50, rpm: 1000 });
    for (const q of ['s', 'v', 'a', 'j'] as const) {
      const [low, high] = view.range(big, q, true);
      for (const piece of view.curve(big, q)) for (const [, y] of piece) { expect(y).toBeGreaterThanOrEqual(low); expect(y).toBeLessThanOrEqual(high * (1 + 1e-9)); }
    }
  });
  it('the table has every 30 degrees, both sides of every join and every peak', () => {
    const rows = view.tableRows(START), angles = rows.map((r) => Math.round(r.thetaDeg * 10) / 10);
    for (const d of [0, 30, 60, 90, 120, 180, 210, 225, 270, 330]) expect(angles).toContain(d);
    expect(rows.filter((r) => Math.round(r.thetaDeg) === 120).map((r) => r.side)).toEqual(['before', 'after']);
    expect(rows.filter((r) => Math.round(r.thetaDeg) === 30).map((r) => r.side)).toEqual(['']);
    const after = rows.find((r) => r.thetaDeg === 0 && r.side === 'after')!;
    expect(after.cells).toEqual(['0.00', '0', view.sig3(F7['0']!.a), '0']);
  });
});

describe('typed values', () => {
  const laws = { riseLaw: START.riseLaw, returnLaw: START.returnLaw } as const;
  it('reads the preset back', () => { expect(view.read(view.textsOf(START), laws)).toEqual({ settings: START, errors: {}, message: '' }); });
  it.each<[string, Partial<view.Texts>, keyof view.Texts, string]>([
    ['empty', { lift: '' }, 'lift', 'Enter a number.'],
    ['a word', { rpm: 'fast' }, 'rpm', 'Enter a number.'],
    ['a lift too large', { lift: '51' }, 'lift', 'The lift must be a whole number of millimetres from 5 to 50.'],
    ['a part of a degree', { rise: '90.5' }, 'rise', 'The angle of the rise must be a whole number of degrees from 10 to 340.'],
    ['a short return', { back: '5' }, 'back', 'The angle of the return must be a whole number of degrees from 10 to 340.'],
    ['a wait below nothing', { top: '-1' }, 'top', 'The wait at the top cannot be less than 0°.'],
    ['too fast', { rpm: '1001' }, 'rpm', 'The cam speed must be a whole number of rev/min from 10 to 1000.'],
  ])('%s is refused with its own sentence', (_n, patch, key, says) => {
    const r = view.read({ ...view.textsOf(START), ...patch }, laws);
    expect(r.settings).toBeNull(); expect(r.errors[key]).toBe(says);
  });
  it('the three parts may not leave less than nothing for the wait at the bottom', () => {
    const r = view.read({ ...view.textsOf(START), rise: '300', top: '60', back: '90' }, laws);
    expect(r).toEqual({ settings: null, errors: {}, message: 'There is no room left for the wait at the bottom. Make the other three parts shorter.' });
    expect(view.read({ ...view.textsOf(START), rise: '210' }, laws).settings).not.toBeNull();
  });
  it('every settings that read accepts is one the model accepts', () => {
    for (const lift of ['5', '50']) for (const rise of ['10', '340']) for (const rpm of ['10', '1000']) {
      const r = view.read({ lift, rise, top: '0', back: '10', rpm }, laws);
      expect(r.settings, JSON.stringify(r.errors)).not.toBeNull();
      expect(() => view.motionOf(r.settings!)).not.toThrow();
    }
  });
});

describe('the activities', () => {
  it('each is done by the action that its task names', () => {
    expect([view.done.read(359), view.done.read(360)]).toEqual([false, true]);
    expect(view.done.laws(new Set(['cycloidal', 'uniform-velocity']))).toBe(false);
    expect(view.done.laws(new Set(['cycloidal', 'uniform-velocity', 'simple-harmonic']))).toBe(true);
    expect(view.done.jumps(new Set(['cycloidal']))).toBe(false);
    expect(view.done.jumps(new Set(['cycloidal', 'simple-harmonic']))).toBe(true);
  });
  it('three, starting where the specification says', () => {
    expect(view.ACTIVITIES.map((a) => [a.key, a.startDeg, a.quantity])).toEqual([['read', 0, 's'], ['laws', 0, 's'], ['jumps', 350, 'a']]);
    expect(view.EXPERIMENT_LAWS).toEqual(['uniform-velocity', 'simple-harmonic', 'uniform-acceleration', 'cycloidal']);
    expect(['s', 'v', 'a'].map((q) => view.NEXT_QUANTITY[q as 's'].label)).toEqual(['Show velocity', 'Show acceleration', 'Show displacement']);
  });
  it('the follower stands at the height the model gives', () => {
    expect(view.followerHeightMm(START, 60)).toBeCloseTo(1000 * F7['60']!.s, 9);
    expect(view.followerHeightMm(START, 150)).toBeCloseTo(20, 9);
  });
});

describe('the lines and tables that carry numbers', () => {
  const s = view.sig3;
  it('the Time row under the diagram', () => {
    const t = view.partTimes(START);
    expect(t.angles).toEqual(['0°', '120°', '180°', '270°', '360°']);
    expect(t.seconds).toEqual(['0', s(F6.riseTime), s(F6.riseTime + F6.topDwellTime), s(F6.riseTime + F6.topDwellTime + F6.returnTime), s(F6.turnTime)]);
  });
  it('the wait left over and the cam speed in rad/s', () => {
    expect(view.bottomSentence(START)).toBe(`Wait at the bottom: 90° (what is left of the turn). Cam speed ${s(expected<{ camSpeed: number }>('C02-F6').camSpeed)} rad/s.`);
  });
  it('the table of the laws', () => {
    const rows = view.lawRows(START);
    for (const [i, law] of view.EXPERIMENT_LAWS.entries()) {
      const peak = F12[law]!.peaks[0]!;
      expect(rows[i]![1]).toBe(s(peak.velocity));
      expect(rows[i]![2]!.startsWith(s(peak.acceleration))).toBe(true);
    }
    expect(rows.map((r) => r[2]!.replace(/^[^,]*/, ''))).toEqual([', not finite at the ends', '', '', '']);
    expect(rows.map((r) => r[3]!.replace(/^[^,]*/, ''))).toEqual([', not finite at the ends', ', not finite at the ends', ', not finite at the ends and half way', '']);
  });
  it('the table of the joins', () => {
    const rows = view.joinRows(START), want = F12['simple-harmonic']!.joins;
    expect(rows.map((r) => r[0])).toEqual(want.map((j) => `${view.plain((j.angle * 180) / Math.PI, 1)}°`));
    expect(rows.map((r) => r[1])).toEqual(want.map(() => 'the acceleration jumps'));
  });
  it('the rows of the big table: the time and the four values', () => {
    for (const deg of ['30', '90']) {
      const row = view.tableRows(START).find((r) => Math.abs(r.thetaDeg - Number(deg)) < 1e-6)!, want = F7[deg]!;
      expect(row.cells).toEqual([view.fig(1000 * want.s, 2), s(want.v), s(want.a), s(want.j)]);
      expect(row.time).toBe(s((Number(deg) / 360) * F6.turnTime));
    }
  });
});

describe('the law sentences follow the joins of the motion on the page', () => {
  const half = { riseDeg: 180, topDeg: 0, returnDeg: 180 } as const;
  it('a simple harmonic rise straight after a matching return does not jump as it starts', () => {
    expect(view.lawSentence(at({ ...half }))).toContain('does not jump as the rise starts here');
    expect(view.lawSentence(START)).toContain('jumps straight to');
  });
  it('a cycloidal rise with no waits meets a jump at its ends', () => {
    expect(view.lawSentence(at({ ...half, riseLaw: 'cycloidal' }))).toContain('still jumps at both ends of the rise');
    expect(view.lawSentence(cyc)).toContain('anywhere on the rise');
    expect(view.lawSentence(at({ ...half, riseLaw: 'polynomial-345' }))).toContain('jumps at both ends of the rise');
  });
});

describe('the values behind the More of activity 2', () => {
  const shapes = (ref.fixtures as unknown as { id: string; expected: Record<string, number[]> }[]).find((f) => f.id === 'C02-F4')!.expected;
  it('lists each law’s shape factors as the reference gives them', () => {
    expect(view.factorRows()).toEqual(view.EXPERIMENT_LAWS.map((l) => [view.LAW_NAME[l], view.plain(shapes[l]![0]!),
      l === 'uniform-velocity' ? '0 between the ends, not finite at them' : view.plain(shapes[l]![1]!)]));
  });
  it('draws each curve from 0 to 1 through one half', () => {
    for (const l of view.EXPERIMENT_LAWS) {
      const c = view.unitCurve(l);
      expect([c[0]![1], c.at(-1)![1]]).toEqual([0, 1]);
      expect(c[25]![1]).toBeCloseTo(0.5, 12);
    }
    expect(view.riseCurve(START, 'cycloidal').at(-1)).toEqual([120, 20]);
  });
});

describe('the cam speed in either unit', () => {
  const laws = { riseLaw: START.riseLaw, returnLaw: START.returnLaw, rpm: 200 };
  it('writes and reads rad/s to one decimal, within the same span as rev/min', () => {
    expect(view.speedText(200, 'rad/s')).toBe('20.9');
    expect(view.otherSpeed(200, 'rev/min')).toBe('20.94 rad/s');
    expect(view.read({ ...view.textsOf(START), rpm: '15' }, laws, 'rad/s').settings!.rpm).toBeCloseTo(143.239, 3);
    for (const rpm of ['1', '105', '15.25']) expect(view.read({ ...view.textsOf(START), rpm }, laws, 'rad/s').errors.rpm).toBe('The cam speed must be from 1.1 to 104.7 rad/s, to one decimal place.');
  });
  it('keeps the speed exactly while its field is unchanged', () => {
    expect(view.read({ ...view.textsOf(START), rpm: '20.9' }, laws, 'rad/s').settings!.rpm).toBe(200);
    expect(view.read({ ...view.textsOf(START), rpm: '143.2' }, { ...laws, rpm: 143.2394487827058 }).settings!.rpm).toBe(143.2394487827058);
  });
});

describe('the fixed drawing of the chapter’s cam', () => {
  it('is used for the chapter’s program at any speed, and for no other', () => {
    expect(view.showsCam(START)).toBe(true);
    expect(view.showsCam({ ...START, rpm: 500 })).toBe(true);
    for (const patch of [{ liftMm: 21 }, { riseDeg: 100 }, { topDeg: 50 }, { returnDeg: 100 }, { riseLaw: 'cycloidal' as const }]) expect(view.showsCam({ ...START, ...patch })).toBe(false);
  });
  it('touches the roller at the height the model gives, at every whole degree', () => {
    for (let deg = 0; deg < 360; deg++) {
      const centre = view.CAM.primeMm + view.followerHeightMm(START, deg);
      const gap = Math.min(...view.camOutline(deg).map(([x, y]) => Math.hypot(x, y - centre)));
      // The outline is held to 0.0001 mm, one point to a degree.
      expect(Math.abs(gap - view.CAM.rollerMm)).toBeLessThan(0.005);
    }
  });
});
