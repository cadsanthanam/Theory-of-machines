// M06 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference.json';
import { locusOf, oldhamAt, oldhamOrbit, trammelAt, yokeAt } from '../model';
import { oldhamRun, trammelRun, yokeRun } from '../run';
import { metadata } from '../topic';

const DEG = Math.PI / 180, OUTSIDE = 'The inputs are outside the range of the model.';
const whole = (coordinate: string, results: unknown) => ({ status: 'valid', data: { coordinate, unitSI: 'rad', intervals: [{ minSI: 0, maxSI: 2 * Math.PI, includeMin: true, includeMax: true }], events: [], periodic: true, results }, diagnostics: [] });
type Row = { id: string; model: string; qDeg: number; a?: number; b?: number; r?: number; e?: number; P?: number[]; X?: number; C?: number[] };

describe('M06 run outputs equal the direct model call and agree with the independent reference', () => {
  for (const p of reference.poses as Row[]) it(`${p.model} ${p.id} at ${p.qDeg} degrees`, async () => {
    const q = p.qDeg * DEG;
    if (p.model === 'trammel') {
      const x = { a: p.a!, b: p.b! }, run = await trammelRun.run({ pointToBM: x.a, pointToAM: x.b }), got = trammelRun.model.query(run, q);
      expect(run.result).toEqual(whole('turning angle of the bar', { locus: locusOf(x) }));
      expect(got).toEqual({ status: 'valid', data: trammelAt(x, q), diagnostics: [] }); expect(got.data!.P![0]).toBeCloseTo(p.P![0]!, 12); expect(got.data!.P![1]).toBeCloseTo(p.P![1]!, 12);
    } else if (p.model === 'yoke') {
      const run = await yokeRun.run({ crankM: p.r! }), got = yokeRun.model.query(run, q);
      expect(run.result).toEqual(whole('crank angle', { strokeM: 2 * p.r! }));
      expect(got).toEqual({ status: 'valid', data: yokeAt({ r: p.r! }, q), diagnostics: [] }); expect(got.data!.X!).toBeCloseTo(p.X!, 12);
    } else {
      const run = await oldhamRun.run({ offsetM: p.e! }), got = oldhamRun.model.query(run, q);
      expect(run.result).toEqual(whole('shaft angle', { orbit: oldhamOrbit({ e: p.e! }) }));
      expect(got).toEqual({ status: 'valid', data: oldhamAt({ e: p.e! }, q), diagnostics: [] }); expect(got.data!.C![0]).toBeCloseTo(p.C![0]!, 12);
    }
  });
  it('refuses an angle outside 0 to 2 pi', async () => {
    const run = await yokeRun.run({ crankM: 0.025 });
    for (const x of [-0.1, 7, NaN]) { const q = yokeRun.model.query(run, x); expect(q.status).toBe('invalid-input'); expect(q).not.toHaveProperty('data'); }
  });
});
const identity = (modelId: string) => ({ topicId: 'M06', modelId, modelVersion: metadata.modelApiVersion, conventionId: 'M06-xy-ccw-v1' });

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
    name: 'elliptical trammel', adapter: trammelRun, input: { pointToBM: 0.06, pointToAM: 0.03 }, changed: { pointToBM: 0.03, pointToAM: 0.06 }, identity: identity('elliptical-trammel-position'), units: { pointToBM: 'm', pointToAM: 'm' },
    outside: [[{ pointToBM: 0.13, pointToAM: 0.03 }, OUTSIDE], [{ pointToBM: 0.06, pointToAM: -0.01 }, OUTSIDE], [{ pointToBM: 0.002, pointToAM: 0.002 }, OUTSIDE]],
  },
  { name: 'Scotch yoke', adapter: yokeRun, input: { crankM: 0.025 }, changed: { crankM: 0.035 }, identity: identity('scotch-yoke-position'), units: { crankM: 'm' }, outside: [[{ crankM: 0.004 }, OUTSIDE], [{ crankM: 0.121 }, OUTSIDE]] },
  { name: 'Oldham coupling', adapter: oldhamRun, input: { offsetM: 0.02 }, changed: { offsetM: 0 }, identity: identity('oldham-coupling-position'), units: { offsetM: 'm' }, outside: [[{ offsetM: 0.041 }, OUTSIDE], [{ offsetM: -0.01 }, OUTSIDE]] },
];
describe.each(RECORDS)('M06 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
