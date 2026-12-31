// G02 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { queryMesh, solveMesh } from '../model';
import type { MeshInput } from '../model';
import { involuteMeshRun } from '../run';
import type { InvoluteMeshRunInput } from '../run';
import { metadata } from '../topic';

const toRun = (i: MeshInput): InvoluteMeshRunInput => ({ moduleM: i.module_m, teeth1: i.z1, teeth2: i.z2, cutterPressureAngleRad: i.cutterPressureAngle_rad, addendumCoefficient1: i.addendumCoefficient1, addendumCoefficient2: i.addendumCoefficient2, centreDistanceM: i.centreDistance_m });
const meshes = ref.cases.filter((c) => 'z1' in c.inputs).map((c) => { const { query, ...input } = c.inputs as unknown as MeshInput & { query?: { turnFromPitchPoint_rad: number } }; return { id: c.id, status: c.expected.status, input: input as MeshInput, turn: query?.turnFromPitchPoint_rad }; });
const INPUT = toRun(meshes.find((c) => c.id === 'G02-F4')!.input);
const CHANGED: InvoluteMeshRunInput = { moduleM: 0.0041, teeth1: 19, teeth2: 44, cutterPressureAngleRad: 0.35, addendumCoefficient1: 0.8, addendumCoefficient2: 0.9, centreDistanceM: 0.1265 };

describe('G02 runs', () => {
  it('covers the 10 pair fixtures, 3 of them queries', () => { expect(meshes).toHaveLength(10); expect(meshes.filter((c) => c.turn !== undefined)).toHaveLength(3); });
  for (const { id, status, input, turn } of meshes) it(id, async () => {
    const run = await involuteMeshRun.run(toRun(input));
    expect(run.result).toEqual(solveMesh(input));
    if (turn === undefined) expect(run.result.status).toBe(status);
    else { const q = involuteMeshRun.model.query(run, turn); expect(q).toEqual(queryMesh(input, turn)); expect(q.status).toBe(status); }
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and names the G01 model it uses', async () => {
    const a = await involuteMeshRun.run(INPUT), b = await involuteMeshRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G02', modelId: 'involute-mesh', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT, solverConfig: { modelG01: '0.1.0' } });
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await involuteMeshRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await involuteMeshRun.run({ ...INPUT, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('refuses a bad, missing or extra input with no partial result', async () => {
    const { teeth1: _, ...missing } = INPUT; void _;
    for (const bad of [{ ...INPUT, teeth1: 20.5 }, { ...INPUT, centreDistanceM: 0 }, { ...INPUT, cutterPressureAngleRad: 1 }, { ...INPUT, moduleM: NaN }, missing, { ...INPUT, extra: 1 }]) { const checked = involuteMeshRun.model.validate(bad); expect(checked.ok).toBe(false); expect(checked).not.toHaveProperty('value'); }
    await expect(involuteMeshRun.run({ ...INPUT, addendumCoefficient1: 2 })).rejects.toMatchObject({ status: 'invalid-input' });
  });
  it('the coordinate range holds every contact interval of the model domain, and a turn outside it is refused', async () => {
    let widest = 0;
    for (const z1 of [3, 4, 12, 500]) for (const z2 of [3, 12, 500]) for (const deg of [10, 20, 30]) for (const k of [0.1, 1.5]) for (const extra of [0, 1]) {
      const r = solveMesh({ module_m: 1, z1, z2, cutterPressureAngle_rad: deg * (Math.PI / 180), addendumCoefficient1: k, addendumCoefficient2: k, centreDistance_m: (z1 + z2) / 2 + extra });
      if (r.status === 'valid') widest = Math.max(widest, ...r.data.validTurnInterval_rad.map(Math.abs));
    }
    expect(widest).toBeGreaterThan(1); expect(widest).toBeLessThan(2 * Math.PI);
    expect(involuteMeshRun.model.query(await involuteMeshRun.run(INPUT), 7).status).toBe('invalid-input');
  });
});
