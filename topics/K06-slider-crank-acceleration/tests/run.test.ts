// K06 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { accelerationsAt } from '../model';
import { sliderCrankAccelerationRun } from '../run';
import { metadata } from '../topic';

const metres = (r: number, l: number, omegaRadS: number, alphaRadS2 = 0) => ({ crankM: r / 1000, rodM: l / 1000, omegaRadS, alphaRadS2 });
const INPUT = metres(40, 140, 100);
const CHANGED = { crankM: 0.041, rodM: 0.141, omegaRadS: -100, alphaRadS2: 200 };

describe('K06 run outputs equal the direct model call exactly', () => {
  for (const c of ref.cases) it(c.id, async () => {
    const run = await sliderCrankAccelerationRun.run(metres(c.rMm, c.lMm, c.omega, c.alpha));
    expect(sliderCrankAccelerationRun.model.query(run, c.thetaRad)).toEqual({ status: 'valid', data: accelerationsAt(c.rMm, c.lMm, c.thetaRad, c.omega, c.alpha), diagnostics: [] });
  });
  it('at 720 crank angles, with a crank that speeds up', async () => {
    const run = await sliderCrankAccelerationRun.run(metres(33.7, 121.3, 100, 200));
    for (let i = 0; i <= 720; i++) {
      const theta = (i / 720) * 2 * Math.PI;
      expect(sliderCrankAccelerationRun.model.query(run, theta).data).toEqual(accelerationsAt(33.7, 121.3, theta, 100, 200));
    }
  });
});

describe('K06 statuses', () => {
  it('K06-F20 (r 60, l 50): the run exists and is limited by events; it answers infeasible at 90 degrees and singular at exactly arcsin(5/6)', async () => {
    const run = await sliderCrankAccelerationRun.run(metres(60, 50, 100)), end = Math.asin(5 / 6), ends = [end, Math.PI - end, Math.PI + end, 2 * Math.PI - end];
    if (run.result.status !== 'event-limited') throw new Error(run.result.status);
    const { periodic, intervals, events } = run.result.data;
    expect(periodic).toBe(false);
    [0, ...ends, 2 * Math.PI].forEach((x, i) => expect(Math.abs(intervals.flatMap((v) => [v.minSI, v.maxSI])[i]! - x)).toBeLessThan(1e-15));
    expect(intervals).toHaveLength(3); expect(events.map((e) => e.kind)).toEqual(['tangent', 'tangent', 'tangent', 'tangent']);
    const infeasible = sliderCrankAccelerationRun.model.query(run, Math.PI / 2);
    expect(infeasible).toEqual({ status: 'infeasible', diagnostics: [{ code: 'infeasible', message: 'The rod cannot reach the stroke line at this crank angle.', fields: [] }] });
    const singular = sliderCrankAccelerationRun.model.query(run, end);
    expect(singular.status).toBe('singular'); expect(singular.diagnostics[0]!.message).toBe('The rod is at right angles to the stroke, so the accelerations are not fixed here.');
    expect(sliderCrankAccelerationRun.model.query(run, (56.4427 * Math.PI) / 180).status).toBe('infeasible');
    expect(sliderCrankAccelerationRun.model.query(run, 0.5).status).toBe('valid');
  });
});

describe('K06 run identity', () => {
  it('is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await sliderCrankAccelerationRun.run(INPUT), b = await sliderCrankAccelerationRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K06', modelId: 'slider-crank-acceleration', modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: INPUT });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('changes with every input', async () => {
    const id = (await sliderCrankAccelerationRun.run(INPUT)).runId, seen = new Set([id]);
    for (const [key, value] of Object.entries(CHANGED)) seen.add((await sliderCrankAccelerationRun.run({ ...INPUT, [key]: value })).runId);
    expect(Object.keys(CHANGED).sort()).toEqual(Object.keys(INPUT).sort());
    expect(seen.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('hashes every declared solver setting, and refuses any other value or setting', async () => {
    const input = sliderCrankAccelerationRun.snapshot(INPUT), id = (await sliderCrankAccelerationRun.run(INPUT)).runId;
    expect(input.solverConfig).toEqual(Object.fromEntries(Object.entries(sliderCrankAccelerationRun.source(INPUT).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(input));
    for (const key of [...Object.keys(input.solverConfig), 'extra']) {
      const other = { ...input, solverConfig: { ...input.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const refused = sliderCrankAccelerationRun.model.solve(other);
      expect(refused.status).toBe('unsupported');
      expect(refused).not.toHaveProperty('data');
    }
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'X' }, { ...input, conventionId: 'other' }, { ...input, schemaVersion: 2 }, { ...input, extra: 1 }])
      expect(sliderCrankAccelerationRun.model.solve(other as Snapshot<typeof INPUT>).status).toBe('unsupported');
  });
});

describe('K06 refusals', () => {
  const REFUSED: Record<string, unknown>[] = [
    metres(10, 140, 100),
    metres(40, 140, 0),
    metres(40, 140, 1001),
    metres(40, 140, 100, 2e5),
    ...Object.keys(INPUT).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...INPUT, [key]: value }))),
    Object.fromEntries(Object.entries(INPUT).slice(1)),
    { ...INPUT, unknown: 1 },
  ];
  it('gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = sliderCrankAccelerationRun.snapshot(INPUT);
    for (const bad of REFUSED) {
      const what = JSON.stringify(bad), checked = sliderCrankAccelerationRun.model.validate(bad);
      expect(checked.ok, what).toBe(false);
      const solved = sliderCrankAccelerationRun.model.solve({ ...good, parametersSI: bad as typeof INPUT });
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(sliderCrankAccelerationRun.run(bad as typeof INPUT), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
  it('refuses a coordinate outside its range', async () => {
    const run = await sliderCrankAccelerationRun.run(INPUT);
    for (const x of [-0.1, 7, NaN, Infinity]) {
      const q = sliderCrankAccelerationRun.model.query(run, x);
      expect(q.status, String(x)).toBe('invalid-input');
      expect(q).not.toHaveProperty('data');
    }
  });
});
