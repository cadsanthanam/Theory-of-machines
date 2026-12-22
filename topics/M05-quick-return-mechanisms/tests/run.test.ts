// M05 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference-csl.json';
import { cslPose, cslRun, validateCsl } from '../model';
import { presets } from '../TryShaper';
import { shaperPositionRun } from '../run';
import { metadata } from '../topic';

const { model } = shaperPositionRun;
const INPUT = { centreDistanceM: 0.2, crankM: 0.1, leverM: 0.18, rodM: 0.27, omegaRadS: Math.PI };
const own = (p: typeof INPUT) => ({ d: p.centreDistanceM, r: p.crankM, L: p.leverM, rodLength: p.rodM, omega: p.omegaRadS });
const reasonOf = (p: typeof INPUT) => { const v = validateCsl(own(p)); return v.ok ? '' : v.reason; };
const outside = (patch: Partial<typeof INPUT>): [object, string] => [{ ...INPUT, ...patch }, reasonOf({ ...INPUT, ...patch })];

describe('M05 run outputs equal the direct model call', () => {
  it('the start case (F-C2 of the reference): the whole turn and the poses at 0 and 90 degrees', async () => {
    const run = await shaperPositionRun.run(INPUT), row = reference.rows['F-C2'], at = (name: string) => row[reference.fieldNames.indexOf(name)]!;
    expect(run.result).toEqual({ status: 'valid', data: { coordinate: 'crank angle', unitSI: 'rad', intervals: [{ minSI: 0, maxSI: 2 * Math.PI, includeMin: true, includeMax: true }], events: [], periodic: true, results: cslRun(own(INPUT)) }, diagnostics: [] });
    expect(run.result.data!.results!.stroke).toBeCloseTo(at('S_m'), 10);
    expect(model.query(run, 0).data!.ramX!).toBeCloseTo(at('x0_m'), 10); expect(model.query(run, Math.PI / 2).data!.ramX!).toBeCloseTo(at('x90_m'), 10);
  });
  it('the crank sizes of the Experiment and a crank of zero, at 361 crank angles', async () => {
    for (const crankM of [...presets.map((p) => p.r / 1000), 0]) {
      const p = { ...INPUT, crankM }, run = await shaperPositionRun.run(p), direct = cslRun(own(p));
      for (let i = 0; i <= 360; i++) { const theta = (i / 360) * 2 * Math.PI; expect(model.query(run, theta)).toEqual({ status: 'valid', data: cslPose(direct, theta), diagnostics: [] }); }
    }
  });
  it('a crank of zero keeps the reason of the model for having no strokes', async () => {
    expect((await shaperPositionRun.run({ ...INPUT, crankM: 0 })).result.data!.results).toMatchObject({ thetaMax: null, thetaMin: null, timing: { none: 'No distinct strokes at zero crank radius' } });
  });
  it('refuses an angle outside 0 to 2 pi, where the model throws', async () => {
    const run = await shaperPositionRun.run(INPUT);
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
    name: 'crank and slotted lever', adapter: shaperPositionRun, input: INPUT, changed: { centreDistanceM: 0.21, crankM: 0.08, leverM: 0.17, rodM: 0.28, omegaRadS: 4 },
    identity: { topicId: 'M05', modelId: 'shaper-position', modelVersion: metadata.modelApiVersion, conventionId: 'M05-xy-ccw-v1' }, units: { centreDistanceM: 'm', crankM: 'm', leverM: 'm', rodM: 'm', omegaRadS: 'rad/s' },
    outside: [outside({ centreDistanceM: 0.6 }), outside({ crankM: 0.18 }), outside({ crankM: -0.1 }), outside({ rodM: 0.19 }), outside({ omegaRadS: 0.5 }), outside({ omegaRadS: -Math.PI })],
  },
];
describe.each(RECORDS)('M05 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
