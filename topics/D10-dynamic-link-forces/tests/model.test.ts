// D10 model against the topic's independent fixtures (draft/fixtures.json, written by the Python reference and read in place), the checks
// of SSOT 2.4 as properties, and the input rules no fixture covers. Expected numbers never come from the model.
import { describe, expect, it, vi } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D10Params, D10Query, D10Run, Vec } from '../model';

type Tolerance = { rtol: number; atol: number };
type Fixture = { id: string; inputs: Record<string, unknown>; status: string; codes?: string[]; expected?: Record<string, unknown> };
// Several tests here search or sweep a whole cycle and take seconds; under a loaded machine the default 5 s limit is too short.
vi.setConfig({ testTimeout: 30_000 });

const fixtures = file.fixtures as unknown as Fixture[];
const fixture = (id: string) => fixtures.find((f) => f.id === id)!;

const TURN = 2 * Math.PI;
const G = 9.80665;
const codes = (list: { code: string }[]) => list.map((d) => d.code).sort();
/** The model's inputs: everything in a fixture but the question it asks. */
const params = (inputs: Record<string, unknown>, extra: Partial<D10Params> = {}): D10Params => {
  const { query: _query, crankAnglesDeg: _angles, ...rest } = inputs as Record<string, unknown> & { query?: unknown; crankAnglesDeg?: unknown };
  void _query; void _angles;
  return { ...rest, ...extra } as unknown as D10Params;
};
const PRESET = params(fixture('D10-F2').inputs);
const runOf = (p: D10Params): D10Run => {
  const r = model.d10Run(p);
  expect(r.data, codes(r.diagnostics).join()).toBeDefined();
  return r.data as D10Run;
};
const at = (p: D10Params | D10Run, angle: number): D10Query => {
  const q = model.d10Query('turn' in p ? p : runOf(p), angle);
  expect(q.status, codes(q.diagnostics).join()).toBe('valid');
  return q.data as D10Query;
};
const deg = (d: number) => (d * Math.PI) / 180;
const cross = (p: Vec, q: Vec) => p[0] * q[1] - p[1] * q[0];
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]];

/** Compares got with one fixture leaf, list or group. */
function match(got: unknown, want: unknown, what: string): void {
  if (Array.isArray(want)) {
    expect(got, what).toHaveLength(want.length);
    want.forEach((w, i) => match((got as unknown[])[i], w, `${what}[${i}]`));
    return;
  }
  const w = want as Record<string, unknown>;
  if ('value' in w) {
    const tolerance = w.tolerance as Tolerance | undefined;
    const values = [w.value].flat(Infinity) as number[], gots = [got].flat(Infinity) as number[];
    expect(gots, what).toHaveLength(values.length);
    values.forEach((v, i) => {
      expect(typeof gots[i], what).toBe('number');
      if (!tolerance) expect(gots[i], what).toBe(v);
      else expect(Math.abs(gots[i]! - v), `${what}: ${gots[i]} for ${v}`).toBeLessThanOrEqual(tolerance.atol + tolerance.rtol * Math.abs(v));
    });
    return;
  }
  for (const [key, leaf] of Object.entries(w)) {
    if (key === 'line' || key === 'unit') continue;
    match((got as Record<string, unknown>)[key], leaf, `${what}.${key}`);
  }
}

/** A query's figures under the fixtures' names. */
function figures(q: D10Query, p: D10Params): Record<string, unknown> {
  const slow = p.crankSpeedRadPerS === 0;
  return {
    ...q,
    w3: slow ? q.omega3OverOmega2 : q.omega3, w4: slow ? q.omega4OverOmega2 : q.omega4, al3: q.alpha3, al4: q.alpha4,
    speedB: Math.hypot(...q.vB), accelerationB: Math.hypot(...q.aB),
    inertiaForce3: q.inertiaForce3.vectorN, inertiaForce4: q.inertiaForce4.vectorN, inertiaCouple3: q.inertiaCouple3Nm, inertiaCouple4: q.inertiaCouple4Nm,
    F12: q.F12.vectorN, F32: q.F32.vectorN, F43: q.F43.vectorN, F14: q.F14.vectorN,
    F12size: q.F12.sizeN, F32size: q.F32.sizeN, F43size: q.F43.sizeN, F14size: q.F14.sizeN,
    T: q.torqueNm, Tcheck: q.torqueByPowerNm, dKE: q.kineticEnergyRateW, loadPower: q.loadPowerW, power: q.torquePowerW,
    frameForce: q.frameForce.vectorN, determinant: q.determinantM2,
  };
}

/** The true extreme near a sample, by a golden-section search on queries. */
function refine(run: D10Run, near: number, sign: 1 | -1): { angle: number; torque: number } {
  const f = (x: number) => sign * at(run, x).torqueNm, g = (Math.sqrt(5) - 1) / 2;
  let a = near - TURN / 3600, b = near + TURN / 3600;
  for (let i = 0; i < 60; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) > f(d)) b = d; else a = c; }
  return { angle: (a + b) / 2, torque: sign * f((a + b) / 2) };
}
const gridExtremes = (run: D10Run, n: number) => {
  const all = Array.from({ length: n }, (_, i) => ({ angle: (i * TURN) / n, torque: at(run, (i * TURN) / n).torqueNm }));
  return { greatest: all.reduce((a, b) => (b.torque > a.torque ? b : a)), least: all.reduce((a, b) => (b.torque < a.torque ? b : a)), mean: all.reduce((s, x) => s + x.torque, 0) / n };
};

/** The nine equations of 2.4.2, on F12, F32, F43, F14 (x and y each) and T, from the model's pose. */
function equations(q: D10Query, p: D10Params): { matrix: number[][]; right: number[] } {
  const O4: Vec = [p.frameM, 0], g: Vec = [0, p.plane === 'vertical' ? -G : 0];
  const row = (entries: Record<number, number>) => Array.from({ length: 9 }, (_, i) => entries[i] ?? 0);
  // moment of a force (x, y) at r about the origin: r_x F_y − r_y F_x
  const rBG4 = sub(q.B, q.G4), rOG4 = sub(O4, q.G4), rAG3 = sub(q.A, q.G3), rBG3 = sub(q.B, q.G3);
  const matrix = [
    row({ 0: 1, 2: 1 }), row({ 1: 1, 3: 1 }), row({ 2: -q.A[1], 3: q.A[0], 8: 1 }),
    row({ 2: -1, 4: 1 }), row({ 3: -1, 5: 1 }), row({ 2: rAG3[1], 3: -rAG3[0], 4: -rBG3[1], 5: rBG3[0] }),
    row({ 4: -1, 6: 1 }), row({ 5: -1, 7: 1 }), row({ 4: rBG4[1], 5: -rBG4[0], 6: -rOG4[1], 7: rOG4[0] }),
  ];
  const m3 = p.couplerMassKg, m4 = p.rockerMassKg;
  const right = [
    -p.crankMassKg * g[0], -p.crankMassKg * g[1], 0,
    m3 * (q.aG3[0] - g[0]), m3 * (q.aG3[1] - g[1]), p.couplerInertiaKgM2 * q.alpha3,
    m4 * (q.aG4[0] - g[0]), m4 * (q.aG4[1] - g[1]), p.rockerInertiaKgM2 * q.alpha4 - p.rockerLoadCoupleNm,
  ];
  return { matrix, right };
}
function determinant(matrix: number[][]): number {
  const m = matrix.map((r) => [...r]);
  let det = 1;
  for (let c = 0; c < m.length; c++) {
    let best = c;
    for (let r = c + 1; r < m.length; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[best]![c]!)) best = r;
    if (best !== c) { [m[c], m[best]] = [m[best]!, m[c]!]; det = -det; }
    det *= m[c]![c]!;
    for (let r = c + 1; r < m.length; r++) {
      const share = m[r]![c]! / m[c]![c]!;
      for (let k = c; k < m.length; k++) m[r]![k]! -= share * m[c]![k]!;
    }
  }
  return det;
}

function actual(f: Fixture): Record<string, unknown> {
  const inputs = f.inputs, id = f.id;
  if (id === 'D10-F0') {
    const i = inputs as { massKg: number; accelerationMS2: Vec; inertiaKgM2: number; angularAccelerationRadS2: number };
    const body = model.singleBody(i.massKg, i.accelerationMS2, i.inertiaKgM2, i.angularAccelerationRadS2);
    return { netForce: body.netForceN, netMoment: body.netMomentNm };
  }
  if (id === 'D10-F17' || id === 'D10-F18') {
    const i = inputs as { massKg: number; lengthM: number; accelerationMS2: Vec; angularAccelerationRadS2: number };
    const inertia = model.slenderBarInertiaKgM2(i.massKg, i.lengthM);
    const body = model.singleBody(i.massKg, i.accelerationMS2, inertia, i.angularAccelerationRadS2);
    return { inertiaKgM2: inertia, inertiaForce: body.inertiaForceN, inertiaForceSize: Math.hypot(...body.inertiaForceN), inertiaCouple: body.inertiaCoupleNm };
  }
  if (id === 'D10-F6') {
    const run = runOf(params(inputs));
    const g360 = gridExtremes(run, 360), top = refine(run, run.turn.greatest!.angleRad, 1), bottom = refine(run, run.turn.least!.angleRad, -1);
    return {
      meanT: (run.turn.meanTorqueNm as { valueSI: number }).valueSI, meanT1440: gridExtremes(run, 1440).mean,
      meanTWithLoad: (runOf(params(inputs, { rockerLoadCoupleNm: -1.5 })).turn.meanTorqueNm as { valueSI: number }).valueSI,
      greatestT: top.torque, greatestAt: top.angle, leastT: bottom.torque, leastAt: bottom.angle,
      grid360greatest: g360.greatest.torque, grid360greatestAt: g360.greatest.angle, grid360least: g360.least.torque, grid360leastAt: g360.least.angle,
      grid3600greatest: run.turn.greatest!.torqueNm, grid3600greatestAt: run.turn.greatest!.angleRad,
      grid3600least: run.turn.least!.torqueNm, grid3600leastAt: run.turn.least!.angleRad,
      every30degT: Array.from({ length: 12 }, (_, i) => at(run, deg(30 * i)).torqueNm),
    };
  }
  if (id === 'D10-F24') {
    const loaded = runOf(params(inputs)), free = runOf(params(inputs, { rockerLoadCoupleNm: 0 }));
    return { meanTWithLoad: (loaded.turn.meanTorqueNm as { valueSI: number }).valueSI, T15NoLoad: at(free, deg(15)).torqueNm, T330NoLoad: at(free, deg(330)).torqueNm };
  }
  if (id === 'D10-F14') {
    const p = params(inputs), run = runOf(p);
    const ratios = (inputs.crankAnglesDeg as number[]).map((d) => {
      const q = at(run, deg(d));
      return determinant(equations(q, p).matrix) / cross(sub(q.B, q.A), sub(q.B, [p.frameM, 0]));
    });
    let least = 1;
    for (let i = 0; i <= 3600; i++) {
      const q = at(run, (i * TURN) / 3600);
      least = Math.min(least, Math.abs(q.determinantM2) / (p.couplerM * p.rockerM));
    }
    return { determinantOverCross: ratios, leastAbsSinOverTurn: least };
  }
  const p = params(inputs), angle = (inputs.query as { crankAngleRad: number }).crankAngleRad;
  const q = at(p, angle);
  if (id === 'D10-F8-3') {
    const slow = q.torqueNm, inertia = (speed: number) => at({ ...p, crankSpeedRadPerS: speed, plane: 'horizontal' }, angle).torqueNm;
    return {
      ...figures(q, p), weightOverInertiaTorqueAt10: Math.abs(slow / inertia(10)), weightOverInertiaTorqueAt100: Math.abs(slow / inertia(100)),
      speedOfEqualTorques: 10 * Math.sqrt(Math.abs(slow / inertia(10))),
    };
  }
  if (id === 'D10-F20') return { ...figures(q, p), weightAloneT: at({ ...p, crankSpeedRadPerS: 0 }, angle).torqueNm };
  return figures(q, p);
}

describe('every fixture of draft/fixtures.json', () => {
  it('is here: 43 fixtures with unique names', () => { expect(fixtures).toHaveLength(43); expect(new Set(fixtures.map((c) => c.id)).size).toBe(43); });

  for (const f of fixtures) it(f.id, () => {
    if (f.status === 'invalid-input') {
      const got = model.d10Run(params(f.inputs));
      expect(got.status).toBe('invalid-input');
      if (f.codes) expect(codes(got.diagnostics)).toEqual([...f.codes].sort());
      else expect(codes(got.diagnostics)).toEqual(['K01.invalid-input']);
      return;
    }
    if (f.status !== 'valid') {
      const run = runOf(params(f.inputs)), got = model.d10Query(run, (f.inputs.query as { crankAngleRad: number }).crankAngleRad);
      expect(got.status).toBe(f.status);
      if (f.codes) expect(codes(got.diagnostics)).toEqual([...f.codes].sort());
      expect(got.data).toBeUndefined();
      return;
    }
    match(actual(f), f.expected ?? {}, f.id);
  });
});

describe('properties (SSOT 2.4)', () => {
  const cases: D10Params[] = [PRESET, { ...PRESET, plane: 'vertical', rockerLoadCoupleNm: -1.5 }, { ...PRESET, crankSpeedRadPerS: 0, plane: 'vertical', rockerLoadCoupleNm: 2 }, params(fixture('D10-F10').inputs)];

  it('satisfies all nine equations of equilibrium and the power balance over a turn', () => {
    for (const p of cases) for (let i = 0; i <= 24; i++) {
      const q = at(p, (i * TURN) / 24);
      const x = [...q.F12.vectorN, ...q.F32.vectorN, ...q.F43.vectorN, ...q.F14.vectorN, q.torqueNm];
      const { matrix, right } = equations(q, p), size = Math.max(...x.map(Math.abs), 1e-3);
      matrix.forEach((row, r) => expect(Math.abs(row.reduce((s, a, k) => s + a * x[k]!, 0) - right[r]!)).toBeLessThanOrEqual(1e-9 * size));
      expect(Math.abs(q.torqueByPowerNm - q.torqueNm)).toBeLessThanOrEqual(1e-9 * size);
    }
  });

  it('scales every pin force and the torque with ω², the same either way round, and adds static and inertia parts', () => {
    const angle = deg(72), one = at(PRESET, angle);
    for (const speed of [-100, 30, 500]) {
      const q = at({ ...PRESET, crankSpeedRadPerS: speed }, angle), k = (speed / 100) ** 2;
      expect(q.torqueNm).toBeCloseTo(k * one.torqueNm, 8);
      expect(q.F14.sizeN).toBeCloseTo(k * one.F14.sizeN, 6);
    }
    const whole = at({ ...PRESET, plane: 'vertical', rockerLoadCoupleNm: -1.5 }, angle), still = at({ ...PRESET, plane: 'vertical', rockerLoadCoupleNm: -1.5, crankSpeedRadPerS: 0 }, angle);
    expect(whole.torqueNm).toBeCloseTo(still.torqueNm + one.torqueNm, 9);
    expect(whole.F12.vectorN[0]).toBeCloseTo(still.F12.vectorN[0] + one.F12.vectorN[0], 8);
  });

  it('has a mean torque of zero over a turn with weight and load', () => {
    const run = runOf({ ...PRESET, plane: 'vertical', rockerLoadCoupleNm: 3 });
    expect(Math.abs((run.turn.meanTorqueNm as { valueSI: number }).valueSI)).toBeLessThanOrEqual(1e-10);
    expect(run.turn.curve).toHaveLength(361);
    expect(run.turn.lastGoodAngleRad).toBe(TURN);
    expect(run.turn.rockerStopsRad).toHaveLength(2);
  });
});

describe('states and input rules', () => {
  const refused = (p: unknown) => {
    const o = model.d10Run(p as D10Params);
    expect(o.status).toBe('invalid-input');
    return codes(o.diagnostics);
  };

  it('refuses what no fixture tries', () => {
    expect(refused(null)).toEqual(['d10.not-valid']);
    expect(refused({ ...PRESET, couplerInertiaKgM2: -1e-6 })).toEqual(['d10.inertia-negative']);
    expect(refused({ ...PRESET, branch: -1 })).toEqual(['d10.out-of-range']);
    expect(refused({ ...PRESET, crankMassKg: 11 })).toEqual(['d10.out-of-range']);
    expect(refused({ ...PRESET, rockerLoadCoupleNm: 21 })).toEqual(['d10.out-of-range']);
    expect(refused({ ...PRESET, crankM: 0.0301234 })).toEqual(['K01.invalid-input']);
    expect(refused({ ...PRESET, crankSpeedRadPerS: Number.POSITIVE_INFINITY })).toEqual(['d10.not-valid']);
  });

  it('marks the rocker stop, the slow turning and a linkage with nothing to carry', () => {
    const stop = (fixture('D10-F7-2').inputs.query as { crankAngleRad: number }).crankAngleRad;
    const notes = (p: D10Params, angle: number) => codes(model.d10Query(runOf(p), angle).diagnostics);
    expect(notes(PRESET, stop)).toEqual(['d10.rocker-stop']);
    expect(notes(params(fixture('D10-F7-2').inputs), stop)).toEqual(['d10.rocker-stop', 'd10.rocker-stop-load', 'd10.slow-turning']);
    expect(notes({ ...PRESET, crankSpeedRadPerS: 0 }, 1)).toEqual(['d10.nothing-to-carry']);
    expect(notes(params(fixture('D10-F15').inputs), 1)).toEqual(['d10.nothing-to-carry']);
    expect(at(params(fixture('D10-F15').inputs), 1).F12.directionRad.status).toBe('unsupported');
  });

  it('stops a turn that meets an angle without forces', () => {
    const o = model.d10Run(params(fixture('D10-F13').inputs));
    expect(o.status).toBe('event-limited');
    expect(codes(o.diagnostics)).toEqual(['K01.infeasible']);
    const run = o.data as D10Run;
    expect(run.turn.meanTorqueNm.status).toBe('event-limited');
    expect(run.turn.lastGoodAngleRad).toBeGreaterThan(0);
    expect(run.turn.lastGoodAngleRad).toBeLessThan(deg(90));
  });
});

// The outputs the screens draw, against the numbers the reference prints for the written sections.
describe('what the screens draw', () => {
  const written = (file as unknown as { written: Record<string, { value: number | number[] }> }).written;
  const n = (key: string) => written[key]!.value as number, v = (key: string) => written[key]!.value as number[];
  const close = (got: readonly number[], want: readonly number[], what: string) => want.forEach((w, i) => expect(Math.abs(got[i]! - w), what).toBeLessThanOrEqual(1e-9 + 1e-9 * Math.abs(w)));
  const q = at(PRESET, deg(90));
  it('the acceleration of pin A and the four parts of the rate of kinetic energy', () => {
    close(q.aA, v('p001.aA'), 'aA');
    const t = q.powerTermsW;
    close([t.couplerMoving, t.couplerTurning, t.rockerMoving, t.rockerTurning], [n('p001.mG3v'), n('p001.Ial3'), n('p001.mG4v'), n('p001.Ial4')], 'terms');
    expect(t.couplerMoving + t.couplerTurning + t.rockerMoving + t.rockerTurning).toBeCloseTo(q.kineticEnergyRateW, 9);
  });
  it('the weights, upright, and none lying flat', () => {
    const up = at({ ...PRESET, plane: 'vertical' }, deg(90)).weights;
    close(up.crank, [0, -n('p002.weight2')], 'crank'); close(up.coupler, [0, -n('p002.weight3')], 'coupler'); close(up.rocker, [0, -n('p002.weight4')], 'rocker');
    for (const w of Object.values(q.weights)) expect(Math.hypot(...w)).toBe(0);
  });
  it('the greatest pin forces over a turn and the swing of the rocker', () => {
    const turn = runOf(PRESET).turn;
    for (const pin of ['F12', 'F32', 'F43', 'F14'] as const) {
      expect(turn.peakPins[pin]!.sizeN).toBeCloseTo(n('shared.peak' + pin), 8);
      expect((turn.peakPins[pin]!.angleRad * 180) / Math.PI).toBeCloseTo(n(`shared.peak${pin}Deg`), 8);
    }
    expect((turn.rockerSwingRad! * 180) / Math.PI).toBeCloseTo(n('shared.swingDeg'), 9);
  });
  it('every term of the two moment equations of the rocker-first solution', () => {
    const k = model.rockerFirstTerms(PRESET, q);
    close([k.crossG4, k.crossG3, k.k1, k.k2, k.D, k.nx, k.ny], [n('p001.crossG4'), n('p001.crossG3'), n('p001.k1'), n('p001.k2'), n('p001.D'), n('p001.numeratorX'), n('p001.numeratorY')], 'terms');
    close(k.P3, v('p001.P3'), 'P3'); close(k.P4, v('p001.P4'), 'P4');
    close([k.nx / k.D, k.ny / k.D], q.F43.vectorN, 'F43');
  });
  it('the work a load couple takes over one swing of the rocker', () => {
    expect(runOf({ ...PRESET, rockerLoadCoupleNm: -1.5 }).turn.loadWorkPerSwingJ).toBeCloseTo(n('shared.loadWork'), 9);
    expect(runOf(PRESET).turn.loadWorkPerSwingJ).toBe(0);
  });
  it('the speed at which the inertia asks for as much torque as the weights', () => {
    const want = (fixture('D10-F8-3').expected as { speedOfEqualTorques: { value: number } }).speedOfEqualTorques.value;
    const preset = model.equalTorqueSpeed(PRESET, deg(90));
    expect(preset.status).toBe('valid');
    expect(Math.abs((preset as { valueSI: number }).valueSI - want)).toBeLessThanOrEqual(1e-8);
    // The answer does not depend on the speed, the plane or the load the parameters happen to carry.
    expect(model.equalTorqueSpeed({ ...PRESET, crankSpeedRadPerS: 7, plane: 'vertical', rockerLoadCoupleNm: -1.5 }, deg(90))).toEqual(preset);
    // Links without mass ask for no torque either way: there is no such speed.
    expect(model.equalTorqueSpeed({ ...PRESET, crankMassKg: 0, couplerMassKg: 0, rockerMassKg: 0, couplerInertiaKgM2: 0, rockerInertiaKgM2: 0 }, deg(90)).valueSI).toBeNull();
  });
});
