// D07 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, snapshotOf, solve } from '../model';
import type { Params } from '../model';
import { onePlaneBalanceRun as adapter } from '../run';
import { metadata } from '../topic';

const TRIAL: Params = { ...PRESET, trialMass: { massKg: 0.1, radiusM: 0.16, angleRad: 3 } };
const GIVEN_MASS: Params = { ...PRESET, correction: { kind: 'remove', given: 'mass', massKg: 0.2 } };
const direct = (p: Params) => solve(snapshotOf(p));

describe('D07 runs', () => {
  for (const [name, params] of [['the preset', PRESET], ['with a placed mass', TRIAL], ['with a balance mass of a given size', GIVEN_MASS]] as const)
    it(`${name}: the run and each query are the model's answers`, async () => {
      const run = await adapter.run(params), want = direct(params);
      expect(run.result).toEqual(want);
      for (const phi of [0, 1, Math.PI, 2 * Math.PI]) expect(adapter.model.query(run, phi)).toEqual(query({ runId: '', input: snapshotOf(params), result: want }, phi));
    });
  it('sweeps one turn and refuses an angle outside it', async () => {
    const run = await adapter.run(PRESET);
    expect(adapter.model.query(run, 7)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'outside-coordinate-range' }] });
    expect(adapter.model.query(run, -0.001)).toMatchObject({ status: 'invalid-input' });
    expect(adapter.model.query(run, Number.NaN)).toMatchObject({ status: 'invalid-input' });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd07-one-plane-balance', modelVersion: metadata.modelApiVersion, conventionId: 'rotor-ccw-v1', parametersSI: PRESET, solverConfig: { method: 'closed form', standardGravity: 9.80665 } });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: Params[] = [
      { ...PRESET, masses: PRESET.masses.slice(0, 2) }, { ...PRESET, masses: [...PRESET.masses].reverse() }, { ...PRESET, speedRadPerS: 50 },
      { ...PRESET, correction: { kind: 'remove', given: 'radius', radiusM: 0.16 } }, { ...PRESET, correction: { kind: 'add', given: 'radius', radiusM: 0.15 } }, TRIAL,
    ];
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const p of changed) ids.add((await adapter.run(p)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { speedRadPerS: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, masses: [] }, { ...PRESET, speedRadPerS: -1 }, { ...PRESET, speedRadPerS: Infinity }, { ...PRESET, speedRadPerS: '1' },
      { ...PRESET, correction: { kind: 'add', given: 'radius', radiusM: 0 } }, { ...PRESET, extra: 1 }, missing]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D08' }, { ...input, conventionId: 'other' }, { ...input, solverConfig: {} }])
      expect(adapter.model.solve(other as Snapshot<Params>).status).toBe('unsupported');
    expect(adapter.model.solve(input).status).toBe('valid');
  });
});
