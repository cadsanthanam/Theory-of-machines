// G01 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { solvePair } from '../model';
import type { PairInput } from '../model';
import { gearPairRun } from '../run';
import type { GearPairRunInput } from '../run';
import { metadata } from '../topic';

const toRun = (i: PairInput): GearPairRunInput => ({ moduleM: i.module_m, teeth1: i.z1, teeth2: i.z2, meshSign: i.mesh === 'external' ? -1 : 1, pressureAngleRad: i.pressureAngle_rad, omega1RadS: i.omega1_rad_s, addendumCoefficient: i.addendumCoefficient ?? 1, dedendumCoefficient: i.dedendumCoefficient ?? 1.25 });
const pairs = ref.cases.filter((c) => 'z1' in c.inputs).map((c) => ({ id: c.id, status: c.expected.status, input: c.inputs as unknown as PairInput }));
const INPUT = toRun(pairs.find((c) => c.id === 'G01-F1')!.input);
const CHANGED: GearPairRunInput = { moduleM: 0.005, teeth1: 19, teeth2: 46, meshSign: 1, pressureAngleRad: 0.3, omega1RadS: -1, addendumCoefficient: 0.8, dedendumCoefficient: 1.2 };

describe('G01 runs', () => {
  it('covers the 14 pair fixtures', () => { expect(pairs).toHaveLength(14); });
  for (const { id, status, input } of pairs) it(`${id}: ${status}`, async () => {
    if (status === 'invalid-input') { expect(gearPairRun.model.validate(toRun(input)).ok).toBe(false); await expect(gearPairRun.run(toRun(input))).rejects.toMatchObject({ status: 'invalid-input' }); return; }
    const run = await gearPairRun.run(toRun(input));
    expect(run.result.status).toBe(status);
    expect(run.result).toEqual(solvePair(input));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await gearPairRun.run(INPUT), b = await gearPairRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G01', modelId: 'gear-pair', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await gearPairRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await gearPairRun.run({ ...INPUT, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('refuses a mesh sign other than -1 and +1, a missing input and a value that is not a finite number, with no partial result', () => {
    const { teeth1: _, ...missing } = INPUT; void _;
    for (const bad of [{ ...INPUT, meshSign: 0 }, { ...INPUT, teeth1: 20.5 }, { ...INPUT, omega1RadS: Infinity }, { ...INPUT, moduleM: '4' }, missing, { ...INPUT, extra: 1 }]) {
      const checked = gearPairRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = gearPairRun.snapshot(INPUT);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'G02' }, { ...input, solverConfig: { method: 'other' } }]) expect(gearPairRun.model.solve(other as Snapshot<GearPairRunInput>).status).toBe('unsupported');
  });
});
