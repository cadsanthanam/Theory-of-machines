// D03 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { d03Query, d03Run } from '../model';
import type { D03Params, D03Run } from '../model';
import { flywheelSpeedRun as adapter } from '../run';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: unknown };
const inputs = (id: string) => (file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D03-' + id)!.inputs as D03Params;
const PRESET = inputs('F2a');

describe('D03 runs', () => {
  for (const id of ['F2a', 'F2b', 'F3', 'F7', 'F10', 'F11'])
    it(`${id}: the run and each query are the model's answers`, async () => {
      const params = inputs(id), run = await adapter.run(params), direct = d03Run(params);
      expect(run.result.status).toBe('valid');
      expect(run.result.diagnostics).toEqual(direct.diagnostics);
      const data = run.result.data!, results = direct.data as D03Run;
      expect(data.results).toEqual(results);
      const span = results.validIntervalRad![1];
      expect(data.periodic).toBe(true);
      expect(data.intervals).toEqual([{ minSI: 0, maxSI: span, includeMin: true, includeMax: true }]);
      for (const theta of [0, 1, 3.5, span]) expect(adapter.model.query(run, theta)).toEqual(d03Query(results, theta));
    });
  for (const id of ['F4', 'F4b', 'F12', 'F19', 'F25'])
    it(`${id}: a flywheel that stops is recorded with a range that ends at the stall`, async () => {
      const params = inputs(id), run = await adapter.run(params), direct = d03Run(params), results = direct.data as D03Run;
      expect(run.result).toMatchObject({ status: 'event-limited', diagnostics: [{ code: 'D03.stall' }] });
      expect(run.result.data!.results).toEqual(results);
      expect(run.result.data!.periodic).toBe(false);
      const [from, to] = results.validIntervalRad!, span = (results.energyRun as { cycleSpanRad: number }).cycleSpanRad;
      const covered = run.result.data!.intervals!.reduce((sum, i) => sum + i.maxSI - i.minSI, 0);
      expect(covered).toBeCloseTo(to - from, 9);
      for (const i of run.result.data!.intervals!) expect(i.maxSI).toBeLessThanOrEqual(span);
      expect(run.result.data!.events).toEqual([{ atSI: to <= span ? to : to - span, kind: 'stall' }]);
      for (const theta of [from, (from + Math.min(to, span)) / 2]) expect(adapter.model.query(run, theta)).toEqual(d03Query(results, theta));
    });
  it('a flywheel too light to have a running speed, and a flat refusal, give no result', async () => {
    const run = await adapter.run(inputs('F5'));
    expect(run.result).toMatchObject({ status: 'infeasible', diagnostics: [{ code: 'D03.no-running-speed' }] });
    expect(run.result.data).toBeUndefined();
    expect(adapter.model.query(run, 1).status).toBe('infeasible');
  });
  it('a ledger of areas is recorded with no range', async () => {
    const ledger = { curve: { kind: 'areas', signedAreasMm2: [320, -410, 280, -350, 490, -330], torqueScaleNmPerMm: 400, angleScaleRadPerMm: Math.PI / 36 } };
    const run = await adapter.run({ energy: ledger, inertiaKgM2: 5000, speed: { kind: 'midpoint', speedRadS: 30 } } as unknown as D03Params);
    expect(run.result.status).toBe('valid');
    expect(run.result.data!.intervals).toEqual([]);
    expect(run.result.data!.periodic).toBe(false);
    expect(adapter.model.query(run, 1)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'D03.no-speed-curve' }] });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as D03Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd03-flywheel-speed', modelVersion: metadata.modelApiVersion, conventionId: 'D-xy-ccw-v1', parametersSI: PRESET });
    expect(a.input.solverConfig).toMatchObject({ timeHalvings: 20, limitRelTol: 1e-12, plotStepDeg: 2, modelD02: '0.1.0' });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with the inertia, the speed and the curve', async () => {
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const other of [{ ...PRESET, inertiaKgM2: 30 }, { ...PRESET, speed: { kind: 'midpoint', speedRadS: 20 } } as D03Params, inputs('F11')]) ids.add((await adapter.run(other)).runId);
    expect(ids.size).toBe(4);
  });
  it('refuses bad inputs with no partial result', async () => {
    for (const bad of [{}, { ...PRESET, extra: 1 }, { ...PRESET, inertiaKgM2: 0 }, { ...PRESET, inertiaKgM2: Infinity }, { ...PRESET, speed: { kind: 'midpoint', speedRadS: 0 } }, { ...PRESET, energy: { curve: { kind: 'spline' } } }, { ...PRESET, speed: { kind: 'at-angle', angleRad: 7, speedRadS: 10 } }]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as D03Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D02' }, { ...input, solverConfig: { ...input.solverConfig, plotStepDeg: 1 } }]) expect(adapter.model.solve(other as Snapshot<D03Params>).status).toBe('unsupported');
  });
  it('a recorded run, saved and read back, is accepted by its own model; other solver settings are refused', async () => {
    for (const params of [PRESET, inputs('F4'), inputs('F5'), inputs('F11')]) {
      const run = await adapter.run(params);
      const saved = JSON.parse(JSON.stringify(run.input)) as Snapshot<D03Params>;
      expect(adapter.model.solve(saved)).toEqual(run.result);
    }
    const input = adapter.snapshot(PRESET);
    for (const solverConfig of [{}, { ...input.solverConfig, extra: 1 }, { ...input.solverConfig, modelD02: '9.9.9' }])
      expect(adapter.model.solve({ ...input, solverConfig } as Snapshot<D03Params>).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
