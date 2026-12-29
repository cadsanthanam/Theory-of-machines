// D04 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { d04Query, d04Run } from '../model';
import type { D04Params, D04Run } from '../model';
import { shaftRun } from '../run';
import { metadata } from '../topic';
import { CYCLE_2, EVEN_WAVES, delayed, params } from '../view';

const PRESET = params(2), WAVES = params(3, { kind: 'even' }, EVEN_WAVES, CYCLE_2);

describe('D04 runs', () => {
  it('hands on the model’s answers unchanged', async () => {
    for (const p of [PRESET, WAVES]) {
      const run = await shaftRun.run(p);
      expect(run.result).toEqual(d04Run(p));
      expect(shaftRun.model.query(run, 2.3)).toEqual(d04Query((d04Run(p) as { data: D04Run }).data, 2.3));
    }
  });
  it('identifies a run by the SHA-256 of its canonical snapshot, whatever the key order, and changes it with the case', async () => {
    const a = await shaftRun.run(PRESET), b = await shaftRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as D04Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd04-multi-cylinder-torque', conventionId: 'D-xy-ccw-v1', parametersSI: PRESET });
    const ids = new Set([a.runId]);
    for (const other of [params(3), params(2, delayed(0, 180)), WAVES]) ids.add((await shaftRun.run(other)).runId);
    expect(ids.size).toBe(4);
  });
  it('refuses a value outside the model with no partial result', async () => {
    for (const bad of [{ ...PRESET, cylinders: 0 }, { ...PRESET, cylinders: 13 }, { ...PRESET, cycleSpanRad: 3 * Math.PI }, { ...PRESET, extra: 1 }]) {
      const checked = shaftRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(shaftRun.run(bad as D04Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('lets the run report a request the model does not support', async () => {
    const mixed = { ...PRESET, cycleSpanRad: CYCLE_2 };
    expect((await shaftRun.run(mixed)).result.status).toBe('unsupported');
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = shaftRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, conventionId: 'x' }, { ...input, solverConfig: { method: 'other' } }]) expect(shaftRun.model.solve(other as Snapshot<D04Params>).status).toBe('unsupported');
  });
});

describe('D04: a recorded run is accepted by its own model', () => {
  it('takes back the snapshot it wrote', async () => {
    const run = await shaftRun.run(PRESET);
    expect(run.input.solverConfig).toEqual({ method: 'closed form and exact integration', plotStepDeg: 1, modelD02: '0.1.0', modelD05: '0.1.0' });
    // As a saved file gives it back.
    const saved = JSON.parse(JSON.stringify(run.input)) as typeof run.input;
    expect(shaftRun.model.solve(saved)).toEqual(run.result);
    for (const solverConfig of [{}, { ...saved.solverConfig, method: 'other' }, { ...saved.solverConfig, modelD05: '9.9.9' }]) expect(shaftRun.model.solve({ ...saved, solverConfig }).status).toBe('unsupported');
  });
});
