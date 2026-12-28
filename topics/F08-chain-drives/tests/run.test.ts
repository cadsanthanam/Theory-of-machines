// F08 run adapter (master S2): the model's own numbers, a stable run identity, the queries of a run and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { PRESET, query, snapshotOf, solve } from '../model';
import type { Params } from '../model';
import { chainRun as adapter } from '../run';
import { metadata } from '../topic';

const drive = { pitchM: PRESET.pitchM, driverTeeth: 17, drivenTeeth: 38, driverSpeedRadS: PRESET.driverSpeedRadS };
const CENTRES: Params = { ...drive, lengthMode: 'given-centres', centreDistanceM: 0.5 };
const LINKS: Params = { ...drive, lengthMode: 'given-links', links: 91 };
const SHORT: Params = { ...drive, lengthMode: 'given-links', links: 40 };
const CLOCKWISE: Params = { ...PRESET, driverSpeedRadS: -PRESET.driverSpeedRadS };
const TARGET: Params = { ...PRESET, rippleTargetShare: 0.02 };
const direct = (p: Params, chi: number) => query({ runId: '', input: snapshotOf(p), result: solve(snapshotOf(p)) }, chi);

describe('F08 runs', () => {
  for (const [name, p] of [['the preset', PRESET], ['a wanted centre distance', CENTRES], ['an odd number of links', LINKS], ['a clockwise driver', CLOCKWISE], ['a ripple figure', TARGET]] as const)
    it(`${name}: the run and each query are the model's answers`, async () => {
      const run = await adapter.run(p), want = solve(snapshotOf(p));
      expect(want.status).toBe('valid');
      expect(run.result).toEqual(want);
      for (const chi of [0, 0.1, 1, 2 * Math.PI]) expect(adapter.model.query(run, chi)).toEqual(direct(p, chi));
    });
  it('a chain that is too short is infeasible, and the driver can still be turned', async () => {
    const run = await adapter.run(SHORT);
    expect(run.result).toEqual(solve(snapshotOf(SHORT)));
    expect(run.result).toMatchObject({ status: 'infeasible', diagnostics: [{ code: 'f08.chain-too-short' }] });
    expect(adapter.model.query(run, 1)).toEqual(direct(SHORT, 1));
    expect(adapter.model.query(run, 1).status).toBe('valid');
    expect(run.result.status).toBe('infeasible');
  });
  it('too few teeth give an unsupported run with no values and no query', async () => {
    const run = await adapter.run({ ...PRESET, driverTeeth: 6 });
    expect(run.result).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f08.too-few-teeth' }] });
    expect(run.result).not.toHaveProperty('data');
    expect(adapter.model.query(run, 0).status).toBe('unsupported');
  });
  it('refuses an angle outside one turn', async () => {
    const run = await adapter.run(PRESET);
    for (const chi of [-0.001, 2 * Math.PI + 0.001, Number.NaN]) expect(adapter.model.query(run, chi)).toMatchObject({ status: 'invalid-input', diagnostics: [{ code: 'outside-coordinate-range' }] });
  });
  it('the model itself takes the snapshot of a run and gives the same answer', async () => {
    for (const p of [PRESET, CENTRES, SHORT]) {
      const run = await adapter.run(p);
      expect(solve(run.input)).toEqual(run.result);
    }
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(CENTRES), b = await adapter.run(Object.fromEntries(Object.entries(CENTRES).reverse()) as unknown as Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f08-chain-drive', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1', parametersSI: CENTRES, solverConfig: {} });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with the inputs', async () => {
    const changed: Params[] = [PRESET, LINKS, SHORT, CLOCKWISE, TARGET, { ...CENTRES, centreDistanceM: 0.6 }];
    const ids = new Set([(await adapter.run(CENTRES)).runId]);
    for (const p of changed) ids.add((await adapter.run(p)).runId);
    expect(ids.size).toBe(1 + changed.length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { pitchM: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, pitchM: 1 }, { ...PRESET, driverTeeth: 16.5 }, { ...PRESET, links: 92 }, { ...PRESET, lengthMode: 'other' }, { ...PRESET, driverSpeedRadS: '1' }, missing]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'F07' }, { ...input, conventionId: 'other' }, { ...input, solverConfig: { method: 'closed form' } }])
      expect(adapter.model.solve(other as Snapshot<Params>).status).toBe('unsupported');
    expect(adapter.model.solve(input).status).toBe('valid');
  });
});
