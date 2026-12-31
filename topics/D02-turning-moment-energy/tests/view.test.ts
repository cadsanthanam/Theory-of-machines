// D02 view: the plots, the ledger, the controls and the sentences. Expected numbers come from draft/fixtures.json.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { DEG } from '../../../src/shared/learning/authoring';
import {
  CONTROLS, ENGINE_RIG, LEDGER, LINES_CORNERS, PRESET, angleLabel, axesOf, changedInputs, compareRows, crossingLabels, crossingRows, cursorRows, curveOf, decimalsFor, energyPlot, enginePose, fig, filledLedger, isLoadStep, keysOf,
  ledgerPlot, ledgerReadouts, ledgerRows, netPoints, ledgerView, loadObservation, moreObservation, observation, ordinal, paramsOf, plain, rangeOf, read, readingAt, readouts, runOf, samplesOf, sentencesOf, sig, signed, signedPlain, stateSentence, tableRows, textsOf, ticksOf, torquePlot, scaleSteps,
} from '../view';
import type { AreasCurve } from '../model';

type Value = { value: unknown };
type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, Value> };
const fixture = (id: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D02-' + id)!;
const value = (id: string, key: string) => fixture(id).expected[key]!.value as number;
const list = (id: string, key: string) => fixture(id).expected[key]!.value as number[];
const written = file.written as Record<string, { value: number }>;

describe('numbers on screen', () => {
  it('prints four significant figures with a true minus sign, a plus sign for an energy, and never minus zero', () => {
    expect([sig(424.511), sig(0.067563), sig(-12.2555), sig(1e-12), fig(-0.0004, 2), signed(412.2555), signed(-12.2555), signed(0)]).toEqual(['424.5', '0.06756', '−12.26', '0', '0.00', '+412.3', '−12.26', '0']);
    expect([decimalsFor(6283.19), decimalsFor(10), decimalsFor(0.1061)]).toEqual([0, 2, 4]);
    expect([plain(-90), plain(5.000000000001), signedPlain(330), signedPlain(0)]).toEqual(['−90', '5', '+330', '0']);
  });
  it('runs the same inputs as the reference for each curve of the Experiment', () => {
    expect(paramsOf(PRESET)).toEqual(fixture('F1').inputs);
    expect(curveOf({ ...PRESET, curve: 'lines' })).toEqual(fixture('F3').inputs.curve);
    expect(curveOf({ ...PRESET, curve: 'engine' })).toEqual(fixture('F5').inputs.curve);
    expect(ENGINE_RIG).toEqual((fixture('F5').inputs.curve as { engine: unknown }).engine);
    expect(LEDGER).toEqual(fixture('F4').inputs.curve);
    expect(LINES_CORNERS).toHaveLength(7);
  });
  it('reads out the four quantities of the preset', () => {
    expect(readouts(runOf(PRESET)).map(([, v]) => v)).toEqual(['6283 J', '1000 N·m', '424.5 J', '0.06756']);
    const never = readouts(runOf({ ...PRESET, loadNm: 1600 }));
    expect(never[0]![1]).toBe('6283 J');
    expect(never[2]![1]).toContain('slows down every cycle');
    expect(never[3]![1]).toBe(never[2]![1]);
  });
  it('hides the stored energy at the cursor until it is asked for', () => {
    const run = runOf(PRESET);
    expect(cursorRows(run, 0, false)).toEqual([['Crank angle', '0°'], ['Torque', '850.0 N·m'], ['Load', '1000 N·m']]);
    expect(cursorRows(run, 45, true)[3]).toEqual(['Stored energy', '+200.0 J']);
  });
});

describe('plots', () => {
  const run = runOf(PRESET), torque = torquePlot(run), energy = energyPlot(run);
  it('samples every degree with each crossing as one more', () => {
    const degs = samplesOf(run);
    expect(degs[0]).toBe(0);
    expect(degs.at(-1)).toBeCloseTo(360, 9);
    expect(degs.length).toBe(361 + 4);
    for (const x of list('F1', 'crossingsRad')) expect(degs.some((d) => Math.abs(d - x / DEG) < 1e-6)).toBe(true);
    expect(degs.every((d, i) => i === 0 || d > degs[i - 1]!)).toBe(true);
  });
  it('shades above and below the load line between the crossings', () => {
    // The cycle starts below the line, so there is one stretch at each end as well as the three between.
    expect(torque.areas.map((a) => a.kind)).toEqual(['below', 'above', 'below', 'above', 'below']);
    const edges = list('F1', 'crossingsRad').map((x) => x / DEG);
    expect(torque.areas.slice(1).map((a) => a.fromDeg)).toEqual(edges.map((d) => expect.closeTo(d, 6)));
    for (const a of torque.areas) expect(a.torque.length).toBe(a.load.length);
    expect(torque.load!.every((p) => Math.abs(p.value - 1000) < 1e-9)).toBe(true);
    expect(torque.y.min).toBe(0);
    expect(torque.y.max).toBeGreaterThanOrEqual(written.f1TorqueMax!.value);
    expect(torque.alt).toContain('crosses the load line at 8.884°, 81.12°, 188.9°, 261.1°');
  });
  it('can leave the load line out, and marks the corners of a straight-line curve', () => {
    const lines = torquePlot(runOf({ ...PRESET, curve: 'lines' }), { load: false });
    expect([lines.load, lines.areas, lines.corners.length]).toEqual([null, [], 7]);
    expect(lines.corners[1]).toEqual({ deg: expect.closeTo(60, 9), value: 900 });
  });
  it('marks a high and a low at the crossings and brackets the fluctuation', () => {
    expect(energy.markers.map((m) => m.label)).toEqual(['low', 'high', 'low', 'high']);
    expect(energy.markers.map((m) => m.value)).toEqual((fixture('F1').expected.energyAtCrossingsJ as unknown as Value[]).map((v) => expect.closeTo(v.value as number, 6)));
    expect(energy.bracket).toMatchObject({ label: 'ΔE = 424.5 J' });
    expect(energy.bracket!.toJ - energy.bracket!.fromJ).toBeCloseTo(value('F1', 'fluctuationOfEnergyJ'), 6);
    expect(energy.note).toBe('');
    expect(energy.endJ).toBeCloseTo(0, 6);
    expect(crossingRows(run)[1]).toEqual(['81.12', 'high', '+412.3']);
  });
  it('shows the stored energy falling turn after turn when the load is never met', () => {
    const two = energyPlot(runOf({ ...PRESET, loadNm: 1600 }), { turns: 2 });
    expect(two.bracket).toBeNull();
    expect(two.markers).toEqual([]);
    expect(two.spanDeg).toBeCloseTo(720, 9);
    expect(two.endJ).toBeCloseTo(2 * value('F7', 'netWorkPerCycleJ'), 6);
    expect(two.note).toContain('slows down every cycle');
    expect(two.y.min).toBeLessThanOrEqual(two.endJ);
    expect(two.alt).toContain('each cycle ends 3770 J lower');
  });
  it('holds the axes still over the sliders of the second activity', () => {
    const axes = axesOf(2);
    for (const sin2Nm of [0, 300, 600]) for (const cos4Nm of [0, -150, -300]) {
      const r = runOf({ ...PRESET, sin2Nm, cos4Nm });
      expect(Math.max(...torquePlot(r).torque.map((p) => p.value))).toBeLessThanOrEqual(axes.torque.max);
      expect(Math.max(...energyPlot(r).energy.map((p) => p.value))).toBeLessThanOrEqual(axes.energy.max);
      expect(Math.min(...energyPlot(r).energy.map((p) => p.value))).toBeGreaterThanOrEqual(axes.energy.min);
    }
    expect(axesOf(3).energy.min).toBeLessThanOrEqual(value('F7', 'netWorkPerCycleJ'));
  });
  it('names the angle axis by the cycle, and ticks it', () => {
    expect(angleLabel(360)).toBe('Crank angle; 360° = 6.283 rad');
    expect(angleLabel(720)).toBe('Crank angle; 720° = 12.57 rad');
    expect([ticksOf(360).length, ticksOf(720).length, ticksOf(3240).length]).toEqual([13, 13, 10]);
    expect(rangeOf([-12, 412])).toEqual({ min: -12, max: 500 });
  });
  it('lists the table beside the plots, one row for each sample', () => {
    const rows = tableRows(run);
    expect(rows).toHaveLength(samplesOf(run).length);
    expect(rows[0]).toEqual(['0', '850.0', '1000', '−150.0', '0']);
  });
});

describe('controls and sentences', () => {
  it('reads typed values, and gives messages for those it cannot take', () => {
    expect(read(textsOf(PRESET), 'formula').settings).toEqual(PRESET);
    expect(read({ ...textsOf(PRESET), loadNm: '1600' }, 'formula').settings).toMatchObject({ loadNm: 1600 });
    expect(read({ ...textsOf(PRESET), sin2Nm: '700', cos4Nm: 'x' }, 'formula')).toEqual({ settings: null, errors: { sin2Nm: 'Use from 0 to 600.', cos4Nm: 'Enter a number.' } });
    expect(read({ ...textsOf(PRESET), sin2Nm: 'x' }, 'engine').settings).toMatchObject({ curve: 'engine' });
    expect(keysOf('lines')).toEqual(['thetaDeg', 'loadNm']);
    for (const key of keysOf('formula')) expect(CONTROLS[key].min).toBeLessThan(CONTROLS[key].max);
  });
  it('says what is special about a run', () => {
    const state = (s: Partial<typeof PRESET>) => sentencesOf({ ...PRESET, ...s });
    expect(state({})).toBe('');
    expect(state({ sin2Nm: 0, cos4Nm: 0 })).toBe('The torque is steady. There is nothing for a flywheel to do.');
    expect(state({ loadNm: 1600 })).toContain('The load takes more work per cycle than the engine gives.');
    expect(state({ loadNm: 500 })).toContain('The engine gives more work per cycle than the load takes.');
    expect(stateSentence(runOf(PRESET))).toBe('');
  });
  it('puts a word at each crossing, and the first letters where the words would meet', () => {
    expect(crossingLabels(energyPlot(runOf(PRESET)).markers, 360)).toEqual(['low', 'high', 'low', 'high']);
    const close = list('F2', 'crossingsRad').map((x, i) => ({ deg: x / DEG, kind: i % 2 ? 'high' as const : 'low' as const }));
    expect(crossingLabels(close, 360)).toEqual(['L', 'H', 'L', 'H', 'L', 'H']);
  });
  it('lays the ledger out as bars and a step line, and reads it out', () => {
    expect(ledgerPlot(LEDGER, 0)).toMatchObject({ steps: [], bars: [], marks: [], x: { min: 0.5, max: 6.5 }, y: { min: -500, max: 500 } });
    const two = ledgerPlot(LEDGER, 2);
    expect(two.steps).toEqual([[0.5, 0], [0.5, 320], [1.5, 320], [1.5, -90], [2.5, -90]]);
    expect(two.bars.map((b) => b.areaMm2)).toEqual([320, -410]);
    expect(ledgerPlot().marks.map((m) => m.label)).toEqual(['highest total +330', 'lowest total −160']);
    expect(ledgerRows(ledgerView(LEDGER, 1))).toEqual([['start', '', '0'], ['1', '+320', '+320']]);
    expect(ledgerReadouts(3)).toEqual([['Areas added', '3 of 6'], ['Running total', '+190 mm²']]);
    expect(ledgerReadouts(6).at(-1)).toEqual(['Fluctuation of energy', '17104 J']);
  });
  it('gives the torque less the load, and knows the last step of the third activity', () => {
    const net = netPoints(runOf(PRESET));
    expect(net[0]!.value).toBeCloseTo(-150, 9);
    expect([isLoadStep(PRESET), isLoadStep({ ...PRESET, loadNm: 1600 }), isLoadStep({ ...PRESET, loadNm: 1600, curve: 'lines' })]).toEqual([false, true, false]);
  });
  it('names what changed between the kept run and the present one', () => {
    const now = { ...PRESET, sin2Nm: 600 };
    expect(changedInputs(PRESET, now)).toBe('Two-per-turn term: 400 N·m → 600 N·m');
    expect(changedInputs(PRESET, PRESET)).toBe('No input has changed.');
    expect(compareRows(runOf(PRESET), runOf(now))[2]).toEqual(['Fluctuation of energy', '424.5 J', '617.5 J']);
  });
  it('draws the ledger one area at a time', () => {
    expect(ledgerView(LEDGER, 0)).toMatchObject({ bars: [], highest: null, lowest: null, resultText: '' });
    const three = ledgerView(LEDGER, 3);
    expect(three.bars.map((b) => b.totalMm2)).toEqual(list('F4', 'runningTotalsMm2').slice(1, 4));
    expect(three.highest).toBeNull();
    const all = ledgerView();
    expect([all.highest, all.lowest]).toEqual([{ after: value('F4', 'highestAfterArea'), totalMm2: 330 }, { after: value('F4', 'lowestAfterArea'), totalMm2: -160 }]);
    expect(all.scaleText).toBe('1 mm² = 400 N·m × 5° × 0.0174533 rad per degree = 34.907 J');
    expect(all.resultText).toContain('the fluctuation is 17104 J');
  });
  it('places the engine of the rig', () => {
    const at0 = enginePose(0), at180 = enginePose(180);
    expect(at0.A[0]).toBeCloseTo(40, 9);
    expect([at0.B[0], at180.B[0]]).toEqual([expect.closeTo(180, 9), expect.closeTo(100, 9)]);
  });
  it('says what each activity shows, in the model numbers', () => {
    // Each number of a sentence must be the fixture's value at the printed places; the words around them are not compared.
    const numbers = (text: string) => [...text.matchAll(/(?<![\w.])[−+]?\d+(?:\.\d+)?/g)].map((m) => m[0]);
    const deg = (id: string, i: number) => sig(list(id, 'crossingsRad')[i]! / DEG), at = (id: string, i: number) => signed((fixture(id).expected.energyAtCrossingsJ as unknown as Value[])[i]!.value as number);
    const one = observation(1);
    for (const n of [sig(written.f1TorqueMax!.value), signed(written.a001EnergyAt45!.value), deg('F1', 1), at('F1', 1), deg('F1', 3), at('F1', 0), deg('F1', 0), deg('F1', 2), sig(value('F1', 'fluctuationOfEnergyJ'))]) expect(numbers(one), n).toContain(n);
    const two = observation(2);
    for (const id of ['F1b-1', 'F1', 'F1b-2', 'F1b-3', 'F1b-4']) expect(numbers(two), id).toContain(sig(value(id, 'fluctuationOfEnergyJ')));
    expect(numbers(two)).toContain(sig(value('F1', 'workPerCycleJ')));
    const three = observation(3), totals = list('F4', 'runningTotalsMm2');
    expect(numbers(three).slice(0, 7)).toEqual([...totals.slice(0, -1).map(signedPlain), plain(totals.at(-1)!)]);
    for (const n of [sig(value('F4', 'joulesPerMm2'), 5), sig(value('F4', 'fluctuationOfEnergyJ')), plain(value('F4', 'fluctuationMm2'))]) expect(numbers(three), n).toContain(n);
    for (const k of ['highestAfterArea', 'lowestAfterArea']) expect(three).toContain(`the ${ordinal(value('F4', k))}`);
    for (const n of [at('F1', 1), at('F1', 0), deg('F1', 1), deg('F1', 3), deg('F1', 0), deg('F1', 2), sig(value('F1', 'workPerCycleJ')), sig(value('F1', 'meanTorqueNm'))]) expect(numbers(moreObservation(1)), n).toContain(n);
    for (const id of ['F1b-1', 'F1b-2']) expect(numbers(moreObservation(2)), id).toContain(sig(value(id, 'energyMaxAngleRad') / DEG));
    expect(numbers(loadObservation())).toContain(sig(Math.abs(value('F7', 'netWorkPerCycleJ'))));
    expect(readingAt(runOf(PRESET), 45).torqueNm).toBeCloseTo(written.f1TorqueMax!.value, 9);
  });
});

describe('the running total the learner fills in', () => {
  const curve = fixture('F20').inputs.curve as unknown as AreasCurve, totals = list('F20', 'runningTotalsMm2').slice(1);
  it('starts with the bars of the areas given and no line', () => {
    const empty = filledLedger(curve, totals.map(() => ''));
    expect(empty.steps.filter(Boolean)).toEqual([]);
    expect(empty.bars.map((b) => [b.after, b.areaMm2])).toEqual(curve.signedAreasMm2.map((a, i) => [i + 1, a]));
    expect(empty.x).toEqual({ min: 0.5, max: 6.5 });
    expect(empty.alt).toContain('No running total has been typed yet.');
  });
  it('draws only what has been typed, with a break where a box holds no number', () => {
    const typed = [signedPlain(totals[0]!), '', signedPlain(totals[2]!), 'x', '', ''];
    const plot = filledLedger(curve, typed);
    expect(plot.steps).toEqual([[0.5, 0], [0.5, totals[0]], [1.5, totals[0]], null, [2.5, totals[2]], [3.5, totals[2]], null, null, null]);
    expect(plot.alt).toContain('after area 1 +240, after area 3 +170 mm².');
    expect(plot.alt).not.toContain('after area 2');
  });
  it('keeps the axis from the areas and the entries, and an entry no total can reach does not stretch it', () => {
    const reach = curve.signedAreasMm2.reduce((sum, a) => sum + Math.abs(a), 0);
    expect(filledLedger(curve, []).y).toEqual(rangeOf(curve.signedAreasMm2));
    expect(filledLedger(curve, ['600']).y).toEqual(rangeOf([...curve.signedAreasMm2, 600]));
    expect(filledLedger(curve, [String(reach + 1)]).y).toEqual(rangeOf(curve.signedAreasMm2));
  });
  it('writes the scales with the step into radians and without the product', () => {
    expect(scaleSteps(curve)).toBe('1 mm² = 500 N·m × 6° × 0.0174533 rad per degree');
    expect(ledgerView(curve).scaleText).toBe(`${scaleSteps(curve)} = ${sig(value('F20', 'joulesPerMm2'), 5)} J`);
  });
});
