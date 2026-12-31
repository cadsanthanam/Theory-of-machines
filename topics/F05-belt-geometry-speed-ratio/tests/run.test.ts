// F05 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import { F05_DEFAULT_INPUT, query, solveBeltDrive, solve as modelSolve } from '../model';
import type { F05Input } from '../model';
import { beltRun } from '../run';
import { metadata } from '../topic';
import { fixtures } from './reference';

// The cases of the geometry entry that other topics call have no thickness, slip or speed, so they are not runs of this topic.
const cases = fixtures.filter((f) => f.entry === undefined).flatMap((f) => [f, ...(f.variants ?? [])].map((c, i) => ({ name: `${f.id}#${i}`, c })));
const INPUT: F05Input = { ...F05_DEFAULT_INPUT };
const hash = (value: unknown) => createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex');

describe('F05 belt runs', () => {
  it('cover the fixture cases: valid, infeasible and refused', () => {
    const count = (status: string) => cases.filter((x) => x.c.expectedStatus.status === status).length;
    expect(count('valid')).toBeGreaterThan(20);
    expect(count('infeasible')).toBeGreaterThan(5);
    expect(count('invalid-input')).toBeGreaterThan(10);
  });

  for (const { name, c } of cases) {
    it(`${name}: ${c.expectedStatus.status}`, async () => {
      const value = c.inputs as unknown as F05Input;
      if (c.expectedStatus.status === 'invalid-input') {
        expect(beltRun.model.validate(value).ok).toBe(false);
        await expect(beltRun.run(value)).rejects.toMatchObject({ status: 'invalid-input' });
        return;
      }
      const run = await beltRun.run(value);
      expect(run.result).toEqual(solveBeltDrive(value));
      expect(run.result.status).toBe(c.expectedStatus.status);
      if (c.expectedStatus.code !== null) expect(run.result.diagnostics.map((d) => d.code)).toContain(c.expectedStatus.code);
      for (const lSI of c.query ?? []) {
        const through = beltRun.model.query(run, lSI);
        // With no belt the shared adapter answers with the run's own status and sentence, before the model is asked.
        if (run.result.status !== 'valid') expect(through).toEqual({ status: run.result.status, diagnostics: run.result.diagnostics });
        else expect(through).toEqual(query({ ...run, input: { ...run.input, parametersSI: value } }, lSI));
      }
    });
  }

  it('leaves the two ends of the belt to the model', async () => {
    const run = await beltRun.run(INPUT);
    expect(run.result.status).toBe('valid');
    for (const lSI of [-0.01, 1e6]) expect(beltRun.model.query(run, lSI)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f05.position-out-of-range' }] });
    expect(beltRun.model.query(run, NaN).status).not.toBe('valid');
  });

  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await beltRun.run(INPUT), b = await beltRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as F05Input);
    expect(a.runId).toBe(hash(a.input));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f05-belt-drive', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1', parametersSI: INPUT, solverConfig: {} });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });

  it('the identity changes with every input', async () => {
    const changed = { drive: 'crossed', driverDiameterM: 0.25, drivenDiameterM: 0.6, centreDistanceM: 1.3, beltThicknessM: 0.004, slip: 0.02, driverSpeedRadPerS: 100 } as const;
    const ids = new Set([(await beltRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(changed)) ids.add((await beltRun.run({ ...INPUT, [key]: value } as F05Input)).runId);
    const { centreDistanceM: _, ...rest } = INPUT as F05Input & { centreDistanceM: number };
    void _;
    ids.add((await beltRun.run({ ...rest, given: 'belt-length', beltLengthM: 3.2 } as F05Input)).runId);
    expect(ids.size).toBe(1 + Object.keys(changed).length + 1);
  });

  it('refuses a missing or unknown input and a value that is not a finite number, with no partial result', async () => {
    const { slip: _, ...missing } = INPUT;
    void _;
    for (const bad of [missing, { ...INPUT, extra: 1 }, { ...INPUT, driverSpeedRadPerS: Infinity }, { ...INPUT, drive: 'twisted' }, { ...INPUT, slip: '0.03' }, { ...INPUT, beltLengthM: 3 }]) {
      expect(beltRun.model.validate(bad as never).ok).toBe(false);
      await expect(beltRun.run(bad as never)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });

  it('refuses a snapshot of another model or with other solver settings', async () => {
    const run = await beltRun.run(INPUT);
    for (const change of [{ modelId: 'other' }, { modelVersion: '9.0.0' }, { solverConfig: { other: 1 } }])
      expect(beltRun.model.solve({ ...run.input, ...change }).status).toBe('unsupported');
  });

  // The adapter records the run; the model's own snapshot check, which a replay goes through, has to accept it.
  it('a run recorded by the adapter is accepted by its own model', async () => {
    const run = await beltRun.run(INPUT);
    expect(run.input.solverConfig).toEqual({});
    const again = modelSolve(run.input);
    expect(again.status).not.toBe('unsupported');
    expect(again).toEqual(run.result);
    for (const solverConfig of [{ modelF01: '0.1.0' }, { method: 'other' }]) expect(modelSolve({ ...run.input, solverConfig }).status).toBe('unsupported');
  });
});
