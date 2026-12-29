// C03 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { query, solve } from '../model';
import type { CamInput } from '../model';
import { camRun } from '../run';
import { metadata } from '../topic';
import { inputOf, START } from '../view';

const deg = (x: number) => (x * Math.PI) / 180;
const preset = inputOf(START);
const CASES: readonly [string, CamInput][] = [
  ['preset roller', preset],
  ['offset roller', inputOf({ ...START, offsetMm: 8 })],
  ['knife edge at uniform velocity', inputOf({ ...START, tip: 'knife-edge', riseLaw: 'uniform-velocity' })],
  ['flat face that turns back', inputOf({ ...START, tip: 'flat-face', baseMm: 15 })],
];

describe('C03 runs', () => {
  it.each(CASES)('%s: the result and a position are the model’s own', async (_name, input) => {
    const run = await camRun.run(input);
    expect(run.result).toEqual(solve(input));
    for (const theta of [0, 1.2, deg(120), Math.PI, 2 * Math.PI]) expect(camRun.model.query(run, theta)).toEqual(query(input, theta));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await camRun.run(preset), b = await camRun.run(Object.fromEntries(Object.entries(preset).reverse()) as unknown as CamInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'C03', modelId: 'c03-translating-cam', modelVersion: metadata.modelApiVersion, conventionId: 'C-xy-ccw-v1', parametersSI: preset });
    expect(a.input.solverConfig).toMatchObject({ modelC02: metadata.modelDependencies[0]!.apiVersion });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: CamInput[] = [{ ...preset, baseRadius: 0.031 }, { ...preset, rollerRadius: 0.011 }, { ...preset, offset: 0.001 }, inputOf({ ...START, tip: 'flat-face' }), inputOf({ ...START, liftMm: 21 }), inputOf({ ...START, riseLaw: 'cycloidal' })];
    const ids = new Set([(await camRun.run(preset)).runId]);
    for (const input of changed) ids.add((await camRun.run(input)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...preset, baseRadius: 0.5 }, { ...preset, follower: 'mushroom' }, { ...preset, offset: 0.05 }, { ...preset, baseRadius: Infinity }, { ...preset, extra: 1 }, { ...preset, follower: 'knife-edge' }, inputOf({ ...START, riseLaw: 'uniform-velocity' }), {}]) {
      const checked = camRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(camRun.run(bad as CamInput)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a cam angle outside one turn, and the snapshot of another model or solver setting', async () => {
    const run = await camRun.run(preset);
    for (const theta of [-0.1, 7, NaN]) expect(camRun.model.query(run, theta).status).not.toBe('valid');
    const input = camRun.snapshot(preset);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'C02' }, { ...input, solverConfig: { method: 'other' } }]) expect(camRun.model.solve(other as Snapshot<CamInput>).status).toBe('unsupported');
  });
  it('a recorded run is accepted by its own model, also after being read back from a file', async () => {
    const run = await camRun.run(preset);
    const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<CamInput>;
    expect(camRun.model.solve(read)).toEqual(run.result);
    expect(solve(read.parametersSI)).toEqual(run.result);
    // What the calculation records about itself: its method and the models it is built on.
    expect(read.solverConfig).toEqual({ method: 'closed form and bisection', modelC02: '0.1.0' });
    for (const solverConfig of [{}, { method: 'other', modelC02: '0.1.0' }, { method: 'closed form and bisection' }, { method: 'closed form and bisection', modelC02: '9.9.9' }, { method: 'closed form and bisection', modelC02: '0.1.0', modelC01: '0.1.0' }]) expect(camRun.model.solve({ ...read, solverConfig }).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
