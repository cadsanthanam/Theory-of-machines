// M08 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference.json';
import { centreLine, landing, miss, offLine, pivotOf, turnAngle } from '../model';
import type { Blade, Pt } from '../model';
import { CASES } from '../station';
import { pegRun, pivotRun, runInputOf } from '../run';
import { metadata } from '../topic';

const m = (p: readonly number[]): Pt => [p[0]! / 1000, p[1]! / 1000];
const INPUT = runInputOf(CASES[0]!.blade), OUTSIDE = 'The marks A and B must be the same distance apart in both positions, and each mark must move.';
const PEG = { ...INPUT, pegXM: -0.02, pegYM: 0.015 };
/** One coordinate changed breaks the rigid blade, so both positions move along with it. */
const shifted = (dx1: number, dy1: number, dx2: number, dy2: number) => ({ ...INPUT, a1XM: INPUT.a1XM + dx1, b1XM: INPUT.b1XM + dx1, a1YM: INPUT.a1YM + dy1, b1YM: INPUT.b1YM + dy1, a2XM: INPUT.a2XM + dx2, b2XM: INPUT.b2XM + dx2, a2YM: INPUT.a2YM + dy2, b2YM: INPUT.b2YM + dy2 });

describe('M08 run outputs equal the direct model call and agree with the exact reference', () => {
  for (const [i, ref] of [reference.source, reference.tilt].entries()) it(`case ${i + 1} of the Experiment`, async () => {
    const b: Blade = CASES[i]!.blade, { result } = await pivotRun.run(runInputOf(b));
    expect([b.A1, b.B1, b.A2, b.B2]).toEqual([ref.A1, ref.B1, ref.A2, ref.B2].map(m));
    // the stored record is JSON, which has no negative zero
    expect(canonicalJson(result)).toBe(canonicalJson({ status: 'valid', data: { turnRad: turnAngle(b), centreLineA: centreLine(b.A1, b.A2), centreLineB: centreLine(b.B1, b.B2), pivot: pivotOf(b) }, diagnostics: [] }));
    expect(result.data!.pivot![0]).toBeCloseTo(ref.pivot[0]! / 1000, 12); expect(result.data!.pivot![1]).toBeCloseTo(ref.pivot[1]! / 1000, 12);
    expect(Math.cos(result.data!.turnRad!)).toBeCloseTo(ref.cos, 12);
    for (const t of ref.pegs) {
      const P = m(t.peg), run = await pegRun.run({ ...runInputOf(b), pegXM: P[0], pegYM: P[1] }), end = pegRun.model.query(run, 1);
      expect(canonicalJson(run.result.data!.results)).toBe(canonicalJson({ turnRad: turnAngle(b), miss: miss(b, P), offLineA: offLine(centreLine(b.A1, b.A2), P), offLineB: offLine(centreLine(b.B1, b.B2), P) }));
      expect(run.result.data!.results!.miss.A).toBeCloseTo(t.missA / 1000, 12); expect(end.data!.A![0]).toBeCloseTo(t.landA[0]! / 1000, 12); expect(end.data!.B![1]).toBeCloseTo(t.landB[1]! / 1000, 12);
      for (const share of [0, 0.25, 1]) expect(pegRun.model.query(run, share)).toEqual({ status: 'valid', data: landing(b, P, turnAngle(b) * share), diagnostics: [] });
    }
  });
});

describe('M08 statuses', () => {
  it('a blade that only slides: a valid run with the pivot left out and named', async () => {
    const slide = runInputOf({ A1: [0, 0], B1: [0, 0.03], A2: [0.02, 0], B2: [0.02, 0.03] }), { result } = await pivotRun.run(slide);
    expect(result.status).toBe('valid'); expect(result.data!.turnRad).toBe(0); expect(result.data).not.toHaveProperty('pivot');
    expect(result.diagnostics).toMatchObject([{ code: 'no-pivot', fields: ['pivot'] }]);
  });
  it('refuses a share of the turn outside 0 to 1', async () => {
    const run = await pegRun.run(PEG);
    for (const x of [-0.01, 1.01, NaN]) { const q = pegRun.model.query(run, x); expect(q.status).toBe('invalid-input'); expect(q).not.toHaveProperty('data'); }
  });
});
const BLADES = {
  a1XM: shifted(0.001, 0, 0, 0), b1XM: shifted(0.002, 0, 0, 0), a1YM: shifted(0, 0.001, 0, 0), b1YM: shifted(0, 0.002, 0, 0),
  a2XM: shifted(0, 0, 0.001, 0), b2XM: shifted(0, 0, 0.002, 0), a2YM: shifted(0, 0, 0, 0.001), b2YM: shifted(0, 0, 0, 0.002),
};
const bladeUnits = Object.fromEntries(Object.keys(INPUT).map((k) => [k, 'm']));
const identity = (modelId: string) => ({ topicId: 'M08', modelId, modelVersion: metadata.modelApiVersion, conventionId: 'M08-xy-ccw-v1' });
const wrong = (p: object): [object, string][] => [[{ ...p, b2XM: -0.031 }, OUTSIDE], [{ ...p, a2XM: INPUT.a1XM, a2YM: INPUT.a1YM, b2XM: INPUT.b1XM, b2YM: INPUT.b1YM }, OUTSIDE]];

/** What every run record of master S2 must do, whatever the model. */
interface Adapter {
  run(p: unknown): Promise<{ runId: string; input: { solverConfig: Record<string, unknown>; parametersSI: unknown }; result: unknown }>;
  snapshot(p: unknown): Record<string, unknown>;
  source(p: unknown): { parameters: Record<string, { unitSI: string }>; solver: Record<string, { value: unknown }> };
  model: { validate(p: unknown): { ok: boolean; diagnostics?: { message: string }[] }; solve(s: unknown): { status: string; diagnostics: { message: string }[] } };
}
interface Record_ { name: string; adapter: unknown; input: object; changed: object; identity: object; units: Record<string, string>; outside: [object, string][] }
const RECORDS: Record_[] = [
  // each entry of `changed` is a whole blade in which that coordinate differs
  { name: 'pivot', adapter: pivotRun, input: INPUT, changed: BLADES, identity: identity('two-position-pivot'), units: bladeUnits, outside: wrong(INPUT) },
  { name: 'peg trial', adapter: pegRun, input: PEG, changed: { ...BLADES, pegXM: { pegXM: 0.01 }, pegYM: { pegYM: 0.01 } }, identity: identity('two-position-peg-trial'), units: { ...bladeUnits, pegXM: 'm', pegYM: 'm' }, outside: wrong(PEG) },
];
describe.each(RECORDS)('M08 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
    for (const value of Object.values(changed)) seen.add((await adapter.run({ ...input, ...(value as object) })).runId);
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
