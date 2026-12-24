// F02 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, the one turn of the handle, and refusals
// with nothing partial. The cases are those of ../draft/fixtures.json.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import type { Snapshot } from '../../../src/shared/scientific-run';
import { F02_DEFAULT_INPUT, TURN_RAD, solveScrew } from '../model';
import type { F02Data, F02Input, F02Sample } from '../model';
import { screwRun } from '../run';
import { metadata } from '../topic';
import { out } from './reference';

interface Case { label: string; inputs: Record<string, unknown>; expectedStatus: { status: string } }
const file = JSON.parse(readFileSync(new URL('../draft/fixtures.json', import.meta.url), 'utf8')) as { fixtures: (Case & { id: string; variants?: Case[] })[] };
// The cases with a ramp's slope as an input belong to the F01 model, not to a run of this topic.
const cases = file.fixtures.flatMap((f) => [f, ...(f.variants ?? [])].filter((c) => !('slopeRad' in c.inputs)).map((c) => ({ id: f.id, ...c })));
const inputOf = (inputs: Record<string, unknown>) => Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, v === 'NaN' ? NaN : v])) as unknown as F02Input;

const RAISE: F02Input = { ...F02_DEFAULT_INPUT, operation: 'raise' };
const CHANGED: Readonly<Partial<F02Input>> = { loadN: 8001, outsideDiameterM: 0.031, pitchM: 0.005, starts: 2, muThread: 0.16, handleLengthM: 0.5, operation: 'lower' };

describe('F02 runs', () => {
  it('gives the status and the result of the model for every fixture case', async () => {
    const seen: Record<string, number> = {};
    for (const c of cases) {
      const input = inputOf(c.inputs), what = `${c.id} ${c.label}`, status = c.expectedStatus.status;
      seen[status] = (seen[status] ?? 0) + 1;
      if (status === 'invalid-input') {
        const checked = screwRun.model.validate(input);
        expect(checked.ok, what).toBe(false);
        expect(checked, what).not.toHaveProperty('value');
        await expect(screwRun.run(input), what).rejects.toMatchObject({ status: 'invalid-input' });
        continue;
      }
      const run = await screwRun.run(input);
      expect(run.result.status, what).toBe(status);
      expect(run.result, what).toEqual(solveScrew(input));
    }
    expect([seen.valid! > 40, seen.singular! > 0, seen['invalid-input']! > 10]).toEqual([true, true, true]);
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order', async () => {
    const a = await screwRun.run(RAISE), b = await screwRun.run(Object.fromEntries(Object.entries(RAISE).reverse()) as unknown as F02Input);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({
      topicId: 'F02', modelId: 'f02-square-screw', modelVersion: metadata.modelApiVersion, conventionId: 'F-xy-ccw-v1',
      parametersSI: RAISE, solverConfig: { modelF01: '0.1.0' },
    });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the identity changes with every input, and with the collar', async () => {
    const ids = new Set([(await screwRun.run(RAISE)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await screwRun.run({ ...RAISE, [key]: value })).runId);
    ids.add((await screwRun.run({ ...RAISE, collar: 'given', collarMu: 0.12, collarFrictionRadiusM: 0.02 })).runId);
    expect(ids.size).toBe(2 + Object.keys(CHANGED).length);
  });
  it('answers over one turn of the handle, raising and lowering', async () => {
    for (const [id, operation] of [['F9', 'raise'], ['F10', 'lower']] as const) {
      const run = await screwRun.run({ ...F02_DEFAULT_INPUT, operation });
      for (const psi of [0, Math.PI, TURN_RAD]) {
        const at = screwRun.model.query(run, psi);
        expect(at.status, `${operation} ${psi}`).toBe('valid');
        const sample = at.data as F02Sample;
        for (const key of ['loadTravelM', 'workInJ', 'workOnLoadJ', 'frictionWorkJ'] as const) expect(sample[key], `${operation} ${key} ${psi}`).toBeCloseTo(out(id, key, 0, psi), 9);
      }
      for (const psi of [-0.001, TURN_RAD + 0.001, NaN]) expect(screwRun.model.query(run, psi).status, `${operation} ${psi}`).toBe('invalid-input');
    }
  });
  it('refuses a query of a released load, which has no motion here', async () => {
    const run = await screwRun.run(F02_DEFAULT_INPUT);
    expect((run.result.data as F02Data).jackState).toBe('holds');
    const at = screwRun.model.query(run, 0);
    expect(at.status).toBe('unsupported');
    expect(at).not.toHaveProperty('data');
  });
  it('refuses a missing or unknown input and a collar value without a collar, with no partial result', () => {
    const { muThread: _, ...missing } = RAISE; void _;
    for (const bad of [missing, { ...RAISE, extra: 1 }, { ...RAISE, loadN: '8000' }, { ...RAISE, collarMu: 0.12 }, { ...RAISE, operation: 'push' }]) {
      const checked = screwRun.model.validate(bad);
      expect(checked.ok).toBe(false);
      expect(checked).not.toHaveProperty('value');
    }
  });
  it('refuses the snapshot of another model or another upstream version', () => {
    const input = screwRun.snapshot(RAISE);
    for (const other of [{ ...input, modelVersion: '9.9.9' }, { ...input, topicId: 'F01' }, { ...input, solverConfig: {} }, { ...input, solverConfig: { modelF01: '9.9.9' } }]) {
      expect(screwRun.model.solve(other as Snapshot<F02Input>).status).toBe('unsupported');
    }
  });
});
