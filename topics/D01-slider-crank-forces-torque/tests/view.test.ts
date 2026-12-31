// D01 view: the drawing, the curves, the readouts and the sentences. Expected numbers come from draft/fixtures.json.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import { DEG } from '../../../src/shared/learning/authoring';
import {
  CONTROLS, CURSOR, PRESETS, RIG, SPEED_STEPS, TABLE_HEAD, arrowsOf, bandsOf, curveOf, decimalsFor, effortAgainstSpeed, engineText, fig, forcePlot, forcesOf, niceLimit, observation, paramsOf, poseOf, read,
  readouts, reversalText, sig, stageOf, stateSentence, tableRows, textsOf, torquePlot, torqueSummary, turn, twoWays,
} from '../view';

type Fixture = { id: string; expected: Record<string, { value: unknown }> };
const value = (id: string, key: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D01-' + id)!.expected[key]!.value as number;
const written = file.written as Record<string, { value: number }>;
const at30 = { ...RIG, thetaDeg: 30 };

describe('numbers on screen', () => {
  it('prints four significant figures with a true minus sign, and never minus zero', () => {
    expect([sig(875.24), sig(0.025), sig(-21.882), sig(1e-12), fig(-0.0004, 2), sig(3816.9)]).toEqual(['875.2', '0.02500', '−21.88', '0', '0.00', '3817']);
    expect([decimalsFor(145.4), decimalsFor(0.0485), decimalsFor(10000)]).toEqual([1, 5, 0]);
  });
  it('reads out the four quantities of the reference at 30°', () => {
    const d = forcesOf(at30);
    expect(readouts(d).map(([, v]) => v)).toEqual(['875.2 N', '884.3 N', '126.3 N', '21.88 N·m']);
    expect(twoWays(at30, d)).toEqual([['Crank-pin effort × crank radius', '547.0 N × 0.040 m = 21.88 N·m'], ['Piston effort × torque arm', '875.2 N × 0.02500 m = 21.88 N·m']]);
    expect(value('F1-030', 'crankTorqueNm')).toBeCloseTo(21.88, 2);
  });
});

describe('controls', () => {
  it('starts each activity on a setting inside its controls', () => {
    for (const a of [1, 2, 3] as const) {
      const entry = read(textsOf(PRESETS[a]), 0, false);
      expect(entry).toMatchObject({ errors: {}, message: '', settings: PRESETS[a] });
      expect(PRESETS[a].thetaDeg).toBeGreaterThanOrEqual(CURSOR[a].min);
    }
    expect([PRESETS[1].speedRadS, PRESETS[2].speedRadS]).toEqual([0, 0]);
    expect(SPEED_STEPS).toEqual([0, 50, 100, 150, 200]);
    expect(Object.keys(CONTROLS).filter((k) => CONTROLS[k as keyof typeof CONTROLS].explore)).toEqual(['massKg', 'crankMm', 'rodMm']);
  });
  it('keeps the previous picture for an unusable entry, with a message', () => {
    const texts = textsOf(RIG);
    expect(read({ ...texts, speedRadS: 'fast' }, 0, false)).toMatchObject({ settings: null, errors: { speedRadS: 'Enter a number.' } });
    expect(read({ ...texts, speedRadS: '1001' }, 0, false).errors.speedRadS).toBe('Enter a value from 0 to 1000.');
    expect(read({ ...texts, speedRadS: '900' }, 0, false).settings?.speedRadS).toBe(900);
    expect(read({ ...texts, gasN: '-500' }, 0, false).errors.gasN).toBe('Enter a value from 0 to 3000.');
    expect(read({ ...texts, gasN: '-500' }, 0, true).settings?.gasN).toBe(-500);
    const short = read({ ...texts, rodMm: '40' }, 0, true);
    expect(short.settings).toBeNull();
    expect(short.message.length).toBeGreaterThan(20);
  });
});

describe('the drawing', () => {
  it('places the crank pin, the piston pin and M from the model', () => {
    const p = poseOf(at30, forcesOf(at30));
    expect(p.A[0]).toBeCloseTo(40 * Math.cos(30 * DEG), 9);
    expect(p.B[0]).toBeCloseTo(1000 * value('F1-030', 'pistonPositionM'), 9);
    expect(p.M).toEqual([0, p.M[1]]);
    // M lies on the line of the rod.
    expect((p.M[1] - p.A[1]) * (p.B[0] - p.A[0])).toBeCloseTo((p.B[1] - p.A[1]) * (p.M[0] - p.A[0]), 6);
  });
  it('turns the engine for the upright orientations', () => {
    expect(turn([10, 2], 0)).toEqual([10, 2]);
    expect(turn([10, 2], 90)).toEqual([-2, 10]);
    expect(turn([10, 2], -90)).toEqual([2, -10]);
  });
  it('draws each force on its body, to scale, with its value', () => {
    const arrows = arrowsOf(at30, forcesOf(at30)), by = Object.fromEntries(arrows.map((a) => [a.key, a]));
    expect(Object.keys(by).sort()).toEqual(['across', 'along', 'effort', 'gas', 'inertia', 'pin', 'rod', 'wall']);
    expect(by.gas!.vecMm[0]).toBeCloseTo(-60, 9);
    expect(by.inertia!.dashed).toBe(true);
    expect(by.inertia!.label).toBe('Inertia force on piston 324.8 N');
    // The two parts rebuild the rod's push on the crank pin.
    expect(by.across!.vecMm[0] + by.along!.vecMm[0]).toBeCloseTo(by.pin!.vecMm[0], 9);
    expect(by.across!.vecMm[1] + by.along!.vecMm[1]).toBeCloseTo(by.pin!.vecMm[1], 9);
    // Rod on piston and rod on crank pin are equal and opposite.
    expect(by.rod!.vecMm.map((v, i) => v + by.pin!.vecMm[i]!)).toEqual([0, 0]);
  });
  it('shortens an arrow that would leave the stage and says so', () => {
    const big = { ...RIG, speedRadS: 1000, thetaDeg: 0 }, gas = arrowsOf(big, forcesOf(big)).find((a) => a.key === 'inertia')!;
    expect(gas.clipped).toBe(true);
    expect(Math.hypot(...gas.vecMm)).toBeCloseTo(100, 9);
    const stage = stageOf(big);
    expect(stage.width).toBeGreaterThan(stage.height);
    expect(stageOf({ ...big, betaDeg: 90 }).height).toBeGreaterThan(stageOf({ ...big, betaDeg: 90 }).width);
  });
});

describe('the curves and the table', () => {
  const rows = curveOf(RIG);
  it('samples one turn a degree at a time from the model', () => {
    expect(rows).toHaveLength(361);
    expect(rows[30]!.torque).toBeCloseTo(value('F1-030', 'crankTorqueNm'), 9);
    expect(rows[90]!.arm).toBeCloseTo(-value('F1-090', 'dxDthetaM'), 9);
    expect(rows[60]!.short).toBeCloseTo(value('F1-060', 'approxTwoHarmonic.crankTorqueNm'), 9);
    expect(tableRows(rows)).toHaveLength(361);
    expect(tableRows(rows)[30]).toHaveLength(TABLE_HEAD.length);
    expect(tableRows(rows)[30]!.slice(0, 3)).toEqual(['30', '21.88', '875.2']);
  });
  it('gives the torque plot with the gas load alone, the short form on request and the driving bands', () => {
    const plot = torquePlot(RIG, rows, 2, false), short = torquePlot(RIG, rows, 3, true);
    expect(plot.series.map((s) => s.key)).toEqual(['torque', 'alone']);
    expect(short.series.map((s) => [s.key, s.faint === true])).toEqual([['torque', false], ['short', false], ['alone', true]]);
    const rest = { ...RIG, speedRadS: 0 };
    expect(torquePlot(rest, curveOf(rest), 1, false).series.map((s) => s.key)).toEqual(['torque']);
    expect(plot.series[1]!.values[75]).toBeCloseTo(value('F23', 'atRest.greatestTorqueNm'), 2);
    expect([plot.limit, torquePlot({ ...RIG, speedRadS: 0 }, curveOf({ ...RIG, speedRadS: 0 }), 1, false).limit]).toEqual([120, 60]);
    expect(plot.bands).toEqual([{ from: 0, to: 180, kind: 'driving' }, { from: 180, to: 360, kind: 'resisting' }]);
    expect(bandsOf([0, 0, 0])).toEqual([]);
    expect(niceLimit([51.86], 60)).toBe(60);
    expect(niceLimit([700], 500)).toBe(800);
  });
  it('gives the force plot and the effort against speed', () => {
    expect(forcePlot(rows).series.map((s) => s.key)).toEqual(['effort', 'inertia', 'rod', 'side']);
    expect(forcePlot(rows).limit).toBeGreaterThanOrEqual(value('F24', 'largestRodForceN'));
    const curve = effortAgainstSpeed(RIG, 0, [0, value('F5a', 'reversalSpeedRadS')]);
    expect(curve[0]).toEqual([0, 1200]);
    expect(curve[1]![1]).toBeCloseTo(0, 6);
  });
});

describe('words for the drawing and the plot', () => {
  it('names each force with its body, its value and its way', () => {
    const d = forcesOf(at30), arrows = arrowsOf(at30, d), by = Object.fromEntries(arrows.map((a) => [a.key, a]));
    expect([by.gas!.way, by.inertia!.way, by.wall!.way, by.across!.way, by.along!.way]).toEqual(['toward the shaft', 'away from the shaft', 'toward the crank pin’s side', 'counter-clockwise', 'toward the shaft']);
    expect(engineText(at30, d, arrows)).toContain('Gas load on piston 1200 N, toward the shaft');
    expect(arrowsOf(at30, d, 2000).find((a) => a.key === 'gas')!.vecMm[0]).toBeCloseTo(-15, 9);
    expect(torqueSummary(curveOf(RIG).map((r) => r.torque), 30)).toBe('Crank torque in newton metres against crank angle over one turn: driving from 0° to 180°, resisting from 180° to 360°. At 30° it is 21.88 N·m.');
  });
});

describe('sentences', () => {
  it('says what is special about a state', () => {
    const say = (s: typeof RIG) => stateSentence(s, forcesOf(s));
    expect(say(at30)).toBe('');
    expect(say({ ...RIG, speedRadS: 0, thetaDeg: 30 })).toContain('at rest');
    expect(say(RIG)).toContain('cannot turn the shaft');
    expect(say({ ...at30, massKg: 0 })).toContain('no mass');
    expect(say({ ...RIG, speedRadS: 200 })).toContain('being pulled: the shaft is dragging');
    // A load that pushes away from the shaft: the sentence about dragging is not true, so it is not said.
    expect(say({ ...RIG, speedRadS: 0, gasN: -500, thetaDeg: 30 })).toContain('The rod is being pulled.');
    expect(say({ ...RIG, speedRadS: 0, gasN: -500, thetaDeg: 30 })).not.toContain('dragging');
    expect(say({ ...RIG, speedRadS: 0, gasN: 0, massKg: 0, thetaDeg: 30 })).not.toContain('just enough');
  });
  it('words the reversal speed, and the reason where there is none', () => {
    expect(reversalText(RIG)).toBe('170.8 rad/s (1631 rev/min)');
    expect(reversalText({ ...RIG, thetaDeg: 120 })).toContain('same way as the gas load');
    expect(reversalText({ ...RIG, thetaDeg: 75 })).toContain('This speed is higher than the model allows');
  });
  it('words what each activity shows with the reference numbers', () => {
    const one = observation(1, PRESETS[1]), two = observation(2, PRESETS[2]), three = observation(3, PRESETS[3]);
    for (const part of ['near 75°', '49.93 N·m', '0.04161 m', '1200 N', `${sig(-written.radialForceAtRest90N!.value)} N`]) expect(one).toContain(part);
    for (const part of ['1097 N', '788.6 N', '274.3 N', '−445.7 N', '170.8 rad/s', '1631 rev/min']) expect(two).toContain(part);
    expect(sig(written.rigEffortAtExtendedStop200N!.value)).toBe('−445.7');
    expect(three).toContain(`rises to ${sig(value('F5b', 'reversalSpeedRadS'))} rad/s`);
    expect(three).toContain(`falls to ${sig(value('F5c', 'reversalSpeedRadS'))} rad/s`);
    expect(three).toContain(`${fig(value('F2', 'rig.largestTorqueErrorNm'), 2)} N·m`);
  });
  it('gives the model its own units', () => {
    expect(paramsOf(RIG)).toEqual({ crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 1200 } });
  });
});
