// M03 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import fixtures from './fixtures.json';
import { encodeCase, inputOf, lengthSets } from '../experimentCase';
import { queryAt, runOf } from '../model';
import type { FourBarInput } from '../model';
import { fourBarPositionRun, runInputOf } from '../run';

const { model } = fourBarPositionRun;
const INPUT = { lengthsSI: [0.055, 0.025, 0.06, 0.04], groundIndex: 1, inputIndex: 2, branch: 1, couplerU: 0.5, couplerV: 0 };
const direct = (p: typeof INPUT): FourBarInput => ({ lengthsMm: p.lengthsSI.map((l) => Math.round(l * 1000)) as unknown as FourBarInput['lengthsMm'], groundIndex: p.groundIndex, inputIndex: p.inputIndex, branch: p.branch as 1 | -1, couplerU: p.couplerU, couplerV: p.couplerV });

describe('M03 runs of the independent fixtures', () => {
  for (const fx of fixtures.fixtures) it(`${fx.id}: status, range and pose`, async () => {
    const input = fx.input as typeof INPUT, e = fx.expected as unknown as { runStatus: string; classification: string; domain?: { intervals: number[][] }; query?: { status: string; B?: number[] } };
    if (e.runStatus === 'invalid-input') { await expect(fourBarPositionRun.run(input)).rejects.toMatchObject({ status: 'invalid-input' }); return; }
    const run = await fourBarPositionRun.run(input), q = model.query(run, fx.thetaRad), own = queryAt(direct(input), fx.thetaRad);
    expect(run.result.status).toBe(e.runStatus);
    expect(q.status).toBe(e.query?.status ?? 'infeasible'); expect(q.status).toBe(own.status);
    if (run.result.status === 'infeasible') { expect(run.result).not.toHaveProperty('data'); expect(run.result.diagnostics[0]).toMatchObject({ code: e.classification, message: runOf(direct(input)).reason }); return; }
    expect(run.result.data!.results).toEqual(runOf(direct(input)));
    run.result.data!.intervals!.forEach((v, i) => { expect(v.minSI).toBeCloseTo(e.domain!.intervals[i]![0]!, 12); expect(v.maxSI).toBeCloseTo(e.domain!.intervals[i]![1]!, 12); });
    if (q.status === 'valid' || q.status === 'event-limited') {
      expect(q.data).toEqual(own); expect(q.data!.B![0] / 1000).toBeCloseTo(e.query!.B![0]!, 12);
      expect(q.diagnostics.map((d) => d.code)).toEqual(q.status === 'valid' ? [] : ['links-in-line']);
    } else { expect(q).not.toHaveProperty('data'); expect(q.diagnostics[0]!.message.length).toBeGreaterThan(10); }
  });
  it('the fixtures reach every status of a query but singular, which lies beside an event', async () => {
    const fx = fixtures.fixtures.find((f) => f.id === 'M03-V021')!, run = await fourBarPositionRun.run(fx.input as typeof INPUT);
    expect(new Set(fixtures.fixtures.map((f) => (f.expected as { query?: { status: string } }).query?.status))).toEqual(new Set(['valid', 'event-limited', 'infeasible', 'underdetermined', undefined]));
    const q = model.query(run, runOf(direct(fx.input as typeof INPUT)).domain!.beta - 5e-11);
    expect(q.status).toBe('singular'); expect(q).not.toHaveProperty('data');
  });
});

describe('M03 one identity for a case link and its run', () => {
  it('the snapshot of a run is the envelope of the case link, for all twelve cases of the Experiment', async () => {
    const ids = new Set<string>();
    for (const set of lengthSets) for (const ground of [1, 2, 3, 4]) {
      const run = await fourBarPositionRun.run(runInputOf(inputOf(set.mm, ground)));
      expect(canonicalJson(run.input)).toBe(Buffer.from(encodeCase({ setId: set.id, ground }), 'base64url').toString('utf8'));
      ids.add(run.runId);
    }
    expect(ids.size).toBe(12);
  });
  it('a value within rounding of its grid step is recorded as that step (topic SSOT 2.2)', async () => {
    const near = { ...INPUT, lengthsSI: [0.055, 0.025, 0.06, 0.04 + 5e-13], couplerU: 0.1 + 0.2 + 0.2, couplerV: -0 }, run = await fourBarPositionRun.run(near);
    expect(run.input.parametersSI).toEqual(INPUT); expect(run.runId).toBe((await fourBarPositionRun.run(INPUT)).runId);
    expect((await fourBarPositionRun.run({ ...INPUT, couplerU: 0.15000000000000002 })).input.parametersSI.couplerU).toBe(0.15);
  });
  it('refuses an angle outside 0 to 2 pi', async () => {
    const run = await fourBarPositionRun.run(INPUT);
    for (const x of [-0.1, 7, NaN]) { const q = model.query(run, x); expect(q.status).toBe('invalid-input'); expect(q).not.toHaveProperty('data'); }
  });
});

/** What every run record of master S2 must do, whatever the model. */
interface Adapter {
  run(p: unknown): Promise<{ runId: string; input: { solverConfig: Record<string, unknown>; parametersSI: unknown }; result: unknown }>;
  snapshot(p: unknown): Record<string, unknown>;
  source(p: unknown): { parameters: Record<string, { unitSI: string }>; solver: Record<string, { value: unknown }> };
  model: { validate(p: unknown): { ok: boolean; diagnostics?: { message: string }[] }; solve(s: unknown): { status: string; diagnostics: { message: string }[] } };
}
interface Record_ { name: string; adapter: unknown; input: object; changed: object; identity: object; units: Record<string, string>; outside: [object, string][] }
const RECORDS: Record_[] = [
  {
    name: 'four-bar', adapter: fourBarPositionRun, input: INPUT, changed: { lengthsSI: [0.056, 0.025, 0.06, 0.04], groundIndex: 3, inputIndex: 4, branch: -1, couplerU: 0.55, couplerV: 0.05 },
    identity: { topicId: 'M03', modelId: fixtures.modelId, modelVersion: fixtures.modelVersion, conventionId: fixtures.conventionId, solverConfig: { sampleStepRad: Math.PI / 180 } },
    units: { lengthsSI: 'm', groundIndex: '1', inputIndex: '1', branch: '1', couplerU: '1', couplerV: '1' },
    outside: [
      ...[[0.0555, 0.025, 0.06, 0.04], [0.009, 0.025, 0.06, 0.04], [0.301, 0.025, 0.06, 0.04], [0.055, 0.025, 0.06], [55, 25, 60, 40]].map((lengthsSI): [object, string] => [{ ...INPUT, lengthsSI }, 'lengths must be four whole millimetres from 10 to 300']),
      [{ ...INPUT, lengthsSI: [0.055, '0.025', 0.06, 0.04] }, 'Every input must be a finite number.'],
      [{ ...INPUT, groundIndex: 5 }, 'link numbers must be 1 to 4'], [{ ...INPUT, inputIndex: 3 }, 'the input must be a link next to the fixed link'], [{ ...INPUT, branch: 0 }, 'branch must be +1 or -1'],
      [{ ...INPUT, couplerU: 0.52 }, 'coupler u must be from -1 to 2 in steps of 0.05'], [{ ...INPUT, couplerV: 1.05 }, 'coupler v must be from -1 to 1 in steps of 0.05'],
    ],
  },
];
describe.each(RECORDS)('M03 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
  const adapter = a as Adapter;
  it('the same input gives the same run id, the SHA-256 of the snapshot, in any key order', async () => {
    const one = await adapter.run(input), two = await adapter.run(Object.fromEntries(Object.entries(structuredClone(input)).reverse()));
    expect(one.runId).toBe(createHash('sha256').update(canonicalJson(one.input), 'utf8').digest('hex'));
    expect(two.runId).toBe(one.runId); expect(two.result).toEqual(one.result);
    expect(Object.isFrozen(one.input.parametersSI)).toBe(true);
  });
  it('a different input gives a different run id, for every input', async () => {
    const seen = new Set([(await adapter.run(input)).runId]);
    expect(Object.keys(changed).sort()).toEqual(Object.keys(input).sort());
    for (const [key, value] of Object.entries(changed)) seen.add((await adapter.run({ ...input, [key]: value })).runId);
    expect(seen.size).toBe(1 + Object.keys(input).length);
  });
  it('records the declared model, version, convention and units, and refuses any other', async () => {
    const good = adapter.snapshot(input), source = adapter.source(input);
    expect(good).toMatchObject({ ...identity, schemaVersion: 1, parametersSI: input });
    expect(Object.fromEntries(Object.entries(source.parameters).map(([k, f]) => [k, f.unitSI]))).toEqual(units);
    expect(good.solverConfig).toEqual(Object.fromEntries(Object.entries(source.solver).map(([k, s]) => [k, s.value])));
    for (const other of [{ topicId: 'X' }, { modelId: 'other' }, { modelVersion: '9.9.9' }, { conventionId: 'other' }, { schemaVersion: 2 }, { solverConfig: {} }, { solverConfig: { ...(good.solverConfig as object), extra: 1 } }, { extra: 1 }]) {
      const refused = adapter.model.solve({ ...good, ...other });
      expect(refused.status, JSON.stringify(other)).toBe('unsupported'); expect(refused).not.toHaveProperty('data');
    }
  });
  it('refuses a wrong input with the reason of the model and no numbers, and makes no run', async () => {
    const good = adapter.snapshot(input), shape: [object, null][] = [
      ...Object.keys(input).flatMap((key) => [NaN, Infinity, '1', undefined, null].map((value): [object, null] => [{ ...input, [key]: value }, null])),
      [Object.fromEntries(Object.entries(input).slice(1)), null], [{ ...input, unknown: 1 }, null],
    ];
    for (const [bad, says] of [...shape, ...outside]) {
      const what = JSON.stringify(bad), checked = adapter.model.validate(bad), solved = adapter.model.solve({ ...good, parametersSI: bad });
      expect(checked.ok, what).toBe(false);
      expect(solved.status, what).toBe('invalid-input'); expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      if (says !== null) expect(solved.diagnostics[0]!.message, what).toBe(says);
      await expect(adapter.run(bad), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
});
