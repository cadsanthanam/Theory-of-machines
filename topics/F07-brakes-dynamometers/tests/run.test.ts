// F07 run adapter (master S2): the model's own numbers, a stable run identity, the refusals of a query and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { F07_PRESETS, query, solve, solveBrake } from '../model';
import type { F07Input } from '../model';
import { brakeRun as adapter } from '../run';
import { metadata } from '../topic';

const { block, band, rope } = F07_PRESETS;
const JAMMED: F07Input = { ...block, faceHeightM: 0.7 };
const WANTED: F07Input = { device: 'band', drumSense: 'ccw', drumSpeedRadS: 0, effortMode: 'given-torque', targetTorqueNm: 150, leverArmM: 0.5, bandArmM: 0.1, drumRadiusM: 0.2, mu: 0.25, wrapRad: 4 };
const READINGS: F07Input = { device: 'rope', drumSpeedRadS: 20, ropeMode: 'readings', deadWeightN: 400, springReadingN: 35, ropeTurns: 1.5, drumDiameterM: 1.2, ropeDiameterM: 0.02 };
const direct = (p: F07Input, psi: number) => query({ runId: '', input: adapter.snapshot(p), result: solveBrake(p) }, psi);

describe('F07 runs', () => {
  for (const [name, p] of [['the block brake', block], ['the band brake', band], ['the rope brake', rope], ['a band brake for a wanted torque', WANTED], ['a rope brake from its readings', READINGS]] as const)
    it(`${name}: the run and each query are the model's answers`, async () => {
      const run = await adapter.run(p), want = solveBrake(p);
      expect(want.status).toBe('valid');
      expect(run.result).toEqual(want);
      for (const psi of [0, 1, 3]) expect(adapter.model.query(run, psi)).toEqual(direct(p, psi));
    });
  it('a brake that grips by itself is an unsupported run that keeps its states', async () => {
    const run = await adapter.run(JAMMED);
    expect(run.result).toEqual(solveBrake(JAMMED));
    expect(run.result).toMatchObject({ status: 'unsupported', data: { frictionRole: 'self-locking' }, diagnostics: [{ code: 'f07.self-locking' }] });
    expect(run.result.data).not.toHaveProperty('brakingTorqueNm');
  });
  it('passes on the refusals of a query', async () => {
    const codeOf = async (p: F07Input, psi: number) => adapter.model.query(await adapter.run(p), psi);
    expect(await codeOf(block, 1)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f07.no-wrap' }] });
    expect(await codeOf(band, 4)).toMatchObject({ diagnostics: [{ code: 'f07.angle-outside-wrap' }] });
    // a light spring reading needs a coefficient above the belt topic's limit: the run stands, the tension along the rope does not
    const grippy: F07Input = { ...READINGS, springReadingN: 0.01, ropeTurns: 0.25 };
    expect((await adapter.run(grippy)).result.status).toBe('valid');
    expect(await codeOf(grippy, 0.5)).toMatchObject({ diagnostics: [{ code: 'f07.ratio-not-available' }] });
  });
  it('refuses an angle outside the longest wrap', async () => {
    const run = await adapter.run(band);
    for (const psi of [-0.001, 20 * Math.PI + 0.001, Number.NaN]) expect(adapter.model.query(run, psi)).toMatchObject({ status: 'invalid-input' });
    expect(adapter.model.query(run, -0.001)).toMatchObject({ diagnostics: [{ code: 'outside-coordinate-range' }] });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and records the belt model', async () => {
    const a = await adapter.run(band), b = await adapter.run(Object.fromEntries(Object.entries(band).reverse()) as unknown as F07Input);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f07-brake-dynamometer', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1', parametersSI: band, solverConfig: { modelF06: '0.1.0' } });
    // SSOT 2.2: version 0.1.0 has no solver setting of its own, so the model takes the snapshot once the recorded belt version is set aside
    expect(solve({ ...(a.input as Snapshot<F07Input>), solverConfig: {} }).status).toBe('valid');
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with the inputs', async () => {
    const changed: F07Input[] = [block, rope, { ...band, drumSense: 'ccw' }, { ...band, mu: 0.3 }, { ...band, drumSpeedRadS: 0 }, WANTED];
    const ids = new Set([(await adapter.run(band)).runId]);
    for (const p of changed) ids.add((await adapter.run(p)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { mu: _, ...missing } = block; void _;
    for (const bad of [{ ...block, mu: -0.1 }, { ...block, leverArmM: 0 }, { ...band, wrapRad: '4' }, { ...rope, device: 'disc' }, { ...block, extra: 1 }, missing]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as F07Input)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(block);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'F06' }, { ...input, conventionId: 'other' }, { ...input, solverConfig: {} }])
      expect(adapter.model.solve(other as Snapshot<F07Input>).status).toBe('unsupported');
    expect(adapter.model.solve(input).status).toBe('valid');
  });
});
