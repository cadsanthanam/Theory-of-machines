// D11 view: what the Experiment prints and draws. Printed numbers are compared with draft/fixtures.json (written without the model);
// the rest checks the rules of the three activities and of the drawing.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as view from '../view';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D11-${id}`)!;
type Leaf = { value: number };
const val = (x: unknown) => (x as Leaf).value;
const at = (x: unknown, ...path: (string | number)[]) => path.reduce((o, k) => (o as Record<string | number, unknown>)[k], x) as unknown;
const f = (x: number, d = 0) => x.toFixed(d).replace('-', '−');

describe('Activity 1', () => {
  const loads = at(fx('F4').expected, 'loads') as Record<string, unknown>[];
  it.each(view.LOADS.map((l, i) => [l, i] as const))('at %i %% load the sleeve and speed are those of the fixtures', (load, i) => {
    const s = view.loadState(load);
    expect(s.liftM).toBeCloseTo(val(loads[i]!.liftM), 9);
    expect(s.radiusM).toBeCloseTo(val(loads[i]!.radiusM), 9);
    expect(s.rpm).toBeCloseTo(val(loads[i]!.speed), 6);
    expect(view.loadSentence(load)).toContain(`${f(val(loads[i]!.speed))} rev/min`);
  });
  it('says the three sentences of the lesson', () => {
    expect(view.loadSentence(100)).toBe('At full load the throttle is wide open, the sleeve is on its bottom stop and the engine runs at 201 rev/min.');
    expect(view.loadSentence(50)).toBe('At half load the balls move out, the sleeve rises 50 mm and the engine settles at 214 rev/min.');
    expect(view.loadSentence(0)).toBe('With no load the balls move out to the top stop, the sleeve rises 100 mm and the engine settles at 232 rev/min instead of 201.');
    expect(view.loadFigures().range).toBe('Range: 31.0 rev/min. Sensitiveness: 0.144.');
    expect(view.loadFigures().watt).toBe('Watt governor with the same arms: 66.9 to 77.2 rev/min.');
  });
  it('is explored once all three loads have been chosen', () => { expect(view.loadExplored([100, 0])).toBe(false); expect(view.loadExplored([0, 100, 50])).toBe(true); });
});

describe('Activity 2', () => {
  const steps = at(fx('F8').expected, 'steps') as { speedRevPerMin: number | Leaf; state: string; newRadiusM: unknown }[];
  it('follows the fixture’s path of speeds', () => {
    let s = view.stickyStart();
    for (const step of steps) {
      const rpm = typeof step.speedRevPerMin === 'number' ? step.speedRevPerMin : val(step.speedRevPerMin);
      s = view.stickyStep(s, rpm);
      expect(s.response!.state, `${rpm}`).toBe((step.state as unknown as { value: string }).value);
      expect(s.radiusM, `${rpm}`).toBeCloseTo(val(step.newRadiusM), 9);
    }
    expect(s.rose).toBe('Going up, the sleeve did not move until 228 rev/min.');
    expect(view.stickyExplored(s)).toBe(true);
  });
  it('reports the first fall after a rise at the radius reached', () => {
    const fall = view.stickyStep(view.stickyStep(view.stickyStart(), 240), 190);
    expect(fall.fell).toBe('Coming down, it stayed put until 206 rev/min.');
    expect(view.stickyStep(view.stickyStep(view.stickyStart(), 249), 190).fell).toBe('Coming down, it stayed put until 213 rev/min.');
    expect(view.stickyStep(view.stickyStart(), 190).fell).toBe('');
  });
  it('words the start, the band and the case without friction', () => {
    expect(view.stateSentence(view.stickyStart())).toBe('The sleeve stays put: friction holds it.');
    expect(view.bandSentence()).toBe('At 175 mm the sleeve does not move at all between 196 and 228 rev/min.');
    expect(view.stateSentence(view.stickyStep(view.stickyStart(false), 220))).toMatch(/^Without friction the sleeve follows every change of speed\. The balls move out to \d+ mm/);
    expect(view.stickyStep(view.stickyStart(false), 220).rose).toBe('');
    const six = fx('F6').expected;
    expect(view.bandFigures().band).toBe(`Dead band at 175 mm: ${f(at(six, 'deadBand', 'value') as number, 1)} rev/min, ${f(at(six, 'deadBandShare', 'value') as number, 3)} of the average speed. For this governor the share is the same wherever the balls are.`);
    for (const r of [0.15, 0.175, 0.2]) expect(view.pointOf(view.sticky(true), r).deadBandShare!.valueSI).toBeCloseTo(val(at(fx('F5').expected, 'deadBandShare')), 12);
    expect(view.bandFigures().stop).toBe('On the bottom stop the rising speed is 215.2 rev/min and the falling speed 184.8 rev/min.');
  });
});

describe('Activity 3', () => {
  it('uses the model’s own isochronous force for the middle setting', () => {
    expect(view.springSettings()[1]).toBeCloseTo(val(at(fx('F11').expected, 'isochronousSpringForceN')), 6);
    expect(view.runOf(view.spring(view.springSettings()[1]!)).stabilityClass).toBe('isochronous');
  });
  it('says what each setting does, with the fixtures’ speeds', () => {
    const [a, b, c] = view.springSettings() as [number, number, number];
    expect(view.springSentence(a)).toBe('The faster it runs, the further out the balls go: stable. 399 to 414 rev/min.');
    expect(view.springSentence(b)).toBe('One speed, 450 rev/min, holds the balls anywhere: isochronous.');
    expect(view.springSentence(c)).toBe('The balls go out as the speed falls: unstable. 485 down to 475 rev/min.');
    expect(view.springFigures(a).rule).toBe('S₁* = 1284.3 N: below it, the governor is stable.');
    expect(view.springFigures(a).lift).toBe('Sleeve lift over the travel: 26.7 mm.');
  });
  it('sends the balls to a stop from an unstable or one-speed balance, and a little way from a stable one', () => {
    const [a, b, c] = view.springSettings() as [number, number, number];
    expect(view.tryASpeed(a).map((t) => t.says.replace(/^At [\d.]+ rev\/min /, '').replace(/[\d.]+ mm/, 'x mm'))).toEqual(['the balls move out to x mm.', 'the balls move in to x mm.']);
    for (const s of [b, c]) for (const t of view.tryASpeed(s)) expect(t.says).toContain('stop');
    expect(view.springExplored([a, c])).toBe(false);
  });
});

describe('the figures under More', () => {
  it('gives the forces on one ball as the fixtures have them', () => {
    const q = (at(fx('F1').expected, 'queries') as Record<string, unknown>[])[1]!;
    expect(view.ballForces(0.175).map(([, value]) => value)).toEqual([
      `${f(view.PORTER.ballMassKg * 9.80665, 1)} N`, `${f(val(q['upperArmTensionN']), 1)} N`, `${f(val(q['lowerArmTensionN']), 1)} N`, `${f(val(q['controllingForceN']), 1)} N`,
    ]);
  });
  it('gives the steps of ω² above and below the balance value', () => {
    const five = fx('F5').expected, six = fx('F6').expected;
    for (const [r, x] of [[0.15, five], [0.175, six]] as const) {
      expect(view.squares(r)).toBe(`At ${f(r * 1000, 1)} mm: ω² is ${f(val(at(x, 'omegaSquaredAbove')), 1)} rad²/s² above the balance value when rising, and ${f(val(at(x, 'omegaSquaredBelow')), 1)} rad²/s² below it when falling.`);
    }
  });
  it('gives a speed in rev/min with rad/s beside it', () => {
    const q = (at(fx('F1').expected, 'queries') as Record<string, unknown>[])[0]!;
    expect(view.speedText(val(q['speed']))).toBe(`${f(val(q['speed']))} rev/min (${f(val(q['omega']), 1)} rad/s)`);
  });
  it('gives each spring setting its speeds at the stops and half way, and where a try ends', () => {
    view.springSettings().forEach((s, i) => {
      const speeds = (at(fx(['F12', 'F13', 'F14'][i]!).expected, 'speed') as { value: number[] }).value;
      expect(view.springRow(s)).toEqual(speeds.map((v) => f(v, 1)));
    });
    // At 1 rev/min above and below the middle speed the balls of the stable setting go to the radii of the fixture.
    const cases = at(fx('F17').expected, 'cases') as Record<string, unknown>[];
    expect(view.tryASpeed(1000)).toEqual([1, 2].map((i) => {
      const c = cases[i]! as { speedRevPerMin: number; newRadiusM: Leaf; state: { value: string } };
      return { rpm: expect.closeTo(c.speedRevPerMin, 6) as number, says: `At ${f(c.speedRevPerMin, 1)} rev/min the balls move ${c.state.value === 'rose' ? 'out' : 'in'} to ${f(c.newRadiusM.value * 1000, 1)} mm.` };
    }));
  });
  it('carries the controlling-force line through the fixtures’ forces at the stops, straight down to the axis', () => {
    view.springSettings().forEach((s, i) => {
      const forces = (at(fx(['F12', 'F13', 'F14'][i]!).expected, 'controllingForceN') as { value: number[] }).value;
      const [zero, end] = view.controllingLine(s) as [readonly [number, number], readonly [number, number]];
      const at100 = zero[1] + (end[1] - zero[1]) * (100 / end[0]), at140 = zero[1] + (end[1] - zero[1]) * (140 / end[0]);
      expect([at100, at140]).toEqual([expect.closeTo(forces[0]!, 6), expect.closeTo(forces[1]!, 6)]);
      // Stable: the line meets the radius axis beyond the spindle; unstable: the other side; one speed: through the origin.
      expect(Math.sign(Math.round(zero[1] * 1e6))).toBe([-1, 0, 1][i]);
    });
  });
});

describe('the curves and the drawing', () => {
  it('draws 51 points from stop to stop inside the fixed axes', () => {
    for (const [p, axes] of [[view.PORTER, view.AXES.porter], ...view.springSettings().map((s) => [view.spring(s), view.AXES.hartnell] as const)] as const) {
      const c = view.curve(p);
      expect(c).toHaveLength(51);
      for (const q of c) { expect(q.rpm).toBeGreaterThan(axes.rpm[0]); expect(q.rpm).toBeLessThan(axes.rpm[1]); }
    }
    for (const c of Object.values(view.bandCurves())) for (const q of c) { expect(q.rpm).toBeGreaterThan(view.AXES.porter.rpm[0]); expect(q.rpm).toBeLessThan(view.AXES.porter.rpm[1]); }
  });
  it('keeps the arm lengths in the drawing, and lifts the sleeve by the model’s lift', () => {
    for (const r of [0.15, 0.175, 0.2]) {
      const { pivot, ball, sleeve } = view.porterShape(view.PORTER, r);
      expect(Math.hypot(ball[0] - pivot[0], ball[1] - pivot[1])).toBeCloseTo(250, 9);
      expect(Math.hypot(ball[0] - sleeve[0], ball[1] - sleeve[1])).toBeCloseTo(250, 9);
      expect(sleeve[1] - view.porterShape(view.PORTER, 0.15).sleeve[1]).toBeCloseTo(view.pointOf(view.PORTER, r).liftM! * 1000, 9);
    }
    for (const r of [0.1, 0.12, 0.14]) {
      const s = view.hartnellShape(view.HARTNELL, r), low = view.hartnellShape(view.HARTNELL, 0.1);
      expect(s.ball[0]).toBeCloseTo(r * 1000, 9);
      expect(Math.hypot(s.ball[0] - s.fulcrum[0], s.ball[1])).toBeCloseTo(120, 9);
      expect(Math.hypot(s.sleeveEnd[0] - s.fulcrum[0], s.sleeveEnd[1])).toBeCloseTo(80, 9);
      expect(s.sleeveEnd[1] - low.sleeveEnd[1]).toBeCloseTo(view.pointOf(view.HARTNELL, r).liftM! * 1000, 1);
    }
  });
});
