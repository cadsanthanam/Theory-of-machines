// K04 run adapters (master S2): the model's own numbers bit for bit, a stable run identity, and refusals with nothing partial.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { canonicalJson, snapshotIdentity } from '../../../src/shared/scientific-run';
import type { Run, Snapshot } from '../../../src/shared/scientific-run';
import ref from './reference.json';
import { CLAMP, CLAMP_IN_LINE, CLAMP_OPEN, clampCentres, engineCentres, fourBarCentres, meet, wheelAt } from '../model';
import { clampCentresRun, engineCentresRun, fourBarCentresRun, wheelRun } from '../run';
import { metadata } from '../topic';

type Lengths = [number, number, number, number];
const DEG = Math.PI / 180, STEPS = Array.from({ length: 721 }, (_, i) => (i / 720) * 2 * Math.PI);
const engine = (rMm: number, lMm: number, omegaRadS: number) => ({ crankM: rMm / 1000, rodM: lMm / 1000, omegaRadS });
const fourBar = (mm: readonly number[], omega2RadS: number) => ({ crankM: mm[0]! / 1000, couplerM: mm[1]! / 1000, rockerM: mm[2]! / 1000, frameM: mm[3]! / 1000, omega2RadS });
const codes = (q: { diagnostics: { code: string; fields: string[] }[] }) => q.diagnostics.map((d) => [d.code, ...d.fields]);

describe('K04 run outputs equal the direct model call exactly', () => {
  it('K04-F1 and K04-P2: the wheel', async () => {
    for (const [R, vc] of [[0.1, 1], [0.3, 2]] as const)
      expect((await wheelRun.run({ radiusM: R, centreSpeedMS: vc })).result).toEqual({ status: 'valid', data: wheelAt(R, vc), diagnostics: [] });
  });
  for (const e of ref.engines) it(`engine, reference case ${e.id}`, async () => {
    const run = await engineCentresRun.run(engine(e.rMm, e.lMm, e.omega));
    expect(engineCentresRun.model.query(run, e.thetaRad).data).toEqual(engineCentres(e.rMm, e.lMm, e.thetaRad, e.omega));
  });
  for (const f of ref.fourbars) it(`four-bar, reference case ${f.id}`, async () => {
    const run = await fourBarCentresRun.run(fourBar(f.lengthsMm, f.omega2));
    expect(fourBarCentresRun.model.query(run, f.thetaRad)).toEqual({ status: 'valid', data: fourBarCentres(f.lengthsMm as Lengths, f.thetaRad, f.omega2), diagnostics: [] });
  });
  it('at 721 crank angles, both senses of the crank', async () => {
    for (const w of [10, -10]) {
      const a = await engineCentresRun.run(engine(40, 140, w)), b = await fourBarCentresRun.run(fourBar([30, 60, 70, 80], w));
      for (const theta of STEPS) {
        expect(engineCentresRun.model.query(a, theta).data).toEqual(engineCentres(40, 140, theta, w));
        expect(fourBarCentresRun.model.query(b, theta).data).toEqual(fourBarCentres([30, 60, 70, 80], theta, w));
      }
    }
  });
});

describe('K04 clamp run (F8 to F12)', () => {
  it('equals the direct model call at the reference cases and over the swing', async () => {
    const run = await clampCentresRun.run({});
    for (const h of [...ref.clamps.map((c) => c.handleDeg * DEG), ...Array.from({ length: 101 }, (_, i) => CLAMP_IN_LINE + (i / 100) * (CLAMP_OPEN - CLAMP_IN_LINE))].filter((h) => h <= CLAMP_OPEN))
      expect(clampCentresRun.model.query(run, h)).toEqual({ status: 'valid', data: clampCentres(h), diagnostics: [] });
    expect(run.result).toMatchObject({ status: 'valid', data: { periodic: false, intervals: [{ minSI: CLAMP_IN_LINE, maxSI: CLAMP_OPEN }] } });
  });
  it('records the sizes of its one clamp and the M07 version, takes no input, and refuses an angle outside its range', async () => {
    const run = await clampCentresRun.run({}), config = run.input.solverConfig;
    expect(run.runId).toBe(createHash('sha256').update(canonicalJson(run.input), 'utf8').digest('hex'));
    expect(config).toMatchObject({ handlePivotX: CLAMP.A[0], handlePivotY: CLAMP.A[1], handleCrank: CLAMP.a, link: CLAMP.b, armPinX: CLAMP.c[0], armPinY: CLAMP.c[1], jaw: CLAMP.jaw, modelM07: '0.1.0' });
    expect(clampCentresRun.model.solve({ ...run.input, solverConfig: { ...config, link: 0.09 } }).status).toBe('unsupported');
    expect(clampCentresRun.model.validate({ jaw: 0.1 }).ok).toBe(false);
    for (const h of [0, 4.9 * DEG, 106 * DEG, NaN]) { const q = clampCentresRun.model.query(run, h); expect(q.status).toBe('invalid-input'); expect(q).not.toHaveProperty('data'); }
  });
});

// Draft reading of master S2, awaiting the owner: the contract has no status for a centre at infinity (topic SSOT section 6).
describe('K04 centre at infinity', () => {
  it('K04-F4 and 270 degrees: valid, no centre, the model status kept, and a diagnostic that names the centre', async () => {
    const run = await engineCentresRun.run(engine(40, 140, 100));
    for (const d of [90, 270]) {
      const q = engineCentresRun.model.query(run, d * DEG);
      expect(q.status).toBe('valid');
      expect(q.data).toMatchObject({ status: 'at-infinity', omega3: 0 });
      expect(q.data).not.toHaveProperty('I13');
      expect(q.diagnostics).toEqual([{ code: 'centre-at-infinity', message: 'The two lines never cross: the rod is not turning at this instant.', fields: ['I13', 'distA'] }]);
    }
    expect(engineCentresRun.model.query(run, 60 * DEG).diagnostics).toEqual([]);
  });
  // One step of topic SSOT 2.1 is 1 degree. Four-bar 60/100/70/120: the coupler AB is level where cos(theta) = -0.375 (A and B at one height).
  const LEVEL = Math.acos(-0.375), LINKS: Lengths = [60, 100, 70, 120];
  // Preset 30/60/70/80: with the rocker parallel to the crank, |AB| = 60 gives (80 + 40 cos(theta))^2 + (40 sin(theta))^2 = 60^2, so cos(theta) = -0.6875.
  const PRESET: Lengths = [30, 60, 70, 80], SIDE_BY_SIDE = Math.acos(-0.6875);
  const POSES = [
    { name: 'engine at 90 degrees', theta: 90 * DEG, omitted: ['I13', 'distA'], status: 'at-infinity', says: 'The two lines never cross: the rod is not turning at this instant.', run: () => engineCentresRun.run(engine(40, 140, 100)), at: engineCentresRun.model.query, direct: (t: number) => engineCentres(40, 140, t, 100) },
    { name: 'engine at 270 degrees', theta: 270 * DEG, omitted: ['I13', 'distA'], status: 'at-infinity', says: 'The two lines never cross: the rod is not turning at this instant.', run: () => engineCentresRun.run(engine(40, 140, 100)), at: engineCentresRun.model.query, direct: (t: number) => engineCentres(40, 140, t, 100) },
    { name: 'four-bar with the coupler level', theta: LEVEL, omitted: ['I24', 'd12', 'd14'], status: 'at-infinity', says: 'The coupler is parallel to the frame: the crank and the rocker turn at the same speed.', run: () => fourBarCentresRun.run(fourBar(LINKS, 10)), at: fourBarCentresRun.model.query, direct: (t: number) => fourBarCentres(LINKS, t, 10) },
    { name: 'four-bar with the crank and rocker parallel', theta: SIDE_BY_SIDE, omitted: ['I13', 'omega3'], status: 'valid', says: 'The crank and the rocker are parallel: the coupler is not turning at this instant.', run: () => fourBarCentresRun.run(fourBar(PRESET, 10)), at: fourBarCentresRun.model.query, direct: (t: number) => fourBarCentres(PRESET, t, 10) },
  ] as const;
  it.each(POSES)('$name: every output left out is named there, and is present without a diagnostic one step either side', async (pose) => {
    const run = await pose.run(), at = pose.at as (r: unknown, t: number) => ReturnType<typeof engineCentresRun.model.query>;
    const q = at(run, pose.theta);
    expect(q.status).toBe('valid');
    expect(q.data).toEqual(pose.direct(pose.theta));
    expect(q.data!.status).toBe(pose.status);
    expect(q.diagnostics).toEqual([{ code: 'centre-at-infinity', message: pose.says, fields: [...pose.omitted] }]);
    expect(JSON.stringify(q)).not.toContain('null');
    for (const step of [-DEG, DEG]) {
      const near = at(run, pose.theta + step);
      expect(near).toEqual({ status: 'valid', data: pose.direct(pose.theta + step), diagnostics: [] });
      // what the model gives here and not at the instant itself is exactly what the diagnostic names
      expect(Object.keys(near.data!).filter((k) => !(k in q.data!)).sort()).toEqual([...pose.omitted].sort());
    }
  });
  it('a diagnostic is there exactly when the model leaves a centre out', async () => {
    let missing = 0;
    for (const mm of [[30, 60, 70, 80], [40, 80, 40, 80], [50, 120, 100, 150]]) {
      const run = await fourBarCentresRun.run(fourBar(mm, 10));
      for (const theta of STEPS) {
        const q = fourBarCentresRun.model.query(run, theta);
        if (q.status !== 'valid') continue;
        const expected = ([['I13', 'omega3'], ['I24', 'd12', 'd14']] as const).filter(([k]) => q.data![k] === undefined).map((keys) => ['centre-at-infinity', ...keys]);
        for (const [, ...keys] of expected) for (const k of keys) expect(q.data).not.toHaveProperty(k);
        expect(codes(q)).toEqual(expected);
        missing += expected.length;
      }
    }
    expect(missing).toBeGreaterThan(0);
  });
  it('the parallel tolerance on the run is the one the model uses', () => {
    const limit = engineCentresRun.snapshot(engine(40, 140, 100)).solverConfig.parallelRelative as number;
    expect(meet([0, 0], [1, 0], [0, 1], [1, limit / 2])).toBeNull();
    expect(meet([0, 0], [1, 0], [0, 1], [1, limit * 2])).not.toBeNull();
  });
});

describe('K04 statuses', () => {
  it('singular and infeasible positions carry no numbers, and the run says its sweep is limited', async () => {
    const run = await fourBarCentresRun.run(fourBar([50, 40, 30, 100], 10)), q = fourBarCentresRun.model.query(run, Math.PI / 2);
    expect(q.status).toBe('infeasible');
    expect(q).not.toHaveProperty('data');
    expect(run.result.status).toBe('event-limited');
    const lined = await fourBarCentresRun.run(fourBar([40, 80, 40, 80], 10));
    expect(fourBarCentres([40, 80, 40, 80], 0, 10).status).toBe('singular');
    const s = fourBarCentresRun.model.query(lined, 0);
    expect(s.status).toBe('singular');
    expect(s).not.toHaveProperty('data');
    expect(s.diagnostics[0]!.message).toBe(fourBarCentres([40, 80, 40, 80], 0, 10).message);
  });
  it('the presets turn fully', async () => {
    for (const { result } of [await engineCentresRun.run(engine(40, 140, 100)), await fourBarCentresRun.run(fourBar([30, 60, 70, 80], 10))])
      expect(result).toMatchObject({ status: 'valid', data: { periodic: true, events: [], intervals: [{ minSI: 0, maxSI: 2 * Math.PI }] } });
  });
});

type Input = Record<string, number>;
interface Adapter { run(p: Input): Promise<Run<Input, unknown>>; snapshot(p: Input): Snapshot<Input>; source: typeof wheelRun.source extends (p: never) => infer S ? (p: Input) => S : never; model: typeof wheelRun.model }
const common = (a: unknown) => a as Adapter;
const ADAPTERS: { name: string; adapter: Adapter; modelId: string; input: Input; changed: Input; refused: Input[] }[] = [
  { name: 'wheel', adapter: common(wheelRun), modelId: 'rolling-wheel-centre', input: { radiusM: 0.1, centreSpeedMS: 1 }, changed: { radiusM: 0.11, centreSpeedMS: 2 },
    refused: [{ radiusM: 0 }, { radiusM: 1.01 }, { centreSpeedMS: 0 }, { centreSpeedMS: -1 }, { centreSpeedMS: 10.1 }] },
  { name: 'engine', adapter: common(engineCentresRun), modelId: 'slider-crank-centres', input: engine(40, 140, 100), changed: { crankM: 0.041, rodM: 0.141, omegaRadS: 101 },
    refused: [{ crankM: 0.01 }, { rodM: 0.03 }, { rodM: 0.301 }, { omegaRadS: 0 }, { omegaRadS: 1001 }] },
  { name: 'four-bar', adapter: common(fourBarCentresRun), modelId: 'four-bar-centres', input: fourBar([30, 60, 70, 80], 10),
    changed: { crankM: 0.031, couplerM: 0.061, rockerM: 0.071, frameM: 0.081, omega2RadS: 11 },
    refused: [{ crankM: 0.008 }, { frameM: 0.301 }, { couplerM: 0.0605 }, { omega2RadS: 0 }, { omega2RadS: -1001 }] },
];
describe.each(ADAPTERS)('K04 $name run identity and refusals', ({ adapter, modelId, input, changed, refused }) => {
  it('the run ID is the SHA-256 of the canonical snapshot, the same for equal inputs in any key order', async () => {
    const a = await adapter.run(input), b = await adapter.run(Object.fromEntries(Object.entries(input).reverse()));
    expect(a.runId).toBe(createHash('sha256').update(canonicalJson(a.input), 'utf8').digest('hex'));
    expect(b.runId).toBe(a.runId);
    expect(a.input).toMatchObject({ topicId: 'K04', modelId, modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1', parametersSI: input });
    expect(Object.isFrozen(a.input.parametersSI)).toBe(true);
  });
  it('the run ID changes with every input', async () => {
    const seen = new Set([(await adapter.run(input)).runId]);
    for (const [key, value] of Object.entries(changed)) seen.add((await adapter.run({ ...input, [key]: value })).runId);
    expect(Object.keys(changed).sort()).toEqual(Object.keys(input).sort());
    expect(seen.size).toBe(1 + Object.keys(input).length);
  });
  it('hashes every declared solver setting, and refuses any other setting, model or version', async () => {
    const snapshot = adapter.snapshot(input), id = (await adapter.run(input)).runId;
    expect(snapshot.solverConfig).toEqual(Object.fromEntries(Object.entries(adapter.source(input).solver).map(([k, s]) => [k, s.value])));
    expect(id).toBe(await snapshotIdentity(snapshot));
    for (const key of [...Object.keys(snapshot.solverConfig), 'extra']) {
      const other = { ...snapshot, solverConfig: { ...snapshot.solverConfig, [key]: 7 } };
      expect(await snapshotIdentity(other)).not.toBe(id);
      const solved = adapter.model.solve(other as never);
      expect(solved.status).toBe('unsupported');
      expect(solved).not.toHaveProperty('data');
    }
    for (const other of [{ modelVersion: '9.9.9' }, { topicId: 'X' }, { modelId: 'other' }, { conventionId: 'other' }, { schemaVersion: 2 }, { extra: 1 }])
      expect(adapter.model.solve({ ...snapshot, ...other } as never).status).toBe('unsupported');
  });
  it('invalid input gives invalid-input, a reason and nothing partial, and no run', async () => {
    const good = adapter.snapshot(input);
    const bad: unknown[] = [
      ...refused.map((patch) => ({ ...input, ...patch })),
      ...Object.keys(input).flatMap((key) => [NaN, Infinity, '1', undefined].map((value) => ({ ...input, [key]: value }))),
      Object.fromEntries(Object.entries(input).slice(1)),
      { ...input, unknown: 1 },
    ];
    for (const p of bad) {
      const what = JSON.stringify(p), solved = adapter.model.solve({ ...good, parametersSI: p } as never);
      expect(adapter.model.validate(p).ok, what).toBe(false);
      expect(solved.status, what).toBe('invalid-input');
      expect(solved, what).not.toHaveProperty('data');
      expect(solved.diagnostics[0]!.message.length, what).toBeGreaterThan(10);
      await expect(adapter.run(p as Input), what).rejects.toMatchObject({ status: 'invalid-input' });
    }
  });
});
it('K04 sweeps refuse a crank angle outside 0 to 2 pi', async () => {
  const a = await engineCentresRun.run(engine(40, 140, 100)), b = await fourBarCentresRun.run(fourBar([30, 60, 70, 80], 10));
  for (const x of [-0.1, 7, NaN, Infinity]) for (const q of [engineCentresRun.model.query(a, x), fourBarCentresRun.model.query(b, x)]) {
    expect(q.status, String(x)).toBe('invalid-input');
    expect(q).not.toHaveProperty('data');
  }
});
