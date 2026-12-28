// D12 models against every fixture of draft/fixtures.json, read in place, then the property tests of SSOT 5.2 and the input rules that
// no fixture covers. Expected numbers never come from the models. The fixtures write the inputs with short names; the maps below
// give them the names of SSOT 2.3 and 2.4.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { VehicleInput, VehicleRun, WheelInput, WheelRun, WheelPoint } from '../model';

type Leaf = { value: unknown; atol?: number; rtol?: number; unit?: string; compare?: string };
type Bag = Record<string, unknown>;
type Fixture = { id: string; model: string; inputs: Bag; expected: Bag };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = new Map(fixtures.map((f) => [f.id, f]));
const RPM = model.RAD_S_PER_REV_MIN;
const G = model.STANDARD_GRAVITY;

/** Leaves that a test has compared; at the end every leaf of every fixture must be here. */
const seen = new Set<Leaf>();
const isLeaf = (x: unknown): x is Leaf => typeof x === 'object' && x !== null && 'value' in x && ('atol' in x || 'compare' in x);

/** Compares a value (or list) from the model with a fixture leaf in the leaf's own unit. */
function near(got: unknown, leaf: unknown, what = ''): void {
  if (!isLeaf(leaf)) throw Error(`no fixture value for ${what}`);
  seen.add(leaf);
  const wants = [leaf.value].flat(), gots = [got].flat();
  expect(gots, what).toHaveLength(wants.length);
  wants.forEach((want, i) => {
    if (leaf.compare === 'exact') return expect(gots[i], what).toBe(want);
    expect(typeof gots[i], what).toBe('number');
    const g = (gots[i] as number) / (leaf.unit === 'rev/min' ? RPM : 1);
    expect(Math.abs(g - (want as number)), `${what} ${g} against ${String(want)}`).toBeLessThanOrEqual(leaf.atol! + leaf.rtol! * Math.abs(want as number));
  });
}
const at = (x: unknown, key: string) => (x as Bag)[key] as Bag;
const without = (bag: object, ...keys: string[]) => Object.fromEntries(Object.entries(bag).filter(([k]) => !keys.includes(k)));

const NAMES: Record<string, string> = {
  k: 'radiusOfGyrationM', omega: 'spinRateRadPerS', sense: 'spinSense', Omega: 'precessionRateRadPerS', axis: 'precessionAxis',
  span: 'bearingSpanM', d: 'pivotDistanceM', v: 'speedMPerS', R: 'radiusM',
};
const named = (inputs: Bag, mass: string): Bag => Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k === 'm' ? mass : (NAMES[k] ?? k), v]));
const vehicleInput = (inputs: Bag) => named(inputs, 'rotorMassKg') as unknown as VehicleInput;
const wheelInput = (inputs: Bag) => named(inputs, 'wheelMassKg') as unknown as WheelInput;

function data<T>(r: { status: string; data?: unknown; diagnostics: { code: string }[] }): T {
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return r.data as T;
}
const vehicle = (inputs: Bag) => data<VehicleRun>(model.solveVehicle(vehicleInput(inputs)));
const wheel = (inputs: Bag) => data<WheelRun>(model.solveWheel(wheelInput(inputs)));
const point = (inputs: Bag, t: number) => data<WheelPoint>(model.queryWheel(wheelInput(inputs), t));
const codes = (r: { status: string; diagnostics: { code: string }[] }) => [r.status, ...r.diagnostics.map((d) => d.code)];

/** Every expected entry a vehicle fixture can give. */
function checkVehicle({ inputs, expected: e }: Fixture): void {
  const r = vehicle(inputs);
  const got: Record<string, () => unknown> = {
    I: () => r.inertiaKgM2, H: () => r.angularMomentum.vector, Omega: () => r.precession.vector,
    beta: () => (r.angleBetweenDeg.status === 'valid' ? r.angleBetweenDeg.valueSI : r.angleBetweenDeg.status),
    M_active: () => r.activeCouple.vector, M_active_axis: () => r.activeCoupleAxis.value ?? r.activeCoupleAxis.status,
    M_reactive: () => r.reactiveCouple.vector, M_reactive_axis: () => r.reactiveCoupleAxis.value ?? r.reactiveCoupleAxis.status,
    size: () => r.activeCouple.size, tendency: () => r.tendency, reason: () => r.zeroCoupleReason,
    pair: () => r.bearingCouplePairN, weightShare: () => r.weightSharePerBearingN,
    rotorOnFront: () => r.rotorOnFrontBearingN, rotorOnBack: () => r.rotorOnBackBearingN,
    downwardFront: () => r.downwardLoadFrontN, downwardBack: () => r.downwardLoadBackN,
    // Route B of the reference turns H with a quaternion: it is the same couple.
    routeB_active: () => r.activeCouple.vector,
  };
  for (const [key, leaf] of Object.entries(e)) {
    // Not outputs of the model: the reference's verdict on the old hand-check, and a force the model leaves out.
    if (key === 'status' || key === 'handCheck' || key === 'notInModel') { if (isLeaf(leaf)) seen.add(leaf); continue; }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key]!(), leaf, key);
  }
  expect(r.bearingCouplePairN === undefined).toBe(inputs.span === undefined);
}

const checks: Record<string, (f: Fixture) => void> = {
  'D12-F1': ({ inputs, expected: e }) => {
    const r = wheel(inputs);
    near(r.inertiaKgM2, e.I); near(r.angularMomentumSize, e.Iomega); near(r.weightCoupleNm, e.weightCouple);
    near(r.precessionRateRadPerS, e.Omega_z); near(r.precessionRateRadPerS, e.Omega_rpm);
    near(r.turnPeriodS, e.period); near(r.ratioPrecessionToSpin, e.ratio);
    expect(r.precessionSense).toBe('anticlockwise-from-above');
    seen.add(e.sense as Leaf);
    // The closed forms of the fixture's row at the query times (SSOT 5.1).
    const T = r.turnPeriodS, quarter = point(inputs, T / 4), half = point(inputs, T / 2);
    const close = (a: readonly number[], b: readonly number[]) => a.forEach((x, i) => expect(Math.abs(x - b[i]!)).toBeLessThanOrEqual(1e-9));
    close([quarter.azimuthRad, ...quarter.wheelCentreM], [1.5707963267949, 0, 0.1, 0]);
    close([...quarter.angularMomentum, ...quarter.weightCouple], [0, 0.678584013175395, 0, -1.176798, 0, 0]);
    close([half.azimuthRad, ...half.wheelCentreM], [Math.PI, -0.1, 0, 0]);
    close([point(inputs, 10).azimuthRad, point(inputs, 60).azimuthRad, point(inputs, 0).azimuthRad], [17.3419646963571, 104.051788178142, 0]);
  },
  'D12-F2': (f) => checkStand(f),
  'D12-F3': ({ inputs, expected: e }) => {
    checkStand({ inputs, expected: Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('ratio1') && !k.startsWith('ratio6'))) } as Fixture);
    const rate = (w: number) => wheel({ ...inputs, omega: w * RPM }).precessionRateRadPerS;
    near(rate(1500) / rate(3000), e.ratio1500to3000); near(rate(6000) / rate(3000), e.ratio6000to3000);
  },
  'D12-F4': (f) => checkStand(f),
  'D12-F5': ({ inputs, expected: e }) => {
    const r = model.solveWheel(wheelInput(inputs));
    near(r.status, e.status); near(r.diagnostics[0]!.code, e.code);
    expect(r.diagnostics[0]!.message).toBe('Without spin, nothing holds the wheel up: it falls off the stand.');
  },
  'D12-F19': ({ inputs, expected: e }) => {
    const { slipSpinInRpm_Omega: slip, ...rest } = e;
    checkStand({ inputs, expected: rest } as Fixture);
    // The slip reads 240 rev/min as 240 rad/s.
    near(wheel({ ...inputs, omega: (inputs.omega as number) / RPM }).precessionRateRadPerS, slip);
  },
  'D12-F20': ({ inputs, expected: e }) => {
    const { Omega_z, ...given } = inputs, rate = Math.abs(Omega_z as number);
    // The weight couple and the inertia do not depend on the spin, so a run at any supported spin gives them.
    const any = wheel({ ...given, omega: 2000 });
    const omega = any.weightCoupleNm / (any.inertiaKgM2 * rate), r = wheel({ ...given, omega });
    near(r.inertiaKgM2, e.I); near(r.weightCoupleNm, e.weightCouple); near(omega, e.omega); near(omega, e.omega_rpm);
    near(r.angularMomentumSize, e.Iomega); near(r.precessionRateRadPerS, e.checkOmega_z); near(r.ratioPrecessionToSpin, e.ratio);
    // The slip reads 0.5 rev/s as 0.5 rad/s.
    near(any.weightCoupleNm / (any.inertiaKgM2 * (rate / (2 * Math.PI))), e.slipRevPerSecondAsRadPerSecond_rpm);
  },
  'D12-F21': ({ inputs, expected: e }) => {
    const r = vehicle(inputs);
    near(r.inertiaKgM2, e.I); near(r.angularMomentum.size, e.Iomega); near(r.activeCouple.size, e.size);
    near(vehicle({ ...inputs, omega: (inputs.omega as number) / RPM }).activeCouple.size, e.slipNotConverted);
    near(r.activeCouple.size / (inputs.k as number), e.slipNoSquare);
  },
  'D12-F22': ({ inputs, expected: e }) => {
    const [a, b] = (inputs.omega as number[]).map((omega) => wheel({ ...inputs, omega })) as [WheelRun, WheelRun];
    near(a.weightCoupleNm, e.weightCouple);
    near(a.precessionRateRadPerS, e.Omega_z_1200); near(a.precessionRateRadPerS, e.Omega_rpm_1200); near(a.ratioPrecessionToSpin, e.ratio_1200);
    near(b.precessionRateRadPerS, e.Omega_z_600); near(b.precessionRateRadPerS, e.Omega_rpm_600); near(b.ratioPrecessionToSpin, e.ratio_600);
    // Slips: the rad/s number read as rev/min, half the rate, and the ratio upside down.
    near(a.precessionRateRadPerS * RPM, e.slipRadAsRpm); near(a.precessionRateRadPerS / 2, e.slipHalved); near(1 / a.precessionRateRadPerS, e.slipInverted);
  },
  'D12-F23': ({ inputs, expected: e }) => {
    const r = vehicle(at(inputs, 'P103')), want = at(e, 'P103');
    near(r.activeCouple.vector, want.M_active); near(r.activeCoupleAxis.value, want.M_active_axis);
    near(r.reactiveCoupleAxis.value, want.M_reactive_axis); near(r.activeCouple.size, want.size);
    for (const row of Object.values(at(e, 'P104')) as Bag[]) {
      const got = vehicle({ ...at(inputs, 'P104'), ...(row.inputs as Bag) });
      near(got.activeCoupleAxis.value, row.M_active_axis);
    }
  },
  'D12-F24': ({ inputs, expected: e }) => {
    for (const key of ['P105', 'P106']) {
      for (const size of [{ m: 1, k: 1, omega: 1, Omega: 1 }, { m: 900, k: 0.4, omega: 300, Omega: 0.2 }]) {
        near(vehicle({ ...size, ...at(inputs, key) }).tendency, e[key], key);
      }
    }
  },
  'D12-F25': ({ inputs, expected: e }) => {
    const { slipSwapped, slipHalfSpan, loadsAddToWeight, ...rest } = e;
    checkVehicle({ inputs, expected: rest } as Fixture);
    const r = vehicle(inputs), half = vehicle({ ...inputs, span: (inputs.span as number) / 2 });
    near(r.downwardLoadBackN, at(slipSwapped, 'front')); near(r.downwardLoadFrontN, at(slipSwapped, 'back'));
    near(half.bearingCouplePairN, at(slipHalfSpan, 'pair')); near(half.downwardLoadFrontN, at(slipHalfSpan, 'front')); near(half.downwardLoadBackN, at(slipHalfSpan, 'back'));
    near(r.downwardLoadFrontN! + r.downwardLoadBackN!, loadsAddToWeight);
  },
  'D12-F26': ({ inputs, expected: e }) => {
    const { slipVertical, ...rest } = e;
    checkVehicle({ inputs, expected: rest } as Fixture);
    near(vehicle(inputs).bearingCouplePairN, slipVertical);
  },
  'D12-F27': ({ inputs, expected: e }) => {
    const given = without(inputs, 'queries'), run = wheel(given);
    for (const t of [-0.01, 60.001]) {
      const want = at(e, `t_${t}`);
      expect(codes(model.queryWheel(wheelInput(given), t))).toEqual([want.status, want.code]);
    }
    const last = point(given, 60), want = at(e, 't_60');
    near(last.azimuthRad, want.psi);
    near(((last.azimuthRad * 180) / Math.PI) % 360, want.psiAfterWholeTurns);
    const grid = model.turnTimes(run.turnPeriodS);
    near(grid.length - 1, e.gridIntervals);
    expect([grid[0], grid.at(-1)]).toEqual([0, run.turnPeriodS]);
    near(grid[1], e.step3000);
    near(model.turnTimes(wheel({ ...given, omega: 1500 * RPM }).turnPeriodS)[1], e.step1500);
    near(model.turnTimes(wheel({ ...given, omega: 6000 * RPM }).turnPeriodS)[1], e.step6000);
  },
  'D12-F28': ({ inputs, expected: e }) => {
    const rows = e.rows as Bag[];
    expect(rows).toHaveLength(12);
    for (const row of rows) {
      const r = vehicle({ ...inputs, sense: row.sense, axis: row.axis });
      expect([r.activeCoupleAxis.value ?? r.activeCoupleAxis.status, r.reactiveCoupleAxis.value ?? r.reactiveCoupleAxis.status, r.tendency])
        .toEqual([row.M_active_axis, row.M_reactive_axis, row.tendency]);
      const dot = (b: readonly number[]) => r.activeCouple.vector.reduce((sum, x, i) => sum + x * b[i]!, 0);
      expect(dot(r.angularMomentum.vector) === 0 && dot(r.precession.vector) === 0).toBe(row.perpendicular);
    }
  },
  'D12-F30': ({ expected: e }) => {
    for (const c of e.cases as Bag[]) {
      const r = data<model.TurnRun>(model.solveTurnRate(named(c.inputs as Bag, '') as unknown as model.TurnInput));
      near(r.turnRateRadPerS, c.Omega); near(r.circleTimeS, c.circleTime);
    }
    for (const c of e.invalid as Bag[]) expect(codes(model.solveTurnRate(named(c.inputs as Bag, '') as unknown as model.TurnInput))).toEqual([c.status, c.code]);
  },
  'D12-F31': ({ inputs, expected: e }) => {
    for (const c of e.cases as Bag[]) {
      const change = { ...(c.change as Bag) };
      for (const k of Object.keys(change)) if (change[k] === 'NaN') change[k] = Number.NaN;
      expect(codes(model.solveVehicle(vehicleInput({ ...inputs, ...change }))), JSON.stringify(change)).toEqual([c.status, c.code]);
    }
  },
  'D12-F32': ({ inputs, expected: e }) => {
    for (const [key, change] of [['d_0', { d: 0 }], ['m_0', { m: 0 }]] as const) {
      const want = at(e, key);
      expect(codes(model.solveWheel(wheelInput({ ...inputs, ...change })))).toEqual([want.status, want.code]);
    }
    for (const c of e.slowSpins as Bag[]) {
      const r = model.solveWheel(wheelInput({ ...inputs, omega: c.omega }));
      expect(codes(r)).toEqual(c.code ? [c.status, c.code] : [c.status]);
      near(r.data!.ratioPrecessionToSpin, c.ratio);
    }
    const any = wheel(inputs), slowest = Math.sqrt(any.weightCoupleNm / (any.inertiaKgM2 * model.MAX_PRECESSION_RATIO));
    near(slowest, e.slowestSupported); near(slowest, e.slowestSupported_rpm);
    expect(model.solveWheel(wheelInput({ ...inputs, omega: slowest * 1.000001 })).status).toBe('valid');
    expect(model.solveWheel(wheelInput({ ...inputs, omega: slowest * 0.999999 })).status).toBe('unsupported');
  },
};
/** A plain stand fixture: every entry is one run output. */
function checkStand({ inputs, expected: e }: Fixture): void {
  const r = wheel(inputs);
  const got: Record<string, () => unknown> = {
    I: () => r.inertiaKgM2, Iomega: () => r.angularMomentumSize, weightCouple: () => r.weightCoupleNm,
    Omega_z: () => r.precessionRateRadPerS, Omega_rpm: () => r.precessionRateRadPerS, period: () => r.turnPeriodS, ratio: () => r.ratioPrecessionToSpin,
  };
  for (const [key, leaf] of Object.entries(e)) {
    if (key === 'status') continue;
    // The fixture states the sense as a sentence; the model gives the matching code.
    if (key === 'sense') {
      expect(r.precessionSense).toBe(String((leaf as Leaf).value).startsWith('anticlockwise') ? 'anticlockwise-from-above' : 'clockwise-from-above');
      seen.add(leaf as Leaf);
      continue;
    }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key]!(), leaf, key);
  }
}
for (const id of [0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]) checks[`D12-F${id}`] = checkVehicle;
// F29 is a check of the reference alone: that the transverse inertia drops out of the couple. It is no input or output of the model.
const REFERENCE_ONLY = 'D12-F29';

describe('every fixture of draft/fixtures.json', () => {
  it('has a check for each of its 33 cases but the one that only tests the reference', () => {
    expect(fixtures).toHaveLength(33);
    expect(byId.get(REFERENCE_ONLY)!.model).toBe('reference route C only');
    expect([...Object.keys(checks), REFERENCE_ONLY].sort()).toEqual([...byId.keys()].sort());
  });
  for (const f of fixtures.filter((x) => x.id !== REFERENCE_ONLY)) {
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
const base: VehicleInput = { rotorMassKg: 30, radiusOfGyrationM: 0.2, spinRateRadPerS: 250, spinSense: 1, precessionRateRadPerS: 0.4, precessionAxis: '+z', bearingSpanM: 0.6 };
const run = (over: Partial<VehicleInput> = {}) => data<VehicleRun>(model.solveVehicle({ ...base, ...over }));
const every = model.PRECESSION_AXES.flatMap((precessionAxis) => ([1, -1] as const).map((spinSense) => ({ precessionAxis, spinSense })));
const flip = (axis: model.PrecessionAxis) => `${axis[0] === '+' ? '-' : '+'}${axis[1]}` as model.PrecessionAxis;
const close = (a: number, b: number, scale = 1) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * scale);

describe('properties', () => {
  it('reversing the spin or the turn reverses both couples; reversing both changes neither', () => {
    for (const c of every) {
      const r = run(c), spin = run({ ...c, spinSense: -c.spinSense as 1 | -1 }), turn = run({ ...c, precessionAxis: flip(c.precessionAxis) });
      const both = run({ spinSense: -c.spinSense as 1 | -1, precessionAxis: flip(c.precessionAxis) });
      for (let i = 0; i < 3; i++) {
        for (const other of [spin, turn]) { close(other.activeCouple.vector[i]!, -r.activeCouple.vector[i]!); close(other.reactiveCouple.vector[i]!, -r.reactiveCouple.vector[i]!); }
        close(both.activeCouple.vector[i]!, r.activeCouple.vector[i]!); close(both.reactiveCouple.vector[i]!, r.reactiveCouple.vector[i]!);
      }
    }
  });
  it('the couple is square to H and Ω, and its size is I ω Ω across the axis and zero along it', () => {
    for (const c of every) {
      const r = run(c), I = 30 * 0.2 * 0.2;
      for (const other of [r.angularMomentum.vector, r.precession.vector]) close(r.activeCouple.vector.reduce((s, x, i) => s + x * other[i]!, 0), 0);
      close(r.activeCouple.size, c.precessionAxis.endsWith('x') ? 0 : I * 250 * 0.4, I * 250 * 0.4);
    }
  });
  it('the bearing forces carry the weight and give the couple about the centre of mass', () => {
    for (const c of every) {
      const r = run(c), f = r.frontBearingOnRotorN!, b = r.backBearingOnRotorN!, s = 0.6;
      close(f[0] + b[0], 0); close(f[1] + b[1], 0); close(f[2] + b[2], 30 * G, 30 * G);
      // (s/2) x̂ × F_f − (s/2) x̂ × F_b.
      const moment = [0, (-s / 2) * (f[2] - b[2]), (s / 2) * (f[1] - b[1])];
      for (let i = 0; i < 3; i++) close(moment[i]!, r.activeCouple.vector[i]!, r.activeCouple.size + 1);
      close(r.downwardLoadFrontN! + r.downwardLoadBackN!, 30 * G, 30 * G);
    }
  });
  it('for a given wheel Ω ω is constant, the turn closes after one period, and size alone does not change a direction', () => {
    const w: WheelInput = { wheelMassKg: 2, radiusOfGyrationM: 0.1, pivotDistanceM: 0.15, spinRateRadPerS: 200, spinSense: -1 };
    const at200 = data<WheelRun>(model.solveWheel(w)), at400 = data<WheelRun>(model.solveWheel({ ...w, spinRateRadPerS: 400 }));
    close(at200.precessionRateRadPerS * 200, at400.precessionRateRadPerS * 400, 10);
    const q = (t: number) => data<WheelPoint>(model.queryWheel(w, t));
    close(q(1 + at200.turnPeriodS).azimuthRad - q(1).azimuthRad, -2 * Math.PI, 10);
    for (const c of every) {
      const small = run(c), big = run({ ...c, rotorMassKg: 3000, radiusOfGyrationM: 1.5 });
      expect([big.tendency, big.activeCoupleAxis.value]).toEqual([small.tendency, small.activeCoupleAxis.value]);
    }
  });
});

describe('input rules and states not covered by a fixture', () => {
  it('omits the bearing outputs without a span and refuses a null one', () => {
    expect(data<VehicleRun>(model.solveVehicle(without(base, 'bearingSpanM') as unknown as VehicleInput))).not.toHaveProperty('bearingCouplePairN');
    expect(codes(model.solveVehicle({ ...base, bearingSpanM: null as unknown as number }))).toEqual(['invalid-input', 'd12.not-valid']);
  });
  it('refuses a missing entry, a value outside its range and something that is not a record', () => {
    expect(codes(model.solveVehicle(without(base, 'precessionAxis') as unknown as VehicleInput))).toEqual(['invalid-input', 'd12.not-valid']);
    expect(codes(model.solveVehicle({ ...base, precessionRateRadPerS: 11 }))).toEqual(['invalid-input', 'd12.out-of-range']);
    expect(codes(model.solveVehicle({ ...base, spinRateRadPerS: '250' as unknown as number }))).toEqual(['invalid-input', 'd12.not-valid']);
    expect(model.solveVehicle(undefined as unknown as VehicleInput).status).toBe('invalid-input');
    expect(codes(model.solveTurnRate({ speedMPerS: 10, radiusM: 0.5 }))).toEqual(['invalid-input', 'd12.out-of-range']);
  });
  it('gives the rotor-not-spinning reason when nothing moves at all', () => {
    expect(run({ spinRateRadPerS: 0, precessionRateRadPerS: 0 })).toMatchObject({ zeroCoupleReason: 'the rotor is not spinning', tendency: 'none' });
  });
  it('gives no circle time to a vehicle standing still', () => {
    expect(data(model.solveTurnRate({ speedMPerS: 0, radiusM: 10 }))).toEqual({ turnRateRadPerS: 0 });
  });
  it('gives no point for a wheel that has no steady turn, or for a time that is no number', () => {
    const w: WheelInput = { wheelMassKg: 1.2, radiusOfGyrationM: 0.04, pivotDistanceM: 0.1, spinRateRadPerS: 0, spinSense: 1 };
    expect(codes(model.queryWheel(w, 1))).toEqual(['infeasible', 'd12.wheel-no-spin']);
    expect(codes(model.queryWheel({ ...w, spinRateRadPerS: 300 }, Number.NaN))).toEqual(['invalid-input', 'd12.not-valid']);
  });
  it('ends the export grid at the end of the time axis when a turn takes longer', () => {
    expect(model.turnTimes(500).at(-1)).toBe(model.MAX_TIME_S);
  });
});

describe('the spin from the rate seen, and a uniform disc', () => {
  const fx = (id: string) => file.fixtures.find((f) => f.id === id)!;
  const inputs = (id: string) => fx(id).inputs as unknown as Record<string, number>;
  const want = (id: string, key: string) => (fx(id).expected as unknown as Record<string, { value: number }>)[key]!.value;
  const p6 = inputs('D12-F20');
  const asked: model.SpinFromRateInput = { wheelMassKg: p6['m']!, radiusOfGyrationM: p6['k']!, pivotDistanceM: p6['d']!, precessionRateRadPerS: Math.abs(p6['Omega_z']!), precessionSense: p6['Omega_z']! > 0 ? 'anticlockwise-from-above' : 'clockwise-from-above' };

  it('gives the spin and its direction', () => {
    const r = model.solveWheelSpin(asked);
    expect(r.status).toBe('valid');
    if (r.status !== 'valid') return;
    expect(r.data.spinRateRadPerS / want('D12-F20', 'omega')).toBeCloseTo(1, 9);
    expect(r.data.inertiaKgM2 / want('D12-F20', 'I')).toBeCloseTo(1, 9);
    expect(r.data.weightCoupleNm / want('D12-F20', 'weightCouple')).toBeCloseTo(1, 9);
    expect(r.data.spinSense).toBe(p6['sense']);
    const other = model.solveWheelSpin({ ...asked, precessionSense: 'anticlockwise-from-above' });
    expect(other.status === 'valid' && other.data.spinSense).toBe(1);
  });
  it('refuses a wheel that does not go round, a rate too fast for the spin, and inputs that are not numbers', () => {
    expect(model.solveWheelSpin({ ...asked, precessionRateRadPerS: 0 }).status).toBe('infeasible');
    expect(model.solveWheelSpin({ ...asked, precessionRateRadPerS: 10 }).status).toBe('unsupported');
    expect(model.solveWheelSpin({ ...asked, precessionRateRadPerS: -1 }).status).toBe('invalid-input');
    expect(model.solveWheelSpin({ ...asked, precessionSense: 'level' as never }).diagnostics[0]!.message).toContain('seen from above');
  });
  it('gives a disc the radius of gyration of the turntable case', () => {
    expect(model.discRadiusOfGyrationM(0.15)).toBeCloseTo(inputs('D12-F18')['k']!, 12);
  });
});
