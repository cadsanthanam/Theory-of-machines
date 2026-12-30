// D05 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { d05Query, d05Run } from '../model';
import type { D05Params, D05Run } from '../model';
import { cycleRun } from '../run';
import { metadata } from '../topic';
import { CRANK_SHAPE, PRESET_WORKS, params } from '../view';

const PRESET = params(), CRANK = params(PRESET_WORKS, 1500, CRANK_SHAPE);

describe('D05 runs', () => {
  it('hands on the model’s answers unchanged', async () => {
    for (const p of [PRESET, CRANK]) {
      const run = await cycleRun.run(p);
      expect(run.result).toEqual(d05Run(p));
      expect(cycleRun.model.query(run, 2.3)).toEqual(d05Query((d05Run(p) as { data: D05Run }).data, 2.3));
      expect(cycleRun.model.query(run, 4 * Math.PI + 0.1).status).toBe('invalid-input');
    }
  });
  it('identifies a run by the SHA-256 of its canonical snapshot, whatever the key order, and changes it with the case', async () => {
    const a = await cycleRun.run(PRESET), b = await cycleRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as D05Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd05-four-stroke-torque', conventionId: 'D-xy-ccw-v1', parametersSI: PRESET });
    const ids = new Set([a.runId]);
    for (const other of [params([-30, -220, 1250, -50]), params(PRESET_WORKS, 3000), CRANK]) ids.add((await cycleRun.run(other)).runId);
    expect(ids.size).toBe(4);
  });
  it('refuses a value outside the model with no partial result', async () => {
    for (const bad of [{ ...PRESET, crankSpeedRadS: 0 }, { ...PRESET, strokeWorksJ: [1, 2, 3] }, { ...PRESET, cycleSpanRad: 2 * Math.PI }, { ...PRESET, extra: 1 }]) {
      const checked = cycleRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(cycleRun.run(bad as D05Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = cycleRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, conventionId: 'x' }, { ...input, solverConfig: { method: 'other' } }]) expect(cycleRun.model.solve(other as Snapshot<D05Params>).status).toBe('unsupported');
  });
});

describe('D05: a recorded run is accepted by its own model', () => {
  it('takes back the snapshot it wrote', async () => {
    const run = await cycleRun.run(PRESET);
    expect(run.input.solverConfig).toEqual({ method: 'closed form and exact integration', stateZeroRelTol: 1e-9, plotStepDeg: 1, modelD01: '0.1.0', modelD02: '0.1.0', modelD03: '0.1.0' });
    // As a saved file gives it back.
    const saved = JSON.parse(JSON.stringify(run.input)) as typeof run.input;
    expect(cycleRun.model.solve(saved)).toEqual(run.result);
    for (const solverConfig of [{}, { ...saved.solverConfig, method: 'other' }, { ...saved.solverConfig, modelD02: '9.9.9' }]) expect(cycleRun.model.solve({ ...saved, solverConfig }).status).toBe('unsupported');
  });
});
