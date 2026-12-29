// D06 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { D06_PRESET, d06Query, d06Run } from '../model';
import type { D06Params, D06Run } from '../model';
import { pressRun as adapter } from '../run';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown> };
const kept = ['operation', 'pulseShape', 'cycleTimeS', 'flywheelTurnsPerCycle', 'motor', 'inertiaKgM2', 'speed'];
const inputs = (id: string): D06Params => Object.fromEntries(Object.entries((file.fixtures as unknown as Fixture[]).find((c) => c.id === 'D06-' + id)!.inputs).filter(([k]) => kept.includes(k))) as unknown as D06Params;

describe('D06 runs', () => {
  for (const id of ['preset', 'F2', 'F25', 'F28'])
    it(`${id}: the run and each query are the model's answers`, async () => {
      const params = id === 'preset' ? D06_PRESET : inputs(id), run = await adapter.run(params), direct = d06Run(params);
      expect(run.result.status).toBe('valid');
      expect(run.result.diagnostics).toEqual(direct.diagnostics);
      const data = run.result.data!, results = direct.data as D06Run;
      expect(data.results).toEqual(results);
      const span = (results.cycleAngleRad as { valueSI: number }).valueSI;
      expect(data.periodic).toBe(true);
      expect(data.intervals).toEqual([{ minSI: 0, maxSI: span, includeMin: true, includeMax: true }]);
      for (const theta of [0, 1, 3.5, span]) expect(adapter.model.query(run, theta)).toEqual(d06Query(results, theta));
    });
  for (const id of ['F3', 'F16', 'F23'])
    it(`${id}: a flywheel that stops is recorded with a range that ends at the stall`, async () => {
      const params = inputs(id), run = await adapter.run(params), results = d06Run(params).data as D06Run;
      expect(run.result).toMatchObject({ status: 'event-limited' });
      expect(run.result.diagnostics.map((d) => d.code)).toContain('D06.stall');
      expect(run.result.data!.results).toEqual(results);
      expect(run.result.data!.periodic).toBe(false);
      const stall = (results.stallAngleRad as { valueSI: number }).valueSI;
      expect(run.result.data!.intervals).toEqual([{ minSI: 0, maxSI: stall, includeMin: true, includeMax: true }]);
      expect(run.result.data!.events).toEqual([{ atSI: stall, kind: 'stall' }]);
      for (const theta of [0, stall / 2]) expect(adapter.model.query(run, theta)).toEqual(d06Query(results, theta));
    });
  it('a motor too small keeps the energy and power figures and covers no angle', async () => {
    const run = await adapter.run(inputs('F4'));
    expect(run.result).toMatchObject({ status: 'infeasible', diagnostics: [{ code: 'D06.motor-too-small' }] });
    expect(run.result.data!.results).toEqual(d06Run(inputs('F4')).data);
    expect(run.result.data!.intervals).toEqual([]);
    expect(adapter.model.query(run, 1).status).toBe('infeasible');
  });
  it('a case without a flywheel is recorded with no range', async () => {
    const run = await adapter.run({ ...D06_PRESET, inertiaKgM2: undefined } as unknown as D06Params).catch(() => null);
    // An entry left undefined is not a plain value, so it is left out of the object instead.
    expect(run).toBeNull();
    const rest = Object.fromEntries(Object.entries(D06_PRESET).filter(([k]) => k !== 'inertiaKgM2')) as unknown as D06Params;
    const plain = await adapter.run(rest);
    expect(plain.result.status).toBe('valid');
    expect(plain.result.data!.intervals).toEqual([]);
    expect(adapter.model.query(plain, 1)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'D06.no-flywheel' }] });
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(D06_PRESET), b = await adapter.run(Object.fromEntries(Object.entries(D06_PRESET).reverse()) as unknown as D06Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd06-intermittent-machine', modelVersion: metadata.modelApiVersion, conventionId: 'D-xy-ccw-v1', parametersSI: D06_PRESET });
    expect(a.input.solverConfig).toMatchObject({ spareRelTol: 1e-9, plotStepDeg: 1, modelD02: '0.1.0', modelD03: '0.1.0' });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with the inertia, the motor and the plate', async () => {
    const ids = new Set([(await adapter.run(D06_PRESET)).runId]);
    for (const other of [{ ...D06_PRESET, inertiaKgM2: 30 }, { ...D06_PRESET, motor: { kind: 'steady-torque', powerW: 1000 } } as D06Params, inputs('F12')]) ids.add((await adapter.run(other)).runId);
    expect(ids.size).toBe(4);
  });
  it('refuses bad inputs and a timed operation with no partial result', async () => {
    for (const bad of [{}, { ...D06_PRESET, extra: 1 }, { ...D06_PRESET, inertiaKgM2: 0 }, { ...D06_PRESET, cycleTimeS: Infinity }, { ...D06_PRESET, motor: { kind: 'wind' } }, inputs('F5'), inputs('F29')]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as D06Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('gives no result for a pairing the model does not cover', async () => {
    const run = await adapter.run(inputs('F7'));
    expect(run.result).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'D06.mixed-schedule' }] });
    expect(run.result.data).toBeUndefined();
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = adapter.snapshot(D06_PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D03' }, { ...input, solverConfig: { ...input.solverConfig, spareRelTol: 1e-6 } }]) expect(adapter.model.solve(other as Snapshot<D06Params>).status).toBe('unsupported');
  });
  it('a recorded run, saved and read back, is accepted by its own model; other solver settings are refused', async () => {
    for (const params of [D06_PRESET, inputs('F3'), inputs('F4'), inputs('F7')]) {
      const run = await adapter.run(params);
      const saved = JSON.parse(JSON.stringify(run.input)) as Snapshot<D06Params>;
      expect(adapter.model.solve(saved)).toEqual(run.result);
    }
    const input = adapter.snapshot(D06_PRESET);
    for (const solverConfig of [{}, { ...input.solverConfig, extra: 1 }, { ...input.solverConfig, modelD03: '9.9.9' }])
      expect(adapter.model.solve({ ...input, solverConfig } as Snapshot<D06Params>).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
