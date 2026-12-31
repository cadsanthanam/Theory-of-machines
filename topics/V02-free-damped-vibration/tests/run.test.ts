// V02 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, PRESET, makeSnapshot, query, solve } from '../model';
import type { DampedParameters } from '../model';
import { freeDampedRun } from '../run';
import type { FreeDampedRunInput } from '../run';

const KEYS = ['massKg', 'stiffnessNPerM', 'dampingNsPerM', 'x0M', 'v0MPerS'] as const;
/** The fixtures that are one run of the model: all five inputs are single numbers. A band not given is the preset's. */
const cases = file.fixtures.filter((f) => f.model === MODEL_ID && KEYS.every((k) => typeof (f.inputsSI as Record<string, unknown>)[k] === 'number'));
const inputOf = (i: Record<string, unknown>): DampedParameters => ({ ...Object.fromEntries(KEYS.map((k) => [k, i[k]])), bandM: typeof i.bandM === 'number' ? i.bandM : PRESET.bandM }) as unknown as DampedParameters;

describe('V02 runs', () => {
  it('takes the fixtures that are one run', () => { expect(cases.length).toBeGreaterThanOrEqual(12); });
  for (const f of cases) it(`${f.id}: the adapter gives what the model gives`, async () => {
    const input = inputOf(f.inputsSI as Record<string, unknown>), model = solve(makeSnapshot(input));
    if (model.status !== 'valid') { expect(freeDampedRun.model.validate(input).ok).toBe(false); await expect(freeDampedRun.run(input)).rejects.toMatchObject({ status: model.status }); return; }
    const run = await freeDampedRun.run(input);
    expect(run.result.status).toBe('valid');
    expect(run.result.data).toEqual(model.data);
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await freeDampedRun.run({ ...PRESET }), b = await freeDampedRun.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as FreeDampedRunInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'V02', modelId: MODEL_ID, modelVersion: MODEL_VERSION, conventionId: CONVENTION_ID, parametersSI: PRESET });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await freeDampedRun.run({ ...PRESET })).runId]);
    for (const [key, value] of Object.entries({ massKg: 10, stiffnessNPerM: 4000, dampingNsPerM: 100, x0M: -0.01, v0MPerS: 0.32, bandM: 0.002 })) ids.add((await freeDampedRun.run({ ...PRESET, [key]: value })).runId);
    expect(ids.size).toBe(7);
  });
  it('reads the motion at a time through the model', async () => {
    const run = await freeDampedRun.run({ ...PRESET }), at = freeDampedRun.model.query!(run, 0.05), model = query({ input: makeSnapshot({ ...PRESET }) }, 0.05);
    expect(at.status).toBe('valid');
    expect(at.data).toEqual(model.data);
  });
  it('refuses a value outside its range, a missing input, a value that is not a number and an unknown one, with no partial result', () => {
    const { massKg: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, massKg: 0 }, { ...PRESET, stiffnessNPerM: 0 }, { ...PRESET, dampingNsPerM: -10 }, { ...PRESET, dampingNsPerM: 2001 }, { ...PRESET, x0M: 2 }, { ...PRESET, v0MPerS: NaN }, { ...PRESET, massKg: '2.5' }, missing, { ...PRESET, extra: 1 }]) {
      const checked = freeDampedRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = freeDampedRun.snapshot({ ...PRESET });
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'V01' }, { ...input, solverConfig: { method: 'other' } }]) expect(freeDampedRun.model.solve(other as Snapshot<FreeDampedRunInput>).status).toBe('unsupported');
  });
});

describe('V02: a recorded run is accepted by its own model (R35)', () => {
  it('solves and queries the snapshot that the adapter records', async () => {
    const run = await freeDampedRun.run(PRESET), recorded = run.input as unknown as Parameters<typeof solve>[0];
    const again = solve(recorded);
    expect(again.status).toBe('valid');
    expect(again.data).toEqual(run.result.data);
    expect(query({ input: recorded }, 0.1).status).toBe('valid');
    expect(run.input.solverConfig).toEqual({ modelV01: '0.1.0' });
  });
});
