// D01 model against the topic's independent fixtures (draft/fixtures.json, written by the Python reference and read in place), the property
// tests of SSOT 5.2, and the input rules no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D01Forces, D01Params, D01RunData, GasLoad } from '../model';

type Expected = { value: unknown; unit: string; tolerance?: { rtol: number; atol: number; scale: number } };
type Fixture = { id: string; inputs: Record<string, unknown>; status: string; codes?: string[]; diagnostics?: string[]; partB?: { crankSpeedRadS: number }; expected?: Record<string, Expected> };
const fixtures = file.fixtures as unknown as Fixture[];

const RIG: D01Params = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 1200 } };
const deg = (d: number) => (d * Math.PI) / 180;
const codes = (list: { code: string }[]) => list.map((d) => d.code).sort();
function data<T>(outcome: { status: string; data?: Partial<T> | T; diagnostics: { code: string }[] }): T {
  expect(outcome.status, codes(outcome.diagnostics).join()).toBe('valid');
  return outcome.data as T;
}
const at = (p: D01Params, angle: number) => data<D01Forces>(model.d01ForcesAt(p, angle));
const run = (p: D01Params) => data<D01RunData>(model.d01Run(p));
const work = (p: D01Params, from: number, to: number) => data<{ workJ: number }>(model.d01WorkBetween(p, from, to)).workJ;
const without = (object: object, key: string): Record<string, unknown> => Object.fromEntries(Object.entries(object).filter(([name]) => name !== key));
const paramsOf = (inputs: Record<string, unknown>) => without(inputs, 'crankAngleRad') as unknown as D01Params;

/** Largest value of f over [0, 2π]: a grid of 3600, then golden-section refinement. */
function largest(f: (angle: number) => number): { value: number; angle: number } {
  const step = (2 * Math.PI) / 3600;
  let angle = 0, value = f(0);
  for (let i = 1; i <= 3600; i++) { const v = f(i * step); if (v > value + 1e-12 * Math.abs(value)) { value = v; angle = i * step; } }
  let a = angle - step, b = angle + step;
  const k = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 100 && b - a > 1e-12; i++) { const c = b - k * (b - a), d = a + k * (b - a); if (f(c) > f(d)) b = d; else a = c; }
  return f((a + b) / 2) > value ? { value: f((a + b) / 2), angle: (a + b) / 2 } : { value, angle };
}

const nested = (object: unknown, path: string): unknown => path.split('.').reduce<unknown>((o, key) => (o as Record<string, unknown> | undefined)?.[key], object);
const reversalValue = (f: D01Forces) => (f.reversalSpeedRadS.status === 'valid' ? f.reversalSpeedRadS.valueSI : f.reversalSpeedRadS.status);
const reversalReason = (f: D01Forces) => (f.reversalSpeedRadS.status === 'valid' ? null : f.reversalSpeedRadS.reason);
/** One quantity of a query at one angle, by the fixture's key. */
function quantity(p: D01Params, angle: number, key: string): unknown {
  const f = at(p, angle);
  switch (key) {
    case 'reversalSpeedRadS': return reversalValue(f);
    case 'reversalSpeedReason': return reversalReason(f);
    case 'reversalSpeedRevPerMin': return (Number(reversalValue(f)) * 60) / (2 * Math.PI);
    case 'halfTurn': return f.halfTurn;
    default: return nested(f, key);
  }
}

/** The fixtures whose inputs name one crank angle. */
function angleCase(c: Fixture): (key: string) => unknown {
  const p = paramsOf(c.inputs), angle = c.inputs.crankAngleRad as number, here = at(p, angle), gas = p.gasLoad as Extract<GasLoad, { boreM: number }>;
  expect(codes(model.d01ForcesAt(p, angle).diagnostics)).toEqual(c.diagnostics ?? []);
  return (key) => {
    if (key === 'crankSpeedRadS') return p.crankSpeedRadS;
    // The starter's hand-check: F_x dx/dθ with F_x the gas load taken along +x (away from the shaft).
    if (key === 'starterGeneralizedTorqueNm') return -here.gasLoadTowardShaftN * here.dxDthetaM;
    if (key === 'virtualWorkTorqueNm') return -here.pistonEffortTowardShaftN * here.dxDthetaM;
    if (key === 'boreAreaM2' || key === 'coverSideAreaM2') return model.d01PistonAreasM2(gas.boreM).coverSideM2;
    if (key === 'crankSideAreaM2') return model.d01PistonAreasM2(gas.boreM, (gas as { pistonRodM: number }).pistonRodM).crankSideM2;
    if (key === 'gasLoadFromPressuresN') return here.gasLoadTowardShaftN;
    if (key === 'approxTwoHarmonic.torqueErrorPercentOfExact') return ((here.approxTwoHarmonic.crankTorqueNm - here.crankTorqueNm) / here.crankTorqueNm) * 100;
    if (key.startsWith('laidHorizontal.')) return quantity({ ...p, strokeElevationDeg: 0 }, angle, key.slice('laidHorizontal.'.length));
    if (key.startsWith('partB.')) return quantity({ ...p, crankSpeedRadS: c.partB!.crankSpeedRadS }, angle, key.slice('partB.'.length));
    const elsewhere = /^at(\d+)deg\.(.+)$/.exec(key);
    if (elsewhere) return quantity(p, deg(Number(elsewhere[1])), elsewhere[2]!);
    if (key.startsWith('pistonEffortAt')) return at({ ...p, crankSpeedRadS: Number(key.slice('pistonEffortAt'.length, -1)) * Number(reversalValue(here)) }, angle).pistonEffortTowardShaftN;
    return quantity(p, angle, key);
  };
}

/** The short-form errors over a turn (F2): the model gives the exact and the two-term values, the test searches for the largest difference. */
function shortFormCase(c: Fixture): (key: string) => unknown {
  const r = c.inputs.crankRadiusM as number;
  return (key) => {
    const ratio = /^n([\d.]+)\.(\w+)$/.exec(key);
    if (ratio) {
      // A load of 1 N away from the shaft with no mass makes the two-term torque equal the two-term dx/dθ.
      const p: D01Params = { ...RIG, crankRadiusM: r, rodLengthM: Number(ratio[1]) * r, reciprocatingMassKg: 0, crankSpeedRadS: 1, gasLoad: { kind: 'force', towardShaftN: -1 } };
      if (ratio[2] === 'speedRatioErrorPercentOfR') return (largest((t) => Math.abs(at(p, t).approxTwoHarmonic.crankTorqueNm - at(p, t).dxDthetaM)).value / r) * 100;
      return (largest((t) => Math.abs(at(p, t).approxTwoHarmonic.pistonAccelerationMS2 - at(p, t).pistonAccelerationMS2)).value / r) * 100;
    }
    const error = largest((t) => { const f = at(RIG, t); return Math.abs(f.approxTwoHarmonic.crankTorqueNm - f.crankTorqueNm); });
    if (key === 'rig.largestTorqueErrorNm') return error.value;
    if (key === 'rig.largestTorqueErrorAngleRad') return error.angle;
    if (key === 'rig.largestTorqueErrorPercentOfGreatest') return (error.value / run(RIG).greatestTorqueNm) * 100;
    throw new Error(`no rule for ${key}`);
  };
}

/** The fixtures that ask for run results, work between angles or several angles. */
function runCase(c: Fixture): (key: string) => unknown {
  const p = paramsOf(c.inputs), outcome = model.d01Run(p), whole = data<D01RunData>(outcome);
  expect(codes(outcome.diagnostics)).toEqual(c.diagnostics ?? []);
  const rest = () => run({ ...p, crankSpeedRadS: 0 });
  const interval = () => { expect(whole.noReversalIntervalsRad).toHaveLength(1); return whole.noReversalIntervalsRad[0]!; };
  return (key) => {
    const span = /^(?:inertiaWorkJ|workJ)\.from(\d+)to(\d+)deg$/.exec(key);
    if (span) return work(p, deg(Number(span[1])), deg(Number(span[2])));
    const half = /^workJ\.halfTurn(\d)$/.exec(key);
    if (half) return whole.halfTurnWorkJ[Number(half[1]) - 1];
    if (key === 'workJ.cycle') return whole.cycleWorkJ;
    if (key === 'at75deg.diagnostics') return model.d01ForcesAt(p, deg(75)).diagnostics.map((d) => d.code);
    if (key === 'inertiaForceAloneAt30deg.inertiaForceAwayFromShaftN') {
      const { crankRadiusM, rodLengthM, reciprocatingMassKg, crankSpeedRadS } = p;
      return data<{ inertiaForceAwayFromShaftN: number }>(model.d01InertiaForceAt({ crankRadiusM, rodLengthM, reciprocatingMassKg, crankSpeedRadS }, deg(30))).inertiaForceAwayFromShaftN;
    }
    const elsewhere = /^at(\d+)deg\.(.+)$/.exec(key);
    if (elsewhere) return quantity(p, deg(Number(elsewhere[1])), elsewhere[2]!);
    // F9 stores the largest size of the inertia torque, which is negative at the first of its two angles.
    if (key === 'largestInertiaTorqueNm') return -whole.mostNegativeTorqueNm;
    if (key === 'largestInertiaTorqueAngleRad') return whole.mostNegativeTorqueAngleRad;
    if (key === 'lowestReversalSpeedRadS') return whole.lowestReversalSpeedRadS.valueSI;
    if (key === 'noReversalFromAngleRad') return interval()[0];
    if (key === 'noReversalToAngleRad') return interval()[1];
    if (key === 'atRest.greatestTorqueNm') return rest().greatestTorqueNm;
    if (key === 'atRest.greatestTorqueAngleRad') return rest().greatestTorqueAngleRad;
    return nested(whole, key);
  };
}

describe('every fixture of draft/fixtures.json', () => {
  it('is here: 53 fixtures with unique names', () => { expect(fixtures).toHaveLength(53); expect(new Set(fixtures.map((c) => c.id)).size).toBe(53); });

  for (const c of fixtures) it(c.id, () => {
    if (c.status === 'invalid-input') {
      const p = c.inputs as unknown as D01Params;
      for (const outcome of [model.d01ForcesAt(p, 0), model.d01Run(p), model.d01WorkBetween(p, 0, 1)]) {
        expect(outcome.status).toBe('invalid-input');
        expect(codes(outcome.diagnostics)).toEqual([...c.codes!].sort());
      }
      return;
    }
    expect(c.status).toBe('valid');
    const resolve = 'rodToCrankRatios' in c.inputs ? shortFormCase(c) : 'crankAngleRad' in c.inputs ? angleCase(c) : runCase(c);
    for (const [key, want] of Object.entries(c.expected!)) {
      const got = resolve(key);
      if (!want.tolerance) { expect(got, key).toEqual(want.value); continue; }
      expect(typeof got, key).toBe('number');
      const { atol, rtol, scale } = want.tolerance;
      expect(Math.abs((got as number) - (want.value as number)), `${key}: ${String(got)} for ${String(want.value)}`).toBeLessThanOrEqual(atol + rtol * scale);
    }
  });
});

describe('properties (SSOT 5.2)', () => {
  const cases: D01Params[] = [
    RIG,
    { ...RIG, strokeElevationDeg: 90, crankSpeedRadS: 300 },
    { ...RIG, strokeElevationDeg: -90, gasLoad: { kind: 'force', towardShaftN: -800 } },
    { crankRadiusM: 0.12, rodLengthM: 0.121, reciprocatingMassKg: 50, crankSpeedRadS: 1000, strokeElevationDeg: 0, gasLoad: { kind: 'per-half-turn', towardShaftN: [-375, 2750, 13125, 625] } },
  ];
  const angles = Array.from({ length: 145 }, (_, i) => deg(i * 5) + 0.001);
  const close = (got: number, want: number, scale: number) => expect(Math.abs(got - want)).toBeLessThanOrEqual(1e-9 * scale);

  it('torque is F_T r and -F_P x′, and the forces close at both pins', () => {
    for (const p of cases) for (const angle of angles) {
      const f = at(p, angle), force = Math.abs(f.pistonEffortTowardShaftN) + Math.abs(f.rodForceCompressionN) + 1;
      close(f.crankTorqueNm, f.crankPinEffortN * p.crankRadiusM, force * p.crankRadiusM);
      close(f.crankTorqueNm, -f.pistonEffortTowardShaftN * f.dxDthetaM, force * p.crankRadiusM);
      close(f.rodForceCompressionN ** 2, f.pistonEffortTowardShaftN ** 2 + f.wallForceOnPistonYN ** 2, force ** 2);
      close(f.crankPinEffortN ** 2 + f.crankRadialForceTowardShaftN ** 2, f.rodForceCompressionN ** 2, force ** 2);
    }
  });

  it('has no torque at either stop, mirrors a horizontal engine about the stroke line and repeats after a cycle', () => {
    for (const p of cases) for (const stop of [0, Math.PI, 2 * Math.PI, 3 * Math.PI]) close(at(p, stop).crankTorqueNm, 0, 1e4);
    for (const angle of angles) {
      close(at(RIG, 2 * Math.PI - angle).crankTorqueNm, -at(RIG, angle).crankTorqueNm, 60);
      close(at(RIG, angle + 2 * Math.PI).crankTorqueNm, at(RIG, angle).crankTorqueNm, 60);
      close(at(RIG, angle - 4 * Math.PI).pistonEffortTowardShaftN, at(RIG, angle).pistonEffortTowardShaftN, 1600);
    }
  });

  it('does no work over a turn with a load that stays the same', () => {
    for (const p of cases.slice(0, 3)) close(work(p, 0.3, 0.3 + 2 * Math.PI), 0, 1e4);
  });

  it('gives the work that the torque integrates to (Simpson, stop by stop)', () => {
    for (const p of cases) {
      const from = deg(40), to = deg(615), cuts = [from, Math.PI, 2 * Math.PI, 3 * Math.PI, to];
      let sum = 0, size = 0;
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = cuts[i]!, h = (cuts[i + 1]! - a) / 4000;
        // The end points are taken just inside the piece, so that the load of this half turn applies.
        for (let j = 0; j <= 4000; j++) {
          const t = at(p, a + Math.min(Math.max(j * h, 1e-9), 4000 * h - 1e-9)).crankTorqueNm, part = (t * h * (j === 0 || j === 4000 ? 1 : j % 2 ? 4 : 2)) / 3;
          sum += part; size += Math.abs(part);
        }
      }
      expect(Math.abs(work(p, from, to) - sum)).toBeLessThanOrEqual(1e-6 * (size + 1));
      close(work(p, to, from), -work(p, from, to), size + 1);
    }
  });

  it('gives F_P = (F_L + W)(1 - k²) at k times the reversal speed', () => {
    const q = at(RIG, deg(30));
    for (const k of [0, 0.5, 0.9, 1, 1.1, 2]) close(at({ ...RIG, crankSpeedRadS: k * Number(reversalValue(q)) }, deg(30)).pistonEffortTowardShaftN, 1200 * (1 - k * k), 3600);
  });

  it('has short forms that approach the exact ones as the rod grows', () => {
    const error = (l: number) => Math.max(...angles.slice(0, 72).map((t) => { const f = at({ ...RIG, rodLengthM: l }, t); return Math.abs(f.approxTwoHarmonic.pistonAccelerationMS2 - f.pistonAccelerationMS2); }));
    expect(error(0.14)).toBeGreaterThan(error(0.2));
    expect(error(0.2)).toBeGreaterThan(error(0.3));
  });

  it('leaves the gas load and the weight as the piston effort when nothing has mass', () => {
    for (const speed of [0, 100, 1000]) for (const angle of [0, 1, 2, 3]) expect(at({ ...RIG, reciprocatingMassKg: 0, crankSpeedRadS: speed, strokeElevationDeg: 90 }, angle).pistonEffortTowardShaftN).toBe(1200);
  });

  it('samples the torque once a degree over the cycle', () => {
    const one = run(RIG), two = run(cases[3]!);
    expect(one.torqueCurve.angleRad).toHaveLength(361);
    expect(two.torqueCurve.angleRad).toHaveLength(721);
    expect(one.torqueCurve.torqueNm[360]).toBe(one.torqueCurve.torqueNm[0]);
    close(one.torqueCurve.torqueNm[30]!, at(RIG, deg(30)).crankTorqueNm, 60);
    expect(one.strokeM).toBe(0.08);
    expect(Math.max(...two.torqueCurve.torqueNm)).toBeLessThanOrEqual(two.greatestTorqueNm);
    expect(Math.min(...two.torqueCurve.torqueNm)).toBeGreaterThanOrEqual(two.mostNegativeTorqueNm);
  });

  it('says where no speed reverses the effort for a resisting load and for no mass', () => {
    const resisting = run({ ...RIG, gasLoad: { kind: 'force', towardShaftN: -1200 } }).noReversalIntervalsRad;
    expect(resisting).toHaveLength(2);
    close(resisting[0]![1], deg(75.1356), 1e4);
    expect(resisting[1]![1]).toBeCloseTo(2 * Math.PI, 12);
    const massless = run({ ...RIG, reciprocatingMassKg: 0 });
    expect(massless.noReversalIntervalsRad).toEqual([[0, 2 * Math.PI]]);
    expect(massless.lowestReversalSpeedRadS).toMatchObject({ status: 'infeasible', valueSI: null, reason: model.REVERSAL_REASONS.noMass });
    expect(massless.lowestReversalSpeedAngleRad).toBeNull();
  });
});

describe('the worst two-term torque error over a turn', () => {
  it('is that of the reference for the rig (D01-F2), found again with mirror angles', () => {
    const want = fixtures.find((c) => c.id === 'D01-F2')!.expected!;
    const out = data<{ largestTorqueErrorNm: number; angleRad: number }>(model.d01ShortFormError(RIG));
    expect(out.largestTorqueErrorNm).toBeCloseTo(want['rig.largestTorqueErrorNm']!.value as number, 7);
    expect(out.angleRad).toBeCloseTo(want['rig.largestTorqueErrorAngleRad']!.value as number, 4);
  });
  it('refuses what the model refuses', () => { expect(model.d01ShortFormError({ ...RIG, crankRadiusM: 0.5 }).status).toBe('invalid-input'); });
});

describe('input rules no fixture covers', () => {
  const refused = (p: unknown) => {
    const r = model.validateD01Params(p);
    expect(r.ok).toBe(false);
    return r.ok ? [] : codes(r.diagnostics);
  };
  const gas = (gasLoad: unknown) => refused({ ...RIG, gasLoad });

  it('refuses a missing, non-numeric or non-finite entry', () => {
    expect(refused(without(RIG, 'crankRadiusM'))).toEqual(['D01.value-missing']);
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, '100', null]) expect(refused({ ...RIG, crankSpeedRadS: bad })).toEqual(['D01.value-missing']);
    expect(refused(null)).toEqual(['D01.value-missing']);
    expect(gas({ kind: 'force' })).toEqual(['D01.value-missing']);
    expect(model.d01ForcesAt(RIG, Number.NaN)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'D01.value-missing' }] });
    expect(model.d01WorkBetween(RIG, 0, Number.POSITIVE_INFINITY).status).toBe('invalid-input');
  });

  it('refuses unknown entries and an unknown kind of gas load', () => {
    expect(refused({ ...RIG, offsetM: 0 })).toEqual(['D01.unknown-field']);
    expect(gas({ kind: 'force', towardShaftN: 1, boreM: 0.1 })).toEqual(['D01.unknown-field']);
    expect(gas({ kind: 'schedule', towardShaftN: [1, 2] })).toEqual(['D01.gas-load-kind-unknown']);
    expect(gas(1200)).toEqual(['D01.gas-load-kind-unknown']);
  });

  it('refuses a negative piston rod, a pressure that is not a number and a rod that only just clears the crank', () => {
    expect(gas({ kind: 'double-acting', coverPressurePa: 1e5, crankSidePressurePa: 0, boreM: 0.1, pistonRodM: -0.01 })).toEqual(['D01.piston-rod-out-of-range']);
    expect(gas({ kind: 'single-acting', gaugePressurePa: Number.NaN, boreM: 0.1 })).toEqual(['D01.pressure-out-of-range']);
    expect(refused({ ...RIG, crankRadiusM: 0.05, rodLengthM: 0.05 + 1e-12 })).toEqual(['D01.rod-not-longer-than-crank']);
  });

  it('reports every fault at once', () => {
    expect(refused({ ...RIG, crankRadiusM: 1, rodLengthM: 2, strokeElevationDeg: 30, gasLoad: { kind: 'per-half-turn', towardShaftN: [2e6] } }))
      .toEqual(['D01.crank-out-of-range', 'D01.gas-load-out-of-range', 'D01.half-turn-load-count', 'D01.rod-out-of-range', 'D01.stroke-direction-unknown']);
  });

  it('accepts the bounds themselves', () => {
    for (const p of [
      { ...RIG, crankRadiusM: 0.02, rodLengthM: 0.04, reciprocatingMassKg: 0, crankSpeedRadS: 0 },
      { ...RIG, crankRadiusM: 0.12, rodLengthM: 0.3, reciprocatingMassKg: 50, crankSpeedRadS: 1000, gasLoad: { kind: 'force' as const, towardShaftN: -1e6 } },
      { ...RIG, gasLoad: { kind: 'double-acting' as const, coverPressurePa: 5e7, crankSidePressurePa: -5e7, boreM: 0.5, pistonRodM: 0 } },
    ]) expect(model.d01Run(p).status).toBe('valid');
  });

  it('gives the inertia force alone at rest and refuses what the mechanism rules refuse', () => {
    const mechanism = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 0 };
    const rest = model.d01InertiaForceAt(mechanism, 1);
    expect(rest).toMatchObject({ status: 'valid', data: { inertiaForceAwayFromShaftN: 0 }, diagnostics: [{ code: 'D01.static-case' }] });
    expect(model.d01InertiaForceAt({ ...mechanism, rodLengthM: 0.03 }, 1).status).toBe('invalid-input');
    expect(model.d01InertiaForceAt(RIG, 1)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'D01.unknown-field' }] });
  });
});

describe('the short-form error over a turn', () => {
  const curve = data<{ angleRad: readonly number[]; errorNm: readonly number[] }>(model.d01ShortFormErrorCurve(RIG));
  const want = (id: string, key: string) => fixtures.find((c) => c.id === 'D01-' + id)!.expected![key]!.value as number;

  it('is the short-form torque less the exact torque of the reference', () => {
    expect(curve.errorNm).toHaveLength(361);
    for (const [id, angle] of [['F1-000', 0], ['F1-030', 30], ['F1-060', 60], ['F1-090', 90], ['F1-120', 120], ['F1-150', 150], ['F1-180', 180]] as const)
      expect(curve.errorNm[angle], id).toBeCloseTo(want(id, 'approxTwoHarmonic.crankTorqueNm') - want(id, 'crankTorqueNm'), 8);
  });
  it('nowhere exceeds the largest error of the reference, and comes close to it', () => {
    const top = Math.max(...curve.errorNm.map(Math.abs)), limit = want('F2', 'rig.largestTorqueErrorNm');
    expect(top).toBeLessThanOrEqual(limit + 1e-9);
    expect(top).toBeGreaterThan(0.999 * limit);
    expect(model.d01ShortFormErrorCurve({ ...RIG, rodLengthM: 0.03 }).status).toBe('invalid-input');
  });
});
