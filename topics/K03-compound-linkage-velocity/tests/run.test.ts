// K03 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { velocitiesAt } from '../model';
import type { Shaper } from '../model';
import { shaperVelocityRun } from '../run';
import { metadata } from '../topic';

const metres = (s: Shaper, omegaRadS: number) => ({ centreDistanceM: s.dMm / 1000, crankM: s.rMm / 1000, leverM: s.LMm / 1000, rodM: s.rodMm / 1000, omegaRadS });
const PRESET: Shaper = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
const INPUT = metres(PRESET, Math.PI);
const CHANGED = { centreDistanceM: 0.201, crankM: 0.101, leverM: 0.181, rodM: 0.271, omegaRadS: 4 };

describe('K03 run outputs equal the direct model call exactly', () => {
  ref.cases.forEach((c, i) => it(`reference case ${i + 1}, crank ${c.rig.rMm} mm at ${c.degrees} degrees and ${c.omega} rad/s`, async () => {
    const theta = (c.degrees * Math.PI) / 180, direct = velocitiesAt(c.rig, theta, c.omega);
    // The model refuses a reversed crank today (K03-F19, open for the owner); the adapter then gives the same answer and no run.
    if (direct.status !== 'valid') {
      const checked = shaperVelocityRun.model.validate(metres(c.rig, c.omega));
      expect(checked.ok ? '' : checked.diagnostics[0]!.message).toBe(direct.message);
      return;
    }
    const run = await shaperVelocityRun.run(metres(c.rig, c.omega));
    expect(shaperVelocityRun.model.query(run, theta)).toEqual({ status: 'valid', data: direct, diagnostics: [] });
  }));
  it('at 720 crank angles', async () => {
    const run = await shaperVelocityRun.run(INPUT);
    for (let i = 0; i <= 720; i++) {
      const theta = (i / 720) * 2 * Math.PI;
      expect(shaperVelocityRun.model.query(run, theta).data).toEqual(velocitiesAt(PRESET, theta, Math.PI));
    }
  });
});

describe('K03 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await shaperVelocityRun.run(INPUT), b = await shaperVelocityRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K03', modelId: 'shaper-velocity', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await shaperVelocityRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await shaperVelocityRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = shaperVelocityRun.snapshot(INPUT), id = (await shaperVelocityRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(shaperVelocityRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = shaperVelocityRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(shaperVelocityRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K03 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    metres({ ...PRESET, rMm: 180 }, Math.PI),
    metres({ ...PRESET, rodMm: 100 }, Math.PI),
    metres(PRESET, 0.5),
    metres(PRESET, -Math.PI),
    metres(PRESET, 0),
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = shaperVelocityRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = shaperVelocityRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = shaperVelocityRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(shaperVelocityRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await shaperVelocityRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = shaperVelocityRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
