// C01 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, solve } from '../model';
import type { DiscCamInput } from '../model';
import { discCamRun } from '../run';
import { metadata } from '../topic';

const CASES: readonly [string, DiscCamInput][] = [
  ['preset roller', PRESET],
  ['offset knife edge', { tip: 'knife', R: 0.04, q: 0.01, e: 0.01 }],
  ['flat face', { tip: 'flat', R: 0.06, q: 0.015, e: -0.005 }],
  ['no lift', { tip: 'roller', R: 0.04, q: 0, e: 0, Rr: 0.01 }],
];

describe('C01 runs', () => {
  it.each(CASES)('%s: the result and a position are the model’s own', async (_name, input) => {
    const run = await discCamRun.run(input);
    expect(run.result).toEqual(solve(input));
    for (const theta of [0, 1.2, Math.PI, 2 * Math.PI]) expect(discCamRun.model.query(run, theta)).toEqual(query(input, theta));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await discCamRun.run(PRESET), b = await discCamRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as DiscCamInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'C01', modelId: 'c01-disc-cam', modelVersion: metadata.modelApiVersion, conventionId: 'C-xy-ccw-v1', parametersSI: PRESET });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: DiscCamInput[] = [{ ...PRESET, R: 0.041 }, { ...PRESET, q: 0.011 }, { ...PRESET, e: 0.001 }, { ...PRESET, Rr: 0.011 }, { tip: 'knife', R: 0.04, q: 0.01, e: 0 }, { tip: 'flat', R: 0.04, q: 0.01, e: 0 }];
    const ids = new Set([(await discCamRun.run(PRESET)).runId]);
    for (const input of changed) ids.add((await discCamRun.run(input)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...PRESET, q: 0.05 }, { ...PRESET, tip: 'point' }, { ...PRESET, R: Infinity }, { ...PRESET, R: '0.04' }, { ...PRESET, extra: 1 }, { tip: 'knife', R: 0.028, q: 0.01, e: 0.018 }, {}]) {
      const checked = discCamRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(discCamRun.run(bad as DiscCamInput)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a cam angle outside one turn, and the snapshot of another model or solver setting', async () => {
    const run = await discCamRun.run(PRESET);
    for (const theta of [-0.1, 7, NaN]) expect(discCamRun.model.query(run, theta).status).toBe('invalid-input');
    const input = discCamRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'C03' }, { ...input, solverConfig: { method: 'other' } }]) expect(discCamRun.model.solve(other as Snapshot<DiscCamInput>).status).toBe('unsupported');
  });
  it('a recorded run is accepted by its own model, also after being read back from a file', async () => {
    const run = await discCamRun.run(PRESET);
    const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<DiscCamInput>;
    expect(discCamRun.model.solve(read)).toEqual(run.result);
    expect(solve(read.parametersSI)).toEqual(run.result);
    // What the calculation records about itself: its method, and no model of another topic is used.
    expect(read.solverConfig).toEqual({ method: 'closed form' });
    for (const solverConfig of [{}, { method: 'other' }, { method: 'closed form', modelC01: metadata.modelApiVersion }]) expect(discCamRun.model.solve({ ...read, solverConfig }).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
