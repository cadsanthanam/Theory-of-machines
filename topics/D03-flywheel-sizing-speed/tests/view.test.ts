// D03 view: what the screens will show, checked against draft/fixtures.json (which the model did not write).
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  ALLOWED_STEPS, CONTROLS, CURVE_CHOICES, ENGINE_NOTE, FASTEST_DEG, INERTIA_STEPS, LIGHT_INERTIA, PRESETS, SIZED_INERTIA, TABLE_HEAD, TOO_LIGHT_STEPS,
  angleLabel, axesOf, completed, cursorRows, decimalsFor, energyPlot, fig, flywheelPose, gapSentence, inertiaStep, moreObservation, moreReadouts, observation, paramsOf,
  rangeAround, read, readingAt, readouts, runOf, sig, signed, sizingOf, speedPlot, stateSentence, tableRows, textsOf, ticksOf, tracedTo,
} from '../view';
import type { Settings } from '../view';
import type { D03Run } from '../model';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const fixture = (id: string) => fixtures.find((c) => c.id === 'D03-' + id)!;
function value(id: string, path: string): number {
  let node: unknown = fixture(id).expected;
  for (const step of path.split('.')) node = (node as Record<string, unknown>)[step];
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  if (typeof node !== 'number') throw new Error(`${id} has no ${path}`);
  return node;
}
const DEG = Math.PI / 180, RPM = Math.PI / 30;
const revMin = (id: string, path: string) => value(id, path) / RPM;

describe('the settings of the activities', () => {
  it('takes the flywheels and the angle from the model, at the values of the reference', () => {
    expect(SIZED_INERTIA).toBeCloseTo(value('F1', 'inertiaKgM2'), 9);
    expect(LIGHT_INERTIA).toBeCloseTo(fixture('F2b').inputs.inertiaKgM2 as number, 9);
    expect(FASTEST_DEG).toBeCloseTo(value('F2a', 'speedMaxAngleRad') / DEG, 6);
    expect(PRESETS[1]).toMatchObject({ curve: 'formula', statement: 'midpoint', inertiaKgM2: 20, speedRevMin: 300 });
    expect(PRESETS[3]).toMatchObject({ statement: 'at-angle', inertiaKgM2: 12, speedRevMin: 90, angleDeg: FASTEST_DEG });
    expect(paramsOf(PRESETS[1]).speed).toEqual({ kind: 'midpoint', speedRadS: 300 * RPM });
    expect(paramsOf(PRESETS[3]).speed).toEqual({ kind: 'at-angle', angleRad: FASTEST_DEG * DEG, speedRadS: 90 * RPM });
  });
  it('keeps every step inside the limits of its control', () => {
    for (const v of [...INERTIA_STEPS, ...TOO_LIGHT_STEPS]) { expect(v).toBeGreaterThanOrEqual(CONTROLS.inertiaKgM2.min); expect(v).toBeLessThanOrEqual(CONTROLS.inertiaKgM2.max); }
    for (const v of ALLOWED_STEPS) { expect(v).toBeGreaterThanOrEqual(CONTROLS.allowedPct.min); expect(v).toBeLessThanOrEqual(CONTROLS.allowedPct.max); }
    expect([inertiaStep(0.5), inertiaStep(1), inertiaStep(20)]).toEqual([0.1, 1, 1]);
    expect(CURVE_CHOICES.map(([k]) => k)).toEqual(['formula', 'lines', 'engine']);
  });
});

describe('text of numbers', () => {
  it('shows four figures with a true minus sign', () => {
    expect(fig(-12.3456, 2)).toBe('−12.35');
    expect(fig(-0.0001, 2)).toBe('0.00');
    expect([sig(424.51106), sig(0.0215059819), sig(10612.7767), sig(1e-12)]).toEqual(['424.5', '0.02151', '10613', '0']);
    expect([signed(5), signed(-5), signed(0)]).toEqual(['+5.000', '−5.000', '0']);
    expect(decimalsFor(21.5)).toBe(2);
  });
});

describe('readouts', () => {
  it('shows the four quantities of the sized flywheel', () => {
    const rows = readouts(runOf(PRESETS[2]));
    expect(rows).toEqual([
      ['Fluctuation of energy', `${value('F1', 'fluctuationOfEnergyJ').toFixed(1)} J`],
      ['Coefficient of fluctuation of speed', value('F2a', 'coefficientOfFluctuationOfSpeed').toFixed(5)],
      ['Highest speed', `${revMin('F2a', 'speedMaxRadS').toFixed(1)} rev/min`],
      ['Lowest speed', `${revMin('F2a', 'speedMinRadS').toFixed(1)} rev/min`],
    ]);
  });
  it('shows the time average, the cycle time and the energy held further down', () => {
    const rows = Object.fromEntries(moreReadouts(runOf(PRESETS[2])));
    expect(rows['Time for one cycle']).toBe(`${value('F2a', 'cycleTimeS').toFixed(4)} s`);
    expect(rows['Time average compared with the middle speed']).toBe(`${fig(100 * value('F2a', 'timeMeanLessMidpointShare'), 4)} %`);
    expect(rows['Energy the flywheel holds at the middle speed']).toBe(`${value('F1', 'flywheelEnergyAtMidJ').toFixed(0)} J`);
  });
  it('leaves the smallest flywheel out while it would answer a guess', () => {
    expect(moreReadouts(runOf(PRESETS[3])).map(([k]) => k)).toContain('The flywheel must have more than');
    expect(moreReadouts(runOf(PRESETS[3]), false).map(([k]) => k)).toEqual(moreReadouts(runOf(PRESETS[3])).map(([k]) => k).filter((k) => k !== 'The flywheel must have more than'));
  });
  it('says at what speed the rig’s torque curve was worked out', () => {
    expect(ENGINE_NOTE).toContain(`${((fixture('F7').inputs as { energy: { curve: { engine: { crankSpeedRadS: number } } } }).energy.curve.engine.crankSpeedRadS / RPM).toFixed(1)} rev/min`);
  });
  it('says why there is no speed where the flywheel is too light or stops', () => {
    const light: Settings = { ...PRESETS[1], inertiaKgM2: 0.1 };
    expect(runOf(light).status).toBe('infeasible');
    expect(readouts(runOf(light))[2]![1]).toContain('flywheel');
    expect(stateSentence(runOf(light))).toBe(runOf(light).diagnostics[0]!.message);
    expect(moreReadouts(runOf(light)).map(([k]) => k)).not.toContain('Time for one cycle');
    const stalled: Settings = { ...PRESETS[3], inertiaKgM2: TOO_LIGHT_STEPS[1] };
    expect(stateSentence(runOf(stalled))).toMatch(/The machine stops\.$/);
    expect(readouts(runOf(stalled))[2]![1]).toMatch(/runs out/);
  });
  it('gives the band of the sized flywheel for the allowed change', () => {
    const rows = sizingOf(PRESETS[1]);
    expect(rows[0]).toEqual(['Inertia for 2 % in total', `${value('F1', 'inertiaKgM2').toFixed(2)} kg·m²`]);
    expect(rows[1]![1]).toBe('297.0 rev/min');
    expect(rows[2]![1]).toBe('303.0 rev/min');
    expect(stateSentence(runOf(PRESETS[2]))).toBe('The speed runs from 297.0 to 303.0 rev/min in each cycle.');
  });
});

describe('readings at an angle', () => {
  const run = completed(PRESETS[2]);
  it('reads the fastest and the slowest points of the reference', () => {
    const top = readingAt(run, value('F2a', 'speedMaxAngleRad') / DEG), bottom = readingAt(run, value('F2a', 'speedMinAngleRad') / DEG);
    expect(top.speedRadS).toBeCloseTo(value('F2a', 'speedMaxRadS'), 9);
    expect(bottom.speedRadS).toBeCloseTo(value('F2a', 'speedMinRadS'), 9);
    expect(readingAt(run, 0).energyJ).toBeCloseTo(0, 9);
    expect(readingAt(run, 360).timeS).toBeCloseTo(value('F2a', 'cycleTimeS'), 9);
    expect(readingAt(run, 360).energyJ).toBeCloseTo(0, 9);
  });
  it('writes the cursor values, with the estimate only when asked', () => {
    expect(cursorRows(run, 0, false).map(([k]) => k)).toEqual(['Crank angle', 'Stored energy', 'Speed']);
    expect(cursorRows(run, 0, true).at(-1)![0]).toBe('Estimate, approximate');
    const stalled = runOf({ ...PRESETS[3], inertiaKgM2: 8 }).data as D03Run;
    expect(cursorRows(stalled, 300, false).at(-1)![1]).toBe('the machine has stopped');
    expect(cursorRows(stalled, 0, false).at(-1)![1]).toBe('not reached');
  });
  it('lists the angles of the table', () => {
    const rows = tableRows(run);
    expect(rows[0]).toHaveLength(TABLE_HEAD.length);
    expect(rows.length).toBeGreaterThanOrEqual(37);
    expect(rows.at(-1)![0]).toBe('360.0');
    expect(tableRows(runOf({ ...PRESETS[3], inertiaKgM2: 8 }).data as D03Run).some((r) => r[2] === 'stopped')).toBe(true);
  });
});

describe('plots and drawing', () => {
  const run = completed(PRESETS[2]);
  it('draws the stored energy with its highest and lowest points', () => {
    const plot = energyPlot(run);
    expect(plot.spanDeg).toBeCloseTo(360, 9);
    expect(plot.energy[0]).toEqual({ deg: 0, value: expect.closeTo(0, 9) });
    expect(plot.energy.at(-1)!.deg).toBeCloseTo(360, 9);
    const high = plot.markers.filter((m) => m.kind === 'high'), low = plot.markers.filter((m) => m.kind === 'low');
    expect([high.length, low.length]).toEqual([2, 2]);
    expect(high[0]!.deg).toBeCloseTo(value('F2a', 'speedMaxAngleRad') / DEG, 6);
    expect(low[0]!.deg).toBeCloseTo(value('F2a', 'speedMinAngleRad') / DEG, 6);
    expect(plot.y.min).toBeLessThanOrEqual(Math.min(...plot.energy.map((p) => p.value)));
    expect(plot.alt).toContain('at 81.12° and 261.1°');
  });
  it('traces the curves only as far as the cursor has been, without the fastest and slowest lines', () => {
    const plot = speedPlot(run), traced = tracedTo(plot, 40);
    expect(traced.markers).toEqual([]);
    for (const pieces of [traced.exact, traced.estimate, traced.gap!.points]) {
      expect(pieces.flat().length).toBeGreaterThan(1);
      expect(Math.max(...pieces.flat().map((p) => p.deg))).toBeLessThanOrEqual(40);
    }
    expect(tracedTo(plot, 0).exact.flat()).toHaveLength(1);
    expect(tracedTo(plot, 360).exact).toEqual(plot.exact);
    expect(traced.band).toEqual(plot.band);
  });
  it('draws the speed, its band, its estimate and the gap', () => {
    const plot = speedPlot(run);
    expect(plot.band!.low).toBeCloseTo(revMin('F2a', 'speedMinRadS'), 9);
    expect(plot.band!.high).toBeCloseTo(revMin('F2a', 'speedMaxRadS'), 9);
    expect(plot.midpoint).toBeCloseTo(300, 9);
    expect(plot.timeMean).toBeCloseTo(revMin('F2a', 'timeMeanSpeedRadS'), 6);
    expect(plot.markers.map((m) => m.label)).toContain('fastest');
    expect(plot.stop).toBeNull();
    expect(plot.exact).toHaveLength(1);
    expect(Math.max(...plot.gap!.points.flat().map((p) => Math.abs(p.value)))).toBeLessThanOrEqual(revMin('F2a', 'largestLinearisedDifferenceRadS') + 1e-9);
    expect(plot.alt).toContain('fastest at 81.12° and 261.1°');
    expect(gapSentence(run)).toContain('0.01500 rev/min away');
  });
  it('ends the curve of a stopped run at nothing', () => {
    const plot = speedPlot(runOf({ ...PRESETS[3], inertiaKgM2: 8 }).data as D03Run);
    expect(plot.stop!.label).toBe('stops here');
    expect(plot.band).toBeNull();
    expect(plot.midpoint).toBeNull();
    expect(plot.y.min).toBeLessThanOrEqual(0);
    expect(plot.alt).toContain('before the turn is complete');
  });
  it('holds the axes still over an activity', () => {
    for (const activity of [1, 2, 3] as const) {
      const axes = axesOf(activity), preset = PRESETS[activity];
      const inertias = activity === 1 ? INERTIA_STEPS : activity === 2 ? [SIZED_INERTIA, LIGHT_INERTIA] : [preset.inertiaKgM2, ...TOO_LIGHT_STEPS];
      for (const inertiaKgM2 of inertias) {
        const plot = speedPlot(runOf({ ...preset, inertiaKgM2 }).data as D03Run, { y: axes.speed });
        expect(plot.y).toEqual(axes.speed);
        for (const p of plot.exact.flat()) { expect(p.value).toBeGreaterThanOrEqual(axes.speed.min - 1e-6); expect(p.value).toBeLessThanOrEqual(axes.speed.max + 1e-6); }
      }
    }
  });
  it('rounds the limits of an axis and labels the turns', () => {
    expect(rangeAround([297, 303])).toEqual({ min: 296, max: 304 });
    expect(rangeAround([5, 5]).min).toBeLessThan(5);
    expect(ticksOf(360)).toHaveLength(13);
    expect(angleLabel(360)).toBe('Crank angle (degrees); one turn');
    expect(angleLabel(720)).toBe('Crank angle (degrees); one cycle of 2.000 turns');
    expect(flywheelPose(90).mark[0]).toBeCloseTo(0, 12);
    expect(flywheelPose(90).mark[1]).toBeCloseTo(1, 12);
  });
  it('draws the other two curves', () => {
    for (const curve of ['lines', 'engine'] as const) {
      const other = completed({ ...PRESETS[1], curve });
      expect(energyPlot(other).energy.length).toBeGreaterThan(100);
      expect(speedPlot(other).band).not.toBeNull();
    }
    expect(completed({ ...PRESETS[1], curve: 'lines' }).fluctuationOfEnergyJ).toBeCloseTo((file.written as Record<string, { value: number }>).sharedLinesSwing!.value, 6);
  });
});

describe('typed values', () => {
  it('keeps the full precision of a value that was not retyped', () => {
    const entry = read(textsOf(PRESETS[3]), PRESETS[3]);
    expect(entry.settings).toEqual(PRESETS[3]);
  });
  it('takes a new value and refuses one out of range or not a number', () => {
    expect(read({ ...textsOf(PRESETS[1]), inertiaKgM2: '5' }, PRESETS[1]).settings!.inertiaKgM2).toBe(5);
    const bad = read({ ...textsOf(PRESETS[1]), inertiaKgM2: '50', speedRevMin: 'fast' }, PRESETS[1]);
    expect(bad.settings).toBeNull();
    expect(bad.errors).toEqual({ inertiaKgM2: 'Use from 0.1 to 40.', speedRevMin: 'Enter a number.' });
  });
});

describe('the words of the activities', () => {
  it('quotes the reference in the first activity', () => {
    const text = observation(1);
    expect(text).toContain(`${value('F1', 'fluctuationOfEnergyJ').toFixed(1)} J`);
    for (const i of [0, 1, 2, 3, 4]) expect(text).toContain(value('F1', `whatIf.${i}.coefficientOfFluctuationOfSpeed`).toPrecision(4));
    expect(text).toContain(`${value('F1', 'inertiaKgM2').toFixed(2)} kg·m²`);
    expect(text).toContain('297.0 and 303.0 rev/min');
    expect(text).toContain('43.01 kg·m²');
    expect(text).toContain(`${value('F1', 'inertiaAtCoefficient004KgM2').toFixed(2)} kg·m²`);
    expect(moreObservation(1)).toContain(`${value('F1', 'inertiaAtCoefficient004KgM2').toFixed(2)} kg·m²`);
  });
  it('quotes the reference in the second activity', () => {
    const text = observation(2);
    expect(text).toContain('fastest at 81.12°');
    expect(text).toContain(`${fig((100 * value('F2a', 'largestLinearisedDifferenceRadS')) / (300 * RPM), 3)} %`);
    expect(text).toContain(`${fig((100 * value('F2b', 'largestLinearisedDifferenceRadS')) / (300 * RPM), 1)} %`);
    expect(moreObservation(2)).toContain(`${fig(-100 * value('F2a', 'timeMeanLessMidpointShare'), 4)} % below`);
    expect(moreObservation(2)).toContain(`${fig(-100 * value('F2b', 'timeMeanLessMidpointShare'), 4)} % below`);
  });
  it('quotes the reference in the third activity', () => {
    const text = observation(3);
    expect(text).toContain('more than 9.558 kg·m²');
    expect(text).toContain('machine stops at 175.9°');
    expect(text).toContain('machine stops at 165.5°');
    expect(text).toContain(`${value('F1', 'fluctuationOfEnergyJ').toFixed(1)} J out`);
    expect(moreObservation(3)).toContain(`${(value('F4', 'stallAngleRad') / DEG).toFixed(1)}°`);
  });
});
