// C05 run adapter (master S2): the model's own judgement, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { swingInput } from '../content';
import { query, solve } from '../model';
import type { DesignInput } from '../model';
import { designRun } from '../run';
import { metadata } from '../topic';
import { designOf, START } from '../view';

const preset = designOf(START, 'law');
const CASES: readonly [string, DesignInput][] = [
  ['the laws of the first cam', preset],
  ['a base circle search', designOf(START, 'base-radius')],
  ['an undercut cam', designOf({ ...START, returnDeg: 30 }, 'law')],
  ['a flat face', designOf({ ...START, tip: 'flat-face' }, 'law')],
  ['a swinging follower', { camModel: 'c04-swinging-roller-cam', cam: swingInput(), limit: (30 * Math.PI) / 180, change: 'law' }],
];

describe('C05 runs', () => {
  it.each(CASES)('%s: the result and a position are the model’s own', async (_name, input) => {
    const run = await designRun.run(input);
    expect(run.result).toEqual(solve(input));
    for (const theta of [0, 1.2, Math.PI, 2 * Math.PI]) expect(designRun.model.query(run, theta)).toEqual(query(input, theta));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await designRun.run(preset), b = await designRun.run(Object.fromEntries(Object.entries(preset).reverse()) as unknown as DesignInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'C05', modelId: 'c05-cam-design', modelVersion: metadata.modelApiVersion, conventionId: 'C-xy-ccw-v1', parametersSI: preset });
    for (const u of metadata.modelDependencies) expect(a.input.solverConfig).toHaveProperty('model' + u.topicId, u.apiVersion);
  });
  it('the identity changes with every input', async () => {
    const changed: DesignInput[] = [{ ...preset, limit: 0.5 }, designOf(START, 'offset'), designOf({ ...START, baseMm: 31 }, 'law'), designOf({ ...START, returnDeg: 61 }, 'law'), { ...preset, searchFrom: 0.02 } as DesignInput];
    const ids = new Set([(await designRun.run(preset)).runId]);
    for (const input of changed) ids.add((await designRun.run(input)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...preset, limit: 0.01 }, { ...preset, change: 'colour' }, { ...preset, camModel: 'other' }, { ...preset, extra: 1 }, { camModel: 'c04-swinging-roller-cam', cam: swingInput(), limit: 0.5, change: 'base-radius' }, {}]) {
      const checked = designRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      await expect(designRun.run(bad as unknown as DesignInput)).rejects.toMatchObject({ status: expect.stringMatching(/^(invalid-input|unsupported)$/) });
    }
  });
  it('refuses a cam angle outside one turn, and the snapshot of another model or solver setting', async () => {
    const run = await designRun.run(preset);
    for (const theta of [-0.1, 7, NaN]) expect(designRun.model.query(run, theta).status).not.toBe('valid');
    const input = designRun.snapshot(preset);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'C03' }, { ...input, solverConfig: { method: 'other' } }]) expect(designRun.model.solve(other as Snapshot<DesignInput>).status).toBe('unsupported');
  });
  it('a recorded run is accepted by its own model, also after being read back from a file', async () => {
    const run = await designRun.run(preset);
    const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<DesignInput>;
    expect(designRun.model.solve(read)).toEqual(run.result);
    expect(solve(read.parametersSI)).toEqual(run.result);
    // What the calculation records about itself: its method and the models it is built on.
    expect(read.solverConfig).toEqual({ method: 'grid and bisection', modelC02: '0.1.0', modelC03: '0.1.0', modelC04: '0.1.0' });
    for (const solverConfig of [{}, { method: 'other', modelC02: '0.1.0', modelC03: '0.1.0', modelC04: '0.1.0' }, { method: 'grid and bisection' }, { method: 'grid and bisection', modelC02: '0.1.0', modelC03: '0.1.0', modelC04: '9.9.9' }, { method: 'grid and bisection', modelC02: '0.1.0', modelC03: '0.1.0', modelC04: '0.1.0', modelC01: '0.1.0' }]) expect(designRun.model.solve({ ...read, solverConfig }).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
