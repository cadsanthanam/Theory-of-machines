// D10 display layer: what the screens say and draw, against the sentences of the lesson and the numbers of the reference.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  DEG, LAB_CASES, N_PER_SQUARE, PRESETS, SQUARE_MM, STAGES, accelerationArrows, inputRows, labCaseOf, speedPinRows, appliedCouples, cursorObservation, drawnCurve, fig, frameArrows, freeBodies, inertiaArrows, paramsOf, pinArrows,
  playbackLabel, poseOf, powerBars, queryOf, scaleNote, sig, slowObservation, speedCurve, speedObservation, stateSentence, tableRows, torquePlot, turnObservation, turnOf,
} from '../view';
import type { Activity, Settings } from '../view';
import { CASES } from '../content';
import { labCaseWords } from '../lesson';

const written = (file as unknown as { written: Record<string, { value: number | number[] }> }).written;
const n = (key: string) => written[key]!.value as number, v = (key: string) => written[key]!.value as number[];
const fixtures = file.fixtures as unknown as { id: string; inputs: Record<string, unknown> }[];
const fast: Settings = PRESETS[2], loaded: Settings = PRESETS[1];
const params = paramsOf(fast), q = queryOf(params, 90 * DEG);

describe('the preset', () => {
  it('is the case the reference solves', () => {
    const { query: _query, ...inputs } = fixtures.find((f) => f.id === 'D10-F2')!.inputs; void _query;
    for (const [key, want] of Object.entries(inputs)) {
      const got = (params as unknown as Record<string, unknown>)[key];
      if (typeof want === 'number') expect(got, key).toBeCloseTo(want, 12); else expect(got, key).toBe(want);
    }
  });
  it('prints numbers with a true minus sign and three figures', () => {
    expect([fig(-0.0001, 1), sig(-0.7936), sig(166.41), sig(0.0091294), sig(1e-15)]).toEqual(['0.0', '−0.794', '166', '0.00913', '0']);
  });
});

describe('the drawing', () => {
  it('places the points in millimetres', () => {
    const at = poseOf(q);
    for (const [name, key] of [['A', 'p001.AMm'], ['B', 'p001.BMm'], ['G3', 'p001.G3Mm'], ['G4', 'p001.G4Mm'], ['O4', 'p001.O4Mm']] as const) v(key).forEach((w, i) => expect(at[name][i], name).toBeCloseTo(w, 9));
  });
  it('draws each force to the printed scale and labels it with its size', () => {
    const arrows = pinArrows(q, N_PER_SQUARE[2]);
    expect(arrows.map((a) => a.label)).toEqual(['Frame on crank at O₂: 52.5 N', 'Coupler on crank at A: 52.5 N', 'Rocker on coupler at B: 18.1 N', 'Frame on rocker at O₄: 22.7 N']);
    for (const a of arrows) expect(Math.hypot(...a.vecMm)).toBeCloseTo((a.size / N_PER_SQUARE[2]) * SQUARE_MM, 9);
    expect(scaleNote(3)).toBe('Force scale: 50 N per grid square.');
    expect(inertiaArrows(q, 10).map((a) => [a.dashed, sig(a.size)])).toEqual([[true, '47.8'], [true, '24.5']]);
    expect(accelerationArrows(q).map((a) => a.label)).toEqual(['a_A: 300 m/s²', 'a_B: 205 m/s²', 'a_G₃: 239 m/s²', 'a_G₄: 102 m/s²']);
  });
  it('holds every arrow an activity can draw inside its frame at every crank angle', () => {
    const cases: [Activity, Settings][] = [[1, loaded], [1, { ...loaded, plane: 'vertical' }], [3, fast]];
    for (const speedRadS of [10, 50, 100] as const) for (const load of [false, true]) for (const plane of ['horizontal', 'vertical'] as const) cases.push([2, { speedRadS, load, plane, thetaDeg: 0 }]);
    for (const [activity, s] of cases) {
      const p = paramsOf(s), stage = STAGES[activity], per = N_PER_SQUARE[activity];
      for (let deg = 0; deg < 360; deg += 2) {
        const now = queryOf(p, deg * DEG);
        const tips = [...pinArrows(now, per), ...(activity === 2 ? inertiaArrows(now, per) : [])].map((a) => [a.atMm[0] + a.vecMm[0], a.atMm[1] + a.vecMm[1]] as const);
        for (const [x, y] of tips) {
          expect(x >= stage.x && x <= stage.x + stage.width && y >= stage.y && y <= stage.y + stage.height, `${activity} ${s.speedRadS} ${s.load} ${s.plane} at ${deg}: ${x}, ${y}`).toBe(true);
        }
      }
    }
  });
  it('says the sense of the torque and of the load', () => {
    expect(appliedCouples(q, params).map((c) => c.label)).toEqual(['Torque on the crank: 0.913 N·m counter-clockwise']);
    const p = paramsOf(loaded);
    expect(appliedCouples(queryOf(p, 90 * DEG), p).map((c) => c.sense)).toEqual(['counter-clockwise', 'clockwise']);
  });
  it('balances every free-body diagram', () => {
    for (const s of [fast, loaded, { ...loaded, speedRadS: 100 }, { ...loaded, plane: 'vertical' as const }, { ...fast, plane: 'vertical' as const }, { ...fast, speedRadS: 0 }]) {
      const p = paramsOf(s), now = queryOf(p, 90 * DEG), bodies = freeBodies(now, p, 10);
      for (const body of bodies) {
        const sum = body.forces.reduce<[number, number]>((t, a) => [t[0] + a.vecMm[0], t[1] + a.vecMm[1]], [0, 0]);
        expect(Math.hypot(...sum), `${body.key} ${s.plane}`).toBeLessThan(1e-9);
        // Moments about the first point of the diagram, in N·m: force = drawn length × newtons per millimetre.
        const at = poseOf(now), from = at[body.points[0]!];
        const moment = body.forces.reduce((t, a) => t + ((a.atMm[0] - from[0]) * a.vecMm[1] - (a.atMm[1] - from[1]) * a.vecMm[0]) / 1000, 0) + body.couples.reduce((t, c) => t + c.valueNm, 0);
        expect(Math.abs(moment), `${body.key} ${s.plane}`).toBeLessThan(1e-9);
      }
      expect(bodies.map((b) => b.step)).toEqual([4, 2, 1]);
    }
  });
  it('draws the force on the frame and the four power terms', () => {
    const [f2, f4, sum] = frameArrows(q, 10);
    v('shared.frameSum').forEach((w, i) => expect((sum!.vecMm[i]! * 10) / SQUARE_MM).toBeCloseTo(w, 8));
    expect(f2!.vecMm[0] + f4!.vecMm[0]).toBeCloseTo(sum!.vecMm[0], 9);
    const bars = powerBars(q);
    expect(bars.parts.reduce((t, b) => t + b.watts, 0)).toBeCloseTo(bars.crank.watts, 9);
    expect(bars.parts.map((b) => sig(b.watts, 4))).toEqual(['58.33', '−4.030', '27.74', '9.248']);
    expect(speedCurve(90).filter(([w]) => w === 10 || w === 50 || w === 100).map(([, t]) => sig(t))).toEqual(['0.00913', '0.228', '0.913']);
  });
});

describe('the torque over a turn', () => {
  const turn = turnOf(params), plot = torquePlot(turn);
  it('has the fixed axes, the rocker stops and shading on both sides of zero', () => {
    expect(plot.points).toHaveLength(361);
    expect([plot.yMin, plot.yMax, plot.xTicks.at(-1)]).toEqual([-4, 3, 360]);
    expect(plot.stops.map((d) => sig(d, 4))).toEqual(['48.19', '240.0']);
    expect(plot.stopLabel).toBe('rocker stops');
    expect(new Set(plot.bands.map((b) => b.above)).size).toBe(2);
    expect(plot.points.map(([, t]) => sig(t)).filter((_, i) => i % 30 === 0).slice(0, 4)).toEqual(['−1.48', '−1.80', '0.952', '0.913']);
  });
  it('is drawn as far as Play has gone, from where it started and round past 360°', () => {
    const covered = (start: number, turned: number) => drawnCurve(plot.points, start, turned).flatMap((pt) => (pt ? [pt[0]] : []));
    expect(covered(90, 0)).toEqual([90]);
    expect([covered(90, 45)[0], covered(90, 45).at(-1), covered(90, 45).length]).toEqual([90, 135, 46]);
    expect([covered(300, 90)[0], covered(300, 90).at(-1), covered(300, 90).length]).toEqual([0, 360, 92]);
    expect(drawnCurve(plot.points, 90, 360)).toBe(plot.points);
  });
  it('lists the table every 30 degrees', () => {
    const rows = tableRows(params);
    expect(rows).toHaveLength(13);
    expect(rows[3]).toEqual(['90', '0.913', '52.5', '52.5', '18.1', '22.7']);
  });
});

describe('the sentences', () => {
  it('activity 1', () => {
    expect(slowObservation(loaded)).toBe('Every pin carries the same 21.7 N, and the crank needs 0.541 N·m.');
    expect(slowObservation({ ...loaded, thetaDeg: 240 })).toBe('At 240°, every pin carries 21.7 N, and the crank needs 0 N·m. The rocker stops here and turns back. Here the crank and the coupler are in one line. The load is carried by the pins, and the crank needs no torque.');
    expect(slowObservation({ ...loaded, plane: 'vertical' })).toBe(`At 90°, the crank needs ${sig(n('shared.uprightLoadT'))} N·m.`);
  });
  it('activity 2', () => {
    expect(speedObservation(fast, 100)).toBe('At 100 rad/s the crank needs 0.913 N·m, and the pin at A carries 52.5 N.');
    // Away from 90° the sentence says where the crank is.
    expect(speedObservation({ ...fast, thetaDeg: 15 }, 100)).toMatch(/^With the crank at 15°: at 100 rad\/s the crank holds back with 2\.95 N·m/);
    expect(speedObservation({ ...fast, thetaDeg: 15 }, 100, 10)).toMatch(/^With the crank at 15°: Ten times the speed/);
    expect(speedObservation(fast, 100, 10)).toBe('Ten times the speed, a hundred times the torque: 0.00913 N·m at 10 rad/s, 0.913 N·m at 100 rad/s.');
    expect(speedObservation(fast, 50, 10)).toBe('5 times the speed, 25 times the torque: 0.00913 N·m at 10 rad/s, 0.228 N·m at 50 rad/s.');
    expect(speedObservation({ ...fast, load: true }, 100, 10)).toMatch(/^0\.\d+ N·m at 10 rad\/s; 1\.45 N·m at 100 rad\/s\.$/);
    expect(speedObservation({ ...fast, plane: 'vertical' }, 10)).toMatch(/holds back with 0\.0142 N·m/);
  });
  it('activity 3', () => {
    expect(turnObservation(turnOf(params))).toBe('The crank has to push up to 1.81 N·m and hold back up to 2.95 N·m. Over a whole turn the two balance.');
    expect(cursorObservation({ ...fast, thetaDeg: 15 })).toBe('At 15°, the crank holds back with 2.95 N·m.');
    expect(playbackLabel(100)).toBe('Slowed: one turn takes 8 s here. At 100 rad/s the real turn takes 0.0628 s.');
  });
  it('the text alternative', () => {
    expect(stateSentence(fast)).toBe('Crank at 90°. Pin A carries 52.5 N; the crank needs 0.913 N·m counter-clockwise.');
  });
});

/** A fixture's size of a force, by the fixture's id and the pin. */
const forceOf = (id: string, pin: string) => (file.fixtures as unknown as { id: string; expected: Record<string, { value: number }> }[]).find((f) => f.id === id)!.expected[`${pin}size`]!.value;
const PINS = ['F12', 'F32', 'F43', 'F14'] as const;

describe('the cases a solved problem opens in the Experiment', () => {
  it('are the inputs those problems are solved with', () => {
    for (const id of ['P001', 'P002', 'P005', 'P006'] as const) {
      const c = LAB_CASES[id];
      expect(paramsOf(c), id).toEqual(CASES[id].params);
      expect(c.thetaDeg, id).toBe(CASES[id].thetaDeg);
      expect(labCaseOf(id), id).toBe(id);
    }
    // A practice problem that is not an Experiment case, a question and nonsense open nothing.
    expect(['P003', 'P004', 'P101', 'x', null].map(labCaseOf)).toEqual([null, null, null, null, null]);
  });
  it('are described as they stood when opened', () => {
    expect(labCaseWords('P002')).toBe('Opened from Worked example 2. At the start the linkage stood upright, turning at 10 rad/s, with the crank at 90° and no load.');
    expect(labCaseWords('P005')).toBe('Opened from Worked example 3. At the start the linkage lay flat, turned very slowly, with the crank at 90° and a load of 1.5 N·m on the rocker.');
    expect(labCaseWords('P006')).toContain('Opened from Practice 3.');
  });
});

describe('the pin forces at the three speeds', () => {
  const rows = (s: Settings) => speedPinRows(s);
  it('are the four pins at 10, 50 and 100 rad/s', () => {
    // Flat and unloaded the forces grow with the square of the speed from the fixture at 100 rad/s; the force at A has its own fixture at each.
    expect(rows(fast)).toEqual([10, 50, 100].map((w) => [String(w), ...PINS.map((p) => sig(forceOf('D10-F2', p) * (w / 100) ** 2))]));
    expect(rows(fast).map((r) => r[2])).toEqual(['D10-F5-10', 'D10-F5-50', 'D10-F5-100'].map((id) => sig(forceOf(id, 'F32'))));
  });
  it('follow the load and the plane on the stage', () => {
    const withLoad = rows({ ...fast, load: true })[1]!;
    for (const [i, p] of [[1, 'F12'], [3, 'F43'], [4, 'F14']] as const) expect(withLoad[i], p).toBe(sig(forceOf('D10-F11', p)));
    expect(rows({ ...fast, plane: 'vertical' })[0]).toEqual(['10', ...PINS.map((p) => sig(forceOf('D10-F8-1', p)))]);
  });
});

describe('the table at every degree of the turn', () => {
  it('has 361 rows, with the greatest and least torque of the 1° grid', () => {
    const turnOfFixture = (file.fixtures as unknown as { id: string; expected: Record<string, { value: number }> }[]).find((f) => f.id === 'D10-F6')!.expected;
    const rows = tableRows(params, 1);
    expect(rows).toHaveLength(361);
    expect(rows.map((r) => r[0]).slice(0, 3)).toEqual(['0', '1', '2']);
    expect(rows[360]![0]).toBe('360');
    expect(rows[329]![1]).toBe(sig(turnOfFixture.grid360greatest!.value));
    expect(rows[15]![1]).toBe(sig(turnOfFixture.grid360least!.value));
    expect(rows.filter((_, i) => i % 30 === 0)).toEqual(tableRows(params));
  });
});

describe('the values the model is using', () => {
  const reference = (file.fixtures as unknown as { id: string; inputs: Record<string, number> }[]).find((f) => f.id === 'D10-F2')!.inputs;
  const listed = (s: Settings) => Object.fromEntries(inputRows(paramsOf(s)));
  it('are the inputs of the reference case at 100 rad/s', () => {
    const rows = listed(fast);
    const mm = ['crankM', 'couplerM', 'rockerM', 'frameM'].map((k) => Math.round(reference[k]! * 1000));
    expect(rows['Crank, coupler, rocker, frame']).toBe(`${mm.join(', ')} mm`);
    expect(rows['Crank speed ω₂']).toBe(`${reference.crankSpeedRadPerS} rad/s (955 rev/min)`);
    expect(rows['Crank mass m₂, at O₂']).toBe('0.15 kg');
    for (const [name, link] of [['Coupler mass m₃ and inertia I₃ about G₃', 'coupler'], ['Rocker mass m₄ and inertia I₄ about G₄', 'rocker']] as const) {
      const [kg, inertia] = rows[name]!.split(', ');
      expect(Number(kg!.replace(' kg', '')), link).toBe(reference[`${link}MassKg`]);
      expect(Number(inertia!.replace(' kg·m²', '')), link).toBeCloseTo(reference[`${link}InertiaKgM2`]!, 7);
    }
    expect([rows.Plane, rows['Load couple M₄ on the rocker']]).toEqual(['horizontal: the weights do not act', 'none']);
  });
  it('follow the load and the plane', () => {
    const rows = listed({ ...fast, load: true, plane: 'vertical' });
    expect([rows.Plane, rows['Load couple M₄ on the rocker']]).toEqual(['vertical: the weights act', '1.5 N·m clockwise']);
  });
});
