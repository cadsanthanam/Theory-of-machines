// V03 models against the topic fixtures (draft/fixtures.json, read in place; its numbers come from the independent reference script),
// the properties of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { ForcedOutput, ForcedParameters, ForcedQuery, SteadyOutput, SteadyParameters } from '../model';
import type { Outcome } from '../../../src/shared/scientific-run';

type Expected = { quantity: string; value: number; rtol: number; atol: number };
type Fixture = { id: string; model: string; inputsSI: Record<string, unknown>; queriesSI?: number[]; expected?: Expected[]; expectedState?: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[];
const byId = (id: string) => fixtures.find((f) => f.id === id)!;
type Got = Record<string, number>;

const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error(`${r.status} ${r.diagnostics.map((d) => d.code).join()}`);
  return r.data;
};
const rig = (patch: Partial<ForcedParameters> = {}): ForcedParameters => ({ ...model.PRESET, ...patch });
/** Only the keys of the static model. */
const still = (p: Partial<SteadyParameters> = {}): SteadyParameters => {
  const { x0M: _x, v0MPerS: _v, ...rest } = rig(p);
  void _x; void _v;
  return rest;
};
const steady = (p: Partial<SteadyParameters> = {}): SteadyOutput => ok(model.evaluate(still(p)));
const solved = (p: ForcedParameters): ForcedOutput => ok(model.solve(model.makeSnapshot(p)));
const at = (p: ForcedParameters, t: number): ForcedQuery => ok(model.query({ input: model.makeSnapshot(p) }, t));
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
/** The preset's damper for a damping ratio: cc = 100 N·s/m. */
const damper = (zeta: number) => ({ dampingNsPerM: 100 * zeta });
/** The keys of a fixture that are inputs of the model. */
const own = (inputs: Record<string, unknown>): Partial<ForcedParameters> => Object.fromEntries(Object.entries(inputs).filter(([key]) => key in model.PRESET));
const numbers = (out: object): Got => Object.fromEntries(Object.entries(out).filter(([, v]) => typeof v === 'number')) as Got;
const value = (n: { status: string; valueSI: number | null } | undefined): number => { if (n?.status !== 'valid') throw new Error(n?.status ?? 'absent'); return n.valueSI!; };
/** The first time at which |x| reaches a level: a fine scan of the model's own motion, then halving. */
function firstTime(p: ForcedParameters, level: number): number {
  let low = 0, high = 0;
  while (Math.abs(at(p, high).displacement) < level) { low = high; high += 0.001; }
  for (let i = 0; i < 100; i++) { const middle = (low + high) / 2; if (Math.abs(at(p, middle).displacement) < level) low = middle; else high = middle; }
  return high;
}

function values(f: Fixture): Got {
  const i = f.inputsSI as Record<string, number>, patch = own(f.inputsSI);
  const list = (key: string) => f.inputsSI[key] as number[];
  switch (f.id) {
    case 'V03-F1': case 'V03-F41': {
      const got: Got = {};
      for (const w of list('forcingValuesRadPerS')) {
        const out = steady({ ...patch, forcingRadPerS: w });
        got[`magnificationFactor@w=${w}`] = out.magnificationFactor!;
        got[`steadyAmplitudeM@w=${w}`] = out.steadyAmplitudeM!;
        got[`lagDeg@w=${w}`] = out.lagDeg!;
        got[`lagTimeS@w=${w}`] = out.lagTimeS!;
      }
      return got;
    }
    case 'V03-F2': {
      const curve = ok(model.responseCurve({ massKg: i.massKg, stiffnessNPerM: i.stiffnessNPerM, dampingNsPerM: i.dampingNsPerM, forceAmplitudeN: i.forceAmplitudeN })).points[0]!;
      expect(curve).toMatchObject({ ratio: 0, isLimit: true });
      const got: Got = { 'magnificationFactor@limit r->0': curve.magnification!, 'steadyAmplitudeM@limit r->0': curve.magnification! * (i.forceAmplitudeN! / i.stiffnessNPerM!) };
      for (const w of list('forcingValuesRadPerS')) {
        const out = steady({ ...patch, forcingRadPerS: w });
        got[`magnificationFactor@r=${w / 20}`] = out.magnificationFactor!;
        got[`lagDeg@r=${w / 20}`] = out.lagDeg!;
      }
      return got;
    }
    case 'V03-F3': {
      const got: Got = {};
      for (const z of list('dampingRatios')) {
        const out = steady(damper(z)), name = `(z=${z.toFixed(2)})`;
        got[`peakRatio${name}`] = out.peakRatio!;
        got[`peakMagnification${name}`] = out.peakMagnification!;
        got[`shortFormErrorPercent${name}`] = out.peakShortFormErrorPercent!;
      }
      return got;
    }
    case 'V03-F4': case 'V03-F34': {
      const got: Got = {};
      for (const e of f.expected!) {
        const [, z = String(i.dampingRatio), r] = /(?:z=([\d.]+),)?r=([\d.]+)/.exec(e.quantity)!;
        got[e.quantity] = Number(r) === 0
          ? ok(model.responseCurve({ massKg: 2.5, stiffnessNPerM: 1000, ...damper(Number(z)), forceAmplitudeN: 20 })).points[0]!.magnification!
          : steady({ ...damper(Number(z)), forcingRadPerS: 20 * Number(r) }).magnificationFactor!;
      }
      for (const z of f.id === 'V03-F4' ? list('dampingRatios') : [i.dampingRatio!]) expect(steady(damper(z))).not.toHaveProperty('peakRatio');
      return got;
    }
    case 'V03-F5': return numbers(steady(damper(i.dampingRatio!)));
    case 'V03-F6': case 'V03-F7': case 'V03-F25': case 'V03-F33': {
      const out = steady(patch), x = (w: number) => steady({ ...patch, forcingRadPerS: w }).steadyAmplitudeM!;
      return { ...numbers(out), 'steadyAmplitudeM@wd': x(out.dampedFrequencyRadPerS!), 'steadyAmplitudeM@wn': x(out.naturalFrequencyRadPerS) };
    }
    case 'V03-F10': {
      const p = rig(patch), got = numbers(solved(p));
      for (const t of f.queriesSI!) got[t === 0.5 ? 'displacement@t=0.5' : `displacement@t=${t.toFixed(1)}`] = at(p, t).displacement;
      return got;
    }
    case 'V03-F11': {
      const p = rig(patch);
      return { timeLimitS: solved(p).swingLimitTimeS!, firstReachLevelS: firstTime(p, i.levelM!) };
    }
    case 'V03-F12': {
      const p = rig(patch), got = numbers(solved(p)), names = ['0.5', '1', 'pi/2', '2'];
      f.queriesSI!.forEach((t, n) => { got[`displacement@t=${names[n]}`] = at(p, t).displacement; });
      return got;
    }
    case 'V03-F13': {
      const [below, above] = list('forcingValuesRadPerS').map((w) => steady({ ...patch, forcingRadPerS: w }));
      return { 'magnificationFactor@r=1-1e-9': below!.magnificationFactor!, 'magnificationFactor@r=1+1e-9': above!.magnificationFactor! };
    }
    case 'V03-F14': {
      const [a, b] = list('dampingRatios').map((z) => steady(damper(z)).magnificationFactor!);
      return { 'magnificationFactor(z=0.001)': a!, 'magnificationFactor(z=1e-6)': b! };
    }
    case 'V03-F15': {
      const [under] = list('forceAmplitudesN');
      const open = steady({ dampingNsPerM: 0, forcingRadPerS: i.alsoDampingZeroAtRadPerS! });
      return { [`steadyAmplitudeM@F0=${under}`]: solved(rig({ forceAmplitudeN: under! })).steadyAmplitudeM!, 'steadyAmplitudeM@c=0,w=19.9': open.magnificationFactor! * open.slowPushDisplacementM };
    }
    case 'V03-F16': {
      // The A001 steps: 1 to 60 rad/s (0 rad/s is no force at all).
      const got: Got = {}, all = Array.from({ length: 60 }, (_, n) => steady({ ...patch, forcingRadPerS: n + 1 }).steadyAmplitudeM!);
      for (const w of [18, 19, 20, 21, 22]) got[`steadyAmplitudeM@w=${w}`] = all[w - 1]!;
      got.largestOnGridM = Math.max(...all);
      expect(all.indexOf(got.largestOnGridM) + 1).toBe((f.expectedState as { largestAtRadPerS: number }).largestAtRadPerS);
      return got;
    }
    case 'V03-F17': {
      const got: Got = {};
      for (const z of list('dampingRatios')) {
        const out = steady(damper(z)), points = ok(model.responseCurve({ massKg: 2.5, stiffnessNPerM: 1000, ...damper(z), forceAmplitudeN: 20 })).points;
        if (z === 0.1) expect(points).toHaveLength((f.expectedState as { points: number }).points);
        let worst = 0;
        points.slice(1).forEach((b, n) => {
          const a = points[n]!;
          for (let s = 1; s < 20; s++) {
            const r = a.ratio + ((b.ratio - a.ratio) * s) / 20, line = a.magnification! + ((b.magnification! - a.magnification!) * s) / 20;
            worst = Math.max(worst, Math.abs(steady({ ...damper(z), forcingRadPerS: 20 * r }).magnificationFactor! - line));
          }
        });
        got[`largestChordError(z=${z})`] = worst / out.peakMagnification!;
      }
      return got;
    }
    case 'V03-F18': {
      let low = 0.001, high = 0.5;
      for (let n = 0; n < 200; n++) { const middle = (low + high) / 2; if (steady(damper(middle)).peakMagnification! > i.magnification!) low = middle; else high = middle; }
      return { dampingRatio: steady(damper(low)).dampingRatio };
    }
    case 'V03-F20': {
      const out = steady({ ...patch, forcingRadPerS: 20 }), peak = steady({ ...patch, forcingRadPerS: out.peakFrequencyRadPerS! });
      return {
        'magnificationFactor@wn': out.magnificationFactor!, 'steadyAmplitudeM@wn': out.steadyAmplitudeM!, 'lagDeg@wn': out.lagDeg!,
        peakRatio: out.peakRatio!, peakFrequencyRadPerS: out.peakFrequencyRadPerS!, peakFrequencyHz: out.peakFrequencyRadPerS! / (2 * Math.PI),
        'magnificationFactor@peak': peak.magnificationFactor!, 'steadyAmplitudeM@peak': peak.steadyAmplitudeM!, 'lagDeg@peak': peak.lagDeg!,
      };
    }
    case 'V03-F22': {
      const p = rig(patch), out = solved(p), v = at(p, 0.5);
      return { ...numbers(out), 'displacement@t=0.5': v.displacement, 'startShareLeft@t=0.5': v.startShareLeft!, startDiedAwayTimeS: value(out.startDiedAwayTimeS), firstReach95S: value(out.firstReach95S) };
    }
    case 'V03-F23': case 'V03-F28': {
      const got: Got = {}, [matching, other] = list('forcingValuesRadPerS');
      const t = f.queriesSI![0]!, grows = rig({ ...patch, forcingRadPerS: matching! }), beats = solved(rig({ ...patch, forcingRadPerS: other! }));
      got[`growthPerSecondM@w=${matching}`] = solved(grows).growthPerSecondM!;
      got[`displacement@t=${t},w=${matching}`] = at(grows, t).displacement;
      got[`steadyAmplitudeM@w=${other}`] = beats.steadyAmplitudeM!;
      got[`beatPeriodS@w=${other}`] = beats.beatPeriodS!;
      got[`beatLargestM@w=${other}`] = beats.beatLargestM!;
      return got;
    }
    case 'V03-F24': case 'V03-F19': case 'V03-F21': case 'V03-F26': {
      // The forcing speed a case is stated in Hz is checked as the input it becomes.
      return { ...numbers(steady(patch)), forcingRadPerS: i.forcingRadPerS! };
    }
    case 'V03-F29': return { ...numbers(steady(patch)), slipNoDampingAmplitudeM: steady({ ...patch, dampingNsPerM: 0 }).steadyAmplitudeM! };
    case 'V03-F30': {
      const out = steady(patch);
      return { ...numbers(out), forcingRadPerS: i.forcingRadPerS!, slipHzAsRadPerSAmplitudeM: steady({ ...patch, forcingRadPerS: i.forcingRadPerS! / (2 * Math.PI) }).steadyAmplitudeM!, slipNoQuadrantLagDeg: out.lagDeg! - 180 };
    }
    case 'V03-F31': case 'V03-F32': {
      const got: Got = {};
      for (const r of list('frequencyRatios')) {
        const out = steady({ ...damper(i.dampingRatio!), forcingRadPerS: 20 * r });
        got[`magnificationFactor@r=${r}`] = out.magnificationFactor!;
        got[`lagDeg@r=${r}`] = out.lagDeg!;
      }
      return got;
    }
    case 'V03-F35': {
      const out = solved(rig(patch)), exact = value(out.startDiedAwayTimeS), estimate = out.startDiedAwayShortFormS!;
      // The marking rule of SSOT 3.6 applied to the model's two values.
      return { startDiedAwayTimeS: exact, startDiedAwayShortFormS: estimate, firstReach95S: value(out.firstReach95S), estimateAcceptedFromS: exact - (1e-4 + 0.01 * exact), estimateAcceptedToS: estimate + (1e-4 + 0.01 * estimate) };
    }
    case 'V03-F36': {
      const [rest, pulled] = list('x0ValuesM').map((x0M) => rig({ ...patch, x0M }));
      const out = solved(rest!);
      return { steadyAmplitudeM: out.steadyAmplitudeM!, lagDeg: out.lagDeg!, 'displacement@t=2,x0=0': at(rest!, 2).displacement, 'displacement@t=2,x0=0.03': at(pulled!, 2).displacement, 'steadyPart@t=2': at(pulled!, 2).steadyPart! };
    }
    case 'V03-F40': {
      const got: Got = {}, p108 = own(byId('V03-F36').inputsSI);
      const cases: [string, ForcedParameters][] = [['r=0.5', rig({ forcingRadPerS: 10 })], ['r=2', rig({ forcingRadPerS: 40 })], ['c=0,r=0.9', rig({ dampingNsPerM: 0, forcingRadPerS: 18 })], ['P108,x0=0.03', rig({ ...p108, x0M: 0.03 })]];
      for (const [name, p] of cases) {
        const start = solved(p).freePartStart!;
        got[`freePartStartDisplacementM@${name}`] = start.displacementM;
        got[`freePartStartVelocityMPerS@${name}`] = start.velocityMPerS;
        got[`freePartSwingM@${name}`] = start.swingM;
      }
      return got;
    }
    case 'V03-F44': {
      const got: Got = {};
      for (const w of list('forcingValuesRadPerS')) {
        const out = solved(rig({ ...patch, forcingRadPerS: w }));
        got[`startDiedAwayTimeS@w=${w}`] = value(out.startDiedAwayTimeS);
        got[`shortFormErrorPercent@w=${w}`] = out.startShortFormErrorPercent!;
        expect(out).not.toHaveProperty('firstReach95S');
      }
      return got;
    }
    default: {
      if (f.model === 'v03-steady-response') return numbers(steady(patch));
      // F8, F9, F27: the whole motion from rest at the matching speed.
      const p = rig(patch), out = solved(p), got = numbers(out);
      got.startDiedAwayTimeS = value(out.startDiedAwayTimeS);
      got.firstReach95S = value(out.firstReach95S);
      got.freePartStartDisplacementM = out.freePartStart!.displacementM;
      got.freePartStartVelocityMPerS = out.freePartStart!.velocityMPerS;
      for (const t of f.queriesSI ?? []) {
        const v = at(p, t), name = Number.isInteger(t) ? t.toFixed(1) : String(t);
        got[`displacement@t=${name}`] = v.displacement;
        got[`startShareLeft@t=${name}`] = v.startShareLeft!;
      }
      return got;
    }
  }
}

/** Fixtures that hold states and refusals only, checked one by one below. */
const STATES_ONLY = ['V03-F37', 'V03-F38', 'V03-F39', 'V03-F42', 'V03-F43'];

describe('the steady swing alone, and the time a distance is reached', () => {
  const want = (id: string, quantity: string) => byId(id).expected!.find((e) => e.quantity === quantity)!;
  it('gives the steady part of V03-F36 and the lags of the response table', () => {
    const p = still({ massKg: 1, stiffnessNPerM: 400, dampingNsPerM: 8, forceAmplitudeN: 8, forcingRadPerS: 30 });
    const e = want('V03-F36', 'steadyPart@t=2'), q = ok(model.steadyMotion(p, 2));
    expect(Math.abs(q.displacement - e.value)).toBeLessThanOrEqual(e.atol + e.rtol * Math.abs(e.value));
    expect(q.force).toBeCloseTo(8 * Math.sin(60), 12);
    expect(q.displacement).toBeCloseTo(at(rig({ massKg: 1, stiffnessNPerM: 400, dampingNsPerM: 8, forceAmplitudeN: 8, forcingRadPerS: 30 }), 2).steadyPart!, 12);
  });
  it('is the whole motion once the start has died away', () => {
    for (const t of [20, 20.01, 20.05]) {
      expect(ok(model.steadyMotion(still(), t)).displacement).toBeCloseTo(at(rig(), t).displacement, 12);
      expect(ok(model.steadyMotion(still(), t)).velocity).toBeCloseTo(at(rig(), t).velocity, 10);
    }
  });
  it('has nothing to give with no damper at the matching speed', () => {
    expect(model.steadyMotion(still({ dampingNsPerM: 0 }), 1).status).toBe('unsupported');
    expect(model.steadyMotion(still(), -1).status).toBe('invalid-input');
  });
  it('finds the time of V03-F11 at which the undamped swing first reaches 125 mm', () => {
    const e = want('V03-F11', 'firstReachLevelS'), got = ok(model.firstReachLevel(rig({ dampingNsPerM: 0 }), 0.125)).timeS;
    expect(Math.abs(got - e.value)).toBeLessThanOrEqual(e.atol + e.rtol * e.value);
    expect(model.firstReachLevel(rig(), 0.5).status).toBe('unsupported');
    expect(model.firstReachLevel(rig(), 0).status).toBe('invalid-input');
  });
});

/** Parts of worked steps and values of named slips that the written sections print; tests/content.test.ts reads them. */
const PRINTED = ['V03-F45', 'V03-F46'];
describe('every fixture of this topic', () => {
  it('is here: 47 fixtures with unique names, and the state-only ones hold no expected value', () => {
    expect(fixtures).toHaveLength(47);
    expect(new Set(fixtures.map((f) => f.id)).size).toBe(47);
    expect(fixtures.filter((f) => STATES_ONLY.includes(f.id)).flatMap((f) => f.expected ?? [])).toEqual([]);
    expect(file.conventionId).toBe(model.CONVENTION_ID);
    expect(file.phaseConventionId).toBe(model.PHASE_CONVENTION_ID);
  });
  for (const f of fixtures.filter((x) => !STATES_ONLY.includes(x.id) && !PRINTED.includes(x.id))) it(f.id, () => {
    const got = values(f);
    expect(f.expected!.length).toBeGreaterThan(0);
    for (const e of f.expected!) {
      expect(Object.keys(got), e.quantity).toContain(e.quantity);
      expect(Math.abs(got[e.quantity]! - e.value), e.quantity).toBeLessThanOrEqual(e.atol + e.rtol * Math.abs(e.value));
    }
  });

  it('V03-F10: no damper at the matching speed is a named state with a growing motion', () => {
    const want = byId('V03-F10').expectedState as { state: string; singular: string[]; code: string };
    const r = model.solve(model.makeSnapshot(rig({ dampingNsPerM: 0 })));
    expect(r.status).toBe('valid');
    expect(r.data!.state).toBe(want.state);
    expect(codes(r)).toEqual([want.code]);
    for (const q of want.singular) { expect(r.data).not.toHaveProperty(q); expect(r.data!.notApplicable![q]).toContain('no steady swing'); }
    expect(steady({ dampingNsPerM: 0 })).not.toHaveProperty('magnificationFactor');
  });
  it('V03-F11: the growing swing is given only while it is certainly within 1 m', () => {
    const want = byId('V03-F11').expectedState as Record<string, { status: string; code?: string }>, run = { input: model.makeSnapshot(rig({ dampingNsPerM: 0 })) };
    expect(model.query(run, 4.9).status).toBe(want['t=4.9']!.status);
    const late = model.query(run, 5);
    expect([late.status, codes(late)]).toEqual([want['t=5.0']!.status, [want['t=5.0']!.code]]);
  });
  it('V03-F12, F13 and F14: lags either side of the matching speed, and swings too large to give', () => {
    expect(steady({ dampingNsPerM: 0, forcingRadPerS: 18 }).lagDeg).toBe((byId('V03-F12').expectedState as { lagDeg: number }).lagDeg);
    for (const [w, key] of [[19.999999980000002, 'lagDeg@r=1-1e-9'], [20.00000002, 'lagDeg@r=1+1e-9']] as const) {
      const r = model.evaluate(still({ dampingNsPerM: 0, forcingRadPerS: w }));
      expect(r.data!.lagDeg).toBeCloseTo((byId('V03-F13').expectedState as Record<string, number>)[key]!, 9);
      expect(r.data).not.toHaveProperty('steadyAmplitudeM');
      expect(codes(r)).toEqual(['v03.swing-beyond-limit']);
    }
    for (const z of [0.001, 1e-6]) {
      const r = model.evaluate(still(damper(z)));
      expect(r.data!.lagDeg).toBeCloseTo(90, 9);
      expect(codes(r)).toEqual(['v03.swing-beyond-limit']);
    }
  });
  it('V03-F15: a steady swing above 1 m is refused by the whole-motion model', () => {
    expect(model.solve(model.makeSnapshot(rig({ forceAmplitudeN: 199 }))).status).toBe('valid');
    for (const p of [rig({ forceAmplitudeN: 201 }), rig({ dampingNsPerM: 0, forcingRadPerS: 19.9 })]) {
      const r = model.solve(model.makeSnapshot(p));
      expect([r.status, codes(r)]).toEqual(['invalid-input', ['v03.swing-too-large']]);
    }
  });
  it('V03-F37 and F38: invalid single values', () => {
    for (const id of ['V03-F37', 'V03-F38']) {
      const f = byId(id), want = f.expectedState as { status: string | string[]; codes: (string | null)[] };
      (f.inputsSI.cases as Partial<SteadyParameters>[]).forEach((patch, n) => {
        const r = model.evaluate(still(patch));
        expect(r.status).toBe(Array.isArray(want.status) ? want.status[n] : want.status);
        expect(codes(r).slice(0, 1)).toEqual(want.codes[n] === null ? [] : [want.codes[n]]);
      });
    }
  });
  it('V03-F39: the query domain', () => {
    const want = byId('V03-F39').expectedState as Record<string, { status: string; code?: string }>, run = { input: model.makeSnapshot(model.PRESET) };
    for (const t of [-0.01, 60, 60.001]) {
      const r = model.query(run, t), w = want[`t=${t}`]!;
      expect(r.status).toBe(w.status);
      expect(codes(r)).toEqual(w.code ? [w.code] : []);
    }
  });
  it('V03-F42: the lags the A002 sentences say', () => {
    expect([10, 20, 40].map((w) => Math.round(steady({ forcingRadPerS: w }).lagDeg!))).toEqual([8, 90, 172]);
  });
  it('V03-F43: not a number, an unknown key and an unknown setting', () => {
    const want = byId('V03-F43').expectedState as { status: string[]; codes: string[] };
    const results = [model.evaluate({ ...still(), forcingRadPerS: NaN }), model.evaluate({ ...still(), variant: 1 }), model.evaluate(still(), { steps: 1 })];
    expect(results.map((r) => r.status)).toEqual(want.status);
    expect(results.map((r) => codes(r)[0])).toEqual(want.codes);
  });
});

describe('properties (SSOT 5.2)', () => {
  it('the lag is 90° at the matching speed for every damper, and between 0° and 180° everywhere', () => {
    for (const z of [0.001, 0.1, 0.5, 1, 3, 20]) expect(steady(damper(z)).lagDeg).toBe(90);
    for (const z of [0, 0.05, 1, 20]) for (const w of [0.001, 1, 19.9, 21, 400]) {
      const lag = steady({ ...damper(z), forcingRadPerS: w }).lagDeg!;
      expect(lag).toBeGreaterThanOrEqual(0); expect(lag).toBeLessThanOrEqual(180);
    }
  });
  it('the peak is where the slope of MF changes sign', () => {
    for (const z of [0.05, 0.2, 0.5, 0.7]) {
      const out = steady(damper(z)), mf = (r: number) => steady({ ...damper(z), forcingRadPerS: 20 * r }).magnificationFactor!;
      let low = 1e-4, high = 1.5;
      for (let n = 0; n < 100; n++) { const middle = (low + high) / 2; if (mf(middle + 1e-6) > mf(middle - 1e-6)) low = middle; else high = middle; }
      expect(out.peakRatio).toBeCloseTo(low, 5);
      expect(out.peakMagnification).toBeCloseTo(mf(low), 9);
    }
  });
  it('the whole motion starts from x0 and v0, and satisfies the equation of motion', () => {
    for (const patch of [{}, { dampingNsPerM: 0, forcingRadPerS: 18 }, { dampingNsPerM: 0 }, { dampingNsPerM: 100, forcingRadPerS: 33 }, { dampingNsPerM: 250, forcingRadPerS: 7 }]) {
      const p = rig({ ...patch, x0M: 0.02, v0MPerS: -0.1 }), start = at(p, 0), t = 0.37, v = at(p, t), h = 1e-6;
      expect(start.displacement).toBeCloseTo(0.02, 14);
      expect(start.velocity).toBeCloseTo(-0.1, 12);
      expect(p.massKg * v.acceleration + p.dampingNsPerM * v.velocity + p.stiffnessNPerM * v.displacement).toBeCloseTo(v.force, 9);
      expect((at(p, t + h).displacement - at(p, t - h).displacement) / (2 * h)).toBeCloseTo(v.velocity, 6);
    }
  });
  it('the steady part does not depend on the start, and small damping is near no damping', () => {
    expect(at(rig({ x0M: 0.05, v0MPerS: 0.4 }), 1.3).steadyPart).toBe(at(rig(), 1.3).steadyPart);
    const p = { forcingRadPerS: 17 };
    for (const t of [0.3, 1, 2]) expect(at(rig({ ...p, dampingNsPerM: 1e-7 }), t).displacement).toBeCloseTo(at(rig({ ...p, dampingNsPerM: 0 }), t).displacement, 7);
  });
});

describe('input rules that no fixture covers', () => {
  it('gives the codes of 2.5 for the swept model', () => {
    const bad = (patch: Partial<ForcedParameters>) => { const r = model.validate(rig(patch)); return r.ok ? [] : codes(r); };
    expect(bad({ x0M: 1, v0MPerS: 1 })).toEqual(['v03.start-too-large']);
    for (const patch of [{ massKg: 2e5 }, { forceAmplitudeN: 2e6 }, { forcingRadPerS: 2e5 }, { x0M: 2 }, { v0MPerS: -101 }, { dampingNsPerM: 2e9 }]) expect(bad(patch)).toContain('v03.out-of-range');
    expect(codes(model.evaluate(null))).toEqual(['v03.not-valid']);
    expect(codes(model.responseCurve({ massKg: 0 }))).toContain('v03.mass-not-positive');
  });
  it('refuses another snapshot and a time that is not a number', () => {
    const snapshot = model.makeSnapshot(model.PRESET);
    for (const patch of [{ modelVersion: '0.2.0' }, { phaseConventionId: 'cos' }, { solverConfig: { steps: 1 } }, { solverConfig: {} }, { solverConfig: { modelV01: '0.1.0' } }, { solverConfig: { modelV01: '0.1.0', modelV02: '9' } }, { solverConfig: { ...snapshot.solverConfig, steps: 1 } }]) expect(model.solve({ ...snapshot, ...patch }).status).toBe('unsupported');
    expect(model.validateSnapshot(snapshot)).toEqual(snapshot);
    expect(codes(model.query({ input: snapshot }, NaN))).toEqual(['v03.not-valid']);
  });
  it('times that lie beyond the model are said so', () => {
    const slow = solved(rig({ dampingNsPerM: 0.01, forceAmplitudeN: 1e-4 }));
    expect(slow.startDiedAwayTimeS).toMatchObject({ status: 'unsupported' });
    expect(slow.firstReach95S!.status).not.toBe('valid');
  });
});

describe('the damper from one swing at the natural frequency, and the bound of the growing swing', () => {
  it.each([['F22 rig: 8 kg, 7200 N/m, 18 N, 30 mm', 8, 7200, 18, 0.03], ['8 N·m case: 5 kg, 2000 N/m, 10 N, 40 mm', 5, 2000, 10, 0.04]] as const)('%s', (_, massKg, stiffnessNPerM, forceAmplitudeN, amplitudeM) => {
    const got = ok(model.dampingFromResonance({ massKg, stiffnessNPerM, forceAmplitudeN, amplitudeM }));
    // Put back into the model at the natural frequency, the damper gives the swing that was measured.
    const back = ok(model.evaluate({ massKg, stiffnessNPerM, dampingNsPerM: got.dampingNsPerM, forceAmplitudeN, forcingRadPerS: Math.sqrt(stiffnessNPerM / massKg) }));
    expect(back.steadyAmplitudeM!).toBeCloseTo(amplitudeM, 12);
    expect(got.dampingRatio).toBeCloseTo(back.dampingRatio, 12);
    expect(got.magnificationFactor).toBeCloseTo(back.magnificationFactor!, 10);
  });
  it('rejects a swing that is not a measurement, and a wrong input', () => {
    const good = { massKg: 5, stiffnessNPerM: 2000, forceAmplitudeN: 10, amplitudeM: 0.04 };
    for (const bad of [{ amplitudeM: 0 }, { amplitudeM: 2 }, { amplitudeM: Number.NaN }, { massKg: 0 }, { stiffnessNPerM: -1 }, { forceAmplitudeN: 0 }])
      expect(model.dampingFromResonance({ ...good, ...bad }).status).toBe('invalid-input');
  });
  it('bounds the motion with no damper at the natural frequency', () => {
    const free = rig({ dampingNsPerM: 0 });
    for (const t of [0, 0.1, 0.37, 0.75, 1.2, 1.5]) {
      const q = ok(model.query({ input: model.makeSnapshot(free) }, t));
      expect(Math.abs(q.displacement)).toBeLessThanOrEqual(q.swingBoundM! + 1e-12);
    }
    const q = ok(model.query({ input: model.makeSnapshot(rig()) }, 1));
    expect(q.swingBoundM).toBeUndefined();
  });
});
