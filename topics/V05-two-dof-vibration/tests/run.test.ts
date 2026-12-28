// V05 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, evaluateDesign, evaluateForced, freeMotionAt, makeSnapshot, modesOf, solve } from '../model';
import type { DesignParameters, TranslationalParameters } from '../model';
import { designRun, forcedRun, freeRun } from '../run';
import { metadata } from '../topic';
import { MACHINE, pulled } from '../view';

const DESIGN: DesignParameters = { machineMassKg: 150, machineStiffnessNPerM: 540000, forceAmplitudeN: 180, forcingRadPerS: 60, absorberSwingM: 0.004 };

describe('V05 runs', () => {
  it('hands on the model’s answers unchanged', async () => {
    const free = await freeRun.run(PRESET);
    expect(free.result).toEqual(solve(makeSnapshot(PRESET)));
    expect(freeRun.model.query(free, 0.2)).toEqual({ status: 'valid', diagnostics: [], data: freeMotionAt(modesOf(2, 2, 800, 500, 800), 0.01, 0, 0.2) });
    expect((await forcedRun.run(MACHINE)).result).toEqual(evaluateForced(MACHINE));
    expect((await designRun.run(DESIGN)).result).toEqual(evaluateDesign(DESIGN));
  });
  it('identifies a run by the SHA-256 of its canonical snapshot, whatever the key order, and changes it with the case', async () => {
    const a = await freeRun.run(PRESET), b = await freeRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as TranslationalParameters);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'v05-two-mass-free', conventionId: 'V-x2-eq-v1', parametersSI: PRESET });
    const ids = new Set([a.runId, (await freeRun.run(pulled(3))).runId, (await freeRun.run(pulled(10, true))).runId, (await forcedRun.run(MACHINE)).runId, (await designRun.run(DESIGN)).runId]);
    expect(ids.size).toBe(5);
  });
  it('refuses what the model calls invalid, with no partial result', async () => {
    const torsional = { variant: 'torsional', inertia1KgM2: 1, inertia2KgM2: 2, shaftStiffnessNmPerRad: 100, theta10Rad: 0.01, theta20Rad: 0 };
    for (const bad of [{ ...PRESET, mass1Kg: 0 }, { ...PRESET, x10M: 2 }, { ...PRESET, extra: 1 }, torsional]) {
      const checked = freeRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(freeRun.run(bad as TranslationalParameters)).rejects.toMatchObject({ status: 'invalid-input' });
    }
    await expect(forcedRun.run({ ...MACHINE, springMiddleNPerM: 0 })).rejects.toMatchObject({ status: 'invalid-input' });
    await expect(designRun.run({ ...DESIGN, absorberMassKg: 1 })).rejects.toMatchObject({ status: 'invalid-input' });
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = freeRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, conventionId: 'x' }, { ...input, solverConfig: { method: 'other' } }]) expect(freeRun.model.solve(other as Snapshot<TranslationalParameters>).status).toBe('unsupported');
  });
});

describe('V05: a recorded run is accepted by its own model (R35)', () => {
  it('solves the snapshot of a free motion that the adapter records', async () => {
    const run = await freeRun.run(PRESET), again = solve(run.input as unknown as Parameters<typeof solve>[0]);
    expect(again.status).toBe('valid');
    expect(again.data).toEqual(run.result.data);
  });
  it('takes the recorded settings of a forced run and of a design', async () => {
    const forced = await forcedRun.run(MACHINE), design = await designRun.run(DESIGN);
    for (const run of [forced, design]) expect(run.input.solverConfig).toEqual({ modelV01: '0.1.0', modelV03: '0.1.0' });
    expect(evaluateForced(forced.input.parametersSI, forced.input.solverConfig).status).toBe('valid');
    expect(evaluateDesign(design.input.parametersSI, design.input.solverConfig).status).toBe('valid');
  });
});
