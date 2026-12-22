// G05 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { solveTrain } from '../model';
import type { TrainInput } from '../model';
import { gearTrainRun, runInputOf } from '../run';
import type { TrainRunInput } from '../run';
import { metadata } from '../topic';

const trains = ref.cases.filter((c) => Array.isArray(c.inputs.stages)).map((c) => ({ id: c.id, status: c.expected.status, input: c.inputs as unknown as TrainInput }));
const INPUT = runInputOf(trains.find((c) => c.id === 'G05-F2')!.input); // three stages, two idlers

describe('G05 runs', () => {
  it('covers the 17 train fixtures', () => { expect(trains).toHaveLength(17); });
  for (const { id, status, input } of trains) it(`${id}: ${status}`, async () => {
    const raw = runInputOf(input);
    if (status === 'invalid-input') { expect(gearTrainRun.model.validate(raw).ok).toBe(false); await expect(gearTrainRun.run(raw)).rejects.toMatchObject({ status: 'invalid-input' }); return; }
    const run = await gearTrainRun.run(raw);
    expect(run.result.status).toBe(status);
    expect(run.result).toEqual(solveTrain(input));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and records the G01 model version', async () => {
    const a = await gearTrainRun.run(INPUT), b = await gearTrainRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as TrainRunInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G05', modelId: 'gear-train', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT, solverConfig: { modelG01: '0.1.0' } });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input of a train', async () => {
    const base = trains.find((c) => c.id === 'G05-F4')!.input, [one, two] = base.stages as [TrainInput['stages'][number], TrainInput['stages'][number]], ids = new Set<string>();
    const others: TrainInput[] = [base, { ...base, reverted: false }, { ...base, omegaIn_rad_s: 1 }, { ...base, reverted: false, stages: [one] }, ...[{ zDriver: 31 }, { zDriven: 76 }, { mesh: 'internal' as const }, { module_m: 0.003 }].flatMap((p) => [{ ...base, reverted: false, stages: [{ ...one, ...p }, two] }, { ...base, reverted: false, stages: [one, { ...two, ...p }] }])];
    for (const t of others) ids.add((await gearTrainRun.run(runInputOf(t))).runId);
    const pair = { ...one, zDriven: 21 }, same = { ...base, reverted: false }; // two gears of 21 teeth on one shaft, or one idler of 21
    for (const driverIsPreviousDriven of [false, true]) ids.add((await gearTrainRun.run(runInputOf({ ...same, stages: [pair, { ...two, driverIsPreviousDriven }] }))).runId);
    expect(ids.size).toBe(others.length + 2);
  });
  it('refuses more than three stages, numbers in an unused stage, a flag that is not 1 or 0, a missing input and a value that is not a finite number', () => {
    const { teethDriver1: _, ...missing } = INPUT; void _;
    const two = runInputOf(trains.find((c) => c.id === 'G05-F3')!.input);
    for (const bad of [{ ...INPUT, stageCount: 4 }, { ...INPUT, stageCount: 1.5 }, { ...INPUT, stageCount: -1 }, { ...two, moduleM3: 0.004 }, { ...two, idler3: 1 }, { ...INPUT, reverted: 2 }, { ...INPUT, idler2: 0.5 }, { ...INPUT, meshSign1: 0 }, { ...INPUT, omegaInRadS: Infinity }, missing, { ...INPUT, extra: 1 }]) {
      const checked = gearTrainRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = gearTrainRun.snapshot(INPUT);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'G01' }, { ...input, solverConfig: { method: 'other' } }]) expect(gearTrainRun.model.solve(other as Snapshot<TrainRunInput>).status).toBe('unsupported');
  });
});
