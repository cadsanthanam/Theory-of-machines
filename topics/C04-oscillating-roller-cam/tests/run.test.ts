// C04 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { query, solve } from '../model';
import type { SwingCamInput } from '../model';
import { swingRun } from '../run';
import { metadata } from '../topic';
import { inputOf, START } from '../view';

const deg = (x: number) => (x * Math.PI) / 180;
const preset = inputOf(START);
const CASES: readonly [string, SwingCamInput][] = [
  ['preset', preset],
  ['turned the other way', inputOf({ ...START, direction: 'clockwise' })],
  ['cycloidal on a larger layout', inputOf({ ...START, pivotMm: 120, armMm: 100, baseMm: 35, rollerMm: 12, swingDeg: 20, riseDeg: 150, topDeg: 30, returnDeg: 120, riseLaw: 'cycloidal', returnLaw: 'cycloidal' })],
  ['a cam that turns back', inputOf({ ...START, returnDeg: 30 })],
];

describe('C04 runs', () => {
  it.each(CASES)('%s: the result and a position are the model’s own', async (_name, input) => {
    const run = await swingRun.run(input);
    expect(run.result).toEqual(solve(input));
    for (const theta of [0, 1.2, deg(120), Math.PI, 2 * Math.PI]) expect(swingRun.model.query(run, theta)).toEqual(query(input, theta));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await swingRun.run(preset), b = await swingRun.run(Object.fromEntries(Object.entries(preset).reverse()) as unknown as SwingCamInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'C04', modelId: 'c04-swinging-roller-cam', modelVersion: metadata.modelApiVersion, conventionId: 'C-xy-ccw-v1', parametersSI: preset });
    expect(a.input.solverConfig).toMatchObject({ modelC02: metadata.modelDependencies[0]!.apiVersion });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: SwingCamInput[] = [{ ...preset, pivotDistance: 0.086 }, { ...preset, armLength: 0.076 }, { ...preset, baseRadius: 0.031 }, { ...preset, rollerRadius: 0.011 }, { ...preset, direction: 'clockwise' }, inputOf({ ...START, swingDeg: 16 }), inputOf({ ...START, riseLaw: 'cycloidal' })];
    const ids = new Set([(await swingRun.run(preset)).runId]);
    for (const input of changed) ids.add((await swingRun.run(input)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...preset, baseRadius: 0.5 }, { ...preset, direction: 'sideways' }, { ...preset, armLength: 0.02 }, { ...preset, pivotDistance: Infinity }, { ...preset, extra: 1 }, inputOf({ ...START, riseLaw: 'uniform-velocity' }), {}]) {
      const checked = swingRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(swingRun.run(bad as SwingCamInput)).rejects.toMatchObject({ status: expect.stringMatching(/^(invalid-input|unsupported)$/) });
    }
  });
  it('refuses a cam angle outside one turn, and the snapshot of another model or solver setting', async () => {
    const run = await swingRun.run(preset);
    for (const theta of [-0.1, 7, NaN]) expect(swingRun.model.query(run, theta).status).not.toBe('valid');
    const input = swingRun.snapshot(preset);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'C03' }, { ...input, solverConfig: { method: 'other' } }]) expect(swingRun.model.solve(other as Snapshot<SwingCamInput>).status).toBe('unsupported');
  });
  it('a recorded run is accepted by its own model, also after being read back from a file', async () => {
    const run = await swingRun.run(preset);
    const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<SwingCamInput>;
    expect(swingRun.model.solve(read)).toEqual(run.result);
    expect(solve(read.parametersSI)).toEqual(run.result);
    // What the calculation records about itself: its method and the models it is built on.
    expect(read.solverConfig).toEqual({ method: 'closed form and bisection', modelC02: '0.1.0' });
    for (const solverConfig of [{}, { method: 'other', modelC02: '0.1.0' }, { method: 'closed form and bisection' }, { method: 'closed form and bisection', modelC02: '9.9.9' }, { method: 'closed form and bisection', modelC02: '0.1.0', modelC01: '0.1.0' }]) expect(swingRun.model.solve({ ...read, solverConfig }).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
