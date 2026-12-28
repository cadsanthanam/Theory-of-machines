// C02 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, solve } from '../model';
import type { MotionInput } from '../model';
import { motionRun } from '../run';
import { metadata } from '../topic';

const deg = (x: number) => (x * Math.PI) / 180;
const CASES: readonly [string, MotionInput][] = [
  ['preset', PRESET],
  ['uniform velocity, which jumps in velocity', { ...PRESET, riseLaw: 'uniform-velocity', returnLaw: 'uniform-velocity' }],
  ['uniform acceleration with no wait at the top', { ...PRESET, riseAngle: deg(80), topDwell: 0, returnAngle: deg(120), bottomDwell: deg(160), riseLaw: 'uniform-acceleration', returnLaw: 'cycloidal', camSpeed: 20 }],
  ['the fifth law', { ...PRESET, riseLaw: 'polynomial-345', returnLaw: 'polynomial-345' }],
];

describe('C02 runs', () => {
  it.each(CASES)('%s: the result and a position are the model’s own', async (_name, input) => {
    const run = await motionRun.run(input);
    expect(run.result).toEqual(solve(input));
    for (const theta of [0, 1.2, deg(120), Math.PI, 2 * Math.PI]) expect(motionRun.model.query(run, theta)).toEqual(query(input, theta));
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await motionRun.run(PRESET), b = await motionRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as MotionInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'C02', modelId: 'c02-motion-program', modelVersion: metadata.modelApiVersion, conventionId: 'C-xy-ccw-v1', parametersSI: PRESET });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: MotionInput[] = [{ ...PRESET, lift: 0.021 }, { ...PRESET, riseAngle: deg(121), bottomDwell: deg(89) }, { ...PRESET, riseLaw: 'cycloidal' }, { ...PRESET, returnLaw: 'cycloidal' }, { ...PRESET, camSpeed: PRESET.camSpeed + 1 }];
    const ids = new Set([(await motionRun.run(PRESET)).runId]);
    for (const input of changed) ids.add((await motionRun.run(input)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...PRESET, lift: 0.2 }, { ...PRESET, riseLaw: 'parabolic' }, { ...PRESET, lift: Infinity }, { ...PRESET, lift: '0.02' }, { ...PRESET, extra: 1 }, { ...PRESET, bottomDwell: 0 }, {}]) {
      const checked = motionRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(motionRun.run(bad as MotionInput)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a cam angle outside one turn, and the snapshot of another model or solver setting', async () => {
    const run = await motionRun.run(PRESET);
    for (const theta of [-0.1, 7, NaN]) expect(motionRun.model.query(run, theta).status).toBe('invalid-input');
    const input = motionRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'C03' }, { ...input, solverConfig: { method: 'other' } }]) expect(motionRun.model.solve(other as Snapshot<MotionInput>).status).toBe('unsupported');
  });
  it('a recorded run is accepted by its own model, also after being read back from a file', async () => {
    const run = await motionRun.run(PRESET);
    const read = JSON.parse(JSON.stringify(run.input)) as Snapshot<MotionInput>;
    expect(motionRun.model.solve(read)).toEqual(run.result);
    expect(solve(read.parametersSI)).toEqual(run.result);
    // What the calculation records about itself: its method, and no model of another topic is used.
    expect(read.solverConfig).toEqual({ method: 'closed form' });
    for (const solverConfig of [{}, { method: 'other' }, { method: 'closed form', modelC01: metadata.modelApiVersion }]) expect(motionRun.model.solve({ ...read, solverConfig }).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
