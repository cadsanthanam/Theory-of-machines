// G04 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { checkPair } from '../model';
import type { PairCheckInput } from '../model';
import { interferenceRun } from '../run';
import type { InterferenceRunInput } from '../run';
import { metadata } from '../topic';

const toRun = (i: PairCheckInput): InterferenceRunInput => ({ moduleM: i.module_m, teeth1: i.z1, teeth2: i.z2, pressureAngleRad: i.pressureAngle_rad, addendumCoefficient1: i.addendumCoefficient1, addendumCoefficient2: i.addendumCoefficient2 });
const pairs = ref.cases.filter((c) => 'z1' in c.inputs && c.expected.status === 'valid').map((c) => ({ id: c.id, input: c.inputs as unknown as PairCheckInput, expected: c.expected }));
const INPUT = toRun(pairs.find((c) => c.id === 'G04-L5')!.input);
const CHANGED: InterferenceRunInput = { moduleM: 0.0041, teeth1: 19, teeth2: 44, pressureAngleRad: 0.35, addendumCoefficient1: 0.8, addendumCoefficient2: 0.9 };

describe('G04 runs', () => {
  it('covers the 8 pair fixtures that have a result', () => { expect(pairs).toHaveLength(8); });
  for (const { id, input, expected } of pairs) it(id, async () => { const { result } = await interferenceRun.run(toRun(input)); expect(result).toEqual(checkPair(input)); expect(result.status).toBe(expected.status); expect(result.data).toMatchObject({ classification: expected.classification }); });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and names every model it uses', async () => {
    const a = await interferenceRun.run(INPUT), b = await interferenceRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex')); expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G04', modelId: 'interference', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT, solverConfig: { modelG01: '0.1.0', modelG02: '0.1.0', modelG03: '0.1.0' } });
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await interferenceRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await interferenceRun.run({ ...INPUT, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('refuses a bad, missing or extra input with no partial result', async () => {
    const { teeth1: _, ...missing } = INPUT; void _;
    for (const bad of [{ ...INPUT, teeth1: 20.5 }, { ...INPUT, addendumCoefficient1: 0 }, { ...INPUT, pressureAngleRad: 1 }, missing, { ...INPUT, extra: 1 }]) { const checked = interferenceRun.model.validate(bad); expect(checked.ok).toBe(false); expect(checked).not.toHaveProperty('value'); }
    await expect(interferenceRun.run({ ...INPUT, moduleM: 0 })).rejects.toMatchObject({ status: 'invalid-input' });
  });
});
