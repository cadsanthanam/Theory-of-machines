// G07 view: what the Experiment prints and draws. Printed numbers are compared with the chapter fixtures; drawings are checked by geometry.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import content from './content-reference.json';
import * as view from '../view';
import type { Box, Cases } from '../view';

const { START } = view, D = Math.PI / 180;
const out = (id: string) => ref.cases.find((c) => c.id === id)!.expected.outputs as unknown as Record<string, number>;
const f = (x: number, d: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
const at = <B extends Box>(box: B, patch: Partial<Cases[B]>): Cases => ({ ...START, [box]: { ...START[box], ...patch } });
const values = (rows: readonly (readonly [string, string])[]) => rows.map((r) => r[1]), rpm = (w: number) => f((w * 30) / Math.PI, 1) + ' rev/min', mm = (x: number) => f(x * 1000, 2) + ' mm', deg = (x: number) => f(x / D, 2) + '°';

describe('printed figures equal the chapter fixtures, rounded', () => {
  it('helical, F1', () => {
    const o = out('G07-F1'), s = view.shown('helical', START);
    expect(values(s.figures)).toEqual([f(o.omega2OverOmega1!, 4), rpm(-o.omega2_rad_s!) + ', the opposite way', deg(o.helixAngle_rad!)]);
    expect(values(s.sizes)).toEqual([f(o.transverseModule_m! * 1000, 3) + ' mm', mm(o.pitchDiameter1_m!), mm(o.pitchDiameter2_m!), mm(o.axialPitch_m!), mm(o.smallestCentreDistance_m!)]);
    expect(s.run).toBe('The driver turns at 1100.0 rev/min. The driven gear turns the opposite way at 440.0 rev/min.');
  });
  it.each([['G07-F2', {}], ['G07-F3', { sigma: 75 }], ['G07-F7', { sigma: 110 }], ['G07-F6', { z1: 48, z2: 20, sigma: 100, rpm: 300 }], ['G07-F4', { z1: 30, z2: 30, rpm: 500 }]] as const)('bevel, %s', (id, patch) => {
    const o = out(id), s = view.shown('bevel', at('bevel', patch));
    expect(values(s.figures)).toEqual([f(o.omega2OverOmega1Magnitude!, 4), rpm(o.omega2Magnitude_rad_s!), `${deg(o.pitchConeAngle1_rad!)} and ${deg(o.pitchConeAngle2_rad!)}`]); expect(s.sizes[1]).toEqual(id === 'G07-F4' ? ['Shaft angle at which a gear would become flat', 'None below 180°'] : ['The larger gear becomes flat at a shaft angle of', deg(o.largestShaftAngle_rad!)]);
  });
  it('worm, F5', () => {
    const o = out('G07-F5'), s = view.shown('worm', START);
    expect(values(s.figures)).toEqual([f(o.omegaWheelOverOmegaWormMagnitude!, 4), rpm(o.omegaWheelMagnitude_rad_s!), deg(o.leadAngle_rad!)]); expect(values(s.sizes)).toEqual([mm(o.axialPitch_m!), mm(o.lead_m!), '50.00 mm', mm(o.wheelPitchDiameter_m!), mm(o.centreDistance_m!)]);
  });
  it('at rest, and straight teeth', () => {
    for (const box of ['helical', 'bevel', 'worm'] as const) expect(view.shown(box, at(box, { rpm: 0 })).run).toContain('at rest');
    expect(view.shown('helical', at('helical', { distance: 115.5 })).sizes[3]![1]).toMatch(/^Not defined\. Straight teeth/);
  });
});

describe('typed values', () => {
  const read = <B extends Box>(box: B, texts: view.Texts, good: Cases = START) => view.read(box, { ...view.textsOf(START[box]), ...texts }, good);
  it('the start of each gearbox is accepted without a note', () => { for (const box of ['helical', 'bevel', 'worm'] as const) expect(read(box, {})).toEqual({ settings: START[box], errors: {}, message: '', fix: null }); });
  it('the controls of the plan: 115.5 to 163 mm, 60 to 110 degrees, and at most 120', () => {
    expect(view.controlsOf('helical', START).find((c) => c.key === 'distance')).toMatchObject({ min: 115.5, max: 163, step: 0.5 }); expect(view.controlsOf('bevel', START).find((c) => c.key === 'sigma')).toMatchObject({ min: 60, max: 110, step: 5 });
    expect(view.widestAngle(30, 30)).toBe(120); expect(view.widestAngle(12, 100)).toBe(95);
    for (let z1 = 12; z1 <= 100; z1 += 4) for (let z2 = 12; z2 <= 100; z2 += 4) { const s = view.widestAngle(z1, z2), top = Math.acos(-Math.min(z1, z2) / Math.max(z1, z2)) / D; expect(s).toBeLessThan(top); expect(s === 120 || s + 5 >= top - 1e-9).toBe(true); }
  });
  it.each([['helical', { z1: '20.5' }, 'z1', 'A gear has a whole number of teeth.'], ['helical', { z2: '' }, 'z2', 'Enter the number of teeth.'], ['helical', { z1: '101' }, 'z1', 'Use from 12 to 100 teeth.'], ['helical', { distance: 'far' }, 'distance', 'Enter the distance as a number.'], ['helical', { rpm: '-5' }, 'rpm', 'Use from 0 to 3000 rev/min.'],
    ['bevel', { sigma: '0' }, 'sigma', 'Use from 60 to 120°.'], ['bevel', { sigma: '121' }, 'sigma', 'Use from 60 to 120°.'], ['worm', { starts: '2.5' }, 'starts', 'A worm has a whole number of starts.'], ['worm', { starts: '0' }, 'starts', 'Use from 1 to 6 starts.'], ['worm', { z: '19' }, 'z', 'Use from 20 to 100 teeth.'], ['worm', { q: '21' }, 'q', 'Use from 8 to 20 modules.'], ['worm', { moduleMm: '1' }, 'moduleMm', 'Use from 2 to 10 mm.']] as const)('%s %o', (box, texts, key, says) => { const r = read(box, texts as unknown as view.Texts); expect(r.settings).toBeNull(); expect(r.errors).toEqual({ [key]: says }); });
  it('too close, too far, and straight teeth', () => {
    expect(read('helical', { distance: '110' })).toMatchObject({ settings: null, message: 'These gears cannot be brought closer than 115.5 mm.' }); expect(read('helical', { distance: '164' })).toMatchObject({ settings: null, message: 'At more than 163.34 mm the helix angle would be larger than 45°, which this page does not show.' }); // 115.5 √2 = 163.341
    expect(read('helical', { distance: '163.3' }).settings).not.toBeNull();
    expect(read('helical', { distance: '115.5' }).message).toBe('At this centre distance the teeth are straight: this is a spur pair.');
  });
  it('every refusal of a helical distance or a bevel angle offers a value that works', () => {
    for (const texts of [{ distance: '110' }, { distance: '170' }, { moduleMm: '4' }, { z2: '100' }, { z1: '12', z2: '12' }] as view.Texts[]) { const r = read('helical', texts); expect(r.settings).toBeNull(); expect(read('helical', { ...texts, [r.fix!.key]: r.fix!.value }).settings, JSON.stringify(texts)).not.toBeNull(); }
    const wide = at('bevel', { z1: 30, z2: 30, sigma: 120 }), r = read('bevel', { z1: '30', z2: '60', sigma: '120' }, wide);
    expect(r.message).toContain('internal bevel gear, which this page does not show'); expect(r.fix).toEqual({ key: 'sigma', value: '115', text: 'Set the shaft angle to 115°' });
  });
  it('exactly at the limit the larger gear is flat, and the message allows for it', () => { const r = read('bevel', { z1: '30', z2: '60', sigma: '120' }); expect(r.settings).toBeNull(); expect(r.message).toContain('a flat gear or an internal bevel gear'); });
  it('mitre gears are named', () => { expect(read('bevel', { z1: '30', z2: '30' }).message).toContain('mitre gears'); expect(read('bevel', { z1: '30', z2: '30', sigma: '80' }).message).toBe(''); });
});

describe('sentences', () => {
  it('each change says what moved and that the ratio did not, with the guess only when it was about this change', () => {
    const say = <B extends Box>(box: B, patch: Partial<Cases[B]>, guess: view.Guess | null = null) => view.changeSentence(box, START, at(box, patch), guess);
    expect(say('worm', { q: 20 }, 'falls')).toBe('You guessed that the output speed would fall. It stayed the same. The lead angle changed from 16.70° to 8.53°, because the same lead now goes round a worm of another thickness. The starts and the wheel teeth are the same, so ω2/ω1 is the same.');
    expect(say('helical', { distance: 130 }, 'stays')).toContain('You guessed that the output speed would stay the same. It stayed the same.'); expect(say('bevel', { sigma: 110 })).toContain('to 24.54° and 85.46°');
    // Two values can change together after a refused entry. The reason for a single change would then be false.
    expect(say('helical', { moduleMm: 2, z1: 40, distance: 120 }, 'falls')).toBe('More than one value changed. The size of ω2/ω1 changed from 0.4000 to 0.7273, because the counts changed.');
    expect(say('worm', { q: 20, rpm: 2000 }, 'falls')).toBe('More than one value changed. The size of ω2/ω1 is still 0.0556, because the ratio of the counts is the same.');
    expect(say('helical', { z1: 20, z2: 50 })).toContain('is still 0.4000');
    expect(say('worm', { starts: 1 }, 'falls')).toBe('Each turn of the worm now moves 1 tooth of the wheel. The size of ω2/ω1 is 1/54 = 0.0185.'); expect(say('bevel', { z1: 24 })).toContain('from 0.4167 to 0.5000'); expect(say('worm', { rpm: 10 })).toBe('');
  });
});

describe('shaft layouts against the independent reference', () => {
  it.each(Object.keys(view.LAYOUTS) as view.LayoutId[])('%s', (id) => { const d = view.axesOf(view.LAYOUTS[id]), r = content.layouts[id]; expect(d.classification).toBe(r.classification); expect(d.shaftDistance_m * 1000).toBeCloseTo(r.distance, 9); });
  it('the three layouts of the Experiment have three different answers, and each wrong choice gets its own reply', () => {
    const three = [view.LAYOUTS.E1, view.LAYOUTS.E2, view.LAYOUTS.E3]; expect(three.map(view.kindOf).sort()).toEqual([0, 1, 2]);
    for (const l of three) { const k = view.kindOf(l); expect(view.checkFamily(l, k, k).right).toBe(true); expect(view.checkFamily(l, null, k).right).toBe(false);
      for (const x of [0, 1, 2]) if (x !== k) { expect(view.checkFamily(l, x, k)).toEqual({ right: false, text: expect.stringContaining(view.LIE_REPLIES[x]!) as string }); expect(view.checkFamily(l, k, x)).toEqual({ right: false, text: expect.stringContaining(view.FAMILY_REPLIES[x]!) as string }); } }
    expect(view.checkFamily(view.LAYOUTS.E1, 0, 0).text).toContain('150.00 mm apart');
  });
  it('centre lines that meet cross at the same distance across in both views; lines that pass clear do not cross in both', () => {
    for (const id of ['E3', 'T1'] as const) for (const v of ['top', 'front'] as const) for (const s of view.project(view.LAYOUTS[id], v)) expect(Math.abs(s.c[0] * s.d[1] - s.c[1] * s.d[0])).toBeLessThan(1e-9); // through the origin
    expect(view.project(view.LAYOUTS.E2, 'front')[1]).toMatchObject({ endOn: true, a: [0, 140] });
  });
});

describe('drawings', () => {
  const angleOf = ([p, q]: readonly [readonly number[], readonly number[]]) => Math.atan2(q[0]! - p[0]!, q[1]! - p[1]!) / D;
  it('tooth lines of the two gears tilt by the helix angle, opposite ways, one transverse pitch apart', () => {
    const { strip } = view.drawHelical(START.helical), beta = out('G07-F1').helixAngle_rad! / D;
    for (const l of strip.driver) expect(angleOf(l as never)).toBeCloseTo(beta, 9); for (const l of strip.driven) expect(angleOf(l as never)).toBeCloseTo(-beta, 9);
    expect(strip.pitch).toBeCloseTo(Math.PI * out('G07-F1').transverseModule_m! * 1000, 9); expect(strip.pitch * Math.cos(strip.beta)).toBeCloseTo(strip.normalPitch, 9); expect(strip.driver.length).toBeGreaterThan(3);
  });
  it('the pitch circles touch, and the frame holds the pair up to 45 degrees without changing scale', () => {
    const near = view.drawHelical(START.helical), far = view.drawHelical({ ...START.helical, distance: 163 });
    expect(near.r1 + near.r2).toBeCloseTo(120, 9); expect(far.frame.right).toBeCloseTo(near.frame.right, 9); expect(163 + far.r2).toBeLessThan(far.frame.right);
  });
  it('the cones share one edge, and their wide ends are in the ratio of the teeth', () => {
    for (const sigma of [60, 90, 110]) { const d = view.drawBevel({ ...START.bevel, sigma }); expect(d.cone1[1]).toEqual(d.cone2[1]); expect(d.r1 / d.r2).toBeCloseTo(20 / 48, 12); expect(Math.abs(d.cone1[1][1] - d.cone1[2][1]) / 2).toBeCloseTo(d.r1, 9); }
  });
  it('the worm touches the pitch circle of the wheel, and the unrolled thread rises by one lead', () => {
    const d = view.drawWorm(START.worm), first = d.unrolled.filter((t) => t.first && t.line[0][0] === 0 && t.line[0][1] === 0);
    expect(d.a - d.r).toBeCloseTo(d.wheel, 9); expect(first).toHaveLength(1); expect(first[0]!.line[1][1]).toBeCloseTo(out('G07-F5').lead_m! * 1000, 9); expect(first[0]!.line[1][0]).toBeCloseTo(50 * Math.PI, 9);
    expect(new Set(d.unrolled.filter((t) => t.line[0][0] === 0).map((t) => t.line[0][1].toFixed(6))).size).toBe(3); // three starts begin round the edge
    for (const t of d.threads) for (const [x, y] of t.points) { expect(Math.abs(x)).toBeLessThanOrEqual(d.length / 2 + 1e-9); expect(Math.abs(y - d.a)).toBeLessThanOrEqual(d.r + 1e-9); }
    const mid = d.threads.find((t) => t.points.length === 41)!.points; expect(mid[0]![1]).toBeGreaterThan(mid[40]![1]); expect(mid[40]![0] - mid[0]![0]).toBeCloseTo(d.lead / 2, 9); // right-hand: falls to the right, half a lead
    expect(view.drawWorm({ ...START.worm, q: 20 }).a + 50).toBeLessThanOrEqual(d.tallest + 1e-9);
  });
});
