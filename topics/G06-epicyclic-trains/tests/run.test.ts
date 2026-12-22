// G06 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { solveEpicyclic, solveTorques } from '../model';
import type { EpicyclicInput, TorqueInput } from '../model';
import { epicyclicRun, runInputOf } from '../run';
import type { EpicyclicRunInput } from '../run';
import { metadata } from '../topic';

const trains = ref.cases.filter((c) => 'constraints' in c.inputs).map((c) => ({ id: c.id, status: c.expected.status, input: c.inputs as unknown as EpicyclicInput | TorqueInput }));
const of = (id: string) => trains.find((c) => c.id === id)!.input, INPUT = runInputOf(of('G06-X1'));
const direct = (i: EpicyclicInput | TorqueInput) => ('torque' in i ? solveTorques(i) : solveEpicyclic(i));

describe('G06 runs', () => {
  it('covers the 26 train fixtures', () => { expect(trains).toHaveLength(26); });
  for (const { id, status, input } of trains) it(`${id}: ${status}`, async () => {
    const raw = runInputOf(input);
    if (status === 'invalid-input') { expect(epicyclicRun.model.validate(raw).ok).toBe(false); await expect(epicyclicRun.run(raw)).rejects.toMatchObject({ status: 'invalid-input' }); return; }
    const run = await epicyclicRun.run(raw);
    expect(run.result.status).toBe(status);
    expect(run.result).toEqual(direct(input));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and records the versions of G01 and G05', async () => {
    const a = await epicyclicRun.run(INPUT), b = await epicyclicRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as EpicyclicRunInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G06', modelId: 'epicyclic', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT, solverConfig: { modelG01: '0.1.0', modelG05: '0.1.0' } });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('different cases have different identities', async () => { const ids = new Set<string>(), usable = trains.filter((t) => t.status !== 'invalid-input'); for (const t of usable) ids.add((await epicyclicRun.run(runInputOf(t.input))).runId); expect(ids.size).toBe(usable.length); });
  it('refuses unknown codes, a gap in the conditions, numbers in unused fields, a missing input and values that are not finite', () => {
    const { teeth1: _, ...missing } = INPUT; void _; const two = runInputOf(of('G06-F8')), simple = runInputOf(of('G06-F1'));
    for (const bad of [{ ...INPUT, layout: 3 }, { ...INPUT, conditionKind1: 3 }, { ...INPUT, conditionKind1: 0, conditionMember1: 0 }, { ...INPUT, conditionMember1: 9 }, { ...INPUT, conditionWith1: 1 }, { ...INPUT, conditionOmegaRadS3: 2 }, { ...INPUT, teeth4: 20 }, { ...INPUT, torqueMember: 7 }, { ...two, planetCount: 3 }, { ...two, torqueMember: 1 }, { ...simple, torqueNm: 5 }, { ...simple, planetCount: 1.5 }, { ...INPUT, moduleM: Infinity }, missing, { ...INPUT, extra: 1 }]) {
      const checked = epicyclicRun.model.validate(bad); expect(checked.ok, JSON.stringify(bad)).toBe(false); expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = epicyclicRun.snapshot(INPUT);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'G01' }, { ...input, solverConfig: { method: 'other' } }]) expect(epicyclicRun.model.solve(other as Snapshot<EpicyclicRunInput>).status).toBe('unsupported');
  });
});
