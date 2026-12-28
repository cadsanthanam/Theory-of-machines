// F01 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, the end time of each run, and refusals with
// nothing partial. The cases are those of ../draft/fixtures.json.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { F01_DEFAULT_INPUT, QUERY_CAP_S, solveBlock, solve as modelSolve } from '../model';
import type { F01Data, F01Input } from '../model';
import { blockRun } from '../run';
import { metadata } from '../topic';
import { out } from './reference';

interface Case { label: string; inputs: Record<string, unknown>; expectedStatus: { status: string } }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: (Case & { id: string; variants?: Case[] })[] };
const cases = file.fixtures.flatMap((f) => [f, ...(f.variants ?? [])].filter((c) => 'massKg' in c.inputs).map((c) => ({ id: f.id, ...c })));
const inputOf = (inputs: Record<string, unknown>) => Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F01Input;

const INPUT: F01Input = { ...F01_DEFAULT_INPUT, slopeRad: (20 * Math.PI) / 180 };
const CHANGED: Readonly<Partial<F01Input>> = { massKg: 41, slopeRad: 0.3, muStatic: 0.31, muKinetic: 0.24, effortN: 5, effortAngleRad: 0.1, gravityMPerS2: 9.8, runLengthM: 1.5 };

describe('F01 runs', () => {
  it('gives the status and the result of the model for every fixture case', async () => {
    let solved = 0, refused = 0;
    for (const c of cases) {
      const input = inputOf(c.inputs), what = `${c.id} ${c.label}`;
      if (c.expectedStatus.status === 'invalid-input') {
        refused++;
        const checked = blockRun.model.validate(input);
        expect(checked.ok, what).toBe(false);
        expect(checked, what).not.toHaveProperty('value');
        await expect(blockRun.run(input), what).rejects.toMatchObject({ status: 'invalid-input' });
        continue;
      }
      solved++;
      const run = await blockRun.run(input);
      expect(run.result.status, what).toBe(c.expectedStatus.status);
      expect(run.result, what).toEqual(solveBlock(input));
    }
    expect([solved > 100, refused > 10]).toEqual([true, true]);
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await blockRun.run(INPUT), b = await blockRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as unknown as F01Input);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'F01', modelId: 'f01-block-on-plane', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1', parametersSI: INPUT, solverConfig: {} });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input, and a start-up run takes no force', async () => {
    const ids = new Set([(await blockRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await blockRun.run({ ...INPUT, [key]: value })).runId);
    const { effortN: _, ...noForce } = INPUT; void _;
    ids.add((await blockRun.run({ ...noForce, effortMode: 'start-up' })).runId);
    expect(ids.size).toBe(2 + Object.keys(CHANGED).length);
  });
  it('answers up to the end of the run it is asked about, not up to one fixed time', async () => {
    const run = await blockRun.run(INPUT), end = (run.result.data as F01Data).timeToRunEndS!;
    expect(end).toBeCloseTo(out('F14', 'timeToRunEndS'), 9);
    const last = blockRun.model.query(run, end);
    expect(last.status).toBe('valid');
    expect(Math.abs(last.data!.displacementM!)).toBeCloseTo(INPUT.runLengthM, 9);
    expect(blockRun.model.query(run, end + 0.01)).toMatchObject({ status: 'unsupported', diagnostics: [{ code: 'f01.time-out-of-range' }] });
    for (const t of [-0.01, QUERY_CAP_S + 1, NaN]) expect(blockRun.model.query(run, t).status).toBe('invalid-input');
    const held = await blockRun.run({ ...INPUT, slopeRad: 0.1 });
    expect(blockRun.model.query(held, QUERY_CAP_S)).toMatchObject({ status: 'valid', data: { displacementM: 0, velocityMPerS: 0 } });
  });
  it('refuses a missing or unknown input and a force given to a mode that works it out, with no partial result', () => {
    const { muKinetic: _, ...missing } = INPUT; void _;
    for (const bad of [missing, { ...INPUT, extra: 1 }, { ...INPUT, massKg: '40' }, { ...INPUT, effortMode: 'start-up' }, { ...INPUT, effortMode: 'push' }]) {
      const checked = blockRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another solver setting', () => {
    const input = blockRun.snapshot(INPUT);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'F02' }, { ...input, solverConfig: { method: 'other' } }]) expect(blockRun.model.solve(other as Snapshot<F01Input>).status).toBe('unsupported');
  });

  // The adapter records the run; the model's own snapshot check, which a replay goes through, has to accept it.
  it('a run recorded by the adapter is accepted by its own model', async () => {
    const run = await blockRun.run(INPUT);
    expect(run.input.solverConfig).toEqual({});
    const again = modelSolve(run.input);
    expect(again.status).not.toBe('unsupported');
    expect(again).toEqual(run.result);
    for (const solverConfig of [{ modelF01: '0.1.0' }, { method: 'other' }]) expect(modelSolve({ ...run.input, solverConfig }).status).toBe('unsupported');
  });
});
