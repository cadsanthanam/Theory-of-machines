// V01 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, makeSnapshot, query, solve } from '../model';
import type { TranslationalParameters } from '../model';
import { freeVibrationRun } from '../run';
import type { FreeVibrationRunInput } from '../run';

/** The fixtures that are one run of a mass on a spring: the variant is translational and all four inputs are single numbers. */
const cases = file.fixtures.filter((f) => {
  const i = f.inputsSI as Record<string, unknown>;
  return i.variant === 'translational' && ['massKg', 'stiffnessNPerM', 'x0M', 'v0MPerS'].every((k) => typeof i[k] === 'number');
});
const inputOf = (i: Record<string, unknown>): FreeVibrationRunInput => ({ massKg: i.massKg as number, stiffnessNPerM: i.stiffnessNPerM as number, x0M: i.x0M as number, v0MPerS: i.v0MPerS as number });
const full = (i: FreeVibrationRunInput): TranslationalParameters => ({ variant: 'translational', ...i });
const PRESET: FreeVibrationRunInput = { massKg: 2.5, stiffnessNPerM: 1000, x0M: 0.02, v0MPerS: 0 };

describe('V01 runs', () => {
  it('takes the fixtures of the mass on a spring', () => { expect(cases.length).toBeGreaterThanOrEqual(10); });
  for (const f of cases) it(`${f.id}: the adapter gives what the model gives`, async () => {
    const input = inputOf(f.inputsSI as Record<string, unknown>), model = solve(makeSnapshot(full(input)));
    if (model.status !== 'valid') { expect(freeVibrationRun.model.validate(input).ok).toBe(false); await expect(freeVibrationRun.run(input)).rejects.toMatchObject({ status: model.status }); return; }
    const run = await freeVibrationRun.run(input);
    expect(run.result.status).toBe('valid');
    expect(run.result.data).toEqual(model.data);
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await freeVibrationRun.run(PRESET), b = await freeVibrationRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as FreeVibrationRunInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'V01', modelId: MODEL_ID, modelVersion: MODEL_VERSION, conventionId: CONVENTION_ID, parametersSI: PRESET });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await freeVibrationRun.run(PRESET)).runId]);
    for (const [key, value] of Object.entries({ massKg: 10, stiffnessNPerM: 4000, x0M: -0.01, v0MPerS: 0.32 })) ids.add((await freeVibrationRun.run({ ...PRESET, [key]: value })).runId);
    expect(ids.size).toBe(5);
  });
  it('reads the motion at a time through the model', async () => {
    const run = await freeVibrationRun.run(PRESET), at = freeVibrationRun.model.query!(run, 0.05), model = query({ input: makeSnapshot(full(PRESET)) }, 0.05);
    expect(at.status).toBe('valid');
    expect(at.data).toEqual(model.data);
  });
  it('refuses a value outside its range, a missing input, a value that is not a number and an unknown one, with no partial result', () => {
    const { massKg: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, massKg: 0 }, { ...PRESET, stiffnessNPerM: 0 }, { ...PRESET, stiffnessNPerM: -1000 }, { ...PRESET, x0M: 2 }, { ...PRESET, v0MPerS: NaN }, { ...PRESET, massKg: '2.5' }, missing, { ...PRESET, extra: 1 }]) {
      const checked = freeVibrationRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = freeVibrationRun.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'V02' }, { ...input, solverConfig: { method: 'other' } }]) expect(freeVibrationRun.model.solve(other as Snapshot<FreeVibrationRunInput>).status).toBe('unsupported');
  });
});

describe('V01: a recorded run is accepted by its own model (R35)', () => {
  it('solves and queries the snapshot that the adapter records', async () => {
    const run = await freeVibrationRun.run(PRESET), recorded = run.input as unknown as Snapshot<TranslationalParameters>;
    const again = solve(recorded);
    expect(again.status).toBe('valid');
    expect(again.data).toEqual(run.result.data);
    expect(query({ input: recorded }, 0.1).status).toBe('valid');
    expect(run.input.solverConfig).toEqual({});
    expect(run.input.parametersSI).toMatchObject({ variant: 'translational' });
    expect(freeVibrationRun.model.validate({ ...PRESET, variant: 'torsional' }).ok).toBe(false);
  });
});
