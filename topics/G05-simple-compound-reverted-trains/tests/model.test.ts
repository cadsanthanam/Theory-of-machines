// G05 model against the independent chapter fixtures (tests/reference.json, copied from the chapter reference), and the input rules
// that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import * as model from '../model';
import type { DesignInput, LoopInput, TrainData, TrainInput, TrainStage } from '../model';

type Case = { id: string; inputs: Record<string, unknown>; expected: { status: string; classification: string | null; diagnostics: string[]; outputs: Record<string, unknown> } };
const cases = ref.cases as unknown as Case[];
const run = (i: Record<string, unknown>) => ('gears' in i ? model.loopCanTurn(i as unknown as LoopInput) : 'targetTrainValue' in i ? model.designTrain(i as unknown as DesignInput) : model.solveTrain(i as unknown as TrainInput));
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code).sort();
const { relative, floor } = ref.tolerance;
const near = (got: unknown, want: number, scale: number, what: string) => { expect(typeof got, what).toBe('number'); expect(Math.abs((got as number) - want), what).toBeLessThanOrEqual(floor * scale + relative * Math.abs(want)); };

describe('every chapter fixture of this topic', () => {
  it('is here: 21 cases with unique names', () => { expect(cases).toHaveLength(21); expect(new Set(cases.map((c) => c.id)).size).toBe(21); });
  for (const c of cases) it(c.id, () => {
    const r = run(c.inputs), data = (r.data ?? {}) as Record<string, unknown>, stages = c.inputs.stages as TrainStage[];
    expect(r.status).toBe(c.expected.status);
    expect(codes(r)).toEqual([...c.expected.diagnostics].sort());
    expect(data.classification ?? null).toBe(c.expected.classification);
    for (const [key, want] of Object.entries(c.expected.outputs)) {
      const got = data[key];
      if (key.endsWith('_rad_s') || key === 'centreDistances_m') {
        const wants = [want].flat() as number[], gots = [got].flat();
        expect(gots, key).toHaveLength(wants.length);
        wants.forEach((w, i) => near(gots[i], w, key === 'centreDistances_m' ? stages[i]!.module_m : Math.abs(Number(c.inputs.omegaIn_rad_s)) || 1, `${key} ${i}`));
      } else if (key === 'trainValue' || key === 'loopProduct') near(got, want as number, 1, key);
      else expect(got, key).toEqual(want); // counts, words, true/false/null and lists of tooth counts
    }
    if (Object.keys(c.expected.outputs).length === 0) expect(r.data).toBeUndefined();
    for (const d of r.diagnostics) { expect(d.message.length).toBeGreaterThan(10); expect(d.fields.length).toBeGreaterThan(0); for (const f of d.fields) expect(Object.keys(c.inputs)).toContain(f.split('.')[0]); }
  });
  it('a train at rest gives plain zeros, never minus zero', () => {
    const r = model.solveTrain(cases.find((c) => c.id === 'G05-F7')!.inputs as unknown as TrainInput);
    expect(r.data!.shaftSpeeds_rad_s!.every((w) => Object.is(w, 0))).toBe(true);
  });
});

const S = (zDriver: number, zDriven: number, patch: Partial<TrainStage> = {}): TrainStage => ({ zDriver, zDriven, mesh: 'external', module_m: 0.003, driverIsPreviousDriven: false, ...patch });
const T = (stages: TrainStage[], patch: Partial<TrainInput> = {}): TrainInput => ({ stages, omegaIn_rad_s: 100, reverted: false, ...patch });
const idler = { driverIsPreviousDriven: true } as const, ring = { mesh: 'internal' } as const;
const refused = (r: ReturnType<typeof run>, status: string, ...want: string[]) => { expect(r.status).toBe(status); expect(codes(r)).toEqual(want.sort()); };
const solved = (i: TrainInput): TrainData => { const r = model.solveTrain(i); if (r.status !== 'valid') throw new Error(r.status + codes(r)); return r.data; };

describe('input rules of a train that have no chapter fixture', () => {
  it('an unknown mesh, a module that is not above zero, a speed that is not finite', () => {
    refused(model.solveTrain(T([S(20, 40, { mesh: 'bevel' as 'external' })])), 'invalid-input', 'mesh-unknown');
    for (const m of [0, -0.002, NaN, Infinity]) refused(model.solveTrain(T([S(20, 40, { module_m: m })])), 'invalid-input', 'module-not-positive');
    for (const w of [NaN, Infinity]) refused(model.solveTrain(T([S(20, 40)], { omegaIn_rad_s: w })), 'invalid-input', 'speed-not-finite');
  });
  it('an idler flag on the first stage', () => { refused(model.solveTrain(T([S(20, 40, idler)])), 'invalid-input', 'idler-without-previous-stage'); });
  it('tooth counts from 3 to 500 only', () => {
    for (const z of [2, 501, -20]) refused(model.solveTrain(T([S(z, 40)])), 'invalid-input', 'teeth-out-of-range');
    refused(model.solveTrain(T([S(NaN, 40)])), 'invalid-input', 'teeth-not-integer');
    expect(model.solveTrain(T([S(3, 500)])).status).toBe('valid');
  });
  it('gives one diagnostic for each code and names every field', () => {
    const r = model.solveTrain(T([S(20.5, 0), S(1, 40.5)]));
    refused(r, 'invalid-input', 'teeth-not-integer', 'teeth-out-of-range');
    expect(r.diagnostics.find((d) => d.code === 'teeth-not-integer')!.fields).toEqual(['stages.0.zDriver', 'stages.1.zDriven']);
  });
  it('a ring that is not larger than its pinion, in any stage', () => { for (const z of [20, 18]) refused(model.solveTrain(T([S(20, 40), S(20, z, ring)])), 'infeasible', 'ring-not-larger-than-pinion'); });
  it('a ring cannot be an idler, but it can end a simple train and its shaft can carry a second gear', () => {
    refused(model.solveTrain(T([S(20, 60, ring), S(60, 30, idler)])), 'infeasible', 'idler-is-ring');
    refused(model.solveTrain(T([S(20, 60, ring), S(60, 90, { ...ring, ...idler })])), 'infeasible', 'idler-is-ring'); // a ring round a ring needs outside teeth too
    expect(solved(T([S(24, 18), S(18, 60, { ...ring, ...idler })]))).toMatchObject({ trainKind: 'simple', stagesShareCentreDistance: null });
    expect(solved(T([S(20, 60, ring), S(60, 30)])).trainKind).toBe('compound');
  });
  it('reverted asked of one stage or of a train with an idler', () => {
    refused(model.solveTrain(T([S(20, 40)], { reverted: true })), 'unsupported', 'reverted-needs-two-stages-without-idler');
    refused(model.solveTrain(T([S(20, 30), S(30, 20, idler)], { reverted: true })), 'unsupported', 'reverted-needs-two-stages-without-idler');
  });
});

describe('properties of a train', () => {
  const sizes = [12, 19, 35, 60, 100];
  it('an idler of any size leaves the size of the train value alone and reverses the direction', () => {
    const plain = solved(T([S(20, 50)]));
    for (const z of sizes) {
      const one = solved(T([S(20, z), S(z, 50, idler)]));
      expect(one.trainValue).toBeCloseTo(0.4, 14); expect(plain.trainValue).toBe(-0.4);
      expect(one.shaftSpeeds_rad_s[1]).toBeCloseTo((-20 / z) * 100, 10); // the idler itself does change speed
      for (const y of sizes) expect(solved(T([S(20, z), S(z, y, idler), S(y, 50, idler)])).trainValue).toBeCloseTo(-0.4, 14);
    }
  });
  it('the same tooth counts as two gears on one shaft do change the train value', () => { expect(solved(T([S(20, 35), S(28, 50)])).trainValue).toBeCloseTo((20 * 28) / (35 * 50), 14); });
  it('running products end in the train value, and each shaft is the input times its running product', () => {
    const d = solved(T([S(18, 54), S(20, 70), S(16, 80, ring)], { omegaIn_rad_s: -50 }));
    expect(d.meshRatios).toEqual([-18 / 54, -20 / 70, 16 / 80]); expect(d.runningProducts).toHaveLength(3); expect(d.runningProducts[2]).toBe(d.trainValue);
    d.runningProducts.forEach((p, i) => expect(d.shaftSpeeds_rad_s[i + 1]).toBeCloseTo(-50 * p, 10));
  });
  it('a single pair is named so, and equal centre distances alone do not make a train reverted', () => {
    expect(solved(T([S(20, 40)]))).toMatchObject({ trainKind: 'single-pair', classification: 'in-line', stagesShareCentreDistance: null });
    expect(solved(T([S(20, 40), S(15, 45)]))).toMatchObject({ classification: 'in-line', stagesShareCentreDistance: true });
  });
  it('the module changes no speed', () => { expect(solved(T([S(18, 54), S(20, 70, { module_m: 0.008 })])).shaftSpeeds_rad_s).toEqual(solved(T([S(18, 54), S(20, 70)])).shaftSpeeds_rad_s); });
});

describe('a closed loop of external gears', () => {
  const loop = (n: number) => ({ gears: [20, 30, 40, 25, 33].slice(0, n), meshes: Array.from({ length: n }, (_, i) => [i, (i + 1) % n] as const) });
  it('can turn with an even number of gears and is locked with an odd number', () => {
    for (const n of [3, 4, 5]) { const r = model.loopCanTurn(loop(n)); expect(r.status).toBe(n % 2 ? 'infeasible' : 'valid'); expect(r.data!.loopProduct).toBeCloseTo((-1) ** n, 12); expect(codes(r)).toEqual(n % 2 ? ['locked-loop'] : []); }
  });
  it('refuses meshes that do not close, repeat a gear or name no gear, and bad tooth counts', () => {
    const { gears } = loop(4);
    for (const meshes of [[], [[0, 1], [1, 0]], [[0, 1], [1, 2], [2, 3]], [[0, 1], [2, 3], [3, 0]], [[0, 1], [1, 2], [2, 9]], [[0, 0], [0, 0], [0, 0]]] as const) refused(model.loopCanTurn({ gears, meshes }), 'invalid-input', 'loop-not-closed');
    refused(model.loopCanTurn({ ...loop(3), gears: [20.5, 2, 40] }), 'invalid-input', 'teeth-not-integer', 'teeth-out-of-range');
  });
});

describe('the search for tooth counts', () => {
  const D: DesignInput = { targetTrainValue: 0.1, minimumTeeth: 18, maximumTeeth: 90, reverted: true, stages: 2, meshes: ['external', 'external'] };
  it('refuses unusable inputs, each with its own code', () => {
    refused(model.designTrain({ ...D, targetTrainValue: NaN }), 'invalid-input', 'target-not-finite');
    refused(model.designTrain({ ...D, targetTrainValue: 0 }), 'invalid-input', 'target-is-zero');
    refused(model.designTrain({ ...D, minimumTeeth: 18.5 }), 'invalid-input', 'teeth-not-integer');
    refused(model.designTrain({ ...D, minimumTeeth: 2 }), 'invalid-input', 'teeth-out-of-range');
    refused(model.designTrain({ ...D, minimumTeeth: 91 }), 'invalid-input', 'tooth-limits-reversed');
    refused(model.designTrain({ ...D, meshes: ['external', 'bevel' as 'external'] }), 'invalid-input', 'mesh-unknown');
    refused(model.designTrain({ ...D, stages: 3 }), 'unsupported', 'design-needs-two-stages');
    refused(model.designTrain({ ...D, meshes: ['external'] }), 'unsupported', 'design-needs-two-stages');
    refused(model.designTrain({ ...D, maximumTeeth: 118 }), 'unsupported', 'search-too-large');
    expect(model.designTrain({ ...D, maximumTeeth: 117 }).status).toBe('valid');
  });
  it('two external meshes cannot reverse the output', () => { refused(model.designTrain({ ...D, targetTrainValue: -0.1 }), 'infeasible', 'no-integer-solution'); });
  it('finds the reverted train with an internal second mesh of the chapter plan, and only true ones', () => {
    const r = model.designTrain({ ...D, targetTrainValue: -0.125, minimumTeeth: 20, maximumTeeth: 80, meshes: ['external', 'internal'] });
    expect(r.data!.solutions).toContainEqual([20, 40, 20, 80]);
    for (const [a, b, c, d] of r.data!.solutions!) { expect(a + b).toBe(d - c); expect(a * c * 8).toBe(b * d); }
  });
  it('without the reverted condition it finds exactly what a plain integer search finds', () => {
    const got = model.designTrain({ ...D, reverted: false, targetTrainValue: 1 / 12, minimumTeeth: 15, maximumTeeth: 60 }).data!.solutions!, want: string[] = [];
    for (let a = 15; a <= 60; a++) for (let b = 15; b <= 60; b++) for (let c = 15; c <= 60; c++) for (let d = 15; d <= 60; d++) if (12 * a * c === b * d) want.push([a, b, c, d].join());
    expect(got.map((s) => s.join()).sort()).toEqual(want.sort()); expect(got).toHaveLength(22);
  });
});
