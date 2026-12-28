// D09 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, snapshotOf, solve } from '../model';
import type { Params } from '../model';
import { reciprocatingBalanceRun as adapter } from '../run';
import { metadata } from '../topic';

const WEIGHTED: Params = { ...PRESET, counterweight: { share: 0.5, radiusM: 0.06 } };
const FOUR: Params = { ...PRESET, cylinders: [0, Math.PI, Math.PI, 0].map((crankAngleRad, i) => ({ crankAngleRad, axialM: (i - 1.5) * 0.1 })) };
const direct = (p: Params) => solve(snapshotOf(p));

describe('D09 runs', () => {
  for (const [name, params] of [['the preset', PRESET], ['with a counterweight', WEIGHTED], ['four cylinders', FOUR]] as const)
    it(`${name}: the run and each query are the model's answers`, async () => {
      const run = await adapter.run(params), want = direct(params);
      expect(want.status).toBe('valid');
      expect(run.result).toEqual(want);
      for (const theta of [0, 1, Math.PI, 2 * Math.PI]) expect(adapter.model.query(run, theta)).toEqual(query({ runId: '', input: snapshotOf(params), result: want }, theta));
    });
  it('sweeps one turn and refuses an angle outside it', async () => {
    const run = await adapter.run(PRESET);
    for (const theta of [7, -0.001, Number.NaN]) expect(adapter.model.query(run, theta)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'outside-coordinate-range' }] });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and records the models it takes from', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd09-reciprocating-balance', modelVersion: metadata.modelApiVersion, conventionId: 'D-xy-ccw-v1', parametersSI: PRESET });
    expect(a.input.solverConfig).toMatchObject({ zeroRule: 1e-12, modelD01: '0.1.0', modelK06: '0.1.0', modelD07: '0.1.0', modelD08: '0.1.0' });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: Params[] = [
      { ...PRESET, crankRadiusM: 0.05 }, { ...PRESET, rodLengthM: 0.15 }, { ...PRESET, reciprocatingMassKg: 1 }, { ...PRESET, crankSpeedRadS: 50 },
      { ...PRESET, counterweight: { share: 0 } }, { ...PRESET, counterweight: { share: 0.5 } }, WEIGHTED, FOUR, { ...FOUR, cylinders: [...FOUR.cylinders].map((c) => ({ ...c, axialM: c.axialM! * 2 })) },
    ];
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const p of changed) ids.add((await adapter.run(p)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { crankSpeedRadS: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, cylinders: [] }, { ...PRESET, crankSpeedRadS: -1 }, { ...PRESET, crankSpeedRadS: Infinity }, { ...PRESET, crankSpeedRadS: '1' },
      { ...PRESET, rodLengthM: 0.04 }, { ...PRESET, extra: 1 }, missing]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D08' }, { ...input, conventionId: 'other' }, { ...input, solverConfig: {} }])
      expect(adapter.model.solve(other as Snapshot<Params>).status).toBe('unsupported');
    expect(adapter.model.solve(input).status).toBe('valid');
  });
  for (const [name, params] of [['the preset', PRESET], ['with a counterweight', WEIGHTED], ['four cylinders', FOUR]] as const)
    it(`${name}: the recorded run is accepted by its own model, also after being read back from a file`, async () => {
      const run = await adapter.run(params);
      const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<Params>;
      expect(solve(read)).toEqual(run.result);
      expect(adapter.model.solve(read)).toEqual(run.result);
      // The settings the calculation uses and the four models whose equations it uses (SSOT 2.2).
      expect(Object.keys(read.solverConfig).sort()).toEqual(['harmonicPointsMax', 'harmonicPointsMin', 'method', 'modelD01', 'modelD07', 'modelD08', 'modelK06', 'zeroRule']);
      expect(read.solverConfig).toMatchObject({ zeroRule: 1e-12, harmonicPointsMin: 360, harmonicPointsMax: 131072 });
      expect(read.solverConfig).toMatchObject(Object.fromEntries(metadata.modelDependencies.map((u) => ['model' + u.topicId, u.apiVersion])));
      expect(snapshotOf(params).solverConfig).toEqual(read.solverConfig);
    });
  it('the model refuses any other record of how a run was solved', () => {
    const snapshot = snapshotOf(PRESET), config = snapshot.solverConfig;
    const without = (name: string) => Object.fromEntries(Object.entries(config).filter(([key]) => key !== name));
    for (const solverConfig of [{}, without('modelD08'), without('zeroRule'), { ...config, modelD07: '9.9.9' }, { ...config, zeroRule: 1e-9 }, { ...config, method: 'other' }, { ...config, modelM04: '0.1.0' }])
      expect(solve({ ...snapshot, solverConfig }), JSON.stringify(solverConfig)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'd09.unsupported-snapshot' }] });
  });
});
