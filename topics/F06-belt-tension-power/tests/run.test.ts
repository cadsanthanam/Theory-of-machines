// F06 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import { F06_DEFAULT_INPUT, query, solveBeltTension, solve as modelSolve } from '../model';
import type { F06Input } from '../model';
import { beltTensionRun } from '../run';
import { metadata } from '../topic';
import { fixtures } from './reference';

// The cases of the ratio entry that other topics call have no belt, so they are not runs of this topic.
const cases = fixtures.filter((f) => f.entry === undefined).flatMap((f) => [f, ...(f.variants ?? [])].map((c, i) => ({ name: `${f.id}#${i}`, c })));
const INPUT: F06Input = { ...F06_DEFAULT_INPUT };
const hash = (value: unknown) => createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex');

describe('F06 belt tension runs', () => {
  it('cover the fixture cases: valid, infeasible, unsupported, refused and queried', () => {
    const count = (status: string) => cases.filter((x) => x.c.expectedStatus.status === status).length;
    expect(count('valid')).toBeGreaterThan(50);
    for (const status of ['infeasible', 'unsupported', 'invalid-input']) expect(count(status), status).toBeGreaterThan(0);
    expect(cases.filter((x) => x.c.query !== null).length).toBeGreaterThan(2);
  });

  for (const { name, c } of cases) {
    it(`${name}: ${c.expectedStatus.status}`, async () => {
      const value = c.inputs as unknown as F06Input;
      // A case with a query gives the status of the query; its run is a valid one.
      const queried = c.query !== null;
      if (!queried && c.expectedStatus.status === 'invalid-input') {
        expect(beltTensionRun.model.validate(value).ok).toBe(false);
        await expect(beltTensionRun.run(value)).rejects.toMatchObject({ status: 'invalid-input' });
        return;
      }
      const run = await beltTensionRun.run(value);
      expect(run.result).toEqual(solveBeltTension(value));
      expect(run.result.status).toBe(queried ? 'valid' : c.expectedStatus.status);
      for (const psi of c.query ?? []) {
        const through = beltTensionRun.model.query(run, psi);
        expect(through).toEqual(query({ ...run, input: { ...run.input, parametersSI: value } }, psi));
        expect(through.status).toBe(c.expectedStatus.status);
      }
      if (!queried && c.expectedStatus.code !== null) expect(run.result.diagnostics.map((d) => d.code)).toContain(c.expectedStatus.code);
    });
  }

  it('leaves the two ends of the arc to the model', async () => {
    const run = await beltTensionRun.run(INPUT);
    expect(run.result.status).toBe('valid');
    for (const psi of [-0.01, 1e6]) expect(beltTensionRun.model.query(run, psi)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f06.angle-out-of-range' }] });
    expect(beltTensionRun.model.query(run, NaN).status).not.toBe('valid');
  });

  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await beltTensionRun.run(INPUT), b = await beltTensionRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as F06Input);
    expect(a.runId).toBe(hash(a.input));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f06-belt-tension', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1', parametersSI: INPUT, solverConfig: {} });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });

  it('the identity changes with every input', async () => {
    const changed = {
      frictionCoefficient: 0.25, wrapDriverRad: 2.5, wrapDrivenRad: 3, beltMassPerMetre: 0.4, beltSpeedMPerS: 10, tensionLimitN: 800,
    } as const;
    const ids = new Set([(await beltTensionRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(changed)) ids.add((await beltTensionRun.run({ ...INPUT, [key]: value } as F06Input)).runId);
    const { tensionLimitN: _, ...rest } = INPUT as F06Input & { tensionLimitN: number };
    void _;
    const others = [
      { ...rest, section: 'v-belt', grooveAngleRad: 0.7, given: 'tension-limit', tensionLimitN: 900 },
      { ...rest, given: 'initial-tension', initialTensionN: 600, loadPowerW: 1000 },
      { ...rest, given: 'tension-pair', tightTensionN: 600, slackTensionN: 300 },
      { ...rest, given: 'power-required', loadPowerW: 1000 },
    ] as F06Input[];
    for (const other of others) ids.add((await beltTensionRun.run(other)).runId);
    expect(ids.size).toBe(1 + Object.keys(changed).length + others.length);
  });

  it('refuses a missing or unknown input and a value that is not a finite number, with no partial result', async () => {
    const { tensionLimitN: _, ...missing } = INPUT as F06Input & { tensionLimitN: number };
    void _;
    for (const bad of [missing, { ...INPUT, extra: 1 }, { ...INPUT, beltSpeedMPerS: Infinity }, { ...INPUT, section: 'rope' }, { ...INPUT, frictionCoefficient: '0.3' }, { ...INPUT, loadPowerW: 0 }]) {
      expect(beltTensionRun.model.validate(bad as never).ok).toBe(false);
      await expect(beltTensionRun.run(bad as never)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });

  it('refuses a snapshot of another model or with other solver settings', async () => {
    const run = await beltTensionRun.run(INPUT);
    for (const change of [{ modelId: 'other' }, { modelVersion: '9.0.0' }, { solverConfig: { other: 1 } }])
      expect(beltTensionRun.model.solve({ ...run.input, ...change }).status).toBe('unsupported');
  });

  // The adapter records the run; the model's own snapshot check, which a replay goes through, has to accept it.
  it('a run recorded by the adapter is accepted by its own model', async () => {
    const run = await beltTensionRun.run(INPUT);
    expect(run.input.solverConfig).toEqual({});
    const again = modelSolve(run.input);
    expect(again.status).not.toBe('unsupported');
    expect(again).toEqual(run.result);
    for (const solverConfig of [{ modelF01: '0.1.0' }, { method: 'other' }]) expect(modelSolve({ ...run.input, solverConfig }).status).toBe('unsupported');
  });
});
