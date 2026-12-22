// G07 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { metadata as owner } from '../../G01-gear-terminology-ratio/topic';
import { solveBevel, solveHelical, solveWorm } from '../model';
import { bevelRun, helicalRun, wormRun } from '../run';
import { metadata } from '../topic';

const inputs = (id: string) => ref.cases.find((c) => c.id === id)!.inputs as unknown as Record<string, number>;
const h = inputs('G07-F1'), b = inputs('G07-F2'), w = inputs('G07-F5');
const HELICAL = { normalModuleM: h.normalModule_m!, teeth1: h.z1!, teeth2: h.z2!, centreDistanceM: h.centreDistance_m!, omega1RadS: h.omega1_rad_s! };
const BEVEL = { shaftAngleRad: b.shaftAngle_rad!, teeth1: b.z1!, teeth2: b.z2!, omega1RadS: b.omega1_rad_s! };
const WORM = { wormStarts: w.wormStarts!, wheelTeeth: w.wheelTeeth!, axialModuleM: w.axialModule_m!, wormPitchDiameterM: w.wormPitchDiameter_m!, omegaWormRadS: w.omegaWorm_rad_s! };

describe('G07 runs', () => {
  it('give the model answer unchanged', async () => {
    expect((await helicalRun.run(HELICAL)).result).toEqual(solveHelical(h as never)); expect((await bevelRun.run(BEVEL)).result).toEqual(solveBevel(b as never)); expect((await wormRun.run(WORM)).result).toEqual(solveWorm(w as never));
  });
  it('an infeasible and an unsupported pair are runs with that status', async () => {
    expect((await helicalRun.run({ ...HELICAL, centreDistanceM: 0.11 })).result.status).toBe('infeasible'); expect((await bevelRun.run({ ...BEVEL, shaftAngleRad: 2.1 })).result.status).toBe('unsupported');
  });
  it('the identity is the SHA-256 of the canonical snapshot and records the G01 model version', async () => {
    const a = await helicalRun.run(HELICAL), again = await helicalRun.run(Object.fromEntries(Object.entries(HELICAL).reverse()) as typeof HELICAL);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex')); expect(again.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G07', modelId: 'spatial-pairs-helical', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', solverConfig: { modelG01: owner.modelApiVersion } });
  });
  it('the identity changes with every input and with the kind of pair', async () => {
    const ids = [(await helicalRun.run(HELICAL)).runId, (await bevelRun.run(BEVEL)).runId, (await wormRun.run(WORM)).runId];
    for (const k of Object.keys(HELICAL) as (keyof typeof HELICAL)[]) ids.push((await helicalRun.run({ ...HELICAL, [k]: HELICAL[k] * 2 })).runId);
    for (const k of Object.keys(BEVEL) as (keyof typeof BEVEL)[]) ids.push((await bevelRun.run({ ...BEVEL, [k]: k === 'shaftAngleRad' ? 1.3 : BEVEL[k] * 2 })).runId);
    for (const k of Object.keys(WORM) as (keyof typeof WORM)[]) ids.push((await wormRun.run({ ...WORM, [k]: WORM[k] * 2 })).runId);
    expect(new Set(ids).size).toBe(3 + 5 + 4 + 5);
  });
  it('refuses a bad, missing or extra input with no partial result', () => {
    const { teeth1: _, ...missing } = HELICAL; void _;
    for (const bad of [{ ...HELICAL, teeth1: 20.5 }, { ...HELICAL, omega1RadS: Infinity }, missing, { ...HELICAL, extra: 1 }]) { const r = helicalRun.model.validate(bad); expect(r.ok).toBe(false); expect(r).not.toHaveProperty('value'); }
    expect(bevelRun.model.validate({ ...BEVEL, shaftAngleRad: 0 }).ok).toBe(false); expect(wormRun.model.validate({ ...WORM, wormStarts: 0 }).ok).toBe(false);
  });
});
