// M07 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson } from '../../../src/shared/scientific-run';
import reference from './reference.json';
import { armPerHandle, H_MAX, H_MIN, linkPin, toggleAt } from '../model';
import type { ToggleDims } from '../model';
import { DIMS, modelDeg, OPEN } from '../station';
import { runInputOf, toggleClampRun } from '../run';
import { metadata } from '../topic';

const { model } = toggleClampRun, DEG = Math.PI / 180, INPUT = runInputOf(DIMS);
const OUTSIDE = 'Every length must be positive, and the handle crank and the link must reach the arm pin in one straight line in the toggle position.';
/** Another clamp the model accepts: the link takes up whatever the change leaves of the straight line A to C. */
const clamp = (patch: Partial<ToggleDims>) => { const d = { ...DIMS, ...patch }, C = linkPin(d, Math.PI); return runInputOf({ ...d, b: Math.hypot(d.A[0] - C[0], d.A[1] - C[1]) - d.a }); };

describe('M07 run outputs equal the direct model call', () => {
  it('the reference clamp is the clamp of the Experiment', () => expect(runInputOf(reference.dims as unknown as ToggleDims)).toEqual(INPUT));
  for (const row of reference.poses) it(`${row.hDeg} degrees from the toggle position`, async () => {
    const q = model.query(await toggleClampRun.run(INPUT), row.hDeg * DEG), pose = toggleAt(DIMS, row.hDeg * DEG);
    expect(q).toEqual({ status: 'valid', data: { ...pose, armPerHandle: armPerHandle(DIMS, pose) }, diagnostics: [] });
    expect(q.data!.J![0]).toBeCloseTo(row.J[0]!, 12); expect(q.data!.rise!).toBeCloseTo(row.rise, 12); expect(q.data!.armPerHandle!).toBeCloseTo(row.armPerHandle, 8);
  });
  it('the clamp of the Experiment has a pose at every handle angle it offers', async () => {
    const run = await toggleClampRun.run(INPUT);
    for (let H = 0; H <= OPEN; H++) expect(model.query(run, modelDeg(H) * DEG).status, String(H)).toBe('valid');
  });
});

describe('M07 statuses', () => {
  it('the run gives the accepted range and says that the model does not report where the links can be assembled', async () => {
    const { result } = await toggleClampRun.run(INPUT);
    expect(result).toMatchObject({ status: 'valid', data: { unitSI: 'rad', acceptedRange: { minSI: H_MIN, maxSI: H_MAX } }, diagnostics: [{ code: 'intervals-not-reported', fields: ['intervals', 'events', 'periodic'] }] });
    expect(result.data).not.toHaveProperty('intervals');
  });
  it('links that cannot reach (cannot-assemble) are infeasible, with no numbers', async () => {
    const d: ToggleDims = { A: [1, 0], a: 0.7, b: 0.4, c: [0.1, 0], jaw: 0.2 }, run = await toggleClampRun.run(runInputOf(d));
    expect(toggleAt(d, 1.5).status).toBe('cannot-assemble');
    expect(model.query(run, 1.5)).toEqual({ status: 'infeasible', diagnostics: [{ code: 'infeasible', message: 'The links cannot reach this handle position.', fields: [] }] });
  });
  it('link and arm in one line: the pose is valid, and the turn of the arm is left out and named', async () => {
    // all four pins on one line, sizes exact in binary: A at 1, B at 0.5, D at 0, C at -0.25
    const d: ToggleDims = { A: [1, 0], a: 0.5, b: 0.75, c: [0.25, 0], jaw: 0.5 }, q = model.query(await toggleClampRun.run(runInputOf(d)), 0);
    expect(armPerHandle(d, toggleAt(d, 0))).toBeNull();
    expect(q.status).toBe('valid'); expect(q.data).toEqual(toggleAt(d, 0)); expect(q.data).not.toHaveProperty('armPerHandle');
    expect(q.diagnostics).toMatchObject([{ code: 'arm-rate-undefined', fields: ['armPerHandle'] }]);
  });
  it('refuses a handle turn outside the range of the model', async () => {
    const run = await toggleClampRun.run(INPUT);
    for (const h of [-11 * DEG, 111 * DEG, NaN]) { const q = model.query(run, h); expect(q.status).toBe('invalid-input'); expect(q).not.toHaveProperty('data'); }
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
    // the pins must line up in the toggle position, so one size cannot change alone; each entry is a whole clamp in which that size differs
    name: 'toggle clamp', adapter: toggleClampRun, input: INPUT,
    changed: { handlePivotXM: clamp({ A: [0.09, 0.02] }), handlePivotYM: clamp({ A: [0.083, 0.025] }), handleCrankM: clamp({ a: 0.03 }), linkM: clamp({ a: 0.034 }), armPinXM: clamp({ c: [0.032, -0.02] }), armPinYM: clamp({ c: [0.03, -0.022] }), jawM: clamp({ jaw: 0.11 }) },
    identity: { topicId: 'M07', modelId: 'toggle-clamp-position', modelVersion: metadata.modelApiVersion, conventionId: 'M07-xy-ccw-v1' },
    units: { handlePivotXM: 'm', handlePivotYM: 'm', handleCrankM: 'm', linkM: 'm', armPinXM: 'm', armPinYM: 'm', jawM: 'm' },
    outside: [{ handleCrankM: 0.04 }, { linkM: 0 }, { jawM: -0.1 }, { armPinXM: 0, armPinYM: 0 }].map((patch) => [{ ...INPUT, ...patch }, OUTSIDE]),
  },
];
describe.each(RECORDS)('M07 run record: $name', ({ adapter: a, input, changed, identity, units, outside }) => {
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
