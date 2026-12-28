// D04 model against every fixture of draft/fixtures.json, read in place, then the property tests of SSOT 5.2 and the input rules that
// no fixture covers. Expected numbers never come from the model. The fixtures name a cylinder by its stroke works, its harmonics or the
// engine rig; each is turned into the curve its owner gives before it enters this model.
import { describe, expect, it } from 'vitest';
import type { TorqueCurve } from '../../D02-turning-moment-energy/model';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { D04Firing, D04Params, D04Run } from '../model';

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
    expect(Math.abs((gots[i] as number) - (want as number)), `${what} ${String(gots[i])} against ${String(want)}`).toBeLessThanOrEqual(leaf.atol! + leaf.rtol! * Math.abs(want as number));
  });
}
const without = (bag: object, ...keys: string[]) => Object.fromEntries(Object.entries(bag).filter(([k]) => !keys.includes(k)));
function data<T>(r: { status: string; data?: unknown; diagnostics: { code: string }[] }): T {
  expect(r.status, JSON.stringify(r.diagnostics)).toBe('valid');
  return r.data as T;
}
const PI = Math.PI;
const cylinder = (works: number[]) => data<{ curve: TorqueCurve }>(model.d04FourStrokeCylinder(works)).curve;

/** The curve a fixture's description of one cylinder stands for. */
function curveOf(single: Bag, span: number): TorqueCurve {
  switch (single.kind) {
    case 'four-stroke-triangles': return cylinder(single.strokeWorksJ as number[]);
    case 'harmonic': return { kind: 'harmonic', cycleSpanRad: span, meanTorqueNm: single.meanNm as number,
      harmonics: (single.terms as number[][]).map(([order, cosNm, sinNm]) => ({ order: order!, cosNm: cosNm!, sinNm: sinNm! })) };
    case 'engine-rig': {
      expect(single.gasActs).toBe('both strokes');
      const force = single.gasForceN as number;
      return { kind: 'engine', engine: {
        crankRadiusM: single.crankRadiusM as number, rodLengthM: single.rodLengthM as number, reciprocatingMassKg: single.reciprocatingMassKg as number,
        crankSpeedRadS: single.crankSpeedRadS as number, strokeElevationDeg: 0, gasLoad: { kind: 'per-half-turn', towardShaftN: [force, -force] },
      } };
    }
    default: throw Error(`unknown cylinder ${String(single.kind)}`);
  }
}
const paramsOf = (i: Bag): D04Params => ({
  cycleSpanRad: i.cycleSpanRad as number, cylinders: i.cylinders as number, firing: i.firing as D04Firing,
  // The 360° request of a 720° cylinder keeps the cylinder's own cycle.
  single: curveOf(i.single as Bag, i.cycleSpanRad as number),
});
const run = (p: D04Params) => data<D04Run>(model.d04Run(p));
const runOf = (i: Bag) => run(paramsOf(i));
const query = (r: D04Run, angle: number) => data<model.D04Query>(model.d04Query(r, angle));
const torque = (r: D04Run, angle: number) => query(r, angle).torqueNm.valueSI!;
const extreme = (r: D04Run, key: 'energyMax' | 'energyMin') => r.energy[key] as { angleRad: number; valueJ: number };
const swing = (r: D04Run) => r.energy.fluctuationOfEnergyJ.valueSI!;

/** Cosine and sine parts of the combined torque at each order, from equally spaced queries. */
function spectrum(r: D04Run, orders = 24): Map<number, [number, number]> {
  const count = 256;
  const samples = Array.from({ length: count }, (_, i) => torque(r, (i * r.cycleSpanRad) / count));
  return new Map(Array.from({ length: orders }, (_, k) => {
    const order = k + 1, angle = (i: number) => (2 * PI * order * i) / count;
    return [order, [samples.reduce((s, v, i) => s + v * Math.cos(angle(i)), 0) * (2 / count), samples.reduce((s, v, i) => s + v * Math.sin(angle(i)), 0) * (2 / count)]] as const;
  }));
}
const surviving = (r: D04Run) => [...spectrum(r)].filter(([, [c, s]]) => Math.hypot(c, s) > 1e-6).map(([order]) => order);

/** The entries of a fixture that come from one run. */
function outputs(r: D04Run): Record<string, () => unknown> {
  return {
    firingDelaysRad: () => r.firingDelaysRad, workPerCycleJ: () => r.energy.workPerCycleJ, meanTorqueNm: () => r.energy.meanTorqueNm,
    largestAndSmallestTorqueNm: () => [r.largestTorqueNm, r.smallestTorqueNm], fluctuationJ: () => swing(r),
    coefficientOfFluctuationOfEnergy: () => r.energy.coefficientOfFluctuationOfEnergy.valueSI,
    lowestStoredEnergyJ: () => extreme(r, 'energyMin').valueJ, lowestStoredEnergyAngleRad: () => extreme(r, 'energyMin').angleRad,
    highestStoredEnergyJ: () => extreme(r, 'energyMax').valueJ, highestStoredEnergyAngleRad: () => extreme(r, 'energyMax').angleRad,
    crossingsRad: () => r.energy.crossingsRad, equalBasisFluctuationJ: () => r.equalBasis.singleFluctuationJ, equalBasisRatio: () => r.equalBasis.ratio.valueSI,
    fluctuationAgainstOneCylinder: () => r.fluctuationAgainstOneCylinder.valueSI, diagnostics: () => model.d04Run(r.params).diagnostics.map((d) => d.code),
    status: () => model.d04Run(r.params).status, survivingOrders: () => surviving(r),
    survivingHarmonics: () => (surviving(r).length === 0 ? 'none' : surviving(r).join(' ')),
    largestDepartureFromMeanNm: () => Math.max(r.largestTorqueNm - r.energy.meanTorqueNm, r.energy.meanTorqueNm - r.smallestTorqueNm),
    extraFluctuationAgainstOneJ: () => swing(r) - r.single.fluctuationOfEnergyJ.valueSI!,
    oneCylinderWorkJ: () => r.single.workPerCycleJ, oneCylinderFluctuationJ: () => r.single.fluctuationOfEnergyJ.valueSI,
    oneCylinderCoefficient: () => r.single.coefficientOfFluctuationOfEnergy.valueSI,
    oneRigWorkJ: () => r.single.workPerCycleJ, oneRigMeanTorqueNm: () => r.single.meanTorqueNm, oneRigFluctuationJ: () => r.single.fluctuationOfEnergyJ.valueSI,
    oneRigCoefficient: () => r.single.coefficientOfFluctuationOfEnergy.valueSI,
    torqueAt0_90_270_450_630DegNm: () => [0, 90, 270, 450, 630].map((d) => torque(r, (d * PI) / 180)),
    torqueAt450DegNm: () => torque(r, 2.5 * PI),
  };
}
/** Compares the entries of a fixture with a run; `extra` holds those worked out from more than one run. */
function checkRun(r: D04Run, expected: Bag, extra: Record<string, () => unknown> = {}): void {
  const got = { ...outputs(r), ...extra };
  for (const [key, leaf] of Object.entries(expected)) {
    if (key === 'equalBasisRatio' && !isLeaf(leaf)) {
      // A ratio the fixture says is not there.
      expect(r.equalBasis.ratio.status).toBe((leaf as Bag).status ?? 'singular');
      expect(r.equalBasis.ratio.valueSI).toBeNull();
      continue;
    }
    if (key === 'harmonicCosSinNm') {
      const found = spectrum(r);
      for (const [order, one] of Object.entries(leaf as Bag)) near(found.get(Number(order)), one, `harmonic ${order}`);
      for (const [order, [c, s]] of found) if (!(String(order) in (leaf as Bag))) expect(Math.hypot(c, s), `harmonic ${order}`).toBeLessThan(1e-6);
      continue;
    }
    expect(got[key], `${key} has no model value`).toBeDefined();
    near(got[key]!(), leaf, key);
  }
}
const simple = ({ inputsSI, expected }: Fixture) => checkRun(runOf(inputsSI), expected);
function checkRefusal({ inputsSI, expected }: Fixture): void {
  const r = model.d04Run(paramsOf(inputsSI));
  near(r.status, expected.status); near(r.diagnostics.map((d) => d.code), expected.codes);
}
/** Two ways of giving the firing that put the same delays on different cylinders. */
function checkOrders(first: string, second: string) {
  return ({ inputsSI, expected }: Fixture) => {
    const [a, b] = (inputsSI.cases as Bag[]).map(runOf) as [D04Run, D04Run];
    near(a.firingDelaysRad, expected[first]); near(b.firingDelaysRad, expected[second]);
    const same = Array.from({ length: 721 }, (_, i) => i * (PI / 180)).every((angle) => Math.abs(torque(a, angle) - torque(b, angle)) <= 1e-9 * 1000);
    near(same, expected.sameCombinedCurve);
    if (expected.fluctuationJ) near(swing(a), expected.fluctuationJ);
  };
}
const ratioAgainst = (i: Bag, other: string) => () => swing(runOf(i)) / swing(runOf(byId.get(other)!.inputsSI));

const checks: Record<string, (f: Fixture) => void> = {
  'D04-F0': simple, 'D04-F1': simple, 'D04-F2-1': simple, 'D04-F2-2': simple, 'D04-F2-2u': simple, 'D04-F2-3': simple, 'D04-F2-4': simple,
  'D04-F2-6': simple, 'D04-F4': simple, 'D04-F6': simple, 'D04-F6b': simple, 'D04-F10': simple, 'D04-F11': simple, 'D04-F12': simple,
  'D04-F1c': ({ inputsSI, expected }) => {
    const counts = inputsSI.cylinders as number[];
    (expected.cases as Bag[]).forEach((c, i) => {
      expect(c.cylinders).toBe(counts[i]);
      checkRun(runOf({ ...inputsSI, cylinders: counts[i] }), without(c, 'cylinders'));
    });
  },
  'D04-F3': checkOrders('delaysOrder1342Rad', 'delaysOrder1243Rad'),
  'D04-F5a': checkRefusal, 'D04-F5b': checkRefusal, 'D04-F5c': checkRefusal, 'D04-F5d': checkRefusal,
  'D04-F7a': checkRefusal, 'D04-F7b': checkRefusal, 'D04-F7c': checkRefusal, 'D04-F7d': checkRefusal, 'D04-F7e': checkRefusal, 'D04-F7f': checkRefusal,
  'D04-F8': ({ inputsSI, expected }) => checkRun(runOf(inputsSI), expected, { against_F2_4_fluctuationRatio: ratioAgainst(inputsSI, 'D04-F2-4') }),
  'D04-F9': ({ inputsSI, expected }) => checkRun(runOf(inputsSI), expected, { against_F2_3_fluctuationRatio: ratioAgainst(inputsSI, 'D04-F2-3') }),
  'D04-F13': ({ inputsSI, expected }) => {
    const r = runOf(without(inputsSI, 'crankAngleRad')), at = query(r, inputsSI.crankAngleRad as number);
    at.partsNm.forEach((part, i) => near(part, (expected.partsNm as Leaf[])[i], `cylinder ${i + 1}`));
    near(at.torqueNm.valueSI, expected.torqueNm);
    // The slip reads both cylinders at the same angle.
    near(2 * at.partsNm[0]!, expected.slipBothReadAt420Nm);
  },
  'D04-F14': ({ inputsSI, expected }) => {
    const r = runOf(inputsSI);
    checkRun(r, expected, {
      slipMeanOver360Nm: () => r.energy.workPerCycleJ / (2 * PI),
      // The slip divides by one cylinder's own swing, not by that of one cylinder doing the same work.
      slipRatioNotOnEqualBasis: () => r.single.fluctuationOfEnergyJ.valueSI! / swing(r),
    });
  },
  'D04-F15': ({ inputsSI, expected }) => {
    const r = runOf(inputsSI);
    near(r.firingDelaysRad, expected.firingDelaysRad);
    near(run({ ...r.params, cycleSpanRad: 2 * PI, single: { kind: 'harmonic', cycleSpanRad: 2 * PI, meanTorqueNm: 1, harmonics: [] } }).firingDelaysRad, expected.slipDelaysSpacedOn360Rad);
  },
  'D04-F16': checkOrders('delaysOrder132Rad', 'delaysOrder123Rad'),
  'D04-F17': ({ inputsSI, expected }) => {
    const cases = inputsSI.cases as Bag[];
    const [a, b] = cases.map(runOf) as [D04Run, D04Run];
    checkRun(a, expected.at90Deg as Bag); checkRun(b, expected.at180Deg as Bag);
    if (expected.fluctuationRatio90To180) near(swing(a) / swing(b), expected.fluctuationRatio90To180);
  },
};

describe('every fixture of draft/fixtures.json', () => {
  it('has a check for each of its 33 cases', () => {
    expect(fixtures).toHaveLength(33);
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
const PRESET = cylinder([-30, -220, 1050, -50]);
const HARMONIC: TorqueCurve = { kind: 'harmonic', cycleSpanRad: 2 * PI, meanTorqueNm: 100, harmonics: [{ order: 1, cosNm: 20, sinNm: 40 }, { order: 2, cosNm: -15, sinNm: 0 }, { order: 3, cosNm: 0, sinNm: 10 }, { order: 4, cosNm: 5, sinNm: 3 }] };
const four = (delaysRad: number[], single = PRESET, span = 4 * PI) => run({ cycleSpanRad: span, single, cylinders: delaysRad.length, firing: { kind: 'delays', delaysRad } });
const even = (n: number, single = PRESET, span = 4 * PI) => run({ cycleSpanRad: span, single, cylinders: n, firing: { kind: 'even' } });
const close = (a: number, b: number, scale = 1) => expect(Math.abs(a - b), `${a} against ${b}`).toBeLessThanOrEqual(1e-9 * scale);
const UNEVEN = [0, 0.7, 4.1, 9];

describe('properties', () => {
  it('does the work of n cylinders, whatever the delays', () => {
    for (const delays of [UNEVEN, [0, 0, 0, 0], [0, PI, 2 * PI, 3 * PI]]) close(four(delays).energy.workPerCycleJ, 4 * 750, 10000);
  });
  it('does not depend on which cylinder has which delay', () => {
    const a = four(UNEVEN), b = four([9, 0.7, 0, 4.1]);
    for (let i = 0; i < 100; i++) close(torque(a, i * 0.13), torque(b, i * 0.13), 1000);
    close(swing(a), swing(b), 1000);
  });
  it('is only moved along by adding one angle to every delay', () => {
    const a = four(UNEVEN), b = four(UNEVEN.map((d) => d + 1.234));
    for (let i = 0; i < 100; i++) close(torque(b, i * 0.13 + 1.234), torque(a, i * 0.13), 1000);
    close(b.energy.workPerCycleJ, a.energy.workPerCycleJ, 10000);
    close(swing(b), swing(a), 10000);
    close(b.energy.coefficientOfFluctuationOfEnergy.valueSI!, a.energy.coefficientOfFluctuationOfEnergy.valueSI!);
  });
  it('gives n times one cylinder, and a ratio of one, when all fire together', () => {
    const r = four([0, 0, 0]);
    close(swing(r), 3 * r.single.fluctuationOfEnergyJ.valueSI!, 10000);
    close(r.equalBasis.ratio.valueSI!, 1);
    close(r.largestTorqueNm, (3 * 2 * 1050) / PI, 1000);
  });
  it('keeps only the multiples of n, n times as large, with even spacing', () => {
    const one = spectrum(even(1, HARMONIC, 2 * PI), 8);
    for (const n of [2, 3, 4]) {
      for (const [order, [c, s]] of spectrum(even(n, HARMONIC, 2 * PI), 8)) {
        const factor = order % n === 0 ? n : 0;
        close(c, factor * one.get(order)![0], 1000); close(s, factor * one.get(order)![1], 1000);
      }
    }
  });
  it('never swings more than n cylinders one after another, so the ratio is at least one', () => {
    for (const delays of [UNEVEN, [0, 0.1], [0, 5, 5.5, 6, 12]]) {
      const r = four(delays);
      expect(r.equalBasis.ratio.valueSI!).toBeGreaterThanOrEqual(1 - 1e-9);
    }
  });
  it('starts and ends the cycle with no stored energy', () => {
    for (const r of [four(UNEVEN), even(3, HARMONIC, 2 * PI)]) {
      close(query(r, 0).storedEnergyJ.valueSI!, 0, 10000);
      close(r.energy.netWorkPerCycleJ, 0, 10000);
    }
  });
  it('returns one cylinder unchanged', () => {
    const r = even(1);
    close(swing(r), r.single.fluctuationOfEnergyJ.valueSI!, 1000);
    close(r.energy.meanTorqueNm, r.single.meanTorqueNm, 100);
    expect(r.firingSet).toBe('even');
  });
  it('finds the largest and smallest torque of a smooth curve between its corners', () => {
    const r = even(1, { kind: 'harmonic', cycleSpanRad: 2 * PI, meanTorqueNm: 100, harmonics: [{ order: 1, cosNm: 30, sinNm: 40 }] }, 2 * PI);
    expect(r.largestTorqueNm).toBeCloseTo(150, 9);
    expect(r.smallestTorqueNm).toBeCloseTo(50, 9);
  });
});

describe('input rules not covered by a fixture', () => {
  const BASE: D04Params = { cycleSpanRad: 4 * PI, single: PRESET, cylinders: 2, firing: { kind: 'even' } };
  const answer = (p: unknown) => model.d04Run(p as D04Params);
  const codes = (p: unknown) => { const r = answer(p); return [r.status, ...r.diagnostics.map((d) => d.code)]; };
  it('refuses an unknown or missing entry', () => {
    expect(codes({ ...BASE, speed: 1 })).toEqual(['invalid-input', 'D04.unknown-field']);
    expect(codes({ ...BASE, firing: { kind: 'random' } })).toEqual(['invalid-input', 'D04.firing-unknown']);
    expect(codes({ ...BASE, firing: { kind: 'even', delaysRad: [] } })).toEqual(['invalid-input', 'D04.unknown-field']);
    expect(codes({ ...BASE, firing: { kind: 'delays', delaysRad: [0, Number.NaN] } })).toEqual(['invalid-input', 'D04.not-finite']);
    expect(codes(without(BASE, 'cycleSpanRad'))).toEqual(['invalid-input', 'D04.cycle-not-declared']);
    expect(codes(null)).toEqual(['invalid-input', 'D04.not-finite']);
    expect(codes({ ...BASE, cylinders: 1.5 })).toEqual(['invalid-input', 'D04.cylinder-count']);
  });
  it("passes on the refusal of the single cylinder's curve", () => {
    const bad = codes({ ...BASE, single: { kind: 'polyline', cycleSpanRad: 4 * PI, vertices: [[0, 0]] } });
    expect(bad[0]).toBe('invalid-input');
    expect(bad[1]).toMatch(/^D02\./);
    expect(codes({ ...BASE, single: even(2).torqueCurve })[1]).toMatch(/^D02\./);
    expect(model.d04FourStrokeCylinder([1, 2, 3]).diagnostics.map((d) => d.code)).toEqual(['D05.stroke-count']);
  });
  it('says which cycle a delay or a spacing belongs to', () => {
    const half = { cycleSpanRad: 2 * PI, single: HARMONIC, cylinders: 2 };
    expect(answer({ ...half, firing: { kind: 'delays', delaysRad: [0, 3 * PI] } }).diagnostics[0]!.message).toMatch(/would fit a four-stroke cycle of 720°/);
    expect(answer({ ...half, firing: { kind: 'delays', delaysRad: [0, 5 * PI] } }).diagnostics[0]!.message).not.toMatch(/would fit/);
    expect(answer({ ...BASE, firing: { kind: 'delays', delaysRad: [0, PI] } }).diagnostics[0]!.message).toMatch(/spaced for a 360° cycle/);
    expect(answer({ ...BASE, firing: { kind: 'delays', delaysRad: [0, 1] } }).diagnostics[0]!.message).toMatch(/do not fire at equal intervals/);
  });
  it('takes delays that are even but do not start at zero, and reduces the query angle', () => {
    const r = four([PI / 2, (5 * PI) / 2]);
    expect(r.firingSet).toBe('even');
    close(torque(r, -0.3), torque(r, 4 * PI - 0.3), 1000);
    expect(model.d04Query(r, Number.NaN).status).toBe('invalid-input');
  });
});

describe('the figures that follow from a run', () => {
  const PI4 = 4 * Math.PI, works = [-30, -220, 1050, -50];
  const curve = (model.d04FourStrokeCylinder(works) as { data: { curve: TorqueCurve } }).data.curve;
  const of = (...delaysRad: number[]) => run({ cycleSpanRad: PI4, single: curve, cylinders: delaysRad.length, firing: { kind: 'delays', delaysRad } });
  it('gives the work in each half turn: the strokes that fall in it', () => {
    // A half turn holds, from each cylinder, the stroke its delay brings there.
    for (const halves of [[0], [0, 1], [0, 1, 2], [0, 2]]) {
      const want = [0, 1, 2, 3].map((k) => halves.reduce((a, d) => a + works[(k - d + 4) % 4]!, 0));
      model.d04HalfTurnWorksJ(of(...halves.map((h) => h * Math.PI))).forEach((got, k) => expect(got).toBeCloseTo(want[k]!, 6));
    }
  });
  it('compares the swing of one arrangement with another', () => {
    const close_ = of(0, Math.PI), one = of(0), c = model.d04SwingComparison(close_, one);
    const swing = (r: D04Run) => r.energy.fluctuationOfEnergyJ.valueSI!;
    expect(c.extraJ).toBeCloseTo(swing(close_) - swing(one), 9);
    expect(c.times.valueSI).toBeCloseTo(swing(close_) / swing(one), 12);
  });
  it('gives the sum of evenly spaced waves as the model adds the copies', () => {
    const single = { kind: 'harmonic' as const, cycleSpanRad: 2 * Math.PI, meanTorqueNm: 400, harmonics: [[1, 0, 250], [2, -90, 0], [3, 0, 60], [6, 25, 0]].map(([order, cosNm, sinNm]) => ({ order: order!, cosNm: cosNm!, sinNm: sinNm! })) };
    for (const n of [2, 3]) {
      const sum = run({ cycleSpanRad: 2 * Math.PI, single, cylinders: n, firing: { kind: 'even' } }), formula = model.d04EvenSumOfWaves(single, n);
      for (const angle of [0.1, 1, 2.5, 4, 6]) {
        const want = formula.harmonics.reduce((a, h) => a + h.cosNm * Math.cos(h.order * angle) + h.sinNm * Math.sin(h.order * angle), formula.meanTorqueNm);
        expect((model.d04Query(sum, angle) as { data: model.D04Query }).data.torqueNm.valueSI).toBeCloseTo(want, 6);
      }
    }
  });
});
