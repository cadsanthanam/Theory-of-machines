// D02 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { d02Query, d02Run } from '../model';
import type { D02Params } from '../model';
import { turningMomentRun as adapter } from '../run';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: unknown };
const inputs = (id: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D02-' + id)!.inputs as D02Params;
const PRESET = inputs('F1'), LEDGER = inputs('F4');

describe('D02 runs', () => {
  for (const id of ['F1', 'F2', 'F3', 'F5', 'F7', 'F25', 'F26'])
    it(`${id}: the run and each query are the model's answers`, async () => {
      const params = inputs(id), run = await adapter.run(params), direct = d02Run(params);
      expect(run.result.status).toBe(direct.status);
      expect(run.result.diagnostics).toEqual(direct.diagnostics);
      const data = run.result.data!;
      expect(data.results).toEqual(direct.data);
      if (direct.data!.kind !== 'curve') throw new Error('expected a curve');
      expect(data.periodic).toBe(true);
      expect(data.intervals).toEqual([{ minSI: 0, maxSI: direct.data!.cycleSpanRad, includeMin: true, includeMax: true }]);
      for (const theta of [0, 1, 3.5, direct.data!.cycleSpanRad!]) expect(adapter.model.query(run, theta)).toEqual(d02Query(direct.data as never, theta));
    });
  it('a ledger of areas is recorded, with no range and no angle to read', async () => {
    const run = await adapter.run(LEDGER);
    expect(run.result.status).toBe('valid');
    expect(run.result.data!.results).toEqual(d02Run(LEDGER).data);
    expect(run.result.data!.intervals).toEqual([]);
    expect(adapter.model.query(run, 1)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'D02.no-curve' }] });
  });
  it('a ledger that does not close gives no result', async () => {
    const run = await adapter.run(inputs('F4x'));
    expect(run.result).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'D02.areas-do-not-close' }] });
    expect(run.result.data).toBeUndefined();
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as D02Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd02-turning-moment-energy', modelVersion: metadata.modelApiVersion, conventionId: 'D-xy-ccw-v1', parametersSI: PRESET });
    expect(a.input.solverConfig).toMatchObject({ crossingCellsPerTurn: 3600, rootTolRad: 1e-9, balanceRelTol: 1e-9, plotStepDeg: 1, modelD01: '0.1.0' });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with the curve and with the load', async () => {
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const other of [inputs('F1b-1'), inputs('F3'), inputs('F7')]) ids.add((await adapter.run(other)).runId);
    expect(ids.size).toBe(4);
  });
  it('refuses bad inputs with no partial result', async () => {
    for (const bad of [{}, { ...PRESET, extra: 1 }, { curve: { kind: 'spline' } }, inputs('F10x-2'), inputs('F10x-6'), { ...PRESET, load: { kind: 'constant', torqueNm: Infinity } }]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as D02Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D01' }, { ...input, solverConfig: { ...input.solverConfig, plotStepDeg: 2 } }]) expect(adapter.model.solve(other as Snapshot<D02Params>).status).toBe('unsupported');
  });
  it('a recorded run, saved and read back, is accepted by its own model; other solver settings are refused', async () => {
    for (const params of [PRESET, LEDGER, inputs('F3')]) {
      const run = await adapter.run(params);
      const saved = JSON.parse(JSON.stringify(run.input)) as Snapshot<D02Params>;
      expect(adapter.model.solve(saved)).toEqual(run.result);
    }
    const input = adapter.snapshot(PRESET);
    for (const solverConfig of [{}, { ...input.solverConfig, extra: 1 }, { ...input.solverConfig, modelD01: '9.9.9' }])
      expect(adapter.model.solve({ ...input, solverConfig } as Snapshot<D02Params>).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
