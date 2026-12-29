// F04 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import { F04_DEFAULT_INPUT, query, size, solve, solveClutch } from '../model';
import type { F04Input, F04SizeInput } from '../model';
import { clutchRun, sizeRun } from '../run';
import { metadata } from '../topic';
import { fixtures } from './reference';

const SIZE_FIXTURES = ['F04-F15', 'F04-F16', 'F04-F36'];
const revive = (value: unknown): unknown => (value === 'NaN' ? NaN : value);
const casesFor = (keep: (id: string) => boolean) => fixtures.filter((f) => keep(f.id)).flatMap((f) => [f, ...(f.variants ?? [])].map((c, i) => ({
  name: `${f.id}#${i}`, c, input: Object.fromEntries(Object.entries(c.inputs).map(([k, v]) => [k, revive(v)])),
})));
const cases = casesFor((id) => !SIZE_FIXTURES.includes(id)), sizeCases = casesFor((id) => SIZE_FIXTURES.includes(id));

const INPUT: F04Input = { ...F04_DEFAULT_INPUT };
const SLIP = { inertiaDrivingKgM2: 0.5, speedDrivingRadPerS: 150, inertiaDrivenKgM2: 1.5, speedDrivenRadPerS: 0, driving: 'free', slipTorque: 'capacity' } as const;
const CHANGED = { discsDrivingSide: 1, discsDrivenSide: 2, springForceN: 3300, mu: 0.25, innerRadiusM: 0.07, outerRadiusM: 0.13, faceCondition: 'new', engaged: false, demandedTorqueNm: 200, speedRevPerMin: 1000, slip: SLIP } as const;
const SIZE: F04SizeInput = { targetTorqueNm: 120, pairs: 2, mu: 0.3, pressureLimitPa: 100000, radiusRatio: 1.5 };
const hash = (value: unknown) => createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex');

describe('F04 clutch runs', () => {
  it('cover the fixture cases, valid and refused', () => {
    expect(cases.length).toBeGreaterThan(50);
    expect(cases.filter((x) => x.c.expectedStatus.status === 'invalid-input').length).toBeGreaterThan(10);
  });

  for (const { name, c, input } of cases) {
    it(`${name}: ${c.expectedStatus.status}`, async () => {
      const value = input as unknown as F04Input;
      // A refused query is a fault of the query, not of the run: only a case with no query expects the run to be refused.
      if (c.expectedStatus.status === 'invalid-input' && c.query === null) {
        expect(clutchRun.model.validate(value).ok).toBe(false);
        await expect(clutchRun.run(value)).rejects.toMatchObject({ status: 'invalid-input' });
        return;
      }
      const run = await clutchRun.run(value);
      expect(run.result).toEqual(solveClutch(value));
      for (const time of c.query ?? []) {
        const direct = query({ ...run, input: { ...run.input, parametersSI: value } }, time);
        const through = clutchRun.model.query(run, time);
        // A negative time lies outside the adapter's own range, so it is refused before the model is asked.
        if (time < 0) expect(through.status).not.toBe('valid');
        else expect(through).toEqual(direct);
      }
    });
  }

  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await clutchRun.run(INPUT), b = await clutchRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as F04Input);
    expect(a.runId).toBe(hash(a.input));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f04-friction-clutch', modelVersion: metadata.modelApiVersion, conventionId: 'F-axial-v1', parametersSI: INPUT, solverConfig: { modelF03: '0.1.0' } });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });

  it('the identity changes with every input', async () => {
    const ids = new Set([(await clutchRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await clutchRun.run({ ...INPUT, [key]: value } as F04Input)).runId);
    const cone = { ...INPUT, clutch: 'cone', discsDrivingSide: 1, discsDrivenSide: 1 } as const;
    ids.add((await clutchRun.run({ ...cone, halfAngleRad: 1 })).runId);
    ids.add((await clutchRun.run({ ...cone, halfAngleRad: 1.2 })).runId);
    expect(ids.size).toBe(1 + Object.keys(CHANGED).length + 2);
  });

  it('refuses a missing or unknown input and a value that is not a finite number, with no partial result', async () => {
    const { springForceN: _, ...missing } = INPUT;
    void _;
    for (const bad of [missing, { ...INPUT, extra: 1 }, { ...INPUT, mu: Infinity }, { ...INPUT, discsDrivingSide: 1.5 }, { ...INPUT, clutch: 'belt' }, { ...INPUT, springForceN: '3200' }]) {
      expect(clutchRun.model.validate(bad as never).ok).toBe(false);
      await expect(clutchRun.run(bad as never)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });

  it('refuses a snapshot of another model or with other solver settings', async () => {
    const run = await clutchRun.run(INPUT);
    for (const change of [{ modelId: 'other' }, { modelVersion: '9.0.0' }, { solverConfig: {} }])
      expect(clutchRun.model.solve({ ...run.input, ...change }).status).toBe('unsupported');
  });

  it('a long slip is queried, and a time past the run is refused by the model', async () => {
    const slow = await clutchRun.run({ ...INPUT, slip: { ...SLIP, inertiaDrivingKgM2: 100, inertiaDrivenKgM2: 100, speedDrivingRadPerS: 2000, slipTorque: 'given', slipTorqueNm: 1e-6 } });
    expect(clutchRun.model.query(slow, 1e9).status).toBe('valid');
    const quick = await clutchRun.run({ ...INPUT, slip: SLIP });
    expect(clutchRun.model.query(quick, 100)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f04.time-out-of-range' }] });
  });
});

describe('F04 sizing runs', () => {
  for (const { name, c, input } of sizeCases) {
    it(`${name}: ${c.expectedStatus.status}`, async () => {
      const value = input as unknown as F04SizeInput;
      const run = await sizeRun.run(value);
      expect(run.result).toEqual(size(value));
      expect(run.result.status).toBe(c.expectedStatus.status);
    });
  }

  it('keep a record of their own, apart from the clutch case', async () => {
    const a = await sizeRun.run(SIZE);
    expect(a.runId).toBe(hash(a.input));
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'f04-friction-clutch-sizing', parametersSI: SIZE, solverConfig: { assumption: 'uniform wear', modelF03: '0.1.0' } });
    expect((await sizeRun.run({ ...SIZE, pairs: 4 })).runId).not.toBe(a.runId);
  });

  it('refuse what the model refuses, with no partial result', async () => {
    for (const bad of [{ ...SIZE, mu: 0 }, { ...SIZE, radiusRatio: 1 }, { ...SIZE, pairs: 2.5 }, { ...SIZE, extra: 1 }]) {
      expect(sizeRun.model.validate(bad as never).ok).toBe(false);
      await expect(sizeRun.run(bad as never)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
});

describe('F04: a recorded run is accepted by its own model', () => {
  it('a clutch case goes back into the model’s own solve', async () => {
    const run = await clutchRun.run({ ...INPUT, slip: SLIP });
    expect(run.input.solverConfig).toEqual({ modelF03: '0.1.0' });
    // As a saved file gives it back.
    const saved = JSON.parse(JSON.stringify(run.input)) as typeof run.input;
    expect(solve(saved)).toEqual(run.result);
    for (const solverConfig of [{}, { modelF03: '0.1.0', other: 1 }, { modelF03: '9.9.9' }]) expect(solve({ ...saved, solverConfig }).status).toBe('unsupported');
  });
  it('a sizing record goes back into its own model', async () => {
    const run = await sizeRun.run(SIZE);
    expect(run.input.solverConfig).toEqual({ assumption: 'uniform wear', modelF03: '0.1.0' });
    const saved = JSON.parse(JSON.stringify(run.input)) as typeof run.input;
    expect(sizeRun.model.solve(saved)).toEqual(run.result);
    for (const solverConfig of [{}, { modelF03: '0.1.0' }, { assumption: 'uniform wear', modelF03: '9.9.9' }]) expect(sizeRun.model.solve({ ...saved, solverConfig }).status).toBe('unsupported');
  });
});
