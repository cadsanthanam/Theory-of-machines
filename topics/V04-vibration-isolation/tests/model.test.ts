// V04 models against the topic fixtures (draft/fixtures.json, read in place; its numbers come from the independent reference script),
// the properties of SSOT 5.2 and the input rules that no fixture covers. Expected numbers never come from the model.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import * as model from '../model';
import type { BaseParameters, DesignInput, ForceParameters, IsolationOutput, IsolationParameters, IsolationQuery } from '../model';
import * as v01 from '../../V01-free-undamped-vibration/model';
import * as v02 from '../../V02-free-damped-vibration/model';
import * as v03 from '../../V03-forced-vibration-resonance/model';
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
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const force = (patch: Partial<ForceParameters> = {}): ForceParameters => ({ ...model.PRESET_FORCE, speedRadPerS: 62.8318530717959, ...patch });
const base = (patch: Partial<BaseParameters> = {}): BaseParameters => ({ ...model.PRESET_BASE, ...patch });
const solve = (p: IsolationParameters) => model.solve(model.makeSnapshot(p));
const run = (p: IsolationParameters): IsolationOutput => ok(solve(p));
const at = (p: IsolationParameters, t: number): IsolationQuery => ok(model.query({ input: model.makeSnapshot(p) }, t));
const design = (patch: Partial<DesignInput> = {}) => ok(model.evaluate({ ...model.PRESET_DESIGN, ...patch }));
/** The force preset (ωn = 20, cc = 4000) at a damping ratio and a frequency ratio. */
const rig = (zeta: number, r: number): ForceParameters => force({ dampingNsPerM: 4000 * zeta, speedRadPerS: 20 * r });
const tr = (zeta: number, r: number) => run(rig(zeta, r)).transmissibility!;
const rpm = (w: number) => (w * 60) / (2 * Math.PI);
const speed = (n: number) => (n * 2 * Math.PI) / 60;
const own = (inputs: Record<string, unknown>, variant: 'force' | 'base'): IsolationParameters => {
  const preset = variant === 'force' ? force() : base();
  const patch = Object.fromEntries(Object.entries(inputs).filter(([key, v]) => key in preset && !Array.isArray(v) && key !== 'variant'));
  return { ...preset, ...patch } as IsolationParameters;
};
const numbers = (out: object): Got => Object.fromEntries(Object.entries(out).filter(([, v]) => typeof v === 'number')) as Got;
/** An output under the names the fixtures use for it (SSOT 5.5: the fixtures and 2.4 name a few quantities differently). */
function named(out: IsolationOutput): Got {
  const got = numbers(out);
  const give = (name: string, v: number | undefined) => { if (v !== undefined) got[name] = v; };
  give('swingAmplitudeM', out.variant === 'force' ? out.machineSwingM : out.instrumentSwingM);
  give('floorForceN', out.floorForceAmplitudeN);
  give('stretchAmplitudeM', out.mountStretchM);
  give('supportForceHandedToV03N', out.supportForceN);
  if (out.variant === 'base') give('lagDeg', out.motionLagDeg);
  // Speeds that follow from the model's own natural frequency and crossover ratio.
  give('resonanceSpeedRevPerMin', rpm(out.naturalFrequencyRadPerS));
  give('crossoverFrequencyRadPerS', model.CROSSOVER_RATIO * out.naturalFrequencyRadPerS);
  give('crossoverSpeedRevPerMin', rpm(model.CROSSOVER_RATIO * out.naturalFrequencyRadPerS));
  return got;
}
const bisect = (low: number, high: number, isLow: (x: number) => boolean): number => {
  for (let i = 0; i < 100; i++) { const middle = (low + high) / 2; if (isLow(middle)) low = middle; else high = middle; }
  return (low + high) / 2;
};
const rows = (prefix: string, got: Got): Got => Object.fromEntries(Object.entries(got).map(([k, v]) => [`${k}${prefix}`, v]));
/** The curve joined with straight lines against the closed form, 20 places in each interval. */
function chordError(zeta: number, view: 'linear' | 'logarithmic', measure: 'of-peak' | 'of-value'): number {
  const points = ok(model.transmissibilityCurve({ massKg: 100, stiffnessNPerM: 40000, dampingNsPerM: 4000 * zeta }, view)).points;
  const x = (r: number) => (view === 'linear' ? r : Math.log10(r));
  let worst = 0;
  points.slice(1).forEach((b, n) => {
    const a = points[n]!;
    for (let s = 1; s < 20; s++) {
      const u = x(a.ratio) + ((x(b.ratio) - x(a.ratio)) * s) / 20, r = view === 'linear' ? u : 10 ** u;
      // The logarithmic view has both axes logarithmic, so its joined line is straight in log TR (SSOT 2.7).
      const y = (v: number) => (view === 'linear' ? v : Math.log10(v));
      const joined = y(a.transmissibility!) + ((y(b.transmissibility!) - y(a.transmissibility!)) * s) / 20;
      const line = view === 'linear' ? joined : 10 ** joined, exact = model.ratiosAt(r, zeta).transmissibility;
      worst = Math.max(worst, Math.abs(exact - line) / (measure === 'of-value' ? exact : 1));
    }
  });
  return measure === 'of-value' ? worst : worst / run(rig(zeta, 3)).largestTransmissibility!;
}

function values(f: Fixture): Got {
  const i = f.inputsSI as Record<string, number>;
  const list = (key: string) => f.inputsSI[key] as number[];
  switch (f.id) {
    case 'V04-F0': return {
      'transmissibility(z=0,r=2)': tr(0, 2),
      'crossoverRatio(z=0.3)': bisect(1, 2, (r) => tr(0.3, r) > 1),
      sqrtTwo: model.CROSSOVER_RATIO,
    };
    case 'V04-F4': {
      const got: Got = {};
      for (const z of list('dampingRatios')) for (const r of list('frequencyRatios')) {
        if (z === 0 && r === 1) continue;
        got[`transmissibility(z=${z},r=${r === Math.PI ? '3.14159265358979' : r})`] = tr(z, r);
      }
      return got;
    }
    case 'V04-F5': {
      const got: Got = {};
      for (const z of list('dampingRatios')) {
        got[`transmissibility(z=${z},r=sqrt2)`] = tr(z, i.frequencyRatio!);
        if (z > 0) got[`crossingRatio(z=${z})`] = bisect(1, 2, (r) => tr(z, r) > 1);
      }
      return got;
    }
    case 'V04-F6': {
      const got: Got = {};
      for (const z of list('dampingRatios')) {
        const out = run(rig(z, 3));
        got[`largestTransmissibilityRatio(z=${z})`] = out.largestTransmissibilityRatio!;
        got[`largestTransmissibility(z=${z})`] = out.largestTransmissibility!;
        got[`transmissibilityAtOne(z=${z})`] = out.transmissibilityAtResonance!;
      }
      return got;
    }
    case 'V04-F8': return { dampingRatioAtAxisTop: bisect(0.01, 0.5, (z) => run(rig(z, 3)).largestTransmissibility! > i.transmissibility!) };
    case 'V04-F9': {
      const curve = ok(model.transmissibilityCurve({ massKg: 100, stiffnessNPerM: 40000, dampingNsPerM: 400 })).points[0]!;
      expect(curve).toMatchObject({ ratio: 0, isLimit: true });
      return {
        'transmissibility(limit r->0)': curve.transmissibility!, 'X/Y(limit r->0)': curve.transmissibility!, 'Z/Y(limit r->0)': curve.stretchRatio!,
        'transmissibility(z=0.1,r=0.01)': tr(0.1, 0.01), 'Z/Y(z=0.1,r=0.01)': model.ratiosAt(0.01, 0.1).stretchRatio,
        'transmissibility(z=0.1,r=10)': tr(0.1, 10), 'shortForm(r=10)': run(rig(0.1, 10)).transmissibilityShortForm!,
        'Z/Y(z=0.1,r=10)': model.ratiosAt(10, 0.1).stretchRatio, 'Z/Y(z=0.2,r=100)': model.ratiosAt(100, 0.2).stretchRatio,
        'transmissibility(z=0,r=10)': tr(0, 10), 'transmissibility(z=0.5,r=10)': tr(0.5, 10), 'transmissibility(z=0,r=0.1)': tr(0, 0.1),
      };
    }
    case 'V04-F10': {
      const got: Got = {}, p = own(f.inputsSI, 'force') as ForceParameters;
      const steps = Array.from({ length: 76 }, (_, n) => 10 * (n + 1));
      const all = new Map(steps.map((n) => [n, run({ ...p, speedRadPerS: speed(n) })]));
      for (const e of f.expected!) {
        const m = /^(transmissibility|floorForceN|swingAmplitudeM|isolationPercent)@(\d+)/.exec(e.quantity);
        if (m) got[e.quantity] = named(all.get(Number(m[2]))!)[m[1]!]!;
      }
      const largest = steps.reduce((a, b) => (all.get(b)!.floorForceAmplitudeN! > all.get(a)!.floorForceAmplitudeN! ? b : a));
      const state = f.expectedState as { largestOnGridAtRevPerMin: number; firstSpeedBelowOneRevPerMin: number };
      expect(largest).toBe(state.largestOnGridAtRevPerMin);
      expect(steps.find((n) => all.get(n)!.transmissibility! < 1)).toBe(state.firstSpeedBelowOneRevPerMin);
      const out = all.get(600)!;
      got.largestFloorForceOnGridN = all.get(largest)!.floorForceAmplitudeN!;
      got.trueLargestFloorForceN = out.largestTransmissibility! * p.forceAmplitudeN;
      got.trueLargestSpeedRevPerMin = rpm(out.largestTransmissibilityRatio! * out.naturalFrequencyRadPerS);
      return got;
    }
    case 'V04-F11': {
      expect(ok(model.transmissibilityCurve({ massKg: 100, stiffnessNPerM: 40000, dampingNsPerM: 400 })).points).toHaveLength(803);
      expect(ok(model.transmissibilityCurve({ massKg: 100, stiffnessNPerM: 40000, dampingNsPerM: 400 }, 'logarithmic')).points).toHaveLength(403);
      return { 'chordErrorRelative(z=0.1)': chordError(0.1, 'linear', 'of-peak'), 'logViewError(z=0.1)': chordError(0.1, 'logarithmic', 'of-value'), 'logViewError(z=0.05)': chordError(0.05, 'logarithmic', 'of-value') };
    }
    case 'V04-F12': {
      const p = own(f.inputsSI, 'force') as ForceParameters, [w1, w2] = list('speedsRadPerS');
      const res = run({ ...p, speedRadPerS: w1! }), fast = run({ ...p, speedRadPerS: w2! }), light = run(force());
      return {
        ...rows('@resonance', named(res)), ...rows('@600', named(fast)),
        'heavyOverLightFloorForce@600': fast.floorForceAmplitudeN! / light.floorForceAmplitudeN!,
        'damperPartOverFloorForce@600(c=400)': light.damperPartN! / light.floorForceAmplitudeN!,
        'damperPartOverFloorForce@600(c=2000)': fast.damperPartN! / fast.floorForceAmplitudeN!,
      };
    }
    case 'V04-F13': {
      let got: Got = {};
      for (const k of list('stiffnessNPerM')) got = { ...got, ...rows(`(k=${k})`, named(run({ ...(own(f.inputsSI, 'force') as ForceParameters), stiffnessNPerM: k }))) };
      return got;
    }
    case 'V04-F14': {
      const got: Got = {};
      for (const t of list('requiredTransmissibilities')) {
        const r = design({ requiredTransmissibility: t }).requiredRatio;
        got[`shortFormRatio(TR=${t})`] = r;
        for (const z of [0.05, 0.1]) got[`transmissibilityAtShortRatio(TR=${t},z=${z})`] = tr(z, r);
      }
      return got;
    }
    case 'V04-F15': {
      const got: Got = {};
      for (const t of list('requiredTransmissibilities')) for (const z of list('designDampingRatios')) got[`exactRatio(TR=${t},z=${z})`] = design({ requiredTransmissibility: t, designDampingRatio: z }).requiredRatio;
      return got;
    }
    case 'V04-F16': {
      const got: Got = {}, want = f.expectedState as Record<string, { status: string; code: string }>;
      for (const { zd, tr: t } of f.inputsSI.cases as { zd: number; tr: number }[]) {
        const r = model.evaluate({ ...model.PRESET_DESIGN, requiredTransmissibility: t, designDampingRatio: zd });
        const refused = want[`(z=${zd},TR=${t})`];
        if (refused) {
          expect([r.status, codes(r)]).toEqual([refused.status, [refused.code]]);
          got[`frequencyRatioBeyond(z=${zd},TR=${t})`] = model.frequencyRatioFor(t, zd);
        } else got[`frequencyRatio(z=${zd},TR=${t})`] = ok(r).requiredRatio;
      }
      for (const z of [0, 0.2, 1]) got[`smallestReachableTR(z=${z})`] = model.ratiosAt(20, z).transmissibility;
      return got;
    }
    case 'V04-F18': {
      const got: Got = {};
      for (const r of list('frequencyRatios')) got[`Z/Y(r=${r === Math.SQRT2 ? 'sqrt2' : r})`] = run(base({ dampingNsPerM: 80 * i.dampingRatio!, speedRadPerS: 20 * r })).stretchRatio!;
      return got;
    }
    case 'V04-F19': {
      let got: Got = {};
      for (const w of list('speedsRadPerS')) got = { ...got, ...rows(`@w=${w}`, named(run(base({ speedRadPerS: w })))) };
      return got;
    }
    case 'V04-F20': return { ...named(run(own(f.inputsSI, 'force'))), shakingForceN: i.forceAmplitudeN! };
    case 'V04-F21': {
      const got: Got = {}, names = ['150', 'crossover', '600'];
      for (const c of list('dampingNsPerM')) list('speedsRadPerS').forEach((w, n) => {
        const out = run(force({ dampingNsPerM: c, speedRadPerS: w }));
        got[`transmissibility(c=${c},${names[n]})`] = out.transmissibility!;
        got[`floorForceN(c=${c},${names[n]})`] = out.floorForceAmplitudeN!;
      });
      return got;
    }
    case 'V04-F22': case 'V04-F25': {
      const got: Got = {}, cases = f.inputsSI.design as DesignInput[];
      for (const c of cases) {
        const out = ok(model.evaluate(c)), z = `(z=${c.designDampingRatio})`;
        got[`frequencyRatio${z}`] = out.requiredRatio;
        got[`naturalFrequencyRadPerS${z}`] = out.targetNaturalFrequencyRadPerS;
        got[`naturalFrequencyHz${z}`] = out.targetNaturalFrequencyRadPerS / (2 * Math.PI);
        got[`stiffnessNPerM${z}`] = out.stiffnessNPerM;
        got[`staticDeflectionM${z}`] = out.staticDeflectionM;
      }
      if (f.inputsSI.check) {
        const out = run(own(f.inputsSI.check as Record<string, unknown>, 'force'));
        got['dampingRatio@check'] = out.dampingRatio;
        got['transmissibility@check'] = out.transmissibility!;
        got['floorForceN@check'] = out.floorForceAmplitudeN!;
        got['isolationPercent@check'] = out.isolationPercent!;
      } else {
        // The mounts chosen with damping neglected, then given the damper of ζ = 0.08 (cc is V02's).
        const c = cases[1]!, k = ok(model.evaluate(cases[0])).stiffnessNPerM;
        const out = run(force({ massKg: c.massKg, stiffnessNPerM: k, dampingNsPerM: c.designDampingRatio * v02.criticalDamping(c.massKg, Math.sqrt(k / c.massKg)), speedRadPerS: c.speedRadPerS }));
        got['transmissibility(short-form stiffness,z=0.08)'] = out.transmissibility!;
        got['isolationPercent(short-form stiffness,z=0.08)'] = out.isolationPercent!;
      }
      return got;
    }
    case 'V04-F28': {
      const p = own(f.inputsSI, 'force') as ForceParameters;
      return { ...named(run(p)), 'slipFloorForceN(w=15)': run({ ...p, speedRadPerS: 15 }).floorForceAmplitudeN! };
    }
    case 'V04-F29': {
      const got: Got = {}, p = own(f.inputsSI, 'force') as ForceParameters;
      const help: number[] = [];
      for (const n of list('speedsRevPerMin')) {
        const out = run({ ...p, speedRadPerS: speed(n) });
        got[`frequencyRatio@${n}`] = out.frequencyRatio;
        got[`transmissibility@${n}`] = out.transmissibility!;
        got.resonanceSpeedRevPerMin = rpm(out.naturalFrequencyRadPerS);
        got.crossoverSpeedRevPerMin = rpm(model.CROSSOVER_RATIO * out.naturalFrequencyRadPerS);
        if (out.region === 'isolating') help.push(n);
      }
      expect(help).toEqual((f.expectedState as { mountsHelpAtRevPerMin: number[] }).mountsHelpAtRevPerMin);
      return got;
    }
    case 'V04-F30': {
      const got: Got = {};
      for (const z of list('dampingRatios')) for (const r of list('frequencyRatios')) got[`transmissibility(z=${z},r=${r})`] = tr(z, r);
      return got;
    }
    case 'V04-F31': {
      const p = f.inputsSI as unknown as DesignInput, out = ok(model.evaluate(p));
      const slipFrequency = p.speedRadPerS / Math.sqrt(1 / p.requiredTransmissibility);
      return {
        frequencyRatio: out.requiredRatio, naturalFrequencyRadPerS: out.targetNaturalFrequencyRadPerS, stiffnessNPerM: out.stiffnessNPerM, staticDeflectionM: out.staticDeflectionM,
        'slipStiffnessNPerM(r=sqrt(1/TR))': ok(v01.staticDeflectionForFrequency({ massKg: p.massKg, naturalFrequencyRadPerS: slipFrequency })).stiffnessNPerM,
        'slipStiffnessNPerM(TR=0.9)': ok(model.evaluate({ ...p, requiredTransmissibility: 0.9 })).stiffnessNPerM,
      };
    }
    case 'V04-F32': {
      const d = i.staticDeflectionM!, wn = ok(v01.staticDeflection({ staticDeflectionM: d })).naturalFrequencyRadPerS, r = i.speedRadPerS! / wn;
      const exact = model.ratiosAt(r, i.dampingRatio!).transmissibility;
      return {
        naturalFrequencyRadPerS: wn, frequencyRatio: r, transmissibility: exact, isolationPercent: (1 - exact) * 100,
        'transmissibility(z=0.1)': model.ratiosAt(r, 0.1).transmissibility,
        'slipIsolationPercent(g left out)': (1 - model.ratiosAt(i.speedRadPerS! / Math.sqrt(1 / d), 0).transmissibility) * 100,
      };
    }
    case 'V04-F33': case 'V04-F34': {
      const out = run(own(f.inputsSI, 'base'));
      return { ...named(out), 'slipStretchM(1 - X/Y)': Math.abs(1 - out.absoluteMotionRatio!) * i.baseAmplitudeM! };
    }
    case 'V04-F35': return { 'transmissibility(r=2)': tr(0, 2) };
    case 'V04-F36': {
      const [a, b] = list('dampingValuesNsPerM').map((c) => run(force({ dampingNsPerM: c, speedRadPerS: 20 })));
      return { 'transmissibility(z=0.001)': a!.transmissibility!, 'transmissibility(z=1e-6)': b!.transmissibility!, 'floorForceN(z=0.001)': a!.floorForceAmplitudeN! };
    }
    case 'V04-F37': {
      const cases: [string, IsolationParameters][] = [
        ['preset@600', force()], ['preset@r=1', force({ speedRadPerS: 20 })], ['P005', own(byId('V04-F23').inputsSI, 'force')],
        ['base preset', base()], ['P008', own(byId('V04-F26').inputsSI, 'base')], ['P108', own(byId('V04-F34').inputsSI, 'base')],
      ];
      const got: Got = {};
      for (const [name, p] of cases) {
        const out = named(run(p));
        for (const key of ['lagDeg', 'floorForceLagDeg', 'stretchLagDeg']) if (out[key] !== undefined) got[`${key}(${name})`] = out[key]!;
      }
      return got;
    }
    case 'V04-F39': {
      const wn = run(force()).naturalFrequencyRadPerS, [, , a, b] = list('speedsRadPerS');
      return { [`frequencyRatio@${a}`]: run(force({ speedRadPerS: a! })).frequencyRatio, [`frequencyRatio@${b}`]: b! / wn };
    }
    case 'V04-F40': return { 'supportForceN(k=1e9,Y=0.01)': model.supportForce(1e9, 0.01) };
    default: return named(run(own(f.inputsSI, f.inputsSI.variant as 'force' | 'base')));
  }
}

/** Fixtures that hold states, refusals and sentences only, checked one by one below. */
const STATES_ONLY = ['V04-F7', 'V04-F38', 'V04-F41', 'V04-F42', 'V04-F43', 'V04-F44'];
/** Parts of worked steps, inputs in rev/min and values of named slips that the written sections print; tests/content.test.ts reads them. */
const PRINTED = ['V04-F45', 'V04-F46'];

describe('every fixture of this topic', () => {
  it('is here: 47 fixtures with unique names, and the state-only ones hold no expected value', () => {
    expect(fixtures).toHaveLength(47);
    expect(new Set(fixtures.map((f) => f.id)).size).toBe(47);
    expect(fixtures.filter((f) => STATES_ONLY.includes(f.id)).flatMap((f) => f.expected ?? [])).toEqual([]);
  });
  for (const f of fixtures.filter((x) => !STATES_ONLY.includes(x.id) && !PRINTED.includes(x.id))) it(f.id, () => {
    const got = values(f);
    expect(f.expected!.length).toBeGreaterThan(0);
    for (const e of f.expected!) {
      expect(Object.keys(got), e.quantity).toContain(e.quantity);
      expect(Math.abs(got[e.quantity]! - e.value), e.quantity).toBeLessThanOrEqual(e.atol + e.rtol * Math.abs(e.value));
    }
  });

  it('V04-F1, F2, F3, F24 and F35: regions, omitted quantities and the named state', () => {
    for (const id of ['V04-F1', 'V04-F2', 'V04-F3', 'V04-F24']) {
      const want = byId(id).expectedState as { region: string; isolationPercent?: string };
      const out = run(own(byId(id).inputsSI, 'force'));
      expect(out.region).toBe(want.region);
      if (want.isolationPercent) { expect(out).not.toHaveProperty('isolationPercent'); expect(out.notApplicable.isolationPercent).toBeTruthy(); }
    }
    const r = solve(force({ dampingNsPerM: 0, speedRadPerS: 20 }));
    expect([r.status, r.data!.state, codes(r)]).toEqual(['valid', 'no-steady-swing', ['v03.no-steady-swing']]);
    for (const q of ['transmissibility', 'floorForceAmplitudeN', 'machineSwingM', 'isolationPercent']) { expect(r.data).not.toHaveProperty(q); expect(r.data!.notApplicable![q]).toContain('no steady swing'); }
    for (const w of [20 * (1 - 1e-9), 20 * (1 + 1e-9)]) {
      const near = solve(force({ dampingNsPerM: 0, speedRadPerS: w }));
      expect(near.data!.transmissibility).toBeGreaterThan(4.9e8);
      expect(near.data).not.toHaveProperty('machineSwingM');
      expect(codes(near)).toEqual(['v04.swing-beyond-limit']);
    }
    const singular = model.query({ input: model.makeSnapshot(force({ dampingNsPerM: 0, speedRadPerS: 20 })) }, 0);
    expect([singular.status, codes(singular)]).toEqual(['singular', ['v03.no-steady-swing']]);
  });
  it('V04-F4: no damper at r = 1 has no transmissibility', () => {
    const r = solve(rig(0, 1));
    expect(r.data).not.toHaveProperty('transmissibility');
    expect(codes(r)).toEqual(['v03.no-steady-swing']);
  });
  it('V04-F36: a swing above 1 m is omitted and said', () => {
    const r = solve(force({ dampingNsPerM: 4, speedRadPerS: 20 }));
    expect(codes(r)).toEqual(['v04.swing-beyond-limit']);
    expect(r.data).not.toHaveProperty('machineSwingM');
    expect(at(force({ dampingNsPerM: 4, speedRadPerS: 20 }), 0.1)).not.toHaveProperty('displacement');
  });
  it('V04-F7: damping helps below √2 and costs above it', () => {
    const zetas = [0, 0.05, 0.1, 0.2, 0.5, 1];
    let previous: number[] = [];
    for (let n = 1; n <= 800; n++) {
      const r = n / 200, all = zetas.map((z) => (z === 0 && r === 1 ? Infinity : model.ratiosAt(r, z).transmissibility));
      for (let j = 1; j < zetas.length; j++) {
        if (r < Math.SQRT2) expect(all[j]!).toBeLessThan(all[j - 1]!); else expect(all[j]!).toBeGreaterThan(all[j - 1]!);
      }
      if (r - 0.005 > Math.SQRT2) all.forEach((v, j) => expect(v).toBeLessThan(previous[j]!));
      previous = all;
    }
  });
  it('V04-F38: invalid single values', () => {
    const want = byId('V04-F38').expectedState as Record<string, { status: string; code: string }>;
    for (const [change, w] of Object.entries(want)) {
      const [field, value] = change.split('=');
      const r = solve(force({ [field!]: Number(value) }));
      expect([r.status, codes(r)[0]], change).toEqual([w.status, w.code]);
    }
  });
  it('V04-F39 and F40: the domains of speed and support motion', () => {
    const speeds = byId('V04-F39').expectedState as Record<string, { status: string; code?: string }>;
    for (const [key, w] of Object.entries(speeds)) {
      const r = solve(force({ speedRadPerS: Number(key.slice(2)) }));
      expect([r.status, codes(r)[0]], key).toEqual([w.status, w.code]);
    }
    const want = byId('V04-F40').expectedState as Record<string, { status: string; code?: string }>;
    const cases: Record<string, Partial<BaseParameters>> = { 'Y=0': { baseAmplitudeM: 0 }, 'Y=-0.002': { baseAmplitudeM: -0.002 }, 'Y=0.1': { baseAmplitudeM: 0.1 }, 'Y=0.1001': { baseAmplitudeM: 0.1001 }, 'kY=1e7 N': { stiffnessNPerM: 1e9, baseAmplitudeM: 0.01 } };
    for (const [key, w] of Object.entries(want)) {
      const r = solve(base(cases[key]));
      expect([r.status, codes(r)[0]], key).toEqual([w.status, w.code]);
    }
  });
  it('V04-F41: the design domain', () => {
    const inputs = byId('V04-F41').inputsSI as { requiredTransmissibilities: number[]; designDampingRatios: number[]; outOfReach: DesignInput };
    const want = byId('V04-F41').expectedState as Record<string, { status: string; code: string }>;
    const tries: [string, DesignInput[]][] = [
      ['requiredTransmissibility 0, 1, 1.2, 0.0005', inputs.requiredTransmissibilities.map((requiredTransmissibility) => ({ ...model.PRESET_DESIGN, requiredTransmissibility }))],
      ['designDampingRatio -0.1, 1.5', inputs.designDampingRatios.map((designDampingRatio) => ({ ...model.PRESET_DESIGN, designDampingRatio }))],
      ['outOfReach', [inputs.outOfReach]],
    ];
    for (const [key, all] of tries) for (const p of all) {
      const r = model.evaluate(p);
      expect([r.status, codes(r)], key).toEqual([want[key]!.status, [want[key]!.code]]);
    }
  });
  it('V04-F42: not a number, the other variant\'s key, an unknown key and an unknown setting', () => {
    const results = [solve(force({ speedRadPerS: NaN })), solve({ ...force(), baseAmplitudeM: 0.002 } as ForceParameters), solve({ ...force(), colour: 1 } as ForceParameters), model.solve({ ...model.makeSnapshot(force()), solverConfig: { steps: 1 } })];
    expect(results.map((r) => r.status)).toEqual(['invalid-input', 'invalid-input', 'invalid-input', 'unsupported']);
    expect(results.slice(0, 3).map((r) => codes(r)[0])).toEqual(['v04.not-valid', 'v04.not-valid', 'v04.not-valid']);
  });
  it('V04-F43: the query domain is one cycle', () => {
    const run43 = { input: model.makeSnapshot(force()) };
    for (const t of [-0.001, 0.1001]) {
      const r = model.query(run43, t);
      expect([r.status, codes(r)]).toEqual(['unsupported', ['v04.time-out-of-range']]);
    }
    expect(ok(model.query(run43, 0.1)).displacement).toBeCloseTo(ok(model.query(run43, 0)).displacement!, 12);
  });
  it('V04-F44: the numbers the sentences say', () => {
    const a = run(force({ speedRadPerS: speed(190) })), b = run(force()), heavy = run(force({ dampingNsPerM: 2000, speedRadPerS: 20 })), res = run(force({ speedRadPerS: 20 }));
    expect([Math.round(a.floorForceAmplitudeN! / 10) * 10, a.transmissibility!.toFixed(2)]).toEqual([1020, '5.12']);
    expect([b.floorForceAmplitudeN!.toFixed(1), Math.round(b.isolationPercent!)]).toEqual(['26.6', 87]);
    expect([Math.round(res.floorForceAmplitudeN! / 10) * 10, Math.round(heavy.floorForceAmplitudeN!)]).toEqual([1020, 283]);
    expect(run(force({ dampingNsPerM: 2000 })).floorForceAmplitudeN!.toFixed(1)).toBe('70.1');
    const soft = run(force({ stiffnessNPerM: 25000 })), stiff = run(force({ stiffnessNPerM: 160000 }));
    expect([soft.floorForceAmplitudeN!.toFixed(1), (soft.staticDeflectionM * 1000).toFixed(1), Math.round(stiff.floorForceAmplitudeN!), Math.round(rpm(stiff.naturalFrequencyRadPerS))]).toEqual(['19.1', '39.2', 137, 382]);
    const floor = run(base());
    expect([(floor.instrumentSwingM! * 1000).toFixed(3), (floor.mountStretchM! * 1000).toFixed(2)]).toEqual(['0.529', '2.34']);
  });
});

describe('properties (SSOT 5.2)', () => {
  it('the floor force is the mounts\' own force, and the shaking force less the inertia force', () => {
    for (const p of [force(), force({ speedRadPerS: 14, dampingNsPerM: 900 }), force({ speedRadPerS: 33, dampingNsPerM: 0 })]) {
      const out = run(p), t = 0.3 / p.speedRadPerS, q = at(p, t), h = 1e-6;
      const x = (s: number) => at(p, s).displacement!, v = (x(t + h) - x(t - h)) / (2 * h), a = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h);
      expect(q.floorForce).toBeCloseTo(p.stiffnessNPerM * q.displacement! + p.dampingNsPerM * v, 4);
      expect(q.floorForce).toBeCloseTo(q.springForce! + q.damperForce!, 9);
      expect(Math.abs(q.floorForce! - (q.force! - p.massKg * a))).toBeLessThan(1);
      expect(out.floorForceAmplitudeN).toBeCloseTo(out.machineSwingM! * Math.hypot(p.stiffnessNPerM, p.dampingNsPerM * p.speedRadPerS), 9);
    }
  });
  it('the mount stretches by x − y, and X/Y is the transmissibility of the same mounts', () => {
    const p = base(), out = run(p);
    for (const t of [0, 0.02, 0.05, 0.1]) {
      const q = at(p, t);
      expect(q.stretch).toBeCloseTo(q.displacement! - q.baseDisplacement!, 12);
    }
    expect(out.absoluteMotionRatio).toBeCloseTo(run({ variant: 'force', massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, dampingNsPerM: p.dampingNsPerM, speedRadPerS: p.speedRadPerS, forceAmplitudeN: 1 }).transmissibility!, 14);
  });
  it('FT grows with F0 and TR does not', () => {
    const one = run(force()), two = run(force({ forceAmplitudeN: 400 }));
    expect(two.floorForceAmplitudeN).toBeCloseTo(2 * one.floorForceAmplitudeN!, 9);
    expect(two.transmissibility).toBe(one.transmissibility);
  });
  it('the design run forward gives the share that was asked for', () => {
    for (const t of [0.01, 0.1, 0.5, 0.99]) for (const z of [0, 0.05, 0.2]) {
      const r = model.evaluate({ ...model.PRESET_DESIGN, requiredTransmissibility: t, designDampingRatio: z });
      if (r.status !== 'valid') continue;
      const m = model.PRESET_DESIGN.massKg, k = r.data.stiffnessNPerM, c = z * v02.criticalDamping(m, r.data.targetNaturalFrequencyRadPerS);
      expect(run(force({ massKg: m, stiffnessNPerM: k, dampingNsPerM: c, speedRadPerS: model.PRESET_DESIGN.speedRadPerS })).transmissibility).toBeCloseTo(t, 9);
    }
  });
});

describe('input rules that no fixture covers', () => {
  it('gives the codes of 2.5', () => {
    const first = (patch: Partial<ForceParameters>) => codes(solve(force(patch)))[0];
    for (const patch of [{ massKg: 2e5 }, { stiffnessNPerM: 2e9 }, { dampingNsPerM: 2e9 }, { forceAmplitudeN: 2e6 }, { speedRadPerS: 2e5 }]) expect(first(patch)).toBe('v04.out-of-range');
    expect(codes(model.evaluate(null))).toEqual(['v04.not-valid']);
    expect(codes(model.evaluate({ ...model.PRESET_DESIGN, massKg: 0 }))).toEqual(['v04.mass-not-positive']);
    expect(codes(model.evaluate({ ...model.PRESET_DESIGN, speedRadPerS: 0 }))).toEqual(['v04.speed-not-positive']);
    expect(codes(model.evaluate(model.PRESET_DESIGN, { steps: 1 }))).toEqual(['v04.not-valid']);
    expect(codes(model.transmissibilityCurve({ massKg: 100, stiffnessNPerM: 40000, dampingNsPerM: 100000 }))).toEqual(['v04.damping-too-large']);
    expect(model.validate({ ...model.PRESET_FORCE, variant: 'both' }).ok).toBe(false);
  });
  it('refuses another snapshot and a time that is not a number', () => {
    const snapshot = model.makeSnapshot(model.PRESET_FORCE);
    for (const patch of [{ modelVersion: '0.2.0' }, { variant: 'base' }, { solverConfig: {} }, { solverConfig: { modelV01: '0.1.0' } }, { solverConfig: { modelV01: '0.1.0', modelV03: '9' } }, { solverConfig: { ...snapshot.solverConfig, steps: 1 } }]) expect(model.solve({ ...snapshot, ...patch }).status).toBe('unsupported');
    expect(model.validateSnapshot(snapshot)).toEqual(snapshot);
    expect(codes(model.query({ input: snapshot }, NaN))).toEqual(['v04.not-valid']);
  });
});

describe('the outputs the screens read', () => {
  it('gives the same machine swing as V03 does for the same force, mounts and speed', () => {
    for (const dampingNsPerM of [0, 400, 2000]) for (const speedRadPerS of [10, 30, 62.8318530717959]) {
      const p = force({ dampingNsPerM, speedRadPerS });
      const other = ok(v03.solve(v03.makeSnapshot({ massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, dampingNsPerM, forceAmplitudeN: p.forceAmplitudeN, forcingRadPerS: speedRadPerS, x0M: 0, v0MPerS: 0 })));
      expect(run(p).machineSwingM!).toBeCloseTo(other.steadyAmplitudeM!, 12);
    }
  });
  it('gives the weight on the mounts, the largest floor force and its speed, and the out-of-balance force', () => {
    const p = force(), out = run(p);
    expect(out.weightN).toBeCloseTo(p.massKg * 9.80665, 9);
    expect(out.largestFloorForceAmplitudeN!).toBeCloseTo(out.largestTransmissibility! * p.forceAmplitudeN, 9);
    expect(out.largestTransmissibilitySpeedRadPerS!).toBeCloseTo(out.largestTransmissibilityRatio! * out.naturalFrequencyRadPerS, 9);
    expect(model.outOfBalanceForceN(0.02, 157.07963267948966)).toBeCloseTo(493.48, 2);
  });
});
