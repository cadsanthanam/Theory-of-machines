// G03 run adapter (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { canonicalJson } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { queryContact, solveContact } from '../model';
import type { ContactInput } from '../model';
import { contactPathRun } from '../run';
import type { ContactPathRunInput } from '../run';
import { metadata } from '../topic';

const toRun = (i: ContactInput): ContactPathRunInput => ({ moduleM: i.module_m, teeth1: i.z1, teeth2: i.z2, pressureAngleRad: i.pressureAngle_rad, addendumCoefficient1: i.addendumCoefficient1, addendumCoefficient2: i.addendumCoefficient2, omega1RadS: i.omega1_rad_s });
const pairs = ref.cases.filter((c) => 'z1' in c.inputs && c.expected.status !== 'invalid-input').map((c) => { const { query, ...input } = c.inputs as unknown as ContactInput & { query?: { turnFromPitchPoint_rad: number } }; return { id: c.id, status: c.expected.status, input: input as ContactInput, turn: query?.turnFromPitchPoint_rad }; });
const INPUT = toRun(pairs.find((c) => c.id === 'G03-F1')!.input);
const CHANGED: ContactPathRunInput = { moduleM: 0.0041, teeth1: 19, teeth2: 44, pressureAngleRad: 0.35, addendumCoefficient1: 0.8, addendumCoefficient2: 0.9, omega1RadS: -78 };

describe('G03 runs', () => {
  it('covers the 17 pair fixtures that have a result, 5 of them queries', () => { expect(pairs).toHaveLength(17); expect(pairs.filter((c) => c.turn !== undefined)).toHaveLength(5); });
  for (const { id, status, input, turn } of pairs) it(id, async () => {
    const run = await contactPathRun.run(toRun(input));
    expect(run.result).toEqual(solveContact(input));
    if (turn === undefined) expect(run.result.status).toBe(status);
    else { const q = contactPathRun.model.query(run, turn); expect(q).toEqual(queryContact(input, turn)); expect(q.status).toBe(status); }
  });
  it('the identity is the SHA-256 of the canonical snapshot, whatever the key order, and names both models it uses', async () => {
    const a = await contactPathRun.run(INPUT), b = await contactPathRun.run(Object.fromEntries(Object.entries(INPUT).reverse()) as typeof INPUT);
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex')); expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'G03', modelId: 'contact-path', modelVersion: metadata.modelApiVersion, conventionId: 'G-xy-ccw-v1', parametersSI: INPUT, solverConfig: { modelG01: '0.1.0', modelG02: '0.1.0' } });
  });
  it('the identity changes with every input', async () => {
    const ids = new Set([(await contactPathRun.run(INPUT)).runId]);
    for (const [key, value] of Object.entries(CHANGED)) ids.add((await contactPathRun.run({ ...INPUT, [key]: value })).runId);
    expect(ids.size).toBe(1 + Object.keys(INPUT).length);
  });
  it('refuses a bad, missing or extra input with no partial result', async () => {
    const { teeth1: _, ...missing } = INPUT; void _;
    for (const bad of [{ ...INPUT, teeth1: 20.5 }, { ...INPUT, addendumCoefficient1: 0 }, { ...INPUT, pressureAngleRad: 1 }, { ...INPUT, omega1RadS: NaN }, missing, { ...INPUT, extra: 1 }]) { const checked = contactPathRun.model.validate(bad); expect(checked.ok).toBe(false); expect(checked).not.toHaveProperty('value'); }
    await expect(contactPathRun.run({ ...INPUT, moduleM: 0 })).rejects.toMatchObject({ status: 'invalid-input' });
  });
  it('the coordinate range holds every contact interval of the model domain, and a turn outside it is refused', async () => {
    let widest = 0;
    for (const z1 of [3, 4, 12, 500]) for (const z2 of [3, 12, 500]) for (const deg of [10, 20, 30]) for (const k of [0.1, 1.5]) { const r = solveContact({ module_m: 1, z1, z2, pressureAngle_rad: deg * (Math.PI / 180), addendumCoefficient1: k, addendumCoefficient2: k, omega1_rad_s: 1 }); if (r.status === 'valid' || r.status === 'event-limited') widest = Math.max(widest, ...r.data.validTurnInterval_rad.map(Math.abs)); }
    expect(widest).toBeGreaterThan(1); expect(widest).toBeLessThan(2 * Math.PI);
    expect(contactPathRun.model.query(await contactPathRun.run(INPUT), 7).status).toBe('invalid-input');
  });
});
