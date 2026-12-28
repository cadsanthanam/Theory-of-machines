// V01 model against the topic fixtures (draft/fixtures.json, read in place; its numbers come from the independent reference script),
// the properties of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { Outcome } from '../../../src/shared/scientific-run';
import type { FreeOutput, FreeParameters, FreeQuery, TranslationalParameters } from '../model';

type Expected = { quantity: string; value: number; rtol: number; atol: number };
type Fixture = { id: string; model: string; inputsSI: Record<string, unknown>; queriesSI?: (number | string)[]; expected?: Expected[]; expectedState?: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;

/** Values of a refused case that another entry of the model gives, each checked in its own test below. */
const OWN_TEST = ['V01-F10 doublingTimeForTheSideNoteS'];

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data as T;
};
const rig = (massKg: number, stiffnessNPerM: number, x0M = 0.02, v0MPerS = 0): TranslationalParameters => ({ variant: 'translational', massKg, stiffnessNPerM, x0M, v0MPerS });
const solved = (p: FreeParameters): FreeOutput => ok(model.solve(model.makeSnapshot(p)));
const at = (p: FreeParameters, t: number): FreeQuery => ok(model.query({ input: model.makeSnapshot(p) }, t));
const codes = (p: unknown) => { const r = model.validate(p); return r.ok ? [] : r.diagnostics.map((d) => d.code); };

type Got = Record<string, number>;
/** Every output of a run, its two Numeric values where defined, and the query values at each query time. */
function read(p: FreeParameters, queries: (number | string)[] = []): Got {
  const out = solved(p), got: Got = {};
  for (const [key, value] of Object.entries(out)) {
    if (typeof value === 'number') got[key] = value;
    else if (typeof value === 'object' && value.status === 'valid') got[key] = value.valueSI;
  }
  if (p.variant === 'torsional') got.greatestAngularSpeed = out.greatestSpeed;
  const times: Record<string, number> = { 'Tn/8': out.naturalPeriodS / 8, 'Tn/4': out.naturalPeriodS / 4, 'Tn/2': out.naturalPeriodS / 2, Tn: out.naturalPeriodS, '5Tn': 5 * out.naturalPeriodS };
  for (const q of queries) {
    const t = typeof q === 'number' ? q : times[q]!;
    if (t < 0 || t > model.TIME_MAX_S) continue;
    const v = at(p, t);
    for (const [key, value] of Object.entries(v)) got[`${key}@t=${q}`] = value;
    got[`angle@t=${q}`] = v.displacement;
  }
  return got;
}

/** The values of one fixture, by the names it uses. */
function values(f: Fixture): Got {
  const i = f.inputsSI as Record<string, number> & { variant?: string };
  switch (f.id) {
    case 'V01-F7': {
      const got: Got = {};
      for (const x0 of f.inputsSI.x0M as number[]) got[`naturalPeriodS(x0=${x0})`] = got[`timedPeriodS(x0=${x0})`] = solved(rig(i.massKg!, i.stiffnessNPerM!, x0)).naturalPeriodS;
      return got;
    }
    case 'V01-F8': {
      const helper = ok(model.staticDeflection({ massKg: i.massKg!, staticDeflectionM: i.staticDeflectionM! }));
      return { stiffnessNPerM: helper.stiffnessNPerM!, naturalFrequencyRadPerS: helper.naturalFrequencyRadPerS, restPositionByRK4M: solved(rig(i.massKg!, helper.stiffnessNPerM!)).staticDeflectionIfHungM! };
    }
    case 'V01-F13': {
      const wn = solved(rig(i.massKg!, i.stiffnessNPerM!)).naturalFrequencyRadPerS;
      return { amplitudeThatWouldResult: i.v0MPerS! / wn, largestValidV0FromRest: wn * model.SWING_MAX_M };
    }
    case 'V01-F17': case 'V01-F25':
      return { ...ok(model.staticDeflection({ massKg: i.massKg!, staticDeflectionM: i.staticDeflectionM! })) } as Got;
    case 'V01-F19': case 'V01-F28': {
      const k = ((2 * Math.PI) / i.periodS!) ** 2, period = (m: number, stiffness: number) => solved(rig(m, stiffness)).naturalPeriodS;
      return f.id === 'V01-F28' ? { newPeriodS: period(i.massFactor!, k) }
        : { 'periodWithMassTimes1.5': period(i.massFactor!, k), 'periodWithMassAndStiffnessTimes1.5': period(i.massFactor!, i.massFactor! * k) };
    }
    case 'V01-F20': case 'V01-F30': {
      const out = solved(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!)), speed = model.speedAtPosition(out.naturalFrequencyRadPerS, out.amplitude, i.position!);
      return { [`speedAtX=${i.position}`]: speed, [`speedAtX=${i.position} (route B search)`]: speed, greatestSpeed: out.greatestSpeed };
    }
    case 'V01-F23': {
      const helper = ok(model.staticDeflection({ staticDeflectionM: i.staticDeflectionM! }));
      const p8 = f.inputsSI.P008 as { frequencyHz: number; stiffnessFactor: number; massFactor: number }, k = (2 * Math.PI * p8.frequencyHz) ** 2;
      const hz = (m: number, stiffness: number) => solved(rig(m, stiffness));
      const changed = hz(p8.massFactor, p8.stiffnessFactor * k);
      return {
        ...(helper as unknown as Got), revPerMinOneTurnPerSwing: 60 * helper.naturalFrequencyHz,
        'P008 newFrequencyHz': changed.naturalFrequencyHz, 'P008 newPeriodS': changed.naturalPeriodS,
        'P008 massFactorToRestore': (hz(1, p8.stiffnessFactor * k).naturalFrequencyRadPerS / hz(1, k).naturalFrequencyRadPerS) ** 2,
      };
    }
    case 'V01-F27': {
      const got = read(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!), f.queriesSI);
      got.firstLeftmostTimeS = solved(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!)).firstTroughTimeS.valueSI!;
      expect(at(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!), got.firstLeftmostTimeS).displacement).toBeCloseTo(-got.amplitude!, 14);
      return got;
    }
    case 'V01-F29': {
      const m = i.massKg!, k = i.stiffnessNPerM!, built = solved(rig(m, k)), period = (p: FreeParameters) => solved(p).naturalPeriodS;
      return {
        periodAsBuilt: built.naturalPeriodS, 'period(a) pull doubled': period(rig(m, k, 0.04)), 'period(b) mass doubled': period(rig(2 * m, k)),
        'period(c) both doubled': period(rig(2 * m, 2 * k)), 'period(d) hung vertically': ok(model.staticDeflection({ staticDeflectionM: built.staticDeflectionIfHungM! })).naturalPeriodS,
        'restsLower(d)': built.staticDeflectionIfHungM!, 'period(e) stiffness doubled': period(rig(m, 2 * k)),
      };
    }
    case 'V01-F31': {
      const p = rig(i.massKg!, i.stiffnessNPerM!, i.amplitudeM!), out = solved(p), shares = at(p, out.naturalPeriodS / 8);
      // The solve states what a query at an eighth of a period after release finds.
      expect(shares.motionEnergyJ).toBeCloseTo(shares.springEnergyJ, 14);
      expect([shares.displacement, shares.springEnergyJ]).toEqual([expect.closeTo(out.equalShareDisplacement, 14), expect.closeTo(out.equalShareEnergyJ, 14)]);
      return { totalEnergyJ: out.totalEnergyJ, eachShareJ: out.equalShareEnergyJ, equalSharePositionM: out.equalShareDisplacement };
    }
    case 'V01-F32': {
      expect(i.samplesPerPeriod).toBe(model.SAMPLES_PER_PERIOD);
      const n = (p: FreeParameters) => model.sampleIntervals(i.axisS!, solved(p).naturalPeriodS), preset = model.PRESET_TRANSLATIONAL;
      return {
        chordErrorOfX: 1 - Math.cos(Math.PI / model.SAMPLES_PER_PERIOD), intervalsPreset: n(preset),
        intervalsFourTimesMass: n({ ...preset, massKg: 4 * preset.massKg }), intervalsFourTimesStiffness: n({ ...preset, stiffnessNPerM: 4 * preset.stiffnessNPerM }),
      };
    }
    case 'V01-F34': {
      const got: Got = {};
      for (const [m, wn] of f.inputsSI.cases as [number, number][]) {
        const design = ok(model.staticDeflectionForFrequency({ massKg: m, naturalFrequencyRadPerS: wn })), name = `(${m} kg, ${wn} rad/s)`;
        got[`stiffnessNPerM${name}`] = design.stiffnessNPerM;
        got[`staticDeflectionM${name}`] = design.staticDeflectionM;
        const back = ok(model.staticDeflection({ massKg: m, staticDeflectionM: design.staticDeflectionM }));
        expect(back.stiffnessNPerM! / design.stiffnessNPerM).toBeCloseTo(1, 14);
        expect(back.naturalFrequencyRadPerS / wn).toBeCloseTo(1, 14);
      }
      return got;
    }
    default: {
      if (i.variant === 'translational') return { ...read(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!), f.queriesSI), v0OverWn: i.v0MPerS! / solved(rig(i.massKg!, i.stiffnessNPerM!)).naturalFrequencyRadPerS, ...atPosition(i) };
      const shaft = i.shearModulusPa === undefined ? undefined : ok(model.solidShaftStiffness({ shearModulusPa: i.shearModulusPa, diameterM: i.diameterM!, lengthM: i.lengthM! }));
      const disc: FreeParameters = { variant: 'torsional', inertiaKgM2: i.inertiaKgM2!, torsionalStiffnessNmPerRad: shaft ? shaft.torsionalStiffnessNmPerRad : i.torsionalStiffnessNmPerRad!, theta0Rad: i.theta0Rad ?? 0, omega0RadPerS: i.omega0RadPerS ?? 0 };
      return { ...read(disc, f.queriesSI), ...shaft } as Got;
    }
  }
}
/** P001 also asks the speed as the block passes its starting position. */
function atPosition(i: Record<string, number>): Got {
  const out = solved(rig(i.massKg!, i.stiffnessNPerM!, i.x0M!, i.v0MPerS!)), x = Math.abs(i.x0M!);
  return { [`speedAtX=${x}`]: model.speedAtPosition(out.naturalFrequencyRadPerS, out.amplitude, x) };
}

/** Fixtures whose whole content is a refusal. */
const REFUSALS = ['V01-F9', 'V01-F10', 'V01-F11', 'V01-F15', 'V01-F33'];
/** Parts of the worked steps and named slips: numbers of the written sections, checked there (content.test.ts), not results of the model. */
const PRINTED = ['V01-F35', 'V01-F36'];

describe('every fixture of this topic', () => {
  it('is here: 37 fixtures with unique names and 210 expected values', () => {
    expect(fixtures).toHaveLength(37);
    expect(new Set(fixtures.map((f) => f.id)).size).toBe(37);
    expect(fixtures.reduce((n, f) => n + (f.expected?.length ?? 0), 0)).toBe(210);
    expect(file.conventionId).toBe(model.CONVENTION_ID);
    expect(file.gravityMPerS2).toBe(model.GRAVITY_M_S2);
  });
  for (const f of fixtures.filter((x) => !REFUSALS.includes(x.id) && !PRINTED.includes(x.id))) it(f.id, () => {
    const got = values(f);
    for (const e of f.expected ?? []) {
      expect(Object.keys(got), e.quantity).toContain(e.quantity);
      expect(Math.abs(got[e.quantity]! - e.value), e.quantity).toBeLessThanOrEqual(e.atol + e.rtol * Math.abs(e.value));
    }
  });
  it('leaves out of the loop only the values that have their own test', () => {
    const skipped = fixtures.filter((f) => REFUSALS.includes(f.id)).flatMap((f) => (f.expected ?? []).map((e) => `${f.id} ${e.quantity}`));
    expect(skipped).toEqual(OWN_TEST);
  });

  it('V01-F0: the block is at rest position a quarter period after release', () => {
    const want = byId('V01-F0').expectedState!['displacement@t=pi/20'] as { value: number; atol: number };
    expect(Math.abs(at(rig(2, 200, 0.01), Math.PI / 20).displacement - want.value)).toBeLessThanOrEqual(want.atol);
  });
  for (const id of ['V01-F9', 'V01-F10', 'V01-F33']) it(`${id}: refused with its code`, () => {
    const f = byId(id), want = f.expectedState!, r = model.solve(model.makeSnapshot(f.inputsSI as unknown as FreeParameters));
    expect(r.status).toBe(want.status);
    expect(r.diagnostics.map((d) => d.code)).toEqual([want.code]);
    expect(r.data).toBeUndefined();
    if (want.field) expect(r.diagnostics[0]!.fields).toEqual([want.field]);
  });
  it('V01-F10: the doubling time of the side note comes from its own entry, which takes only a spring that pushes away', () => {
    const f = byId('V01-F10'), want = f.expected![0]!, { massKg, stiffnessNPerM } = f.inputsSI as unknown as TranslationalParameters;
    const got = ok(model.runAwayDoublingTime({ massKg, stiffnessNPerM })).doublingTimeS;
    expect(Math.abs(got - want.value)).toBeLessThanOrEqual(want.atol + want.rtol * want.value);
    for (const bad of [0, 1000, -0.01, -2e9, NaN]) expect(model.runAwayDoublingTime({ massKg, stiffnessNPerM: bad }).status, String(bad)).toBe('invalid-input');
    expect(model.runAwayDoublingTime({ massKg: 0, stiffnessNPerM }).status).toBe('invalid-input');
  });
  it('V01-F11: a mass of zero or below is refused', () => {
    const f = byId('V01-F11');
    for (const massKg of f.inputsSI.massKg as number[]) {
      const r = model.solve(model.makeSnapshot({ ...(f.inputsSI as unknown as TranslationalParameters), massKg }));
      expect(r.status).toBe(f.expectedState!.status);
      expect(r.diagnostics.map((d) => d.code)).toEqual([f.expectedState!.code]);
    }
  });
  it('V01-F15: not a number, or a key the model does not know', () => {
    const f = byId('V01-F15'), { alsoTried, v0MPerS, ...rest } = f.inputsSI as { alsoTried: { extraKey: string }; v0MPerS: string } & Record<string, unknown>;
    expect(v0MPerS).toBe('NaN');
    for (const raw of [{ ...rest, v0MPerS: NaN }, { ...rest, v0MPerS }, { ...rest, v0MPerS: 0, [alsoTried.extraKey]: 0 }]) expect(codes(raw)).toEqual([f.expectedState!.code]);
  });
  it('V01-F12: nothing moves, so the phase and the first peak are not defined', () => {
    const want = byId('V01-F12').expectedState!, out = solved(rig(2.5, 1000, 0, 0));
    expect(out.amplitude).toBe(want.amplitude);
    for (const q of [out.phaseRad, out.firstPeakTimeS]) expect(q).toMatchObject({ valueSI: null, status: 'underdetermined', reason: want.reason });
  });
  it('V01-F13: a swing above 1 m is refused and 1 m itself is not', () => {
    const want = byId('V01-F13').expectedState!, boundary = want.boundary as { v0MPerS: number; amplitude: number };
    const r = model.solve(model.makeSnapshot(rig(2.5, 1000, 0, 25)));
    expect([r.status, r.diagnostics[0]!.code]).toEqual([want.status, want.code]);
    expect(solved(rig(2.5, 1000, 0, boundary.v0MPerS)).amplitude).toBe(boundary.amplitude);
  });
  it('V01-F14: time runs from 0 s to 60 s, both ends included', () => {
    const f = byId('V01-F14'), want = f.expectedState as Record<string, { status: string; code?: string }>, run = { input: model.makeSnapshot(model.PRESET_TRANSLATIONAL) };
    for (const t of f.queriesSI as number[]) {
      const r = model.query(run, t), w = want[`t=${t}`]!;
      expect(r.status).toBe(w.status);
      if (w.code) expect(r.diagnostics.map((d) => d.code)).toEqual([w.code]);
    }
    expect(model.query(run, 0).status).toBe('valid');
  });
});

describe('properties (SSOT 5.2)', () => {
  const preset = model.PRESET_TRANSLATIONAL, base = solved(preset);
  it('the period is the same for every pull', () => {
    for (const x0 of [0.001, 0.01, 0.02, 0.03]) expect(solved(rig(2.5, 1000, x0)).naturalPeriodS).toBe(base.naturalPeriodS);
  });
  it('the total energy stays ½ k X² at 1000 times', () => {
    const p = rig(2.5, 1000, 0.012, 0.32), e = 0.5 * 1000 * solved(p).amplitude ** 2;
    for (let i = 0; i <= 1000; i++) expect(Math.abs(at(p, i / 1000).totalEnergyJ - e)).toBeLessThanOrEqual(1e-12 * e);
  });
  it('the motion repeats after one period', () => {
    const p = rig(2.5, 1000, 0.012, 0.32), { naturalPeriodS: tn, amplitude: x } = solved(p);
    for (const t of [0, 0.01, 0.137, 1.5]) expect(Math.abs(at(p, t + tn).displacement - at(p, t).displacement)).toBeLessThanOrEqual(1e-9 * x);
  });
  it('four times the mass halves the frequency; four times the stiffness doubles it', () => {
    expect(solved(rig(10, 1000)).naturalFrequencyRadPerS).toBeCloseTo(base.naturalFrequencyRadPerS / 2, 12);
    expect(solved(rig(2.5, 4000)).naturalFrequencyRadPerS).toBeCloseTo(2 * base.naturalFrequencyRadPerS, 12);
  });
  it('a disc with the same numbers as the block moves in the same way', () => {
    const p = rig(2.5, 1000, 0.012, 0.32), disc: FreeParameters = { variant: 'torsional', inertiaKgM2: 2.5, torsionalStiffnessNmPerRad: 1000, theta0Rad: 0.012, omega0RadPerS: 0.32 };
    const without = (o: object) => Object.fromEntries(Object.entries(o).filter(([key]) => key !== 'variant' && key !== 'staticDeflectionIfHungM'));
    expect(without(solved(disc))).toEqual(without(solved(p)));
    expect(at(disc, 0.3)).toEqual(at(p, 0.3));
  });
  it('the static deflection alone gives √(k/m) when k = m g/δst', () => {
    for (const d of [0.001, 0.006, 0.25]) {
      const k = (7 * model.GRAVITY_M_S2) / d;
      expect(ok(model.staticDeflection({ staticDeflectionM: d })).naturalFrequencyRadPerS).toBeCloseTo(Math.sqrt(k / 7), 10);
    }
  });
});

describe('input rules that no fixture covers', () => {
  const good = model.PRESET_TRANSLATIONAL, disc = model.PRESET_TORSIONAL;
  it('takes both presets', () => { expect(codes(good)).toEqual([]); expect(codes(disc)).toEqual([]); expect(solved(disc).staticDeflectionIfHungM).toBeUndefined(); });
  it('gives the exact sentences', () => {
    const says = (raw: unknown) => { const r = model.validate(raw); return r.ok ? [] : r.diagnostics.map((d) => d.message); };
    expect(says({ ...good, massKg: 0 })).toEqual(['The mass must be more than zero.']);
    expect(says({ ...disc, inertiaKgM2: -1 })).toEqual(["The disc's inertia must be more than zero."]);
    expect(says({ ...good, stiffnessNPerM: 0 })).toEqual(['With no spring, nothing pulls the mass back, so it does not swing. It keeps moving at its starting speed.']);
    expect(says({ ...good, stiffnessNPerM: -5 })).toEqual(['A spring that pushes the mass away makes it run off. There is no swing and no period.']);
    expect(says({ ...good, massKg: 0.0005 })).toEqual(['Choose a mass from 0.001 to 100000 kg.']);
    expect(says({ ...disc, theta0Rad: -0.6 })).toEqual(['Choose a starting twist from −30 to 30 degrees.']);
    expect(says({ ...good, v0MPerS: undefined })).toEqual(['Enter a number for starting velocity.']);
    expect(says({ ...good, x0M: 1, v0MPerS: 1 })).toEqual(['This start would swing the mass more than 1 m. Choose a smaller pull or a slower start.']);
    expect(says({ ...disc, theta0Rad: 0.5, omega0RadPerS: 100 })).toEqual(['This start would twist the disc more than 30°. Choose a smaller twist or a slower start.']);
  });
  it('takes each limit and refuses just outside it', () => {
    expect(codes(rig(0.001, 0.1, 0, 0))).toEqual([]);
    expect(codes(rig(100_000, 1e9, 1, 0))).toEqual([]);
    expect(codes({ ...disc, theta0Rad: Math.PI / 6 })).toEqual([]);
    for (const patch of [{ massKg: 100_001 }, { stiffnessNPerM: 0.09 }, { stiffnessNPerM: 1.1e9 }, { x0M: 1.01 }, { v0MPerS: -101 }]) expect(codes({ ...good, ...patch })).toEqual(['v01.out-of-range']);
  });
  it('names every faulty field, and allows only the keys of the variant', () => {
    const r = model.validate({ ...good, massKg: -1, stiffnessNPerM: 0 });
    expect(r.ok ? [] : r.diagnostics.map((d) => d.fields[0])).toEqual(['massKg', 'stiffnessNPerM']);
    expect(codes({ ...good, inertiaKgM2: 1 })).toEqual(['v01.not-valid']);
    for (const raw of [null, [], 'x', {}, { ...good, variant: 'linear' }]) expect(codes(raw)).toEqual(['v01.not-valid']);
  });
  it('refuses a snapshot of another model or with a solver setting', () => {
    const snapshot = model.makeSnapshot(good);
    for (const patch of [{ modelVersion: '0.2.0' }, { conventionId: 'other' }, { solverConfig: { steps: 10 } }]) {
      const r = model.solve({ ...snapshot, ...patch });
      expect([r.status, r.diagnostics[0]!.code]).toEqual(['unsupported', 'v01.unsupported-snapshot']);
      expect(() => model.validateSnapshot({ ...snapshot, ...patch })).toThrow();
    }
    expect(model.validateSnapshot(snapshot)).toEqual(snapshot);
  });
  it('a query time that is not a number', () => {
    const r = model.query({ input: model.makeSnapshot(good) }, NaN);
    expect([r.status, r.diagnostics[0]!.code]).toEqual(['invalid-input', 'v01.not-valid']);
  });
  it('gives plain zeros and a phase of +π for a start to the left', () => {
    const still = at(rig(2.5, 1000, 0, 0), 0.1);
    for (const key of ['displacement', 'velocity', 'acceleration'] as const) expect(Object.is(still[key], 0)).toBe(true);
    expect(solved(rig(2.5, 1000, -0.02, -0)).phaseRad).toMatchObject({ valueSI: Math.PI });
  });
  it('the helpers check their inputs', () => {
    expect(model.staticDeflection({ massKg: 0, staticDeflectionM: 0.01 }).diagnostics[0]!.code).toBe('v01.mass-not-positive');
    expect(model.staticDeflection({ staticDeflectionM: 0 }).diagnostics[0]!.code).toBe('v01.out-of-range');
    expect(model.staticDeflectionForFrequency({ massKg: 1, naturalFrequencyRadPerS: 2e5 }).diagnostics[0]!.code).toBe('v01.out-of-range');
    expect(model.solidShaftStiffness({ shearModulusPa: 8e10, diameterM: 0.012, lengthM: NaN }).diagnostics[0]!.code).toBe('v01.not-valid');
  });
});
