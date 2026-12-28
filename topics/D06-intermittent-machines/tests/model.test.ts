// D06 model against the topic's independent fixtures (draft/fixtures.json, written by the Python reference and read in place), the property
// tests of SSOT 5.2 and the input rules no fixture covers. Expected numbers never come from the model. F7 and the crank-driven figures of F8
// are reference-only (SSOT 2.4.11, 5.5): the model refuses F7's pairing and does not compute a crank-driven ram, so those values are not compared.
import { describe, expect, it } from 'vitest';
import { inertiaFor, speedAfter } from '../../D03-flywheel-sizing-speed/model';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D06Params, D06Run, Operation, PunchOperation } from '../model';

type Tolerance = { rtol: number; atol: number; scale: number };
type Fixture = { id: string; inputs: Record<string, unknown>; status: string; codes?: string[]; expected?: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const fixture = (id: string) => fixtures.find((f) => f.id === id)!;

const TURN = 2 * Math.PI;
const codes = (list: { code: string }[]) => list.map((d) => d.code).sort();
const value = (n: unknown): number => {
  const q = n as { status: string; valueSI: number };
  expect(q.status).toBe('valid');
  return q.valueSI;
};
const call = (p: D06Params, status = 'valid'): D06Run => {
  const r = model.d06Run(p);
  expect(r.status, codes(r.diagnostics).join()).toBe(status);
  return r.data as D06Run;
};
const press = model.D06_PRESET;
const punch = press.operation as PunchOperation;
/** An operation given by its energy, on the preset press: a share of a tenth unless the inputs say otherwise. */
const onPress = (energyPerOperationJ: number, cycleTimeS: number, share = 0.1, extra: Partial<D06Params> = {}): D06Params =>
  ({ operation: { kind: 'energy', energyPerOperationJ, share }, cycleTimeS, flywheelTurnsPerCycle: 9, ...extra });
/** The inputs of a fixture without the entries that belong to the question rather than to the model. */
const params = (inputs: Record<string, unknown>): D06Params => {
  const kept = ['operation', 'pulseShape', 'cycleTimeS', 'flywheelTurnsPerCycle', 'motor', 'inertiaKgM2', 'speed'];
  return Object.fromEntries(Object.entries(inputs).filter(([key]) => kept.includes(key))) as unknown as D06Params;
};

/** Compares got with one fixture leaf, list or group. */
function match(got: unknown, want: unknown, what: string): void {
  if (Array.isArray(want)) {
    expect(got, what).toHaveLength(want.length);
    want.forEach((w, i) => match((got as unknown[])[i], w, `${what}[${i}]`));
    return;
  }
  if (typeof want !== 'object' || want === null) { expect(got, what).toEqual(want); return; }
  const w = want as Record<string, unknown>;
  if ('value' in w) {
    const plain = typeof got === 'object' && got !== null && 'valueSI' in got ? (got as { valueSI: unknown }).valueSI : got;
    const tolerance = w.tolerance as Tolerance | undefined;
    if (!tolerance) { expect(plain, what).toEqual(w.value); return; }
    expect(typeof plain, what).toBe('number');
    expect(Math.abs((plain as number) - (w.value as number)), `${what}: ${String(plain)} for ${String(w.value)}`).toBeLessThanOrEqual(tolerance.atol + tolerance.rtol * tolerance.scale);
    return;
  }
  for (const [key, leaf] of Object.entries(w)) {
    if (key === 'line' || key === 'unit') continue;
    match((got as Record<string, unknown>)[key], leaf, `${what}.${key}`);
  }
}

/** A run's figures under the fixtures' names. */
function figures(r: D06Run): Record<string, unknown> {
  const flywheel = r.flywheel, stored = flywheel?.energyRun.kind === 'curve' ? flywheel.energyRun : null;
  return {
    ...r, punchTimeS: r.operationTimeS, punchAngleRad: r.operationAngleRad, inertiaKgM2: r.params.inertiaKgM2,
    energyNeededJ: r.flywheelEnergyJ, peakPulseTorqueNm: r.pulseTorqueNm, smallestInertiaAtThisSpeedKgM2: r.smallestInertiaKgM2,
    speedMaxRadS: flywheel?.speedMaxRadS, speedMinRadS: flywheel?.speedMinRadS, coefficient: flywheel?.coefficientOfFluctuationOfSpeed,
    shortfallJ: -r.netEnergyPerCycleJ,
    lowestStoredEnergyJ: stored?.energyMin.status === 'valid' ? stored.energyMin.valueJ : undefined,
    highestStoredEnergyJ: stored?.energyMax.status === 'valid' ? stored.energyMax.valueJ : undefined,
  };
}

/** The midpoint inertia for a total coefficient, on D03's helper. */
const sized = (energyJ: number, speed: number, coefficient: number) => (inertiaFor(energyJ, speed, coefficient).data as { inertiaKgM2: number }).inertiaKgM2;

/** ∫ω dt by Simpson's rule on queries of a timed run. */
function angleTurned(r: D06Run, from: number, to: number): number {
  const n = 2000, h = (to - from) / n;
  let sum = 0;
  for (let i = 0; i <= n; i++) sum += value(model.d06Query(r, from + i * h).data!.speedRadS) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return (sum * h) / 3;
}

/** Whole holes a motor that is too small gets through, hole by hole, from the speed of the balanced flywheel. */
function holesBeforeStopping(p: D06Params): number {
  const balanced = call({ ...p, motor: { kind: 'balanced' } });
  const short = -(model.d06Run(p).data as D06Run).netEnergyPerCycleJ;
  const during = balanced.flywheelEnergyJ, inertia = p.inertiaKgM2!;
  let speed = value(balanced.speedBeforeRadS), holes = 0;
  for (;;) {
    const through = speedAfter(speed, during, inertia);
    if (through.status !== 'valid') return holes;
    holes++;
    speed = value(speedAfter(value(through), short - during, inertia));
  }
}

function actual(f: Fixture): Record<string, unknown> {
  const inputs = f.inputs, id = f.id, expected = f.expected ?? {};
  if (id === 'D06-F0') {
    const r = call(params(inputs));
    return { ...figures(r), energyReturnedBetweenOperationsJ: r.motorPowerW * value(r.rechargeTimeS) };
  }
  if (id === 'D06-F1' || id === 'D06-F12') {
    const p = params(inputs), ledger = call(p), speed = (TURN * p.flywheelTurnsPerCycle!) / p.cycleTimeS!;
    const inertiaKgM2 = sized(ledger.flywheelEnergyJ, speed, inputs.allowedCoefficient as number);
    const run = (inertia: number, operation: Operation = p.operation) => call({ ...p, operation, inertiaKgM2: inertia });
    const at = (inertia: number) => ({ ...figures(run(inertia)), inertiaKgM2: inertia });
    const plate = (inertia: number) => (entry: Record<string, unknown>) => {
      const t = (entry.plateThicknessM as { value?: number }).value ?? (entry.plateThicknessM as number);
      return { ...figures(run(inertia, { ...(p.operation as PunchOperation), plateThicknessM: t })), plateThicknessM: t };
    };
    const list = (key: string) => (expected[key] ?? []) as Record<string, unknown>[];
    return {
      ...figures(run(inertiaKgM2)),
      experimentInitialState: at(16),
      plateTableSizedFlywheel: list('plateTableSizedFlywheel').map(plate(inertiaKgM2)),
      plateTableAt16KgM2: list('plateTableAt16KgM2').map(plate(16)),
      flywheelTable: list('flywheelTable').map((entry) => at((entry.inertiaKgM2 as { value?: number }).value ?? (entry.inertiaKgM2 as number))),
    };
  }
  if (id === 'D06-F4') {
    const p = params(inputs), r = call(p, 'infeasible');
    return { ...figures(r), energyInPerCycleJ: r.motorPowerW * value(r.cycleTimeS), energyOutPerCycleJ: r.energyPerOperationJ, holesBeforeStoppingFromSizedSpeed: holesBeforeStopping(p) };
  }
  if (id === 'D06-F5') {
    const r = call(params(inputs)), t = value(r.operationTimeS), cycle = value(r.cycleTimeS);
    return { ...figures(r), shareOfTime: t / cycle, shareOfAngle: angleTurned(r, 0, t) / (angleTurned(r, 0, t) + angleTurned(r, t, cycle)) };
  }
  if (id === 'D06-F8') {
    const r = call({ operation: inputs.holePunch as PunchOperation, cycleTimeS: 2, flywheelTurnsPerCycle: 9 });
    return { uniformSpeed: { share: r.dutyFraction, motorEnergyDuringOperationJ: r.motorEnergyDuringOperationJ, flywheelEnergyJ: r.flywheelEnergyJ } };
  }
  if (id === 'D06-F9' || id === 'D06-F17') {
    const data = model.d06Punch(inputs as unknown as PunchOperation).data as { largestForceN: number; energyPerOperationJ: number };
    return { ...data, slipWithoutHalfJ: data.largestForceN * (inputs.plateThicknessM as number) };
  }
  if (id === 'D06-F10' || id === 'D06-F11' || id === 'D06-F18') return figures(call(onPress(inputs.energyPerOperationJ as number, inputs.cycleTimeS as number)));
  if (id === 'D06-F13' || id === 'D06-F14') {
    const r = call(params(inputs)), high = (inputs.speed as { speedRadS: number }).speedRadS, low = inputs.lowestSpeedRadS as number, mid = (high + low) / 2;
    return { ...figures(r), inertiaKgM2: sized(r.flywheelEnergyJ, mid, (high - low) / mid) };
  }
  if (id === 'D06-F19') return figures(call(onPress(inputs.energyPerOperationJ as number, 2, inputs.share as number)));
  if (id === 'D06-F20') {
    const i = inputs as Record<string, number>;
    const r = call(onPress(i.energyPerOperationJ!, 2, i.motorEnergyDuringOperationJ! / i.energyPerOperationJ!));
    return { ...figures(r), inertiaKgM2: sized(r.flywheelEnergyJ, i.speedMidRadS!, i.allowedCoefficient!) };
  }
  if (id === 'D06-F21') {
    const energy = (t: number) => model.d06Punch({ ...punch, holeDiameterM: inputs.holeDiameterM as number, plateThicknessM: t }).data!.energyPerOperationJ!;
    return { energyRatio: energy(inputs.plateThicknessToM as number) / energy(inputs.plateThicknessFromM as number) };
  }
  if (id === 'D06-F30') {
    const r = call(onPress(inputs.energyPerOperationJ as number, inputs.cycleTimeS as number, 0.1, { motor: inputs.motor as D06Params['motor'] & object }), 'infeasible');
    return { ...figures(r), energyInPerCycleJ: r.motorPowerW * value(r.cycleTimeS) };
  }
  return figures(call(params(inputs), f.status));
}

describe('every fixture of draft/fixtures.json', () => {
  it('is here: 35 fixtures with unique names', () => { expect(fixtures).toHaveLength(35); expect(new Set(fixtures.map((c) => c.id)).size).toBe(35); });

  for (const f of fixtures) it(f.id, () => {
    if (f.status === 'invalid-input' || f.status === 'unsupported') {
      const got = f.id === 'D06-F29' ? model.d06Punch(f.inputs as unknown as PunchOperation) : model.d06Run(params(f.inputs));
      expect(got.status).toBe(f.status);
      expect(codes(got.diagnostics)).toEqual([...f.codes!].sort());
      return;
    }
    if (f.id === 'D06-F30') expect(codes(model.d06Run(onPress(1400, 3, 0.1, { motor: f.inputs.motor as D06Params['motor'] & object })).diagnostics)).toEqual(f.codes);
    else if (f.id !== 'D06-F8' && 'operation' in f.inputs) {
      // F1 and F12 give an allowed coefficient in place of the inertia: their run here is the bookkeeping only.
      const got = model.d06Run(params(f.inputs));
      expect(got.status).toBe(f.status);
      expect(codes(got.diagnostics)).toEqual([...(f.codes ?? [])].sort());
    }
    // Of F8 only the uniform-speed share is the model's; the two crank-driven figures are the reference's own.
    match(actual(f), f.id === 'D06-F8' ? { uniformSpeed: f.expected!.uniformSpeed } : f.expected ?? {}, f.id);
  });
});

describe('properties (SSOT 5.2)', () => {
  const ledger = (extra: Partial<D06Params> = {}) => call({ ...press, inertiaKgM2: 16, ...extra });

  it('splits the energy between motor and flywheel, with the power of the average duty and D02’s fluctuation as the flywheel’s share', () => {
    for (const t of [0.006, 0.012, 0.018]) {
      const r = ledger({ operation: { ...punch, plateThicknessM: t } });
      expect(r.motorEnergyDuringOperationJ + r.flywheelEnergyJ).toBeCloseTo(r.energyPerOperationJ, 9);
      expect(r.motorPowerW * 2).toBeCloseTo(r.energyPerOperationJ, 9);
      expect(r.flywheelEnergyJ).toBeCloseTo(r.energyPerOperationJ * (1 - r.dutyFraction), 8);
      expect(r.energyPerOperationJ / t ** 2).toBeCloseTo(ledger().energyPerOperationJ / 0.012 ** 2, 4);
    }
  });

  it('has the time share equal to the angle share and the cycle time Θ/ω_mid for the rectangle, and returns to its speed', () => {
    for (const inertiaKgM2 of [3, 16, 100]) {
      const r = ledger({ inertiaKgM2 });
      expect(value(r.operationTimeS) / value(r.cycleTimeS)).toBeCloseTo(r.dutyFraction, 9);
      expect(value(r.cycleTimeS)).toBeCloseTo(2, 9);
      expect(value(model.d06Query(r, value(r.cycleAngleRad)).data!.speedRadS)).toBeCloseTo(value(r.speedBeforeRadS), 9);
    }
  });

  it('stalls exactly when the flywheel holds no more than the energy the operation needs', () => {
    const need = ledger().flywheelEnergyJ, speed = 28, limit = (2 * need) / speed ** 2;
    const at = (inertiaKgM2: number) => model.d06Run({ ...press, inertiaKgM2, speed: { kind: 'before-operation', speedRadS: speed } }).status;
    expect(at(limit * 1.000001)).toBe('valid');
    expect(at(limit * 0.999999)).toBe('event-limited');
  });

  it('gives E per cycle and no more from a motor with power to spare', () => {
    for (const powerW of [700, 1000, 4000, 20000]) {
      const r = ledger({ motor: { kind: 'steady-torque', powerW } });
      const torque = value(r.motorTorqueNm), stop = value(r.motorStopsAtAngleRad);
      const given = stop <= value(r.operationAngleRad) + 1e-9 ? r.energyPerOperationJ : torque * stop;
      expect(given).toBeCloseTo(r.energyPerOperationJ, 8);
      expect(value(r.idleTimeS)).toBeGreaterThan(0);
      // Idling at the highest speed shortens the cycle, unless the motor follows the load and the speed never changes.
      if (r.flywheelEnergyJ > 0) expect(value(r.cycleTimeS)).toBeLessThan(2);
      else expect(value(r.cycleTimeS)).toBeCloseTo(2, 9);
    }
  });

  it('has the fastest rate times E equal to the power when the motor cannot do the operation alone', () => {
    const r = call({ operation: { kind: 'timed', energyPerOperationJ: 900, operationTimeS: 0.5 }, motor: { kind: 'steady-power', powerW: 450 } });
    expect(value(r.fastestSteadyRatePerS) * 900).toBeCloseTo(450, 9);
    expect(value(r.cycleTimeS)).toBe(2);
  });
});

describe('states, queries and input rules', () => {
  const refused = (p: unknown) => {
    const o = model.d06Run(p as D06Params);
    expect(o.status).toBe('invalid-input');
    return codes(o.diagnostics);
  };

  it('refuses what is missing, unknown or out of range', () => {
    expect(refused(null)).toEqual(['D06.not-finite']);
    expect(refused({ ...press, cycleTimeS: undefined })).toEqual(['D06.not-finite']);
    expect(refused({ ...press, flywheelTurnsPerCycle: 60 })).toEqual(['D06.turns-out-of-range']);
    expect(refused({ ...press, inertiaKgM2: 1e6 })).toEqual(['D06.inertia-out-of-range']);
    expect(refused({ ...press, motor: { kind: 'steady-torque', powerW: 0 } })).toEqual(['D06.motor-power-out-of-range']);
    expect(refused({ ...press, operation: { ...punch, holeDiameterM: 0.011 } })).toEqual(['D06.plate-too-thick']);
    // A plate as thick as the hole is wide is the end of the thickness control, and is accepted.
    expect(model.d06Punch({ ...punch, plateThicknessM: 0.02 }).status).toBe('valid');
    expect(refused({ ...press, gear: 3 })).toEqual(['D06.unknown-field']);
    expect(refused({ ...press, operation: { kind: 'saw' } })).toEqual(['D06.kind-unknown']);
    expect(refused({ operation: { kind: 'timed', energyPerOperationJ: 100, operationTimeS: 3 }, cycleTimeS: 2 })).toEqual(['D06.duty-fraction-out-of-range']);
    expect(refused({ ...press, speed: { kind: 'before-operation', speedRadS: 3000 } })).toEqual(['D03.speed-out-of-range']);
  });

  it('refuses the other mixed pairings and a triangle the motor outruns', () => {
    const timed: Operation = { kind: 'timed', energyPerOperationJ: 1000, operationTimeS: 0.5 };
    expect(codes(model.d06Run({ operation: timed, cycleTimeS: 2, motor: { kind: 'steady-torque', powerW: 900 } }).diagnostics)).toEqual(['D06.mixed-schedule']);
    expect(codes(model.d06Run({ operation: timed, cycleTimeS: 2, inertiaKgM2: 5, speed: { kind: 'from-rate' } }).diagnostics)).toEqual(['D06.mixed-schedule']);
    const o = model.d06Run({ ...press, pulseShape: 'triangle', motor: { kind: 'steady-torque', powerW: 17000 } });
    expect(o.status).toBe('unsupported');
    expect(codes(o.diagnostics)).toEqual(['D06.motor-outruns-pulse']);
  });

  it('passes on D03’s refusal of a flywheel too light for the mean speed', () => {
    const o = model.d06Run({ ...press, inertiaKgM2: 0.5 });
    expect(o.status).toBe('infeasible');
    expect(codes(o.diagnostics)).toEqual(['D03.no-running-speed']);
    expect(value((o.data as D06Run).smallestInertiaKgM2)).toBeCloseTo(0.7978968, 6);
  });

  it('queries a timed run through the operation, the recharge and the idle time, and ends at a stall', () => {
    const r = call(params(fixture('D06-F26-1').inputs));
    const at = (t: number) => model.d06Query(r, t).data!;
    expect(value(at(0).speedRadS)).toBeCloseTo(value(r.speedBeforeRadS), 12);
    expect(value(at(0.8).speedRadS)).toBeCloseTo(value(r.speedAfterRadS), 12);
    expect(value(at(4.5).speedRadS)).toBeCloseTo(value(r.speedBeforeRadS), 12);
    expect(value(at(5.8).speedRadS)).toBeCloseTo(value(r.speedAfterRadS), 12);
    expect(at(1).speedLinearisedRadS!.status).toBe('unsupported');
    const stall = call(params(fixture('D06-F27').inputs), 'event-limited');
    expect(model.d06Query(stall, value(stall.stallTimeS) + 0.01).status).toBe('event-limited');
    expect(value(model.d06Query(stall, value(stall.stallTimeS)).data!.speedRadS)).toBeCloseTo(0, 6);
  });

  it('has no speeds without a flywheel', () => {
    const r = call({ operation: punch, cycleTimeS: 2, flywheelTurnsPerCycle: 9 });
    expect(r.speedBeforeRadS.status).toBe('unsupported');
    expect(model.d06Query(r, 0).status).toBe('unsupported');
  });
});

describe('the entries for the screen', () => {
  const own = (key: string): number => (file as unknown as { written: Record<string, { value: number }> }).written[key]!.value;
  const punchTime = 0.12, mid = (270 * Math.PI) / 30;

  it('gives the sheared area of the three punches, as the reference does', () => {
    const area = (change: Partial<PunchOperation>) => model.d06Punch({ ...punch, ...change }).data!.shearedAreaM2;
    expect(area({})).toBeCloseTo(own('sharedAreaPreset'), 12);
    expect(area(fixture('D06-F9').inputs as unknown as PunchOperation)).toBeCloseTo(own('p002Area'), 12);
    expect(area(fixture('D06-F17').inputs as unknown as PunchOperation)).toBeCloseTo(own('p101Area'), 12);
  });
  it('says what a motor with power to spare does: refills the flywheel, or leaves it nothing to give', () => {
    const says = (p: D06Params) => model.d06Run(p).diagnostics.find((d) => d.code === 'D06.motor-idles')!.message;
    // 1000 W refills and then idles; 12 kW follows the punch, so the flywheel neither gives nor gets anything.
    expect(says(params(fixture('D06-F25').inputs))).toMatch(/It refills the flywheel in \d+\.\d\d s and then idles until the next hole\.$/);
    expect(says({ ...press, motor: { kind: 'steady-torque', powerW: 12000 } })).toBe('The motor has power to spare. The flywheel gives nothing, and the motor idles until the next hole.');
    expect(says(params(fixture('D06-F26-3').inputs))).toBe('The motor has power to spare. The flywheel gives nothing, and the motor idles until the next operation.');
  });
  it('asks a timed operation with a flywheel for its speed as a mixed schedule', () => {
    const o = model.d06Run({ operation: { kind: 'timed', energyPerOperationJ: 1000, operationTimeS: 0.5 }, cycleTimeS: 2, inertiaKgM2: 5 });
    expect(o.status).toBe('unsupported');
    expect(o.diagnostics).toMatchObject([{ code: 'D06.mixed-schedule', message: model.SENTENCES.mixedSpeed, fields: ['speed.kind'] }]);
  });

  it('states the results a page prints, as the reference does', () => {
    const balanced = model.d06During(call(press));
    expect(value(balanced.operationPowerW) / 1000).toBeCloseTo(own('sharedPunchPowerKW'), 9);
    expect(balanced.stallShare.status).not.toBe('valid');
    const stalled = model.d06During(call({ ...press, inertiaKgM2: fixture('D06-F3').inputs.inertiaKgM2 as number, speed: { kind: 'before-operation', speedRadS: mid } }, 'event-limited'));
    expect(value(stalled.netTorqueNm)).toBeCloseTo(own('p011Net'), 9);
    expect(100 * value(stalled.stallShare)).toBeCloseTo(own('p011Percent'), 9);
    const weak = model.d06Run({ ...press, motor: { kind: 'steady-torque', powerW: 500 } });
    expect(model.d06During((weak as { data: D06Run }).data).motorEnergyPerCycleJ).toBeCloseTo(own('p011MotorPerCycle'), 9);
  });
  it('finds how much more a pulse that rises and falls in straight lines asks of the flywheel', () => {
    const share = model.d06FallingForceExtraShare(press);
    expect((share as unknown as { data: { extraShare: number } }).data.extraShare).toBeCloseTo(own('fallingForceExtraShare'), 9);
  });
  it('finds the flywheel at a time of the cycle', () => {
    const run = call(press);
    const at = (t: number) => {
      const r = model.d06AtTime(run, t);
      expect(r.status).toBe('valid');
      return (r as { data: { angleRad: number; speedRadS: unknown } }).data;
    };
    const before = value(run.speedBeforeRadS), after = value(run.speedAfterRadS);
    expect(at(0).angleRad).toBeCloseTo(0, 9);
    // With a flat pulse the speed changes evenly in time, so half way through each part it is the middle speed.
    expect(value(at(punchTime / 2).speedRadS)).toBeCloseTo((before + after) / 2, 9);
    expect(value(at(punchTime / 2).speedRadS)).toBeCloseTo(mid, 9);
    expect(value(at(punchTime).speedRadS)).toBeCloseTo(after, 9);
    expect(at(punchTime).angleRad).toBeCloseTo(value(run.operationAngleRad), 9);
    expect(value(at(punchTime + (2 - punchTime) / 2).speedRadS)).toBeCloseTo((before + after) / 2, 9);
    expect(at(value(run.cycleTimeS)).angleRad).toBeCloseTo(value(run.cycleAngleRad), 9);
  });
  it('refuses a time outside the cycle, and a time after the stop', () => {
    const run = call(press);
    expect(model.d06AtTime(run, -1).status).toBe('invalid-input');
    expect(model.d06AtTime(run, 2.1).status).toBe('invalid-input');
    const stalled = call({ ...press, inertiaKgM2: 2, speed: { kind: 'before-operation', speedRadS: mid } }, 'event-limited');
    expect(model.d06AtTime(stalled, value(stalled.stallTimeS)).status).toBe('valid');
    expect(model.d06AtTime(stalled, value(stalled.stallTimeS) + 0.01)).toMatchObject({ status: 'event-limited', diagnostics: [{ code: 'D06.stall' }] });
    expect(model.d06AtTime(call({ ...press, inertiaKgM2: undefined } as unknown as D06Params), 0).status).toBe('unsupported');
  });
  it('counts the holes a motor too small punches, as the reference does', () => {
    const r = model.d06Slowdown(params(fixture('D06-F4').inputs));
    expect(r.status).toBe('valid');
    const data = (r as unknown as { data: { holes: number; startSpeedsRadS: number[] } }).data;
    expect(data.holes).toBe((fixture('D06-F4').expected!.holesBeforeStoppingFromSizedSpeed as { value: number }).value);
    expect(data.startSpeedsRadS).toHaveLength(data.holes + 1);
    expect(data.startSpeedsRadS[1]).toBeCloseTo(own('slowdownSecondSpeed'), 9);
    expect(data.startSpeedsRadS[data.holes]).toBeCloseTo(own('slowdownStoppingSpeed'), 9);
    const triangle = model.d06Slowdown({ ...params(fixture('D06-F4').inputs), pulseShape: 'triangle' });
    expect((triangle as unknown as { data: { holes: number } }).data.holes).toBe(own('slowdownTriangleHoles'));
  });
  it('counts no holes where the motor is big enough, and passes a refusal on', () => {
    expect(model.d06Slowdown(press)).toMatchObject({ status: 'valid', data: { holes: null, startSpeedsRadS: [] } });
    expect(model.d06Slowdown({ ...press, cycleTimeS: 0 }).status).toBe('invalid-input');
    expect(model.d06Slowdown({ ...press, inertiaKgM2: undefined, motor: { kind: 'steady-torque', powerW: 500 } } as unknown as D06Params).status).toBe('unsupported');
  });
});
