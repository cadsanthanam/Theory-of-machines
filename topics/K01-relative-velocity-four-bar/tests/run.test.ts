// K01 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { millimetres } from '../../../src/shared/plant/bench/runAdapter';
import { velocitiesAt } from '../model';
import { fourBarVelocityRun } from '../run';
import { metadata } from '../topic';

type Lengths = [number, number, number, number];
const metres = (mm: readonly number[], omega2: number, couplerFraction = 0.5, branch = 1) => ({
  crankM: mm[0]! / 1000, couplerM: mm[1]! / 1000, rockerM: mm[2]! / 1000, frameM: mm[3]! / 1000, branch, omega2RadS: omega2, couplerFraction,
});
const INPUT = metres([30, 60, 70, 80], 10);
const CHANGED = { crankM: 0.031, couplerM: 0.061, rockerM: 0.071, frameM: 0.081, branch: -1, omega2RadS: 20, couplerFraction: 0.55 };

describe('K01 run outputs equal the direct model call exactly', () => {
  for (const c of ref.cases) it(c.id, async () => {
    const mm = c.lengthsMm as Lengths, run = await fourBarVelocityRun.run(metres(mm, c.omega2, c.u));
    const q = fourBarVelocityRun.model.query(run, c.thetaRad);
    expect(q).toEqual({ status: 'valid', data: velocitiesAt(mm, c.thetaRad, c.omega2, c.u), diagnostics: [] });
  });
  it('at 720 crank angles, both assemblies', async () => {
    for (const branch of [1, -1] as const) {
      const run = await fourBarVelocityRun.run({ ...INPUT, branch });
      for (let i = 0; i <= 720; i++) {
        const theta = (i / 720) * 2 * Math.PI, q = fourBarVelocityRun.model.query(run, theta);
        expect(q.data).toEqual(velocitiesAt([30, 60, 70, 80], theta, 10, 0.5, branch));
      }
    }
  });
  it('every tenth of a millimetre from 10 to 300 reaches the model as that number', () => {
    expect(0.0637 * 1000).not.toBe(63.7);
    for (let i = 100; i <= 3000; i++) expect(millimetres(i / 10 / 1000)).toBe(i / 10);
  });
});

describe('K01 statuses', () => {
  it('K01-F18: singular keeps only what the model gives, the crank pin velocity', async () => {
    const s = ref.singular, run = await fourBarVelocityRun.run(metres(s.lengthsMm, s.omega2)), q = fourBarVelocityRun.model.query(run, s.thetaRad);
    expect(q.status).toBe('singular');
    expect(q.data).toEqual(velocitiesAt(s.lengthsMm as Lengths, s.thetaRad, s.omega2));
    expect(q.data).not.toHaveProperty('vB');
    expect(q.diagnostics).toHaveLength(1);
    // the owner of the positions reports where that happens, so the run says its sweep is limited
    expect(run.result.status).toBe('event-limited');
    expect(run.result.data!.events!.some((e) => Math.abs(e.atSI - s.thetaRad) < 1e-6)).toBe(true);
  });
  it('K01-F19: infeasible has no numbers; the preset turns fully', async () => {
    const s = ref.infeasible, run = await fourBarVelocityRun.run(metres(s.lengthsMm, s.omega2)), q = fourBarVelocityRun.model.query(run, s.thetaRad);
    expect(q.status).toBe('infeasible');
    expect(q).not.toHaveProperty('data');
    expect((await fourBarVelocityRun.run(INPUT)).result).toMatchObject({ status: 'valid', data: { periodic: true, events: [], intervals: [{ minSI: 0, maxSI: 2 * Math.PI }] } });
  });
  it('K01-F20: a length outside the domain carries the M03 message', () => {
    const checked = fourBarVelocityRun.model.validate(metres(ref.invalid.lengthsMm, 10));
    expect(checked.ok ? '' : checked.diagnostics[0]!.message).toBe(ref.invalid.message);
  });
});

describe('K01 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await fourBarVelocityRun.run(INPUT), b = await fourBarVelocityRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K01', modelId: 'four-bar-velocity', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await fourBarVelocityRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await fourBarVelocityRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = fourBarVelocityRun.snapshot(INPUT), id = (await fourBarVelocityRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(fourBarVelocityRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = fourBarVelocityRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(fourBarVelocityRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K01 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    { ...INPUT, crankM: 0.0305 },
    { ...INPUT, frameM: 0.301 },
    { ...INPUT, branch: 0 },
    { ...INPUT, omega2RadS: 0 },
    { ...INPUT, omega2RadS: 1001 },
    { ...INPUT, couplerFraction: 2.05 },
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = fourBarVelocityRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = fourBarVelocityRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = fourBarVelocityRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(fourBarVelocityRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await fourBarVelocityRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = fourBarVelocityRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
