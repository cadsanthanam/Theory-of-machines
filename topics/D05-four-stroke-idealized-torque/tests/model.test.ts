// D05 model against every fixture of draft/fixtures.json, read in place, then the property tests of SSOT 5.2 and the input rules that
// no fixture covers. Expected numbers never come from the model. Some fixtures are problem figures (the areas ledgers, the hand relations,
// one case with a piston mass): they are reached through this model's relations and the D01 and D02 models it consumes.
import { describe, expect, it } from 'vitest';
import { d01WorkBetween } from '../../D01-slider-crank-forces-torque/model';
import { d02Run } from '../../D02-turning-moment-energy/model';
import type { D02AreasRun, D02CurveRun, EngineCurve, PolylineCurve } from '../../D02-turning-moment-energy/model';
import { inertiaFor } from '../../D03-flywheel-sizing-speed/model';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D05Params, D05Run, StrokeShape } from '../model';

type Leaf = { value: unknown; atol?: number; rtol?: number; unit?: string; compare?: string };
type Bag = Record<string, unknown>;
type Fixture = { id: string; inputsSI: Bag; expected: Bag };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = new Map(fixtures.map((f) => [f.id, f]));

/** Leaves that a test has compared; at the end every leaf of every fixture must be here. */
const seen = new Set<Leaf>();
const isLeaf = (x: unknown): x is Leaf => typeof x === 'object' && x !== null && 'value' in x && ('atol' in x || 'compare' in x);

function near(got: unknown, leaf: unknown, what = ''): void {
  if (!isLeaf(leaf)) throw Error(`no fixture value for ${what}`);
  seen.add(leaf);
  const wants = [leaf.value].flat(), gots = [got].flat();
  expect(gots, what).toHaveLength(wants.length);
  wants.forEach((want, i) => {
    if (leaf.compare === 'exact') return expect(gots[i], what).toBe(want);
    expect(typeof gots[i], what).toBe('number');
    expect(Math.abs((gots[i] as number) - (want as number)), `${what} ${String(gots[i])} against ${String(want)}`).toBeLessThanOrEqual(leaf.atol! + leaf.rtol! * Math.abs(want as number));
  });
}
const without = (bag: object, ...keys: string[]) => Object.fromEntries(Object.entries(bag).filter(([k]) => !keys.includes(k)));
function data<T>(r: { status: string; data?: unknown; diagnostics: { code: string }[] }): T {
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return r.data as T;
}
const run = (p: unknown) => data<D05Run>(model.d05Run(p as D05Params));
const query = (r: D05Run, angle: number) => data<model.D05Query>(model.d05Query(r, angle));
const flywheel = (r: D05Run, coefficient: number) => data<model.D05Flywheel>(model.d05Flywheel(r, coefficient));
const extreme = (e: D02CurveRun['energyMax']) => e as { angleRad: number; valueJ: number };
const PRESET: D05Params = { strokeWorksJ: [-30, -220, 1050, -50], crankSpeedRadS: 50 * Math.PI, shape: { kind: 'triangle' } };
const PI = Math.PI;

/** The entries of a fixture that are outputs of one run. */
function outputs(r: D05Run, coefficient = 0.04): Record<string, () => unknown> {
  return {
    netWorkPerCycleJ: () => r.netWorkPerCycleJ, meanTorqueNm: () => r.meanTorqueNm, powerW: () => r.powerW,
    strokePeakTorquesNm: () => r.strokePeakTorquesNm, cycleState: () => r.cycleState, fluctuationJ: () => r.energy.fluctuationOfEnergyJ.valueSI,
    coefficientOfFluctuationOfEnergy: () => r.coefficientOfFluctuationOfEnergy.valueSI,
    lowestStoredEnergyJ: () => extreme(r.energy.energyMin).valueJ, lowestStoredEnergyAngleRad: () => extreme(r.energy.energyMin).angleRad,
    highestStoredEnergyJ: () => extreme(r.energy.energyMax).valueJ, highestStoredEnergyAngleRad: () => extreme(r.energy.energyMax).angleRad,
    crossingsRad: () => r.energy.crossingsRad, torqueAtZeroNm: () => query(r, 0).torqueNm,
    storedEnergyAtStrokeEndsJ: () => [1, 2, 3, 4].map((k) => (k === 4 ? r.energy.netWorkPerCycleJ : query(r, k * PI).storedEnergyJ)),
    speedBandRadS: () => [flywheel(r, coefficient).speedMinRadS, flywheel(r, coefficient).speedMaxRadS],
    diagnostics: () => model.d05Run(r.params).diagnostics.map((d) => d.code),
    powerToSupplyW: () => -r.powerW, largestTorqueNm: () => Math.max(...r.strokePeakTorquesNm.map(Math.abs)),
    gasLoadsTowardShaftN: () => r.strokeGasLoadsTowardShaftN, expansionPeakTorqueNm: () => r.strokePeakTorquesNm[2],
    expansionPeakAngleRad: () => r.strokePeakAnglesRad[2], longestTorqueArmMm: () => r.longestTorqueArmM! * 1000,
  };
}
/** Compares the run outputs named in a fixture; `extra` holds the entries that are worked out from them. */
function checkRun(r: D05Run, expected: Bag, extra: Record<string, () => unknown> = {}, coefficient?: number): void {
  const got = { ...outputs(r, coefficient), ...extra };
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'coefficientOfFluctuationOfEnergy' && !isLeaf(leaf)) {
      // A value the fixture says is not there: not shown below zero work, `singular` at zero.
      expect(r.coefficientOfFluctuationOfEnergy.valueSI).toBeNull();
      expect(r.coefficientOfFluctuationOfEnergy.status).toBe((leaf as Bag).status ?? 'unsupported');
      continue;
    }
    if (key === 'strokeWorksJ') {
      // The curve gives back the work of each stroke.
      const { engine } = r.torqueCurve as EngineCurve;
      (leaf as Leaf[]).forEach((one, k) => near(data<{ workJ: number }>(d01WorkBetween(engine, k * PI, (k + 1) * PI)).workJ, one, `stroke ${k + 1}`));
      continue;
    }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key]!(), leaf, key);
  }
}

/** A flywheel from D03 for the energy and power figures of an areas ledger. */
function checkLedger({ inputsSI: i, expected: e }: Fixture): void {
  const ledger = data<D02AreasRun>(d02Run({ curve: {
    kind: 'areas', signedAreasMm2: i.areasMm2 as number[], torqueScaleNmPerMm: i.newtonMetresPerMm as number,
    angleScaleRadPerMm: ((i.degreesPerMm as number) * PI) / 180, meanTorqueNm: i.meanTorqueNm as number, cycleSpanRad: i.cycleSpanRad as number,
  } }));
  const speed = i.crankSpeedRadS as number, C = i.coefficientOfFluctuationOfSpeed as number, work = ledger.workPerCycleJ.valueSI!;
  near(ledger.runningTotalsMm2, e.runningTotalsMm2); near(ledger.runningTotalsMm2.at(-1), e.closesToMm2); near(ledger.joulesPerMm2, e.joulesPerMm2);
  near(ledger.fluctuationOfEnergyJ.valueSI, e.fluctuationJ); near(work, e.netWorkPerCycleJ);
  near(ledger.coefficientOfFluctuationOfEnergy.valueSI, e.coefficientOfFluctuationOfEnergy);
  near(model.powerFromWork(work, speed), e.powerW);
  near(data<{ inertiaKgM2: number }>(inertiaFor(ledger.fluctuationOfEnergyJ.valueSI!, speed, C)).inertiaKgM2, e.inertiaKgM2);
  const band = model.speedBand(speed, C);
  near([band.min, band.max], e.speedBandRadS);
  // The slip leaves the angle scale in degrees.
  near(ledger.fluctuationMm2 * (i.newtonMetresPerMm as number) * (i.degreesPerMm as number), e.slipDegreesLeftIn);
}
function checkHandPower({ inputsSI: i, expected: e }: Fixture): void {
  const speed = i.crankSpeedRadS as number, work = model.workFromPower(i.powerW as number, speed);
  near(model.cyclesPerSecond(speed), e.cyclesPerSecond); near(work, e.netWorkPerCycleJ); near(model.meanTorqueFromWork(work), e.meanTorqueNm);
  // The slip takes one cycle for one turn.
  near((i.powerW as number) / (speed / (2 * PI)), e.slipWorkPerRevolutionJ);
}
function checkRefusal({ id, inputsSI, expected }: Fixture): void {
  const p = structuredClone(inputsSI) as Bag;
  p.strokeWorksJ = (p.strokeWorksJ as unknown[]).map((w) => (w === 'NaN' ? Number.NaN : w));
  const r = model.d05Run(p as unknown as D05Params);
  near(r.status, expected.status, id); near(r.diagnostics.map((d) => d.code), expected.code, id);
}

const checks: Record<string, (f: Fixture) => void> = {
  'D05-F0': ({ inputsSI: i, expected }) => {
    const work = (i.meanTorqueNm as number) * (i.cycleSpanRad as number);
    checkRun(run({ ...PRESET, strokeWorksJ: [0, 0, work, 0], crankSpeedRadS: i.crankSpeedRadS }), expected, { cyclesPerSecond: () => model.cyclesPerSecond(i.crankSpeedRadS as number) });
  },
  'D05-F1': ({ inputsSI, expected }) => {
    const r = run(inputsSI), twice = run({ ...inputsSI, crankSpeedRadS: 2 * (inputsSI.crankSpeedRadS as number) });
    checkRun(r, expected, {
      slipPowerOneCyclePerTurnW: () => 2 * r.powerW, flywheelInertia4pctKgM2: () => flywheel(r, 0.04).inertiaKgM2,
      flywheelInertia4pctAt3000KgM2: () => flywheel(twice, 0.04).inertiaKgM2,
    });
  },
  'D05-F1b': ({ inputsSI, expected }) => {
    const entry: Record<string, number> = { suctionWorkJ: 0, compressionWorkJ: 1, expansionWorkJ: 2, exhaustWorkJ: 3 };
    for (const c of expected.cases as Bag[]) {
      const works = [...(inputsSI.strokeWorksJ as number[])];
      let speed = inputsSI.crankSpeedRadS;
      for (const [key, value] of Object.entries(c.change as Bag)) {
        if (key === 'crankSpeedRadS') speed = value;
        else works[entry[key]!] = value as number;
      }
      checkRun(run({ ...inputsSI, strokeWorksJ: works, crankSpeedRadS: speed }), without(c, 'change'));
    }
  },
  'D05-F2': ({ inputsSI, expected }) => {
    const r = run(inputsSI), triangles = run(PRESET);
    checkRun(r, expected, { fluctuationLessTrianglesJ: () => r.energy.fluctuationOfEnergyJ.valueSI! - triangles.energy.fluctuationOfEnergyJ.valueSI! });
  },
  'D05-F3': (f) => checkRun(run(f.inputsSI), f.expected),
  'D05-F4': ({ inputsSI: i, expected: e }) => {
    const work = i.pulseWorkJ as number, speed = i.crankSpeedRadS as number;
    near(model.meanTorqueFromWork(work), e.every720MeanTorqueNm); near(model.powerFromWork(work, speed), e.every720PowerW);
    // A pulse every turn is two pulses in each 720° cycle.
    near(model.meanTorqueFromWork(2 * work), e.every360MeanTorqueNm); near(model.powerFromWork(2 * work, speed), e.every360PowerW);
  },
  'D05-F5': (f) => checkRun(run(f.inputsSI), f.expected),
  'D05-F5m': (f) => {
    const r = run(f.inputsSI);
    checkRun(r, f.expected, { shareOfCompressionWorkGivenBack: () => r.strokes[2]!.workJ / -r.strokes[1]!.workJ });
  },
  'D05-F6': (f) => checkRun(run(f.inputsSI), f.expected),
  'D05-F7a': checkRefusal, 'D05-F7b': checkRefusal, 'D05-F7c': checkRefusal, 'D05-F7d': checkRefusal, 'D05-F7e': checkRefusal,
  'D05-F7f': checkRefusal, 'D05-F7g': checkRefusal, 'D05-F7h': checkRefusal, 'D05-F7i': checkRefusal,
  // Information, not a case of this model (SSOT WD-3): the piston mass, which D05 leaves out, added to D05's own engine curve.
  'D05-F8': ({ inputsSI, expected: e }) => {
    const mass = inputsSI.reciprocatingMassKg as number, r = run(without(inputsSI, 'reciprocatingMassKg'));
    const { engine } = r.torqueCurve as EngineCurve;
    const heavy = data<D02CurveRun>(d02Run({ curve: { kind: 'engine', engine: { ...engine, reciprocatingMassKg: mass } } }));
    near(heavy.workPerCycleJ, e.netWorkPerCycleJ); near(heavy.crossingsRad, e.crossingsRad); near(heavy.fluctuationOfEnergyJ.valueSI, e.fluctuationJ);
    near(heavy.fluctuationOfEnergyJ.valueSI! - r.energy.fluctuationOfEnergyJ.valueSI!, e.changeAgainstNoMassJ);
    near(mass * engine.crankRadiusM * engine.crankSpeedRadS ** 2, e.massTimesRadiusTimesSpeedSquaredN);
  },
  'D05-F9': (f) => checkRun(run(f.inputsSI), f.expected),
  'D05-F10': (f) => checkRun(run(f.inputsSI), f.expected),
  'D05-F11': checkHandPower,
  'D05-F12': checkHandPower,
  'D05-F13': ({ inputsSI: i, expected: e }) => {
    expect(i.fluctuationOfEnergyJ).toBe('D05-F10 expected fluctuationJ');
    const r = run(byId.get('D05-F10')!.inputsSI), wheel = flywheel(r, i.coefficient as number);
    expect(r.params.crankSpeedRadS).toBe(i.speedMidRadS);
    near(wheel.inertiaKgM2, e.inertiaKgM2); near([wheel.speedMinRadS, wheel.speedMaxRadS], e.speedBandRadS);
  },
  'D05-F14': checkLedger,
  'D05-F15': checkLedger,
  'D05-F16': ({ inputsSI: i, expected: e }) => {
    const loads = i.gasLoadsTowardShaftN as number[], stroke = i.strokeM as number;
    model.strokeWorksFromLoads(loads, stroke).forEach((work, k) => near(work, (e.strokeWorksJ as Leaf[])[k], `stroke ${k + 1}`));
    // The slip takes the crank radius for the stroke.
    near(model.strokeWorksFromLoads(loads, stroke / 2)[2], e.slipCrankRadiusForStrokeJ);
  },
  'D05-F17': ({ inputsSI, expected }) => {
    const r = run(inputsSI);
    checkRun(r, expected, {
      slipMeanTorqueTwoPiNm: () => r.netWorkPerCycleJ / (2 * PI), peakOverMean: () => r.strokePeakTorquesNm[2]! / r.meanTorqueNm,
      shareTakenBackByOtherStrokes: () => 1 - r.netWorkPerCycleJ / r.strokes[2]!.workJ,
      inertia2pctKgM2: () => flywheel(r, 0.02).inertiaKgM2,
      // The slip reads "plus or minus 2 %" as 2 % in total, then halves it again.
      slipInertiaPlusMinusKgM2: () => flywheel(r, 0.04).inertiaKgM2,
    }, 0.02);
  },
  'D05-F18': ({ inputsSI: i, expected: e }) => {
    const power = model.powerFromWork(i.netWorkPerCycleJ as number, i.crankSpeedRadS as number);
    near(power, e.powerW); near(2 * power, e.slipPowerRevolutionsW);
  },
  'D05-F19': ({ inputsSI: i, expected: e }) => {
    const work = model.workFromPower(i.powerW as number, i.crankSpeedRadS as number);
    near(work, e.netWorkPerCycleJ); near(model.meanTorqueFromWork(work), e.meanTorqueNm); near(work / 2, e.slipWorkPerRevolutionJ);
  },
  'D05-F20': ({ inputsSI, expected: e }) => {
    const r = run(inputsSI), curve = r.torqueCurve as PolylineCurve;
    near(r.cycleSpanRad, e.cycleSpanRad); near(r.strokes[0]!.name, e.startsWith); near(r.strokes[2]!.fromRad, e.workingStrokeStartsRad);
    near(curve.vertices.map((v) => v[0]), e.vertexAnglesRad); near(curve.vertices.map((v) => v[1]), e.vertexTorquesNm);
    const pair = data<D02CurveRun>(d02Run({ curve: { kind: 'sum', cycleSpanRad: r.cycleSpanRad, parts: [{ curve, delayRad: 0 }, { curve, delayRad: 2 * PI }] } }));
    near(pair.workPerCycleJ, e.twoCylinders360ApartWorkPerCycleJ);
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('has a check for each of its 31 cases', () => {
    expect(fixtures).toHaveLength(31);
    expect(Object.keys(checks).sort()).toEqual([...byId.keys()].sort());
  });
  for (const f of fixtures) {
    it(f.id, () => {
      checks[f.id]!(f);
      const missed: string[] = [];
      const walk = (x: unknown, path: string): void => {
        if (isLeaf(x)) { if (!seen.has(x)) missed.push(path); } else if (typeof x === 'object' && x !== null) for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`);
      };
      walk(f.expected, f.id);
      expect(missed).toEqual([]);
    });
  }
});

// SSOT 5.2, property tests.
const close = (a: number, b: number, scale = 1) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * scale);
const CRANK: StrokeShape = { kind: 'steady-load-through-crank', crankRadiusM: 0.04, rodLengthM: 0.14 };
const fluctuation = (r: D05Run) => r.energy.fluctuationOfEnergyJ.valueSI!;

describe('properties', () => {
  it('power is the mean torque times the speed, and work is the mean torque times 4π', () => {
    for (const p of [PRESET, { ...PRESET, shape: CRANK }, { ...PRESET, strokeWorksJ: [-30, -220, 100, -50] }]) {
      const r = run(p);
      close(r.meanTorqueNm * 4 * PI, r.netWorkPerCycleJ, 1000);
      close(r.meanTorqueNm * p.crankSpeedRadS, r.powerW, 10000);
      close((r.netWorkPerCycleJ * ((p.crankSpeedRadS * 30) / PI)) / 120, r.powerW, 10000);
    }
  });
  it('power changes sign with the work and doubles with the speed; the energy figures do not change with the speed', () => {
    for (const shape of [PRESET.shape, CRANK]) {
      const r = run({ ...PRESET, shape }), fast = run({ ...PRESET, shape, crankSpeedRadS: 2 * PRESET.crankSpeedRadS });
      close(fast.powerW, 2 * r.powerW, 10000);
      close(fluctuation(fast), fluctuation(r), 1000);
      fast.energy.crossingsRad.forEach((a, i) => close(a, r.energy.crossingsRad[i]!, 10));
      const back = run({ ...PRESET, shape, strokeWorksJ: PRESET.strokeWorksJ.map((w) => -w) });
      close(back.powerW, -r.powerW, 10000);
      expect(back.cycleState).toBe('motored');
    }
  });
  it('scales every result with the stroke works', () => {
    for (const shape of [PRESET.shape, CRANK]) {
      const r = run({ ...PRESET, shape }), three = run({ ...PRESET, shape, strokeWorksJ: PRESET.strokeWorksJ.map((w) => 3 * w) });
      for (const [a, b] of [[three.netWorkPerCycleJ, r.netWorkPerCycleJ], [three.meanTorqueNm, r.meanTorqueNm], [three.powerW, r.powerW], [fluctuation(three), fluctuation(r)]] as const) close(a, 3 * b, 100000);
    }
  });
  it('gives the same net work from either shape, and no stored energy at the ends of the cycle', () => {
    for (const shape of [PRESET.shape, CRANK]) {
      const r = run({ ...PRESET, shape });
      close(r.netWorkPerCycleJ, 750, 1000);
      close(query(r, 0).storedEnergyJ, 0, 1000);
      close(r.energy.netWorkPerCycleJ, 0, 1000);
    }
  });
  it('agrees with the short form when the mean is below the peak and only the working stroke drives', () => {
    for (const expansion of [700, 1050, 1800]) {
      const r = run({ ...PRESET, strokeWorksJ: [-30, -220, expansion, -50] });
      close(fluctuation(r), expansion * (1 - r.meanTorqueNm / r.strokePeakTorquesNm[2]!) ** 2, 1000);
    }
  });
  it('keeps the net work when work moves from the exhaust stroke to compression', () => {
    close(run({ ...PRESET, strokeWorksJ: [-30, -200, 1050, -70] }).netWorkPerCycleJ, run(PRESET).netWorkPerCycleJ, 1000);
  });
});

describe('input rules not covered by a fixture', () => {
  const codes = (p: unknown) => { const r = model.d05Run(p as D05Params); return [r.status, ...r.diagnostics.map((d) => d.code)]; };
  it('refuses an unknown or missing entry, and a 360° request whatever else is right', () => {
    expect(codes({ ...PRESET, cylinders: 1 })).toEqual(['invalid-input', 'D05.unknown-field']);
    expect(codes({ ...PRESET, shape: { kind: 'sine' } })).toEqual(['invalid-input', 'D05.shape-unknown']);
    expect(codes({ ...PRESET, shape: { kind: 'triangle', crankRadiusM: 0.04 } })).toEqual(['invalid-input', 'D05.unknown-field']);
    expect(codes(without(PRESET, 'crankSpeedRadS'))).toEqual(['invalid-input', 'D05.not-finite']);
    expect(codes(null)).toEqual(['invalid-input', 'D05.not-finite']);
    expect(codes({ ...PRESET, cycleSpanRad: 2 * PI })).toEqual(['unsupported', 'D05.not-four-stroke']);
    expect(run({ ...PRESET, cycleSpanRad: 4 * PI }).cycleState).toBe('driving');
  });
  it('takes the fastest speed it allows and a stroke with an unusual sign', () => {
    expect(run({ ...PRESET, crankSpeedRadS: 1000 }).cycleState).toBe('driving');
    expect(run({ ...PRESET, strokeWorksJ: [20, -220, 1050, -50] }).netWorkPerCycleJ).toBeCloseTo(800, 9);
  });
  it('gives the stroke that begins at an angle, and reduces angles into the cycle', () => {
    const r = run(PRESET);
    expect([0, PI, 2 * PI, 3 * PI, 4 * PI, -PI / 2].map((a) => query(r, a).strokeName)).toEqual(['suction', 'compression', 'expansion', 'exhaust', 'suction', 'exhaust']);
    expect(model.d05Query(r, Number.NaN).status).toBe('invalid-input');
  });
  it('passes on a refused flywheel', () => {
    expect(model.d05Flywheel(run(PRESET), 0).diagnostics.map((d) => d.code)).toEqual(['D03.fluctuation-out-of-range']);
  });
});
