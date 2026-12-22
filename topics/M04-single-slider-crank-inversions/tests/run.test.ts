// M04 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference-frame.json';
import { queryAt, runOf } from '../model';
import { crankChoicesMm, inputOf } from '../TrySliderCrank';
import { sliderCrankPositionRun } from '../run';
import { metadata } from '../topic';

const { model } = sliderCrankPositionRun, DEG = Math.PI / 180;
const input = (r: number, l: number, e = 0, branch = 1) => ({ crankM: r, rodM: l, offsetM: e, branch });
const own = (r: number, l: number, e = 0, branch = 1) => ({ r, l, e, branch: branch as 1 | -1 });
const INPUT = input(0.04, 0.14), OUTSIDE = 'The inputs are outside the range of the model.';

describe('M04 run outputs equal the direct model call', () => {
  for (const p of reference.poses) it(`reference pose ${p.id}`, async () => {
    const q = model.query(await sliderCrankPositionRun.run(input(p.r, p.l, p.e, p.b)), p.qDeg * DEG);
    expect(q.status).toBe(p.status); expect(q.data).toEqual(queryAt(own(p.r, p.l, p.e, p.b), p.qDeg * DEG));
    if (p.x === undefined) expect(q.data).not.toHaveProperty('x');
    else { expect(q.diagnostics).toEqual([]); expect(q.data!.x!).toBeCloseTo(p.x, 10); }
  });
  it('the engines of the Experiment turn fully, with a stroke of twice the crank', async () => {
    for (const mm of crankChoicesMm) {
      const x = inputOf(mm), { result } = await sliderCrankPositionRun.run(input(x.r, x.l, x.e, x.branch));
      expect(result).toEqual({ status: 'valid', data: { coordinate: 'crank angle', unitSI: 'rad', intervals: [{ minSI: 0, maxSI: 2 * Math.PI, includeMin: true, includeMax: true }], events: [], periodic: true, results: runOf(x) }, diagnostics: [] });
      expect(result.data!.results!.stroke).toBeCloseTo((2 * mm) / 1000, 14);
    }
  });
});

describe('M04 statuses', () => {
  it('a crank that may not turn fully is event-limited, and the record says that the model gives no intervals', async () => {
    const run = await sliderCrankPositionRun.run(input(0.1, 0.06));
    expect(run.result.status).toBe('event-limited');
    expect(run.result.data).toEqual({ coordinate: 'crank angle', unitSI: 'rad', results: { classification: 'event-limited' } });
    expect(run.result.diagnostics).toMatchObject([{ code: 'intervals-not-reported', fields: ['intervals', 'events', 'periodic'] }]);
    const tangent = model.query(run, Math.asin(0.6)), beyond = model.query(run, Math.PI / 2);
    expect(tangent.status).toBe('event-limited'); expect(tangent.diagnostics[0]!.code).toBe('tangent');
    expect(tangent.data).toEqual(queryAt(own(0.1, 0.06), Math.asin(0.6))); expect(tangent.data!.x!).toBeCloseTo(0.08, 12);
    expect(beyond.status).toBe('infeasible'); expect(beyond.data).toEqual(queryAt(own(0.1, 0.06), Math.PI / 2)); expect(beyond.data).not.toHaveProperty('x'); expect(beyond.data).not.toHaveProperty('B');
    expect(beyond.diagnostics[0]!.message).toBe('The rod cannot reach the guide line at this crank angle.');
    expect(model.query(run, 0.2).status).toBe('valid');
  });
  it('a guide out of reach is infeasible, with no numbers for the run or for any angle', async () => {
    const run = await sliderCrankPositionRun.run(input(0.02, 0.04, 0.08));
    expect(run.result).toEqual({ status: 'infeasible', diagnostics: [{ code: 'infeasible', message: 'The rod cannot reach the guide line at any crank angle.', fields: ['parametersSI'] }] });
    expect(model.query(run, 1)).toEqual(run.result);
  });
  it('refuses an angle outside 0 to 2 pi', async () => {
    const run = await sliderCrankPositionRun.run(INPUT);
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
    name: 'slider-crank', adapter: sliderCrankPositionRun, input: INPUT, changed: { crankM: 0.03, rodM: 0.15, offsetM: 0.01, branch: -1 },
    identity: { topicId: 'M04', modelId: 'slider-crank-position', modelVersion: metadata.modelApiVersion, conventionId: 'M04-xy-ccw-v1' }, units: { crankM: 'm', rodM: 'm', offsetM: 'm', branch: '1' },
    outside: [input(0.01, 0.14), input(0.04, 0.31), input(0.04, 0.14, 0.09), input(0.04, 0.14, 0, 0)].map((p) => [p, OUTSIDE]),
  },
];
describe.each(RECORDS)('M04 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
