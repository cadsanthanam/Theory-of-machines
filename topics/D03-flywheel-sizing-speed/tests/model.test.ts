// D03 model against the topic's independent fixtures (draft/fixtures.json, written by the Python reference and read in place), the property
// tests of SSOT 5.2 and the input rules no fixture covers. Expected numbers never come from the model. Keys that begin `referenceOnly` are
// the reference's own comparison with a moving mass, which this model does not compute (SSOT 2.4.11); they are not compared.
import { describe, expect, it } from 'vitest';
import { d02Query, d02Run } from '../../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Params, D02Query, D02Run } from '../../D02-turning-moment-energy/model';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D03Params, D03Query, D03Run, SpeedStatement } from '../model';

type Tolerance = { rtol: number; atol: number; scale: number };
type Leaf = { value: unknown; tolerance?: Tolerance };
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
const energyRun = (energy: D02Params) => d02Run(energy).data as D02CurveRun;
const swingOf = (energy: D02Params) => value(energyRun(energy).fluctuationOfEnergyJ);
const sized = (swing: number, speed: number, coefficient: number) => (model.inertiaFor(swing, speed, coefficient).data as { inertiaKgM2: number }).inertiaKgM2;
const run = (p: D03Params): D03Run => {
  const r = model.d03Run(p);
  expect(r.status, codes(r.diagnostics).join()).toBe('valid');
  return r.data as D03Run;
};
const stalled = (p: D03Params): D03Run => {
  const r = model.d03Run(p);
  expect(r.status).toBe('event-limited');
  expect(codes(r.diagnostics)).toEqual(['D03.stall']);
  return r.data as D03Run;
};
const query = (r: D03Run, angle: number): D03Query => model.d03Query(r, angle).data as D03Query;
const midpoint = (speedRadS: number): SpeedStatement => ({ kind: 'midpoint', speedRadS });
/** A torque curve whose stored energy swings by `swing` joules: T − T_m = (swing/2) sin θ. */
const swinging = (swing: number): D02Params => ({ curve: { kind: 'harmonic', cycleSpanRad: TURN, meanTorqueNm: 100, harmonics: [{ order: 1, cosNm: 0, sinNm: swing / 2 }] } });
const PRESET = fixture('D03-F2a').inputs.energy as D02Params;
const params = (inputs: Record<string, unknown>, extra: Partial<D03Params> = {}): D03Params =>
  ({ energy: inputs.energy, inertiaKgM2: inputs.inertiaKgM2, speed: inputs.speed, ...extra }) as D03Params;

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
    const leaf = w as Leaf;
    const plain = typeof got === 'object' && got !== null && 'valueSI' in got ? (got as { valueSI: unknown }).valueSI : got;
    if (!leaf.tolerance) { expect(plain, what).toEqual(leaf.value); return; }
    const allowed = leaf.tolerance.atol + leaf.tolerance.rtol * leaf.tolerance.scale;
    const values = [leaf.value].flat() as number[], gots = [plain].flat() as number[];
    expect(gots, what).toHaveLength(values.length);
    values.forEach((v, i) => {
      expect(typeof gots[i], what).toBe('number');
      expect(Math.abs(gots[i]! - v), `${what}: ${gots[i]} for ${v}`).toBeLessThanOrEqual(allowed);
    });
    return;
  }
  for (const [key, leaf] of Object.entries(w)) {
    if (key === 'line' || key === 'unit' || key.startsWith('referenceOnly')) continue;
    match((got as Record<string, unknown>)[key], leaf, `${what}.${key}`);
  }
}

/** The largest value of f over one turn: a scan and then a golden-section search. */
function largest(f: (x: number) => number): { at: number; value: number } {
  let at = 0;
  for (let i = 1; i <= 3600; i++) if (f((i / 3600) * TURN) > f(at)) at = (i / 3600) * TURN;
  let a = at - TURN / 3600, b = at + TURN / 3600;
  const g = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 80; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) > f(d)) b = d; else a = c; }
  return { at: (a + b) / 2, value: f((a + b) / 2) };
}
const linearGap = (r: D03Run) => largest((x) => { const q = query(r, x); return Math.abs(value(q.speedLinearisedRadS) - value(q.speedRadS)); }).value;

/** The speed curve's figures of a completed run, by the names the fixtures use. */
function figures(r: D03Run): Record<string, unknown> {
  const mid = value(r.speedMidRadS), mean = r.timeMeanSpeedRadS.status === 'valid' ? r.timeMeanSpeedRadS.valueSI : Number.NaN;
  const atMax = r.speedMaxAngleRad.status === 'valid' ? query(r, r.speedMaxAngleRad.valueSI) : null;
  const atMin = r.speedMinAngleRad.status === 'valid' ? query(r, r.speedMinAngleRad.valueSI) : null;
  return {
    ...r, inertiaKgM2: r.params.inertiaKgM2, timeMeanLessMidpointShare: (mean - mid) / mid,
    ...(atMax && atMin ? {
      speedLinearisedAtMaxRadS: atMax.speedLinearisedRadS, speedLinearisedAtMinRadS: atMin.speedLinearisedRadS,
      linearisedErrorAtMaxShare: Math.abs(value(atMax.speedLinearisedRadS) / value(r.speedMaxRadS) - 1),
      linearisedErrorAtMinShare: Math.abs(value(atMin.speedLinearisedRadS) / value(r.speedMinRadS) - 1),
    } : {}),
  };
}

/** A sizing problem: the energy, a mean speed and an allowed coefficient give the inertia, and that flywheel is then run. */
function sizing(inputs: Record<string, unknown>, coefficient: number): { swing: number; speed: number; r: D03Run } {
  const energy = inputs.energy as D02Params, speed = (inputs.speed as { speedRadS: number }).speedRadS, swing = swingOf(energy);
  return { swing, speed, r: run({ energy, inertiaKgM2: sized(swing, speed, coefficient), speed: midpoint(speed) }) };
}

function stallFigures(p: D03Params): Record<string, unknown> {
  const r = stalled(p), stall = r.stallAngleRad!, speed = p.speed as { angleRad: number; speedRadS: number };
  const fourFifths = stalled({ ...p, inertiaKgM2: 0.8 * r.smallestInertiaKgM2 });
  const atStall = query(r, stall).timeFromRefS;
  return {
    smallestInertiaKgM2: r.smallestInertiaKgM2, stallAngleRad: stall, flywheelEnergyAtReferenceJ: query(r, speed.angleRad).flywheelEnergyJ,
    timeToStallS: atStall, timeFromRefAtStall: atStall, stallAngleAtFourFifthsOfSmallestRad: fourFifths.stallAngleRad,
  };
}

/** What the model gives for one fixture, under the fixture's key names. */
function actual(f: Fixture): Record<string, unknown> {
  const inputs = f.inputs, id = f.id;
  if (id === 'D03-F0') {
    const { speedMinRadS: low, speedMaxRadS: high, inertiaKgM2 } = inputs as Record<string, number>;
    return figures(run({ energy: swinging(40), inertiaKgM2: inertiaKgM2!, speed: midpoint((low! + high!) / 2) }));
  }
  if (id === 'D03-F1') {
    const { swing, speed, r } = sizing(inputs, inputs.allowedCoefficient as number);
    const inertia = r.params.inertiaKgM2, at = (i: number) => model.d03Run({ energy: r.params.energy, inertiaKgM2: i, speed: midpoint(speed) });
    return {
      ...figures(r), inertiaAtCoefficient004KgM2: sized(swing, speed, 0.04),
      coefficientAtHalfInertia: at(inertia / 2).data!.coefficientOfFluctuationOfSpeed, coefficientAtDoubleInertia: at(inertia * 2).data!.coefficientOfFluctuationOfSpeed,
      whatIf: (f.expected!.whatIf as { inertiaKgM2: number | Leaf; status: string }[]).map((w) => {
        const i = typeof w.inertiaKgM2 === 'number' ? w.inertiaKgM2 : (w.inertiaKgM2.value as number), o = at(i);
        return { ...o.data, inertiaKgM2: i, status: o.status, codes: codes(o.diagnostics) };
      }),
    };
  }
  if (id === 'D03-F2a' || id === 'D03-F2b') { const r = run(params(inputs)); return { ...figures(r), largestLinearisedDifferenceRadS: linearGap(r) }; }
  if (f.status === 'event-limited' && id !== 'D03-F22') return stallFigures(params(inputs));
  if (id === 'D03-F5') {
    const o = model.d03Run(params(inputs));
    expect(o.status).toBe('infeasible');
    const inertia = inputs.inertiaKgM2 as number, speed = (inputs.speed as { speedRadS: number }).speedRadS, coefficient = (o.data as D03Run).fluctuationOfEnergyJ / (inertia * speed * speed);
    return { mostEnergyBetweenTheBandEndsJ: 2 * inertia * speed * speed, formulaCoefficient: coefficient, formulaLowestSpeedRadS: speed * (1 - coefficient / 2) };
  }
  if (id === 'D03-F6' || id === 'D03-F13') {
    const rim = model.d03Rim(inputs as unknown as model.RimParams).data as model.D03Rim;
    // Hoop stress goes with the square of the rim speed, so the speed at 6 MPa follows from the model's stress at its own speed.
    return { ...rim, rimSpeedAt6MPaMS: rim.rimSpeedMS * Math.sqrt(6e6 / rim.hoopStressPa) };
  }
  if (id === 'D03-F7b') {
    const { fluctuationOfEnergyJ: swing, speedMidRadS: speed, coefficient } = inputs as Record<string, number>;
    const inertia = sized(swing!, speed!, coefficient!);
    return figures(run({ energy: swinging(swing!), inertiaKgM2: inertia, speed: midpoint(speed!) }));
  }
  if (id === 'D03-F8' || id === 'D03-F15') {
    const coefficient = inputs.allowedCoefficient as number, { swing, speed, r } = sizing(inputs, coefficient);
    return { ...figures(r), slipHalfSpreadInertiaKgM2: sized(swing, speed, coefficient / 2) };
  }
  if (id === 'D03-F14') {
    // The listed slip: the number of revolutions per minute used as if it were radians per second.
    const p = params(inputs), speed = (p.speed as { speedRadS: number }).speedRadS;
    const slip = run({ ...p, speed: midpoint((speed * 30) / Math.PI) });
    return { ...figures(run(p)), slipRevPerMinAsRadPerS: slip.coefficientOfFluctuationOfSpeed };
  }
  if (id === 'D03-F17') {
    const r = run(params(inputs)), d02 = r.energyRun as D02CurveRun;
    const lows = d02.crossingsRad.filter((_, i) => d02.crossingKinds[i] === 'low');
    const net = (x: number) => { const q = d02Query(d02, x).data as D02Query; return value(q.torqueNm) - value(q.loadTorqueNm); };
    return { ...figures(r), secondSpeedMinAngleRad: lows.find((x) => Math.abs(x - value(r.speedMinAngleRad)) > 1e-3), largestNetTorqueAngleRad: largest(net).at };
  }
  if (id === 'D03-F20') {
    const p = params(inputs), r = run(p);
    return { ...figures(r), slipCoefficientOneKgM2: sized(swingOf(p.energy), (p.speed as { speedRadS: number }).speedRadS, 1) };
  }
  if (id === 'D03-F21') {
    const coefficients = inputs.allowedCoefficients as { sized: number; light: number };
    const first = sizing(inputs, coefficients.sized);
    return { breakpointsRad: (first.r.energyRun as D02CurveRun).breakpointsRad, sized: figures(first.r), light: figures(sizing(inputs, coefficients.light).r) };
  }
  if (id === 'D03-F22') {
    const { r } = sizing(inputs, inputs.allowedCoefficient as number);
    const second = inputs.second as { inertiaKgM2: number; speed: SpeedStatement; status: string };
    return { ...figures(r), timeFromRefAtPunchEndS: query(r, inputs.punchEndAngleRad as number).timeFromRefS, second: { ...stallFigures({ energy: r.params.energy, inertiaKgM2: second.inertiaKgM2, speed: second.speed }), inertiaKgM2: second.inertiaKgM2 } };
  }
  if (id === 'D03-F23') {
    type Case = { inputs: Record<string, unknown>; status?: string; queries: { thetaRad: number }[] };
    return {
      cases: (f.expected!.cases as Case[]).map((c) => {
        const p = params(c.inputs), r = c.status === 'event-limited' ? stalled(p) : run(p);
        return { inputs: c.inputs, status: c.status, codes: ['D03.stall'], speedAtZeroRadS: c.status ? undefined : query(r, 0).speedRadS, queries: c.queries.map((q) => ({ thetaRad: q.thetaRad, timeFromRefS: query(r, q.thetaRad).timeFromRefS })) };
      }),
    };
  }
  if (id === 'D03-F24') {
    const { inertiaKgM2, speedBeforeRadS } = inputs as Record<string, number>;
    type Call = { speedBeforeRadS: number; energyGivenJ: number };
    const after = model.speedAfter(speedBeforeRadS!, 0, inertiaKgM2!);
    return {
      speedBeforeRadS: after, energyHeldJ: (inertiaKgM2! * value(after) ** 2) / 2,
      calls: (f.expected!.calls as Call[]).map((c) => {
        const got = model.speedAfter(c.speedBeforeRadS, c.energyGivenJ, inertiaKgM2!);
        return { speedBeforeRadS: c.speedBeforeRadS, energyGivenJ: c.energyGivenJ, speedRadS: got, status: got.status, codes: [got.code] };
      }),
    };
  }
  if (id === 'D03-F28') {
    const first = run(params(inputs)), changed = run(params(inputs, inputs.changed as Partial<D03Params>));
    const a = value(first.coefficientOfFluctuationOfSpeed), b = value(changed.coefficientOfFluctuationOfSpeed);
    return { coefficientOfFluctuationOfSpeed: a, changedCoefficientOfFluctuationOfSpeed: b, coefficientRatio: b / a };
  }
  return figures(run(params(inputs)));
}

describe('every fixture of draft/fixtures.json', () => {
  it('is here: 36 fixtures with unique names', () => { expect(fixtures).toHaveLength(36); expect(new Set(fixtures.map((c) => c.id)).size).toBe(36); });

  for (const f of fixtures) it(f.id, () => {
    if (f.status === 'invalid-input') {
      const base = fixture('D03-F2a').inputs, i = f.inputs as Record<string, number>;
      const got = 'helper' in f.inputs ? model.inertiaFor(400, 30, i.coefficient!)
        : 'angleRad' in f.inputs ? model.d03Run(params(base, { speed: { kind: 'at-angle', angleRad: i.angleRad!, speedRadS: 30 } }))
          : 'speedRadS' in f.inputs ? model.d03Run(params(base, { speed: midpoint(i.speedRadS!) }))
            : model.d03Run(params(base, { inertiaKgM2: i.inertiaKgM2! }));
      expect(got.status).toBe('invalid-input');
      expect(codes(got.diagnostics)).toEqual([...f.codes!].sort());
      return;
    }
    if (f.status === 'infeasible' || (f.status === 'event-limited' && f.id !== 'D03-F22')) {
      const got = model.d03Run(params(f.inputs));
      expect(got.status).toBe(f.status);
      expect(codes(got.diagnostics)).toEqual([...f.codes!].sort());
    }
    match(actual(f), f.expected ?? {}, f.id);
  });
});

describe('properties (SSOT 5.2)', () => {
  const energies: D02Params[] = [PRESET, fixture('D03-F8').inputs.energy as D02Params, fixture('D03-F9').inputs.energy as D02Params, fixture('D03-F7').inputs.energy as D02Params];

  it('keeps ΔE = ½I(ω_max² − ω_min²) = Iω²C_s, with the extremes at D02’s extreme angles and the straight-line curve meeting them', () => {
    for (const energy of energies) {
      const d02 = energyRun(energy), swing = swingOf(energy), speed = 60, r = run({ energy, inertiaKgM2: (2 * swing) / speed ** 2 / 0.3, speed: midpoint(speed) });
      const high = value(r.speedMaxRadS), low = value(r.speedMinRadS), c = value(r.coefficientOfFluctuationOfSpeed), inertia = r.params.inertiaKgM2;
      expect((inertia * (high ** 2 - low ** 2)) / 2).toBeCloseTo(swing, 8);
      expect(inertia * speed ** 2 * c).toBeCloseTo(swing, 8);
      if (d02.energyMax.status !== 'valid' || d02.energyMin.status !== 'valid') throw new Error('no extremes');
      for (const [angle, expected] of [[d02.energyMax.angleRad, high], [d02.energyMin.angleRad, low]] as const) {
        const q = query(r, angle);
        expect(value(q.speedRadS)).toBeCloseTo(expected, 8);
        expect(value(q.speedLinearisedRadS)).toBeCloseTo(expected, 8);
      }
    }
  });

  it('has C_s × I constant at one speed, C_s × ω² constant at one inertia, and a time mean no higher than the angle mean', () => {
    const at = (inertiaKgM2: number, speed: number) => run({ energy: PRESET, inertiaKgM2, speed: midpoint(speed) });
    const c = (r: D03Run) => value(r.coefficientOfFluctuationOfSpeed);
    expect(c(at(5, 30)) * 5).toBeCloseTo(c(at(17, 30)) * 17, 10);
    expect(c(at(5, 30)) * 900).toBeCloseTo(c(at(5, 90)) * 8100, 8);
    for (const inertia of [0.3, 2, 20]) {
      const r = at(inertia, 31);
      let sum = 0;
      for (let i = 0; i < 3600; i++) sum += value(query(r, ((i + 0.5) / 3600) * TURN).speedRadS);
      expect(value(r.timeMeanSpeedRadS)).toBeLessThanOrEqual(sum / 3600);
    }
  });

  it('counts time to the cycle time, and matches a midpoint rule in between', () => {
    const r = run({ energy: fixture('D03-F8').inputs.energy as D02Params, inertiaKgM2: 6, speed: midpoint(25) });
    expect(value(query(r, TURN).timeFromRefS)).toBeCloseTo(value(r.cycleTimeS), 12);
    const to = 4.5;
    let sum = 0;
    for (let i = 0; i < 20000; i++) sum += to / 20000 / value(query(r, ((i + 0.5) * to) / 20000).speedRadS);
    expect(value(query(r, to).timeFromRefS)).toBeCloseTo(sum, 8);
  });

  it('gives speedAfter that returns and that follows the speed curve', () => {
    const r = run({ energy: PRESET, inertiaKgM2: 3, speed: { kind: 'at-angle', angleRad: 0, speedRadS: 30 } });
    const after = model.speedAfter(30, 120, 3);
    expect(value(model.speedAfter(value(after), -120, 3))).toBeCloseTo(30, 10);
    for (const angle of [0.4, 2, 5]) {
      const taken = (d02Query(r.energyRun, 0).data as D02Query).storedEnergyJ, now = (d02Query(r.energyRun, angle).data as D02Query).storedEnergyJ;
      expect(value(model.speedAfter(30, value(taken) - value(now), 3))).toBeCloseTo(value(query(r, angle).speedRadS), 9);
    }
    expect(value(query(r, TURN).speedRadS)).toBeCloseTo(30, 9);
    expect(value(query(r, 2 + 3 * TURN).speedRadS)).toBeCloseTo(value(query(r, 2).speedRadS), 9);
  });

  it('stalls at the same angle for four fifths of the smallest inertia, whatever the speed at the fastest point', () => {
    const top = value(run({ energy: PRESET, inertiaKgM2: 20, speed: midpoint(31) }).speedMaxAngleRad);
    const angles = [3, 9, 40].map((speed) => {
      const inertia = (2 * swingOf(PRESET)) / speed ** 2;
      return stalled({ energy: PRESET, inertiaKgM2: 0.8 * inertia, speed: { kind: 'at-angle', angleRad: top, speedRadS: speed } }).stallAngleRad!;
    });
    for (const a of angles) expect(a).toBeCloseTo(angles[0]!, 8);
  });
});

describe('states and input rules', () => {
  const base: D03Params = { energy: PRESET, inertiaKgM2: 20, speed: midpoint(31) };
  const refused = (p: unknown) => {
    const o = model.d03Run(p as D03Params);
    expect(o.status).toBe('invalid-input');
    return codes(o.diagnostics);
  };

  it('refuses what is missing, unknown or out of range', () => {
    expect(refused(null)).toEqual(['D02.not-finite', 'D03.not-finite']);
    expect(refused({ ...base, inertiaKgM2: undefined })).toEqual(['D03.not-finite']);
    expect(refused({ ...base, inertiaKgM2: 2e5 })).toEqual(['D03.inertia-out-of-range']);
    expect(refused({ ...base, speed: midpoint(3000) })).toEqual(['D03.speed-out-of-range']);
    expect(refused({ ...base, speed: { kind: 'top', speedRadS: 3 } })).toEqual(['D03.speed-kind-unknown']);
    expect(refused({ ...base, speed: { kind: 'at-angle', angleRad: -1, speedRadS: 3 } })).toEqual(['D03.angle-out-of-range']);
    expect(refused({ ...base, friction: 1 })).toEqual(['D03.unknown-field']);
    expect(refused({ ...base, energy: { curve: { kind: 'spline' } } })).toEqual(['D02.kind-unknown']);
  });

  it('refuses helpers out of range', () => {
    expect(codes(model.inertiaFor(-1, 30, 0.02).diagnostics)).toEqual(['D03.energy-out-of-range']);
    expect(model.speedAfter(0, 1, 1)).toMatchObject({ status: 'invalid-input', code: 'D03.speed-out-of-range' });
    expect(model.speedAfter(10, Number.NaN, 1)).toMatchObject({ status: 'invalid-input', code: 'D03.not-finite' });
    expect(codes(model.d03Rim({ inertiaKgM2: 1, meanRadiusM: 9, densityKgM3: 7200, widthToThicknessRatio: 2, speedRadS: 30 }).diagnostics)).toEqual(['D03.rim-out-of-range']);
  });

  it('passes an unbalanced cycle on as infeasible', () => {
    const o = model.d03Run({ ...base, energy: { curve: PRESET.curve, load: { kind: 'constant', torqueNm: 900 } } });
    expect(o.status).toBe('infeasible');
    expect(codes(o.diagnostics)).toEqual(['D02.cycle-does-not-balance']);
  });

  it('gives one speed for a steady torque', () => {
    const r = model.d03Run({ ...base, energy: swinging(0) });
    expect(r.status).toBe('valid');
    expect(codes(r.diagnostics)).toEqual(['D03.no-fluctuation']);
    const data = r.data as D03Run;
    expect(value(data.coefficientOfFluctuationOfSpeed)).toBe(0);
    expect(value(data.cycleTimeS)).toBeCloseTo(TURN / 31, 12);
  });

  it('sizes and gives the band from a ledger of areas, but no curve', () => {
    const ledger: D02Params = { curve: { kind: 'areas', signedAreasMm2: [100, -100], torqueScaleNmPerMm: 2, angleScaleRadPerMm: 0.5 } };
    const r = run({ energy: ledger, inertiaKgM2: 2, speed: midpoint(10) });
    expect(value(r.speedMaxRadS)).toBeCloseTo(10 + 100 / 40, 12);
    expect(r.speedMaxAngleRad.status).toBe('unsupported');
    expect(r.cycleTimeS.status).toBe('unsupported');
    expect(r.validIntervalRad).toBeNull();
    expect(model.d03Query(r, 1).status).toBe('unsupported');
    expect(model.d03Run({ energy: ledger, inertiaKgM2: 2, speed: { kind: 'at-angle', angleRad: 0, speedRadS: 10 } }).status).toBe('unsupported');
  });

  it('has no values beyond a stall, and runs from a copy of its data', () => {
    const r = stalled(params(fixture('D03-F4').inputs));
    const beyond = model.d03Query(r, r.stallAngleRad! + 0.1);
    expect(beyond.status).toBe('event-limited');
    expect(codes(beyond.diagnostics)).toEqual(['D03.stall']);
    expect(beyond.data!.speedRadS!.status).toBe('event-limited');
    expect(model.d03Query(r, 0).status).toBe('event-limited');
    expect(r.validIntervalRad).toEqual([(r.params.speed as { angleRad: number }).angleRad, r.stallAngleRad]);
    const whole = run(base), copy = JSON.parse(JSON.stringify(whole)) as D03Run;
    expect(value(query(copy, 2).timeFromRefS)).toBeCloseTo(value(query(whole, 2).timeFromRefS), 12);
  });
});

describe('further readings of a run', () => {
  const leaf = (id: string, key: string) => (fixture(id).expected![key] as Leaf).value as number;
  it('finds where the net torque is largest, which is not where the energy is highest (F17)', () => {
    const r = run(fixture('D03-F17').inputs as unknown as D03Params), peak = model.largestNetTorque(r.energyRun).data as { angleRad: number };
    expect(peak.angleRad).toBeCloseTo(leaf('D03-F17', 'largestNetTorqueAngleRad'), 6);
    expect(Math.abs(peak.angleRad - value(r.speedMaxAngleRad))).toBeGreaterThan(0.5);
    const ledger = d02Run({ curve: { kind: 'areas', signedAreasMm2: [100, -100], torqueScaleNmPerMm: 1, angleScaleRadPerMm: 1 } }).data as D02Run;
    expect(model.largestNetTorque(ledger).status).toBe('unsupported');
  });
  it('gives the largest gap of the estimate about the middle speed (F2a, F2b)', () => {
    for (const id of ['D03-F2a', 'D03-F2b']) {
      const r = run(fixture(id).inputs as unknown as D03Params);
      expect(value(model.largestEstimateGapRadS(r))).toBeCloseTo(leaf(id, 'largestLinearisedDifferenceRadS'), 9);
    }
    expect(model.largestEstimateGapRadS(run(fixture('D03-F3').inputs as unknown as D03Params)).status).toBe('unsupported');
  });
  it('gives the rim speed at a hoop stress (F6)', () => {
    const density = fixture('D03-F6').inputs.densityKgM3 as number;
    expect(value(model.rimSpeedAtStress(6e6, density))).toBeCloseTo(leaf('D03-F6', 'rimSpeedAt6MPaMS'), 9);
    for (const [stress, rho] of [[0, density], [Number.NaN, density], [6e6, 10]] as const) expect(model.rimSpeedAtStress(stress, rho).status).toBe('invalid-input');
  });
});
describe('the time average of a stated cycle time', () => {
  const written = (key: string) => (file.written as Record<string, { value: number }>)[key]!.value;
  const W200 = (200 * Math.PI) / 30, W300 = (300 * Math.PI) / 30;
  it('gives the speed and its distance below the middle speed, from the times the problems print', () => {
    const q = model.timeMeanFromCycle(TURN, 0.30483, W200);
    expect(q.status).toBe('valid');
    expect(q.data!.timeMeanSpeedRadS).toBeCloseTo(written('p109GivenTimeMean'), 9);
    expect(100 * q.data!.shortfallShare!).toBeCloseTo(written('p109GivenTimeShare'), 9);
    expect(W300 - model.timeMeanFromCycle(TURN, 0.200441, W300).data!.timeMeanSpeedRadS!).toBeCloseTo(written('p008GapGivenTime'), 9);
  });
  it('refuses a time, an angle or a speed that is not positive', () => {
    for (const [span, time, mid] of [[TURN, 0, W200], [TURN, -1, W200], [0, 0.3, W200], [TURN, Number.NaN, W200], [TURN, 0.3, 0]] as const) {
      const q = model.timeMeanFromCycle(span, time, mid);
      expect(q.status, `${span} ${time} ${mid}`).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
