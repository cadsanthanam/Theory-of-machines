// D10 run adapter (master S2): the model's own numbers, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import file from '../draft/fixtures.json';
import { d10Query, d10Run } from '../model';
import type { D10Params, D10Query, D10Run } from '../model';
import { dynamicLinkForcesRun as adapter } from '../run';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, { value: number }> };
const fixtures = file.fixtures as unknown as Fixture[];
const paramsOf = (id: string): D10Params => {
  const { query: _query, ...params } = fixtures.find((f) => f.id === id)!.inputs; void _query;
  return params as unknown as D10Params;
};
const PRESET = paramsOf('D10-F2');

describe('D10 runs', () => {
  for (const id of ['D10-F2', 'D10-F3', 'D10-F4', 'D10-F8-1', 'D10-F10']) it(`${id}: the run and each query are the model's answers`, async () => {
    const params = paramsOf(id), run = await adapter.run(params), direct = d10Run(params);
    expect(run.result.status).toBe(direct.status);
    expect(run.result.diagnostics).toEqual(direct.diagnostics);
    const data = run.result.data!;
    expect(data.results).toEqual(direct.data);
    expect(data.periodic).toBe(true);
    expect(data.intervals).toEqual([{ minSI: 0, maxSI: 2 * Math.PI, includeMin: true, includeMax: true }]);
    expect(data.events).toEqual((direct.data as D10Run).turn.rockerStopsRad.map((atSI) => ({ atSI, kind: 'rocker-stop' })));
    for (const theta of [0, 1, Math.PI / 2, 2 * Math.PI]) expect(adapter.model.query(run, theta)).toEqual(d10Query((direct.data as D10Run), theta));
  });
  it('a query gives the torque of the reference at the preset angle', async () => {
    const q = adapter.model.query(await adapter.run(PRESET), Math.PI / 2);
    expect((q.data as D10Query).torqueNm).toBeCloseTo(fixtures.find((f) => f.id === 'D10-F2')!.expected.T!.value, 9);
  });
  it('a turn that cannot go all the way round stops at its last good angle', async () => {
    const params: D10Params = { ...PRESET, crankM: 0.05, couplerM: 0.04, rockerM: 0.03, frameM: 0.1, couplerInertiaKgM2: 2e-5, rockerInertiaKgM2: 2e-5 };
    const run = await adapter.run(params), direct = d10Run(params);
    expect(direct.status).toBe('event-limited');
    expect(run.result.status).toBe('event-limited');
    expect(run.result.diagnostics).toEqual(direct.diagnostics);
    expect(run.result.data!.periodic).toBe(false);
    expect(run.result.data!.intervals).toEqual([{ minSI: 0, maxSI: (direct.data as D10Run).turn.lastGoodAngleRad, includeMin: true, includeMax: true }]);
    expect(adapter.model.query(run, Math.PI).status).toBe('infeasible');
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await adapter.run(PRESET), b = await adapter.run(Object.fromEntries(Object.entries(PRESET).reverse()) as unknown as D10Params);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: metadata.id, modelId: 'd10-four-bar-inverse-dynamics', modelVersion: metadata.modelApiVersion, conventionId: 'D10-forces-v1', parametersSI: PRESET });
    expect(a.input.solverConfig).toMatchObject({ modelK01: '0.1.0', modelK05: '0.1.0', modelM03: '0.1.0' });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input the model lets vary', async () => {
    const changed: Partial<D10Params> = {
      crankM: 0.031, couplerM: 0.061, rockerM: 0.071, frameM: 0.081, crankSpeedRadPerS: 50, crankMassKg: 0.2, couplerMassKg: 0.3,
      couplerInertiaKgM2: 5e-5, rockerMassKg: 0.3, rockerInertiaKgM2: 9e-5, plane: 'vertical', rockerLoadCoupleNm: -1.5,
    };
    const ids = new Set([(await adapter.run(PRESET)).runId]);
    for (const [key, value] of Object.entries(changed)) ids.add((await adapter.run({ ...PRESET, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(changed).length);
  });
  it('refuses bad inputs with no partial result', async () => {
    const { crankM: _, ...missing } = PRESET; void _;
    for (const bad of [{ ...PRESET, couplerMassKg: -1 }, { ...PRESET, crankSpeedRadPerS: Infinity }, { ...PRESET, plane: 'sloping' }, { ...PRESET, branch: -1 },
      { ...PRESET, couplerInertiaKgM2: 1 }, { ...PRESET, crankM: '0.03' }, missing, { ...PRESET, extra: 1 }]) {
      const checked = adapter.model.validate(bad);
      expect(checked.ok, JSON.stringify(bad)).toBe(false);
      expect(checked).not.toHaveProperty('value');
      await expect(adapter.run(bad as unknown as D10Params)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses the snapshot of another model or another solver setting, and an angle outside the turn', async () => {
    const input = adapter.snapshot(PRESET);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'D01' }, { ...input, solverConfig: { method: 'other' } }]) expect(adapter.model.solve(other as Snapshot<D10Params>).status).toBe('unsupported');
    expect(adapter.model.query(await adapter.run(PRESET), 7).status).toBe('invalid-input');
  });
  it('a recorded run, saved and read back, is accepted by its own model; other solver settings are refused', async () => {
    for (const params of [PRESET, paramsOf('D10-F10'), { ...PRESET, crankM: 0.05, couplerM: 0.04, rockerM: 0.03, frameM: 0.1, couplerInertiaKgM2: 2e-5, rockerInertiaKgM2: 2e-5 }]) {
      const run = await adapter.run(params);
      const saved = JSON.parse(JSON.stringify(run.input)) as Snapshot<D10Params>;
      expect(adapter.model.solve(saved)).toEqual(run.result);
    }
    const input = adapter.snapshot(PRESET);
    for (const solverConfig of [{}, { ...input.solverConfig, extra: 1 }, { ...input.solverConfig, modelK05: '9.9.9' }])
      expect(adapter.model.solve({ ...input, solverConfig } as Snapshot<D10Params>).status, JSON.stringify(solverConfig)).toBe('unsupported');
  });
});
