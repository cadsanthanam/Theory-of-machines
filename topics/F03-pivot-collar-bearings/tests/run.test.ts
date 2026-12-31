// F03 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { F03_DEFAULT_INPUT, query, solveRubbingFace, solve as modelSolve } from '../model';
import type { F03Input } from '../model';
import { faceRun } from '../run';
import { metadata } from '../topic';
import { fixtures } from './reference';

/** Every case that is a run: F03-F33 holds the arguments of the one-pair entry, which has no speed or collars. */
const cases = fixtures.filter((f) => f.id !== 'F03-F33').flatMap((f) => [f, ...(f.variants ?? [])].map((c, i) => ({
  name: `${f.id}#${i}`, c, input: Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F03Input,
})));
const INPUT: F03Input = { ...F03_DEFAULT_INPUT };
const CHANGED = { loadN: 11000, innerRadiusM: 0.02, outerRadiusM: 0.07, mu: 0.1, speedRevPerMin: 100, collars: 2, allowedPressurePa: 2e6 } as const;

describe('F03 runs', () => {
  it('cover the fixture cases, valid and refused', () => {
    expect(cases.length).toBeGreaterThan(60);
    expect(cases.filter((x) => x.c.expectedStatus.status === 'invalid-input').length).toBeGreaterThan(15);
  });

  for (const { name, c, input } of cases) {
    it(`${name}: ${c.expectedStatus.status}`, async () => {
      // A query off the face is a fault of the query, not of the run: only a case with no query expects the run to be refused.
      if (c.expectedStatus.status === 'invalid-input' && c.query === null) {
        expect(faceRun.model.validate(input).ok).toBe(false);
        await expect(faceRun.run(input)).rejects.toMatchObject({ status: 'invalid-input' });
        return;
      }
      const run = await faceRun.run(input);
      expect(run.result).toEqual(solveRubbingFace(input));
      for (const radius of c.query ?? []) expect(faceRun.model.query(run, radius)).toEqual(query({ ...run, input: { ...run.input, parametersSI: input } }, radius));
    });
  }

  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await faceRun.run(INPUT), b = await faceRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as F03Input);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f03-rubbing-face', modelVersion: metadata.modelApiVersion, conventionId: 'F-axial-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });

  it('the identity changes with every input', async () => {
    const ids = new Set([(await faceRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await faceRun.run({ ...INPUT, [key]: value })).runId);
    ids.add((await faceRun.run({ ...INPUT, face: 'conical', halfAngleRad: 1 })).runId);
    ids.add((await faceRun.run({ ...INPUT, face: 'conical', halfAngleRad: 1.2 })).runId);
    expect(ids.size).toBe(1 + Object.keys(CHANGED).length + 2);
  });

  it('refuses a missing or unknown input and a value that is not a finite number, with no partial result', () => {
    const { loadN: _, ...missing } = INPUT;
    void _;
    for (const bad of [missing, { ...INPUT, extra: 1 }, { ...INPUT, mu: Infinity }, { ...INPUT, collars: 1.5 }, { ...INPUT, face: 'round' }, { ...INPUT, loadN: '12000' }]) {
      const checked = faceRun.model.validate(bad as never);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });

  it('answers a radius on the face and refuses one off it', async () => {
    const run = await faceRun.run(INPUT);
    for (const radius of [0.03, 0.045, 0.06]) expect(faceRun.model.query(run, radius).status).toBe('valid');
    for (const radius of [0.01, 0.07]) expect(faceRun.model.query(run, radius)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f03.radius-outside-face' }] });
  });

  it('refuses the snapshot of another model or another solver setting', () => {
    const input = faceRun.snapshot(INPUT);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'F02' }, { ...input, solverConfig: { method: 'other' } }])
      expect(faceRun.model.solve(other as Snapshot<F03Input>).status).toBe('unsupported');
  });

  // The adapter records the run; the model's own snapshot check, which a replay goes through, has to accept it.
  it('a run recorded by the adapter is accepted by its own model', async () => {
    const run = await faceRun.run(INPUT);
    expect(run.input.solverConfig).toEqual({});
    const again = modelSolve(run.input);
    expect(again.status).not.toBe('unsupported');
    expect(again).toEqual(run.result);
    for (const solverConfig of [{ modelF01: '0.1.0' }, { method: 'other' }]) expect(modelSolve({ ...run.input, solverConfig }).status).toBe('unsupported');
  });
});
