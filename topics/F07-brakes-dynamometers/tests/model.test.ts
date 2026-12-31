// F07 model against every fixture of ../draft/fixtures.json (made by the independent reference script, read in place), the property
// tests of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model. Anything in the fixture
// file that this test does not know how to check fails it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson, type Run, type Snapshot } from '../../../src/shared/scientific-run';
import * as M from '../model';
import { brakeRun } from '../run';
import type { F07Data, F07Input } from '../model';

type Tolerance = 'exact' | { rtol: number; atol: number };
interface Case {
  name?: string; inputs: Record<string, unknown>; query?: { psiRad: number }; expected: Record<string, unknown>;
  tolerance: 'exact' | Record<string, unknown>; units?: Record<string, string>; unit?: string;
}
interface Fixture extends Partial<Case> {
  id: string; purpose: string; source: string; cases?: Case[];
  torqueRatioToF1?: number; selfLockHeightM?: number; normalForceRatioCcwToCw?: number;
  learnerAnswer?: { ask: string; value: number; unit: string; note: string }; state?: string; property?: string;
}
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as {
  modelId: string; modelVersion: string; conventionId: string; fixtures: Fixture[];
};
const fixtures = file.fixtures;
const FIXTURE_KEYS = ['id', 'purpose', 'source', 'cases', 'inputs', 'query', 'expected', 'tolerance', 'units', 'torqueRatioToF1',
  'selfLockHeightM', 'normalForceRatioCcwToCw', 'learnerAnswer', 'state', 'property'];
const CASE_KEYS = ['name', 'inputs', 'query', 'expected', 'tolerance', 'units'];
/** A fixture with `cases` holds them; otherwise it is its own one case. */
const casesOf = (f: Fixture): Case[] => f.cases ?? [f as Case];
const byId = (id: string): Fixture => {
  const f = fixtures.find((x) => x.id === id);
  if (!f) throw Error(`no fixture ${id}`);
  return f;
};

/** The string "NaN" in a fixture input stands for a NaN double. `solverConfig` belongs to the snapshot, not to the parameters. */
function parametersOf(c: Case): F07Input {
  const { solverConfig, ...rest } = c.inputs;
  expect(solverConfig).toEqual({});
  return Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v === 'NaN' ? Number.NaN : v])) as unknown as F07Input;
}
const snapshot = (parametersSI: F07Input): Snapshot<F07Input> => ({
  topicId: 'F07', modelId: 'f07-brake-dynamometer', modelVersion: '0.1.0', schemaVersion: 1, conventionId: 'F-xy-ccw-v1', parametersSI, solverConfig: { modelF06: '0.1.0' },
});
const runOf = (input: F07Input): Run<F07Input, F07Data> => ({ runId: 'test', input: snapshot(input), result: M.solve(snapshot(input)) });

const valid = (input: F07Input): F07Data => {
  const out = M.solveBrake(input);
  if (out.status !== 'valid') throw Error(`${out.status} ${out.diagnostics.map((d) => d.code).join()}`);
  return out.data;
};
const dataOf = (f: string, i = 0): F07Data => valid(parametersOf(casesOf(byId(f))[i]!));

/** No minus zero anywhere. */
function checkClean(value: unknown, where: string) {
  if (typeof value === 'number') expect(Object.is(value, -0), `${where}: minus zero`).toBe(false);
  else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) checkClean(v, `${where}.${k}`);
}
/** One fixture value against the model's, under the tolerance the fixture gives for it. */
function compare(actual: unknown, expected: unknown, tolerance: Tolerance, where: string) {
  if (Array.isArray(expected)) {
    expect(Array.isArray(actual), where).toBe(true);
    expect(actual, where).toHaveLength(expected.length);
    expected.forEach((e, i) => compare((actual as unknown[])[i], e, tolerance, `${where}[${i}]`));
  } else if (tolerance === 'exact') {
    expect(actual, where).toBe(expected);
  } else {
    expect(typeof actual, `${where}: ${String(actual)}`).toBe('number');
    expect(typeof expected, where).toBe('number');
    const e = expected as number;
    expect(Math.abs((actual as number) - e), `${where}: ${String(actual)} against ${e}`).toBeLessThanOrEqual(tolerance.atol + tolerance.rtol * Math.abs(e));
  }
}
/** For the few numbers a fixture states outside a case, which carry no tolerance of their own: the model tolerance of SSOT 5.1. */
const near = (actual: number, expected: number, where: string) => compare(actual, expected, { rtol: 1e-9, atol: 1e-12 }, where);

/** Expected keys that are not outputs of the model: the status, its code and field, and the list of outputs that must be empty. */
const STATUS_KEYS = ['status', 'code', 'field', 'noValue'];
/** Given by the model on every solved block case; the fixtures list them on three of them, and they are checked here on the rest. */
const FORCE_SIZES = { pivotForceSizeN: 'pivotForceN', bearingForceSizeN: 'bearingForceN' } as const;
/** What a refused brake may still report: its state, never a force, a torque or a pull. */
const STATE_ONLY = ['angularSpeedRadS', 'frictionRole', 'leverArmOfNormalM', 'selfLockHeightM', 'selfLockMu', 'tensionRatio', 'tightEnd'];

let compared = 0;

function checkModelCase(c: Case, where: string) {
  expect(Object.keys(c).filter((k) => !CASE_KEYS.includes(k) && !FIXTURE_KEYS.includes(k)), where).toEqual([]);
  const tolerances = c.tolerance === 'exact' ? undefined : (c.tolerance as Record<string, Tolerance>);
  if (tolerances) expect(Object.keys(tolerances).sort(), `${where}: one tolerance for each expected key`).toEqual(Object.keys(c.expected).sort());
  const toleranceOf = (k: string): Tolerance => (tolerances ? tolerances[k]! : 'exact');
  const input = parametersOf(c);
  const out = M.solveBrake(input);
  const run = runOf(input);
  if (!Object.values(c.inputs).includes('NaN')) {
    expect(run.result, `${where}: solve of the snapshot`).toEqual(out);
    canonicalJson(out);
  }
  checkClean(out, where);

  if (c.query !== undefined) {
    const q = M.query(run, c.query.psiRad);
    expect(q.status, where).toBe(c.expected.status);
    checkClean(q, where);
    compared += 1; // status
    if (q.status === 'valid') {
      expect(q.data.psiRad).toBe(c.query.psiRad);
      expect(Object.keys(q.data).sort(), where).toEqual([...Object.keys(c.expected).filter((k) => k !== 'status'), 'psiRad'].sort());
      for (const [k, v] of Object.entries(c.expected)) {
        if (k === 'status') continue;
        compare((q.data as unknown as Record<string, unknown>)[k], v, toleranceOf(k), `${where} ${k}`);
        compared += 1;
      }
    } else {
      expect(Object.keys(c.expected).sort(), where).toEqual(['code', 'status']);
      expect(q.diagnostics.map((d) => d.code), where).toEqual([c.expected.code]);
      compared += 1; // code
    }
    return;
  }

  const data = (out.data ?? {}) as Record<string, unknown>;
  expect(out.status, where).toBe(c.expected.status);
  compared += 1; // status
  if (out.status === 'valid') expect(out.diagnostics, where).toEqual([]);
  else {
    expect(out.diagnostics.map((d) => d.code), where).toEqual([c.expected.code]);
    expect(out.diagnostics[0]!.message.length).toBeGreaterThan(10);
    compared += 1; // code
  }
  if (c.expected.field !== undefined) {
    expect(out.diagnostics[0]!.fields, where).toContain(c.expected.field);
    compared += 1;
  }
  if (c.expected.noValue !== undefined) {
    for (const k of c.expected.noValue as string[]) expect(Object.hasOwn(data, k), `${where} ${k} must be absent`).toBe(false);
    compared += 1;
  }
  for (const [k, v] of Object.entries(c.expected)) {
    if (STATUS_KEYS.includes(k)) continue;
    compare(data[k], v, toleranceOf(k), `${where} ${k}`);
    compared += 1;
  }

  // Nothing comes out that no fixture asked for, apart from the two force sizes, which must agree with the expected components.
  if (out.status === 'invalid-input') expect(out.data, where).toBeUndefined();
  for (const k of Object.keys(data)) {
    if (Object.hasOwn(c.expected, k)) continue;
    if (Object.hasOwn(FORCE_SIZES, k)) {
      const [x, y] = c.expected[FORCE_SIZES[k as keyof typeof FORCE_SIZES]] as [number, number];
      compare(data[k], Math.hypot(x, y), toleranceOf(FORCE_SIZES[k as keyof typeof FORCE_SIZES]), `${where} ${k}`);
      continue;
    }
    // A case refused outright lists no outputs: only the state may be there.
    expect(out.status, `${where}: ${k} is in no fixture`).toBe('unsupported');
    expect(c.expected.noValue, `${where}: ${k} is not listed for this state`).toBeUndefined();
    expect(STATE_ONLY, `${where}: ${k}`).toContain(k);
  }
}

/** The learner answer rule of SSOT 3.6: tolerances and the unit of each box. The model has no answer rule, so it is checked here. */
const ANSWER_RULE: Readonly<Record<string, { unit: string; atol: number; rtol: number }>> = {
  force: { unit: 'N', atol: 0.05, rtol: 0.01 },
  torque: { unit: 'N m', atol: 0.005, rtol: 0.01 },
  power: { unit: 'kW', atol: 0.0005, rtol: 0.01 },
  length: { unit: 'mm', atol: 0.05, rtol: 0.002 },
  ratio: { unit: '1', atol: 0.0005, rtol: 0.002 },
  coefficient: { unit: '1', atol: 0.0005, rtol: 0.005 },
};
function checkAnswerCase(c: Case, where: string) {
  expect(Object.keys(c.inputs).sort(), where).toEqual(['answer', 'expected', 'quantity', 'unit']);
  expect(Object.keys(c.expected), where).toEqual(['accepted']);
  const { quantity, unit, expected, answer } = c.inputs as { quantity: string; unit: string; expected: number; answer: number };
  const rule = ANSWER_RULE[quantity];
  expect(rule, `${where}: quantity ${quantity}`).toBeDefined();
  expect(unit, where).toBe(rule!.unit);
  expect(c.tolerance, `${where}: the tolerance of SSOT 3.6`).toEqual({ atol: rule!.atol, rtol: rule!.rtol });
  expect(Math.abs(answer - expected) <= rule!.atol + rule!.rtol * Math.abs(expected), `${where} ${c.name}`).toBe(c.expected.accepted);
  compared += 1;
}

describe('every fixture of the file', () => {
  it('is the file of this model, with F07-F0 to F07-F36 and nothing unknown', () => {
    expect([file.modelId, file.modelVersion, file.conventionId]).toEqual([M.MODEL_ID, M.MODEL_VERSION, M.CONVENTION_ID]);
    expect(fixtures.map((f) => f.id)).toEqual(Array.from({ length: 37 }, (_, i) => `F07-F${i}`));
    for (const f of fixtures) expect(Object.keys(f).filter((k) => !FIXTURE_KEYS.includes(k)), f.id).toEqual([]);
    expect(fixtures.flatMap(casesOf)).toHaveLength(140);
    expect(byId('F07-F36').cases).toHaveLength(32);
    // Every expected key of every case, counted from the file itself; the checks below must reach exactly this many.
    expect(fixtures.flatMap(casesOf).reduce((n, c) => n + Object.keys(c.expected).length, 0)).toBe(EXPECTED_KEYS);
  });

  for (const f of fixtures)
    it(`${f.id}: ${f.purpose}`, () => {
      casesOf(f).forEach((c, i) => (f.id === 'F07-F36' ? checkAnswerCase : checkModelCase)(c, `${f.id} case ${i}`));
    });

  it('the numbers some fixtures state beside their cases', () => {
    const stated = fixtures.flatMap((f) => Object.keys(f).filter((k) =>
      ['torqueRatioToF1', 'selfLockHeightM', 'normalForceRatioCcwToCw', 'learnerAnswer', 'state', 'property'].includes(k)).map((k) => `${f.id} ${k}`));
    expect(stated).toEqual(['F07-F2 torqueRatioToF1', 'F07-F5 selfLockHeightM', 'F07-F18 normalForceRatioCcwToCw', 'F07-F19 learnerAnswer',
      'F07-F26 state', 'F07-F28 property']);
    near(dataOf('F07-F1').brakingTorqueNm! / dataOf('F07-F2').brakingTorqueNm!, byId('F07-F2').torqueRatioToF1!, 'F07-F2 ratio');
    near(dataOf('F07-F5').selfLockHeightM!, byId('F07-F5').selfLockHeightM!, 'F07-F5 height');
    near(dataOf('F07-F18', 0).normalForceN! / dataOf('F07-F18', 1).normalForceN!, byId('F07-F18').normalForceRatioCcwToCw!, 'F07-F18 ratio');
    // The learner's box takes the size, in mm, of the signed height on the clockwise (helping) sense.
    const { value, unit } = byId('F07-F19').learnerAnswer!;
    expect(unit).toBe('mm');
    near(1000 * Math.abs(dataOf('F07-F19', 1).selfLockHeightM!), value, 'F07-F19 learner answer');
    expect(byId('F07-F26').state).toBe('drum held still');
    expect([dataOf('F07-F26').angularSpeedRadS, dataOf('F07-F26').heatRateW]).toEqual([0, 0]);
    expect(byId('F07-F28').property).toBe('signedDrumTorqueNm times the drum sense (ccw +1, cw -1) is never positive');
    for (const [i, c] of casesOf(byId('F07-F28')).entries())
      expect(dataOf('F07-F28', i).signedDrumTorqueNm! * (c.inputs.drumSense === 'ccw' ? 1 : -1)).toBeLessThanOrEqual(0);
  });

  it('every expected key was compared: none skipped', () => {
    expect(compared).toBe(EXPECTED_KEYS);
  });
});
/** The number of expected keys in the fixture file, over all 140 cases (108 model cases and 32 answer cases). */
const EXPECTED_KEYS = 1168;

const block = (patch: Record<string, unknown> = {}): F07Input => ({ ...M.F07_PRESETS.block, ...patch }) as F07Input;
const band = (patch: Record<string, unknown> = {}): F07Input => ({ ...M.F07_PRESETS.band, ...patch }) as F07Input;
const rope = (patch: Record<string, unknown> = {}): F07Input => ({ ...M.F07_PRESETS.rope, ...patch }) as F07Input;
const readings = (patch: Record<string, unknown> = {}): F07Input => ({
  device: 'rope', drumSpeedRadS: 26, ropeMode: 'readings', deadWeightN: 400, springReadingN: 35, drumDiameterM: 1.2, ropeDiameterM: 0.02, ...patch,
}) as F07Input;
/** The same brake asked for a torque instead of a pull. */
const wanting = (input: F07Input, targetTorqueNm: number): F07Input => {
  const { pullN, ...rest } = input as unknown as Record<string, unknown>;
  expect(typeof pullN).toBe('number');
  return { ...rest, effortMode: 'given-torque', targetTorqueNm } as unknown as F07Input;
};
const close = (a: number, b: number, rel = 1e-12) => expect(Math.abs(a - b), `${a} against ${b}`).toBeLessThanOrEqual(rel * Math.max(Math.abs(a), Math.abs(b)));
const SENSES = ['ccw', 'cw'] as const;
const HEIGHTS = [-0.6, -0.1, 0, 0.04, 0.3, 0.6];
const COEFFICIENTS = [0, 0.1, 0.35, 0.8];

describe('properties of SSOT 5.2', () => {
  it('a face level with the pivot gives the same block torque both ways', () => {
    for (const mu of [0.1, 0.35, 1]) for (const pullN of [1, 180, 5000])
      expect(valid(block({ faceHeightM: 0, mu, pullN, drumSense: 'ccw' })).brakingTorqueNm)
        .toBe(valid(block({ faceHeightM: 0, mu, pullN, drumSense: 'cw' })).brakingTorqueNm);
  });
  it('changing the sign of the height and of the drum sense together leaves the normal force alone', () => {
    for (const c of HEIGHTS) for (const mu of COEFFICIENTS) {
      const one = M.solveBrake(block({ faceHeightM: c, mu, drumSense: 'ccw' })), two = M.solveBrake(block({ faceHeightM: -c, mu, drumSense: 'cw' }));
      expect(two.status).toBe(one.status);
      if (one.status === 'valid' && two.status === 'valid') expect(two.data.normalForceN).toBe(one.data.normalForceN);
    }
  });
  it('friction on the drum always opposes its rotation, and friction on the block is the opposite of it', () => {
    for (const drumSense of SENSES) {
      const s = drumSense === 'ccw' ? 1 : -1;
      for (const c of HEIGHTS) for (const mu of [0.1, 0.35]) {
        const d = valid(block({ drumSense, faceHeightM: c, mu }));
        expect(d.signedDrumTorqueNm! * s).toBeLessThan(0);
        expect([d.frictionOnBlock, d.frictionOnDrum]).toEqual(s > 0 ? ['toward-pivot', 'away-from-pivot'] : ['away-from-pivot', 'toward-pivot']);
      }
      expect(valid(band({ drumSense })).signedDrumTorqueNm! * s).toBeLessThan(0);
    }
  });
  it('the lever is in balance under the pull, the block and the pin', () => {
    for (const drumSense of SENSES) for (const c of HEIGHTS) {
      const d = valid(block({ drumSense, faceHeightM: c })), { pullN, leverArmM: a, blockArmM: b } = M.F07_PRESETS.block as { pullN: number; leverArmM: number; blockArmM: number };
      const fx = (drumSense === 'ccw' ? -1 : 1) * d.frictionForceN!, [rx, ry] = d.pivotForceN!;
      expect(Math.abs(rx + fx)).toBeLessThan(1e-9);
      expect(Math.abs(ry + d.normalForceN! - pullN)).toBeLessThan(1e-9);
      // Moments about the pivot: the pull at (a, 0), the normal force and the friction at (b, -c).
      expect(Math.abs(-a * pullN + b * d.normalForceN! + c * fx)).toBeLessThan(1e-9);
      expect(d.bearingForceN).toEqual([fx, d.normalForceN]);
    }
  });
  it('reversing the band drum swaps the tight and slack ends and divides the torque by the ratio for one pull', () => {
    for (const mu of [0.1, 0.25, 1]) for (const wrapRad of [0.5, Math.PI, 6]) {
      const strong = valid(band({ drumSense: 'cw', mu, wrapRad })), weak = valid(band({ drumSense: 'ccw', mu, wrapRad }));
      expect([strong.tightEnd, weak.tightEnd]).toEqual(['pin', 'lever']);
      expect(strong.slackTensionN).toBe(strong.leverEndTensionN);
      expect(weak.tightTensionN).toBe(weak.leverEndTensionN);
      expect(weak.tightTensionN).toBe(strong.slackTensionN); // the same pull holds the same lever end
      close(strong.brakingTorqueNm! / weak.brakingTorqueNm!, Math.exp(mu * wrapRad));
    }
  });
  it('a simple band brake never grips by itself', () => {
    for (const drumSense of SENSES) for (const mu of [0, 0.5, 1]) for (const wrapRad of [1e-6, Math.PI, 2 * Math.PI - 1e-9])
      for (const bandArmM of [0.005, 3]) {
        const d = valid(band({ drumSense, mu, wrapRad, bandArmM }));
        expect(d.frictionRole).toBeUndefined();
        expect(d.tightTensionN!).toBeGreaterThanOrEqual(d.slackTensionN!);
        expect(d.slackTensionN!).toBeGreaterThan(0);
      }
  });
  it('every torque scales with the pull', () => {
    for (const drumSense of SENSES) for (const make of [block, band]) {
      const one = valid(make({ drumSense, pullN: 75 })), four = valid(make({ drumSense, pullN: 300 }));
      close(four.brakingTorqueNm!, 4 * one.brakingTorqueNm!);
    }
  });
  it('no heat is made at rest, and the heat rate scales with the speed', () => {
    for (const make of [block, band, rope]) {
      expect(valid(make({ drumSpeedRadS: 0 })).heatRateW).toBe(0);
      const slow = valid(make({ drumSpeedRadS: 10 })), fast = valid(make({ drumSpeedRadS: 30 }));
      close(fast.heatRateW!, 3 * slow.heatRateW!);
      close(slow.heatRateW!, slow.brakingTorqueNm! * 10);
      expect(fast.brakingTorqueNm).toBe(slow.brakingTorqueNm);
    }
  });
  it('the tension round the wrap rises from the slack end to the tight end', () => {
    const cases: [F07Input, number, number, number][] = [];
    for (const drumSense of SENSES) {
      const d = valid(band({ drumSense }));
      cases.push([band({ drumSense }), (M.F07_PRESETS.band as { wrapRad: number }).wrapRad, d.slackTensionN!, d.tightTensionN!]);
    }
    cases.push([rope(), 3 * Math.PI, 35, 400], [readings({ ropeTurns: 1.5 }), 3 * Math.PI, 35, 400], [rope({ ropeTurns: 10, ropeMu: 0.05 }), 20 * Math.PI, 400 * Math.exp(-Math.PI), 400]);
    for (const [input, theta, slackEnd, tightEnd] of cases) {
      const run = runOf(input);
      let last = 0;
      for (let i = 0; i <= 100; i += 1) {
        const q = M.query(run, (theta * i) / 100);
        if (q.status !== 'valid') throw Error(`${i}: ${q.diagnostics[0]!.code}`);
        if (i === 0) close(q.data.tensionN, slackEnd, 1e-9);
        if (i === 100) close(q.data.tensionN, tightEnd, 1e-9);
        expect(q.data.tensionN).toBeGreaterThan(last);
        last = q.data.tensionN;
      }
      // The tight end is at it, one rounding step included.
      expect(M.query(run, theta * (1 + Number.EPSILON)).status).toBe('valid');
    }
  });
  it('rope power from torque and speed equals work per turn times turns per second', () => {
    for (const deadWeightN of [1, 400, 100_000]) for (const ropeDiameterM of [0, 0.02, 0.1]) {
      const d = valid(rope({ deadWeightN, ropeDiameterM }));
      close(d.heatRateW!, d.workPerTurnJ! * (d.angularSpeedRadS / (2 * Math.PI)));
      if (ropeDiameterM === 0) expect(d.brakingTorqueThinNm).toBe(d.brakingTorqueNm);
      else expect(d.brakingTorqueThinNm!).toBeLessThan(d.brakingTorqueNm!);
    }
  });
  it('in grip mode the spring reading is the same fraction of every dead weight, and the readings give the coefficient back', () => {
    for (const deadWeightN of [1, 200, 400, 600, 100_000]) for (const [ropeMu, ropeTurns] of [[0.05, 0.25], [0.258479987089234, 1.5], [1, 10]] as const) {
      const d = valid(rope({ deadWeightN, ropeMu, ropeTurns }));
      close(d.springReadingN! / deadWeightN, Math.exp(-ropeMu * 2 * Math.PI * ropeTurns));
      close(valid(readings({ deadWeightN, springReadingN: d.springReadingN, ropeTurns })).inferredMu!, ropeMu, 1e-9);
    }
  });
  it('a wanted torque is the inverse of a given pull', () => {
    for (const drumSense of SENSES) {
      for (const input of [block({ drumSense }), block({ drumSense, faceHeightM: 0.6 }), band({ drumSense })]) {
        const given = valid(input), back = valid(wanting(input, given.brakingTorqueNm!));
        close(back.pullN!, (input as unknown as { pullN: number }).pullN, 1e-9);
        expect(back.brakingTorqueNm).toBe(given.brakingTorqueNm);
        expect(given.pullN).toBeUndefined();
      }
    }
  });
});

describe('input rules', () => {
  const refusedBy = (input: unknown) => {
    const out = M.solveBrake(input as F07Input);
    return out.status === 'valid' ? null : [out.status, out.diagnostics.map((d) => d.code).join(), out.diagnostics[0]!.fields[0]];
  };
  const NOT_VALID = (field: string) => ['invalid-input', 'f07.not-valid', field];
  const RANGE = (field: string) => ['invalid-input', 'f07.out-of-range', field];

  it('has as presets the inputs of the preset fixtures: block, band and the rope brake of the weight activity', () => {
    for (const [preset, f, i] of [[M.F07_PRESETS.block, 'F07-F1', 0], [M.F07_PRESETS.band, 'F07-F6', 0], [M.F07_PRESETS.rope, 'F07-F11', 1]] as const) {
      const want = parametersOf(casesOf(byId(f))[i]!) as unknown as Record<string, unknown>;
      expect(Object.keys(preset).sort(), f).toEqual(Object.keys(want).sort());
      for (const [k, v] of Object.entries(preset))
        if (typeof v === 'number') close(v, want[k] as number);
        else expect(v, `${f} ${k}`).toBe(want[k]);
      expect(M.validate(preset).ok).toBe(true);
    }
  });
  it('has the ranges of SSOT 2.2', () => {
    expect(M.F07_LIMITS).toEqual({
      drumSpeedRadS: { min: 0, max: 500 }, pullN: { min: 0, max: 5000 }, targetTorqueNm: { min: 0, max: 100_000 },
      leverArmM: { min: 0.05, max: 3 }, blockArmM: { min: 0.01, max: 3 }, faceHeightM: { min: -1, max: 1 }, bandArmM: { min: 0.005, max: 3 },
      drumRadiusM: { min: 0.02, max: 1 }, mu: { min: 0, max: 1 }, wrapRad: { min: 0, max: 2 * Math.PI, aboveMin: true, belowMax: true },
      deadWeightN: { min: 1, max: 100_000 }, springReadingN: { min: 0, max: Infinity, aboveMin: true }, ropeTurns: { min: 0.25, max: 10 },
      ropeMu: { min: 0, max: 1, aboveMin: true }, drumDiameterM: { min: 0.05, max: 5 }, ropeDiameterM: { min: 0, max: 0.1 },
    });
  });
  it('accepts each end of each closed range and refuses just outside it', () => {
    const wanted = (patch: Record<string, unknown>) => ({ ...wanting(block(), 10), ...patch });
    const rows: [(patch: Record<string, unknown>) => unknown, string, number, number][] = [
      [block, 'drumSpeedRadS', 0, 500], [block, 'pullN', 0, 5000], [wanted, 'targetTorqueNm', 0, 100_000], [block, 'leverArmM', 0.05, 3],
      [block, 'blockArmM', 0.01, 3], [block, 'faceHeightM', -1, 1], [band, 'bandArmM', 0.005, 3], [block, 'drumRadiusM', 0.02, 1],
      [band, 'mu', 0, 1], [rope, 'deadWeightN', 1, 100_000], [rope, 'ropeTurns', 0.25, 10], [rope, 'drumDiameterM', 0.05, 5],
      [rope, 'ropeDiameterM', 0, 0.1],
    ];
    for (const [make, field, min, max] of rows) {
      for (const at of [min, max]) expect(M.validate(make({ [field]: at })).ok, `${field} ${at}`).toBe(true);
      const step = (max - min) * 1e-6;
      expect(refusedBy(make({ [field]: min - step })), `${field} below`).toEqual(field === 'mu' ? ['invalid-input', 'f07.mu-negative', 'mu'] : RANGE(field));
      expect(refusedBy(make({ [field]: max + step })), `${field} above`).toEqual(RANGE(field));
    }
  });
  it('refuses the open ends', () => {
    for (const wrapRad of [0, -1, 2 * Math.PI, 7]) expect(refusedBy(band({ wrapRad }))).toEqual(RANGE('wrapRad'));
    expect(valid(band({ wrapRad: 2 * Math.PI - 1e-12 })).tensionRatio).toBeGreaterThan(1);
    for (const springReadingN of [0, -1]) expect(refusedBy(readings({ springReadingN }))).toEqual(RANGE('springReadingN'));
    expect(refusedBy(rope({ ropeMu: 0 }))).toEqual(RANGE('ropeMu'));
    expect(refusedBy(rope({ ropeMu: 1.01 }))).toEqual(RANGE('ropeMu'));
    expect(refusedBy(rope({ ropeMu: -0.1 }))).toEqual(['invalid-input', 'f07.mu-negative', 'ropeMu']);
  });
  it('refuses a value that is missing, not finite, unknown, or of another device or mode', () => {
    for (const bad of [Number.NaN, Infinity, -Infinity, '180', null, undefined]) expect(refusedBy(block({ pullN: bad }))).toEqual(NOT_VALID('pullN'));
    for (const make of [block, band, rope, () => readings(), () => wanting(block(), 10)])
      for (const key of Object.keys(make({}))) {
        const without = { ...(make({}) as unknown as Record<string, unknown>) };
        delete without[key];
        expect(refusedBy(without), `without ${key}`).toEqual(NOT_VALID(key));
      }
    expect(refusedBy(block({ extra: 1 }))).toEqual(NOT_VALID('extra'));
    expect(refusedBy(block({ bandArmM: 0.1 }))).toEqual(NOT_VALID('bandArmM'));
    expect(refusedBy(band({ faceHeightM: 0 }))).toEqual(NOT_VALID('faceHeightM'));
    expect(refusedBy(rope({ drumSense: 'ccw' }))).toEqual(NOT_VALID('drumSense'));
    expect(refusedBy(rope({ springReadingN: 35 }))).toEqual(NOT_VALID('springReadingN'));
    expect(refusedBy(readings({ ropeMu: 0.3 }))).toEqual(NOT_VALID('ropeMu'));
    for (const [key, make] of [['device', block], ['drumSense', block], ['effortMode', band], ['ropeMode', rope]] as const)
      expect(refusedBy(make({ [key]: 'other' }))).toEqual(NOT_VALID(key));
    for (const raw of [null, 3, 'block', []]) expect(refusedBy(raw)).toEqual(NOT_VALID('parametersSI'));
  });
  it('reads the turns of a rope as optional with the two readings and as needed with the grip', () => {
    expect(valid(readings()).inferredMu).toBeUndefined();
    expect(valid(readings({ ropeTurns: 1 })).inferredMu).toBeGreaterThan(0);
    expect(refusedBy({ ...rope(), ropeTurns: undefined })).toEqual(NOT_VALID('ropeTurns'));
  });
  it('gives one code, the unusable value before the range before the rule between two values', () => {
    expect(refusedBy(block({ pullN: Number.NaN, mu: 2 }))).toEqual(NOT_VALID('pullN'));
    expect(refusedBy(block({ pullN: 6000, blockArmM: 0.05, faceHeightM: -0.1 }))).toEqual(RANGE('pullN'));
  });
  it('refuses a pivot on or inside the drum and a spring reading that is not below the weight', () => {
    // b = 0.12, c + r = 0.16, r = 0.2: the pivot is on the circle.
    expect(refusedBy(block({ blockArmM: 0.12, faceHeightM: -0.04, drumRadiusM: 0.2 }))).toEqual(['invalid-input', 'f07.pivot-inside-drum', 'blockArmM']);
    expect(refusedBy(block({ blockArmM: 0.13, faceHeightM: -0.04, drumRadiusM: 0.2 }))).toBeNull();
    for (const springReadingN of [400, 1e9]) expect(refusedBy(readings({ springReadingN }))).toEqual(['invalid-input', 'f07.spring-not-less-than-weight', 'springReadingN']);
  });
  it('says the sentences of SSOT 2.6, and the gripping sentence carries no number', () => {
    const say = (input: F07Input) => M.solveBrake(input).diagnostics[0]!.message;
    expect(say(block({ faceHeightM: 0.7 }))).toBe('Friction now presses the block on by itself. No pull is needed, and you would have to lift the lever to let go. A brake like this can jam.');
    expect(say(wanting(block({ mu: 0 }), 10))).toBe('With no friction the block only presses on the drum. There is no braking torque.');
    expect(say(wanting(band({ mu: 0 }), 10))).toBe('With no friction the band only presses on the drum. There is no braking torque.');
    expect(say(block({ mu: -1 }))).toBe('A coefficient of friction cannot be negative.');
    expect(say(band({ wrapRad: 0 }))).toBe('Choose a wrap from just above 0° to just below 360°.');
    expect(say(block({ pullN: Number.NaN }))).toBe('Enter a number for the pull on the lever.');
    expect(say(block({ extra: 1 }))).toBe('This file has a value the lab cannot use: extra.');
    expect(say(readings({ springReadingN: 500 }))).toBe('The spring balance must read less than the dead weight. If it reads more, the drum is turning the other way: swap the two readings.');
    expect(say(block({ blockArmM: 0.05, faceHeightM: -0.1 }))).toBe('The pivot would be inside the drum. Move the pivot or the block.');
  });
  it('gives no force, torque or pull when the block grips by itself, in either effort mode', () => {
    for (const input of [block({ faceHeightM: 0.7 }), wanting(block({ faceHeightM: 0.7 }), 10), block({ faceHeightM: -0.7, drumSense: 'cw', pullN: 0 })]) {
      const out = M.solveBrake(input);
      expect([out.status, out.diagnostics[0]!.code]).toEqual(['unsupported', 'f07.self-locking']);
      expect(Object.keys(out.data!).sort()).toEqual(['angularSpeedRadS', 'frictionRole', 'leverArmOfNormalM', 'selfLockHeightM', 'selfLockMu']);
    }
  });
  it('gives no number that is not finite when the grip or the wrap is very slight', () => {
    for (const input of [wanting(block({ mu: 5e-324 }), 100), wanting(band({ mu: 5e-324 }), 100), wanting(band({ mu: 1e-20 }), 100), wanting(band({ wrapRad: 1e-300 }), 0)]) {
      const out = M.solveBrake(input);
      expect([out.status, out.diagnostics[0]!.code]).toEqual(['unsupported', 'f07.no-friction']);
      canonicalJson(out);
    }
    for (const input of [block({ mu: 5e-324 }), block({ faceHeightM: 5e-324 }), readings({ springReadingN: 5e-324, deadWeightN: 100_000, ropeTurns: 0.25 })])
      canonicalJson(valid(input));
  });
  it('accepts a run as the run adapter records it, with the belt model version and nothing else', async () => {
    const run = await brakeRun.run(block() as F07Input);
    expect(run.input.solverConfig).toEqual({ modelF06: '0.1.0' });
    expect(M.solve(run.input)).toEqual(run.result);
    expect(run.result.status).toBe('valid');
  });
  it('rejects a snapshot of another model, version, convention or solver setting', () => {
    const good = snapshot(block());
    for (const patch of [{ topicId: 'F06' }, { modelId: 'x' }, { modelVersion: '0.2.0' }, { schemaVersion: 2 }, { conventionId: 'x' }, { solverConfig: {} }, { solverConfig: { modelF06: '0.2.0' } }, { solverConfig: { modelF06: '0.1.0', steps: 1 } }, { solverConfig: { steps: 1 } }, { more: 1 }]) {
      const out = M.solve({ ...good, ...patch } as Snapshot<F07Input>);
      expect([out.status, out.diagnostics[0]!.code]).toEqual(['unsupported', 'f07.unsupported-snapshot']);
    }
    expect(M.solve(good).status).toBe('valid');
    expect(M.model.kind).toBe('swept');
  });
});

describe('the query round the wrap', () => {
  const ask = (input: F07Input, psi: number) => {
    const q = M.query(runOf(input), psi);
    return q.status === 'valid' ? null : [q.status, q.diagnostics[0]!.code];
  };
  it('has no wrap on a block or on a rope without turns', () => {
    for (const input of [block(), block({ faceHeightM: 0.7 }), readings()]) expect(ask(input, 0)).toEqual(['unsupported', 'f07.no-wrap']);
  });
  it('refuses an angle off the wrap and an angle that is not a number', () => {
    for (const psi of [-1e-9, 4]) expect(ask(band(), psi)).toEqual(['unsupported', 'f07.angle-outside-wrap']);
    expect(ask(rope(), 3 * Math.PI + 0.01)).toEqual(['unsupported', 'f07.angle-outside-wrap']);
    for (const psi of [Number.NaN, Infinity]) expect(ask(band(), psi)).toEqual(['invalid-input', 'f07.not-valid']);
    expect(ask(band(), -0)).toBeNull();
  });
  it('passes on why a run has no answer', () => {
    expect(ask(band({ wrapRad: 0 }), 0)).toEqual(['invalid-input', 'f07.out-of-range']);
    expect(ask(wanting(band({ mu: 0 }), 10), 0)).toEqual(['unsupported', 'f07.no-friction']);
  });
  it('refuses readings whose coefficient is beyond what the tension ratio accepts, though the run itself is solved', () => {
    // ln(400 / 0.001) / (pi / 2) = 8.21, above the 6 that the belt model's ratio takes.
    const steep = readings({ springReadingN: 0.001, ropeTurns: 0.25 });
    close(valid(steep).inferredMu!, Math.log(400_000) / (Math.PI / 2), 1e-12);
    expect(ask(steep, 0)).toEqual(['unsupported', 'f07.ratio-not-available']);
    expect(ask(readings({ springReadingN: 0.1, ropeTurns: 0.25 }), 0)).toBeNull();
  });
});
