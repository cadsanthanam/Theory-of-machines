// K07 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { ARM_CASES, accelerationsAt, armAccel } from '../model';
import type { Shaper } from '../model';
import { armRun, shaperAccelerationRun } from '../run';
import { metadata } from '../topic';

const metres = (s: Shaper, omegaRadS: number) => ({ centreDistanceM: s.dMm / 1000, crankM: s.rMm / 1000, leverM: s.LMm / 1000, rodM: s.rodMm / 1000, omegaRadS });
const PRESET: Shaper = { dMm: 200, rMm: 100, LMm: 180, rodMm: 270 };
const INPUT = metres(PRESET, Math.PI);
const CHANGED = { centreDistanceM: 0.201, crankM: 0.101, leverM: 0.181, rodM: 0.271, omegaRadS: 4 };

describe('K07 shaper run outputs equal the direct model call exactly', () => {
  ref.cases.forEach((c, i) => it(`reference case ${i + 1}, crank ${c.rig.rMm} mm at ${c.degrees} degrees and ${c.omega} rad/s`, async () => {
    const theta = (c.degrees * Math.PI) / 180, run = await shaperAccelerationRun.run(metres(c.rig, c.omega));
    expect(shaperAccelerationRun.model.query(run, theta)).toEqual({ status: 'valid', data: accelerationsAt(c.rig, theta, c.omega), diagnostics: [] });
  }));
  it('at 720 crank angles, both senses of the crank', async () => {
    for (const w of [Math.PI, -Math.PI]) {
      const run = await shaperAccelerationRun.run({ ...INPUT, omegaRadS: w });
      for (let i = 0; i <= 720; i++) {
        const theta = (i / 720) * 2 * Math.PI;
        expect(shaperAccelerationRun.model.query(run, theta).data).toEqual(accelerationsAt(PRESET, theta, w));
      }
    }
  });
  // Open for the owner: topic SSOT 5.1 prints 0.369 for K07-F5; the model and the independent reference give -0.369.
  it('K07-F5: the Coriolis part at 150 degrees keeps the sign of the model, -0.369 (open for the owner)', async () => {
    const q = shaperAccelerationRun.model.query(await shaperAccelerationRun.run(INPUT), (150 * Math.PI) / 180);
    expect(q.data!.coriolis).toBeCloseTo(-0.369, 3);
  });
});

describe('K07 turning arm run', () => {
  it('equals the direct model call for the four cases of activity 1 and at both ends of the range', async () => {
    const ids = new Set<string>();
    for (const c of ARM_CASES) {
      const run = await armRun.run({ omegaRadS: c.omega, slideMS: c.s });
      ids.add(run.runId);
      for (const rho of [0.05, 0.3 - 0.25, c.rho, 1]) expect(armRun.model.query(run, rho)).toEqual({ status: 'valid', data: armAccel({ ...c, rho }), diagnostics: [] });
      for (const rho of [0.0499, 1.001, NaN]) {
        const q = armRun.model.query(run, rho);
        expect(q.status).toBe('invalid-input');
        expect(q).not.toHaveProperty('data');
      }
    }
    expect(ids.size).toBe(ARM_CASES.length);
    expect((await armRun.run({ slideMS: 0.5, omegaRadS: 2 })).runId).toBe((await armRun.run({ omegaRadS: 2, slideMS: 0.5 })).runId);
  });
  it('refuses numbers outside topic SSOT 2.2, which the model itself does not check', async () => {
    for (const bad of [{ omegaRadS: 101, slideMS: 0.5 }, { omegaRadS: 2, slideMS: -10.1 }, { omegaRadS: NaN, slideMS: 0 }]) {
      expect(armRun.model.validate(bad).ok).toBe(false);
      await expect(armRun.run(bad)).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
});

describe('K07 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await shaperAccelerationRun.run(INPUT), b = await shaperAccelerationRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K07', modelId: 'shaper-acceleration', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await shaperAccelerationRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await shaperAccelerationRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = shaperAccelerationRun.snapshot(INPUT), id = (await shaperAccelerationRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(shaperAccelerationRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = shaperAccelerationRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(shaperAccelerationRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K07 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    metres({ ...PRESET, rMm: 180 }, Math.PI),
    metres({ ...PRESET, rodMm: 100 }, Math.PI),
    metres(PRESET, 0.5),
    metres(PRESET, 0),
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = shaperAccelerationRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = shaperAccelerationRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = shaperAccelerationRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(shaperAccelerationRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await shaperAccelerationRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = shaperAccelerationRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
