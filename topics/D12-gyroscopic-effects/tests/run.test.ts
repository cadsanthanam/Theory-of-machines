// D12 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { queryWheel, solveVehicle, solveWheel } from '../model';
import type { VehicleInput } from '../model';
import { vehicleRun, wheelRun } from '../run';
import { metadata } from '../topic';
import { ship, wheel } from '../view';

const SHIP = ship('port'), WHEEL = wheel(3000);

describe('D12 runs', () => {
  it('hands on the model’s answers unchanged', async () => {
    expect((await vehicleRun.run(SHIP)).result).toEqual(solveVehicle(SHIP));
    const run = await wheelRun.run(WHEEL);
    expect(run.result).toEqual(solveWheel(WHEEL));
    expect(wheelRun.model.query(run, 1.3)).toEqual(queryWheel(WHEEL, 1.3));
    expect(wheelRun.model.query(run, 61).status).toBe('invalid-input');
  });
  it('identifies a run by the SHA-256 of its canonical snapshot, whatever the key order, and changes it with the case', async () => {
    const a = await vehicleRun.run(SHIP), b = await vehicleRun.run(Object.fromEntries(Object.entries(SHIP).reverse()) as unknown as VehicleInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd12-gyro-vehicle', conventionId: 'D12-vehicle-xyz-v1', parametersSI: SHIP });
    const ids = new Set([a.runId]);
    for (const other of [ship('starboard'), ship('straight'), ship('port', -1), ship('bow-rising')]) ids.add((await vehicleRun.run(other)).runId);
    expect(ids.size).toBe(5);
  });
  it('refuses a value outside the model with no partial result', async () => {
    for (const bad of [{ ...SHIP, rotorMassKg: -1 }, { ...SHIP, precessionAxis: 'north' }, { ...SHIP, spinSense: 0 }, { ...SHIP, extra: 1 }]) {
      const checked = vehicleRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(vehicleRun.run(bad as VehicleInput)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = vehicleRun.snapshot(SHIP);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, conventionId: 'x' }, { ...input, solverConfig: { method: 'other' } }]) expect(vehicleRun.model.solve(other as Snapshot<VehicleInput>).status).toBe('unsupported');
  });
});

describe('D12: a recorded run is accepted by its own model', () => {
  it('both adapters take back the snapshot they wrote', async () => {
    for (const [adapter, preset] of [[vehicleRun, SHIP], [wheelRun, WHEEL]] as const) {
      const run = await adapter.run(preset as never);
      expect(run.input.solverConfig).toEqual({ method: 'closed form' });
      // As a saved file gives it back.
      const saved = JSON.parse(JSON.stringify(run.input)) as never;
      expect(adapter.model.solve(saved)).toEqual(run.result);
      for (const solverConfig of [{}, { method: 'other' }, { method: 'closed form', other: 1 }]) expect(adapter.model.solve({ ...(saved as object), solverConfig } as never).status).toBe('unsupported');
    }
  });
});
