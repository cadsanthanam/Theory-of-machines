// M02 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference-mobility.json';
import { caseById, CASES, countMobility } from '../model';
import { MECHANISMS } from '../mechanisms';
import { mobilityRun, runInputOf } from '../run';
import { metadata } from '../topic';

const four = runInputOf(caseById('F01')!);
const withJoint = (patch: object) => ({ ...four, joints: [{ ...four.joints[0]!, ...patch }, ...four.joints.slice(1)] });
const reasonOf = (p: typeof four) => { const r = countMobility({ id: '', name: '', n: p.bodies, joints: p.joints, geometry: p.geometry }); return r.ok ? '' : r.reason; };

describe('M02 run outputs equal the direct model call', () => {
  for (const [id, row] of Object.entries(reference.valid)) it(`${id}: the counts of the ledger`, async () => {
    const { result } = await mobilityRun.run(runInputOf(caseById(id)!));
    expect(result).toEqual({ status: 'valid', data: countMobility(caseById(id)!), diagnostics: [] });
    const d = result.data!; expect([d.n, d.physicalJoints, d.j1, d.j2, d.freeCoordinates, d.constraints, d.mobility]).toEqual(row);
  });
  it('the four mechanisms of the Experiment, with four different run ids', async () => {
    const runs = await Promise.all(MECHANISMS.map((m) => mobilityRun.run(runInputOf(m.caseRecord))));
    expect(MECHANISMS.map((m, i) => [m.id, runs[i]!.result.data!.mobility])).toEqual([['fourbar', 1], ['triangle', 0], ['fivebar', 2], ['braced', 0]]);
    expect(new Set(runs.map((r) => r.runId)).size).toBe(4);
  });
  it('the name of a case is a label: another name gives the same run', async () => {
    const k = caseById('F01')!;
    expect((await mobilityRun.run(runInputOf({ ...k, id: 'Z', name: 'Other' }))).runId).toBe((await mobilityRun.run(four)).runId);
  });
});

describe('M02 statuses', () => {
  it('a disconnected case is unsupported: the groups of links, the reason of the model and no count', async () => {
    for (const id of ['F12', 'F20'] as const) {
      const { result } = await mobilityRun.run(runInputOf(caseById(id)!));
      expect(result).toEqual({ status: 'unsupported', data: { components: reference.unsupported[id].components }, diagnostics: [{ code: 'DISCONNECTED_GRAPH', message: 'some bodies have no path to the frame', fields: ['joints'] }] });
    }
  });
  it('guides that contradict each other are infeasible, with no numbers', async () => {
    expect((await mobilityRun.run(runInputOf(caseById('F15')!))).result).toEqual({ status: 'infeasible', diagnostics: [{ code: 'INCOMPATIBLE_GUIDES', message: 'the constraints contradict each other: no assembly exists', fields: ['joints'] }] });
  });
  it('every reviewed case makes a run', async () => {
    const statuses = await Promise.all(CASES.map(async (k) => (await mobilityRun.run(runInputOf(k))).result.status));
    expect(statuses.filter((s) => s === 'valid')).toHaveLength(20);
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
    name: 'counting', adapter: mobilityRun, input: four, changed: { bodies: 5, joints: four.joints.slice(0, 3), geometry: 'regular-triangle' },
    identity: { topicId: 'M02', modelId: 'planar-mobility-count', modelVersion: metadata.modelApiVersion, conventionId: 'planar-fixed-frame-v1' }, units: { bodies: '1', joints: '', geometry: '' },
    outside: [
      [{ ...four, bodies: 13 }, reasonOf({ ...four, bodies: 13 })], [{ ...four, bodies: 2.5 }, reasonOf({ ...four, bodies: 2.5 })], [withJoint({ members: [0, 9] }), 'unknown body at J1'], [withJoint({ members: [1, 1] }), 'duplicate member at J1'],
      [withJoint({ members: [1] }), 'wrong member count at J1'], [withJoint({ id: 'J2' }), 'repeated joint id J2'], [withJoint({ type: 'X' }), 'unknown joint type at J1'],
      ...[withJoint({ members: ['0', 1] }), withJoint({ members: 1 }), withJoint({ note: 1 }), { ...four, joints: [1] }].map((p): [object, string] => [p, 'Every joint needs a name, a kind and the numbers of the links it joins.']),
      ...['other', 'toString'].map((geometry): [object, string] => [{ ...four, geometry }, 'This kind of special geometry is not known to this model.']),
    ],
  },
];
describe.each(RECORDS)('M02 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
