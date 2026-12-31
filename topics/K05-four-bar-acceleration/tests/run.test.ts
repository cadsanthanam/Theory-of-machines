// K05 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { accelerationsAt } from '../model';
import { fourBarAccelerationRun } from '../run';
import { metadata } from '../topic';

type Lengths = [number, number, number, number];
const metres = (mm: readonly number[], omega2RadS: number, alpha2RadS2 = 0, branch = 1) => ({
  crankM: mm[0]! / 1000, couplerM: mm[1]! / 1000, rockerM: mm[2]! / 1000, frameM: mm[3]! / 1000, branch, omega2RadS, alpha2RadS2,
});
const INPUT = metres([30, 60, 70, 80], 10);
const CHANGED = { crankM: 0.031, couplerM: 0.061, rockerM: 0.071, frameM: 0.081, branch: -1, omega2RadS: 20, alpha2RadS2: 20 };

describe('K05 run outputs equal the direct model call exactly', () => {
  for (const c of ref.cases) it(c.id, async () => {
    const mm = c.lengthsMm as Lengths, run = await fourBarAccelerationRun.run(metres(mm, c.omega2, c.alpha2));
    expect(fourBarAccelerationRun.model.query(run, c.thetaRad)).toEqual({ status: 'valid', data: accelerationsAt(mm, c.thetaRad, c.omega2, c.alpha2), diagnostics: [] });
  });
  it('at 720 crank angles, both assemblies, with a crank that speeds up', async () => {
    for (const branch of [1, -1] as const) {
      const run = await fourBarAccelerationRun.run({ ...INPUT, branch, alpha2RadS2: 20 });
      for (let i = 0; i <= 720; i++) {
        const theta = (i / 720) * 2 * Math.PI;
        expect(fourBarAccelerationRun.model.query(run, theta).data).toEqual(accelerationsAt([30, 60, 70, 80], theta, 10, 20, branch));
      }
    }
  });
});

describe('K05 statuses', () => {
  it('K05-F15: coupler and rocker in one line is singular, with no numbers', async () => {
    const run = await fourBarAccelerationRun.run(metres([40, 30, 50, 60], 10)), q = fourBarAccelerationRun.model.query(run, Math.acos(-0.25));
    expect(q.status).toBe('singular');
    expect(q).not.toHaveProperty('data');
    expect(run.result.status).toBe('event-limited');
  });
  it('K05-F16: no assembly at that angle is infeasible; K05-F17: a short link carries the M03 message', async () => {
    const run = await fourBarAccelerationRun.run(metres([50, 40, 30, 100], 10)), q = fourBarAccelerationRun.model.query(run, Math.PI / 2);
    expect(q.status).toBe('infeasible');
    expect(q).not.toHaveProperty('data');
    const checked = fourBarAccelerationRun.model.validate(metres([8, 60, 70, 80], 10));
    expect(checked.ok ? '' : checked.diagnostics[0]!.message).toBe('lengths must be four whole millimetres from 10 to 300');
  });
});

describe('K05 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await fourBarAccelerationRun.run(INPUT), b = await fourBarAccelerationRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K05', modelId: 'four-bar-acceleration', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await fourBarAccelerationRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await fourBarAccelerationRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = fourBarAccelerationRun.snapshot(INPUT), id = (await fourBarAccelerationRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(fourBarAccelerationRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = fourBarAccelerationRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(fourBarAccelerationRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K05 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    { ...INPUT, crankM: 0.0305 },
    { ...INPUT, branch: 2 },
    { ...INPUT, omega2RadS: 0 },
    { ...INPUT, omega2RadS: -1001 },
    { ...INPUT, alpha2RadS2: 2e5 },
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = fourBarAccelerationRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = fourBarAccelerationRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = fourBarAccelerationRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(fourBarAccelerationRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await fourBarAccelerationRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = fourBarAccelerationRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
