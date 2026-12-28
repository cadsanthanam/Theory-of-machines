// D08 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, snapshotOf, solve } from '../model';
import type { Params } from '../model';
import { twoPlaneBalanceRun as adapter } from '../run';
import { metadata } from '../topic';

const TRIAL: Params = { ...PRESET, trial: { l: { massKg: 0.57, angleRad: 3.6 }, m: { massKg: 0.49, angleRad: 0.76 } } };
const ABOUT_M: Params = { ...PRESET, referenceM: 0.7 };
const direct = (p: Params) => solve(snapshotOf(p));

describe('D08 runs', () => {
  for (const [name, params] of [['the preset', PRESET], ['with both balance masses placed', TRIAL], ['with the couple taken about plane M', ABOUT_M]] as const)
    it(`${name}: the run and each query are the model's answers`, async () => {
      const run = await adapter.run(params), want = direct(params);
      expect(want.status).toBe('valid');
      expect(run.result).toEqual(want);
      for (const phi of [0, 1, Math.PI, 2 * Math.PI]) expect(adapter.model.query(run, phi)).toEqual(query({ runId: '', input: snapshotOf(params), result: want }, phi));
    });
  it('sweeps one turn and refuses an angle outside it', async () => {
    const run = await adapter.run(PRESET);
    expect(adapter.model.query(run, 7)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'outside-coordinate-range' }] });
    expect(adapter.model.query(run, -0.001)).toMatchObject({ status: 'invalid-input' });
    expect(adapter.model.query(run, Number.NaN)).toMatchObject({ status: 'invalid-input' });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and records the one-plane model', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd08-two-plane-balance', modelVersion: metadata.modelApiVersion, conventionId: 'rotor-ccw-v1', parametersSI: PRESET, solverConfig: { method: 'closed form', zeroRule: 1e-12, modelD07: '0.1.0' } });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: Params[] = [
      { ...PRESET, masses: PRESET.masses.slice(0, 2) }, { ...PRESET, masses: [...PRESET.masses].reverse() }, { ...PRESET, planes: { lM: 0.1, mM: 0.6 } },
      { ...PRESET, correctionRadii: { lM: 0.1, mM: 0.125 } }, { ...PRESET, bearings: { aM: 0, bM: 0.9 } }, { ...PRESET, speedRadPerS: 50 }, ABOUT_M, TRIAL,
    ];
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const p of changed) ids.add((await adapter.run(p)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { speedRadPerS: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, masses: [] }, { ...PRESET, speedRadPerS: -1 }, { ...PRESET, speedRadPerS: Infinity }, { ...PRESET, speedRadPerS: '1' },
      { ...PRESET, planes: { lM: 0.1 } }, { ...PRESET, extra: 1 }, missing]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('runs planes or bearings at one place, with the quantities that do not exist withheld by the model', async () => {
    const planes = await adapter.run({ ...PRESET, planes: { lM: 0.4, mM: 0.4 } });
    expect(planes.result).toMatchObject({ status: 'valid', diagnostics: [{ code: 'd08.planes-coincide' }] });
    expect(typeof planes.result.data!.correctionMassL).not.toBe('number');
    const bearings = await adapter.run({ ...PRESET, bearings: { aM: 0.2, bM: 0.2 } });
    expect(bearings.result).toMatchObject({ status: 'valid', diagnostics: [{ code: 'd08.bearings-coincide' }] });
    expect(typeof bearings.result.data!.bearingForceA).not.toBe('number');
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D07' }, { ...input, conventionId: 'other' }, { ...input, solverConfig: {} }])
      expect(adapter.model.solve(other as Snapshot<Params>).status).toBe('unsupported');
    expect(adapter.model.solve(input).status).toBe('valid');
  });
});
