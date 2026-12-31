// V05 models against every fixture of draft/fixtures.json, read in place, then the property tests of SSOT 5.2 and the input rules that
// no fixture covers. Expected numbers never come from the model. Frequency-only cases give no start, so a start at rest is added.
// Where a fixture states a sampled figure (a chord gap, a largest swing), the sample points are those the reference output describes.
import { describe, expect, it } from 'vitest';
import * as v01 from '../../V01-free-undamped-vibration/model';
import * as v03 from '../../V03-forced-vibration-resonance/model';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { DesignOutput, ForcedOutput, ForcedParameters, FreeOutput, FreeParameters, FreeSnapshot, Mode, Modes } from '../model';

type Leaf = { value: unknown; atol?: number; rtol?: number; unit?: string; compare?: string };
type Bag = Record<string, unknown>;
type Fixture = { id: string; inputsSI: Bag; expected: Bag };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = new Map(fixtures.map((f) => [f.id, f]));

/** Leaves that a test has compared; at the end every leaf of every fixture must be here. */
const seen = new Set<Leaf>();
const isLeaf = (x: unknown): x is Leaf => typeof x === 'object' && x !== null && 'value' in x && ('atol' in x || 'compare' in x);

function near(got: unknown, leaf: unknown, what = ''): void {
  if (!isLeaf(leaf)) throw Error(`no fixture value for ${what}`);
  seen.add(leaf);
  const wants = [leaf.value].flat(), gots = [got].flat();
  expect(gots, what).toHaveLength(wants.length);
  wants.forEach((want, i) => {
    if (leaf.compare === 'exact') return expect(gots[i], what).toBe(want);
    expect(typeof gots[i], what).toBe('number');
    if (leaf.compare === 'upper bound') return expect(Math.abs(gots[i] as number), what).toBeLessThanOrEqual(want as number);
    expect(Math.abs((gots[i] as number) - (want as number)), `${what} ${String(gots[i])} against ${String(want)}`).toBeLessThanOrEqual(leaf.atol! + leaf.rtol! * Math.abs(want as number));
  });
}
const without = (bag: object, ...keys: string[]) => Object.fromEntries(Object.entries(bag).filter(([k]) => !keys.includes(k)));
function data<T>(r: { status: string; data?: unknown; diagnostics: { code: string }[] }): T {
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return r.data as T;
}
const codes = (r: { diagnostics: { code: string }[] }) => [...new Set(r.diagnostics.map((d) => d.code))];
const PI = Math.PI;

/** A free case of a fixture, with a start at rest where the fixture gives none. */
function freeParams(inputs: Bag): FreeParameters {
  const rest = inputs.variant === 'torsional' ? { theta10Rad: 0, theta20Rad: 0 } : { x10M: 0, x20M: 0 };
  return { ...rest, ...inputs } as unknown as FreeParameters;
}
const snapshot = (inputs: Bag) => model.makeSnapshot(freeParams(inputs));
const solve = (inputs: Bag) => data<FreeOutput>(model.solve(snapshot(inputs)));
const at = (input: FreeSnapshot, t: number) => data<model.FreeQuery>(model.query({ input }, t));
const forced = (inputs: Bag) => data<ForcedOutput>(model.evaluateForced(inputs));
const design = (inputs: Bag) => data<DesignOutput>(model.evaluateDesign(inputs));
const pairOf = (i: Bag): Modes => model.modesOf(i.mass1Kg as number, i.mass2Kg as number, i.springLeftNPerM as number, i.springMiddleNPerM as number, i.springRightNPerM as number);
const ratio = (m: Mode) => (m.shapeRatio as { value: number }).value;
const frequencies = (r: Modes) => r.modes.map((m) => m.naturalFrequencyRadPerS) as [number, number];

/** One mode against the entries a fixture gives for it. */
function checkMode(mode: Mode, expected: Bag): void {
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'periodS' && (leaf as Leaf).value === 'omitted') { expect(mode.periodS).toBeUndefined(); near('omitted', leaf); continue; }
    near(key === 'shapeRatio' ? ratio(mode) : (mode as unknown as Bag)[key], leaf, key);
  }
}
/** The free entries that come from one run: both modes, the equation, the node, the shares and the listed times. */
function checkFree(inputs: Bag, expected: Bag, extra: Record<string, () => unknown> = {}): FreeOutput {
  const clean = without(inputs, 'queryTimeS'), r = solve(clean), input = snapshot(clean), node = r.modes.find((m) => m.nodeFraction !== undefined);
  const got: Record<string, () => unknown> = {
    state: () => r.state, frequencyEquation: () => r.frequencyEquation, nodeFraction: () => node?.nodeFraction, nodeFromRotor1M: () => node?.nodePositionM,
    modeSharesM: () => r.modeShares, handOverTimeS: () => r.handOverTimeS, ...extra,
  };
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'mode1' || key === 'mode2') { checkMode(r.modes[key === 'mode1' ? 0 : 1], leaf as Bag); continue; }
    if (key === 'queries' || key === 'at') {
      for (const one of [leaf].flat() as Bag[]) {
        const t = one.tS as number, q = at(input, t);
        near(q.x1, one.x1M, `x1 at ${t}`); near(q.x2, one.x2M, `x2 at ${t}`);
      }
      continue;
    }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key]!(), leaf, key);
  }
  return r;
}
const simple = ({ inputsSI, expected }: Fixture) => { checkFree(inputsSI, expected); };

/** A shaft given by its size: V01's helper first, then the two rotors. */
function rotors(i: Bag): { inputs: Bag; shaft: v01.ShaftOutput } {
  const size = i.shaftHelper as unknown as v01.ShaftInput, shaft = data<v01.ShaftOutput>(v01.solidShaftStiffness(size));
  return { shaft, inputs: { variant: 'torsional', ...(i.rotors as Bag), shaftStiffnessNmPerRad: shaft.torsionalStiffnessNmPerRad, shaft: size } };
}
const forcedChain = (i: Bag, over: Bag = {}) => forced({ ...i, ...over });
function checkForcedPoint(r: ForcedOutput, expected: Bag): void {
  const got: Record<string, unknown> = {
    amplitude1M: r.amplitude1M, amplitude2M: r.amplitude2M, springForceN: r.middleSpringForceAmplitudeN, state: r.state, machineAloneAmplitudeM: r.machineAloneAmplitudeM,
  };
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'k2NPerM' || key === 'forcingRadPerS') continue;
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key], leaf, key);
  }
}
/** An absorber chosen by the helper, put into the forced model on the machine. */
function fitted(helper: Bag, d: DesignOutput, w: number): Bag {
  return {
    variant: 'translational', mass1Kg: helper.machineMassKg, mass2Kg: d.absorberMassKg, springLeftNPerM: helper.machineStiffnessNPerM,
    springMiddleNPerM: d.absorberStiffnessNPerM, springRightNPerM: 0, forceAmplitudeN: helper.forceAmplitudeN, forcingRadPerS: w,
  };
}
function checkDesign({ inputsSI, expected }: Fixture): void {
  const helper = without(inputsSI, 'offTuneForcingRadPerS'), d = design(helper), chain = forced(fitted(helper, d, helper.forcingRadPerS as number));
  const got: Record<string, unknown> = {
    absorberStiffnessNPerM: d.absorberStiffnessNPerM, absorberMassKg: d.absorberMassKg, absorberSwingM: d.absorberSwingM, massRatio: d.massRatio,
    machineNaturalFrequencyRadPerS: d.machineNaturalFrequencyRadPerS, newNaturalFrequenciesRadPerS: d.newNaturalFrequenciesRadPerS,
    ratiosToMachine: d.ratiosToMachine, tunedToMachine: d.tunedToMachine, amplitude1M: chain.amplitude1M, amplitude2M: chain.amplitude2M,
    springForceN: chain.middleSpringForceAmplitudeN,
    // The slip takes the machine's own frequency for the running speed.
    slipMassKg: d.absorberStiffnessNPerM / d.machineNaturalFrequencyRadPerS ** 2,
  };
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'offTune') { checkForcedPoint(forced(fitted(helper, d, inputsSI.offTuneForcingRadPerS as number)), leaf as Bag); continue; }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key], leaf, key);
  }
  if (d.tunedToMachine) d.tunedClosedFormRatios!.forEach((r, i) => expect(r).toBeCloseTo(d.ratiosToMachine[i]!, 9));
}

/** The largest gap between the motion of mass 1 and straight lines joining N samples, at the quarter points of each. */
function chordGap(input: FreeSnapshot, axis: number, N: number): number {
  const x = (t: number) => at(input, t).x1;
  let gap = 0, before = x(0);
  for (let i = 0; i < N; i++) {
    const h = axis / N, t = i * h, after = x((i + 1) * h);
    for (const s of [0.25, 0.5, 0.75]) gap = Math.max(gap, Math.abs(x(t + s * h) - (before + s * (after - before))));
    before = after;
  }
  return gap;
}

const checks: Record<string, (f: Fixture) => void> = {
  'V05-F0': simple, 'V05-F1': simple, 'V05-F10': simple, 'V05-F12': simple, 'V05-F13': simple, 'V05-F15': simple, 'V05-F16': simple, 'V05-F30': simple,
  'V05-F4': simple,
  'V05-F6': simple,
  'V05-F2': ({ inputsSI, expected }) => {
    const found = (inputsSI.stiffnessesNPerM as number[]).map((k) => v01.naturalFrequency(k, inputsSI.massKg as number));
    near(found, expected.naturalFrequenciesRadPerS);
    near(frequencies(solve(byId.get('V05-F1')!.inputsSI)).every((w) => Math.abs(w - found[1]!) > 1e-6), expected.secondIsNotAPairFrequency);
  },
  'V05-F3': ({ inputsSI, expected }) => {
    const [a, b] = inputsSI.cases as Bag[];
    checkFree(a!, expected.together as Bag); checkFree(b!, expected.opposite as Bag);
  },
  'V05-F5': ({ inputsSI, expected }) => {
    const r = solve(inputsSI), [w1, w2] = frequencies(r), T = r.handOverTimeS!, x10 = inputsSI.x10M as number;
    near(T, expected.handOverTimeS); near(2 * T, expected.backAtMass1S);
    const slow = (w2 - w1) / 2, fast = (w2 + w1) / 2, show = (w: number) => String(Number(w.toPrecision(12)));
    const form = r.productForm!;
    expect(form.amplitudeM).toBe(x10);
    near(`x1 = x10 cos(${show(form.slowRadPerS)}t) cos(${show(form.fastRadPerS)}t), x2 = x10 sin(${show(form.slowRadPerS)}t) sin(${show(form.fastRadPerS)}t)`, expected.productForm);
    for (const t of [0.07, 0.4, 3]) {
      const q = at(snapshot(inputsSI), t);
      expect(q.x1).toBeCloseTo(x10 * Math.cos(slow * t) * Math.cos(fast * t), 12);
      expect(q.x2).toBeCloseTo(x10 * Math.sin(slow * t) * Math.sin(fast * t), 12);
    }
  },
  'V05-F7': ({ inputsSI, expected }) => {
    const r = model.solve(snapshot(inputsSI)), d = data<FreeOutput>(r);
    near(d.state, expected.state); near(d.modes[0].naturalFrequencySquared, expected.doubleRootSquared);
    near(d.modes[0].shapeRatio!.status, expected.shapeStatus); near(codes(r), expected.diagnostics);
  },
  'V05-F8': ({ inputsSI, expected }) => {
    const r = solve(inputsSI);
    near(r.state, expected.state); near(frequencies(r), expected.naturalFrequenciesRadPerS); near(ratio(r.modes[0]), expected.mode1ShapeRatio);
    expect(r.modes[1].shapeRatio).toBeUndefined();
    near(`omitted: ${r.notApplicable['mode2.shapeRatio']!.toLowerCase().replace(/\.$/, '')}`, expected.mode2Shape);
  },
  'V05-F9': ({ inputsSI, expected }) => {
    for (const one of inputsSI.cases as Bag[]) {
      const r = model.solve(snapshot(one));
      near(r.status, expected.status); near(codes(r), expected.codes);
    }
  },
  'V05-F11': ({ inputsSI, expected }) => {
    const names = ['over', 'within'];
    (inputsSI.cases as Bag[]).forEach((one, i) => {
      const e = expected[names[i]!] as Bag, pair = pairOf(one), x10 = one.x10M as number, x20 = one.x20M as number, r = model.solve(snapshot(one));
      near(model.swingBounds(pair, model.modeShares(pair, x10, x20)!), e.boundsM);
      near(model.freeMotionAt(pair, x10, x20, PI / 20).x2, e.x2AtPiOver20M);
      near(r.status, e.status);
      if (e.codes) near(codes(r), e.codes);
    });
  },
  'V05-F14': ({ inputsSI, expected }) => {
    const { inputs, shaft } = rotors(inputsSI);
    checkFree(inputs, expected, { polarSecondMomentM4: () => shaft.polarSecondMomentM4, shaftStiffnessNmPerRad: () => shaft.torsionalStiffnessNmPerRad });
  },
  'V05-F17': ({ inputsSI, expected }) => {
    const r = data<v03.SteadyOutput>(v03.evaluate(inputsSI));
    near(r.state, expected.state); near(r.slowPushDisplacementM, expected.staticDeflectionM);
  },
  'V05-F18': ({ inputsSI, expected }) => {
    const settings = inputsSI.springMiddleNPerM as number[];
    (expected.points as Bag[]).forEach((point, i) => {
      expect(point.k2NPerM).toBe(settings[i]);
      checkForcedPoint(forcedChain(inputsSI, { springMiddleNPerM: settings[i] }), point);
    });
  },
  'V05-F19': ({ inputsSI, expected }) => {
    const own = v01.naturalFrequency(inputsSI.springLeftNPerM as number, inputsSI.mass1Kg as number);
    checkFree(inputsSI, expected, { ratiosToMachine: () => frequencies(solve(inputsSI)).map((w) => w / own) });
  },
  'V05-F20': ({ inputsSI, expected }) => {
    const r = forced(inputsSI);
    near(r.amplitude1M, expected.mass1DepartureBoundM); near(Math.abs(r.amplitude2M!), expected.largestX2M);
  },
  'V05-F21': ({ inputsSI, expected }) => {
    const speeds = inputsSI.forcingRadPerS as number[];
    (expected.points as Bag[]).forEach((point, i) => {
      expect(point.forcingRadPerS).toBe(speeds[i]);
      checkForcedPoint(forcedChain(inputsSI, { forcingRadPerS: speeds[i] }), point);
    });
  },
  'V05-F22': ({ inputsSI, expected }) => {
    for (const w of inputsSI.forcingRadPerS as number[]) {
      const r = model.evaluateForced({ ...inputsSI, forcingRadPerS: w });
      near(data<ForcedOutput>(r).state, expected.state); near(codes(r), expected.codes);
    }
  },
  'V05-F23': ({ inputsSI, expected }) => {
    const r = model.evaluateForced(inputsSI), d = data<ForcedOutput>(r);
    near(model.forcedAmplitudes(inputsSI as unknown as ForcedParameters).amplitudesM, expected.computedAmplitudesM);
    near(d.amplitude1M === undefined && d.amplitude2M === undefined, expected.amplitudesOmitted); near(codes(r), expected.codes);
  },
  // The motion from rest at the tuned speed: the steady motion plus the free motion that cancels its starting speeds.
  'V05-F24': ({ inputsSI, expected }) => {
    const p = { variant: 'translational', ...inputsSI } as unknown as model.ForcedParameters;
    near(model.largestSwingFromRest(p)!, expected.largestMachineSwingTenPeriodsM);
    // At a natural frequency there is no steady motion to start from.
    expect(model.largestSwingFromRest({ ...p, springMiddleNPerM: 0, springLeftNPerM: p.mass1Kg * p.forcingRadPerS ** 2 })).toBeUndefined();
  },
  'V05-F25': checkDesign, 'V05-F26': checkDesign, 'V05-F32': checkDesign,
  'V05-F27': ({ inputsSI, expected }) => {
    const m = inputsSI.mass1Kg as number, k = inputsSI.springLeftNPerM as number;
    checkFree(inputsSI, expected, { slipsRadPerS: () => [v01.naturalFrequency(k, m), v01.naturalFrequency(k + (inputsSI.springMiddleNPerM as number), m)] });
  },
  'V05-F28': ({ inputsSI, expected }) => {
    const node = solve(inputsSI).modes[1].nodeFraction!;
    checkFree(inputsSI, expected, { slipNodeFraction: () => 1 - node });
  },
  'V05-F29': ({ inputsSI, expected }) => {
    const { inputs, shaft } = rotors(inputsSI), size = inputsSI.shaftHelper as unknown as v01.ShaftInput;
    const r = solve(inputs);
    checkFree(inputs, expected, {
      shaftStiffnessNmPerRad: () => shaft.torsionalStiffnessNmPerRad,
      slipNodeFromRotor1M: () => size.lengthM - r.modes[1].nodePositionM!,
      // The slip halves the shaft stiffness.
      slipFrequencyRadPerS: () => frequencies(solve({ ...without(inputs, 'shaft'), shaftStiffnessNmPerRad: shaft.torsionalStiffnessNmPerRad / 2 }))[1],
    });
  },
  'V05-F31': ({ inputsSI, expected }) => {
    const r = solve({ ...inputsSI, x20M: 0 }), [lower, higher] = r.pureModeX20M!;
    near(lower, expected.x20ForLowerModeM); near(higher, expected.x20ForHigherModeM);
    // A start in a mode's own shape keeps that shape: mass 2 stays the same multiple of mass 1.
    for (const [i, x20] of [lower, higher].entries()) {
      const q = at(snapshot({ ...inputsSI, x20M: x20 }), 0.37);
      expect(q.x2 / q.x1).toBeCloseTo(ratio(r.modes[i as 0 | 1]), 9);
    }
  },
  'V05-F33': ({ inputsSI, expected }) => {
    const [tuned, other] = inputsSI.forcingRadPerS as number[];
    checkForcedPoint(forcedChain(inputsSI, { forcingRadPerS: tuned }), expected.atTunedSpeed as Bag);
    checkForcedPoint(forcedChain(inputsSI, { forcingRadPerS: other }), expected.at66 as Bag);
    near(forcedChain(inputsSI, { forcingRadPerS: other }).naturalFrequenciesRadPerS, expected.newNaturalFrequenciesRadPerS);
  },
  'V05-F34': ({ inputsSI, expected }) => {
    const run = (id: unknown) => { const i = byId.get(`V05-${String(id)}`)!.inputsSI, clean = without(i, 'queryTimesS'); return { r: solve(clean), input: snapshot(clean) }; };
    const main = run(inputsSI.preset), weak = run(inputsSI.weakPreset);
    const [first, second] = main.r.modes, axis = 4 * first.periodS!, N = v01.sampleIntervals(axis, second.periodS!);
    near(axis, expected.axisEndS); near(N, expected.intervals);
    for (const [count, leaf] of Object.entries(expected.chordGaps as Bag)) near(chordGap(main.input, axis, Number(count)), leaf, `gap ${count}`);
    const round = 2 * weak.r.handOverTimeS!;
    near(round, expected.weakAxisEndS); near(v01.sampleIntervals(round, weak.r.modes[1].periodS!), expected.weakIntervals);
    // The machine's swing against the absorber spring, joined at every 100 N/m and compared ten times between each 1 N/m.
    const base = byId.get('V05-F18')!.inputsSI;
    const swing = (k: number) => Math.abs(forced({ ...base, springMiddleNPerM: k }).amplitude1M!);
    let gap = 0;
    for (let low = 1000; low < 2200; low += 100) {
      const a = swing(low), b = swing(low + 100);
      for (let i = 1; i < 1000; i++) gap = Math.max(gap, Math.abs(swing(low + i / 10) - (a + ((b - a) * i) / 1000)));
    }
    near(gap, expected.a003PolylineGapM);
  },
  'V05-F35': ({ inputsSI, expected }) => {
    const wanted = expected.cases as Bag[];
    (inputsSI.cases as { label: string; inputs: Bag }[]).forEach(({ label, inputs }, i) => {
      const clean = Object.fromEntries(Object.entries(without(inputs, 'solverConfig')).map(([k, v]) => [k, v === 'NaN' ? Number.NaN : v]));
      const r = 'machineMassKg' in clean ? model.evaluateDesign(clean)
        : 'forceAmplitudeN' in clean ? model.evaluateForced(clean)
          : model.solve({ ...model.makeSnapshot(label.startsWith('torsional') ? (clean as unknown as FreeParameters) : freeParams(clean)), solverConfig: (inputs.solverConfig ?? model.makeSnapshot(model.PRESET).solverConfig) as Bag });
      const e = wanted[i]!;
      expect(e.label).toBeDefined();
      if (isLeaf(e.label)) near(label, e.label);
      else expect(e.label).toBe(label);
      near(r.status, e.status, label); near(codes(r), e.codes, label);
    });
  },
  'V05-F36': ({ inputsSI, expected }) => {
    const input = snapshot(without(inputsSI, 'queryTimesS'));
    const answers = (inputsSI.queryTimesS as number[]).map((t) => model.query({ input }, t));
    near(answers.map((r) => r.status), expected.statuses); near([...new Set(answers.flatMap(codes))], expected.codes);
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('has a check for each of its 37 cases', () => {
    expect(fixtures).toHaveLength(37);
    expect(Object.keys(checks).sort()).toEqual([...byId.keys()].sort());
  });
  for (const f of fixtures) {
    it(f.id, () => {
      checks[f.id]!(f);
      const missed: string[] = [];
      const walk = (x: unknown, path: string): void => {
        if (isLeaf(x)) { if (!seen.has(x)) missed.push(path); } else if (typeof x === 'object' && x !== null) for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`);
      };
      walk(f.expected, f.id);
      expect(missed).toEqual([]);
    });
  }
});

// SSOT 5.2, property tests.
const close = (a: number, b: number, scale = 1) => expect(Math.abs(a - b), `${a} against ${b}`).toBeLessThanOrEqual(1e-9 * scale);
const PRESET: Bag = { ...model.PRESET };
const PAIRS: Bag[] = [
  PRESET,
  { ...PRESET, mass1Kg: 7, mass2Kg: 0.4, springLeftNPerM: 120, springMiddleNPerM: 90, springRightNPerM: 3000 },
  { ...PRESET, mass1Kg: 3, mass2Kg: 1.5, springLeftNPerM: 2400, springMiddleNPerM: 1200, springRightNPerM: 0 },
  { ...PRESET, mass1Kg: 100_000, mass2Kg: 0.001, springLeftNPerM: 1e9, springMiddleNPerM: 1e-3, springRightNPerM: 1 },
];

describe('properties', () => {
  it('has shapes that are orthogonal and that both equations of motion give', () => {
    for (const p of PAIRS) {
      const r = solve(p), [a, b] = r.modes.map(ratio) as [number, number];
      close(r.orthogonalityCheck!, 0, p.mass1Kg as number);
      expect(a * b).toBeLessThan(0);
      for (const m of r.modes) {
        const L = m.naturalFrequencySquared, k11 = (p.springLeftNPerM as number) + (p.springMiddleNPerM as number), k22 = (p.springMiddleNPerM as number) + (p.springRightNPerM as number);
        const kc = p.springMiddleNPerM as number, x = ratio(m);
        const first = (k11 - (p.mass1Kg as number) * L) - kc * x, second = -kc + (k22 - (p.mass2Kg as number) * L) * x;
        expect(Math.abs(first) / (k11 + Math.abs(kc * x))).toBeLessThanOrEqual(1e-9);
        expect(Math.abs(second) / (kc + Math.abs(k22 * x) + 1e-30)).toBeLessThanOrEqual(1e-6);
      }
    }
  });
  it('keeps a pure shape for ever, and starts where it was put, at rest', () => {
    for (const p of PAIRS.slice(0, 3)) {
      const r = solve(p);
      for (const m of r.modes) {
        const k = ratio(m), size = Math.min(0.01, 0.01 / Math.abs(k)), input = snapshot({ ...p, x10M: size, x20M: k * size });
        for (const t of [0, 0.31, 2.7, 59]) close(at(input, t).x2, k * at(input, t).x1, 1);
      }
      const start = at(snapshot({ ...p, x10M: 0.004, x20M: -0.007 }), 0);
      close(start.x1, 0.004); close(start.x2, -0.007); close(start.v1, 0); close(start.v2, 0);
    }
  });
  it('gives a symmetric pair a first mode in step, with the middle spring not stretched', () => {
    const r = solve({ ...PRESET, x10M: 0.01, x20M: 0.01 });
    close(ratio(r.modes[0]), 1);
    close(at(snapshot({ ...PRESET, x10M: 0.01, x20M: 0.01 }), 0.83).stretch, 0);
  });
  it('keeps the frequencies when the two sides of a pair change places', () => {
    const p = PAIRS[1]!, turned = { ...p, mass1Kg: p.mass2Kg, mass2Kg: p.mass1Kg, springLeftNPerM: p.springRightNPerM, springRightNPerM: p.springLeftNPerM };
    frequencies(solve(turned)).forEach((w, i) => close(w, frequencies(solve(p))[i]!, 100));
  });
  it('gives two rotors the frequency and node of the closed form', () => {
    for (const [J1, J2, kt] of [[0.4, 0.6, 2160], [2, 0.05, 900]] as const) {
      const r = solve({ variant: 'torsional', inertia1KgM2: J1, inertia2KgM2: J2, shaftStiffnessNmPerRad: kt, theta10Rad: 0.1, theta20Rad: 0 });
      close(r.modes[1].naturalFrequencySquared, (kt * (J1 + J2)) / (J1 * J2), kt * 100);
      close(r.modes[1].nodeFraction!, J2 / (J1 + J2));
      expect(r.modes[0].naturalFrequencyRadPerS).toBe(0);
    }
  });
  it('gives forced amplitudes equal to the sum over the modes', () => {
    const p = { ...PRESET, forceAmplitudeN: 12, forcingRadPerS: 17 } as Bag, clean = without(p, 'x10M', 'x20M'), r = forced(clean), modes = pairOf(clean);
    const m1 = p.mass1Kg as number, m2 = p.mass2Kg as number;
    let x1 = 0, x2 = 0;
    for (const m of modes.modes) {
      const k = ratio(m), share = 12 / ((m1 + m2 * k * k) * (m.naturalFrequencySquared - 17 * 17));
      x1 += share; x2 += share * k;
    }
    close(r.amplitude1M!, x1, 0.1); close(r.amplitude2M!, x2, 0.1);
  });
  it('holds the machine still where the absorber is tuned, and keeps one absorber swing at the machine resonance', () => {
    const base = byId.get('V05-F18')!.inputsSI;
    expect(forced({ ...base, springMiddleNPerM: 4 * 400 }).amplitude1M).toBe(0);
    for (const kc of [50, 900, 1700, 40000]) close(forced({ ...base, springMiddleNPerM: kc }).amplitude2M!, -40 / (4 * 400), 0.1);
  });
  it('designs an absorber that the forced model confirms', () => {
    for (const choice of [{ absorberSwingM: 0.003 }, { absorberMassKg: 9 }]) {
      const helper = { machineMassKg: 90, machineStiffnessNPerM: 250_000, forceAmplitudeN: 100, forcingRadPerS: 47, ...choice };
      const d = design(helper), r = forced(fitted(helper, d, 47));
      expect(r.state).toBe('machine-still'); expect(r.amplitude1M).toBe(0);
      close(Math.abs(r.amplitude2M!), d.absorberSwingM!, 0.1);
      expect(d.tunedToMachine).toBe(false); expect(d.tunedClosedFormRatios).toBeUndefined();
    }
  });
});

describe('the steady motion at a time', () => {
  it('is zero at the start and the signed amplitude of the fixtures a quarter of a forcing period later', () => {
    const signs = new Set<number>();
    for (const id of ['V05-F18', 'V05-F21']) {
      const { inputsSI, expected } = byId.get(id)!;
      for (const point of expected.points as Bag[]) {
        const w = (point.forcingRadPerS ?? inputsSI.forcingRadPerS) as number;
        const [x1, x2] = [point.amplitude1M, point.amplitude2M].map((leaf) => (leaf as Leaf).value as number) as [number, number];
        expect(model.steadyMotionAt(x1, x2, w, 0)).toEqual({ x1: 0, x2: 0, forceShare: 0 });
        const quarter = model.steadyMotionAt(x1, x2, w, Math.PI / (2 * w));
        near(quarter.x1, point.amplitude1M); near(quarter.x2, point.amplitude2M);
        expect(quarter.forceShare).toBeCloseTo(1, 12);
        signs.add(Math.sign(quarter.x1));
      }
    }
    expect([...signs].sort()).toEqual([-1, 0, 1]); // with the force, against it, and the machine still
  });
});

describe('input rules not covered by a fixture', () => {
  const refused = (p: Bag) => { const r = model.solve(snapshot(p)); return [r.status, ...codes(r)]; };
  it('refuses a shaft that does not match its stiffness, and a torsional pair with no shaft', () => {
    const torsional = { variant: 'torsional', inertia1KgM2: 1, inertia2KgM2: 2, shaftStiffnessNmPerRad: 500 };
    expect(refused({ ...torsional, shaft: { shearModulusPa: 8e10, diameterM: 0.05, lengthM: 1 } })).toEqual(['invalid-input', 'v05.not-valid']);
    expect(refused({ ...torsional, shaftStiffnessNmPerRad: 0 })).toEqual(['invalid-input', 'v05.out-of-range']);
    expect(refused({ ...torsional, shaftStiffnessNmPerRad: -1 })).toEqual(['invalid-input', 'v05.stiffness-negative']);
    expect(refused({ ...torsional, theta10Rad: 0.5, theta20Rad: -0.5 })).toEqual(['invalid-input', 'v05.swing-too-large']);
    expect(refused({ variant: 'other' })).toEqual(['invalid-input', 'v05.not-valid']);
  });
  it('omits the hand-over where the swing does not pass wholly', () => {
    for (const p of [{ ...PRESET, x20M: 0.01 }, { ...PRESET, mass2Kg: 3 }, { ...PRESET, x10M: 0 }]) {
      const r = solve(p);
      expect(r.handOverTimeS).toBeUndefined();
      expect(r.notApplicable.handOverTimeS).toBeDefined();
    }
  });
  it('moves two equal masses that are not joined each from its own start', () => {
    const input = snapshot({ ...PRESET, springMiddleNPerM: 0, x10M: 0.01, x20M: -0.004 }), q = at(input, 0.2);
    close(q.x1, 0.01 * Math.cos(4)); close(q.x2, -0.004 * Math.cos(4));
    expect(data<FreeOutput>(model.solve(input)).modeShares).toBeUndefined();
  });
  it('refuses a case that was not made for this model', () => {
    const made = model.makeSnapshot(model.PRESET);
    expect(model.solve({ ...made, modelVersion: '0.0.9' }).status).toBe('unsupported');
    for (const solverConfig of [{}, { modelV01: '0.1.0' }, { modelV01: '0.1.0', modelV03: '9' }, { ...made.solverConfig, method: 'closed form' }]) {
      expect(model.solve({ ...made, solverConfig }).status).toBe('unsupported');
      expect(model.evaluateForced(made.parametersSI, solverConfig).status).toBe('unsupported');
      expect(model.evaluateDesign(made.parametersSI, solverConfig).status).toBe('unsupported');
    }
    expect(model.validateSnapshot(made)).toEqual(made);
    expect(model.query({ input: made }, Number.NaN).status).toBe('invalid-input');
  });
  it('refuses a torsional forced case, an absorber outside the limits and a machine with no spring', () => {
    expect(codes(model.evaluateForced({ variant: 'torsional' }))).toEqual(['v05.not-valid']);
    const helper = { machineMassKg: 90, machineStiffnessNPerM: 250_000, forceAmplitudeN: 100, forcingRadPerS: 47 };
    expect(codes(model.evaluateDesign(helper))).toEqual(['v05.design-choice']);
    expect(codes(model.evaluateDesign({ ...helper, forceAmplitudeN: 1e6, absorberSwingM: 1e-6 }))).toEqual(['v05.out-of-range']);
    expect(codes(model.evaluateDesign({ ...helper, machineStiffnessNPerM: 0, absorberMassKg: 5 }))).toEqual(['v05.out-of-range']);
    const big = data<DesignOutput>(model.evaluateDesign({ ...helper, forceAmplitudeN: 1e5, forcingRadPerS: 2, absorberMassKg: 5 }));
    expect(big.absorberSwingM).toBeUndefined();
    expect(model.evaluateDesign(helper, { steps: 1 }).status).toBe('unsupported');
  });
  it('leaves out the machine alone where there is no chain', () => {
    const r = forced({ variant: 'translational', mass1Kg: 2, mass2Kg: 2, springLeftNPerM: 800, springMiddleNPerM: 500, springRightNPerM: 800, forceAmplitudeN: 5, forcingRadPerS: 10 });
    expect(r.machineAloneAmplitudeM).toBeUndefined();
    expect(r.notApplicable.machineAloneAmplitudeM).toBeDefined();
  });
});

describe('the two outputs made for the screens', () => {
  it('gives the product form only for an equal pair with only mass 1 pulled, and pure-mode starts only for a joined pair', () => {
    const free = (over: Partial<model.TranslationalParameters>) => data<FreeOutput>(model.solve(model.makeSnapshot({ ...model.PRESET, ...over })));
    expect(free({}).productForm!.amplitudeM).toBe(model.PRESET.x10M);
    for (const over of [{ x20M: 0.01 }, { x10M: 0, x20M: 0.01 }, { mass2Kg: 3 }, { springRightNPerM: 500 }]) {
      const r = free(over);
      expect(r.productForm, JSON.stringify(over)).toBeUndefined();
      expect(r.notApplicable.productForm).toBeDefined();
    }
    const apart = free({ springMiddleNPerM: 0, x20M: 0 });
    expect(apart.pureModeX20M).toBeUndefined();
    expect(apart.notApplicable.pureModeX20M).toBeDefined();
  });
});

describe('V05 with a very weak middle spring (5.5-F40)', () => {
  const start = { variant: 'translational', mass1Kg: 2, mass2Kg: 2, springLeftNPerM: 800, springRightNPerM: 800, x10M: 0.01, x20M: 0 };
  // Every number of an outcome, however deep.
  const numbersIn = (x: unknown): number[] => (typeof x === 'number' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(numbersIn) : []);
  const WEAK = [1e-280, 1e-100, 1e-15, 1e-13, 1e-12, 1e-9, 1e-3, 1];
  it.each(WEAK)('equal rigs, %s N/m: the shapes are 1 and -1, the start is shared equally, and the hand-over is pi m w1 / kc', (kc) => {
    const r = solve({ ...start, springMiddleNPerM: kc });
    expect(r.modes.map(ratio)).toEqual([1, -1]);
    expect(r.modeShares).toEqual([0.005, 0.005]);
    // w2 - w1 = (2 kc / m) / (w1 + w2), so for a weak spring the hand-over time is close to pi m w1 / kc.
    expect(r.handOverTimeS! / ((PI * 2 * 20) / kc)).toBeCloseTo(1, 2);
    expect(r.productForm!.slowRadPerS).toBeCloseTo(PI / r.handOverTimeS! / 2, 15);
  });
  it.each([['a stiffer right spring', { springRightNPerM: 900 }], ['a stiffer left spring', { springLeftNPerM: 900 }], ['unequal masses', { mass2Kg: 3 }], ['no left spring', { springLeftNPerM: 0 }], ['no right spring', { springRightNPerM: 0 }]] as const)(
    '%s: every number is finite and the motion begins at the start', (_, rig) => {
      for (const kc of WEAK) {
        const inputs = { ...start, ...rig, springMiddleNPerM: kc }, r = solve(inputs), q = at(snapshot(inputs), 0);
        expect(numbersIn([r, q, at(snapshot(inputs), 1)]).every(Number.isFinite)).toBe(true);
        expect(q.x1).toBeCloseTo(0.01, 15); expect(q.x2).toBeCloseTo(0, 15);
        // The property of the shapes: m1 + m2 r1 r2 = 0.
        expect(Math.abs(r.orthogonalityCheck!)).toBeLessThan(1e-12);
      }
    });
  it('refuses a spring too weak to hold as a number, and takes zero as no spring', () => {
    const refused = model.validate({ ...start, springMiddleNPerM: 1e-300 });
    expect(refused.ok ? [] : refused.diagnostics.map((d) => [d.code, d.message])).toEqual([['v05.out-of-range', 'This middle spring is too weak to work with. Enter 0 for no middle spring.']]);
    expect(model.validate({ ...start, springMiddleNPerM: 0 }).ok).toBe(true);
  });
});
