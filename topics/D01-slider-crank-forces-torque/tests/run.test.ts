// D01 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { d01ForcesAt, d01Run } from '../model';
import type { D01Params } from '../model';
import { sliderCrankForcesRun as adapter } from '../run';
import { metadata } from '../topic';

const RIG: D01Params = { crankRadiusM: 0.04, rodLengthM: 0.14, reciprocatingMassKg: 0.8, crankSpeedRadS: 100, strokeElevationDeg: 0, gasLoad: { kind: 'force', towardShaftN: 1200 } };
const engines = (file.fixtures as unknown as { id: string; inputs: Record<string, unknown> }[])
  .filter((c) => ['D01-F1-000', 'D01-F3', 'D01-F4', 'D01-F11', 'D01-F26'].includes(c.id))
  .map((c) => { const { crankAngleRad: _, ...params } = c.inputs; void _; return { id: c.id, params: params as unknown as D01Params }; });
const resultsOf = (p: D01Params) => d01Run(p).data!;

describe('D01 runs', () => {
  it('covers a force, two pressure and a two-turn load', () => { expect(engines.map((e) => (e.params.gasLoad as { kind: string }).kind).sort()).toEqual(['double-acting', 'force', 'force', 'per-half-turn', 'single-acting']); });
  for (const { id, params } of engines) it(`${id}: the run and each query are the model's answers`, async () => {
    const run = await adapter.run(params), direct = d01Run(params);
    expect(run.result.status).toBe(direct.status);
    expect(run.result.diagnostics).toEqual(direct.diagnostics);
    const data = run.result.data!;
    expect(data.results).toEqual(direct.data);
    expect(data.periodic).toBe(true);
    expect(data.intervals).toEqual([{ minSI: 0, maxSI: direct.data!.cycleSpanRad!, includeMin: true, includeMax: true }]);
    for (const theta of [0, 1, 3.5, direct.data!.cycleSpanRad!]) expect(adapter.model.query(run, theta)).toEqual(d01ForcesAt(params, theta));
  });
  it('a two-turn gas cycle sweeps two turns', async () => {
    const run = await adapter.run({ ...RIG, gasLoad: { kind: 'per-half-turn', towardShaftN: [1200, 0, -100, 50] } });
    expect(run.result.data!.intervals![0]!.maxSI).toBeCloseTo(4 * Math.PI, 12);
    expect(adapter.model.query(run, 3 * Math.PI).status).toBe('valid');
    expect(adapter.model.query(run, 5 * Math.PI)).toMatchObject({ status: 'invalid-input' });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(RIG), b = await adapter.run(Object.fromEntries(Object.entries(RIG).reverse()) as unknown as D01Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd01-slider-crank-forces', modelVersion: metadata.modelApiVersion, conventionId: 'D-xy-ccw-v1', parametersSI: RIG });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input', async () => {
    const changed: D01Params = { crankRadiusM: 0.05, rodLengthM: 0.15, reciprocatingMassKg: 1, crankSpeedRadS: 50, strokeElevationDeg: 90, gasLoad: { kind: 'force', towardShaftN: 1000 } };
    const ids = new Set([(await adapter.run(RIG)).runId]);
    for (const [key, value] of Object.entries(changed)) ids.add((await adapter.run({ ...RIG, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(changed).length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { crankRadiusM: _, ...missing } = RIG; void _;
    for (const bad of [{ ...RIG, crankRadiusM: 0.5 }, { ...RIG, rodLengthM: 0.04 }, { ...RIG, crankSpeedRadS: Infinity }, { ...RIG, strokeElevationDeg: 45 }, { ...RIG, reciprocatingMassKg: '1' }, missing, { ...RIG, extra: 1 }]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as D01Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(RIG);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D02' }, { ...input, solverConfig: { method: 'other' } }]) expect(adapter.model.solve(other as Snapshot<D01Params>).status).toBe('unsupported');
  });
  it('the settings match the reference engine', () => { expect(resultsOf(RIG).strokeM).toBeCloseTo(2 * RIG.crankRadiusM, 12); });
});

describe('D01: a recorded run is accepted by its own model', () => {
  it('takes back the snapshot it wrote, with the settings the specification names', async () => {
    const run = await adapter.run(RIG);
    expect(run.input.solverConfig).toEqual({ curveStepDeg: 1, extremaGrid: 3600, goldenMaxIter: 200, modelM04: '0.1.0', modelK02: '0.2.0', modelK06: '0.1.0' });
    // As a saved file gives it back.
    const saved = JSON.parse(JSON.stringify(run.input)) as typeof run.input;
    expect(adapter.model.solve(saved)).toEqual(run.result);
    for (const solverConfig of [{}, { ...saved.solverConfig, method: 'closed form' }, { ...saved.solverConfig, modelK02: '9.9.9' }]) expect(adapter.model.solve({ ...saved, solverConfig }).status).toBe('unsupported');
  });
});
