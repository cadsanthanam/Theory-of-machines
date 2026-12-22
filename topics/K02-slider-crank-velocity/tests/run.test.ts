// K02 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { velocitiesAt } from '../model';
import { sliderCrankVelocityRun } from '../run';
import { metadata } from '../topic';

const metres = (r: number, l: number, omegaRadS: number) => ({ crankM: r / 1000, rodM: l / 1000, omegaRadS });
const INPUT = metres(40, 140, 100);
const CHANGED = { crankM: 0.041, rodM: 0.141, omegaRadS: -100 };

describe('K02 run outputs equal the direct model call exactly', () => {
  for (const c of ref.cases) it(c.id, async () => {
    const run = await sliderCrankVelocityRun.run(metres(c.rMm, c.lMm, c.omega));
    expect(sliderCrankVelocityRun.model.query(run, c.thetaRad)).toEqual({ status: 'valid', data: velocitiesAt(c.rMm, c.lMm, c.thetaRad, c.omega), diagnostics: [] });
  });
  it('at 720 crank angles, and for lengths that are not whole millimetres', async () => {
    for (const [r, l] of [[40, 140], [33.7, 121.3], [20.01, 299.99]] as const) {
      const run = await sliderCrankVelocityRun.run(metres(r, l, 100));
      for (let i = 0; i <= 720; i++) {
        const theta = (i / 720) * 2 * Math.PI;
        expect(sliderCrankVelocityRun.model.query(run, theta).data).toEqual(velocitiesAt(r, l, theta, 100));
      }
    }
  });
});

describe('K02 statuses', () => {
  it('the inline crank turns fully', async () => {
    expect((await sliderCrankVelocityRun.run(INPUT)).result).toMatchObject({ status: 'valid', data: { periodic: true, events: [] } });
  });
  // Open for the owner: topic SSOT 5.1 expects 'infeasible' and 'singular'. The adapter passes on what the model says today.
  it('K02-F21 and K02-F22 (r 60, l 50): refused as invalid-input with the model sentence, so no run and no angle is reached (open for the owner)', () => {
    const checked = sliderCrankVelocityRun.model.validate(metres(60, 50, 100));
    expect(checked.ok ? '' : checked.diagnostics[0]!.message).toBe('This topic offers a rod longer than the crank.');
  });
});

describe('K02 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await sliderCrankVelocityRun.run(INPUT), b = await sliderCrankVelocityRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K02', modelId: 'slider-crank-velocity', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await sliderCrankVelocityRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await sliderCrankVelocityRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = sliderCrankVelocityRun.snapshot(INPUT), id = (await sliderCrankVelocityRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(sliderCrankVelocityRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = sliderCrankVelocityRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(sliderCrankVelocityRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K02 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    metres(60, 50, 100),
    metres(60, 60, 100),
    metres(10, 140, 100),
    metres(40, 301, 100),
    metres(40, 140, 0),
    metres(40, 140, 1001),
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = sliderCrankVelocityRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = sliderCrankVelocityRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = sliderCrankVelocityRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(sliderCrankVelocityRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await sliderCrankVelocityRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = sliderCrankVelocityRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
