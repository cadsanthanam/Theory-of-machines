// D06 view: the readouts, plots, drawing and words come from the model and agree with the independent fixtures.
import { describe, expect, it, vi } from 'vitest';
import file from '../draft/fixtures.json';
import { D06_PRESET } from '../model';
import type { D06Params } from '../model';
import {
  CONTROLS, EXPLORE_KEYS, INERTIA_STEPS_KGM2, PRESETS, TABLE_HEAD, THICKNESS_STEPS_MM, anglePlot, cursorMaxS, cursorRows, decimalsFor, energyBars, fig, moreObservation, moreReadouts, observation, paramsOf, pressPose,
  read, reading, readouts, sig, slowdownRows, speedPlot, stallInertia, stallParams, stateSentence, tableRows, textsOf,
  axesOf, changedInputs, compareRows, drawable, holesWords, playRate, roundRange, slowdownPlot,
} from '../view';
import { energyWords, motorFollows, motorNote, speedWords, torqueWords } from '../Plots';

// Several tests here build the plots of many cases, each some hundreds of model queries; on a loaded machine one can pass the 5 s default.
vi.setConfig({ testTimeout: 30_000 });

type Fixture = { id: string; expected: Record<string, unknown> };
function value(id: string, path: string): number {
  let node: unknown = (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D06-' + id)!.expected;
  for (const step of path.split('.')) node = (node as Record<string, unknown>)[step];
  if (node && typeof node === 'object') node = (node as { value: unknown }).value;
  if (typeof node !== 'number') throw new Error(`${id} has no ${path}`);
  return node;
}
const RPM = Math.PI / 30, DEG = Math.PI / 180;
const shown = (p: D06Params) => Object.fromEntries(readouts(p).map((r) => [r.id, r.value]));
const P = paramsOf(PRESETS[1]);
const WEAK = paramsOf({ ...PRESETS[1], motorW: 500 }), STRONG = paramsOf({ ...PRESETS[1], motorW: 1000 });

describe('rounding', () => {
  it('writes four figures and a true minus sign', () => {
    expect([sig(1357.168), sig(-1275.738), sig(0.0997371), fig(-0.0001, 2)]).toEqual(['1357', '−1276', '0.09974', '0.00']);
    expect([decimalsFor(1357.168), decimalsFor(0.06), decimalsFor(312), decimalsFor(2.25), decimalsFor(15.957936)]).toEqual([0, 2, 0, 2, 2]);
  });
});

describe('the Experiment', () => {
  it('reads the preset as the reference does', () => {
    expect(PRESETS[1]).toEqual(PRESETS[2]);
    expect(P).toMatchObject({ inertiaKgM2: 16, cycleTimeS: 2, operation: D06_PRESET.operation });
    const s = shown(P);
    expect(s.energy).toBe(sig(value('F1', 'energyPerOperationJ')));
    expect(s.power).toBe(sig(value('F1', 'motorPowerW')));
    expect(s.share).toBe(sig(value('F1', 'flywheelEnergyJ')));
    expect(s.before).toBe(sig(value('F1', 'experimentInitialState.speedBeforeRadS') / RPM));
    expect(s.after).toBe(sig(value('F1', 'experimentInitialState.speedAfterRadS') / RPM));
    expect(stateSentence(P)).toBe('');
  });
  it('gives each speed in rev/min and in rad/s side by side', () => {
    const also = (p: D06Params) => Object.fromEntries([...readouts(p), ...moreReadouts(p), ...cursorRows(p, 0)].filter((r) => r.also).map((r) => [r.id, [r.value, r.also]]));
    const both = (radS: number) => [sig(radS / RPM), `${sig(radS)} rad/s`];
    const before = value('F1', 'experimentInitialState.speedBeforeRadS'), after = value('F1', 'experimentInitialState.speedAfterRadS');
    expect(also(P)).toEqual({ before: both(before), after: both(after), highest: both(before), lowest: both(after), speed: both(before) });
    expect(also(WEAK)).toEqual({});
  });
  it('says by how much a motor too small falls short, and only then', () => {
    const short = (p: D06Params) => moreReadouts(p).find((r) => r.id === 'short');
    expect(short(WEAK)).toMatchObject({ value: sig(value('F4', 'shortfallJ')), unit: 'J' });
    expect([short(P), short(STRONG), short(stallParams())]).toEqual([undefined, undefined, undefined]);
  });
  it('writes out a spare motor’s line where the plot alone does not tell it from the pulse', () => {
    expect(motorNote(anglePlot(P)!)).toBeNull();
    const stops = anglePlot(STRONG)!;
    expect(motorFollows(stops)).toBe(false);
    expect(motorNote(stops)).toBe(`Dashed, the motor: ${sig(value('F25', 'motorTorqueNm'))} N·m up to ${sig(value('F25', 'motorStopsAtAngleRad') / DEG)}°, then nothing. Solid, the punch: ${sig(value('F1', 'pulseTorqueNm'))} N·m up to ${sig(value('F1', 'punchAngleRad') / DEG)}°.`);
    const follows = anglePlot(paramsOf({ ...PRESETS[1], thicknessMm: 4, holesPerMinute: 10, motorW: 3000 }))!;
    expect(motorFollows(follows)).toBe(true);
    expect(motorNote(follows)).toContain('lies on the solid punch line');
  });
  it('draws the three bars on one scale', () => {
    const b = energyBars(P)!;
    expect(b.maxJ).toBeCloseTo(value('F1', 'energyPerOperationJ'), 6);
    expect(b.bars.map((x) => sig(x.valueJ))).toEqual(['1357', sig(value('F1', 'motorEnergyDuringOperationJ')), sig(value('F1', 'flywheelEnergyJ'))]);
  });
  it('draws the torques and the stored energy against the flywheel angle', () => {
    const p = anglePlot(P)!;
    expect(p.spanDeg).toBeCloseTo(3240, 6);
    expect(p.ticksDeg).toHaveLength(10);
    expect(p.punchDeg[1]).toBeCloseTo(value('F1', 'punchAngleRad') / DEG, 6);
    expect(Math.max(...p.punch.map((x) => x.value))).toBeCloseTo(value('F1', 'pulseTorqueNm'), 6);
    expect(p.motor.map((x) => x.value)).toEqual([p.motor[0]!.value, p.motor[0]!.value]);
    expect(Math.min(...p.energy.map((x) => x.value))).toBeCloseTo(value('F1', 'lowestStoredEnergyJ'), 6);
    expect(p.energy[0]!.value).toBeCloseTo(0, 6);
    expect(p.energy.at(-1)!.value).toBeCloseTo(0, 6);
    expect(p.torqueRange.max).toBeGreaterThan(400);
    expect(anglePlot(WEAK)).toBeNull();
  });
  it('draws the speed against time over one cycle', () => {
    const p = speedPlot(P)!;
    expect(p.endS).toBeCloseTo(2, 9);
    expect(p.punchS[1]).toBeCloseTo(value('F1', 'punchTimeS'), 9);
    expect(p.points[0]!.s).toBe(0);
    expect(p.points.at(-1)!.s).toBeCloseTo(2, 9);
    for (let i = 1; i < p.points.length; i++) expect(p.points[i]!.s).toBeGreaterThanOrEqual(p.points[i - 1]!.s - 1e-9);
    expect(p.bandRevMin.min).toBeCloseTo(value('F1', 'experimentInitialState.speedAfterRadS') / RPM, 4);
    expect(p.bandRevMin.max).toBeCloseTo(value('F1', 'experimentInitialState.speedBeforeRadS') / RPM, 4);
    expect(p.stop).toBeNull();
    expect(speedPlot(STRONG)!.endS).toBeCloseTo(value('F25', 'cycleTimeS'), 2);
    expect(speedPlot(WEAK)).toBeNull();
  });
  it('ends the speed curve where the flywheel stops', () => {
    const p = speedPlot(stallParams())!;
    expect(stallInertia()).toBeCloseTo(value('F1', 'inertiaKgM2') * 0.15, 9);
    expect(p.stop!.label).toBe('stops here');
    expect(p.stop!.s).toBeCloseTo(value('F3', 'stallTimeS'), 6);
    expect(p.points.at(-1)!.revMin).toBeCloseTo(0, 6);
    expect(cursorMaxS(stallParams())).toBeCloseTo(value('F3', 'stallTimeS'), 6);
    expect(shown(stallParams()).after).toBe('—');
    expect(stateSentence(stallParams())).toContain('stops before the hole is through');
  });
  it('reads the flywheel at a time', () => {
    const half = reading(P, value('F1', 'punchTimeS') / 2)!;
    const before = value('F1', 'experimentInitialState.speedBeforeRadS'), after = value('F1', 'experimentInitialState.speedAfterRadS');
    expect(half.speedRevMin).toBeCloseTo((before + after) / 2 / RPM, 6);
    expect(half.pose.punching).toBe(true);
    expect(reading(P, 1)!.pose.punching).toBe(false);
    expect(cursorRows(P, 0)[2]!.value).toBe(sig(before / RPM));
    expect(cursorMaxS(P)).toBeCloseTo(2, 9);
    expect(reading(WEAK, 0)).toBeNull();
  });
  it('draws the ram once down and up for each turn of the crank, through the plate during the punch', () => {
    const turns = 9, punch = value('F1', 'punchAngleRad');
    expect(pressPose(P, 0).ramBelowPlateMm).toBeCloseTo(0, 9);
    expect(pressPose(P, punch).ramBelowPlateMm).toBeCloseTo(12, 9);
    expect(pressPose(P, 2 * Math.PI * turns - 1e-9).ramBelowPlateMm).toBeCloseTo(0, 6);
    const travel = Array.from({ length: 361 }, (_, i) => pressPose(P, (i / 360) * 2 * Math.PI * turns).ramBelowPlateMm);
    expect(Math.max(...travel) - Math.min(...travel)).toBeCloseTo(100, 0);
  });
  it('lists the table at each turn and at the end of the punch', () => {
    const rows = tableRows(P);
    expect(TABLE_HEAD).toHaveLength(rows[0]!.length);
    expect(rows).toHaveLength(11);
    expect(rows[1]).toEqual([fig(value('F1', 'punchTimeS'), 3), fig(value('F1', 'punchAngleRad') / DEG, 1), rows[1]![2], sig(value('F1', 'lowestStoredEnergyJ')), sig(value('F1', 'experimentInitialState.speedAfterRadS') / RPM)]);
    expect(rows.at(-1)![0]).toBe('2.000');
    expect(tableRows(stallParams()).length).toBeGreaterThan(1);
    expect(tableRows(WEAK)).toEqual([]);
  });
  it('lists the speed at the start of each hole for a motor too small', () => {
    const s = slowdownRows(WEAK)!;
    expect(s.holes).toBe(value('F4', 'holesBeforeStoppingFromSizedSpeed'));
    expect(s.rows).toHaveLength(s.holes + 1);
    expect(s.rows[0]![0]).toBe('1');
    expect(slowdownRows(P)).toBeNull();
    expect(stateSentence(WEAK)).toContain('motor gives less energy');
    expect(shown(WEAK).before).toBe('—');
    expect(Object.fromEntries(moreReadouts(WEAK).map((r) => [r.id, r.value])).most).toBe(sig(60 * value('F4', 'fastestSteadyRatePerS')));
  });
  it('gives the sentence of the model for a plate thicker than the hole', () => {
    const p = paramsOf({ ...PRESETS[1], holeMm: 10, thicknessMm: 20 });
    expect(stateSentence(p)).toContain('at least as wide as the plate is thick');
    expect(energyBars(p)).toBeNull();
  });
});

describe('the controls', () => {
  it('keeps the rest of the controls for Explore', () => {
    expect(EXPLORE_KEYS).toEqual(['holeMm', 'strengthMPa', 'holesPerMinute', 'motorW']);
    for (const s of THICKNESS_STEPS_MM) expect(s).toBeLessThanOrEqual(CONTROLS.thicknessMm.max);
    for (const i of INERTIA_STEPS_KGM2) expect(i).toBeGreaterThanOrEqual(CONTROLS.inertiaKgM2.min);
  });
  it('reads back what it writes, and an empty motor box is the motor just big enough', () => {
    for (const s of [PRESETS[1], { ...PRESETS[1], motorW: 500 }]) expect(read(textsOf(s), s).settings).toEqual(s);
    expect(read({ ...textsOf(PRESETS[1]), motorW: '' }, { ...PRESETS[1], motorW: 500 }).settings!.motorW).toBeNull();
  });
  it('refuses a value out of range or not a number', () => {
    const bad = read({ ...textsOf(PRESETS[1]), inertiaKgM2: '50', holeMm: 'wide' }, PRESETS[1]);
    expect(bad.settings).toBeNull();
    expect(bad.errors).toEqual({ inertiaKgM2: 'Enter a value from 1 to 40.', holeMm: 'Enter a number.' });
  });
});

describe('the words of the activities', () => {
  it('quotes the reference in the first activity', () => {
    const text = observation(1);
    for (const part of [`${sig(value('F1', 'energyPerOperationJ'))} J`, `${sig(value('F1', 'motorEnergyDuringOperationJ'))} J`, `${sig(value('F1', 'flywheelEnergyJ'))} J`, '0.12 s', '1.88 s']) expect(text).toContain(part);
    const more = moreObservation(1);
    for (const part of [`${sig(value('F1', 'motorPowerW'))} W`, '11.31 kW', `${value('F4', 'holesBeforeStoppingFromSizedSpeed')} holes`, `${fig(value('F25', 'motorStopsAtAngleRad') / DEG, 0)}°`, `${fig(value('F25', 'idleTimeS'), 3)} s`, `${fig(value('F25', 'cycleTimeS'), 3)} s`]) expect(more).toContain(part);
  });
  it('quotes the reference in the second activity', () => {
    const text = observation(2);
    expect(text).toContain('603.2, 1357, 2413 and 3770 J');
    expect(text).toContain('0.04527, 0.09974, 0.1735 and 0.2653');
    expect(text).toContain('305.8 down to 234.2 rev/min');
    expect(moreObservation(2)).toContain('150.8 kN at 8 mm to 377.0 kN');
    expect(moreObservation(2)).toContain('301.6 W to 1885 W');
  });
  it('quotes the reference in the third activity', () => {
    const text = observation(3);
    expect(text).toContain('0.09974, 0.1995, 0.3989, 0.7979 and 1.596');
    expect(text).toContain('485.4 down to 54.57 rev/min');
    expect(text).toContain(`${sig(value('F1', 'smallestInertiaAtThisSpeedKgM2'))} kg·m²`);
    expect(moreObservation(3)).toContain(`${sig(value('F3', 'smallestInertiaKgM2') * 0.75)} kg·m²`);
    expect(moreObservation(3)).toContain(`${fig(value('F3', 'stallAngleRad') / DEG, 1)}°`);
    expect(moreObservation(3)).toContain('75 % of the way');
  });
});

describe('what the screens add', () => {
  it('names the flywheel turn and the crank angle at the cursor', () => {
    const rows = Object.fromEntries(cursorRows(P, 1).map((r) => [r.id, r.value]));
    expect(rows.turn).toBe('5 of 9');
    expect(Number(rows.crank)).toBeCloseTo(Number(rows.angle) / 9, 1);
    expect(cursorRows(P, 2).find((r) => r.id === 'turn')!.value).toBe('9 of 9');
  });
  it('holds the axes of an activity wide enough for every value its control reaches', () => {
    // The axes of an activity are one value: work them out once, not once for every step of its control.
    const axes = axesOf(2), flywheelAxes = axesOf(3);
    for (const s of THICKNESS_STEPS_MM) {
      const p = paramsOf({ ...PRESETS[2], thicknessMm: s }), band = speedPlot(p)!.bandRevMin;
      expect(anglePlot(p)!.torqueRange.max).toBeLessThanOrEqual(axes.torque!.max);
      expect(anglePlot(p)!.energyRange.min).toBeGreaterThanOrEqual(axes.energy!.min);
      expect(band.min).toBeGreaterThanOrEqual(axes.speed!.min);
      expect(band.max).toBeLessThanOrEqual(axes.speed!.max);
    }
    for (const i of INERTIA_STEPS_KGM2) {
      const band = speedPlot(paramsOf({ ...PRESETS[3], inertiaKgM2: i }))!.bandRevMin;
      expect(band.min).toBeGreaterThanOrEqual(flywheelAxes.speed!.min);
      expect(band.max).toBeLessThanOrEqual(flywheelAxes.speed!.max);
    }
    expect(roundRange(256.5, 283.5)).toEqual({ min: 250, max: 290 });
    expect(roundRange(0, 100, 0).min).toBe(0);
  });
  it('names the changed input and puts the two runs side by side', () => {
    const thicker = { ...PRESETS[2], thicknessMm: 16 };
    expect(changedInputs(PRESETS[2], thicker)).toBe('Changed: Plate thickness: 12 mm → 16 mm.');
    expect(changedInputs(PRESETS[2], PRESETS[2])).toBe('No input has changed.');
    expect(changedInputs({ ...PRESETS[2], motorW: 500 }, PRESETS[2])).toContain('500 W → just big enough');
    const rows = compareRows(P, paramsOf(thicker));
    expect(rows[0]).toEqual(['Energy of one hole', `${sig(value('F1', 'energyPerOperationJ'))} J`, '2413 J']);
  });
  it('steps down hole by hole with a motor too small, and draws nothing else for it', () => {
    const s = slowdownPlot(WEAK)!;
    expect(s.holes).toBe(value('F4', 'holesBeforeStoppingFromSizedSpeed'));
    expect(s.cut).toBe(false);
    expect(s.starts).toHaveLength(s.holes + 1);
    expect(s.steps).toHaveLength(2 * s.holes + 1);
    for (let i = 1; i < s.starts.length; i++) expect(s.starts[i]![1]).toBeLessThan(s.starts[i - 1]![1]);
    expect(slowdownPlot(P)).toBeNull();
    expect([drawable(P), drawable(stallParams()), drawable(WEAK)]).toEqual([true, true, false]);
    expect(playRate(PRESETS[1]) * 8).toBeCloseTo(2, 12);
  });
});

describe('a motor with power to spare', () => {
  // 12 kW is above the 400 N·m pulse at 30 holes a minute: the motor follows the punch.
  const follows = paramsOf({ ...PRESETS[1], motorW: 12000 }), idles = paramsOf({ ...PRESETS[1], motorW: 1000 });
  it('says what the motor gives in the text of the torque plot', () => {
    const pulse = `${sig(value('F1', 'pulseTorqueNm'))} N·m`;
    expect(torqueWords(anglePlot(P)!)).toContain(`the motor gives ${sig(value('F1', 'motorTorqueNm'))} N·m.`);
    expect(torqueWords(anglePlot(idles)!)).toContain(`the motor gives ${sig(value('F25', 'motorTorqueNm'))} N·m until the flywheel is full again, then nothing.`);
    const followed = torqueWords(anglePlot(follows)!);
    expect(followed).toContain(`flat pulse of ${pulse}`);
    expect(followed).toContain('gives the same torque as the punch asks');
    expect(followed).not.toContain('gives 0 N·m');
  });
  it('says that the stored energy and the speed stay as they are when the motor follows the punch', () => {
    expect(shown(follows).share).toBe('0');
    expect(energyWords(anglePlot(follows)!)).toContain('stays at zero');
    expect(energyWords(anglePlot(P)!)).toContain(`${sig(value('F1', 'lowestStoredEnergyJ'))} J`);
    expect(speedWords(speedPlot(follows)!)).toContain('It stays at 270.0 rev/min.');
    expect(speedWords(speedPlot(P)!)).toContain('and then climbs back');
  });
  it('prints no rounding residue where the stored energy is back to nothing', () => {
    for (const p of [P, idles, paramsOf({ ...PRESETS[1], thicknessMm: 4, holeMm: 10, holesPerMinute: 10, inertiaKgM2: 1 })]) {
      const rows = tableRows(p);
      expect(rows.at(-1)![3]).toBe('0');
      expect(rows.flat().join()).not.toMatch(/0\.000000/);
      expect(cursorRows(p, cursorMaxS(p)).find((r) => r.id === 'energy')!.value).toBe('0');
      expect(anglePlot(p)!.energy.filter((e) => e.value !== 0 && Math.abs(e.value) < 1e-6)).toEqual([]);
    }
  });
  it('gives the motor’s torque under More', () => {
    expect(Object.fromEntries(moreReadouts(P).map((r) => [r.id, r.value])).motorTorque).toBe(sig(value('F1', 'motorTorqueNm')));
  });
});

describe('a motor too small, in words', () => {
  it('counts no hole, one hole and more in good English', () => {
    expect([holesWords(0), holesWords(1), holesWords(17)]).toEqual(['stops in the first hole', 'punches 1 hole and stops in the next one', 'punches 17 holes and stops in the next one']);
  });
});
