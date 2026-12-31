// V04 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, PRESET_BASE, PRESET_FORCE, makeSnapshot, query, solve } from '../model';
import type { IsolationParameters } from '../model';
import { isolationRun } from '../run';
import type { IsolationRunInput } from '../run';

/** The fixtures that are one run of the model: every input of their variant is there as a single number. */
const cases = file.fixtures.flatMap((f) => {
  const given = f.inputsSI as Record<string, unknown>, preset = given.variant === 'force' ? PRESET_FORCE : given.variant === 'base' ? PRESET_BASE : null;
  if (f.model !== MODEL_ID || !preset) return [];
  const keys = Object.keys(preset).filter((k) => k !== 'variant');
  if (!keys.every((k) => typeof given[k] === 'number')) return [];
  return [{ id: f.id, input: Object.fromEntries([['variant', given.variant], ...keys.map((k) => [k, given[k]])]) as unknown as IsolationParameters }];
});

describe('V04 runs', () => {
  it('takes the fixtures that are one run', () => {
    expect(cases.length).toBeGreaterThanOrEqual(10);
    expect(new Set(cases.map((c) => c.input.variant))).toEqual(new Set(['force', 'base']));
  });
  for (const c of cases) it(`${c.id}: the adapter gives what the model gives`, async () => {
    const model = solve(makeSnapshot(c.input));
    if (model.status !== 'valid') { expect(isolationRun.model.validate(c.input).ok).toBe(false); return; }
    const run = await isolationRun.run(c.input as IsolationRunInput);
    expect(run.result.status).toBe('valid');
    expect(run.result.data).toEqual(model.data);
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await isolationRun.run({ ...PRESET_FORCE }), b = await isolationRun.run(Object.fromEntries(Object.entries(PRESET_FORCE).reverse()) as unknown as IsolationRunInput);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'V04', modelId: MODEL_ID, modelVersion: MODEL_VERSION, conventionId: CONVENTION_ID, parametersSI: PRESET_FORCE });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input and with the variant', async () => {
    const ids = new Set([(await isolationRun.run({ ...PRESET_FORCE })).runId, (await isolationRun.run({ ...PRESET_BASE })).runId]);
    for (const [key, value] of Object.entries({ massKg: 50, stiffnessNPerM: 25000, dampingNsPerM: 0, forceAmplitudeN: 100, speedRadPerS: 30 })) ids.add((await isolationRun.run({ ...PRESET_FORCE, [key]: value })).runId);
    expect(ids.size).toBe(7);
  });
  it('reads one steady cycle through the model, and no further', async () => {
    const run = await isolationRun.run({ ...PRESET_FORCE }), mid = isolationRun.model.query!(run, 0.05), model = query({ input: makeSnapshot({ ...PRESET_FORCE }) }, 0.05);
    expect(mid.status).toBe('valid');
    expect(mid.data).toEqual(model.data);
    expect(isolationRun.model.query!(run, 0.2).status).not.toBe('valid');
    expect(isolationRun.model.query!(run, -0.001).status).not.toBe('valid');
  });
  it('refuses a value outside its range, a missing input, a value that is not a number, an unknown one and a mixed case', () => {
    const { massKg: _, ...missing } = PRESET_FORCE; void _;
    for (const bad of [{ ...PRESET_FORCE, massKg: 0 }, { ...PRESET_FORCE, stiffnessNPerM: 0 }, { ...PRESET_FORCE, dampingNsPerM: -1 }, { ...PRESET_FORCE, forceAmplitudeN: 0 }, { ...PRESET_FORCE, speedRadPerS: 0 }, { ...PRESET_FORCE, speedRadPerS: 401 }, { ...PRESET_FORCE, speedRadPerS: NaN }, { ...PRESET_FORCE, baseAmplitudeM: 0.002 }, { ...PRESET_BASE, baseAmplitudeM: 0 }, missing, { ...PRESET_FORCE, extra: 1 }]) {
      const checked = isolationRun.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = isolationRun.snapshot({ ...PRESET_FORCE });
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'V03' }, { ...input, solverConfig: { method: 'other' } }]) expect(isolationRun.model.solve(other as Snapshot<IsolationRunInput>).status).toBe('unsupported');
  });
});

describe('V04: a recorded run is accepted by its own model (R35)', () => {
  for (const [name, preset] of [['a shaking force', PRESET_FORCE], ['a moving support', PRESET_BASE]] as const) {
    it(`solves and queries the snapshot that the adapter records, for ${name}`, async () => {
      const run = await isolationRun.run(preset as IsolationRunInput), recorded = run.input as unknown as Parameters<typeof solve>[0];
      const again = solve(recorded);
      expect(again.status).toBe('valid');
      expect(again.data).toEqual(run.result.data);
      expect(query({ input: recorded }, 0.01).status).toBe('valid');
      expect(run.input.solverConfig).toEqual({ modelV01: '0.1.0', modelV03: '0.1.0' });
    });
  }
});
