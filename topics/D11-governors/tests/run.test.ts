// D11 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { solveGovernor, solveSleeveResponse } from '../model';
import { hartnellRun, porterRun, sleeveRun } from '../run';
import { metadata } from '../topic';
import { HARTNELL, PORTER, START_RADIUS_M, radPerS } from '../view';

const SLEEVE = { ...PORTER, sleeveFrictionN: 20, currentRadiusM: START_RADIUS_M, speedRadPerS: radPerS(228) };

describe('D11 runs', () => {
  it('hands on the model’s answers unchanged', async () => {
    expect((await porterRun.run(PORTER)).result).toEqual(solveGovernor(PORTER));
    expect((await hartnellRun.run(HARTNELL)).result).toEqual(solveGovernor(HARTNELL));
    expect((await sleeveRun.run(SLEEVE)).result).toEqual(solveSleeveResponse(SLEEVE));
  });
  it('identifies a run by the SHA-256 of its canonical snapshot, whatever the key order, and changes it with every number', async () => {
    const a = await porterRun.run(PORTER), b = await porterRun.run(Object.fromEntries(Object.entries(PORTER).reverse()) as unknown as typeof PORTER);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd11-governor', modelVersion: metadata.modelApiVersion, conventionId: 'D11-governor-rz-v1', parametersSI: PORTER });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
    const ids = new Set([a.runId]);
    for (const [key, value] of Object.entries(PORTER)) if (typeof value === 'number') ids.add((await porterRun.run({ ...PORTER, [key]: value + 0.001 })).runId);
    expect(ids.size).toBe(Object.values(PORTER).filter((v) => typeof v === 'number').length + 1);
  });
  it('refuses another kind of governor, a missing or unknown input and a value outside the model, with no partial result', async () => {
    const { ballMassKg: _, ...missing } = PORTER; void _;
    for (const bad of [HARTNELL, missing, { ...PORTER, extra: 1 }, { ...PORTER, ballMassKg: -1 }, { ...PORTER, ballMassKg: Number.NaN }, { ...PORTER, radiusHighM: 0.1 }]) {
      const checked = porterRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(porterRun.run(bad as typeof PORTER)).rejects.toMatchObject({ status: 'invalid-input' });
    }
    expect(sleeveRun.model.validate({ ...SLEEVE, currentRadiusM: 0.3 }).ok).toBe(false);
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = porterRun.snapshot(PORTER);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D12' }, { ...input, solverConfig: { method: 'other' } }]) expect(porterRun.model.solve(other as Snapshot<typeof PORTER>).status).toBe('unsupported');
  });
});

describe('D11: a recorded run is accepted by its own model', () => {
  it('each of the three adapters takes back the snapshot it wrote', async () => {
    for (const [adapter, preset] of [[porterRun, PORTER], [hartnellRun, HARTNELL], [sleeveRun, SLEEVE]] as const) {
      const run = await adapter.run(preset as never);
      expect(run.input.solverConfig).toEqual({ method: 'closed form' });
      // As a saved file gives it back.
      const saved = JSON.parse(JSON.stringify(run.input)) as never;
      expect(adapter.model.solve(saved)).toEqual(run.result);
      for (const solverConfig of [{}, { method: 'other' }, { method: 'closed form', other: 1 }]) expect(adapter.model.solve({ ...(saved as object), solverConfig } as never).status).toBe('unsupported');
    }
  });
});
